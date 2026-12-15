(() => {
const M=Mochi,U=M.ui,{icon,skills,items,species:S,alive,chance,cost}=M;
const {name,esc,btn,art,sound,toast,screen,modal,ask,close,save}=U;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const gauge=(v,max,cls='')=>`<span class="gauge ${cls}"><i style="width:${v*100/max}%"></i></span>`;
function fight(n,replay){
 const g=U.g,b=M.begin(g,n,replay);
 let selected=alive(b.front)[0].id,orders={},busy=false,auto=false,view=b,step=null;
 function tactic(u){const o=orders[u.id];return !o?u.ai:o.invite?'おすそわけ':o.item?items[o.item][0]:skills[o.move].name}
 function card(u){
  const foe=u.foe,record=step?.snapshot.find(a=>a[0]===u.id);
  const [,hp,mp,status]=record||[u.id,u.hp,u.mp,u.status];
  const hit=step?.hits.find(h=>h[0]===u.id);
  const stats=Object.keys(status).map(k=>M.states[k]).join(' ');
  const health=`<span class="life">${gauge(hp,u.stats[0])}<small>${hp}/${u.stats[0]}</small></span>`;
  const portrait=`<span class="combatant">${art(u.k)}${hit?`<strong class="number">${hit[1]}</strong>`:''}</span>`;
  const label=`<b>${name(u)}</b>`;
  return btn(foe?`${portrait}<span class="foename">${label}${health}</span>`:
   `${portrait}${label}${health}<span class="life">${gauge(mp,u.stats[1],'mp')}<small>MP ${mp}</small></span><small class="order">${hp?tactic(u):'おやすみ'}</small>`,
   busy||!hp?null:foe?()=>info(u):()=>{selected=u.id;paint()},
   'bare fighter '+(foe?'foe ':'ally ')+(selected===u.id&&!busy?'chosen ':'')+(step?.id===u.id?'acting ':'')+(hit?'struck ':'')+(!hp?'fallen ':''),
   `data-unit="${u.id}" aria-label="${name(u)} HP ${hp}"`).replace('</button>',(stats?`<small class="effects">${stats}</small>`:'')+'</button>');
 }
 function info(u){
  modal(name(u)+'　Lv.'+u.lv,`<div class="profile">${art(u.k)}<div>HP ${u.hp}/${u.stats[0]}<p>${u.wild?'おすそわけ '+chance(b,u)+'%':'勧誘できない相手だよ'}</p></div></div>${U.dossier(u.k,u)}`);
 }
 function speed(){g.speed=g.speed%3+1;save();paint()}
 function paint(){
  const u=b.front.find(m=>m.id===selected)||b.front[0];
  const hint=b.turn===1&&n.id==='hello'&&!replay?'「おすそわけ」でぴよもちめを仲間にしよう！':
   M.warning(b)?'大旋風がくる！「わざ」から、まるくなる！':
   n.boss&&b.foes[0].hp?'大旋風まで あと'+(3-b.turn%3)+'ターン':'味方を選んで指示。おまかせのままでも動くよ。';
  const prompt=step?step.msg:hint;
  screen('combat',()=>`<div class="fighthead">
  <h3>${n.name}　<span>Lv.${n.lv} ・ ${view.turn}ターン</span></h3>
  ${btn('×'+g.speed,speed)}${btn('ログ',busy?null:()=>modal('戦いの記録',b.log.slice(-80).reverse().map(m=>'<p>'+esc(m)+'</p>').join('')||'まだ記録はないよ'))}${U.audioBtn()}</div>
  <div class="enemies count${view.foes.length}">${view.foes.map(card).join('')}</div>
  <div class="banner ${!step&&M.warning(b)?'warn':''}">${esc(prompt)}</div>
  <div class="allies">${view.front.map(card).join('')}</div>
  <div class="panel commands"><div class="row spread"><b>${busy?'行動中…':name(u)+' に指示'}</b>
  <small>控え ${alive(b.back).length}体</small>
  ${btn(auto?'自動を止める':'自動戦闘',()=>{auto=!auto;if(!busy&&auto)resolve();else paint()},auto?'orange':'')}</div>
  <div class="commandset">${[
   ['たたかう',()=>target(u,{move:'attack'},b.foes)],['わざ',()=>moves(u)],['どうぐ',()=>bag(u)],['おすそわけ',()=>invite(u)],
   ['さくせん',()=>strategy(u)],['いれかえ',()=>change(u)],['にげる',escapeBattle],
   ['決定',resolve]
  ].map(([label,fn],i)=>btn(label,busy?null:fn,i===7?'orange':i===3?'green':'')).join('')}</div></div>`,n.part);
 }
 function set(u,o){
  close();orders[u.id]=o;
  selected=alive(b.front).find(m=>!orders[m.id])?.id||u.id;
  paint();
 }
 function target(u,cmd,list){
  const possible=alive(list);
  if(possible.length===1)return set(u,{...cmd,to:possible[0].id});
  modal('だれに使う？',`<div class="grid2">${possible.map(v=>btn(art(v.k)+`<span>${name(v)}<small>HP ${v.hp}/${v.stats[0]}</small></span>`,()=>set(u,{...cmd,to:v.id}),'unit')).join('')}</div>`);
 }
 function moves(u){
  modal('わざ ・ MP '+u.mp,u.moves.slice(1).map(m=>{
   const s=skills[m];
   return `<div class="line"><div><b>${s.name}</b><small>${s.desc}</small></div>${btn('MP '+cost(u,s),cost(u,s)>u.mp?null:()=>s.all||m==='guard'?set(u,{move:m}):target(u,{move:m},s.ally?b.front:b.foes),'green')}</div>`;
  }).join('')+(M.free(u)?'<p>未使用SPあり。戦いの後「なかま」で振り分けよう。</p>':''));
 }
 function remaining(u,k){return b.bag[k]-Object.entries(orders).filter(([id,o])=>id!==u.id&&(o.item===k||k==='jam'&&o.jam)).length}
 function bag(u){
  modal('どうぐ',['bun','tea','salt'].map(k=>`<div class="line"><div>${items[k][0]} ×${remaining(u,k)}<small>${items[k][2]}</small></div>${btn('使う',remaining(u,k)>0?()=>target(u,{item:k},b.front):null)}</div>`).join(''));
 }
 function invite(u){
  modal('おすそわけ',`<small>弱らせると誘いやすいよ。失敗しても次の成功率が上がるよ。<br>なかよしジャム　残り ${remaining(u,'jam')}個</small>`+
  alive(b.foes).map(v=>`<div class="line"><div>${name(v)}<small>${!v.wild?'勧誘できないよ':'1行動で誘う'}</small></div>
  ${v.wild?`<div class="stack">${btn('誘う '+chance(b,v)+'%',()=>set(u,{invite:v.id}),'green')}${btn('ジャム '+chance(b,v,true)+'%',remaining(u,'jam')>0?()=>set(u,{invite:v.id,jam:true}):null)}</div>`:''}</div>`).join('')+'<p>指示を選んだら「決定」でターン開始。</p>');
 }
 function strategy(u){
  modal(name(u)+' のさくせん',M.tactics.map((a,i)=>`<div class="line"><div>${a}<small>${['回復と攻撃のバランス','攻めることを優先','早めに回復・防御','MPは使わない'][i]}</small></div>
  ${btn('任せる',()=>{u.ai=a;delete orders[u.id];close();paint()},u.ai===a?'green':'')}</div>`).join(''));
 }
 function change(u){
  modal('交代 ・ ターン消費なし',alive(b.back).map(v=>btn(art(v.k)+`<span>${name(v)}<small>Lv.${v.lv}　HP ${v.hp}/${v.stats[0]}</small></span>`,
   ()=>{M.swap(b,u.id,v.id);delete orders[u.id];selected=v.id;close();paint()},'unit')).join('')||'交代できる子がいないよ。');
 }
 function escapeBattle(){
  ask('にげる？','この戦いの経験値はもらえないよ。おすそわけで仲間にした子は一緒に帰れるよ。',()=>{b.over='escape';result()},close,'にげる');
 }
 async function resolve(){
  if(busy||b.over)return;
  busy=true;
  do{
   view={turn:b.turn,front:[...b.front],foes:b.foes};
   const events=M.round(b,orders);
   for(const e of events){
    step=e;paint();sound(e.msg.includes('＋')?'heal':'hit');await wait(560/g.speed);
   }
   step=null;view=b;orders={};selected=alive(b.front)[0]?.id;
   if(b.over)return result();
   paint();await wait(400/g.speed);
  }while(auto);
  busy=false;paint();
 }
 function result(){
  const win=b.over==='win',lost=b.over==='lose';
  const r=M.settle(g,b);
  if(win&&!replay)M.finish(g,n);
  save();sound(win?'win':'lose');
  const go=()=>lost?U.home():U.map(n.part,win?undefined:n.id);
  const next=()=>win&&!replay&&n.after?U.talk(n.after,go,n.part):go();
  screen('outcome',()=>`<div class="panel results"><h2>${win?'大勝利！':lost?'みんな、ひとやすみ…':'うまく逃げきった！'}</h2>
   <p>${win?'経験値 '+r.xp+'　＋'+r.money+'こづかい':lost?'おうちに戻るよ。こづかい '+r.money:'また挑戦しよう。'}</p>
   ${win&&!replay?'<small>'+U.reward(n.prize)+'</small>':''}
   ${r.newbies.map(id=>`<div class="line">${art(g.units[id].k)}<b>${name(g.units[id])} が${r.followed===g.units[id].k?'ついてきた！':'仲間になった！'}</b></div>`).join('')}
   <div class="growth">${r.ups.map(([id,up])=>`<span>${art(g.units[id].k)}${name(g.units[id])}　Lv.${g.units[id].lv} ↑${up}</span>`).join('')}</div>
   ${win&&r.ups.some(([id,d])=>g.units[id].lv>=10&&g.units[id].lv-d<10)?'<p>Lv10になった子は、配合ができるよ！</p>':''}
   ${btn('次へ'+icon('go'),next,'orange wide')}</div>`,n.part);
 }
 paint();
}
U.fight=fight;
})();
