(() => {
const M=Mochi,{species:S,icon,tag,items}=M;
const $=q=>document.querySelector(q),app=$('#app'),pop=$('#pop');
const U=M.ui={app,pop,$,g:null,area:'title',section:'home',muted:true,refresh:()=>{}};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const art=(k,cls='')=>`<img class="mochi ${cls}" draggable="false" alt="${S[k].name}" src="${S[k].src}">`;
const name=u=>esc(tag(u));
const unitName=u=>`<b class="uname">${name(u)}</b><small>Lv.${u.lv}　＋${u.plus.length>7?u.plus.slice(0,6)+'…':u.plus}${u.lock?'　保護':''}</small>`;
const reward=prize=>Object.entries(prize).map(([k,v])=>k==='money'?v+'こづかい':items[k][0]+' ×'+v).join(' ・ ');
let handlers=[],layer=[],toastTimer,ctx,sceneKey;
function sound(theme='tap'){
 if(U.muted||!window.AudioContext)return;
 ctx??=new AudioContext();
 const song={tap:[660],start:[392,523,659,784,1047],win:[523,659,784,1047,988,1047],bell:[784,1047,1319],lose:[392,330,262],hit:[180,96],heal:[523,880],talk:[490,550]}[theme]||[660];
 song.forEach((hz,i)=>{
  const wave=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime+i*(theme==='talk'?.05:.105);
  wave.type=theme==='hit'?'triangle':'sine';wave.frequency.value=hz;
  amp.gain.setValueAtTime(.001,t);amp.gain.linearRampToValueAtTime(.07,t+.01);amp.gain.exponentialRampToValueAtTime(.0001,t+(song.length<3?.13:.55));
  wave.connect(amp);amp.connect(ctx.destination);wave.start(t);wave.stop(t+.65);
 });
}
function btn(text,fn,cls='',attr=''){
 const id=handlers.push(fn)-1;
 return `<button type="button" class="${cls}" data-do="${id}" ${fn?'':'disabled'} ${attr}>${text}</button>`;
}
function toast(msg){
 const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),3000);
}
function close(){pop.close();pop.innerHTML='';layer=[]}
function modal(title,body,back=close,cls=''){
 pop.className=cls;pop.innerHTML=`<div class="bar"><h2>${title}</h2>${btn(icon(back===close?'cross':'back'),back,'round','aria-label="閉じる"')}</div><div class="modalbody">${body}</div>`;
 if(!pop.open)pop.showModal();pop.scrollTop=0;layer=[back];
}
pop.addEventListener('cancel',e=>{e.preventDefault();layer.at(-1)?.()});
function ask(title,txt,yes,no=close,label='決定'){
 modal(title,`<p>${txt}</p><div class="row">${btn('やめる',no)}${btn(label,()=>{close();yes()},'orange')}</div>`,no);
}
function save(){
 try{M.store(U.g);U.unsaved=false;return true}
 catch{U.unsaved=true;toast('ブラウザに保存できません。「記録」からJSONを書き出してね');return false}
}
function screen(area,renderer,part=0){
 if(pop.open)close();
 if(U.area!==area&&!U.unsaved)$('#toast').classList.remove('show');U.area=area;handlers=[];app.className=area;
 const key=part+'/'+(area==='home');
 if(key!==sceneKey){$('#scenery').innerHTML=M.scenery(part,area==='home');sceneKey=key}
 app.innerHTML=renderer();window.scrollTo(0,0);
}
function audioBtn(){
 return btn(icon(U.muted?'mute':'sound'),()=>{
  U.muted=!U.muted;sound('bell');
  document.querySelectorAll('.audio').forEach(b=>{b.innerHTML=icon(U.muted?'mute':'sound');b.setAttribute('aria-label',U.muted?'音を出す':'音を消す')});
 },'round audio','aria-label="'+(U.muted?'音を出す':'音を消す')+'"');
}
function help(){
 modal('旅のしおり',`<h3>三つの風鈴を鳴らそう</h3><p>「冒険」で道を選んで、丘のてっぺんへ。旗のある場所が次の目的地。終えた場所にも戻れるよ。「おうち」に帰ると全員全快。</p>
 <h3>おすそわけ</h3><p>相手を弱らせたり、なかよしジャムを使ったりすると仲間になりやすいよ。一度迷った子は次のチャンス。倒しても、ついてくる子がいるかも。</p>
 <h3>戦いかた</h3><p>前衛の顔を押して指示を選ぼう。指示のない子は作戦で動くよ。「まるくなる」は先に守ってMPを3回復。ボスの大旋風は3ターンごとだよ。相手の顔を押すと弱点もわかるよ。</p>
 <p>ひび割れは防御半減、べたべたは速さ半減、うとうとは1回休み、食あたりは毎ターンHPが減るよ。塩や手当てで治そう。全滅すると、こづかいが半分になるよ。</p>
 <h3>育てかた</h3><p>「なかま」でSPを振り分けて技を増やそう。Lv10以上のふたりを配合すると、親は系譜に残り、強さを受け継いだ子が仲間に。＋10、25、50でレベル上限が上がるよ。戦闘の経験値は控えにも半分、お留守番にも4分の1届くよ。</p>
 <h3>旅の記録</h3><p>戦闘やイベントの前後、育成・編成時に自動保存。途中で閉じた戦闘は直前から。端末や開く場所を変える前に「記録」でJSONを書き出してね。</p>`);
}
function exportFile(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(U.g)],{type:'application/json'}));
 a.download='もちめびより-'+new Date().toISOString().slice(0,10)+'.save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
