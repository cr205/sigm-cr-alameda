// CR Alameda v58: calendario ministerial. No accede a fichas de participantes.
export const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const clone = v => JSON.parse(JSON.stringify(v));
const pad = v => String(v).padStart(2,'0');
const iso = d => d.toISOString().slice(0,10);
const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const estados = ['Pendiente','Confirmado','No disponible'];
const funciones = ['Lecciones','Testimonios','Grupo abierto','Grupo de pasos','Bienvenida','Adoración','Coordinación'];
const directoryPath='directorio_ministerial';
const roleFunction={'Líder de Grupo Abierto':'f2','Líder de Grupo Cerrado':'f3','Líder de Bienvenida':'f4','Coordinador':'f6'};
const accountName=u=>String(u.nombre||u.email||u.__key);
const pendingUsers=s=>(s.directory||[]).filter(u=>!(s.members||[]).some(m=>m.cuenta===u.__key)).sort((a,b)=>accountName(a).localeCompare(accountName(b),'es'));
const suggestedMember=u=>u?{nombre:String(u.nombre||'').trim(),cuenta:u.__key,activo:true,funciones:roleFunction[u.rol]?{[roleFunction[u.rol]]:true}:{}}:{};

const records=o=>Object.entries(o||{}).filter(([,v])=>v&&typeof v==='object').map(([id,v])=>({...v,id}));

