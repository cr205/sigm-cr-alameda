import {spawnSync} from 'node:child_process';
import {build,root} from './build.mjs';
build('development');
const cmd=process.platform==='win32'?'firebase.cmd':'firebase';
const result=spawnSync(cmd,['emulators:start','--project','demo-sigm','--only','auth,database,hosting'],{cwd:root,stdio:'inherit',shell:process.platform==='win32'});
if(result.error) console.error('Instalá Firebase CLI y Java para ejecutar emuladores:',result.error.message);
process.exitCode=result.status??1;
