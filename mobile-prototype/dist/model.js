export const THEMES = { voxels: 'Воксели', space2: 'Спейс 2', dino: 'Дино' };
export const STAGES = [
  { title: 'Знакомство с Лисом и злодеем', instruction: 'Рассади детей за столом. Когда все будут готовы, запусти знакомство с Лисом и главным злодеем.', action: 'Начать знакомство' },
  { title: 'Возвращение в комнату', instruction: 'Приключения в парке подошли к концу? Вернись с детьми в комнату, рассади всех за столом и запусти приветствие Лиса.', action: 'Запустить приветствие' },
  { title: 'Приключение на столе', instruction: 'Собери детей вокруг интерактивного стола и начни игру. Мини-игры сменятся автоматически.', action: 'Начать игру' },
  { title: 'Поздравление именинника', instruction: 'Собери детей за столом. Когда все будут готовы, запусти финальное поздравление Лиса.', action: 'Запустить поздравление' },
];
export const STATUS = { ready: 'Готов к запуску', playing: 'В процессе', stopped: 'Остановлено', done: 'Завершено' };
export const MENU_STATUS = { ready: 'Не запускался', playing: 'В процессе', stopped: 'Остановлен', done: 'Завершен' };
export const ROOM_STATUS = { free:'Свободна', draft:'Подготовка', ready:'Готова к празднику', active:'Идет праздник', awaiting:'Ожидает завершения' };
export const DEMO_TRACKS = [
  {key:'demo-sun',name:'Солнечный день.mp3',duration:12},
  {key:'demo-party',name:'Праздничное настроение.mp3',duration:14},
  {key:'demo-friends',name:'Вместе с друзьями.mp3',duration:10},
  {key:'demo-dance',name:'Танцуем!.mp3',duration:16},
  {key:'demo-stars',name:'Звёздный вечер.mp3',duration:11},
];
export const readyStates = () => ['ready','ready','ready','ready'];
export const currentRoom = s => s.rooms.find(r=>r.id===s.roomId);
export const activeStage = session => session ? session.states.indexOf('playing') : -1;
export const playable = room => !!room?.session && ['ready','active','awaiting'].includes(room.status);
export const context = (s,room=currentRoom(s)) => ({roomId:room.id,sessionId:room.session?.id});
const offOutput = () => ({mode:'off',stage:null,slideIndex:null,slideElapsed:0,trackIndex:null,trackElapsed:0,trackCycle:0,generation:0});
function newSession(s) {
  return {id:++s.sessionSequence,theme:null,name:'',photos:[],tracks:[],mediaSequence:0,section:0,
    selecting:false,selected:[],states:readyStates(),stage:0,intro:0,introSeen:false,introReturn:0,
    starts:[0,0,0,0],lastCommandAt:-Infinity,output:offOutput()};
}
function enterIdle(session) {
  const generation=session.output.generation+1;
  session.output={mode:'idle/slideshow',stage:null,slideIndex:session.photos.length?0:null,slideElapsed:0,
    trackIndex:session.tracks.length?0:null,trackElapsed:0,trackCycle:0,generation};
}
export function createState({demo=true,roomCount=4}={}) {
  const s={version:7,view:'admin',screen:'rooms',roomId:1,appearance:'light',sessionSequence:0,
    rooms:Array.from({length:roomCount},(_,i)=>({id:i+1,name:`Party Room ${i+1}`,status:'free',session:null}))};
  if(demo) for(const [index,theme,name,status,tracks] of [[1,'dino','','draft',1],[2,'voxels','Аня','ready',2],[3,'space2','','active',4]]){
    const r=s.rooms[index];if(!r)continue;
    r.session=newSession(s);r.status=status;
    const p=r.session;p.theme=theme;p.name=name;
    p.photos=Array.from({length:index===1?2:3},(_,n)=>({id:++p.mediaSequence,name:`Демо-фото ${n+1}`,demo:n+index*3}));
    p.tracks=DEMO_TRACKS.slice(0,tracks).map(t=>({...t,id:++p.mediaSequence,source:'demo'}));
    if(status==='ready')enterIdle(p);
    if(status==='active'){
      p.states=['done','playing','ready','ready'];p.stage=1;p.starts=[1,1,0,0];p.introSeen=true;
      p.output={...offOutput(),mode:'video',stage:1,generation:1};
    }
  }
  return s;
}
export function send(s,action,payload={},now=Date.now()) {
  const r=s.rooms.find(x=>x.id===(payload.roomId??s.roomId));
  if(!r)return false;
  const p=r.session,admin=s.view==='admin',valid=!!p&&payload.sessionId===p.id;
  const editable=admin&&valid&&r.status==='draft';
  const animator=s.view==='animator'&&valid&&s.roomId===r.id;
  switch(action){
    case 'view':
      if(!['admin','animator','output'].includes(payload.value))return false;
      if(admin&&r.status==='draft'&&!p.theme&&payload.value!=='admin')return false;
      s.view=payload.value;
      if(s.view==='admin')s.screen='rooms';
      if(s.view==='animator')s.screen=playable(r)?(p.introSeen?'party':'intro'):'unavailable';
      return true;
    case 'room':
      s.roomId=r.id;
      if(s.view==='animator')s.screen=playable(r)?(p.introSeen?'party':'intro'):'unavailable';
      return true;
    case 'home': if(!admin)return false;s.screen='rooms';return true;
    case 'open-room':
      if(!admin)return false;s.roomId=r.id;
      if(r.status==='free'){r.session=newSession(s);r.status='draft';}
      s.screen=r.status==='draft'?'setup':'details';return true;
    case 'section': if(!editable||!Number.isInteger(payload.value)||payload.value<0||payload.value>3||(!p.theme&&payload.value!==0))return false;p.section=payload.value;return true;
    case 'theme': if(!editable||!Object.hasOwn(THEMES,payload.value))return false;p.theme=payload.value;return true;
    case 'name': if(!editable||typeof payload.value!=='string')return false;p.name=payload.value.slice(0,80);return true;
    case 'add-photos': {
      if(!editable||!Array.isArray(payload.items))return false;
      const items=payload.items.slice(0,10-p.photos.length);
      for(const item of items)p.photos.push({...item,id:++p.mediaSequence});
      return items.length>0;
    }
    case 'select-mode': if(!editable||!p.photos.length)return false;p.selecting=true;p.selected=[];return true;
    case 'select-photo':
      if(!editable||!p.selecting||!p.photos.some(f=>f.id===payload.value))return false;
      p.selected=p.selected.includes(payload.value)?p.selected.filter(id=>id!==payload.value):[...p.selected,payload.value];return true;
    case 'select-all':
      if(!editable||!p.selecting)return false;p.selected=p.selected.length===p.photos.length?[]:p.photos.map(f=>f.id);return true;
    case 'cancel-selection': if(!editable)return false;p.selecting=false;p.selected=[];return true;
    case 'delete-photos':
      if(!editable||!p.selecting||!p.selected.length)return false;
      p.photos=p.photos.filter(f=>!p.selected.includes(f.id));p.selecting=false;p.selected=[];return true;
    case 'add-tracks': {
      if(!editable||!Array.isArray(payload.items))return false;
      let added=0;
      for(const item of payload.items){
        if(p.tracks.length===4)break;
        if(!item.key||!item.name?.trim()||p.tracks.some(t=>t.key===item.key))continue;
        p.tracks.push({...item,id:++p.mediaSequence,duration:Number.isFinite(item.duration)&&item.duration>0?item.duration:12});added++;
      }
      return added>0;
    }
    case 'delete-track': if(!editable||!p.tracks.some(t=>t.id===payload.value))return false;p.tracks=p.tracks.filter(t=>t.id!==payload.value);return true;
    case 'prepare':
      if(!editable||!p.theme)return false;
      p.name=p.name.trim();p.selecting=false;p.selected=[];r.status='ready';enterIdle(p);s.screen='rooms';return true;
    case 'help': if(!animator||!playable(r))return false;p.introReturn=p.stage;p.intro=0;s.screen='intro';return true;
    case 'intro-next': if(!animator||s.screen!=='intro'||p.intro>=2)return false;p.intro++;return true;
    case 'intro-back': if(!animator||s.screen!=='intro'||p.intro<=0)return false;p.intro--;return true;
    case 'intro-finish':
      if(!animator||!playable(r)||s.screen!=='intro'||p.intro!==2)return false;
      p.stage=p.introSeen?p.introReturn:0;p.introSeen=true;s.screen='party';return true;
    case 'navigate':
      if(!animator||!playable(r)||!Number.isInteger(payload.value)||payload.value<0||payload.value>3)return false;
      p.stage=payload.value;return true;
    case 'next':
      if(!animator||!playable(r)||p.states[p.stage]!=='done'||p.stage===3)return false;
      p.stage++;return true;
    case 'start': {
      if(!animator||!['ready','active'].includes(r.status)||activeStage(p)!==-1)return false;
      const i=p.stage;if(i===2&&p.states[i]!=='ready')return false;
      if(now-p.lastCommandAt<400)return false;
      p.states[i]='playing';p.starts[i]++;p.lastCommandAt=now;r.status='active';
      p.output={...offOutput(),mode:i===2?'game':'video',stage:i,generation:p.output.generation+1};return true;
    }
    case 'restart':
      if(!animator||r.status!=='active'||p.stage===2||p.states[p.stage]!=='playing'||now-p.lastCommandAt<400)return false;
      p.starts[p.stage]++;p.lastCommandAt=now;p.output.generation++;return true;
    case 'finish':
      if(!animator||r.status!=='active'||p.states[p.stage]!=='playing')return false;
      return stageEnded(s,{...payload,stage:p.stage,generation:p.output.generation});
    case 'qa-stage':
      if(!animator||!playable(r)||!Number.isInteger(payload.value)||payload.value<0||payload.value>3)return false;
      p.states=p.states.map(st=>st==='playing'?'stopped':st);p.stage=payload.value;p.states[p.stage]='ready';p.lastCommandAt=-Infinity;
      r.status='active';enterIdle(p);return true;
    case 'end-session':
      if(s.view!=='output'||!valid||!playable(r))return false;
      r.session=null;r.status='free';return true;
    case 'close-session':
      if(!admin||!valid||!playable(r))return false;
      r.session=null;r.status='free';s.screen='rooms';return true;
    default:return false;
  }
}
export function stageEnded(s,{roomId,sessionId,stage,generation}){
  const r=s.rooms.find(r=>r.id===roomId),p=r?.session;
  if(!p||p.id!==sessionId||r.status!=='active'||p.output.stage!==stage||p.output.generation!==generation||p.states[stage]!=='playing')return false;
  p.states[stage]='done';enterIdle(p);if(stage===3)r.status='awaiting';return true;
}
export function trackEnded(s,{roomId,sessionId,generation,trackCycle}){
  const r=s.rooms.find(r=>r.id===roomId),p=r?.session;
  if(!p||p.id!==sessionId||p.output.mode!=='idle/slideshow'||p.output.generation!==generation||p.output.trackCycle!==trackCycle||!p.tracks.length)return false;
  p.output.trackIndex=(p.output.trackIndex+1)%p.tracks.length;p.output.trackElapsed=0;p.output.trackCycle++;return true;
}
// Accelerated demo clock, not a production media duration or user setting.
// A single timer advances all rooms; navigation never starts/stops it.
export function advance(s,seconds=1){
  if(!Number.isFinite(seconds)||seconds<=0)return;
  for(const r of s.rooms){
    const p=r.session,o=p?.output;if(!o||o.mode!=='idle/slideshow')continue;
    if(p.photos.length){const total=o.slideElapsed+seconds;o.slideIndex=(o.slideIndex+Math.floor(total/5))%p.photos.length;o.slideElapsed=total%5;}
    if(p.tracks.length){
      o.trackElapsed+=seconds;
      while(o.trackElapsed>=p.tracks[o.trackIndex].duration){o.trackElapsed-=p.tracks[o.trackIndex].duration;o.trackIndex=(o.trackIndex+1)%p.tracks.length;o.trackCycle++;}
    }
  }
}
