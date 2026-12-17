import { THEMES, STAGES, STATUS, MENU_STATUS, ROOM_STATUS, DEMO_TRACKS, createState, currentRoom, activeStage, playable, context, send, advance, trackEnded } from './model.js';
import { scene, icon } from './art.js';
const host=document.getElementById('hello-v07');
const main=host.querySelector('[data-main]');
const dialog=host.querySelector('dialog');
const s=createState();
const escape=text=>String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const room=()=>currentRoom(s);
const session=()=>room().session;
const button=(a,label,{kind='',glyph='',value,roomId,disabled=false}={})=>`<button type="button" class="button cursor-interaction ${kind}" data-action="${a}"${value!==undefined?` data-value="${escape(value)}"`:''}${roomId?` data-room="${roomId}"`:''}${disabled?' disabled':''}>${glyph?icon(glyph,20):''}${label}</button>`;
const status=(st,menu=false)=>`<span class="status ${st}">${icon(({ready:'play',playing:'clock',stopped:'stop',done:'check'})[st],15)}${(menu?MENU_STATUS:STATUS)[st]}</span>`;
const roomBadge=r=>`<span class="room-status ${['active','awaiting'].includes(r.status)?'active':'free'}">${icon(['active','awaiting'].includes(r.status)?'play':'check',16)}${['active','awaiting'].includes(r.status)?'Идет праздник':'Свободна'}</span>`;
const subtitle=(r=room())=>[r.name,r.session?.theme?THEMES[r.session.theme]:null,r.session?.name?.trim()].filter(Boolean).map(escape).join(' · ');
let qaOpen=false;
let modalScope=null,modalKind='',lastFocus=null,notice='';
function remember(){
  // Remember appearance only. Session/media restoration after reload is out of v0.7 scope.
  try{window.openai?.setWidgetState?.({modelContent:{version:'0.7'},privateContent:{appearance:s.appearance}})?.catch(()=>{});}catch{}
}
function demoPhoto(n){
  const colors=['#7b9fa4','#b78e75','#8986aa','#759886'];const color=colors[n%colors.length];
  return `<svg viewBox="0 0 360 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Демонстрационная фотография"><rect width="360" height="240" fill="${color}"/><circle cx="285" cy="45" r="70" fill="#fff" opacity=".1"/><path d="M0 204Q100 163 182 194T360 179V240H0" fill="#fff" opacity=".2"/><g stroke="#fff2da" stroke-width="2" fill="none"><path d="M93 105q-24 42 5 80M272 86q27 40-3 81M176 76q-14 40 1 58"/></g><ellipse cx="94" cy="72" rx="33" ry="42" fill="#f2bd6d"/><ellipse cx="272" cy="53" rx="28" ry="36" fill="#e9c2a8"/><ellipse cx="177" cy="44" rx="28" ry="35" fill="#d4dcc0"/><path d="M143 165h76v43h-76z" fill="#f1d7b6"/><path d="M140 151h82v17h-82z" fill="#eaba91"/><path d="M181 149v60" stroke="#b36f5a" stroke-width="8"/><text x="20" y="222" fill="#fff" font-size="12" font-family="sans-serif">ДЕМО-ФОТО ${n+1}</text></svg>`;
}
function photoImage(f){return f.src?`<img src="${escape(f.src)}" alt="${escape(f.name)}">`:demoPhoto(f.demo??0);}
function listScreen(){
  const actions={free:'Подготовить праздник',draft:'Продолжить подготовку',ready:'Ожидает запуска',active:'Посмотреть статус',awaiting:'Завершить праздник'};
  return `<header class="page-heading"><div class="eyebrow">Администратор</div></header><div class="room-list">${s.rooms.map(r=>{
    const p=r.session;let current=activeStage(p);if(current<0&&p)current=Math.max(0,p.states.lastIndexOf('done'));
    return `<article class="room-card" aria-label="${r.name}"><div class="room-card-head"><h2>${r.name}</h2>${roomBadge(r)}</div>${p?`<p class="room-details">${p.theme?THEMES[p.theme]:'Тема не выбрана'}${p.name.trim()?` <span aria-hidden="true">·</span> ${escape(p.name.trim())}`:''}</p><p class="room-meta">${p.photos.length} фото · ${p.tracks.length} мелодий${r.status==='active'?` · Этап ${current+1} из 4`:''}</p>`:'<p class="room-details">Можно готовить следующий праздник</p>'}${r.status==='awaiting'?'<p class="room-reminder">Проверьте комнату перед следующим праздником</p>':''}${button(r.status==='awaiting'?'ask-close':'open-room',actions[r.status],{roomId:r.id,kind:r.status==='free'||r.status==='awaiting'?'primary':''})}</article>`;
  }).join('')}</div>`;
}
function setupHeader(){return `${button('home','Все комнаты',{kind:'back-link',glyph:'back'})}<header class="page-heading"><div class="eyebrow">${escape(room().name)}</div><p class="subtitle">Шаг ${session().section+1} из 4</p></header>`;}
function navigation(i){return `<div class="actions">${button('section',i===2?'Проверить подготовку':'Далее',{kind:'primary',glyph:'arrow',value:i+1,disabled:!session().theme})}${i>0?button('section','Назад',{kind:'text-button',glyph:'back',value:i-1}):''}</div>`;}
function summaryContent(r,editable=false){
  const p=r.session;
  const edit=(index,label)=>editable?button('section','Изменить',{value:index,kind:'compact ghost'}):'';
  return `<div class="summary-card"><div class="summary-row"><div><small>Комната</small><strong>${r.name}</strong></div></div>${[['Игровая тема',p.theme?THEMES[p.theme]:'Не выбрана'],['Имя именинника',p.name.trim()||'Не указано']].map(([label,value])=>`<div class="summary-row"><div><small>${label}</small><strong>${escape(value)}</strong></div>${edit(0,label)}</div>`).join('')}<details class="media-details"><summary>Фотографии <span>${p.photos.length} из 10</span><span class="chevron" aria-hidden="true">⌄</span></summary>${p.photos.length?`<div class="photo-grid">${p.photos.map(f=>`<div class="photo-card">${photoImage(f)}<span>${escape(f.name)}</span></div>`).join('')}</div>`:'<p>Фотографий нет</p>'}${edit(1,'Фотографии')}</details><details class="media-details"><summary>Музыка <span>${p.tracks.length} из 4</span><span class="chevron" aria-hidden="true">⌄</span></summary>${p.tracks.length?`<ol class="summary-playlist">${p.tracks.map(t=>`<li>${escape(t.name)}</li>`).join('')}</ol>`:'<p>Мелодий нет</p>'}${edit(2,'Музыка')}</details></div>`;
}

