import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {build,settings,validateConfig,production,version,root,readJson} from '../scripts/build.mjs';
test('versionado y publicación preliminar bloqueada',()=>{
 assert.equal(version,readJson('package.json').version);
 if(version.includes('-')) assert.throws(()=>settings('production'),/preliminar/);
});
test('aislamiento de staging',()=>{
 assert.throws(()=>validateConfig(production,'staging'));
 const stage={apiKey:'dummy-stage-key',authDomain:'sigm-test-123.firebaseapp.com',databaseURL:'https://sigm-test-123-default-rtdb.firebaseio.com',projectId:'sigm-test-123',appId:'stage-app',messagingSenderId:'12345'};
 assert.equal(validateConfig(stage,'staging'),stage);
 assert.throws(()=>validateConfig({...stage,databaseURL:production.databaseURL},'staging'));
 assert.throws(()=>validateConfig({...stage,apiKey:production.apiKey},'staging'));
});
test('build local sin proyecto real y sin archivos internos',()=>{
 const dir=mkdtempSync(join(tmpdir(),'sigm-test-'));
 try{
  build('development',dir);
  const env=readFileSync(join(dir,'assets/environment.js'),'utf8');
  assert.match(env,/demo-sigm/);assert(!env.includes(production.projectId));
  for(const html of ['index.html','participante.html']){
    const text=readFileSync(join(dir,html),'utf8');assert(!text.includes(production.projectId));assert.match(text,/connectDatabaseEmulator\(db/);assert.match(text,/connectAuthEmulator\(auth/);assert.match(text,/assertRuntimeEnvironment\(\)/);assert.match(text,/data-release-version/);
  }
  assert(!existsSync(join(dir,'database.rules.json')));assert(!existsSync(join(dir,'docs')));
  assert.match(readFileSync(join(dir,'sw.js'),'utf8'),new RegExp(version.replaceAll('.','\\.')));
  assert(!readFileSync(join(dir,'sw.js'),'utf8').includes('__RELEASE_CACHE__'));
  assert.equal(readJson('firebase.json').hosting.public,'dist');
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('listado de coordinación usa lectura completa y conserva permisos de Firebase', async () => {
 const source=readFileSync(join(root,'web/index.html'),'utf8');
 const start=source.indexOf('    async function leerUsuariosCompletos(user)');
 const end=source.indexOf('    async function recargarUsuariosDesdeFirebase(',start);
 assert.ok(start>=0&&end>start);
 const data={'cr@alameda,ar':{rol:'Coordinador'},'liderpasos@example,com':{rol:'Líder de Grupo Cerrado'}};
 let url, options;
 const read=new Function('environment','firebaseConfig','fetch','get','ref','db',source.slice(start,end)+';return leerUsuariosCompletos;')(
  'staging',{databaseURL:'https://sigm-test-123-default-rtdb.firebaseio.com'},
  async (u,o)=>{url=u;options=o;return {ok:true,json:async()=>data};},
  ()=>{throw Error('SDK cache must not be used');},()=>{},null);
 const snapshot=await read({getIdToken:async()=> 'fake-test-token'});
 const rows={}; snapshot.forEach(child=>rows[child.key]=child.val());
 assert.deepEqual(rows,data);
 assert.equal(url.pathname,'/usuarios.json');
 assert.equal(url.searchParams.get('auth'),'fake-test-token');
 assert.equal(options.cache,'no-store');
 assert.equal(options.redirect,'error');
 const denied=new Function('environment','firebaseConfig','fetch','get','ref','db',source.slice(start,end)+';return leerUsuariosCompletos;')(
  'staging',{databaseURL:'https://sigm-test-123-default-rtdb.firebaseio.com'},
  async()=>({ok:false,status:401}),null,null,null);
 await assert.rejects(denied({getIdToken:async()=> 'fake-test-token'}),/HTTP 401/);
});

test('bienvenida, contraseña y versión pública',()=>{
 const source=readFileSync(join(root,'web/index.html'),'utf8');
 assert.match(source,/startup-cover/);
 assert.match(source,/login-brand[\s\S]*logo-alameda\.svg/);
 assert.ok(existsSync(join(root,'web/assets/logo-alameda.svg')));
 assert.match(source,/id="login-pass-toggle" type="button"/);
 const start=source.indexOf('        passToggle.onclick =');
 const end=source.indexOf('        const errBox',start);
 assert.ok(start>=0&&end>start);
 const passInput={type:'password',value:'ejemplo'};
 const passToggle={setAttribute(k,v){this[k]=v;}};
 new Function('passInput','passToggle',source.slice(start,end))(passInput,passToggle);
 passToggle.onclick(); assert.equal(passInput.type,'text'); assert.equal(passToggle['aria-pressed'],'true');
 passToggle.onclick(); assert.equal(passInput.type,'password'); assert.equal(passInput.value,'ejemplo');
 const display=readFileSync(join(root,'web/assets/release-display.js'),'utf8').replace(/^import[^;]+;/,'');
 for(const [environment,expected] of [['production','· v1.1.1'],['staging','· v1.1.1 · Pruebas']]){
  const short={},info={};
  new Function('release','document',display)({version:'1.1.1',environment,revision:'test'},{querySelectorAll:s=>[s==='[data-release-version]'?short:info]});
  assert.equal(short.textContent,expected);
  assert.ok(!info.textContent.includes('Producción'));
 }
});