function upload(){$('#upload').click()}
$('#upload').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';
 try{
  const text=await file.text(),g=M.load(text);
  ask('記録を読みこむ',`仲間 ${Object.keys(g.units).length}体 ・ 図鑑 ${g.got.length}種 ・ 丘 ${g.done.length}/28<br>いまの記録と入れ替えるよ。`,()=>{
   U.g=M.restore(text);home();toast('旅の記録を読みこんだよ');
  },close,'読みこむ');
 }catch{close();toast('読みこめない記録です。いまの記録はそのままです')}
};
function records(){
 modal('旅の記録',`<p>丘 ${U.g.done.length}/28　図鑑 ${U.g.got.length}/117<br>${U.unsaved?'自動保存できません。JSONで保管してね。':'このブラウザに自動保存しています。'}</p><div class="stack">
 ${btn(icon('save')+'いま保存する',()=>{if(save()){close();toast('保存しました')}})}
 ${btn('JSON 書き出し',exportFile,'green')}${btn('JSON 読みこみ',upload)}
 ${btn('旅のしおり',help)}${btn('タイトルへ',title)}</div>`);
}
function title(){
 let g=null;
 try{const text=localStorage.getItem(M.saveKey);if(text)g=M.load(text)}
 catch{toast('自動保存を開けませんでした。JSONの記録も使えます')}
 U.g=g;
 const start=()=>{U.g=M.fresh();sound('start');save();U.talk(M.intro,()=>home(true))};
 screen('title',()=>`<div class="corner">${audioBtn()}${btn(icon('help'),help,'round','aria-label="旅のしおり"')}</div>
 <div class="poster">${M.logo()}
 <div class="cast">
 <div class="actor chick">${art('m006')}</div>
 <div class="actor main">${art('m001')}</div>
 <div class="actor thorn">${art('m034')}</div>
 <i class="twinkle t1">✦</i><i class="twinkle t2">✦</i><i class="twinkle t3">✧</i>
 </div>
 <div class="startbox">
 ${btn(`<span>${g?'つづきから':'はじめから'}</span>${icon('go')}`,g?()=>home():start,'start orange')}
 <div class="row">${g?btn('はじめから',()=>ask('最初から遊ぶ？','いまの記録が上書きされるよ。必要なら、続きから開いてJSONを書き出してね。',start,close,'はじめる')):''}
 ${btn(icon('save')+'記録を読みこむ',upload,'load')}</div></div></div>`);
}
function header(title,back){
 return `<header>${back?btn(icon('back'),back,'round','aria-label="戻る"'):''}<h2>${title}</h2><span class="coin" aria-label="こづかい">${U.g.money.toLocaleString()}</span>${audioBtn()}${btn(icon('save'),records,'round','aria-label="記録"')}</header>`;
}
const navItems=[['home','おうち','home'],['team','なかま','team'],['map','冒険','map'],['lab','配合','fuse'],['dex','図鑑','book']];
function nav(){
 return `<nav>${navItems.map(([k,label,sym])=>btn(icon(sym)+label,()=>U[k](),k===U.section?'selected':'')).join('')}</nav>`;
}
function page(key,title,body,back,part=0,refresh=()=>U[key]()){
 U.section=key;U.refresh=refresh;
 screen(key,()=>`${header(title,back)}<div class="page">${body()}</div>${nav()}`,part);
}
function home(first=false){
 const g=U.g;
 for(const u of Object.values(g.units))M.recover(u);
 save();
 const done=g.done.includes('finale');
 const next=M.nodes.find(n=>!n.side&&!g.done.includes(n.id));
 const jobs=M.errands.filter(e=>g.done.includes(e.at)&&!g.flags.includes(e.id)&&e.test(g)).length;
 page('home','ふたばのおうち',()=>`<div class="homeview">
 <div class="hparty">${g.front.map(id=>btn(art(g.units[id].k),()=>U.detail(id),'bare actor')).join('')}</div>
 <div class="panel homepanel">
 <div class="row spread"><h3>${done?'第一章　そよかぜの丘　完':'第一章　そよかぜの丘'}</h3><small>${g.done.length}/28</small></div>
 <p>${done?'お皿は、ひとつ多めに。丘の寄り道や、まだ見ぬ仲間を探しにいこう。':g.done.length?'次は「'+next.name+'」へ。':'とげめを追って、たんぽぽ坂から出発しよう！'}</p>
 ${btn(icon('map')+'冒険に出かける'+icon('go'),()=>U.map(),'orange wide')}
 <div class="grid2">${btn(icon('shop')+'おみせ',()=>shop())}${btn(icon('talk')+'お願い'+(jobs?' '+jobs:''),errands)}${btn(icon('heart')+'全員を回復',()=>{sound('heal');toast('みんなのHP・MPは満タン！')})}${btn(icon('help')+'旅のしおり',help)}</div>
 <small>おかえり！　みんな全快したよ。</small></div></div>`);

}
function shop(sell=false){
 const g=U.g;
 modal(`おみせ　<span class="coin">${g.money}</span>`,`<div class="row">${btn('買う',()=>shop(),sell?'':'green')}${btn('売る',()=>shop(true),sell?'green':'')}</div>`+
 Object.entries(items).map(([k,[n,p,d]])=>{
 const price=sell?Math.floor(p/2):p;
 return `<div class="line"><div><b>${n} ×${g.bag[k]}</b><small>${d}${items[k].length===5?'（もちもの）':''}</small></div>
 ${btn((sell?'売る ':'買う ')+price,(sell?g.bag[k]:g.money>=price)?()=>{
 const scroll=pop.scrollTop;g.bag[k]+=sell?-1:1;g.money+=price*(sell?1:-1);save();home();shop(sell);pop.scrollTop=scroll;sound('heal');
 }:null)}</div>`}).join(''));
}
function errands(){
 const g=U.g;
 modal('ポストのお願い',`<p>道中で出会った子から手紙が届くよ。条件を満たしたら、ここで報告してね。</p>`+M.errands.map(e=>{
  const done=g.flags.includes(e.id);
  return g.done.includes(e.at)?`<div class="quest">${art(e.who)}<div><h3>${e.title}</h3><p>${e.task}</p><small>${reward(e.prize)}</small></div>
  ${btn(done?'達成':'報告',!done&&e.test(g)?()=>{M.claim(g,e);save();U.talk([[e.who,e.end]],()=>{home();errands()})}:null,'green')}</div>`:'<small class="line">まだ手紙は来ていない</small>';
 }).join(''));
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-do]');
 if(!el||el.disabled)return;
 try{sound();handlers[+el.dataset.do]?.(el)}catch(err){console.error(err);toast(err.message)}
});
Object.assign(U,{esc,art,name,unitName,reward,btn,toast,close,modal,ask,save,screen,audioBtn,help,header,page,home,sound,boot:title});
})();
