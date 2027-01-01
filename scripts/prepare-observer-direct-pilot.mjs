// Generates configuration and a pinned EA source only. No network or deployment.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
const pilotName='ym-fx-observer-m1';
const pilotOrigin='https://ym-fx-observer-m1.ethical-hacker263.workers.dev';
const id=process.env.YM3_OBSERVER_PILOT_D1_ID?.trim();
const name=process.env.YM3_OBSERVER_PILOT_D1_NAME?.trim();
const production=JSON.parse(readFileSync('wrangler.jsonc','utf8'));
if(!id||!(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id))||name!==pilotName) throw Error('Supply the verified dedicated pilot D1 name and UUID; never reuse staging or production.');
if(production.d1_databases.some(db=>db.database_id.toLowerCase()===id.toLowerCase()||db.database_name===name))throw Error('Production resources are forbidden.');
if(process.env.YM3_STAGING_D1_ID?.toLowerCase()===id.toLowerCase())throw Error('Shared staging database is forbidden.');
const config={
  $schema:production.$schema,name:pilotName,main:production.main,
  compatibility_date:production.compatibility_date,
  assets:{...production.assets,run_worker_first:['/api/*']},
  d1_databases:[{binding:'DB',database_name:pilotName,database_id:id}],
  durable_objects:{bindings:[{name:'AUTH_KDF',class_name:'AuthKdf'}]},
  migrations:[{tag:'v1',new_sqlite_classes:['AuthKdf']}],
  vars:{MT5_OBSERVER_DIRECT:'true',MT5_ALLOW_LIVE:'false',MT5_ALLOW_LIVE_COPY:'false',MT5_LIVE_COPY_EXECUTION:'false',DEMO_SHOWCASE_ENABLED:'false'},
  workers_dev:true,preview_urls:false
};
const source=readFileSync('connector/observer_direct/SignalObserverDirect.mq5','utf8');
const exact='#define ORIGIN "https://ym-fx-staging.ethical-hacker263.workers.dev"';
if(source.split(exact).length!==2)throw Error('Unexpected EA origin; inspect source before preparing.');
mkdirSync('artifacts/observer-direct-pilot',{recursive:true});
writeFileSync('artifacts/observer-direct-pilot/SignalObserverDirect.mq5',source.replace(exact,'#define ORIGIN "'+pilotOrigin+'"'));
writeFileSync('wrangler.observer-direct.local.jsonc',JSON.stringify(config,null,2)+'\n',{mode:0o600});
console.log('Dedicated pilot artifacts prepared. Confirm D1 resource identity with Cloudflare before any migration or deployment. No changes made remotely.');
