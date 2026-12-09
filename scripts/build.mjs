import {readFileSync, writeFileSync, cpSync, rmSync, mkdirSync, existsSync} from 'node:fs';
import {resolve, dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
export const root=resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const readJson=p=>JSON.parse(readFileSync(join(root,p),'utf8'));
export const version=readFileSync(join(root,'VERSION'),'utf8').trim();
export const production=readJson('config/production.json');
export function validateConfig(config,environment){
  const required=['apiKey','authDomain','databaseURL','projectId','appId'];
  for(const key of required) if(typeof config[key]!=='string'||!config[key].trim()||/REEMPLAZAR|PROYECTO-PRUEBAS/i.test(config[key])) throw new Error(`Falta configuración válida: ${key}`);
  if(!/^[a-z][a-z0-9-]{4,29}$/.test(config.projectId)) throw new Error('projectId inválido');
  if(environment==='staging'&&config.projectId===production.projectId) throw new Error('STAGING no puede usar producción');
  if(config.authDomain!==`${config.projectId}.firebaseapp.com`) throw new Error('authDomain no corresponde al proyecto');
  const url=new URL(config.databaseURL);
  const name=url.hostname.split('.')[0];
  if(url.protocol!=='https:'||url.username||url.password||url.port||url.pathname!=='/'||url.search||url.hash||!(url.hostname.endsWith('.firebaseio.com')||url.hostname.endsWith('.firebasedatabase.app'))||!(name===config.projectId||name.startsWith(`${config.projectId}-`))) throw new Error('databaseURL no corresponde al proyecto');
  if(environment==='staging'&&(config.databaseURL.includes(production.projectId)||config.authDomain.includes(production.projectId)||config.apiKey===production.apiKey||config.appId===production.appId||config.messagingSenderId===production.messagingSenderId)) throw new Error('STAGING contiene referencias a producción');
  return config;
}
export function settings(environment){
  if(environment==='development') return {apiKey:'demo-api-key',authDomain:'demo-sigm.firebaseapp.com',databaseURL:'https://demo-sigm-default-rtdb.firebaseio.com',projectId:'demo-sigm',appId:'1:123456789:web:demo'};
  if(environment==='staging') {
    if(!existsSync(join(root,'config/staging.local.json'))) throw new Error('Crear config/staging.local.json a partir del ejemplo con un proyecto Firebase separado.');
    return validateConfig(readJson('config/staging.local.json'),'staging');
  }
  if(environment==='production') {
    if(version.includes('-')) throw new Error('Una versión preliminar no puede compilarse para producción.');
    return validateConfig(production,'production');
  }
  throw new Error('Entorno inválido. Usar development, staging o production.');
}
export function build(environment='development',target=join(root,'dist')){
  if(!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)||readJson('package.json').version!==version) throw new Error('VERSION y package.json deben coincidir y usar SemVer.');
  const config=settings(environment);
  let revision='sin-git';
  try {revision=execFileSync('git',['rev-parse','--short','HEAD'],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim(); if(execFileSync('git',['status','--porcelain'],{cwd:root,encoding:'utf8'}).trim()) revision+='-local';}catch{}
  rmSync(target,{recursive:true,force:true});mkdirSync(target,{recursive:true});
  cpSync(join(root,'web'),target,{recursive:true});
  const calendar=readFileSync(join(target,'assets/calendario58.js'));
  const calendarHash=createHash('sha256').update(calendar).digest('hex').slice(0,16);
  const calendarFile='calendario58.'+calendarHash+'.js';
  writeFileSync(join(target,'assets',calendarFile),calendar);
  const indexFile=join(target,'index.html');
  const indexHtml=readFileSync(indexFile,'utf8');
  if(!indexHtml.includes('./assets/calendario58.js'))throw new Error('Calendar import not found');
  writeFileSync(indexFile,indexHtml.replace('./assets/calendario58.js','./assets/'+calendarFile));
  const release={version,environment,revision};
  writeFileSync(join(target,'assets/release-info.js'),`export const release = Object.freeze(${JSON.stringify(release)});\n`);
  writeFileSync(join(target,'assets/environment.js'),`export const environment = ${JSON.stringify(environment)};\nexport const firebaseConfig = Object.freeze(${JSON.stringify(config)});\nexport function assertRuntimeEnvironment(){\n  const host = location.hostname;\n  const allowed = environment === 'development' ? ['localhost','127.0.0.1'] : [firebaseConfig.projectId + '.web.app',firebaseConfig.projectId + '.firebaseapp.com'];\n  if(!allowed.includes(host)) throw new Error('Entorno no autorizado para este dominio.');\n}\n`);
  const sw=join(target,'sw.js');writeFileSync(sw,readFileSync(sw,'utf8').replace('__RELEASE_CACHE__',`${version}-${environment}-${revision}-${calendarHash}`).replace("./assets/calendario58.js","./assets/"+calendarFile));
  console.log(`Build ${version} | ${environment} | ${config.projectId}`);return config;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){try{build(process.argv[2]||'development');}catch(e){console.error(e.message);process.exitCode=1;}}
