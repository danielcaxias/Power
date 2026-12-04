import './styles.css';
import { getAll, put, remove } from './core/db.js';
import { createBackup, downloadBackup, readBackupFile, restoreBackup } from './core/backup.js';
import { workoutVolume, averageSpeed, filterByPeriod, muscleVolume } from './domain/metrics.js';
import { EXERCISES, MOBILITY_STARTER } from './data/exercises.js';
import { createCountdown } from './features/countdown.js';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const uid = () => crypto.randomUUID();
const localDateTime = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0,16); };
const dateInput = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0,10); };
let toastTimer;
let activeHiit = null, hiitPhase = 'work', hiitRound = 1;
const hiitCountdown = createCountdown({ onTick: seconds => { $('#hiit-display').textContent = String(Math.floor(seconds/60)).padStart(2,'0') + ':' + String(seconds%60).padStart(2,'0'); }, onComplete: advanceHiit });
const restCountdown = createCountdown({ onTick: seconds => { $('#rest-display').textContent = String(Math.floor(seconds/60)).padStart(2,'0') + ':' + String(seconds%60).padStart(2,'0'); }, onComplete: () => toast('Descanso concluído. Próxima série!') });
function toast(message) { const node = $('#toast'); node.textContent = message; node.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => node.classList.remove('show'), 2800); }
function formData(form) { return Object.fromEntries(new FormData(form).entries()); }
function num(value) { return value === '' || value == null ? null : Number(value); }
function safe(value='') { return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])); }
function setSaved() { $('#save-status').textContent = 'Salvo neste aparelho'; }
async function all() { const stores = ['routines','workouts','cardio','mobility','measurements','hiit','photos']; const pairs = await Promise.all(stores.map(async s => [s, await getAll(s)])); return Object.fromEntries(pairs); }
async function save(store, record) { await put(store, record); setSaved(); await renderAll(); }
function showView(view) {
  $$('.view').forEach(section => { const isActive = section.id === 'view-' + view; section.hidden = !isActive; section.classList.toggle('active', isActive); });
  $$('.nav-item').forEach(button => button.classList.toggle('active', button.dataset.view === view));
  window.location.hash = view;
}
$$('[data-view]').forEach(button => button.addEventListener('click', () => showView(button.dataset.view)));
$$('[data-go]').forEach(button => button.addEventListener('click', () => showView(button.dataset.go)));
$$('[data-close]').forEach(button => button.addEventListener('click', () => $('#' + button.dataset.close).close()));
$('#theme-toggle').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  applyTheme(next); $('#theme-select').value = next; localStorage.setItem('power-theme', next);
});
function applyTheme(value = localStorage.getItem('power-theme') || 'dark') {
  const theme = value === 'system' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : value;
  document.documentElement.dataset.theme = theme;
  const meta = $('meta[name="theme-color"]'); if (meta) meta.content = theme === 'light' ? '#f5f6f2' : '#111827';
}

