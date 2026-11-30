import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { installDashboardFixtures } from './test-dashboard-browser.mjs';

// Local UI fixture only: no account writes, broker calls or customer media.
const base=(process.env.YM3_PREVIEW_URL||'http://127.0.0.1:4174/').replace(/\/$/,'');
const browser=await chromium.launch({headless:true});
await mkdir('artifacts/platform',{recursive:true});
const luminance=color=>{
  const channels=color.match(/[\d.]+/g)?.slice(0,3).map(Number)||[];
  assert.equal(channels.length,3,'Expected resolved RGB color: '+color);
  return channels.map(v=>{const x=v/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;})
    .reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
};
const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);};

try {
  for(const width of [390,1440]) {
    const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    const fixture = await installDashboardFixtures(page);
    fixture.user.role = 'admin';
    for(const appearance of ['dark','light']) {
      await page.goto(base+'/#dashboard',{waitUntil:'domcontentloaded'});
      await page.evaluate(appearance=>{
        localStorage.setItem('journal-palette','craftylabs-studio');
        localStorage.setItem('journal-theme',appearance);
      },appearance);
      await page.reload({waitUntil:'domcontentloaded'});
      await page.getByRole('heading',{name:/Trading Overview/}).waitFor({timeout:20000});
      const sample=await page.evaluate(()=>{
        const root=document.documentElement,css=getComputedStyle(root);
        const action=getComputedStyle(document.querySelector('.ym-dash-new-trade'));
        return {
          palette:root.dataset.palette,dark:root.classList.contains('dark'),
          bg:css.getPropertyValue('--bg-primary').trim(),
          brand:css.getPropertyValue('--brand').trim(),
          secondary:css.getPropertyValue('--accent').trim(),
          actionBg:action.backgroundColor,actionText:action.color,
          viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth
        };
      });
      assert.equal(sample.palette,'craftylabs-studio');
      assert.equal(sample.dark,appearance==='dark');
      assert.equal(sample.bg,appearance==='dark'?'#101013':'#f1efed',
        'Default background must match the Living Desk source palette');
      assert.equal(sample.brand,appearance==='dark'?'#e60012':'#ce0713',
        'Default brand must be scarlet, not fuchsia');
      assert.equal(sample.secondary,appearance==='dark'?'#e6e4e6':'#4c4b54',
        'Secondary accent must be neutral, not violet');
      assert.ok(contrast(sample.actionText,sample.actionBg)>=4.5,
        'Primary action must pass WCAG AA text contrast: '+JSON.stringify(sample));
      assert.ok(sample.scrollWidth<=sample.viewport+2,
        'Palette must not introduce horizontal overflow at '+width);
      if(width===1440) {
        await page.screenshot({path:'artifacts/platform/living-studio-'+appearance+'.png',animations:'disabled'});
      }
      const action = page.locator('.ym-dash-new-trade');
      await action.hover();
      await page.waitForTimeout(350);
      const hovered = await action.evaluate(el => {
        const css = getComputedStyle(el);
        return [css.color, css.backgroundColor];
      });
      assert.ok(contrast(...hovered) >= 4.5);
      await page.keyboard.press('Tab');
      await action.focus();
      assert.ok(await action.evaluate(el => getComputedStyle(el).outlineStyle !== 'none'));
      for (const route of ['journal','analytics','mt5','account-settings','admin-operations']) {
        await page.goto(base + '/#' + route);
        await page.locator('#workspace-content h1').first().waitFor();
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2),
          route + ' must fit the viewport at ' + width);
      }
      // Calendar's default theme used to have a global hard-coded pink card.
      await page.goto(base+'/#calendar',{waitUntil:'domcontentloaded'});
      const today=page.locator('#workspace-content .ym-calendar-today');
      await today.waitFor({timeout:20000});
      const bg=await today.evaluate(el=>getComputedStyle(el).backgroundImage);
      assert.match(bg,/linear-gradient/,'Today card has a deliberate tonal gradient');
      assert.doesNotMatch(bg,/rgb\(255,\s*241,\s*244\)|rgb\(251,\s*225,\s*231\)/,
        'The default calendar must not have pale-pink backgrounds');
    }
    // Other palettes are intentional user choices; do not migrate them silently.
    await page.evaluate(()=>{
      localStorage.setItem('journal-palette','true-pink');
      localStorage.setItem('journal-theme','dark');
    });
    await page.goto(base+'/#dashboard',{waitUntil:'domcontentloaded'});
    await page.reload({waitUntil:'domcontentloaded'});
    await page.getByRole('heading',{name:/Trading Overview/}).waitFor();
    const saved=await page.evaluate(()=>({
      palette:document.documentElement.dataset.palette,
      brand:getComputedStyle(document.documentElement).getPropertyValue('--brand').trim()
    }));
    assert.equal(saved.palette,'true-pink');
    assert.equal(saved.brand,'#ed6bab','Existing alternative palette remains intact');
    assert.deepEqual(errors,[],'No theme-switching runtime errors');
    await context.close();
  }

  const visitor=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const guest=await visitor.newPage();
  await guest.route('**/api/me',route=>route.fulfill({
    status:401,contentType:'application/json',body:'{"error":"Unauthenticated"}'
  }));
  await guest.goto(base+'/',{waitUntil:'domcontentloaded'});
  const frame=guest.frameLocator('iframe[title="YoungMoney FX — Trading journal homepage"]');
  await frame.locator('.living-main-cta').first().click();
  await guest.locator('.ym-auth-v2-stage').waitFor({timeout:20000});
  const auth=await guest.locator('.ym-auth-v2').evaluate(el=>({
    brand:getComputedStyle(el).getPropertyValue('--ym-red').trim(),
    stage:getComputedStyle(el.querySelector('.ym-auth-v2-stage')).backgroundImage,
    headline:getComputedStyle(el.querySelector('.ym-auth-v2-stage-body h1 em')).color
  }));
  assert.equal(auth.brand,'#e60012','Auth accent follows the default palette');
  assert.match(auth.stage,/#101013|rgb\(16,\s*16,\s*19\)/,
    'Auth uses the same graphite backdrop as the homepage');
  assert.notEqual(auth.headline,'rgb(255, 82, 110)',
    'Auth may not retain its old vivid pink headline');
  await visitor.close();
  console.log(JSON.stringify({passed:true,palette:'craftylabs-studio',widths:[390,1440],appearances:['dark','light'],auth:true,alternativesPreserved:true}));
}finally{await browser.close();}
