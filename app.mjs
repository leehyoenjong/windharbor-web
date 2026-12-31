const ports=['해솔섬','등대곶','귤빛항'];
const goods=['차','유리','귤'];
const $=s=>document.querySelector(s);
export function codeSeed(code){const m=String(code).toUpperCase().match(/(?:\bWH-([0-9A-Z]{6})\b|^\s*([0-9A-Z]{6})\s*$)/); if(!m) throw Error('6자리 항로 코드를 확인해 주세요.'); return parseInt(m[1]||m[2],36)}
export function makeCode(seed){return 'WH-'+(seed>>>0).toString(36).toUpperCase().padStart(6,'0').slice(-6)}
function rand(s){s.x=(Math.imul(s.x,1664525)+1013904223)>>>0;return s.x}
export function createGame(code){const seed=codeSeed(code),r={x:seed};const orders=ports.map(()=>rand(r)%3);const cargo=ports.map((_,i)=>({type:rand(r)%3,weight:1+rand(r)%3,port:i}));return {code:makeCode(seed),seed,rng:r.x,turn:1,score:0,rival:0,fuel:3,hold:[],orders,cargo,wind:rand(r)%3,done:false,completed:0,log:'주문에 딱 맞는 짐은 바로 배달돼요.'}}
export function preview(g,i,action){const c=g.cargo[i];if(!c||g.done)return {ok:false,reason:'선택할 화물이 없습니다.'};if(action==='accept'){if(g.hold.reduce((n,x)=>n+x.weight,0)+c.weight>6)return {ok:false,reason:'짐칸이 가득 찼어요. 하역하거나 넘겨 주세요.'};return {ok:true,reason:`${goods[c.type]} ${c.weight}칸 적재 · ${c.type===g.orders[i]?'주문 일치 +6점':'화물 +2점'}${i===g.wind?' · 순풍 +1점':''}`}}if(action==='pass')return g.fuel>0?{ok:true,reason:`연료 −1 · ${ports[(i+1)%3]}으로 이동, 라이벌에게 기회`}:{ok:false,reason:'연료가 부족해요. 하역하거나 쉬어 가세요.'};return {ok:false,reason:'알 수 없는 선택입니다.'}}
export function step(g,i,action){g=structuredClone(g);if(g.done)return g;if(action==='unload'){if(!g.hold.length)return g;g.score+=g.hold.length;g.hold=[];g.log='하역하여 짐칸을 비우고 화물당 1점을 얻었어요.'}else if(action==='rest'){g.fuel=Math.min(3,g.fuel+1);g.log='쉬어 가며 연료 1을 보충했어요.'}else{const p=preview(g,i,action);if(!p.ok)return g;const c=g.cargo[i];if(action==='accept'){g.hold.push(c);const match=c.type===g.orders[i];g.score+=(match?6:2)+(i===g.wind?1:0);if(match){g.completed++;g.hold=g.hold.filter(x=>x!==c);g.orders[i]=(g.orders[i]+1)%3}g.log=`${ports[i]} 짐 싣기 · ${match?'주문을 완성해 +6점, 즉시 하역':'적재하고 +2점'}${i===g.wind?' · 순풍 +1점':''}.`}else{g.fuel--;c.port=(i+1)%3;g.rival+=c.type===g.orders[c.port]?4:2;g.log=`${ports[c.port]}으로 넘김 · 라이벌이 ${c.type===g.orders[c.port]?'주문에 맞아':'가까운 화물이라'} 가져가 +${c.type===g.orders[c.port]?4:2}점.`}const r={x:g.rng};g.cargo[i]={type:rand(r)%3,weight:1+rand(r)%3,port:i};g.rng=r.x}
// The rival acts every turn, visibly pursuing the announced port.
const target=(g.seed+g.turn)%3;g.rival+=g.cargo[target].type===g.orders[target]?2:1;g.log+=` 라이벌은 ${ports[target]} 주문을 노려 점수를 얻었어요.`;g.wind=(g.wind+1+(g.seed+g.turn)%2)%3;g.turn++;if(g.turn>(g.practice?3:10)){g.done=true;g.score+=g.fuel;g.log+=' 남은 연료를 점수로 정산했어요.'}return g}
export function compare(score,target){return score>target?'승':score<target?'패':'무'}
export function parseChallenge(text){const code=makeCode(codeSeed(text));const m=String(text).match(/(?:목표|점수)\s*[:：]?\s*(\d+)/);return {code,target:m?Number(m[1]):null}}
export const lessonCode='WH-0007PV';
export function practiceGame(){return {...createGame(lessonCode),practice:true}}
const course=[
 {lane:1,action:'accept',ask:'가운데 귤을 눌러요',why:'주문이 귤이고 짐도 귤이에요.',verb:'귤 배달',result:'주문과 같으면 6점! 짐칸은 그대로예요.'},
 {lane:2,action:'accept',ask:'오른쪽 유리를 눌러요',why:'맞는 주문이 없어요. 다른 짐도 실을 수 있어요.',verb:'유리 보관',result:'주문과 다르면 2점. 유리는 1칸을 써요.'},
 {lane:1,action:'pass',ask:'가운데 귤을 눌러요',why:'이번엔 싣지 않고 넘겨 볼게요.',verb:'넘기기',result:'연료 1개를 쓰면 상대가 추가로 2점을 얻어요.'}
]
if(typeof document!=='undefined'){
let lesson=0
function beginLesson(){start(lessonCode,null,true)}
function lobby(){
 const must=!stats.practice3
 $('#friend').hidden=must
 $('#begin').textContent=must?'연습 시작 · 3턴':'본게임 시작 · 10턴'
 $('#start h2').textContent=must?'먼저 짧은 한 판을 해 봐요':'주문에 맞는 짐을 찾아요'
 $('#start p').textContent=must?'3번의 선택으로 라이벌보다 점수를 더 모으세요.':'10번의 기회! 라이벌보다 많이 득점하면 승리'
 screen('start')
}
function graduate(){
 lesson=0
 stats.practice3=true
 save()
 screen('graduation')
 $('#outcome').textContent='연습 승리!  나 '+game.score+' : '+game.rival+' 라이벌'
 $('#outcome').focus({preventScroll:true})
}
let game,selected=0,target=null,storage=true;
const stats={};
try{Object.assign(stats,JSON.parse(localStorage.getItem('wh-stats')||'{}'))}catch{storage=false}
function save(){
 try{localStorage.setItem('wh-stats',JSON.stringify(stats))}catch{storage=false}
 $('#storage').textContent=storage?'':'저장할 수 없어 이번 기록은 기기에 남지 않아요.'
}
function screen(name){
 for(const id of ['start','game','result','graduation'])$('#'+id).hidden=id!==name;
 $('.app').classList.toggle('lobby',name==='start');
 $('.app').classList.toggle('teaching',!!lesson)
 $('#coach').hidden=!lesson
 $('.app').classList.toggle('playing',name==='game');
 $('header a').hidden=!!lesson||name==='graduation'
 $('#help-open').hidden=!!lesson||name==='graduation'
 $('#boat').style.left='';
 document.body.scrollTop=0;window.scrollTo(0,0)
}
function start(code,t=null,teach=false){
 lesson=teach?1:0;
 game=teach?practiceGame():createGame(code);target=t;selected=0;
 $('#error').textContent='';$('#share-status').textContent='';
 screen('game');render()
}
function render(){
 const g=game;
 $('#turn').textContent=lesson?'연습 '+g.turn+' / 3턴':g.turn+' / 10턴';
 $('#score').textContent=g.score;$('#rival').textContent=g.rival;
 const free=6-g.hold.reduce((n,c)=>n+c.weight,0)
 const fits=g.cargo.some(c=>c.weight<=free)
 const delivery=g.cargo.some((c,i)=>c.type===g.orders[i]&&c.weight<=free)
 $('#rule').textContent=!fits?'짐을 내려 빈칸을 만들어요':delivery?'주문과 같은 짐은 바로 배달해요':'맞는 짐이 없어요. 보관하면 기본 2점!'
 $('#log').textContent=g.turn===1?'10턴 안에 '+(target===null?'라이벌을 이겨요':target+'점을 넘겨요'):g.log;$('#code').textContent='항로 '+g.code;
 $('#goal').textContent=target===null?'':'친구 '+target+'점';


 $('#learn').hidden=true;
 $('.wind').hidden=!!lesson;

 $('#lanes').innerHTML=g.cargo.map((c,i)=>{
   const match=c.type===g.orders[i];
   const points=(match?6:2)+(g.wind===i?1:0)
   const reward=c.weight>free?'칸 부족':'+'+points+'점'
   return `<button class="lane" data-action data-lane="${i}" aria-label="${ports[i]} ${goods[c.type]} ${c.weight}칸, 주문 ${goods[g.orders[i]]}, ${reward}">
    <small>주문 <strong>${goods[g.orders[i]]}</strong></small>
    <img alt="" src="./cargo${c.type+2}.webp"><span>${goods[c.type]}${match?' ✓':''}</span>
    <b class="${match?'match':''}">${reward}${g.wind===i&&c.weight<=free?' ↑':''}</b></button>`
 }).join('');

 $('#unload').disabled=$('#unload').hidden=!g.hold.length;
 $('#unload').textContent='짐 내리기 +'+g.hold.length+'점';
 $('#rest').disabled=$('#rest').hidden=g.fuel===3
 $('.utility').hidden=!!lesson||(!g.hold.length&&g.fuel===3)
 choose(lesson?course[g.turn-1].lane:selected);
}
function spotlight(){
 if(!lesson)return
 const button=$('[data-guide]'),box=$('.coachBox'),frame=$('.spotFrame')
 const app=$('#coach').getBoundingClientRect(),r=button.getBoundingClientRect()
 const x=r.left-app.left,y=r.top-app.top,center=x+r.width/2
 Object.assign(frame.style,{left:x+'px',top:y+'px',width:r.width+'px',height:r.height+'px'})
 frame.classList.toggle('edge',center>app.width*.72)
 frame.classList.toggle('wide',r.width>app.width*.7)
 const left=(app.width-box.offsetWidth)/2
 box.style.left=left+'px'
 box.style.top=Math.max(6,y-box.offsetHeight-22)+'px'
 box.style.setProperty('--point',center-left+'px')
}
const geometry=new ResizeObserver(spotlight)
for(const region of ['.app','.wharf','#game .panel','.coachBox'])geometry.observe($(region))
function choose(i){
 const guide=lesson?course[game.turn-1]:null

 selected=i;const c=game.cargo[i],match=c.type===game.orders[i];
 $('#boat').style.left=[2,30,58][i]+'%';
 document.querySelectorAll('.lane').forEach((b,j)=>{
   const active=lesson!==1&&i===j
   b.setAttribute('aria-pressed',active);b.classList.toggle('selected',active)
   b.disabled=!!lesson&&(j!==guide.lane||lesson===2)
   b.classList.toggle('point',lesson===1&&j===guide.lane)
   b.toggleAttribute('data-guide',lesson===1&&j===guide.lane)
 });
 const accept=preview(game,i,'accept'),pass=preview(game,i,'pass');
 const free=6-game.hold.reduce((n,c)=>n+c.weight,0)
 const space='빈칸 '+free+'개'
 $('#choice').textContent=!accept.ok?'칸 부족 · '+space+' / '+c.weight+'칸 필요':match?goods[c.type]+' 주문 일치! 바로 배달해요':goods[c.type]+' 보관에 '+c.weight+'칸 필요 · '+space
 $('.actions').hidden=lesson===1
 const passing=guide?.action==='pass'
 $('#pass').hidden=!!lesson&&!passing
 $('#accept').hidden=passing
 $('#accept').disabled=!accept.ok||lesson===1||passing
 $('#pass').disabled=!pass.ok||lesson===1||!!lesson&&!passing
 for(const id of ['accept','pass'])$('#'+id).toggleAttribute('data-guide',lesson===2&&guide.action===id)
 $('#verb').textContent=guide?guide.verb:goods[c.type]+(match?' 배달':' 보관')
 $('#accept-hint').textContent=accept.ok?' +'+((match?6:2)+(game.wind===i?1:0))+'점':'칸 부족'
 $('#pass-hint').textContent=pass.ok?'연료 '+game.fuel+'→'+(game.fuel-1)+' · 상대 추가 +'+(c.type===game.orders[(i+1)%3]?4:2):'연료 부족'
 if(guide){
  $('#coach .progress').textContent='연습 '+game.turn+' / 3턴　·　나 '+game.score+'점　상대 '+game.rival+'점'
  $('#coach strong').textContent=lesson===1?guide.ask:'‘'+guide.verb+'’를 눌러요'
  $('#coach p').textContent=lesson===1?guide.why:guide.result
  $('#coach small').textContent=lesson===1?(game.turn===1?'3턴 후 상대보다 점수가 높으면 이겨요.':game.log):['배달한 짐은 바로 내려요.','보관한 짐은 나중에 내릴 수 있어요.','남은 연료는 마지막에 1개당 1점이에요.'][game.turn-1]
  spotlight()
 }

}
function finish(){
 stats.completed=(stats.completed||0)+1;
 const key='best_'+game.code,old=stats[key];
 stats[key]=Math.max(old??0,game.score);
 screen('result');
 $('#final-score').textContent=game.score;$('#final-rival').textContent=game.rival;
 $('#result-code').textContent=game.code;
 const other=target??game.rival
 $('#result-title').textContent=game.score>other?'승리! '+(game.score-other)+'점 앞섰어요':game.score===other?'무승부!':'아쉬워요! '+(other-game.score)+'점 차이'
 
 $('#result-detail').textContent=(target===null?'라이벌 대결':'친구 '+target+'점')+' · '+compare(game.score,target??game.rival)+' · 항로 최고 '+stats[key]+'점';
 $('#feedback').textContent='주문 '+game.completed+'건 배달 · 남은 연료 +'+game.fuel+'점. '+(game.completed<3?'같은 짐과 주문을 찾아보세요.':'다음에는 순풍 보너스를 노려 보세요.');
 $('#share-text').value='짐 실어! 꼬마 선장 '+game.code+' · 목표 '+game.score+'점';
 $('#result-title').focus({preventScroll:true});save()
}
function loadCargo(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate)return;
 const img=$('.selected img'),copy=img.cloneNode(),from=img.getBoundingClientRect(),to=$('#boat').getBoundingClientRect();
 copy.className='fly';copy.style.left=from.left+'px';copy.style.top=from.top+'px';document.body.append(copy);
 const dx=to.left+to.width*.35-from.left-30,dy=to.top+to.height*.5-from.top-30;
 const flight=copy.animate([{transform:'scale(1)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.45)',opacity:0}],{duration:470,easing:'ease-out'});
 flight.onfinish=()=>copy.remove()
}
$('#lanes').onclick=e=>{
 const b=e.target.closest('[data-lane]');
 if(!b||b.disabled)return
 if(lesson===1)lesson=2
 choose(+b.dataset.lane)
};
$('#real').onclick=()=>fresh()
$('#again').onclick=beginLesson
$('#lobby').onclick=lobby
$('#learn').onclick=()=>{$('#help').close();beginLesson()};
for(const a of ['accept','pass','unload','rest'])$('#'+a).onclick=()=>{
 if(!game||game.done||$('#'+a).disabled)return;
 const taught=lesson===2;
 if(lesson&&(!taught||a!==course[game.turn-1].action))return
 if(a==='accept')loadCargo();
 const prev=game;
 game=step(game,selected,a);
 const delta=game.score-prev.score;
 const move={accept:game.completed>prev.completed?'배달':'보관',pass:'넘기기',rest:'쉬기',unload:'짐 내리기'}[a];
 game.log=move+'　나 +'+delta+'점 · 라이벌 +'+(game.rival-prev.rival)+'점';
 if(taught)lesson=1
 if(delta&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&Element.prototype.animate){
  const label=document.createElement('b');label.className='reward';label.textContent='+'+delta;
  $('#boat').append(label);
  const anim=label.animate([{transform:'translateY(0)'},{transform:'translateY(-36px)',opacity:0}],{duration:900});
  anim.onfinish=()=>label.remove()
 }
 if(game.done){if(taught)graduate();else finish()}else render()
};
function fresh(){start(makeCode(Math.floor(Math.random()*2176782336)))}
$('#begin').onclick=()=>stats.practice3?fresh():beginLesson();$('#new').onclick=fresh;
$('#friend').onclick=()=>$('#invite-modal').showModal();
$('#back').onclick=()=>$('#invite-modal').close();
$('#invite').onsubmit=e=>{
 e.preventDefault();
 try{const c=parseChallenge($('#challenge-input').value);start(c.code,c.target);$('#invite-modal').close()}
 catch(err){$('#error').textContent=err.message}
};
$('#retry').onclick=()=>{stats.retry=(stats.retry||0)+1;save();start(game.code,target)};
$('#home').onclick=lobby;
$('#help-open').onclick=()=>{
 $('#learn').hidden=$('#start').hidden
 $('#code').hidden=!$('#start').hidden
 $('#help').showModal()
};$('#help-close').onclick=()=>$('#help').close();
$('#share').onclick=async()=>{
 stats.share=(stats.share||0)+1;save();
 const text=$('#share-text').value;
 try{
  if(navigator.share){await navigator.share({text});return}
  if(navigator.clipboard){await navigator.clipboard.writeText(text);$('#share-status').textContent='복사했어요.';return}
 }catch(err){if(err.name==='AbortError')return}
 $('#share-status').textContent='공유 문장을 선택해 복사해 주세요.';$('#share-text').focus();$('#share-text').select()
};
lobby()
save()
}
