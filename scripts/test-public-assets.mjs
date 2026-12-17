#!/usr/bin/env node
// Public asset contract for YM-FX. Never inspect or publish private media.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = process.cwd();
const read = p => readFileSync(join(root,p));
const asText = p => read(p).toString('utf8');
const exists = p => existsSync(join(root,p));

const catalog = JSON.parse(asText('public/assets/editorial/catalog.json'));
assert.equal(catalog.length,18,'All 18 distinct licensed photo assets must be checked in');
assert.equal(new Set(catalog.map(x=>x.category)).size,18,'Category names must be unique');
let totalBytes=0;
for(const [index,photo] of catalog.entries()){
  assert.equal(photo.index,index,'Keep editorial photo and explorer order stable');
  assert.match(photo.category,/^[a-z0-9-]+$/,'Path slugs must be safe');
  assert.match(photo.unsplash_photo_id,/^photo-[0-9]+-[a-f0-9]+$/,'Source IDs must be documented');
  assert.equal(photo.path,'/assets/editorial/'+photo.category+'.webp');
  const file='public'+photo.path;
  assert.ok(exists(file),'Missing checked-in image '+file);
  const bytes=read(file);
  assert.ok(bytes.length>=2000 && bytes.length<=2_500_000,'Image unexpectedly large/small: '+file);
  assert.equal(bytes.toString('latin1',0,4),'RIFF','Not RIFF: '+file);
  assert.equal(bytes.toString('latin1',8,12),'WEBP','Not WebP: '+file);
  assert.equal(bytes.readUInt32LE(4)+8,bytes.length,'Malformed WebP file length: '+file);
  assert.equal(bytes.length,photo.bytes,'Source manifest byte count differs: '+file);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),photo.sha256,
    'Photo integrity hash differs: '+file);
  totalBytes+=bytes.length;
}

for(const base of ['public/home-lab','public/home-living']){
  const js=asText(base+'/concept-06-review.js');
  assert.ok(js.includes("'/assets/editorial/'+detailIllustrations[index]+'.webp'"),
    base+' must load version-controlled photography on the same origin');
  assert.ok(!js.includes('images.unsplash.com'),
    base+' must never depend on remote Unsplash CDN for the actual page');
  const match=js.match(/const detailIllustrations\s*=\s*(\[[^\n]+\]);/);
  assert.ok(match,'Missing explorer category array in '+base);
  assert.deepEqual(JSON.parse(match[1]),catalog.map(x=>x.category),
    base+' categories must match photo asset order exactly');
  for(const slug of catalog.map(x=>x.category)){
    for(const kind of ['topic','detail']){
      assert.ok(exists(base+'/arts/'+kind+'-'+slug+'.svg'),
        'Missing offline SVG fallback: '+base+' '+kind+' '+slug);
    }
  }
  for(const label of ['plan','capture','test','review']){
    assert.ok(exists(base+'/arts/phase-'+label+'.svg'),'Missing phase art: '+base+'/'+label);
  }
  for(const label of ['intent','execution','adjustment','reflection']){
    assert.ok(exists(base+'/arts/story-'+label+'.svg'),'Missing story art: '+base+'/'+label);
  }
  assert.ok(exists(base+'/arts/bull-scarlet-silver.webp'),'Missing bull artwork: '+base);
  const pages=base==='public/home-living' ? ['live.html'] : ['tour.html'];
  for(const html of pages){
    const source=asText(base+'/'+html);
    assert.ok(source.includes('concept-06-curation.css?v=review-04'),
      'Keep the decision review stylesheet revision checked by staging in '+base+'/'+html);
    assert.match(source,/concept-06-review\.js\?v=06-assets-01/,
      'Homepage must invalidate the old remote-photo script in '+base+'/'+html);
  }
}

const studio = 'public/home-lab/studio/';
for (const name of ['kinetic', 'atelier', 'continuum', 'classic', 'astra']) {
  assert.ok(exists(studio+name+'.js') && exists(studio+name+'.css'), 'Missing design '+name);
}
for (const name of ['atelier', 'atelier-preview', 'bull', 'bull-preview', 'ridges', 'astra', 'astra-horizon']) {
  const bytes = read(studio+'art/'+name+'.webp');
  assert.equal(bytes.toString('latin1',8,12),'WEBP',name+' must use compressed WebP artwork');
  assert.equal(bytes.readUInt32LE(4)+8,bytes.length,'Malformed artwork '+name);
  assert.ok(bytes.length < 600_000,'Check the size of '+name+' before shipping');
}
for (const file of readdirSync(studio).filter(name=>name.endsWith('.css'))) {
  for (const [,asset] of asText(studio+file).matchAll(/url\(([^)]+)\)/g)) {
    assert.ok(exists(studio+asset.replace(/^['"]|['"]$/g,'')),'Missing local resource '+asset+' for '+file);
  }
}

const firstParty = [
  'public/favicon.svg','public/social-preview.png',
  'public/visuals/youngmoney-mark.svg','public/visuals/studio-journal.svg',
  'public/visuals/studio-intelligence.svg','public/visuals/studio-auth.svg',
  'public/visuals/studio-wave.svg','public/visuals/media-still-life.png',
  'docs/assets/readme-banner.svg','docs/assets/brand/youngmoney-logo.svg',
  'connector/assets/connector-scene.svg',
  'connector/desktop/desktop-ui/assets/connection-workspace.svg',
  'connector/desktop/desktop-ui/assets/copy-network.svg',
  'connector/desktop/desktop-ui/assets/pairing-bridge.svg',
];
for(const name of firstParty){
  assert.ok(exists(name),'Missing public product/connector/brand asset '+name);
}
const pageArt=readdirSync(join(root,'public/assets/page-art')).filter(n=>n.endsWith('.svg'));
assert.ok(pageArt.length>=20,'Expected page illustration library is incomplete');
assert.ok(totalBytes<20_000_000,'Photo archive unexpectedly large');
console.log('PASS: '+catalog.length+' local editorial WebPs ('+totalBytes+' bytes), '
  +pageArt.length+' page illustrations, and bundled public brand/connector SVGs.');