function setRowsHtml(sets = []) {
  const count=Math.max(1,Math.min(20,sets.length||3));
  return Array.from({length:count},(_,index)=>{
    const reps=sets[index]?.reps ?? 10, load=sets[index]?.loadKg ?? '', bodyweight=sets[index]?.bodyweightKg ?? '';
    return '<div class="set-row"><span>S'+(index+1)+'</span><input class="set-reps" type="number" min="0" max="1000" value="'+safe(reps)+'" aria-label="Repetições da série '+(index+1)+'"><input class="set-bodyweight" type="number" min="0" max="500" step="0.1" value="'+safe(bodyweight)+'" placeholder="peso" aria-label="Peso corporal em kg"><input class="set-load" type="number" min="0" max="1000" step="0.5" value="'+safe(load)+'" placeholder="+kg" aria-label="Carga adicional em kg"></div>';
  }).join('');
}
function exerciseRowHtml(selectedId = EXERCISES[0].id, sets = []) {
  const options = EXERCISES.map(ex => '<option value="' + safe(ex.id) + '"' + (ex.id === selectedId ? ' selected' : '') + '>' + safe(ex.name) + ' · ' + safe(ex.muscle) + '</option>').join('');
  const count=sets.length||3;
  return '<div class="exercise-entry"><div class="exercise-top"><select class="entry-exercise" aria-label="Exercício">' + options + '</select><input class="entry-sets" type="number" min="1" max="20" value="'+count+'" aria-label="Número de séries" title="Séries"><button type="button" class="remove-entry" aria-label="Remover exercício">×</button></div><div class="set-inputs">'+setRowsHtml(sets)+'</div><small class="previous-hint muted"></small></div>';
}
function appendWorkoutExercise(exerciseId = EXERCISES[0].id, sets = []) {
  $('#workout-exercises').insertAdjacentHTML('beforeend', exerciseRowHtml(exerciseId,sets));
  const row=$('#workout-exercises').lastElementChild;
  if(!sets.length)suggestPreviousPerformance(row);
}
function updateSetCount(row) {
  const current=[...row.querySelectorAll('.set-row')].map(item=>({reps:Number(item.querySelector('.set-reps').value),bodyweightKg:num(item.querySelector('.set-bodyweight').value),loadKg:num(item.querySelector('.set-load').value)}));
  const count=Math.max(1,Math.min(20,Number(row.querySelector('.entry-sets').value)||1));
  row.querySelector('.entry-sets').value=count;
  row.querySelector('.set-inputs').innerHTML=setRowsHtml(Array.from({length:count},(_,i)=>current[i]||{reps:10,loadKg:''}));
}
async function suggestPreviousPerformance(row) {
  const exerciseId=row.querySelector('.entry-exercise').value;
  const workouts=(await getAll('workouts')).sort((a,b)=>b.date.localeCompare(a.date));
  if(row.querySelector('.entry-exercise').value!==exerciseId)return;
  for(const workout of workouts) {
    const previous=(workout.exercises||[]).find(item=>item.exerciseId===exerciseId);
    if(previous?.sets?.length) {
      const sets=previous.sets.slice(0,20);
      row.querySelector('.entry-sets').value=sets.length;
      row.querySelector('.set-inputs').innerHTML=setRowsHtml(sets);
      row.querySelector('.previous-hint').textContent='Sugestão da sessão anterior ('+new Date(workout.date).toLocaleDateString('pt-BR')+'). Ajuste livremente.';
      return;
    }
  }
  row.querySelector('.previous-hint').textContent='Sem registro anterior deste exercício.';
}
function renderExerciseOptions() {
  $('#workout-exercises').innerHTML = '';
  appendWorkoutExercise();
  $('#routine-exercises').innerHTML = EXERCISES.map(ex => '<option value="' + safe(ex.id) + '">' + safe(ex.name) + ' · ' + safe(ex.muscle) + '</option>').join('');
  $('#add-set-exercise').addEventListener('click', () => appendWorkoutExercise());
  $('#workout-exercises').addEventListener('click', event => { if (event.target.matches('.remove-entry')) event.target.closest('.exercise-entry').remove(); });
  $('#workout-exercises').addEventListener('change', event => {
    const row=event.target.closest('.exercise-entry');
    if(!row)return;
    if(event.target.matches('.entry-sets'))updateSetCount(row);
    if(event.target.matches('.entry-exercise'))suggestPreviousPerformance(row);
  });
}
$('#workout-form [name="date"]').value = localDateTime();
$('#cardio-form [name="date"]').value = localDateTime();
$('#mobility-form [name="date"]').value = localDateTime();
$('#photo-form [name="date"]').value = dateInput();
$('#mobility-exercise').innerHTML = EXERCISES.filter(ex=>ex.muscle==='Mobilidade').map(ex=>'<option>'+safe(ex.name)+'</option>').join('');
$('#body-form [name="date"]').value = dateInput();
renderExerciseOptions();

