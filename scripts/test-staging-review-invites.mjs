import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,readdir} from 'node:fs/promises';
import {build} from 'esbuild';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
const bundle=await build({entryPoints:['worker/index.ts'],bundle:true,format:'esm',external:['cloudflare:workers'],write:false});
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'review',modules:true,script:bundle.outputFiles[0].text,compatibilityDate:'2025-12-01',d1Databases:['DB'],durableObjects:{AUTH_KDF:{className:'AuthKdf',useSQLite:true}},bindings:{PILOT_INVITE_CODE:'original-pilot',STAGING_REVIEW_INVITES:'true'}}],port:0}));
try{
  const db=await mf.getD1Database('DB');
  for(const name of (await readdir('migrations')).sort()){
    let buffer='';for(const line of (await readFile('migrations/'+name,'utf8')).split(/\r?\n/)){
      buffer+=line+'\n';if(line.trimEnd().endsWith(';')&&(!buffer.trimStart().startsWith('CREATE TRIGGER')||line.trim()==='END;')){await db.prepare(buffer.trim()).run();buffer='';}
    }
  }
  const now=new Date().toISOString(),future=new Date(Date.now()+3600000).toISOString(),past=new Date(Date.now()-3600000).toISOString();
  const code=(n)=>'review_'+n.repeat(48);
  const hash=(s)=>createHash('sha256').update(s).digest('base64');
  for(const [id,c,expiry,revoke] of [['valid',code('a'),future,null],['expired',code('b'),past,null],['revoked',code('c'),future,now],['race',code('d'),future,null]]){
    await db.prepare('INSERT INTO staging_review_invites(id,token_hash,created_at,expires_at,revoked_at) VALUES(?,?,?,?,?)').bind(id,hash(c),now,expiry,revoke).run();
  }
  const call=(route,payload,cookie='')=>mf.dispatchFetch('https://journal.example/api/'+route,{method:'POST',headers:{'content-type':'application/json',cookie},body:JSON.stringify(payload)});
  const signup=(name,invite)=>call('auth/signup',{email:name+'@example.test',username:name,password:'fixture-password',display_name:name,invite_code:invite});
  assert.equal((await signup('expired',code('b'))).status,403);
  assert.equal((await signup('revoked',code('c'))).status,403);
  assert.equal((await signup('invalid',code('f'))).status,403);
  const r=await signup('reviewer',code('a'));assert.equal(r.status,200);const session=r.headers.get('set-cookie').split(';')[0];const user=(await r.json()).user;
  assert.equal(user.role,'member');
  assert.equal((await signup('second',code('a'))).status,403);
  const receipt=await db.prepare("SELECT used_by,used_at FROM staging_review_invites WHERE id='valid'").first();assert.equal(receipt.used_by,user.id);assert.ok(receipt.used_at);
  assert.equal((await call('auth/signin',{email:'reviewer@example.test',password:'fixture-password'})).status,200);
  assert.equal((await signup('original','original-pilot')).status,200);
  const race=await Promise.all([signup('racea',code('d')),signup('raceb',code('d'))]);assert.equal(race.filter(r=>r.status===200).length,1);assert.equal(race.filter(r=>[403,409].includes(r.status)).length,1);
  const existing=await call('data',{action:'select',table:'trades'},session);assert.equal(existing.status,200);assert.equal((await existing.json()).data.length,0);
  const userCount=await db.prepare('SELECT COUNT(*) AS n FROM users').first();assert.equal(userCount.n,3);
  if(process.env.YM3_BROWSER_REVIEW==='1'){
    const {chromium}=await import('playwright'),{createServer}=await import('node:http'),fs=await import('node:fs/promises'),path=await import('node:path');
    const dir=path.resolve('dist'),types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
    const server=createServer(async(req,res)=>{
      try{const url=new URL(req.url,'http://127.0.0.1');
        if(url.pathname.startsWith('/api/')){const chunks=[];for await(const c of req)chunks.push(c);const body=Buffer.concat(chunks);
          const r=await mf.dispatchFetch('https://journal.example'+url.pathname+url.search,{method:req.method,headers:{'content-type':req.headers['content-type']||'application/json',...(req.headers.cookie?{cookie:req.headers.cookie}:{})},...(body.length?{body}:{})});
          res.writeHead(r.status,{'content-type':r.headers.get('content-type')||'application/json',...(r.headers.get('set-cookie')?{'set-cookie':r.headers.get('set-cookie')}:{})});res.end(Buffer.from(await r.arrayBuffer()));return;}
        let f=path.resolve(dir,'.'+url.pathname);if(!f.startsWith(dir+'/')||!(await fs.stat(f).catch(()=>null))?.isFile())f=path.join(dir,'index.html');
        res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});res.end(await fs.readFile(f));
      }catch(e){res.writeHead(500);res.end(String(e));}
    });
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    let browser;try{
      browser=await chromium.launch({headless:true,args:process.env.YM3_CHROMIUM_ARGS?JSON.parse(process.env.YM3_CHROMIUM_ARGS):[],...(process.env.YM3_CHROMIUM_EXECUTABLE?{executablePath:process.env.YM3_CHROMIUM_EXECUTABLE}:{})});
      const page=await browser.newPage({viewport:{width:390,height:844}});
      await page.goto('http://127.0.0.1:'+server.address().port+'/#invite='+code('f'));
      await page.getByRole('button',{name:'Create my account'}).waitFor({timeout:15000});
      assert.equal(await page.locator('#ym-auth-invite').inputValue(),code('f'));
      assert.equal(new URL(page.url()).hash,'');
      console.log('Actual original journal opens registration with invite prefilled; fragment removed from address.');
      await page.close();
    }finally{await browser?.close();server.close();}
  }
  console.log('Review invite HTTP: expiry, revocation, one-time redemption, member sign-in, concurrent registration, existing key and isolated journal passed.');
}finally{await mf.dispose();}
