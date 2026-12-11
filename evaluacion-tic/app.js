(() => {
'use strict';
const url='https://nnrgxuzvjtweyzkdrech.supabase.co/rest/v1/rpc/tic_exam_action';
const key='sb_publishable_-101J7EEEhv-C5kjosWGTg_657OtsBg';
const app=document.getElementById('app'), msg=document.getElementById('message');
let cc='', state=null, busy=false, awayAt=null;
const el=(tag,text,klass)=>{const x=document.createElement(tag);x.textContent=text;if(klass)x.className=klass;return x;};
const say=(text,error=false)=>{msg.textContent=text;msg.className=error?'error':''};
async function call(action,group=null,option=null){
 const resp=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','apikey':key,'Authorization':'Bearer '+key},body:JSON.stringify({p_cc:cc,p_action:action,p_group:group,p_option:option})});
 if(!resp.ok)throw Error('No hay conexión con el servidor. Vuelve a intentar.');
 const r=await resp.json();if(!r.ok)throw Error(r.error||'No se pudo completar la operación');return r;
}
async function run(action,group,option){if(busy)return;busy=true;say('Conectando…');try{state=await call(action,group,option);say('');render()}catch(e){say(e.message,true)}finally{busy=false}}
function button(text,fn){const b=el('button',text,'primary');b.onclick=fn;return b}
function render(){app.replaceChildren();if(state.status==='finished'){app.append(el('h2','Intento finalizado'),el('p',`Nota: ${Number(state.score).toFixed(2)} / 5.0 · Versión ${state.version} · Intento ${state.attempt}/2`),el('p','Tu respuesta quedó registrada. Si necesitas el segundo intento, vuelve a ingresar durante el horario habilitado.'));app.append(button('Volver al inicio',()=>location.reload()));return}
 const groups=['G01','G02','G03','G04','G05','G06'];const g=groups.find(x=>!Object.prototype.hasOwnProperty.call(state.answers,x));
 if(!g){app.append(el('h2','Respondiste las seis preguntas'),el('p','Comprueba tu envío para registrar la calificación.'));app.append(button('Finalizar y guardar nota',()=>run('finish')));return}
 const q=state.questions.find(x=>x.group===g);if(!q){say('No se cargó la pregunta. Recarga e ingresa nuevamente.',true);return}
 app.append(el('p',`${state.name} · Intento ${state.attempt}/2 · Versión ${state.version}`,'badge'));
 app.append(el('p',`Pregunta ${groups.indexOf(g)+1} de 6 · Salidas registradas: ${state.exits}`,'muted'));
 app.append(el('h2',q.text));let choice=null;const next=button('Guardar y continuar',()=>{if(choice)run('answer',g,choice)});next.disabled=true;
 q.options.forEach((text,i)=>{let letter='ABCD'[i];let b=el('button',`${letter}. ${text}`,'option');b.onclick=()=>{app.querySelectorAll('.option').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');choice=letter;next.disabled=false};app.append(b)});app.append(next);
}
async function login(){cc=document.getElementById('cc').value.trim();if(!/^\d{5,20}$/.test(cc)){say('Escribe tu número de identificación válido.',true);return}if(busy)return;busy=true;say('Consultando disponibilidad…');try{let s=await call('status');app.replaceChildren();say('');app.append(el('h2',s.name));if(!s.open){app.append(el('p',s.closed?'El plazo de la evaluación terminó.':'Aún no comienza. Disponible desde las 10:00 a. m. (hora de Colombia).'));return}
 app.append(el('p','Seis preguntas, una por cada tema. Tienes hasta dos intentos si surge un problema técnico. Cada intento terminado se califica por separado. No salgas del examen: los cambios de aplicación o pestaña detectados se registran; un navegador móvil no puede impedir físicamente que cambies de aplicación.'));app.append(el('p','Cada respuesta se guarda en el servidor al pulsar «Guardar y continuar». Si pierdes conexión, vuelve a ingresar con el mismo documento para retomar el intento.'));app.append(el('p',`Intentos: ${s.attempts.length}/2 · Versión asignada: ${s.version}`));if(s.attempts.length<2 || s.attempts.some(a=>a.status==='in_progress'))app.append(button(s.attempts.some(a=>a.status==='in_progress')?'Retomar intento':'Iniciar intento',()=>run('start')));else app.append(el('p','Ya utilizaste ambos intentos.'));
 }catch(e){say(e.message,true)}finally{busy=false}}
document.getElementById('login').onclick=login;
document.addEventListener('visibilitychange',async()=>{if(!cc||!state||state.status!=='in_progress')return;if(document.hidden){awayAt=Date.now()}else if(awayAt!==null){awayAt=null;try{state=await call('exit');render()}catch(e){say('No se pudo registrar la salida. Comprueba tu conexión.',true)}}});
})();