$('#add-routine-open').addEventListener('click', () => $('#routine-dialog').showModal());
$('#routine-form').addEventListener('submit', async event => {
  event.preventDefault(); const data = formData(event.currentTarget);
  const exerciseIds = [...$('#routine-exercises').selectedOptions].map(option => option.value);
  await save('routines', { id:uid(), name:data.name.trim(), description:data.description.trim(), exerciseIds, createdAt:new Date().toISOString() });
  event.currentTarget.reset(); $('#routine-dialog').close(); toast('Rotina criada.');
});
$('#workout-form').addEventListener('submit', async event => {
  event.preventDefault(); const form = event.currentTarget, data = formData(form);
  const entries = $$('.exercise-entry').map(row => {
    const ex = EXERCISES.find(item => item.id === row.querySelector('.entry-exercise').value);
    return { exerciseId:ex.id, name:ex.name, muscle:ex.muscle, sets:[...row.querySelectorAll('.set-row')].map(set=>({reps:Number(set.querySelector('.set-reps').value),bodyweightKg:num(set.querySelector('.set-bodyweight').value),loadKg:num(set.querySelector('.set-load').value)??0})) };
  });
  if (!entries.length) { toast('Adicione pelo menos um exercício.'); return; }
  await save('workouts', { id:uid(), name:data.name.trim(), date:new Date(data.date).toISOString(), notes:data.notes.trim(), exercises:entries, durationMin:num(data.durationMin), createdAt:new Date().toISOString() });
  form.reset(); form.querySelector('[name="date"]').value = localDateTime(); $('#workout-exercises').innerHTML = ''; $('#add-set-exercise').click(); toast('Treino salvo.');
});
$('#rest-start').addEventListener('click', () => restCountdown.start(Number($('#rest-duration').value)));
$('#rest-reset').addEventListener('click', () => restCountdown.stop());
$('#rest-duration').addEventListener('change', () => { restCountdown.stop(); const seconds=Number($('#rest-duration').value); $('#rest-display').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0'); });
$('#exercise-search').addEventListener('input', renderExerciseLibrary);
function renderExerciseLibrary() {
  const q = ($('#exercise-search').value || '').toLocaleLowerCase('pt-BR');
  const list = EXERCISES.filter(ex => (ex.name + ' ' + ex.muscle + ' ' + ex.equipment).toLocaleLowerCase('pt-BR').includes(q));
  const groups = new Map();
  list.forEach(ex => { if (!groups.has(ex.muscle)) groups.set(ex.muscle, []); groups.get(ex.muscle).push(ex); });
  $('#exercise-library').innerHTML = [...groups.entries()].map(([muscle, exercises]) =>
    '<section class="exercise-group"><div class="exercise-group-heading"><h3>' + safe(muscle) + '</h3><small>' + exercises.length + ' exercícios</small></div><div class="exercise-grid">' +
    exercises.map(ex => '<article class="exercise-card"><strong>' + safe(ex.name) + '</strong><span>' + safe(ex.equipment) + '</span></article>').join('') +
    '</div></section>'
  ).join('') || '<p class="empty-state">Nenhum exercício encontrado.</p>';
}
function updateSpeedSuggestion() {
  const distance=num($('#cardio-form [name="distanceKm"]').value),duration=num($('#cardio-form [name="durationMin"]').value),speed=num($('#cardio-form [name="speedKmh"]').value);
  const fields={distance:$('#cardio-form [name="distanceKm"]'),duration:$('#cardio-form [name="durationMin"]'),speed:$('#cardio-form [name="speedKmh"]')};
  Object.values(fields).forEach(input=>input.placeholder='Opcional');
  if(distance>0&&duration>0&&!speed)fields.speed.placeholder=averageSpeed(distance,duration).toFixed(1)+' sugerido';
  if(duration>0&&speed>0&&!distance)fields.distance.placeholder=(speed*duration/60).toFixed(2)+' sugerido';
  if(distance>0&&speed>0&&!duration)fields.duration.placeholder=(distance/speed*60).toFixed(0)+' sugerido';
  const suggestion=distance>0&&duration>0?averageSpeed(distance,duration):null;
  $('#speed-suggestion').textContent=suggestion?'Velocidade estimada: '+suggestion.toFixed(1)+' km/h (sugestão, não preenchida).':'As sugestões aparecem conforme você informa os outros campos.';
}
$('#cardio-form [name="distanceKm"]').addEventListener('input',updateSpeedSuggestion);
$('#cardio-form [name="durationMin"]').addEventListener('input',updateSpeedSuggestion);
$('#cardio-form [name="speedKmh"]').addEventListener('input',updateSpeedSuggestion);
updateSpeedSuggestion();
$('#cardio-form').addEventListener('submit', async event => {
  event.preventDefault(); const form=event.currentTarget,d=formData(form);
  const durationMin=Number(d.durationMin),distanceKm=num(d.distanceKm);
  await save('cardio',{id:uid(),type:d.type,date:new Date(d.date).toISOString(),durationMin,distanceKm,speedKmh:num(d.speedKmh),notes:d.notes.trim(),createdAt:new Date().toISOString()});
  form.reset(); form.querySelector('[name="date"]').value=localDateTime(); updateSpeedSuggestion(); toast('Cardio registrado.');
});
$('#hiit-form').addEventListener('submit', async event => { event.preventDefault(); const d=formData(event.currentTarget); await save('hiit',{id:uid(),name:d.name.trim(),rounds:Number(d.rounds),workLabel:d.workLabel.trim(),workSeconds:Number(d.workSeconds),restLabel:d.restLabel.trim(),restSeconds:Number(d.restSeconds),warmupSeconds:Number(d.warmupSeconds)||0,cooldownSeconds:Number(d.cooldownSeconds)||0,createdAt:new Date().toISOString()}); event.currentTarget.reset(); toast('Protocolo salvo.'); });
$('#mobility-form').addEventListener('submit', async event => { event.preventDefault(); const d=formData(event.currentTarget); await save('mobility',{id:uid(),name:d.name.trim(),date:new Date(d.date).toISOString(),durationMin:Number(d.durationMin),notes:d.notes.trim(),createdAt:new Date().toISOString()}); event.currentTarget.reset(); event.currentTarget.querySelector('[name="date"]').value=localDateTime(); toast('Sessão registrada.'); });
$('#body-form').addEventListener('submit', async event => {
  event.preventDefault(); const d=formData(event.currentTarget);
  const fields=['weightKg','heightCm','bodyFatPct','chestCm','waistCm','hipCm','shoulderCm','armCm','forearmCm','thighCm','calfCm','neckCm'];
  const record=Object.fromEntries(fields.map(key=>[key,num(d[key])]));
  if (!fields.some(key=>record[key]!==null)) { toast('Preencha pelo menos uma medida.'); return; }
  await save('measurements',{id:uid(),date:new Date(d.date+'T12:00:00').toISOString(),...record,notes:d.notes.trim(),createdAt:new Date().toISOString()});
  event.currentTarget.reset(); event.currentTarget.querySelector('[name="date"]').value=dateInput(); toast('Medidas salvas.');
});
$('#photo-form').addEventListener('submit', async event => {
  event.preventDefault();
  const form=event.currentTarget, data=formData(form), files=[...form.querySelector('[name="images"]').files];
  if(!files.length || files.length>6){toast('Selecione de 1 a 6 fotos por registro.');return;}
  try {
    for(const file of files){
      if(!file.type.startsWith('image/') || file.size>15*1024*1024) throw new Error('Cada foto deve ser uma imagem de até 15 MB.');
      const bitmap=await createImageBitmap(file), scale=Math.min(1,1400/Math.max(bitmap.width,bitmap.height));
      const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
      const dataUrl=canvas.toDataURL('image/jpeg',0.82);
      await put('photos',{id:uid(),date:data.date,caption:data.caption.trim(),dataUrl,createdAt:new Date().toISOString()});
    }
    form.reset();form.querySelector('[name="date"]').value=dateInput();toast('Fotos salvas neste aparelho.');await renderAll();
  } catch(error){toast(error.message||'Não foi possível salvar as fotos.');}
});
$('#history-filter').addEventListener('change', () => renderAll());
$('#history-period').addEventListener('change', () => renderAll());
$('#stats-period').addEventListener('change', () => renderAll());
async function renderAll() {
  const data=await all();
  renderDashboard(data); renderRoutines(data.routines); renderExerciseLibrary(); renderHiit(data.hiit); renderMobilityLibrary(); renderBody(data.measurements); renderPhotos(data.photos||[]); renderHistory(data); renderStats(data); renderRecent(data);
}
function cardStat(value,label) { return '<div class="stat-card"><strong>' + safe(value) + '</strong><span>' + safe(label) + '</span></div>'; }
function renderDashboard(data) {
  const workouts=data.workouts, cardio=data.cardio;
  $('#dashboard-stats').innerHTML=cardStat(workouts.length,'treinos registrados')+cardStat(cardio.length,'cardios registrados')+cardStat(Math.round(cardio.reduce((s,x)=>s+x.durationMin,0)+workouts.reduce((s,x)=>s+(Number(x.durationMin)||0),0))+' min','tempo registrado');
}
function renderRoutines(items) {
  $('#routine-list').classList.toggle('empty-state',!items.length);
  $('#routine-list').innerHTML=items.length?items.map(item=>'<article class="list-row"><div><strong>'+safe(item.name)+'</strong><small>'+safe(item.description||'Rotina pessoal')+' · '+(item.exerciseIds||[]).length+' exercícios</small></div><div class="button-row"><button class="secondary-button" data-use-routine="'+safe(item.id)+'">Usar</button><button class="danger-button" data-delete="routines" data-id="'+safe(item.id)+'">Excluir</button></div></article>').join(''):'Nenhuma rotina criada ainda.';
}
function renderHiit(items) { $('#hiit-list').innerHTML=items.map(item=>'<article class="list-row"><div><strong>'+safe(item.name)+'</strong><small>'+item.rounds+' voltas · '+safe(item.workLabel||'Trabalho')+' '+item.workSeconds+'s / '+safe(item.restLabel||'Recuperação')+' '+item.restSeconds+'s'+(item.warmupSeconds?' · aquecimento '+item.warmupSeconds+'s':'')+(item.cooldownSeconds?' · desaquecimento '+item.cooldownSeconds+'s':'')+'</small></div><div class="button-row"><button class="secondary-button" data-run-hiit="'+safe(item.id)+'">Iniciar</button><button class="danger-button" data-delete="hiit" data-id="'+safe(item.id)+'">Excluir</button></div></article>').join('') || '<p class="empty-state">Nenhum protocolo salvo.</p>'; }
function renderMobilityLibrary() { $('#mobility-library').innerHTML=EXERCISES.filter(ex=>ex.muscle==='Mobilidade').map(ex=>'<div class="list-row"><div><strong>'+safe(ex.name)+'</strong><small>Mobilidade e alongamento</small></div><button class="secondary-button" data-mobility="'+safe(ex.name)+'">Adicionar</button></div>').join(''); }
function renderPhotos(items) {
  $('#photo-history').innerHTML=[...items].sort((a,b)=>b.date.localeCompare(a.date)).map(item=>'<article class="photo-card"><img src="'+item.dataUrl+'" alt="Foto de evolução de '+safe(item.date)+'"><div><strong>'+new Date(item.date+'T12:00:00').toLocaleDateString('pt-BR')+'</strong><small>'+safe(item.caption||'Registro pessoal')+'</small><button class="danger-button" data-delete="photos" data-id="'+safe(item.id)+'">Excluir</button></div></article>').join('')||'<p class="empty-state">Suas fotos de evolução aparecerão aqui.</p>';
}
function renderBody(items) {
  $('#body-history').classList.toggle('empty-state',!items.length);
  $('#body-history').innerHTML=[...items].sort((a,b)=>b.date.localeCompare(a.date)).map(item=>'<article class="list-row"><div><strong>'+new Date(item.date).toLocaleDateString('pt-BR')+'</strong><small>'+['weightKg','heightCm','bodyFatPct','chestCm','waistCm','hipCm','shoulderCm','armCm','forearmCm','thighCm','calfCm','neckCm'].filter(k=>item[k]!==null).map(k=>({weightKg:'Peso '+item[k]+' kg',heightCm:'Altura '+item[k]+' cm',bodyFatPct:'Gordura '+item[k]+'%',chestCm:'Peito '+item[k]+' cm',waistCm:'Cintura '+item[k]+' cm',hipCm:'Quadril '+item[k]+' cm',shoulderCm:'Ombros '+item[k]+' cm',armCm:'Braço '+item[k]+' cm',forearmCm:'Antebraço '+item[k]+' cm',thighCm:'Coxa '+item[k]+' cm',calfCm:'Panturrilha '+item[k]+' cm',neckCm:'Pescoço '+item[k]+' cm'}[k])).join(' · ')+'</small></div><button class="danger-button" data-delete="measurements" data-id="'+safe(item.id)+'">Excluir</button></article>').join('') || 'Nenhuma medida registrada.';
}
function activityItems(data) {
  return [...data.workouts.map(x=>({...x,kind:'workout',label:'Treino',title:x.name,detail:(x.exercises||[]).length+' exercícios'})),...data.cardio.map(x=>({...x,kind:'cardio',label:'Cardio',title:x.type,detail:x.durationMin+' min'+(x.distanceKm?' · '+x.distanceKm+' km':'')})),...data.mobility.map(x=>({...x,kind:'mobility',label:'Mobilidade',title:x.name,detail:x.durationMin+' min'}))].sort((a,b)=>b.date.localeCompare(a.date));
}
function renderHistory(data) {
  const allData=data.workouts?data:{workouts:[],cardio:[],mobility:[]}; const filter=$('#history-filter').value;
  const period=$('#history-period').value;
  const items=filterByPeriod(activityItems(allData),period).filter(x=>filter==='all'||x.kind===filter);
  $('#history-list').classList.toggle('empty-state',!items.length);
  $('#history-list').innerHTML=items.map(x=>'<article class="list-row"><div><span class="type-label">'+x.label+'</span><strong>'+safe(x.title)+'</strong><small>'+new Date(x.date).toLocaleString('pt-BR')+' · '+safe(x.detail)+'</small></div><button class="danger-button" data-delete="'+x.kind+'" data-id="'+safe(x.id)+'">Excluir</button></article>').join('')||'Ainda não há atividades.';
}
function renderRecent(data) {
  const items=activityItems(data).slice(0,4);
  $('#recent-activity').classList.toggle('empty-state',!items.length);
  $('#recent-activity').innerHTML=items.map(x=>'<div class="list-row"><div><strong>'+safe(x.title)+'</strong><small>'+x.label+' · '+new Date(x.date).toLocaleDateString('pt-BR')+'</small></div><span class="muted">›</span></div>').join('')||'Seus registros aparecerão aqui.';
}
function trendBars(target, title, records, valueFn, suffix='') {
  const node=$(target), valid=records.filter(x=>Number.isFinite(valueFn(x)));
  node.innerHTML='<h3 class="chart-subtitle">'+safe(title)+'</h3>'+(valid.length?valid.slice(-8).reverse().map(item=>{const value=valueFn(item),max=Math.max(1,...valid.map(valueFn));return '<div class="bar-row"><span>'+new Date(item.date).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+'</span><div class="bar-track"><i style="width:'+Math.max(2,value/max*100)+'%"></i></div><b>'+value.toLocaleString('pt-BR',{maximumFractionDigits:1})+suffix+'</b></div>';}).join(''):'<p class="empty-state">Ainda não há dados suficientes.</p>');
}
function renderStats(data) {
  const days=$('#stats-period').value; const workouts=filterByPeriod(data.workouts,days),cardio=filterByPeriod(data.cardio,days),mobility=filterByPeriod(data.mobility,days);
  const volume=workouts.reduce((sum,w)=>sum+workoutVolume(w),0),sets=workouts.reduce((sum,w)=>sum+(w.exercises||[]).reduce((s,e)=>s+e.sets.length,0),0);
  $('#stats-overview').innerHTML=cardStat(workouts.length,'treinos')+cardStat(sets,'séries')+cardStat(Math.round(volume).toLocaleString('pt-BR')+' kg','volume estimado')+cardStat(cardio.reduce((s,x)=>s+x.durationMin,0)+' min','cardio');
  trendBars('#workout-duration-chart','Duração por sessão (min)',workouts,x=>Number(x.durationMin));
  trendBars('#workout-volume-chart','Volume externo por sessão (kg)',workouts,workoutVolume);
  trendBars('#workout-reps-chart','Repetições por sessão',workouts,x=>(x.exercises||[]).reduce((n,e)=>n+(e.sets||[]).reduce((s,set)=>s+(Number(set.reps)||0),0),0));
  const exerciseCounts={};workouts.forEach(w=>(w.exercises||[]).forEach(e=>exerciseCounts[e.name]=(exerciseCounts[e.name]||0)+1));
  const top=Object.entries(exerciseCounts).sort((a,b)=>b[1]-a[1]).slice(0,8),topMax=Math.max(1,...top.map(x=>x[1]));
  $('#top-exercises-chart').innerHTML=top.map(([name,value])=>'<div class="bar-row"><span>'+safe(name)+'</span><div class="bar-track"><i style="width:'+value/topMax*100+'%"></i></div><b>'+value+'</b></div>').join('')||'<p class="empty-state">Registre treinos para visualizar seus dados.</p>';
  const muscles=muscleVolume(workouts), entries=Object.entries(muscles).sort((a,b)=>b[1]-a[1]);
  $('#muscle-stats').innerHTML=entries.map(([name,value])=>'<div class="bar-row"><span>'+safe(name)+'</span><div class="bar-track"><i style="width:'+Math.max(4,value/Math.max(1,entries[0][1])*100)+'%"></i></div><b>'+value+'</b></div>').join('')||'Registre treinos para visualizar seus dados.';
  trendBars('#cardio-duration-chart','Duração por sessão (min)',cardio,x=>Number(x.durationMin));
  trendBars('#cardio-distance-chart','Distância por sessão (km)',cardio,x=>Number(x.distanceKm));
  trendBars('#cardio-speed-chart','Velocidade média (km/h)',cardio,x=>Number(x.speedKmh)||averageSpeed(x.distanceKm,x.durationMin));
  const types={}; cardio.forEach(x=>types[x.type]=(types[x.type]||0)+x.durationMin);
  $('#cardio-stats').innerHTML=Object.entries(types).map(([name,value])=>'<div class="bar-row"><span>'+safe(name)+'</span><div class="bar-track"><i style="width:'+Math.max(4,value/Math.max(1,...Object.values(types))*100)+'%"></i></div><b>'+value+' min</b></div>').join('')||'Registre cardio para visualizar seus dados.';
}
function startHiit(protocol) {
  activeHiit=protocol; hiitPhase=protocol.warmupSeconds?'warmup':'work'; hiitRound=1;
  $('#hiit-runner').classList.remove('hidden');
  $('#hiit-runner').scrollIntoView({behavior:'smooth',block:'center'});
  runHiitSegment();
}
function runHiitSegment() {
  if (!activeHiit) return;
  if (hiitPhase==='done') {
    activeHiit=null; $('#hiit-phase').textContent='CONCLUÍDO'; $('#hiit-display').textContent='00:00'; $('#hiit-round').textContent='Protocolo finalizado.'; toast('HIIT concluído.'); return;
  }
  const labels={warmup:'AQUECIMENTO',work:activeHiit.workLabel||'TRABALHO',rest:activeHiit.restLabel||'RECUPERAÇÃO',cooldown:'DESAQUECIMENTO'};
  const seconds=hiitPhase==='warmup'?activeHiit.warmupSeconds:hiitPhase==='work'?activeHiit.workSeconds:hiitPhase==='rest'?activeHiit.restSeconds:activeHiit.cooldownSeconds;
  $('#hiit-phase').textContent=labels[hiitPhase];
  $('#hiit-round').textContent=(hiitPhase==='warmup'||hiitPhase==='cooldown'?'Fase preparatória/final':'Volta '+hiitRound+' de '+activeHiit.rounds)+' · '+safe(activeHiit.name);
  hiitCountdown.start(seconds);
}
function advanceHiit() {
  if (!activeHiit) return;
  if (hiitPhase==='warmup') hiitPhase='work';
  else if (hiitPhase==='work') hiitPhase='rest';
  else if (hiitPhase==='rest') {
    if (hiitRound<activeHiit.rounds) { hiitRound+=1; hiitPhase='work'; }
    else hiitPhase=activeHiit.cooldownSeconds?'cooldown':'done';
  } else if (hiitPhase==='cooldown') hiitPhase='done';
  runHiitSegment();
}
$('#hiit-stop').addEventListener('click',()=>{hiitCountdown.stop();activeHiit=null;$('#hiit-phase').textContent='ENCERRADO';$('#hiit-round').textContent='Protocolo interrompido.';});
document.addEventListener('click', async event => {
  const hiitButton=event.target.closest('[data-run-hiit]');
  if(hiitButton) { const protocols=await getAll('hiit'); const protocol=protocols.find(item=>item.id===hiitButton.dataset.runHiit); if(protocol)startHiit(protocol); return; }
  const useButton=event.target.closest('[data-use-routine]');
  if(useButton) {
    const routines=await getAll('routines');
    const routine=routines.find(item=>item.id===useButton.dataset.useRoutine);
    if(!routine)return;
    $('#workout-form [name="name"]').value=routine.name;
    $('#workout-exercises').innerHTML='';
    (routine.exerciseIds||[]).forEach(id=>{if(EXERCISES.some(ex=>ex.id===id))appendWorkoutExercise(id);});
    if(!routine.exerciseIds?.length)appendWorkoutExercise();
    showView('treinos');
    $('#workout-form').scrollIntoView({behavior:'smooth',block:'start'});
    toast('Rotina carregada no registro de treino.');
    return;
  }
  const mobilityButton=event.target.closest('[data-mobility]');
  if(mobilityButton){$('#mobility-form [name="name"]').value=mobilityButton.dataset.mobility;showView('mobilidade');$('#mobility-form').scrollIntoView({behavior:'smooth',block:'center'});return;}
  const button=event.target.closest('[data-delete]'); if(!button)return;
  if(!confirm('Excluir este registro?'))return;
  await remove(button.dataset.delete,button.dataset.id); toast('Registro excluído.');
});
function csvCell(value) { return '"' + String(value ?? '').replace(/"/g, '""') + '"'; }
$('#export-csv').addEventListener('click', async () => {
  try {
    const data=await all();
    const rows=[['tipo','data','nome','duracao_min','distancia_km','volume_externo_kg','peso_kg','observacoes']];
    for(const item of data.workouts) rows.push(['treino',item.date,item.name,item.durationMin ?? '', '', workoutVolume(item), '', item.notes]);
    for(const item of data.cardio) rows.push(['cardio',item.date,item.type,item.durationMin,item.distanceKm ?? '', '', '', item.notes]);
    for(const item of data.mobility) rows.push(['mobilidade',item.date,item.name,item.durationMin,'','','',item.notes]);
    for(const item of data.measurements) rows.push(['medidas',item.date,'', '', '', '',item.weightKg ?? '',item.notes]);
    const csv='\uFEFF'+rows.map(row=>row.map(csvCell).join(';')).join('\r\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='power-atividades-'+dateInput()+'.csv';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    $('#backup-feedback').textContent='CSV exportado com '+(rows.length-1)+' registros.';
  } catch(error) { $('#backup-feedback').textContent=error.message; }
});
$('#export-backup').addEventListener('click', async () => { try { downloadBackup(await createBackup()); $('#backup-feedback').textContent='Backup exportado. Guarde uma cópia fora do aparelho.'; } catch(error) { $('#backup-feedback').textContent=error.message; } });
$('#import-backup').addEventListener('change', async event => {
  const file=event.target.files[0]; if(!file)return;
  try {
    const backup=await readBackupFile(file);
    const count=Object.values(backup.data).reduce((sum,items)=>sum+items.length,0);
    if(!confirm('O arquivo contém '+count+' registros. A restauração substituirá os dados atuais deste aparelho. Exporte um backup atual antes de continuar. Deseja restaurar?'))return;
    await restoreBackup(backup); $('#backup-feedback').textContent='Restauração concluída. '+count+' registros importados.'; toast('Backup restaurado.'); await renderAll();
  } catch(error) { $('#backup-feedback').textContent=error.message; toast('Importação não realizada.'); }
  finally { event.target.value=''; }
});
$('#theme-select').addEventListener('change', event=>{localStorage.setItem('power-theme',event.target.value);applyTheme(event.target.value);});
window.addEventListener('hashchange',()=>{const view=location.hash.slice(1);if(document.getElementById('view-'+view))showView(view);});
if (location.hash && document.getElementById('view-'+location.hash.slice(1))) showView(location.hash.slice(1));
$('#theme-select').value = localStorage.getItem('power-theme') || 'dark';
if ('serviceWorker' in navigator && import.meta.env.PROD) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(error=>console.warn('PWA indisponível:',error)));
applyTheme(); renderAll().catch(error=>{console.error(error);toast('Não foi possível abrir os dados locais.');});