function setupScreen(){
  const p=session(),i=p.section;let content='';
  if(i===0)content=`<label class="field-label" for="birthday-name">Имя именинника <span>· необязательно</span></label><div class="name-field"><input id="birthday-name" type="text" maxlength="80" value="${escape(p.name)}" placeholder="Можно оставить пустым" autocomplete="off"></div><div class="section-head"><h2>Выбери игровую тему</h2></div><p class="section-description">Она задаст настроение всему празднику.</p><div class="theme-list" role="radiogroup" aria-label="Игровая тема">${Object.entries(THEMES).map(([key,title])=>`<button type="button" class="theme-card cursor-interaction" role="radio" aria-checked="${p.theme===key}" data-action="theme" data-value="${key}"><div class="theme-thumb">${scene(key)}</div><div class="theme-copy"><strong>${title}</strong><small>${key==='voxels'?'Условная иллюстрация':'Временный фон'}</small></div><span class="selection-dot">${p.theme===key?icon('check',16):''}</span></button>`).join('')}</div>${!p.theme?'<p class="helper">Выбери тему стола, чтобы продолжить.</p>':''}${navigation(i)}`;
  if(i===1)content=`<div class="section-head"><h2>Фотографии</h2><span class="counter">${p.photos.length} из 10</span></div><p class="section-description">Фотографии автоматически сменяются, пока игра ожидает запуска следующего этапа.</p>${p.photos.length?`<div class="selection-tools">${p.selecting?`<strong>Выбрано: ${p.selected.length}</strong>${button('select-all',p.selected.length===p.photos.length?'Снять выделение':'Выбрать все',{kind:'compact'})}${button('cancel-selection','Отмена',{kind:'compact ghost'})}`:button('select-mode','Выбрать',{kind:'compact'})}</div><div class="photo-grid">${p.photos.map(f=>`<${p.selecting?'label':'div'} class="photo-card ${p.selected.includes(f.id)?'is-selected':''}">${photoImage(f)}${p.selecting?`<input type="checkbox" data-photo="${f.id}" aria-label="Выбрать ${escape(f.name)}"${p.selected.includes(f.id)?' checked':''}>`:''}<span>${escape(f.name)}</span></${p.selecting?'label':'div'}>`).join('')}</div>`:`<div class="empty-state"><div class="empty-icon">${icon('photo',30)}</div><h3>Фотографии пока не добавлены</h3><p>Выбери один или несколько снимков.</p></div>`}${p.selecting?`<div class="actions">${button('ask-delete-photos',`Удалить выбранные (${p.selected.length})`,{kind:'primary',disabled:!p.selected.length})}</div>`:`<div class="actions"><label class="button upload-button cursor-interaction ${p.photos.length>=10?'disabled':''}">${icon('plus',20)}Добавить фотографии<input type="file" data-upload="photos" accept="image/*" multiple${p.photos.length>=10?' disabled':''}></label>${p.photos.length>=10?'<p class="helper">Лимит — 10 фотографий. Удали снимки, чтобы добавить новые.</p>':button('demo-photos','Добавить 3 демо-фото',{kind:'demo-action',glyph:'photo'})}</div>`}${navigation(i)}`;
  if(i===2)content=`<div class="section-head"><h2>Музыка</h2><span class="counter">${p.tracks.length} из 4</span></div><p class="section-description">Мелодии звучат по очереди во время слайд-шоу. После последней снова начинается первая.</p>${p.tracks.length?`<ol class="track-list">${p.tracks.map((t,index)=>`<li class="file-card"><span class="track-number">${index+1}</span><div class="file-copy"><strong>${escape(t.name)}</strong><small>${icon('check',14)}Добавлена в очередь</small></div><button type="button" class="icon-button cursor-interaction" data-action="delete-track" data-value="${t.id}" aria-label="Удалить мелодию ${index+1}: ${escape(t.name)}">${icon('close',18)}</button></li>`).join('')}</ol>`:`<div class="empty-state"><div class="empty-icon">${icon('music',30)}</div><h3>0 мелодий</h3><p>Добавь до четырёх разных композиций.</p></div>`}<div class="actions"><label class="button upload-button cursor-interaction ${p.tracks.length>=4?'disabled':''}">${icon('plus',20)}Добавить музыку<input type="file" data-upload="tracks" accept="audio/*,.mp3,.wav,.m4a,.ogg,.aac,.flac" multiple${p.tracks.length>=4?' disabled':''}></label>${p.tracks.length>=4?'<p class="helper">Лимит — 4 мелодии. Для добавления удали одну из текущих.</p>':button('demo-tracks','Выбрать демо-мелодии',{kind:'demo-action',glyph:'music'})}</div><p class="helper">Очередь показана в полученном порядке выбора файлов.</p>${navigation(i)}`;
  if(i===3)content=`<p class="section-description">Проверь настройки ${escape(room().name)}.</p>${summaryContent(room(),true)}<div class="actions">${button('prepare','Подготовить праздник',{kind:'primary',glyph:'check',disabled:!p.theme})}${!p.theme?'<p class="helper">Выбери игровую тему на шаге «Праздник».</p>':''}${button('section','Назад',{kind:'text-button',glyph:'back',value:2})}</div><p class="helper">Настройки закрепятся. Первый ролик аниматор запустит вручную.</p>`;
  return `${setupHeader()}<nav class="tabs" aria-label="Шаги подготовки">${['Праздник','Фото','Музыка','Готово'].map((title,index)=>`<button class="cursor-interaction" data-action="section" data-value="${index}"${index>0&&!p.theme?' disabled':''} aria-current="${index===i?'step':'false'}">${title}</button>`).join('')}</nav><section>${content}</section>`;
}
function detailScreen(){
  const r=room(),p=r.session;
  return `${button('home','Все комнаты',{kind:'back-link',glyph:'back'})}<header class="page-heading"><div class="eyebrow">Администратор · ${r.name}</div><h1>${r.status==='ready'?'Настройки праздника':'Статус праздника'}</h1><div class="detail-status">${roomBadge(r)}</div></header>${summaryContent(r)}<div class="stage-status-list">${STAGES.map((st,i)=>`<div><span>${i+1}. ${st.title}</span>${status(p.states[i])}</div>`).join('')}</div><div class="actions">${button('ask-close','Завершить сессию',{kind:'primary'})}</div>`;
}
const intros=[['Праздник в твоих руках','Ты управляешь праздником с телефона. Администратор уже настроил игровую тему и оборудование.','phone'],['Четыре простых этапа','Читай инструкцию, запускай нужный этап и следуй подсказкам на экране.','list'],['У тебя есть запасной план','Видео можно начать заново, а через меню «Этапы» — вернуться к нужному моменту.','repeat']];
function introScreen(){
  const p=session(),[title,text,glyph]=intros[p.intro];
  return `<div class="eyebrow">Знакомство с админкой · ${room().name}</div><div class="intro-top"><span>${p.intro+1} / 3</span></div><div class="intro-progress" aria-hidden="true">${intros.map((_,i)=>`<span class="${i<=p.intro?'filled':''}"></span>`).join('')}</div><div class="intro-illustration">${icon(glyph,92)}</div><section class="intro-content"><h1>${title}</h1><p>${text}</p></section><div class="actions">${button(p.intro===2?'intro-finish':'intro-next',p.intro===2?'Приступить к празднику':'Далее',{kind:'primary',glyph:'arrow'})}${p.intro>0?button('intro-back','Назад',{kind:'text-button',glyph:'back'}):''}</div>`;
}
function partyScreen(){
  const r=room(),p=r.session,i=p.stage,st=p.states[i],stage=STAGES[i],active=activeStage(p),blocked=active!==-1&&active!==i,finished=r.status==='awaiting';
  let text=stage.instruction,glyph='info',actions='';
  if(finished){text='<strong>Поздравление завершено</strong>Администратор завершит сессию после проверки комнаты.';glyph='check';}
  else if(st==='ready')actions=button('start',stage.action,{kind:'primary',glyph:'play',disabled:blocked});
  else if(st==='playing'){
    text=i===2?'<strong>Игра идёт</strong>Мини-игры сменяются автоматически.':'<strong>Ролик воспроизводится</strong>Дождись завершения. При необходимости его можно начать заново.';glyph='clock';
    if(i!==2)actions=button('restart','Начать заново',{glyph:'repeat'});
    actions+=button('finish','Сымитировать завершение',{kind:'demo-action',glyph:'check'})+'<p class="demo-caption">Демонстрационное действие</p>';
  }else if(st==='stopped'){
    text='<strong>Ролик остановлен</strong>Когда будете готовы, запусти его с начала.';glyph='stop';actions=button('start','Запустить заново',{kind:'primary',glyph:'repeat',disabled:blocked});
  }else if(st==='done'){
    text='<strong>Этап завершён</strong>Можно переходить к следующей части праздника.';glyph='check';
    if(i<3)actions=button('next','Следующий этап',{kind:'primary',glyph:'arrow'});
    if(i!==2)actions+=button('start','Повторить ролик',{glyph:'repeat',disabled:blocked});
  }
  return `<header class="party-heading"><div><h1>Праздник ДР</h1><p class="subtitle">${subtitle()}</p></div>${button('menu','Этапы',{kind:'compact',glyph:'list'})}</header><div class="stage-meta"><span class="stage-count">ЭТАП ${i+1} ИЗ 4</span>${status(st)}</div><nav class="stage-progress" aria-label="Выбор этапа">${STAGES.map((t,j)=>`<button class="cursor-interaction ${p.states[j]==='done'?'completed':''}" data-action="navigate" data-value="${j}" aria-label="Этап ${j+1}: ${t.title}"${j===i?' aria-current="step"':''}><span></span></button>`).join('')}</nav><div class="story-card">${scene(p.theme,i)}<span class="art-label">${p.theme==='voxels'?'КОНЦЕПТ · SVG':'ВРЕМЕННЫЙ ФОН'}</span><h2>${stage.title}</h2></div><div class="info-block ${st==='done'||finished?'success':''}" aria-live="polite">${icon(glyph,21)}<div>${text}</div></div>${blocked&&!finished?`<div class="active-notice">Сейчас идёт этап ${active+1}. Вернись к нему, чтобы продолжить управление.${button('navigate','Вернуться к активному этапу',{value:active,glyph:'back'})}</div>`:''}<div class="actions party-actions">${actions}</div>`;
}
function unavailableScreen(){return `<header class="page-heading"><div class="eyebrow">Аниматор · ${room().name}</div><h1>Праздник ещё<br>не подготовлен</h1></header><div class="info-block">${icon('clock',22)}<p>Администратор подготовит комнату, и здесь появится программа праздника.</p></div>`;}
function outputScreen(){
  const r=room(),p=r.session;
  if(!p)return `<header class="page-heading"><div class="eyebrow">${r.name}</div><h1>Комната свободна</h1></header><p class="section-description">Можно подготовить следующий праздник.</p>${button('view-admin','К подготовке',{kind:'primary'})}`;
  return `<header class="page-heading"><div class="eyebrow">${r.name}</div><h1>Сводка праздника</h1></header>${summaryContent(r)}${playable(r)?button('ask-end-session','Завершить сессию',{kind:'primary'}):'<p class="helper">Праздник ещё не подготовлен.</p>'}`;
}
function render(){
  host.dataset.theme=s.appearance;
  host.querySelector('[data-theme-toggle]').innerHTML=icon(s.appearance==='dark'?'sun':'moon',21);
  host.querySelector('[data-theme-toggle]').setAttribute('aria-label',s.appearance==='dark'?'Включить светлую тему':'Включить тёмную тему');
  host.querySelectorAll('[data-view]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.view===s.view));b.disabled=s.view==='admin'&&room().status==='draft'&&!session().theme&&b.dataset.view!=='admin';});
  host.querySelector('[data-room-picker]').innerHTML=s.view!=='output'?'':`<label class="room-picker">Комната<select data-room-select aria-label="Комната">${s.rooms.map(r=>`<option value="${r.id}"${r.id===s.roomId?' selected':''}>${r.name}</option>`).join('')}</select></label>`;
  main.innerHTML=s.view==='admin'?(s.screen==='rooms'?listScreen():s.screen==='setup'?setupScreen():detailScreen()):s.view==='output'?outputScreen():!playable(room())?unavailableScreen():s.screen==='intro'?introScreen():partyScreen();
  if(s.view==='animator'&&playable(room())&&s.screen==='party')main.insertAdjacentHTML('beforeend',`<div class="qa-panel">${button('qa-toggle',qaOpen?'Скрыть QA':'QA · переключить этап',{kind:'demo-action'})}${qaOpen?`<p>Только для тестирования: останавливает текущий контент и открывает выбранный этап готовым к запуску.</p><div class="qa-buttons">${STAGES.map((t,i)=>button('qa-stage',String(i+1),{value:i,kind:'compact'})).join('')}</div>`:''}</div>`);
  const noticeEl=host.querySelector('[data-notice]');noticeEl.textContent=notice;noticeEl.hidden=!notice;
}
function openDialog(kind,payload={}){
  lastFocus=document.activeElement;modalKind=kind;
  const r=s.rooms.find(r=>r.id===(payload.roomId??s.roomId));modalScope=context(s,r);
  const p=r.session;let body='',title='';
  if(kind==='photos'){title=`Удалить ${p.selected.length} ${p.selected.length===1?'фотографию':'фотографии'}?`;body=`<p>Будут удалены только выбранные снимки в ${r.name}.</p><div class="actions">${button('confirm-photos','Удалить',{kind:'primary'})}${button('cancel-dialog','Отмена',{kind:'ghost'})}</div>`;}
  if(kind==='close'){title=`Завершить праздник в ${r.name}?`;body=`<p>Имя, фотографии, музыка, тема и прогресс этого праздника будут сброшены. Показ и музыка остановятся.</p><div class="actions">${button('confirm-close','Завершить праздник',{kind:'primary'})}${button('cancel-dialog','Отмена',{kind:'ghost'})}</div>`;}
  if(kind==='tracks'){title='Демо-мелодии';body=`<p>Нажимай в нужном порядке. Каждая мелодия сразу попадает в очередь.</p><div class="demo-track-picker">${DEMO_TRACKS.map((t,i)=>button('add-demo-track',`${i+1}. ${escape(t.name)}`,{value:i,disabled:p.tracks.some(x=>x.key===t.key)||p.tracks.length>=4})).join('')}</div><p class="picker-count">${p.tracks.length} из 4</p>${button('cancel-dialog','Готово',{kind:'primary'})}`;}
  if(kind==='stages'){title='Этапы праздника';body=`<div class="stage-menu-list">${STAGES.map((st,i)=>`<button class="stage-menu-item cursor-interaction" data-action="navigate" data-value="${i}"${p.stage===i?' aria-current="step"':''}><span class="stage-number">${i+1}</span><span><strong>${st.title}</strong>${status(p.states[i],true)}</span></button>`).join('')}</div>${button('help','Как пользоваться',{glyph:'info',kind:'ghost'})}`;}
  dialog.innerHTML=`<div class="dialog-heading"><h2 id="hello-dialog-title">${title}</h2><button class="icon-button cursor-interaction" data-action="cancel-dialog" aria-label="Закрыть диалог">${icon('close')}</button></div>${body}`;
  if(!dialog.open)dialog.showModal();
}
function closeDialog(){dialog.close();modalKind='';modalScope=null;}
function releasePhotos(photos){for(const f of photos)if(f.src?.startsWith('blob:'))URL.revokeObjectURL(f.src);}
host.addEventListener('click',e=>{
  if(e.detail>1)return;
  const appearance=e.target.closest('[data-theme-toggle]');if(appearance){s.appearance=s.appearance==='dark'?'light':'dark';render();remember();return;}
  const view=e.target.closest('[data-view]');if(view){send(s,'view',{value:view.dataset.view});notice='';render();remember();return;}
  const b=e.target.closest('[data-action]');if(!b||b.disabled)return;
  const action=b.dataset.action, numeric=['section','navigate','delete-track','add-demo-track'];
  let payload={...context(s),value:numeric.includes(action)?Number(b.dataset.value):b.dataset.value};
  if(b.dataset.room){const r=s.rooms.find(r=>r.id===Number(b.dataset.room));payload={...context(s,r),value:payload.value};}
  if(action==='view-admin'){send(s,'view',{value:'admin'});render();return;}
  if(action==='qa-toggle'){qaOpen=!qaOpen;render();return;}
  if(action==='qa-stage'){send(s,'qa-stage',{...payload,value:Number(b.dataset.value)});render();return;}
  if(action==='ask-end-session'){openDialog('close');modalKind='end-session';return;}
  if(action==='cancel-dialog'){closeDialog();return;}
  if(action==='ask-delete-photos'){openDialog('photos');return;}
  if(action==='ask-close'){openDialog('close',payload);return;}
  if(action==='demo-tracks'){openDialog('tracks');return;}
  if(action==='menu'){openDialog('stages');return;}
  if(action==='add-demo-track'){
    if(send(s,'add-tracks',{...modalScope,items:[{...DEMO_TRACKS[payload.value],source:'demo'}]})){render();openDialog('tracks',modalScope);}return;
  }
  if(action==='confirm-photos'){
    const r=s.rooms.find(r=>r.id===modalScope.roomId),removed=r.session?.photos.filter(f=>r.session.selected.includes(f.id))??[];
    const ok=send(s,'delete-photos',modalScope);if(ok)releasePhotos(removed);closeDialog();render();return;
  }
  if(action==='confirm-close'){
    const r=s.rooms.find(r=>r.id===modalScope.roomId),photos=r.session?.photos??[];
    const ok=send(s,modalKind==='end-session'?'end-session':'close-session',modalScope);if(ok)releasePhotos(photos);closeDialog();render();return;
  }
  if(action==='demo-photos'){
    const p=session();send(s,'add-photos',{...payload,items:Array.from({length:3},(_,i)=>({name:`Демо-фото ${p.mediaSequence+i+1}`,demo:p.mediaSequence+i}))});notice='';render();return;
  }
  if(action==='clear-name'){send(s,'name',{...payload,value:''});const input=host.querySelector('#birthday-name');if(input){input.value='';input.focus();}return;}
  if(action==='track-ended'){
    const o=session()?.output;if(o)trackEnded(s,{...payload,generation:o.generation,trackCycle:o.trackCycle});render();return;
  }
  if(send(s,action,payload)){
    if(dialog.open)closeDialog();notice='';render();remember();
    const replacement=[...main.querySelectorAll('[data-action]')].find(x=>x.dataset.action===action&&x.dataset.value===b.dataset.value);
    if(['theme','select-all','delete-track'].includes(action))replacement?.focus({preventScroll:true});
  }
});
host.addEventListener('input',e=>{if(e.target.id==='birthday-name')send(s,'name',{...context(s),value:e.target.value});});
host.addEventListener('change',e=>{
  const input=e.target;
  if(input.matches('[data-room-select]')){send(s,'room',{roomId:Number(input.value)});notice='';render();return;}
  if(input.matches('[data-photo]')){send(s,'select-photo',{...context(s),value:Number(input.dataset.photo)});render();host.querySelector(`[data-photo="${input.dataset.photo}"]`)?.focus({preventScroll:true});return;}
  if(input.matches('[data-upload]')){
    const scope=context(s),p=session(),files=[...input.files];if(!files.length)return;
    if(input.dataset.upload==='photos'){
      const available=10-p.photos.length,valid=files.filter(f=>f.type.startsWith('image/'));
      const items=valid.slice(0,available).map(f=>({name:f.name,src:URL.createObjectURL(f)}));
      if(!send(s,'add-photos',{...scope,items}))releasePhotos(items);
      notice=valid.length<files.length?'Часть файлов не распознана как изображения.':valid.length>available?`Добавлено ${items.length}. Лимит — 10 фотографий.`:'';
    }else{
      const valid=files.filter(f=>f.type.startsWith('audio/')||/\.(mp3|wav|m4a|ogg|aac|flac)$/i.test(f.name));
      const before=p.tracks.length;
      // FileList order is captured synchronously before any processing; never completion order.
      send(s,'add-tracks',{...scope,items:valid.map(f=>({key:`file:${f.name}:${f.size}:${f.lastModified}`,name:f.name,source:'file',duration:12}))});
      notice=p.tracks.length-before<files.length?'Добавлены доступные разные мелодии. Лимит — 4; повторные и неаудиофайлы пропущены.':'';
    }
    render();
  }
});
host.addEventListener('error',e=>{if(e.target.tagName==='IMG'){e.target.hidden=true;const label=document.createElement('span');label.className='image-error';label.textContent='Предпросмотр недоступен';e.target.after(label);}},true);
dialog.addEventListener('cancel',()=>{modalKind='';modalScope=null;});
dialog.addEventListener('close',()=>{if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});});
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeDialog();}});
function restoreAppearance(saved){const appearance=saved?.privateContent?.appearance;if(['light','dark'].includes(appearance))s.appearance=appearance;}
restoreAppearance(window.openai?.widgetState);
window.addEventListener('openai:set_globals',event=>{if(event.detail?.globals?.widgetState){restoreAppearance(event.detail.globals.widgetState);render();}});
const timer=setInterval(()=>{
  if(!host.isConnected){clearInterval(timer);return;}
  advance(s,1);

},1000);
render();