export function fridays(year, firstMonth=0) {
  const d=new Date(Date.UTC(year,firstMonth,1));
  while(d.getUTCDay()!==5)d.setUTCDate(d.getUTCDate()+1);
  const dates=[]; while(d.getUTCFullYear()===year){dates.push(iso(d));d.setUTCDate(d.getUTCDate()+7);} return dates;
}
export function sequence(lessons) {
  return Object.keys(lessons).map(Number).sort((a,b)=>a-b).flatMap(n=>{
    const team=n%2?'Varones':'Mujeres';
    return [{kind:'Lección',title:`Lección ${n} – ${lessons[n]}`,team},{kind:'Testimonio',title:`Testimonio · ciclo ${n}`,team}];
  });
}
const blank=(item={})=>({kind:'Especial',title:'Encuentro a definir',team:'Especial',provisional:false,person:'',personKey:'',backup:'',status:'Pendiente',note:'',...item});
export function initialPlan(lessons) {
  const seq=sequence(lessons), dates=fridays(2027,1), entries={};
  dates.forEach((date,i)=>{
    if(i===2)entries[date]=blank({title:'Invitado pastoral',provisional:true});
    else entries[date]=blank({...seq.shift(),provisional:i===1});
  });
  return {revision:1,entries,overflow:seq.map(x=>blank(x))};
}
export function setPastoralDate(plan,date) {
  if(!['2027-02-12','2027-02-19'].includes(date))throw Error('Elegí uno de los dos viernes reservados.');
  const next=clone(plan), a='2027-02-12',b='2027-02-19';
  const current=[a,b].find(k=>next.entries[k]?.kind==='Especial'&&next.entries[k]?.title==='Invitado pastoral');
  if(!current)throw Error('El encuentro pastoral ya no está en los viernes reservados. Editá el calendario manualmente.');
  if(current!==date)[next.entries[a],next.entries[b]]=[next.entries[b],next.entries[a]];
  next.entries[a].provisional=false; next.entries[b].provisional=false; return next;
}
export function shiftPlan(plan,date,title) {
  const next=clone(plan),keys=Object.keys(next.entries).sort().filter(k=>k>=date);
  if(!keys.length||keys[0]!==date)throw Error('Fecha no disponible.');
  if(keys.some(k=>next.entries[k].provisional))throw Error('Definí primero la agenda pastoral antes de desplazar estos encuentros.');
  const tail=next.entries[keys.at(-1)];
  next.overflow=[tail,...(next.overflow||[])];
  for(let i=keys.length-1;i>0;i--)next.entries[keys[i]]=next.entries[keys[i-1]];
  next.entries[date]=blank({title,kind:'Especial'}); return next;
}
export function publicEntry(entry) {
  const {kind,title,team,provisional,person,backup,status}=entry;
  return {kind,title,team,provisional:!!provisional,person:person||'',backup:backup||'',status:status||'Pendiente'};
}
const sortedEntries = p=>Object.entries(p?.entries||{}).sort(([a],[b])=>a.localeCompare(b));
const ownPath=(year,month,key)=>`calendario_asignaciones/${year}/${month}/${key}`;
const monthLabel=(year,month)=>`${MONTHS[Number(month)-1]} ${year}`;
export function createCalendar(api) {
  let active=null;
  const {get,ref,db,update,runTransaction,set,lessons}=api;
  function close(){if(active){active.cancelled=true;active=null;}}
  function mount(el,ctx){
    const id=ctx.key+'|'+ctx.coordinator+'|'+ctx.readOnly;
    if(active?.id===id){el.replaceWith(active.el);active.ctx=ctx;return;}
    close();
    const now=new Date(),yr=2027,mo=now.getFullYear()===yr?pad(now.getMonth()+1):'02';
    const s=active={id,el,ctx,year:yr,month:mo,annual:false,mode:'draft',cancelled:false,busy:false,loadId:0,plan:null,published:null,own:{},assignments:{},error:'',msg:'',loaded:false,editing:null};
    el.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(b&&!b.disabled){e.preventDefault();action(s,b.dataset.act,b.dataset.date||'');}});
    el.addEventListener('change',e=>{
      if(e.target.matches('[data-month]')){s.month=e.target.value;s.annual=false;s.editing=null;load(s);}
      if(e.target.matches('[data-ministerial]')){
        const member=(s.members||[]).find(m=>m.id===e.target.value);
        const form=e.target.form;
        if(member&&form){
          form.elements.person.value=member.nombre;
          form.elements.personKey.value=(s.directory||[]).some(u=>u.__key===member.cuenta)?member.cuenta:'';
        }
      }
      if(e.target.matches('[data-person]')){const option=e.target.selectedOptions[0];const input=el.querySelector('[name=person]');if(e.target.value&&option&&input)input.value=option.dataset.name;}
    });
    el.addEventListener('submit',e=>{if(e.target.matches('[data-member]')){e.preventDefault();saveMember(s,e.target);}else if(e.target.matches('[data-edit]')){e.preventDefault();saveEdit(s,e.target);}});
    load(s);
  }
  const read=async path=>(await get(ref(db,path))).val();
  function alive(s){return active===s&&!s.cancelled;}
  async function load(s){
    const request=++s.loadId;s.loaded=false;s.error='';s.editing=null;render(s);
    try{
      const m=`${s.year}/${s.month}`;
      const tasks=[read(`calendario_lideres/${m}`),read(ownPath(s.year,s.month,s.ctx.key))];
      if(s.ctx.coordinator)tasks.push(read(`calendario_coordinacion/${s.year}`),read(`calendario_asignaciones/${m}`));
      const [pub,own,plan,assignments]=await Promise.all(tasks);
      if(!alive(s)||request!==s.loadId)return;
      s.published=pub;s.own=own||{};s.plan=plan||null;s.assignments=assignments||{};s.loaded=true;
    }catch(e){if(!alive(s)||request!==s.loadId)return;s.error='No se pudo cargar el calendario. Verificá conexión y permisos de Firebase. '+e.message;}
    render(s);
  }
  async function operation(s,fn,success){
    if(!alive(s)||s.busy)return;
    s.busy=true;s.error='';render(s);
    try{await fn();if(alive(s)){s.msg=success;await load(s);}}
    catch(e){if(alive(s))s.error=e.message||String(e);}
    finally{if(alive(s)){s.busy=false;render(s);}}
  }
  async function savePlan(s,next){
    const expected=s.plan?.revision||0;
    next.revision=expected+1;
    const r=await runTransaction(ref(db,`calendario_coordinacion/${s.year}`),current=>current===null||(current?.revision||0)===expected?next:undefined,{applyLocally:false});
    if(!r.committed)throw Error('Otro coordinador modificó el calendario. Recargá antes de volver a editar.');
  }
  function monthEntries(s){return sortedEntries(s.plan).filter(([d])=>d.slice(5,7)===s.month);}
  function publishedRows(s){return Object.entries(s.published?.entries||{}).sort(([a],[b])=>a.localeCompare(b));}
  async function publish(s){
    const fresh=await read(`calendario_coordinacion/${s.year}`);
    if(fresh?.revision!==s.plan?.revision)throw Error('El borrador cambió. Recargá antes de publicar.');
    const m=`${s.year}/${s.month}`,entries={},assigned={};
    const previous=await read(`calendario_asignaciones/${m}`)||{};
    for(const [date,e] of monthEntries(s)){
      entries[date]=publicEntry(e);
      if(e.personKey){
        const old=previous[e.personKey]?.[date];
        (assigned[e.personKey]??={})[date]={title:e.title,team:e.team,status:old?.title===e.title&&old?.team===e.team?old.status:e.status||'Pendiente'};
      }
    }
    await update(ref(db),{[`calendario_lideres/${m}`]:{entries,revision:s.plan.revision,publishedAt:Date.now()},[`calendario_asignaciones/${m}`]:Object.keys(assigned).length?assigned:null});
  }
  async function readDirectory(s){
    const [users,members]=await Promise.all([read('usuarios'),read(directoryPath)]);
    if(!alive(s))return;
    s.directory=Object.entries(users||{}).filter(([,u])=>u&&typeof u==='object'&&u.rol&&(u.email||u.nombre)).map(([key,u])=>({...u,__key:key}));
    s.members=records(members).sort((a,b)=>String(a.nombre).localeCompare(String(b.nombre),'es'));
  }
  function saveMember(s,form){
    if(!s.ctx.coordinator||s.busy||!s.showDirectory)return;
    const f=new FormData(form), nombre=String(f.get('nombre')||'').trim(), cuenta=String(f.get('cuenta')||'');
    const id=s.memberEditing||globalThis.crypto.randomUUID();
    if(!nombre||nombre.length>120){s.error='Ingresá un nombre válido.';return render(s);}
    if(cuenta&&!(s.directory||[]).some(u=>u.__key===cuenta)){s.error='La cuenta seleccionada no está disponible.';return render(s);}
    if(cuenta&&(s.members||[]).some(m=>m.id!==id&&m.cuenta===cuenta)){s.error='Esa cuenta ya está vinculada a otro líder.';return render(s);}
    const registro={nombre,cuenta,activo:f.get('activo')==='si',funciones:Object.fromEntries(funciones.map((_,i)=>['f'+i,f.get('f'+i)==='on']))};
    return operation(s,async()=>{await set(ref(db,directoryPath+'/'+id),registro);await readDirectory(s);s.memberEditing=null;s.memberSource=null;},'Ficha ministerial guardada.');
  }
  function action(s,act,date){
    if(!alive(s)||s.busy)return;
    if(act==='refresh')return s.showDirectory&&s.ctx.coordinator?operation(s,()=>readDirectory(s),'Directorio actualizado.'):load(s);
    if(act==='print'){window.print();return;}
    if(act==='prev'||act==='next'){s.month=pad(Math.max(1,Math.min(12,Number(s.month)+(act==='prev'?-1:1))));s.annual=false;return load(s);}
    if(act==='annual'){s.annual=!s.annual;s.editing=null;return render(s);}
    if(act==='mode'){s.mode=s.mode==='draft'?'published':'draft';s.showDirectory=false;s.annual=false;s.editing=null;return render(s);}
    if(act==='copy'){
      const rows=s.ctx.coordinator&&s.mode==='draft'?(s.annual?sortedEntries(s.plan):monthEntries(s)):publishedRows(s);
      const text=`CR Alameda · ${s.annual?s.year:monthLabel(s.year,s.month)}${s.ctx.coordinator&&s.mode==='draft'?' (borrador)':''}\n\n`+rows.map(([d,e])=>`${d.slice(8,10)}/${d.slice(5,7)} · ${e.title} · ${e.team}${e.provisional?' (a definir)':''}\n${e.person||'Responsable a definir'}`).join('\n\n');
      navigator.clipboard.writeText(text).then(()=>{if(alive(s)){s.msg='Calendario copiado.';render(s);}}).catch(()=>{if(alive(s)){s.error='No se pudo copiar. Usá Imprimir o seleccioná el texto.';render(s);}});return;
    }
    if(act==='confirm'||act==='decline'){
      if(s.ctx.readOnly||!s.own[date])return;
      return operation(s,()=>set(ref(db,ownPath(s.year,s.month,s.ctx.key)+`/${date}/status`),act==='confirm'?'Confirmado':'No disponible'),'Respuesta guardada.');
    }
    if(!s.ctx.coordinator)return;
    if(act==='directory'){
      s.showDirectory=!s.showDirectory;s.memberEditing=null;s.memberSource=null;s.editing=null;s.error='';s.msg='';
      if(!s.showDirectory)return render(s);
      return operation(s,()=>readDirectory(s),'');
    }
    if(act==='member-edit'){s.memberEditing=date;s.memberSource=null;return render(s);}
    if(act==='member-new'){s.memberEditing=null;s.memberSource=null;return render(s);}
    if(act==='member-from-user'){
      if(!s.showDirectory)return;
      const user=pendingUsers(s)[Number(date)];
      if(!user)return;
      s.memberEditing=null;s.memberSource=user.__key;s.error='';render(s);s.el.querySelector?.('[data-member]')?.scrollIntoView?.({block:'nearest'});return;
    }
    if(act==='init')return operation(s,()=>savePlan(s,initialPlan(lessons)),'Borrador 2027 creado. Aún no se publicó ningún mes.');
    if(!s.plan)return;
    if(act==='edit'){
      s.busy=true;s.error='';s.editing=null;render(s);
      return readDirectory(s).then(()=>{
        if(!alive(s))return;
        s.editing=date;
      }).catch(e=>{if(alive(s))s.error='No se pudo leer el directorio de usuarios: '+e.message;})
        .finally(()=>{if(alive(s)){s.busy=false;render(s);}});
    }
    if(act==='cancel'){s.editing=null;return render(s);}
    if(act==='pastor12'||act==='pastor19'){
      try{const next=setPastoralDate(s.plan,act==='pastor12'?'2027-02-12':'2027-02-19');return operation(s,()=>savePlan(s,next),'Fecha pastoral actualizada en borrador.');}catch(e){s.error=e.message;render(s);return;}
    }
    if(act==='publish'){
      if(!monthEntries(s).length)return;
      if(!window.confirm(`¿Publicar ${monthLabel(s.year,s.month)} para los líderes? Se reemplazará la versión mensual anterior.`))return;
      return operation(s,()=>publish(s),'Mes publicado para los líderes.');
    }
    if(act==='unpublish'){
      if(!window.confirm('¿Retirar el mes publicado? Los líderes dejarán de verlo y se retirarán sus asignaciones publicadas.'))return;
      return operation(s,()=>update(ref(db),{[`calendario_lideres/${s.year}/${s.month}`]:null,[`calendario_asignaciones/${s.year}/${s.month}`]:null}),'Publicación retirada. El borrador se conserva.');
    }
    if(act==='swap'){
      const target=window.prompt('Fecha del otro viernes (AAAA-MM-DD):');if(!target)return;
      if(!s.plan.entries[target]||!s.plan.entries[date]||target===date){s.error='Elegí otra fecha del calendario.';return render(s);}
      if(s.plan.entries[target].provisional||s.plan.entries[date].provisional){s.error='Usá los botones de agenda pastoral para los viernes reservados.';return render(s);}
      const next=clone(s.plan);[next.entries[date],next.entries[target]]=[next.entries[target],next.entries[date]];
      return operation(s,()=>savePlan(s,next),'Encuentros intercambiados en borrador. Revisá los meses afectados.');
    }
    if(act==='shift'){
      const title=window.prompt('Nombre del encuentro especial o suspensión:');if(!title?.trim())return;
      if(!window.confirm('Esto moverá los encuentros siguientes una semana y dejará el último sin fecha. ¿Continuar?'))return;
      try{const next=shiftPlan(s.plan,date,title.trim().slice(0,180));return operation(s,()=>savePlan(s,next),'Programación desplazada en borrador. Revisá los meses afectados.');}catch(e){s.error=e.message;return render(s);}
    }
  }
  function saveEdit(s,form){
    if(!s.ctx.coordinator||!s.plan?.entries[s.editing]||s.busy)return;
    const f=new FormData(form),next=clone(s.plan),date=s.editing,e=next.entries[date];
    for(const k of ['kind','title','team','person','personKey','backup','status','note'])e[k]=String(f.get(k)||'').trim();
    const memberId=String(f.get('memberId')||'');
    if(memberId){
      const member=(s.members||[]).find(m=>m.id===memberId);
      if(!member||(!member.activo&&memberId!==s.plan.entries[date].memberId)){s.error='Elegí un líder ministerial activo.';return render(s);}
      e.memberId=memberId;e.person=member.nombre;
      e.personKey=(s.directory||[]).some(u=>u.__key===member.cuenta)?member.cuenta:'';
    }else delete e.memberId;
    if(s.plan.entries[date].provisional && (e.kind!==s.plan.entries[date].kind || e.title!==s.plan.entries[date].title || e.team!==s.plan.entries[date].team)){s.error='Primero definí la fecha pastoral. Mientras tanto podés asignar responsables y observaciones.';return render(s);}
    if(!e.title){s.error='Ingresá un título.';return render(s);}
    if(e.personKey&&!(s.directory||[]).some(u=>u.__key===e.personKey)){s.error='El usuario ya no está en el directorio. Seleccioná otro.';return render(s);}
    if(e.personKey&&!e.person){s.error='Ingresá el nombre visible del responsable.';return render(s);}
    if(e.person&&e.backup&&e.person.toLowerCase()===e.backup.toLowerCase()){s.error='El responsable y el suplente deben ser diferentes.';return render(s);}
    s.editing=null;operation(s,()=>savePlan(s,next),'Asignación guardada en borrador.');
  }
  const btn=(act,label,date='',cls='')=>`<button type="button" class="cal58-btn ${cls}" data-act="${act}" ${date?`data-date="${date}"`:''}>${label}</button>`;
  const options=(values,value)=>values.map(v=>`<option ${v===value?'selected':''}>${esc(v)}</option>`).join('');
  function directoryPanel(s){
    const pending=pendingUsers(s);
    const source=pending.find(u=>u.__key===s.memberSource);
    const editing=(s.members||[]).find(m=>m.id===s.memberEditing)||suggestedMember(source);
    const users=(s.directory||[]).filter(u=>u.__key===editing.cuenta||!(s.members||[]).some(m=>m.cuenta===u.__key)).map(u=>`<option value="${esc(u.__key)}" ${u.__key===editing.cuenta?'selected':''}>${esc(u.nombre||u.email)} (${esc(u.email||u.__key)})</option>`).join('');
    return `<section class="cal58-edit no-print"><h4>Directorio ministerial</h4><p class="cal58-muted">Personas que sirven en CR, con o sin acceso al sistema. Solo coordinación administra estas fichas.</p>
      <div class="cal58-summary"><div><strong>${(s.members||[]).length}</strong><span>Fichas ministeriales</span></div><div><strong>${pending.length}</strong><span>Usuarios sin ficha</span></div></div>
      ${btn('member-new','Nueva persona sin cuenta')}
      <form data-member class="cal58-edit"><h4>${editing.id?'Editar líder':source?'Completar ficha de usuario':'Registrar líder'}</h4><div class="cal58-fields">
      <label class="wide">Nombre y apellido<input name="nombre" required maxlength="120" value="${esc(editing.nombre)}"></label>
      <label class="wide">Cuenta del sistema (opcional)<select name="cuenta"><option value="">Sin cuenta vinculada</option>${users}</select></label>
      <label>Estado<select name="activo"><option value="si" ${editing.activo!==false?'selected':''}>Activo</option><option value="no" ${editing.activo===false?'selected':''}>Inactivo</option></select></label>
      <fieldset class="wide"><legend>Funciones ministeriales</legend>${funciones.map((v,i)=>`<label style="display:flex;align-items:center"><input type="checkbox" name="f${i}" ${editing.funciones?.['f'+i]?'checked':''}> ${esc(v)}</label>`).join('')}</fieldset>
      </div><p class="cal58-muted">Vinculá únicamente la cuenta personal del líder. Sin cuenta, la confirmación se registra desde coordinación.</p><button type="submit" class="cal58-btn primary">Guardar ficha</button></form>
      <h4>Usuarios ya registrados</h4><p class="cal58-muted">Se muestran automáticamente desde el sistema. No tenés que volver a escribir sus datos. Completá una ficha solo si necesitás registrar funciones ministeriales; las cuentas sin ficha también siguen disponibles para asignar encuentros.</p>
      ${pending.map((u,i)=>`<div class="cal58-publish"><strong>${esc(accountName(u))}</strong><p>${esc(u.email||u.__key)} · ${esc(u.rol)}</p>${btn('member-from-user','Completar ficha',String(i))}</div>`).join('')||'<p>No hay usuarios pendientes de vincular.</p>'}
      <h4>Fichas ministeriales</h4>
      ${(s.members||[]).map(m=>`<div class="cal58-publish"><strong>${esc(m.nombre)}</strong> · ${m.activo?'Activo':'Inactivo'}<p>${funciones.filter((_,i)=>m.funciones?.['f'+i]).map(esc).join(' · ')||'Sin funciones definidas'}</p><p>${m.cuenta?'Cuenta vinculada: '+esc((s.directory||[]).find(u=>u.__key===m.cuenta)?.email||m.cuenta):'Sin cuenta vinculada'}</p>${btn('member-edit','Editar ficha',m.id)}</div>`).join('')||'<p>No hay líderes registrados todavía.</p>'}</section>`;
  }
  function editor(s,date,e){
    const users=[...(s.directory||[])].sort((a,b)=>(a.nombre||a.email).localeCompare(b.nombre||b.email,'es'));
    const list=users.map(u=>`<option value="${esc(u.__key)}" data-name="${esc(u.nombre||u.email)}" ${u.__key===e.personKey?'selected':''}>${esc(u.nombre||u.email)} (${esc(u.rol)})</option>`).join('');
    return `<form data-edit class="cal58-edit no-print"><h4>Editar ${esc(date)}</h4><div class="cal58-fields">
      <label>Actividad<select name="kind">${options(['Lección','Testimonio','Especial','Suspendido'],e.kind)}</select></label>
      <label>Equipo<select name="team">${options(['Varones','Mujeres','Especial'],e.team)}</select></label>
      <label class="wide">Título<input name="title" required maxlength="180" value="${esc(e.title)}"></label>
      <label class="wide">Líder ministerial<select name="memberId" data-ministerial><option value="">Asignación manual / invitado</option>${(s.members||[]).filter(m=>m.activo||m.id===e.memberId).map(m=>`<option value="${esc(m.id)}" ${m.id===e.memberId?'selected':''}>${esc(m.nombre)}${m.activo?'':' (Inactivo)'}</option>`).join('')}</select></label>
      <label class="wide">Cuenta personal (opcional)<select name="personKey" data-person><option value="">Sin vincular / invitado</option>${e.personKey&&!users.some(u=>u.__key===e.personKey)?`<option value="${esc(e.personKey)}" selected>Usuario anterior (revisar)</option>`:''}${list}</select></label>
      <label>Responsable (nombre visible)<input name="person" maxlength="120" value="${esc(e.person)}"></label>
      <label>Suplente<input name="backup" maxlength="120" value="${esc(e.backup)}"></label>
      <label>Confirmación interna<select name="status">${options(estados,e.status)}</select></label>
      <label class="wide">Observaciones privadas<textarea name="note" maxlength="1000">${esc(e.note)}</textarea></label>
      </div><p class="cal58-muted">Si elegís un líder del directorio, se usa su nombre y su cuenta personal (si tiene). Si no tiene cuenta, registrá la confirmación manualmente. Para invitados, elegí asignación manual.</p><div class="cal58-actions"><button class="cal58-btn primary" type="submit">Guardar borrador</button>${btn('cancel','Cancelar')}</div></form>`;
  }
  function row(s,date,e,draft){
    const reply=draft&&e.personKey?s.assignments[e.personKey]?.[date]:null;
    const relevant=reply?.title===e.title&&reply?.team===e.team;
    const own=!draft?s.own[date]:null;
    const status=relevant?reply.status:e.status;
    return `<article class="cal58-row ${e.team==='Varones'?'men':e.team==='Mujeres'?'women':'special'}"><div class="cal58-date"><small>VIE</small><strong>${date.slice(8)}</strong><small>${date.slice(5,7)}</small></div><div class="cal58-row-main"><div class="cal58-kicker">${esc(e.team)} · ${esc(e.kind)}${e.provisional?' · FECHA A DEFINIR':''}</div><h3>${esc(e.title)}</h3><p>${e.person?'Responsable: '+esc(e.person):'Responsable por asignar'}${e.backup?' · Suplente: '+esc(e.backup):''}</p>${draft?`<p class="cal58-muted">${esc(status||'Pendiente')}${relevant?' · respuesta publicada':''}${e.note?' · '+esc(e.note):''}</p>`:''}${own?`<p><strong>Mi asignación:</strong> ${esc(own.status)}.</p>${s.ctx.readOnly?'':`<div class="cal58-actions no-print">${btn('confirm','Confirmar disponibilidad',date,'primary')}${btn('decline','No puedo asistir',date)}</div>`}`:''}${draft?`<div class="cal58-actions no-print">${btn('edit','Editar / asignar',date)}${!e.provisional?btn('swap','Intercambiar',date)+btn('shift','Insertar especial',date):''}</div>`:''}${draft&&s.editing===date?editor(s,date,e):''}</div></article>`;
  }
  function render(s){
    if(!alive(s))return;
    const draft=s.ctx.coordinator&&s.mode==='draft',all=draft&&s.annual,rows=draft?(all?sortedEntries(s.plan):monthEntries(s)):publishedRows(s);
    const label=all?`Calendario anual ${s.year}`:monthLabel(s.year,s.month);
    const progress=draft&&s.plan?`<div class="cal58-summary"><div><strong>${rows.length}</strong><span>Encuentros</span></div><div><strong>${rows.filter(([,e])=>e.person).length}</strong><span>Asignados</span></div><div><strong>${rows.filter(([,e])=>!e.person).length}</strong><span>Sin asignar</span></div></div>`:'';
    const pending=s.plan?.entries?.['2027-02-12']?.provisional||s.plan?.entries?.['2027-02-19']?.provisional;
    const ownCount=Object.keys(s.own||{}).length;
    s.el.innerHTML=`<section class="cal58"><header><p>CELEBREMOS LA RECUPERACIÓN · ALAMEDA</p><h2>${draft?'Calendario de coordinación':'Nuestros viernes'}</h2><p>${draft?'Borrador privado · edición y publicación mensual':'Programación mensual publicada · líderes'}</p></header>
      <div class="cal58-toolbar no-print">${btn('prev','‹ Anterior')}<label>Mes <select data-month>${MONTHS.map((m,i)=>`<option value="${pad(i+1)}" ${pad(i+1)===s.month?'selected':''}>${m}</option>`).join('')}</select></label>${btn('next','Siguiente ›')}${draft?btn('annual',s.annual?'Vista mensual':'Vista anual'):''}${s.ctx.coordinator?btn('mode',draft?'Ver publicación':'Volver a coordinación'):''}${btn('refresh','Actualizar')}${s.ctx.coordinator?btn('directory',s.showDirectory?'Cerrar directorio':'Directorio de líderes'):''}</div>
      <h2 class="cal58-period">${esc(label)}</h2>${s.error?`<p role="alert" class="cal58-alert">${esc(s.error)}</p>`:''}${s.msg?`<p role="status" class="cal58-ok">${esc(s.msg)}</p>`:''}
      ${s.showDirectory&&s.ctx.coordinator?directoryPanel(s):''}
      ${!s.loaded?(!s.error?'<p>Cargando calendario…</p>':''):draft&&!s.plan?`<div class="cal58-empty"><p>Todavía no se creó el borrador 2027.</p>${btn('init','Crear calendario desde febrero', '', 'primary')}</div>`:`${progress}${!draft&&ownCount?`<div class="cal58-ok"><strong>Mis asignaciones del mes: ${ownCount}</strong><p>Las encontrarás señaladas en cada viernes correspondiente.</p></div>`:''}${draft&&pending?`<div class="cal58-alert no-print"><strong>Agenda pastoral pendiente</strong><p>El 12 y el 19 de febrero son intercambiables. Elegí la fecha cuando el pastor confirme.</p><div class="cal58-actions">${btn('pastor12','Pastor: 12/02')}${btn('pastor19','Pastor: 19/02')}</div></div>`:''}
      ${draft&&!all?`<div class="cal58-publish no-print"><p>${s.published?'Existe una versión publicada. Revisá y volvé a publicar después de cambios en el borrador.':'Este mes aún no está publicado.'}</p><div class="cal58-actions">${rows.length?btn('publish','Publicar mes','','primary'):''}${s.published?btn('unpublish','Retirar publicación'):''}</div></div>`:''}
      ${rows.length?`<div class="cal58-actions no-print">${btn('copy','Copiar para WhatsApp')}${btn('print','Imprimir')}</div>${rows.map(([d,e])=>row(s,d,e,draft)).join('')}`:`<div class="cal58-empty">${draft?'No hay encuentros en este mes.':'Coordinación aún no publicó la programación de este mes.'}</div>`}
      ${draft&&all&&s.plan.overflow?.length?`<div class="cal58-alert"><strong>Encuentros sin fecha (continuación)</strong><p>No se fuerzan fechas de enero ni se omiten lecciones.</p>${s.plan.overflow.map(e=>`<p>${esc(e.title)} · ${esc(e.team)}${e.person?' · '+esc(e.person):''}</p>`).join('')}</div>`:''}`}</section>`;
    if(s.busy)s.el.querySelectorAll('button,input,select,textarea').forEach(x=>x.disabled=true);
  }
  return {mount,close};
}
