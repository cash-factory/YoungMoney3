import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = (process.env.YM3_PREVIEW_URL || 'http://127.0.0.1:4173/').replace(/\/$/, '');
const browser = await chromium.launch({headless:true});
await mkdir('artifacts/home-lab', {recursive:true});
try {
  const legacy = await browser.newPage({reducedMotion:'reduce'});
  await legacy.goto(base+'/home-living/?concept=01',{waitUntil:'domcontentloaded'});
  await legacy.waitForURL(base+'/home-lab/');
  await legacy.locator('.study').first().waitFor();
  assert.equal(await legacy.locator('.study').count(),5,'Old gallery uses the current Home Lab');
  await legacy.goto(base+'/home-living/live.html?concept=05',{waitUntil:'domcontentloaded'});
  await legacy.locator('.concept-living').waitFor();
  assert.equal(await legacy.locator('.switch-chip,.concept-choice').count(),0,'Snapshot only renders Living Desk');
  await legacy.close();
  for (const width of [390, 768, 1440]) {
    const page = await browser.newPage({
      viewport:{width,height:900}, reducedMotion:'reduce'
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    // Vite preview has no Worker API: explicitly simulate an unauthenticated visitor.
    await page.route('**/api/me', route => route.fulfill({
      status:401,
      contentType:'application/json',
      body:JSON.stringify({error:'Unauthenticated'}),
    }));
    const response = await page.goto(base+'/', {waitUntil:'domcontentloaded'});
    assert.equal(response?.status(),200,'Public YM-FX homepage must load');
    const embedded = page.locator('iframe[title="YoungMoney FX — Trading journal homepage"]');
    await embedded.waitFor();
    assert.match(await embedded.getAttribute('src'), /^\/home-living\/live\.html\?concept=06(?:&|$)/,
      'Public homepage must use the frozen Living Desk snapshot, not the mutable Home Lab');
    const frame = page.frameLocator('iframe[title="YoungMoney FX — Trading journal homepage"]');
    await frame.locator('.concept-living[data-design="06"]').waitFor({timeout:20000});
    assert.equal(await frame.locator('.lab-toolbar').count(),0,'Design lab controls must not be on the public homepage');
    assert.equal(await frame.locator('.living-headline').count(),1,'Living Desk is the actual landing design');
    assert.equal(await frame.locator('.living-bull-backdrop').count(),1,'Rising-bull backdrop must be present');
    assert.equal(await frame.locator('.living-slanted-ribbon').count(),1,'One slanted ribbon separates the sections');
    assert.equal(await frame.locator('[data-explorer-area]').count(),18,'18 workspace categories remain accessible');
    await frame.locator('.living-bull-backdrop').evaluate(img=>img.decode());
    await page.screenshot({path:`artifacts/home-lab/live-hero-${width}.png`});
    await frame.locator('.living-shortcuts a[href="#practice"]').click();
    await frame.locator('.living-story').scrollIntoViewIfNeeded();
    await page.screenshot({path:`artifacts/home-lab/live-review-${width}.png`});
    assert.ok(await embedded.evaluate(el=>el.contentDocument.documentElement.scrollWidth<=el.contentWindow.innerWidth+2),
      'Living Desk must fit the iframe viewport without horizontal overflow');
    await frame.locator('[data-trade="1"]').click();
    assert.equal(await frame.locator('[data-trade="1"]').getAttribute('aria-pressed'),'true','Trade preview selector works');
    assert.match(await frame.locator('.market-svg').getAttribute('aria-label'),/EURUSD/,'Selected chart updates');
    assert.ok(await frame.locator('[data-trade="1"]').evaluate(button=>document.activeElement===button));
    const inspector=frame.locator('.living-inspector input');
    await inspector.press('Home');
    assert.match(await inspector.getAttribute('aria-valuetext'),/^EURUSD 08:00/);
    await inspector.press('ArrowRight');
    assert.match(await frame.locator('.living-inspector output').innerText(),/^08:15/);
    await frame.locator('.living-line-svg').hover();
    assert.ok(Number(await inspector.inputValue())>1);
    await frame.locator('[data-recent-trade="2"]').press('Enter');
    assert.ok(await frame.locator('[data-recent-trade="2"]').evaluate(button=>document.activeElement===button));
    assert.equal(await frame.locator('.living-inspector').count(),1);
    await frame.locator('[data-living-theme-toggle]').click();
    assert.equal(await frame.locator('.concept-living').getAttribute('data-living-theme'),'light','Appearance control works');
    await frame.locator('[data-explorer-area="3"]').click();
    assert.equal(await frame.locator('[data-explorer-area="3"]').getAttribute('aria-pressed'),'true','Platform area selection works');
    assert.equal(await frame.locator('.living-explorer-topic-media').getAttribute('data-photo-url'),
      '/assets/editorial/analytics.webp',
      'Explorer must request its committed same-origin photograph, not a remote CDN URL');
    await frame.locator('.living-explorer-topic-media[data-photo-state="ready"]').waitFor({timeout:15000});
    const photoBackground = await frame.locator('.living-explorer-topic-media').evaluate(el =>
      getComputedStyle(el, '::before').backgroundImage);
    assert.match(photoBackground,/\/assets\/editorial\/analytics[.]webp/,
      'Browser must render the committed local editorial photo');
    await page.screenshot({path:`artifacts/home-lab/live-home-${width}.png`,fullPage:false});
    await frame.locator('.living-main-cta').first().click();
    await embedded.waitFor({state:'detached',timeout:10000});
    await page.locator('input[type="email"]').first().waitFor({timeout:15000});
    assert.equal(await page.locator('main.ym-auth-v2').count(),1,
      'Homepage enters the redesigned member-access page');
    assert.equal(await page.locator('h2#ym-auth-title').innerText(),'Continue your process.');
    assert.ok(await page.locator('#ym-auth-email').evaluate(el=>el.labels?.length>0),
      'The email field is explicitly labeled');
    await page.screenshot({path:'artifacts/home-lab/auth-signin-'+width+'.png',fullPage:true});
    await page.locator('.ym-auth-v2-modes button').nth(1).click();
    assert.equal(await page.locator('#signup-username').count(),1,
      'Registration retains unique username checks');
    assert.equal(await page.locator('#ym-auth-invite').count(),1,
      'Registration retains the pilot invitation gate');
    assert.equal(await page.locator('#ym-auth-password').getAttribute('minlength'),'8');
    await page.locator('.ym-auth-v2-eye').click();
    assert.equal(await page.locator('#ym-auth-password').getAttribute('type'),'text',
      'The accessible password visibility control works');
    await page.screenshot({path:'artifacts/home-lab/auth-signup-'+width+'.png',fullPage:true});
    await page.locator('.ym-auth-v2-modes button').first().click();
    assert.equal(await page.locator('#ym-auth-password').getAttribute('type'),'password',
      'Mode switch resets secret visibility');
    await page.getByRole('button',{name:/Have a recovery code/}).click();
    assert.equal(await page.locator('#ym-auth-code').count(),1,
      'Administrator-issued recovery code remains part of the flow');
    assert.equal(await page.locator('#ym-auth-confirm').count(),1);
    assert.equal(await page.locator('#ym-auth-password').getAttribute('minlength'),'12',
      'Password recovery retains the 12-character minimum');
    await page.screenshot({path:'artifacts/home-lab/auth-recovery-'+width+'.png',fullPage:true});
    await page.getByRole('button',{name:/Back to sign in/}).click();
    assert.equal(await page.locator('#ym-auth-code').count(),0);
    assert.deepEqual(errors,[],'No homepage-to-auth runtime errors at '+width);
    await page.close();
  }
  // The existing reduced-motion screenshots cannot exercise a mouse-led glow.
  // Cover both the always-visible fine grid and real pointer illumination.
  const glowPage = await browser.newPage({
    viewport:{width:1440,height:900}, reducedMotion:'no-preference'
  });
  const glowErrors = [];
  glowPage.on('pageerror', error => glowErrors.push(error.message));
  await glowPage.route('**/api/me', route => route.fulfill({
    status:401, contentType:'application/json', body:'{"error":"Unauthenticated"}'
  }));
  await glowPage.goto(base+'/', {waitUntil:'domcontentloaded'});
  const glowFrame = glowPage.frameLocator('iframe[title="YoungMoney FX — Trading journal homepage"]');
  const hero = glowFrame.locator('.living-hero');
  await hero.waitFor({timeout:20000});
  const stage = glowFrame.locator('.living-stage');
  const grid = await stage.evaluate(node => {
    const style = getComputedStyle(node,'::before');
    const sectionClasses = ['living-hero','living-manifesto','living-method','living-evidence','living-platform','living-outro'];
    const localGrids = sectionClasses.map(name => {
      const section = node.querySelector('.'+name);
      const pseudo = getComputedStyle(section,name==='living-hero'?'::after':'::before');
      return {name,background:pseudo.backgroundImage,opacity:Number(pseudo.opacity)};
    });
    const footer = node.querySelector('.living-footer');
    return {
      opacity:Number(style.opacity),
      background:style.backgroundImage,
      size:style.backgroundSize,
      localGrids,
      coversFooter:node.getBoundingClientRect().bottom >= footer.getBoundingClientRect().bottom-1
    };
  });
  assert.ok(grid.opacity >= .95, 'One page-wide background grid is visible');
  assert.match(grid.background,/linear-gradient/, 'Page grid must have fineline geometry');
  assert.match(grid.size,/52px 52px/, 'Grid squares become slightly smaller: 52px');
  assert.ok(grid.coversFooter, 'One grid plane covers the full document, including footer');
  assert.equal(grid.localGrids.length,6);
  assert.ok(grid.localGrids.every(x=>x.background==='none' && x.opacity===0),
    'Section-specific grid overlays must be retired; none may restart at a boundary');
  const darkLine = await hero.evaluate(node => getComputedStyle(node).getPropertyValue('--living-grid-line').trim());
  assert.match(darkLine,/4[.]8%/, 'Dark grid must remain background-level contrast, not a bold pattern');
  assert.equal(await glowFrame.locator('.living-grid-glow').count(),6,
    'Each section retains an independent, background-only cursor glow');
  const phases = await stage.evaluate(node => {
    const origin = node.getBoundingClientRect();
    return [...node.querySelectorAll('.living-hero,.living-manifesto,.living-method,.living-evidence,.living-platform,.living-outro')].map(section=>{
      const rect=section.getBoundingClientRect(),style=getComputedStyle(section);
      return {
        dx:Math.abs(parseFloat(style.getPropertyValue('--living-grid-phase-x'))-(origin.left-rect.left)),
        dy:Math.abs(parseFloat(style.getPropertyValue('--living-grid-phase-y'))-(origin.top-rect.top))
      };
    });
  });
  assert.equal(phases.length,6);
  assert.ok(phases.every(p=>p.dx<1 && p.dy<1),
    'Every cursor-highlight grid uses the same full-page origin, including across section breaks');
  await hero.hover({position:{x:100,y:120}});
  await glowFrame.locator('.living-hero[data-grid-glow="on"] > .living-grid-glow').waitFor({timeout:8000});
  await glowPage.waitForFunction(() => {
    const frame = document.querySelector('iframe[title="YoungMoney FX — Trading journal homepage"]');
    const glow = frame?.contentDocument?.querySelector('.living-hero > .living-grid-glow');
    return glow && Number(frame.contentWindow.getComputedStyle(glow).opacity) >= .78;
  },null,{timeout:8000});
  const lit = await glowFrame.locator('.living-hero > .living-grid-glow').evaluate(node => {
    const style = getComputedStyle(node);
    return {background:style.backgroundImage,size:style.backgroundSize,display:style.display};
  });
  assert.equal(lit.display,'block','Mouse-led glow must not be hidden on fine-pointer desktop');
  assert.match(lit.background,/radial-gradient/, 'Glow includes a soft red halo');
  assert.match(lit.size,/52px 52px/, 'Glowing grid must align with the smaller full-page cells');
  await glowFrame.locator('[data-living-theme-toggle]').click();
  const lightGrid = await stage.evaluate(node => Number(getComputedStyle(node,'::before').opacity));
  assert.ok(lightGrid >= .95, 'The continuous page grid must remain visible in light mode');
  const lightLine = await glowFrame.locator('.living-hero').evaluate(node => getComputedStyle(node).getPropertyValue('--living-grid-line').trim());
  assert.match(lightLine,/[.]038/, 'Light grid must remain a subtle background texture');
  assert.deepEqual(glowErrors,[],'Grid and glow must not cause browser errors');
  await glowPage.close();

  const classic = await browser.newPage();
  await classic.route('**/api/me', route => route.fulfill({status:401,contentType:'application/json',body:'{"error":"Unauthenticated"}'}));
  await classic.goto(base+'/?homepage=classic',{waitUntil:'domcontentloaded'});
  await classic.locator('.ym-studio-landing-nav').waitFor({timeout:15000});
  assert.equal(await classic.locator('iframe').count(),0,'Classic rollback must render the native old homepage');
  await classic.close();
  console.log('Living Desk promoted to staging root: 3 viewport sizes, chart, themes, categories, authentication handoff, classic rollback.');
} finally {
  await browser.close();
}
