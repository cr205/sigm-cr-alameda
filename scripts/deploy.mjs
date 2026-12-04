import {spawnSync,execFileSync} from 'node:child_process';
import {build,root,version,settings} from './build.mjs';
const environment=process.argv[2];
try {
  if(!['staging','production'].includes(environment)) throw new Error('Entorno no permitido');
  if(environment==='production') {
    settings(environment);
    if(!process.argv.includes('--confirm-production')) throw new Error('Falta autorización explícita: --confirm-production');
    if(execFileSync('git',['status','--porcelain'],{cwd:root,encoding:'utf8'}).trim()) throw new Error('El repositorio debe estar limpio.');
    const branch=execFileSync('git',['branch','--show-current'],{cwd:root,encoding:'utf8'}).trim();
    if(branch!=='main') throw new Error('Producción solo desde main.');
    const tags=execFileSync('git',['tag','--points-at','HEAD'],{cwd:root,encoding:'utf8'}).trim().split('\n');
    if(!tags.includes(`v${version}`)) throw new Error('Falta tag de release aprobado en HEAD.');
  }
  const config=build(environment);
  const cmd=process.platform==='win32'?'firebase.cmd':'firebase';
  const result=spawnSync(cmd,['deploy','--only','hosting,database','--project',config.projectId],{cwd:root,stdio:'inherit',shell:process.platform==='win32'});
  if(result.error)throw result.error;
  process.exitCode=result.status??1;
}catch(e){console.error(e.message);process.exitCode=1;}
