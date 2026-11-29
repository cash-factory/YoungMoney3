import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';

const base = (process.env.YM3_PREVIEW_URL || 'http://127.0.0.1:4173/').replace(/\/$/, '');
const path = `${base}/home-lab/`;
const browser = await chromium.launch({headless:true});
const results=[];
await mkdir('artifacts/home-lab',{recursive:true});
try {
  for(const width of [390,768,1440]) {
    const page = await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const gallery = await page.goto(path,{waitUntil:'domcontentloaded'});
    assert.equal(gallery?.status(),200,'Public concept gallery must be accessible without login');
    await page.locator('.concept-choice').first().waitFor();
    assert.equal(await page.locator('.concept-choice').count(),6,'All six design choices must be visible');
    assert.ok((await page.evaluate(()=>document.documentElement.scrollWidth))<=width+2,'Gallery must not overflow horizontally');
    for(const id of ['01','02','03','04','05','06']) {
      const response = await page.goto(`${path}?concept=${id}`,{waitUntil:'domcontentloaded'});
      assert.equal(response?.status(),200,'Standalone concept '+id+' must be accessible');
      await page.locator(`.concept[data-design="${id}"]`).waitFor();
      assert.equal(await page.locator('.signature-ribbon').count(),id==='06'?0:1,
        'Only Concept 06 removes the redundant top ribbon; other designs retain theirs');
      assert.equal(await page.locator('.trade-pick').count(),3,'Each concept offers three trade examples');
      assert.ok((await page.locator('.chart-disclaimer').innerText()).includes('not actual account performance'),
        'Sample trades cannot masquerade as live evidence');
      assert.ok((await page.evaluate(()=>document.documentElement.scrollWidth))<=width+2,
        `Design ${id} must not overflow horizontally at ${width}px`);
      if(id==='06'){
        assert.equal(await page.locator('.living-slanted-track').evaluate(el=>getComputedStyle(el).animationName),
          'none','Single remaining angled ribbon respects reduced motion');
      }else{
        assert.equal(await page.locator('.ribbon-motion').evaluate(el=>getComputedStyle(el).animationName),
          'none','Other concepts respect reduced motion');
      }
      await page.locator('[data-trade="1"]').click();
      assert.equal(await page.locator('[data-trade="1"]').getAttribute('aria-pressed'),'true','Trade selector is interactive');
      assert.match(await page.locator('.market-svg').getAttribute('aria-label'),/EURUSD/i);
      assert.ok(await page.getByRole('link',{name:/Next concept/}).count()===1,'Comparison navigation exists');
      if(id==='06') {
        const living=page.locator('.concept-living');
        assert.equal(await living.count(),1,'Original-inspired sixth concept is present');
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
        assert.equal(await page.locator('.living-connector').count(),1,
          'The Connector is a unique evidence-bridge experience');
        const connector=page.locator('#connector');
        assert.equal(await connector.locator('.bridge-stage').count(),1,
          'Connector has one wide 3D evidence stage, not a rotating card carousel');
        assert.equal(await connector.locator('.trace-terminal-screen').count(),1);
        assert.equal(await connector.locator('.trace-journal-head').count(),1);
        assert.equal(await connector.locator('[data-trace-play]').count(),1);
        assert.equal(await connector.locator('.bridge-glass').count(),2,
          'Terminal and journal are separate frosted-glass stations');
        assert.equal(await connector.locator('.frost-card').count(),0,
          'Previous rotating card stack has been replaced');
        assert.equal(await connector.locator('.bridge-static-path').count(),1,
          'Fallback signal path exists without requiring WebGL');
        const controls=connector.locator('button[data-bridge-chapter]');
        const titles=[
          'Start with the account you choose.',
          'Keep events in their original order.',
          'Put decisions next to the facts.',
          'Reconnect without rewriting the past.'
        ];
        assert.equal(await controls.count(),titles.length);
        for(const [index,title] of titles.entries()){
          await controls.nth(index).click();
          assert.equal(await connector.getAttribute('data-stage'),String(index));
          assert.equal(await controls.nth(index).getAttribute('aria-pressed'),'true');
          assert.equal(await connector.locator('[data-bridge-title]').innerText(),title);
          const rows=connector.locator('[data-trace-records] .trace-record');
          assert.equal(await rows.count(),3,'Every chapter has three concrete evidence examples');
          const expected=[
            ['Selected terminal','Broker & server','Capture-only intent'],
            ['Opening fill','First protective stop','Later SL / TP edits'],
            ['Execution evidence','Plan & setup','Decision pattern'],
            ['Connection interrupted','Broker-history fill','Unobserved modifications']
          ][index];
          assert.deepEqual(await rows.locator('.trace-record-copy b').allTextContents(),expected,
            'The illustrated record changes with the chapter, not only the paragraph');
          assert.equal(await connector.locator('[data-core-kicker]').count(),1);
          assert.equal(await connector.locator('.trace-core-plate').count(),1,
            'A dimensional glass Connector is the centre of the stage');
          assert.ok(await controls.nth(index).evaluate(el=>{
            const r=el.getBoundingClientRect();
            return r.left>=-1 && r.right<=innerWidth+1;
          }),'Connector controls stay in the viewport');
        }
        await connector.locator('[data-bridge-next]').click();
        assert.equal(await connector.getAttribute('data-stage'),'0');
        await controls.last().click();
        assert.match(await connector.locator('[data-bridge-note]').innerText(),/may remain unknown/i);
        assert.equal(await connector.getAttribute('data-renderer'),'static',
          'Reduced-motion mode avoids starting the WebGL engine');
        assert.equal(await connector.locator('canvas.bridge-webgl').count(),0,
          'Reduced-motion pages do not allocate a WebGL canvas');
        assert.ok(await connector.locator('.bridge-stage').evaluate(el=>{
          const s=getComputedStyle(el);
          return s.borderTopWidth==='0px' && s.boxShadow==='none';
        }),'Evidence Bridge remains open and unboxed');
        if(width===1440){
          const assets=[
            'concept-06-bridge.css',
            'concept-06-bridge3d.js',
            'vendor/three-r187/three.module.js',
            'vendor/three-r187/three.core.js',
            'vendor/three-r187/LICENSE'
          ];
          for(const item of assets){
            const response=await page.request.get(base+'/home-lab/'+item);
            assert.equal(response.status(),200,'Self-hosted pinned renderer asset is available: '+item);
          }
        }
        const layout=await connector.locator('.trace-stage').evaluate(scene=>{
          const box=scene.getBoundingClientRect();
          const rect=selector=>scene.querySelector(selector).getBoundingClientRect();
          const source=rect('.bridge-terminal');
          const journal=rect('.bridge-journal');
          const core=rect('.bridge-centerpiece');
          const recovery=rect('.bridge-recovery');
          const mobile=innerWidth<=680;
          return {
            cardsWithinWidth:source.left>=box.left-4 && journal.right<=box.right+4,
            mobileSequence:!mobile||(
              source.bottom<=core.top+20 &&
              core.bottom<=journal.top+30 &&
              journal.bottom<=recovery.top+20
            ),
            recoveryInside:recovery.bottom<=box.bottom+10,
            measurements:{
              source:[Math.round(source.top-box.top),Math.round(source.bottom-box.top)],
              core:[Math.round(core.top-box.top),Math.round(core.bottom-box.top)],
              journal:[Math.round(journal.top-box.top),Math.round(journal.bottom-box.top)],
              recovery:[Math.round(recovery.top-box.top),Math.round(recovery.bottom-box.top)],
              sceneHeight:Math.round(box.height),
              sceneWidth:Math.round(box.width)
            }
          };
        });
        assert.ok(layout.cardsWithinWidth && layout.mobileSequence && layout.recoveryInside,
          'Source, Connector, evidence archive and recovery must not overlap at '+width+': '+JSON.stringify(layout));
        const play=connector.locator('[data-trace-play]');
        await play.click();
        assert.equal(await play.getAttribute('aria-pressed'),'true','Guided Connector playback starts on demand');
        await connector.locator('[data-bridge-chapter="1"]').click();
        assert.equal(await play.getAttribute('aria-pressed'),'false',
          'Manual chapter selection stops guided playback');
        await connector.screenshot({
          path:'artifacts/home-lab/connector-living-trace-'+width+'.png',
          animations:'disabled'
        });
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
          'Concept 06 uses true scarlet across all sections');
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
          await page.screenshot({path:`artifacts/home-lab/06-light-${width}.png`,animations:'disabled'});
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
        await page.locator('[data-story-step="2"]').click();
        assert.equal(await page.locator('[data-story-step="2"]').getAttribute('aria-pressed'),'true');
        assert.match(await page.locator('[data-story-title]').innerText(),/conclude/i);
        await page.locator('[data-story-next]').click();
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
          return /images\.unsplash\.com\/photo-/.test(el.dataset.photoUrl||'') &&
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
      if(id==='06' && (width===390 || width===1440)) {
        await page.screenshot({path:`artifacts/home-lab/${id}-full-${width}.png`,fullPage:true,animations:'disabled'});
      }
      results.push({id,width,overflow:false,tradeSelection:true});
    }
    // The public landing route deliberately hides the design-lab switcher.
    // Inspect this route too: gallery sticky controls can cover section captures.
    if(width===390 || width===1440){
      const live=await page.goto(base+'/home-lab/live.html?concept=06&v=06-19',
        {waitUntil:'domcontentloaded'});
      assert.equal(live?.status(),200,'Live Concept 06 page is reachable');
      await page.locator('#connector .bridge-stage').waitFor();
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
      await page.locator('#connector [data-bridge-chapter="1"]').click();
      assert.equal(await page.locator('#connector').getAttribute('data-stage'),'1');
      assert.ok((await page.evaluate(()=>document.documentElement.scrollWidth))<=width+2,
        'Live Connector page does not overflow horizontally');
      await page.locator('#connector').screenshot({
        path:'artifacts/home-lab/connector-live-'+width+'.png',
        animations:'disabled'
      });
    }
    assert.deepEqual(errors,[],'No runtime errors at '+width+'px');
    await page.close();
  }
  console.log(JSON.stringify({passed:true,designs:6,widths:[390,768,1440],checks:results.length,
    summary:'Six standalone concepts, responsive variants, active trade charts, accessible original-inspired decisions, theme switching and labeled illustrative data'}));
  const motion=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'no-preference'});
  await motion.goto(path+'?concept=06',{waitUntil:'domcontentloaded'});
  assert.equal(await motion.locator('.signature-ribbon').count(),0,
    'The redundant top ribbon is absent');
  assert.equal(await motion.locator('.living-hero-copy').evaluate(el=>getComputedStyle(el).animationName),
    'living-hero-enter','The sixth hero has a controlled entrance animation');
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
  assert.equal(await motion.locator('#connector .trace-record-list').count(),1,
    'The real evidence specimen stays present in animation mode');
  const chapters=motion.locator('#connector button[data-bridge-chapter]');
  await chapters.first().focus();
  await motion.keyboard.press('End');
  assert.equal(await chapters.last().getAttribute('aria-pressed'),'true');
  await motion.keyboard.press('ArrowRight');
  assert.equal(await chapters.first().getAttribute('aria-pressed'),'true');
  await motion.locator('#connector .bridge-stage').scrollIntoViewIfNeeded();
  await motion.waitForTimeout(900);
  const rendererState=await motion.locator('#connector').getAttribute('data-renderer');
  assert.ok(['static','loading','webgl'].includes(rendererState),
    '3D experience always has a meaningful static fallback');
  const supportsWebGL2=await motion.evaluate(()=>{
    try{return Boolean(document.createElement('canvas').getContext('webgl2'));}
    catch{return false;}
  });
  if(supportsWebGL2 && rendererState!=='webgl'){
    await motion.waitForTimeout(2200);
  }
  const finalState=await motion.locator('#connector').getAttribute('data-renderer');
  if(finalState==='webgl'){
    assert.ok(await motion.locator('#connector canvas.bridge-webgl').evaluate(el=>
      el.width>0 && el.height>0),'Three.js renders a properly-sized WebGL canvas');
  }else{
    assert.equal(await motion.locator('#connector .bridge-static-path').count(),1,
      'Static SVG keeps the Connector usable without hardware acceleration');
  }
  await chapters.nth(2).click();
  assert.equal(await motion.locator('#connector').getAttribute('data-bridge-station'),'journal');
  assert.match(await motion.locator('#connector [data-bridge-note]').innerText(),/broker-provided facts/i);
  await motion.locator('#connector').screenshot({
    path:'artifacts/home-lab/connector-living-trace-motion-1280.png',
    animations:'disabled'
  });
  await motion.close();
} finally {
  await browser.close();
}
