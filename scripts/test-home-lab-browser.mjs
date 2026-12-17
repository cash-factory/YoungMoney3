import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const base = (process.env.YM3_PREVIEW_URL || 'http://127.0.0.1:4173/').replace(/\/$/, '');
const path = `${base}/home-lab/`;
const browser = await chromium.launch({headless:true});
const results=[];
await mkdir('artifacts/home-lab',{recursive:true});
try {
  for(const width of [390,768,1440]) {
    const page = await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
    if(['localhost','127.0.0.1'].includes(new URL(base).hostname)){
      await page.route('**/api/me',route=>route.fulfill({status:401,json:{error:'Unauthenticated'}}));
    }
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const gallery = await page.goto(path,{waitUntil:'domcontentloaded'});
    assert.equal(gallery?.status(),200,'Public concept gallery must be accessible without login');
    const names = ['Kinetic Desk','The Practice Atelier','The Living Desk','YM-FX Classic','GPT-6.3 Astra'];
    await page.locator('.study').first().waitFor();
    assert.deepEqual(await page.locator('.study h2').allTextContents(),names);
    const fits = async () => {
      await page.evaluate(()=>document.fonts.ready);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),
        'Horizontal overflow at '+width+'px on '+page.url());
    };
    const capture = async id=>{
      await fits();
      await page.screenshot({path:`artifacts/home-lab/${id}-${width}.png`,animations:'disabled'});
    };
    await capture('gallery');
    for (const [pos,name] of names.entries()) {
      const id='0'+(pos+1);
      await page.locator('.study').nth(pos).click();
      await page.locator('body[data-ready]').waitFor({timeout:10000});
      assert.equal(await page.locator('main').getAttribute('data-design'),id);
      assert.ok((await page.title()).startsWith(name));
      assert.equal(await page.locator('h1').count(),1);
      assert.ok(await page.evaluate(()=>Array.from(document.querySelectorAll('a[href^="#"]'))
        .every(a=>document.getElementById(a.hash.slice(1)))));
      await capture(id);
      await page.locator('[data-lab]').click();
      assert.equal(await page.locator('.pick').count(),5);
      assert.equal(await page.locator('.pick[aria-current] strong').innerText(),name);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('.picker').isVisible(),false);
      if(id==='01'){
        await page.locator('.k-tabs button').nth(1).click();
        await page.locator('#run').click();
        await page.waitForFunction(()=>Number(document.querySelector('#seek').value)<60);
        await page.locator('#run').click();
        await page.locator('[data-min="38"]').click();
        assert.equal(await page.locator('#last').innerText(),'2652.40');
        assert.match(await page.locator('.candles').getAttribute('aria-label'),/XAUUSD/);
        await page.locator('#seek').press('End');
        assert.match(await page.locator('#stats').innerText(),/−1R/);
        await page.locator('#reset').click();
        assert.equal(await page.locator('#seek').inputValue(),'0');
        assert.match(await page.locator('#moment').innerText(),/09:00/);
        await page.locator('.k-tabs button').last().click();
        assert.equal(await page.locator('#trade-side').textContent(),'Short');
        await page.locator('#hold').check();
        await page.locator('.speed button').last().click();
        await page.locator('#run').click();
        await page.locator('.k-cue.at-entry').waitFor({timeout:4500});
        assert.equal(await page.locator('#seek').inputValue(),'38');
        assert.match(await page.locator('#run').textContent(),/Resume/);
        assert.equal(await page.locator('#plot rect').count(),38);
        await capture('01-entry');
        await page.locator('#run').click();
        await page.waitForFunction(()=>document.querySelector('#seek').value==='60');
      }
      if(id==='02'){
        await page.locator('#note').fill('Wait for confirmation');
        await page.locator('.entry-index button').nth(1).click();
        assert.equal(await page.locator('#note').inputValue(),'');
        await page.locator('.entry-index button').first().click();
        assert.equal(await page.locator('#note').inputValue(),'Wait for confirmation');
        const [file]=await Promise.all([page.waitForEvent('download'),page.locator('#keep').click()]);
        assert.match(await readFile(await file.path(),'utf8'),/Wait for confirmation/);
        await page.locator('#next').click();
        await page.locator('#note').fill('Respect the stop');
        assert.equal(await page.locator('.entry-index .annotated').count(),2);
        const [bundle]=await Promise.all([page.waitForEvent('download'),page.locator('#bind').click()]);
        assert.match(await readFile(await bundle.path(),'utf8'),/Wait for confirmation[\s\S]+Respect the stop/);
        await page.locator('#previous').click();
        assert.equal(await page.locator('#note').inputValue(),'Wait for confirmation');
        await page.locator('#write').scrollIntoViewIfNeeded();
        await capture('02-drafts');
      }
      if(id==='03'){
        await page.locator('.appearance').click();
        assert.ok(await page.locator('main.night').isVisible());
        await page.locator('.stage-buttons button').nth(1).click();
        assert.match(await page.locator('#story').innerText(),/50%/);
        assert.equal(await page.locator('#stamp').textContent(),'09:48 UTC');
        assert.equal(await page.locator('#example rect').count(),48);
        assert.match(await page.locator('#example').textContent(),/½ EXIT/);
        await page.locator('#advance').click();
        assert.match(await page.locator('#story').innerText(),/1.6R/);
        assert.equal(await page.locator('#gross').innerText(),'+1.60R');
        await page.locator('#portion').press('End');
        assert.equal(await page.locator('#gross').innerText(),'+1.20R');
        await page.locator('#portion').press('Home');
        assert.equal(await page.locator('#gross').innerText(),'+2.00R');
        assert.match(await page.locator('#story').innerText(),/1.6R/);
        await capture('03-split');
        await page.locator('#advance').click();
        assert.equal(await page.locator('.split').isVisible(),false);
        await page.locator('.l-tools button').last().click();
        await page.locator('#tool-preview img').evaluate(img=>img.decode());
        await capture('03-dark');
      }
      if(id==='04'){
        assert.match(await page.locator('.metrics').innerText(),/3.4R/);
        assert.ok(await page.locator('path.comparison').isHidden());
        await page.locator('#compare').check();
        assert.ok(await page.locator('path.comparison').isVisible());
        assert.match(await page.locator('.legend span').nth(1).innerText(),/1.1R/);
        await page.locator('#workspace select').selectOption({index:1});
        assert.match(await page.locator('.metrics').innerText(),/1.1R/);
        assert.match(await page.locator('.legend span').nth(1).innerText(),/3.4R/);
        await page.locator('#workspace').scrollIntoViewIfNeeded();
        await capture('04-compare');
        await page.locator('.c-nav button').nth(1).click();
        await page.locator('.c-journal summary').first().click();
        assert.ok(await page.locator('.c-journal p').first().isVisible());
        await page.locator('.c-nav button').last().click();
        await page.locator('.days button').last().click();
        assert.match(await page.locator('.c-entry').innerText(),/EURUSD/);
      }
      if(id==='05'){
        assert.equal(await page.locator('#export').isDisabled(),true);
        const note='09:36 close above the level <em>before</em> entry';
        await page.locator('#reason').fill(note);
        await page.locator('#other').click();
        assert.equal(await page.locator('#reason').inputValue(),'');
        await page.locator('[data-trial]').first().click();
        assert.equal(await page.locator('#reason').inputValue(),note);
        assert.equal(await page.locator('#export').isDisabled(),true);
        await capture('05-decision');
        for(const [i,answer] of ['−1R','+1.8R','+1.2R'].entries()){
          if(i)await page.locator('#other').click();
          assert.equal(await page.locator('.verdict').count(),0);
          assert.doesNotMatch(await page.locator('#trial').innerText(),/EXIT|[+−]\d/);
          assert.equal(await page.locator('#trial .candles rect').count(),38);
          assert.equal(await page.locator('#candle-value').textContent(),['09:36 · 0.65350','09:37 · 151.230','09:34 · 0.84380'][i]);
          await page.locator('#candle-time').press('End');
          assert.equal(await page.locator('#candle-time').inputValue(),'37');
          assert.equal(await page.locator('.probe.shown').count(),1);
          await page.locator('[data-vote]').nth(i).click();
          await page.locator('#candle-time').press('End');
          assert.equal(await page.locator('#candle-time').inputValue(),'60');
          assert.equal(await page.locator('#trial .candles rect').count(),60);
          assert.ok((await page.locator('.verdict').innerText()).includes(answer));
          assert.equal(await page.locator('[data-vote]').count(),0);
          if(i===0){
            assert.equal(await page.locator('.first-call p').textContent(),note);
            assert.equal(await page.locator('.first-call em').count(),0);
            const [partial]=await Promise.all([page.waitForEvent('download'),page.locator('#export').click()]);
            const content=await readFile(await partial.path(),'utf8');
            assert.ok(content.includes(note));
            assert.doesNotMatch(content,/\+1\.8R|\+1\.2R/);
          }
        }
        const [file]=await Promise.all([page.waitForEvent('download'),page.locator('#export').click()]);
        assert.match(await page.locator('#insight').textContent(),/2 of 3/);
        const text=await readFile(await file.path(),'utf8');
        assert.ok(['AUDUSD','USDJPY','EURGBP','+1.2R'].every(key=>text.includes(key)));
        await page.locator('#restart').click();
        assert.equal(await page.locator('#reason').inputValue(),'');
        assert.equal(await page.locator('#insight').textContent(),'');
        assert.equal(await page.locator('#export').isDisabled(),true);
        await page.locator('[data-trial]').last().click();
        assert.equal(await page.locator('#trial h2').innerText(),'EURGBP');
        await page.locator('.a-close').scrollIntoViewIfNeeded();
        await page.locator('.a-close img').evaluate(img=>img.decode());
        await capture('05-sunrise');
      }
      await fits();
      if(width===1440){
        await page.locator('header.bar .action').click();
        await page.locator('#ym-auth-email').waitFor({timeout:15000});
        await page.goto(path);
      }else await page.locator('.lab-footer a').first().click();
      await page.locator('.study').first().waitFor();
      results.push({id,width});
    }
    await page.goto(path+'live.html?concept=03');
    await page.locator('.stage-buttons').waitFor();
    await page.locator('.tour-row a').click();
    await page.locator('.concept-living').waitFor();
    assert.equal(await page.locator('.trade-pick').count(),3);
    assert.match(await page.locator('.chart-disclaimer').innerText(),/not actual account performance/);
    assert.equal(await page.locator('.living-slanted-track').evaluate(el=>getComputedStyle(el).animationName),'none');
    await page.locator('[data-trade="1"]').click();
    assert.equal(await page.locator('[data-trade="1"]').getAttribute('aria-pressed'),'true');
    await page.locator('.living-inspector input').press('Home');
    assert.match(await page.locator('.living-inspector output').textContent(),/^08:00/);
    assert.match(await page.locator('.market-svg').getAttribute('aria-label'),/EURUSD/i);
    {
      const id='tour';
      {
        const living=page.locator('.concept-living');
        assert.equal(await living.count(),1,'Living Desk is present');
        assert.equal(await page.locator('.living-bull-backdrop').count(),1,
          'Hero has a single red-and-silver rising bull background asset');
        await page.waitForFunction(()=>{
          const image=document.querySelector('.living-bull-backdrop');
          return image && image.complete && image.naturalWidth>=1000;
        },null,{timeout:10000});
        assert.ok(await page.locator('.living-bull-backdrop').evaluate(image=>{
          const style=getComputedStyle(image);
          return image.parentElement.classList.contains('living-hero-copy') &&
            style.position==='absolute' &&
            Number(style.opacity)>=.14 && Number(style.opacity)<=.4;
        }), 'Bull is integrated as restrained background artwork, not a floating card');
        assert.ok(await page.locator('.living-slanted-divider').evaluate(ribbon=>{
          const next=ribbon.nextElementSibling;
          return getComputedStyle(ribbon).borderTopWidth==='0px' &&
            getComputedStyle(next).borderTopWidth==='0px' &&
            getComputedStyle(ribbon).height===getComputedStyle(ribbon.querySelector('.living-slanted-ribbon')).height;
        }), 'Angled red ribbon alone separates the hero and next section, without a second line');
        const marquee = await page.locator('.living-slanted-ribbon').evaluate(el => {
          const groups = [...el.querySelectorAll('.living-slanted-group')];
          const width = groups[0]?.getBoundingClientRect().width || 0;
          return { phraseWidth: width, copies: groups.length, viewportWidth: el.clientWidth,
            dividers: groups[0]?.querySelectorAll('i').length || 0,
            arrowColor: groups[0] ? getComputedStyle(groups[0].querySelector('i'), '::after').color : '',
            arrowContent: groups[0] ? getComputedStyle(groups[0].querySelector('i'), '::after').content : '',
            arrowTransform: groups[0] ? getComputedStyle(groups[0].querySelector('i'), '::after').transform : '',
            wordGap: groups[0] ? parseFloat(getComputedStyle(groups[0]).gap) : 0 };
        });
        assert.ok(marquee.phraseWidth > 200 && marquee.copies * marquee.phraseWidth >= marquee.viewportWidth + marquee.phraseWidth,
          'The signature ribbon fills its viewport and a complete seamless repeat at every tested width');
        assert.equal(marquee.dividers, 5, 'Every process word is followed by a small arrow divider');
        assert.equal(marquee.arrowColor, 'rgb(23, 9, 12)', 'Ribbon separators remain black');
        assert.match(marquee.arrowContent,/→/,'Arrows point horizontally to the right');
        assert.equal(marquee.arrowTransform,'none','Divider arrows are not rotated');
        assert.ok(marquee.wordGap>=27,'Ribbon wording has more room');
        assert.equal(await page.locator('.living-pointer-ring').count(), 0,
          'Reduced-motion mode retains a normal system pointer');
        assert.equal(await page.locator('.living-grid-glow').count(), 0,
          'Decorative cursor grid is entirely disabled under reduced motion');
        assert.equal(await page.locator('.living-shift-visual img').count(),1,
          'The shift section uses a single original editorial illustration');
        assert.match(await page.locator('.living-shift-visual img').getAttribute('src'),
          /manifesto-decision-study\.svg$/);
        assert.ok(await page.locator('.living-shift-copy').getByText(/What you chose to do/i).count(),
          'The new section contrasts result and decision evidence');
        assert.ok(await page.locator('.living-section-id').first().evaluate(el=>{
          const style=getComputedStyle(el);
          return style.boxShadow.includes('10px 8px');
        }), 'Small red section plaques have a stronger but restrained offset shadow');
        assert.ok(await page.locator('.living-bull-backdrop').evaluate(image=>{
          const body=image.parentElement.getBoundingClientRect();
          const bull=image.getBoundingClientRect();
          return bull.width>=body.width*1.05 && bull.width<body.width*1.6;
        }), 'Bull is incrementally larger without becoming a full-width replacement hero');
        assert.equal(await page.locator('#connector, a[href="#connector"]').count(),0);
        assert.equal(await page.locator('#method + #practice').count(),1);
        assert.match(await page.locator('#practice .living-section-id').innerText(),/03\s*\/\s*WHY IT MATTERS/);
        assert.ok(await page.locator('.living-section-id').first().evaluate(el=>
          parseFloat(getComputedStyle(el).fontSize)>=11),'Section number plaques are visibly enlarged');
        if(width>=940) assert.ok(await page.locator('.living-outro-inner').evaluate(el=>{
          const p=el.querySelector('p').getBoundingClientRect();
          const actions=el.querySelector(':scope > div').getBoundingClientRect();
          return actions.left>=p.right-2 && Math.abs(actions.top-p.top)<110;
        }),'Final CTAs sit beside the closing paragraph on desktop');
        assert.equal(await page.locator('.living-explorer-detail-image').count(),1,
          'Selected detail area has one large contextual image');
        // The full-panel artwork is intentionally lazy-loaded; reveal the
        // section before requiring the image to be decoded.
        await page.locator('.living-explorer-detail').scrollIntoViewIfNeeded();
        await page.waitForFunction(()=>{
          const img=document.querySelector('.living-explorer-detail-image');
          return img && img.complete && img.naturalWidth>=600;
        },null,{timeout:10000});
        assert.match(await page.locator('.living-explorer-detail-image').getAttribute('src'),
          /detail-journal\.svg$/,'Journal begins with its own full-panel illustration');
        assert.ok(await page.locator('.living-explorer-detail-image').evaluate(img=>{
          const box=img.getBoundingClientRect(),panel=img.parentElement.getBoundingClientRect();
          const style=getComputedStyle(img);
          return style.position==='absolute' && style.objectFit==='cover' &&
            box.width>=panel.width*.95 && box.height>=panel.height*.95;
        }), 'The selected-area illustration fills the full feature-detail panel');

        assert.equal(await page.locator('.living-decision-note').count(),0,'Floating chart note removed');
        assert.ok(await page.locator('.chart-shell-living').evaluate(el => {
          const style = getComputedStyle(el);
          return style.backgroundImage.includes('linear-gradient') &&
            style.backgroundImage.includes('radial-gradient') &&
            el.querySelectorAll('.level').length === 3;
        }), 'The restrained terminal chart retains all three semantic trading levels');
        assert.ok(await page.locator('.chart-shell-living').evaluate(el=>{
          const root=getComputedStyle(el);
          const target=root.getPropertyValue('--chart-positive').trim();
          const stop=root.getPropertyValue('--chart-negative').trim();
          const ink=root.getPropertyValue('--chart-ink').trim();
          return target!=='#fff' && target!==stop && ink!==target &&
            root.backgroundImage.includes('linear-gradient');
        }), 'Dark chart uses distinct terminal ink, target, and stop colors');
        assert.equal(await page.locator('.chart-shell-living .chart-watermark').evaluate(el=>
          getComputedStyle(el).position), 'absolute',
          'YM/FX chart watermark overlays the graph rather than displacing the plot');
        assert.equal(await page.locator('.chart-shell-living > .living-recent').count(),1,
          'Line chart and recent trades now form one integrated panel');
        await page.locator('[data-living-phase="2"]').click();
        assert.equal(await page.locator('[data-living-phase="2"]').getAttribute('aria-pressed'),'true',
          'Four-stage process selector is interactive');
        assert.match(await page.locator('[data-living-step-title]').innerText(),/hypothesis|experiment/i);
        assert.equal(await page.locator('[data-living-step-chips] > span').count(),3,
          'Each moment has exactly three contextual learning anchors');
        assert.match(await page.locator('[data-living-step-chips]').innerText(),/hypothesis/i);
        await page.locator('[data-living-next]').click();
        assert.equal(await page.locator('[data-living-phase="3"]').getAttribute('aria-pressed'),'true',
          'Step navigation advances the decision process');
        assert.match(await page.locator('[data-living-step-chips]').innerText(),/rule deviations/i);
        assert.equal(await page.locator('[data-living-next]').innerText(),'Start again: Plan →');
        assert.equal(await page.locator('.living-method-steps > button').count(),4,
          'Four illustrated steps form a single horizontal selector at desktop sizes');
        assert.equal(await page.locator('.living-step-symbol svg').count(),4,
          'Every journey stage has a distinct real vector icon');
        assert.equal(await page.locator('.living-section-id').first().evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(230, 0, 18)',
          'CLabs-style true scarlet title plates replace the old pink/maroon color');
        assert.equal(await living.evaluate(el=>getComputedStyle(el).getPropertyValue('--living-red').trim()),'#e60012',
          'Concept 03 uses true scarlet across all sections');
        assert.ok(await page.locator('.living-hero').evaluate(el => {
          const opacity=Number(getComputedStyle(el,'::after').opacity);
          const style=getComputedStyle(el,'::after');
          return opacity>0 && opacity<.05 &&
            style.backgroundImage.includes('linear-gradient') &&
            !style.backgroundImage.includes('conic-gradient') &&
            style.backgroundSize.includes('60px 60px');
        }), 'Original subtle 60px line-grid pattern is restored');
        const theme=page.locator('[data-living-theme-toggle]');
        await theme.click();
        assert.equal(await living.getAttribute('data-living-theme'),'light','Appearance switcher works');
        assert.equal(await theme.getAttribute('aria-pressed'),'true','Appearance is accessible');
        assert.ok((await page.evaluate(()=>document.documentElement.scrollWidth))<=width+2,
          'Light appearance has no horizontal overflow');
        if(width===390 || width===1440) {
          await page.evaluate(()=>window.scrollTo(0,0));
          await page.screenshot({path:`artifacts/home-lab/03-light-${width}.png`,animations:'disabled'});
        }
        await theme.click();
        assert.equal(await living.getAttribute('data-living-theme'),'dark','Appearance can be restored');
        const tour=page.locator('[data-living-cycle]');
        await tour.click();
        assert.equal(await tour.getAttribute('aria-pressed'),'true','Process tour can start');
        await tour.click();
        assert.equal(await tour.getAttribute('aria-pressed'),'false','Process tour can be paused');
        assert.equal(await page.locator('[data-explorer-area]').count(),18,'All eighteen actual platform areas are present');
        if(width===1440){
          const assets=await page.evaluate(async()=>{
            const urls=[...document.querySelectorAll('[data-explorer-area]')].map((_,i)=>{
              const names=['journal','trades','weekly-reviews','analytics','playbook','setups',
                'risk-management','goals','market-sessions','testing-workspace','brokers-charting',
                'copy-studio','ai-insights','media-library','notes','study-material','mt5-connections','calendar'];
              return '/home-lab/arts/detail-'+names[i]+'.svg';
            });
            return Promise.all(urls.map(async url=>({url,status:(await fetch(url)).status})));
          });
          const topicAssets=await page.evaluate(async()=>{
            const slugs=['journal','trades','weekly-reviews','analytics','playbook','setups',
              'risk-management','goals','market-sessions','testing-workspace','brokers-charting',
              'copy-studio','ai-insights','media-library','notes','study-material','mt5-connections','calendar'];
            return Promise.all(slugs.map(async slug=>{
              const response=await fetch('/home-lab/arts/topic-'+slug+'.svg');
              return response.ok&&(await response.text()).includes('ILLUSTRATIVE ART');
            }));
          });
          assert.ok(topicAssets.every(Boolean),'All 18 topic images are self-hosted and present');
          assert.equal(assets.length,18,'Artwork coverage includes all platform areas');
          assert.ok(assets.every(item=>item.status===200),
            'All eighteen full-panel artwork assets are available in the built preview');
        }
        if(width===1440) {
          assert.equal(await page.locator('.living-hero > .living-ambient').evaluate(el=>
            getComputedStyle(el).position),'absolute',
            'Decorative ambience must not occupy a hero grid cell');
          assert.equal(await page.locator('.living-hero > .living-grid-glow').count(),0,
            'Reduced-motion browser must not inject the decorative grid glow');
          const layout=await page.locator('.living-hero').evaluate(hero=>{
            const copy=hero.querySelector('.living-hero-copy').getBoundingClientRect();
            const chart=hero.querySelector('.living-hero-visual').getBoundingClientRect();
            return {copyLeft:copy.left,copyRight:copy.right,chartLeft:chart.left,
              copyTop:copy.top,chartTop:chart.top,heroBottom:hero.getBoundingClientRect().bottom};
          });
          assert.ok(layout.chartLeft>layout.copyLeft+250 && layout.chartTop<layout.heroBottom,
            'Desktop hero must present text and chart beside one another, not in a displaced grid row');
          assert.ok(Math.abs(layout.chartTop-layout.copyTop)<250,
            'Headline and illustrative chart must share the first hero row');
          const heading=await page.locator('.living-headline').evaluate(el=>({
            size:parseFloat(getComputedStyle(el).fontSize),
            width:el.getBoundingClientRect().width
          }));
          assert.ok(heading.size>=60 && heading.width>=425,
            'Larger headline stretches next to the chart');
        }
        assert.equal(await page.locator('.living-line-svg').count(),1,'Hero uses the original-style line chart, not candlesticks');
        assert.equal(await page.locator('.living-line-svg .candle').count(),0,'Hero has no candlesticks');
        assert.equal(await page.locator('[data-recent-trade]').count(),3,'Recent fictional trades are available');
        assert.equal(await page.locator('.living-slanted-divider').count(),1,'Angled signature ribbon divides the page');
        assert.match(await page.locator('.living-recent-head').innerText(),/FICTIONAL RESULTS/i);
        assert.match(await page.locator('.living-line-svg').getAttribute('aria-label'),/EURUSD/i);
        await page.locator('[data-recent-trade="2"]').click();
        assert.equal(await page.locator('[data-recent-trade="2"]').getAttribute('aria-pressed'),'true','Recent-trade card selects a scenario');
        assert.match(await page.locator('.living-line-svg').getAttribute('aria-label'),/US100/i);
        assert.equal(await page.locator('[data-story-step]').count(),4,'Evidence story includes intent through adjustment');
        assert.match(await page.locator('[data-story-title]').innerText(),/foundation for a useful review/i);
        assert.equal(await page.locator('.story-checklist li').count(),3);
        await page.locator('[data-story-step="2"]').click();
        assert.equal(await page.locator('[data-story-step="2"]').getAttribute('aria-pressed'),'true');
        assert.match(await page.locator('[data-story-title]').innerText(),/evidence supports/i);
        await page.locator('[data-story-step="3"]').click();
        assert.match(await page.locator('[data-story-label]').innerText(),/ADJUSTMENT/i);
        assert.match(await page.locator('.living-story-art').getAttribute('src'),/story-adjustment\.svg/,
          'Selected story has unique adjustment artwork');
        await page.locator('[data-explorer-area="11"]').click();
        assert.match(await page.locator('.living-explorer-detail-image').getAttribute('src'),
          /detail-copy-studio\.svg$/,'Switching categories updates the large artwork');
        assert.match(await page.locator('.living-explorer-topic-image').getAttribute('src'),
          /topic-copy-studio\.svg$/,'Switching categories updates the editorial topic image');
        // On mobile the category selector is above the artwork; reveal the detail
        // again so the replacement SVG can complete its lazy-load lifecycle.
        await page.locator('.living-explorer-detail').scrollIntoViewIfNeeded();
        await page.waitForFunction(()=>{
          const img=document.querySelector('.living-explorer-detail-image');
          return img && img.complete && img.naturalWidth>=600;
        },null,{timeout:8000});
        assert.match(await page.locator('[data-explorer-heading]').innerText(),/Copy Studio/);
        await page.locator('[data-explorer-feature="2"]').click();
        assert.equal(await page.locator('.living-explorer-detail').getAttribute('data-detail-feature'),'2',
          'Detail panel follows the selected function without losing category context');
        assert.match(await page.locator('[data-explorer-feature-name]').innerText(),/Local consent/i);
        assert.match(await page.locator('[data-explorer-feature-why]').innerText(),/authoriz/i);
        await page.locator('[data-explorer-area="0"]').click();
        assert.match(await page.locator('.living-explorer-detail-image').getAttribute('src'),
          /detail-journal\.svg$/,'Returning to the journal restores its dedicated illustration');
        assert.match(await page.locator('.living-explorer-topic-image').getAttribute('src'),
          /topic-journal\.svg$/,'Returning to the journal restores its topic image');
        assert.equal(await page.locator('[data-explorer-feature]').count(),4,'Journal has specific functions');
        await page.locator('[data-explorer-search]').fill('risk');
        assert.ok((await page.locator('[data-explorer-area]:visible').count())>=1,'Category filter responds');
        await page.locator('[data-explorer-search]').fill('');
        assert.equal(await page.locator('[data-explorer-area]:visible').count(),18,'Clearing filter restores catalog');
        assert.ok((await page.evaluate(()=>document.documentElement.scrollWidth))<=width+2,
          'Expanded platform explorer must not overflow horizontally');
        assert.equal(await page.locator('.living-explorer-area-art').count(),0,
          'Global background illustration removed from middle feature column');
        assert.equal(await page.locator('.living-explorer-topic-image').count(),1,
          'The middle topic has one dedicated image');
        await page.locator('.living-explorer-topic-image').scrollIntoViewIfNeeded();
        await page.waitForFunction(()=>{
          const image=document.querySelector('.living-explorer-topic-image');
          return image && image.complete && image.naturalWidth>=900;
        },null,{timeout:9000});
        assert.match(await page.locator('.living-explorer-topic-image').getAttribute('src'),
          /topic-journal\.svg$/,'Journal uses its own editorial scene');

        const topicLayout=await page.locator('.living-explorer-topic').evaluate(el=>{
          const media=el.querySelector('.living-explorer-topic-media');
          const heading=el.querySelector('h3');
          const marker=el.querySelector('.living-explorer-kicker');
          const intro=el.querySelector('p');
          const photo=getComputedStyle(media,'::before').backgroundImage;
          const a=media.getBoundingClientRect(),b=heading.getBoundingClientRect(),
            c=marker.getBoundingClientRect(),d=intro.getBoundingClientRect();
          return {
            photo,
            titleInside:b.top>=a.top&&b.bottom<=a.bottom+1,
            markerUpperLeft:c.left>=a.left&&c.left-a.left<=25&&c.top>=a.top&&c.top-a.top<=25,
            descriptionBelow:d.top>=a.bottom-2,
          };
        });
        assert.ok(await page.locator('.living-explorer-topic-media').evaluate(el=>{
          const state=el.dataset.photoState;
          const fallback=getComputedStyle(el.querySelector('.living-explorer-topic-image')).opacity;
          return /\/assets\/editorial\/journal[.]webp$/.test(el.dataset.photoUrl||'') &&
            ['loading','ready','fallback'].includes(state) &&
            (state==='fallback'||Number(fallback)===0);
        }), 'Explorer never flashes a different SVG while an editorial photo is loading');
        assert.ok(topicLayout.titleInside,'Topic title overlays its photograph');
        assert.ok(topicLayout.markerUpperLeft,'Topic section marker sits at the image upper-left');
        assert.ok(topicLayout.descriptionBelow,'Topic description remains readable below the photograph');
        assert.equal(await page.locator('.living-explorer-topic-art').count(),0,
          'The former atlas sprite is replaced by topic-specific imagery');
        assert.ok(await page.locator('.living-explorer-detail-image').evaluate(el=>{
          const style=getComputedStyle(el),opacity=Number(style.opacity);
          return opacity>=.16&&opacity<=.25&&style.pointerEvents==='none';
        }), 'Right-panel backdrop stays slightly above its original faint opacity');
        assert.equal(await page.locator('.living-explorer-disclaimer').count(),0,
          'Removed requested bottom detail disclaimer');
        assert.equal(await page.locator('.living-area-icon').count(),18,
          'All 18 actual dashboard areas have relevant vector icons');
        assert.ok(await page.locator('.living-explorer-area-number').first().evaluate(el=>
          getComputedStyle(el).color==='rgb(18, 22, 26)' &&
          getComputedStyle(el).backgroundColor==='rgb(245, 247, 248)'),
          'Small white category badges have black numbering in both themes');
        assert.ok(await page.locator('.living-area-icon').first().evaluate(el=>
          getComputedStyle(el).color!==getComputedStyle(el.parentElement).color),
          'Area icons have a distinct red identity');
        if(width===1440) {
          const distinct=await page.evaluate(async()=>{
            const names=['trades','weekly-reviews','analytics','setups','risk-management','goals',
              'testing-workspace','brokers-charting','copy-studio','media-library','notes',
              'study-material','calendar'];
            return Promise.all(names.map(async name=>{
              const response=await fetch('/home-lab/arts/detail-'+name+'.svg');
              const svg=await response.text();
              return response.ok && !/M66 440L155|M90 400L170|M153 430L220/.test(svg);
            }));
          });
          assert.ok(distinct.every(Boolean),
            'Platform-specific artwork must not reuse the same generic rising trend path');
        }
        assert.equal(await page.locator('.living-area-icon path').count(),18,
          'The icons must contain rendered SVG geometry, not just empty containers');
        assert.ok(await page.locator('.living-area-icon path').first().evaluate(el=>el.getTotalLength()>6),
          'The rendered icon path must have visible length');
        assert.equal(await page.locator('.living-explorer-area .living-option-arrow').count(),18,
          'Every area has a right-pointing directional arrow');
        assert.equal(await page.locator('.living-explorer-feature .living-option-arrow').count(),4,
          'All selected journal functions have matching right arrows');
        assert.equal(await page.locator('.living-process-art .living-phase-art').count(),0,
          'Orbit panel must remain without background illustration');
        assert.ok(await page.locator('.living-method-panel-copy > .living-phase-art').evaluate(el=>{
          const r=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect();
          return el.tagName==='IMG' && el.getAttribute('src')?.includes('phase-') &&
            r.left>=p.left-2 && r.right<=p.right+p.width*.2;
        }), 'Stage art is confined to its matching text section');
        assert.equal(await page.locator('.living-story-card-art').count(),0,
          'Narrative step selectors contain text only, with no duplicate image downloads');
        assert.equal(await page.locator('.living-story-spotlight > .living-story-art').count(),1,
          'Only the expanded story uses a visual');
        assert.ok(await page.locator('.living-story-step').first().evaluate(el=>{
          const corner=getComputedStyle(el,'::before');
          const corner2=getComputedStyle(el,'::after');
          return corner.backgroundImage.includes('linear-gradient') &&
            corner2.backgroundImage.includes('linear-gradient') &&
            getComputedStyle(el.querySelector('small')).display==='none';
        }), 'Four cards follow the minimal two-corner reference with no tiny body clutter');
        assert.ok(await page.locator('.living-story-spotlight>.living-story-art').evaluate(el=>{
          const p=el.parentElement.getBoundingClientRect(),r=el.getBoundingClientRect();
          return el.tagName==='IMG' && r.left>p.left+p.width*.2;
        }), 'Story illustration is positioned on the right of its narrative');
        assert.ok(await page.locator('.living-story-spotlight>.living-story-art').evaluate(el=>
          Number(getComputedStyle(el).opacity)>=.28),'Spotlight art gains slightly more visibility');
        assert.ok(await page.locator('.living-step.is-current').evaluate(el => {
          const color=getComputedStyle(el).backgroundColor.match(/\d+/g)?.map(Number)||[];
          return color[0]<70 && Math.abs(color[0]-color[1])<20 && Math.abs(color[0]-color[2])<20;
        }), 'Selected decision cards remain neutral, without a maroon/purple fill');
      }
      await page.evaluate(()=>window.scrollTo(0,0));
      await page.screenshot({path:`artifacts/home-lab/${id}-${width}.png`,animations:'disabled'});
      if(width===390 || width===1440) {
        await page.screenshot({path:`artifacts/home-lab/${id}-full-${width}.png`,fullPage:true,animations:'disabled'});
      }

    }
    // The public landing route deliberately hides the design-lab switcher.
    // Inspect this route too: gallery sticky controls can cover section captures.
    if(width===390 || width===1440){
      const live=await page.goto(base+'/home-lab/tour.html',
        {waitUntil:'domcontentloaded'});
      assert.equal(live?.status(),200,'Live Concept 03 page is reachable');
      await page.locator('#method + #practice').waitFor();
      assert.equal(await page.locator('#connector').count(),0);
      assert.equal(await page.locator('#lab-switcher').evaluate(el=>getComputedStyle(el).display),
        'none','Live page has no design-lab navigation overlay');
      assert.ok(await page.locator('.skip-link').evaluate(el=>{
        const r=el.getBoundingClientRect();
        return r.width<=2 && r.height<=2;
      }),'Skip navigation stays offscreen except when keyboard focused');
      const skip=page.locator('.skip-link');
      await skip.focus();
      assert.ok(await skip.evaluate(el=>el.getBoundingClientRect().width>60),
        'Keyboard focus restores visible skip navigation');
      assert.ok((await page.evaluate(()=>document.documentElement.scrollWidth))<=width+2,
        'Live Concept 03 page does not overflow horizontally');
    }
    assert.deepEqual(errors,[],'No runtime errors at '+width+'px');
    await page.close();
  }
  console.log(JSON.stringify({passed:true,designs:5,widths:[390,768,1440],checks:results.length,
    summary:'Five homepage studies, responsive variants, active trade charts, accessible original-inspired decisions, theme switching and labeled illustrative data'}));
  const motion=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'no-preference'});
  await motion.goto(path+'tour.html',{waitUntil:'domcontentloaded'});
  assert.equal(await motion.locator('.signature-ribbon').count(),0,
    'The redundant top ribbon is absent');
  assert.equal(await motion.locator('.living-hero-copy').evaluate(el=>getComputedStyle(el).animationName),
    'living-hero-enter','The Living Desk hero has a controlled entrance animation');
  assert.equal(await motion.locator('.living-slanted-track').evaluate(el=>getComputedStyle(el).animationName),
    'living-refined-ribbon','The angled divider loops by a measured phrase width');
  await motion.mouse.move(200, 280);
  await motion.waitForFunction(() => document.body.classList.contains('living-cursor-active'));
  assert.equal(await motion.locator('.living-pointer-ring').count(), 1,
    'Fine-pointer visits receive exactly one ring');
  assert.equal(await motion.locator('.living-pointer-dot').count(), 1,
    'The ring has one red centre dot');
  await motion.waitForFunction(()=>document.querySelector('.living-hero')?.dataset.gridGlow==='on');
  assert.equal(await motion.locator('.living-grid-glow').count(),6,
    'One background-only red grid glow is constructed for every narrative section');
  assert.equal(await motion.locator('.living-manifesto > .living-grid-glow').count(),1,
    'The Shift shares the same underlying ambient grid without changing its content');
  assert.ok(await motion.locator('.living-hero > .living-grid-glow').evaluate(el=>{
    const style=getComputedStyle(el);
    return style.position==='absolute' && style.pointerEvents==='none' && style.zIndex==='0';
  }), 'Grid lighting can never intercept clicks or sit in front of hero content');
  const motionMethod=motion.locator('.living-method');
  const motionTour=motion.locator('[data-living-cycle]');
  assert.equal(await motionTour.getAttribute('aria-pressed'),'true',
    'The walkthrough is enabled but not yet started before section entry');
  assert.equal(await motionMethod.getAttribute('data-living-auto-state'),'offscreen',
    'The walkthrough must not run while its panel is offscreen');
  await motion.locator('.living-method-panel').scrollIntoViewIfNeeded();
  assert.equal(await motion.locator('.living-tour-progress').count(),1,
    'The guided walkthrough has exactly one circular progress stroke');
  assert.equal(await motion.locator('.living-tour-marker').count(),1,
    'One dot travels around the circular timeline');
  assert.equal(await motion.locator('.living-tour-progress').getAttribute('pathLength'),'100',
    'Arc progress is normalized to a measurable full turn');
  assert.ok(await motion.locator('.living-method-steps').evaluate(el=>{
    const steps=[...el.querySelectorAll('button[data-living-phase]')];
    return steps.length===4 && Math.abs(steps[0].getBoundingClientRect().top-steps[3].getBoundingClientRect().top)<5;
  }), 'Four steps form one continuous horizontal journey at desktop widths');
  await motion.mouse.move(2,2);
  await motion.waitForFunction(()=>
    document.querySelector('.living-method')?.dataset.livingAutoState==='playing',
    null,{timeout:6500});
  assert.ok(await motion.locator('.living-tour-progress').evaluate(el=>
    Math.abs(parseFloat(getComputedStyle(el).transitionDuration)-3.5)<.15),
    'A full guided stage takes 3.5 seconds, synchronized to the ring loader');
  const beforeArc=await motion.locator('.living-tour-progress').evaluate(el=>
    parseFloat(getComputedStyle(el).strokeDashoffset));
  await motion.waitForTimeout(300);
  const afterArc=await motion.locator('.living-tour-progress').evaluate(el=>
    parseFloat(getComputedStyle(el).strokeDashoffset));
  assert.ok(afterArc < beforeArc,
    'Thin circular progress fills continuously while the guide is playing');
  assert.equal(await motion.locator('[data-living-cycle-status]').innerText(),
    'AUTO · READ AT YOUR PACE');
  await motion.locator('.living-method-panel-copy').hover();
  await motion.waitForFunction(()=>
    document.querySelector('.living-method')?.dataset.livingAutoState==='hover-paused',
    null,{timeout:4500});
  const whenPaused=await motion.locator('[data-living-step-number]').innerText();
  await motion.waitForTimeout(850);
  assert.equal(await motion.locator('[data-living-step-number]').innerText(),whenPaused,
    'Hovering must stop the automatic decision loop');
  await motion.mouse.move(2,2);
  await motion.waitForFunction(()=>
    document.querySelector('.living-method')?.dataset.livingAutoState==='playing',
    null,{timeout:4500});
  await motion.waitForFunction(before=>
    document.querySelector('[data-living-step-number]')?.textContent!==before,
    whenPaused,{timeout:12500});
  assert.notEqual(await motion.locator('[data-living-step-number]').innerText(),whenPaused,
    'Autoplay resumes the remaining reading interval after hover leaves');
  await motion.locator('[data-living-phase="1"]').click();
  assert.match(await motion.locator('.living-phase-art').getAttribute('src'),/phase-capture\.svg/,
    'Selected stage switches one stable illustrative subject');
  assert.equal(await motionTour.getAttribute('aria-pressed'),'false',
    'Choosing a stage pauses the automated walkthrough to respect the user');
  assert.equal(await motion.locator('.living-method-panel-copy > .living-phase-art').count(),1,
    'Only one image is ever mounted in the method narrative');
  const arrow=motion.locator('.living-explorer-area .living-option-arrow').first();
  await motion.locator('[data-explorer-area="0"]').hover();
  assert.ok(await arrow.evaluate(el=>getComputedStyle(el).transform!=='none'),
    'Right-facing explorer arrow moves when hovered');
  const featureArrow=motion.locator('.living-explorer-feature .living-option-arrow').first();
  await motion.locator('[data-explorer-feature="0"]').hover();
  assert.ok(await featureArrow.evaluate(el=>getComputedStyle(el).transform!=='none'),
    'Function arrow has matching hover motion');
  await motionTour.click();
  assert.equal(await motionTour.getAttribute('aria-pressed'),'true',
    'The visitor can restart guidance after a manual selection');
  await motionTour.click();
  assert.equal(await motionTour.getAttribute('aria-pressed'),'false',
    'The visitor can pause that guidance again');
  // Re-enable the guide after the manual-mode assertion before testing hover pause.
  await motionTour.click();
  await motion.locator('[data-living-phase="2"]').hover();
  assert.equal(await motion.locator('[data-living-step-number]').innerText(),'03',
    'Hovering Test selects that process stage immediately');
  assert.equal(await motionMethod.getAttribute('data-living-auto-state'),'hover-paused',
    'Only hovered step or explanation pauses the walkthrough');
  await motion.mouse.move(2,2);
  assert.equal(await motion.locator('#connector').count(),0);
  await motion.close();
} finally {
  await browser.close();
}
