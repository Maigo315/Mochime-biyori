(() => {
const M=Mochi,U=M.ui,{icon,byId,chapters,nodes}=M,{btn,art,name,save,toast,sound,page,modal,close,screen,home,reward}=U;
const cleared=(g,n)=>g.done.includes(n.id);
function talk(lines,done,part=U.g.part,i=0){
 const [k,text]=lines[i];
 const next=()=>i+1<lines.length?talk(lines,done,part,i+1):done();
 screen('story',()=>`<div class="corner">${U.audioBtn()}${btn('スキップ',done)}</div>
 <div class="portrait actor">${art(k)}</div>
 ${btn(`<span class="speaker">${M.species[k].name}</span><span class="speech">${text}</span><span class="next">▼</span>`,next,'panel bubble')}`,part);
 sound('talk');
}
const points=[
 [[14,84],[37,74],[19,47],[57,53],[78,78],[47,24],[81,16]],
 [[14,82],[25,55],[16,20],[53,76],[79,62],[54,37],[80,16]],
 [[15,80],[43,79],[76,81],[23,48],[49,49],[78,40],[53,16]],
 [[83,82],[59,82],[32,80],[74,50],[41,49],[19,19],[57,16]]
];
// One tiny clue for the last seat of the picnic in each district.
const scraps=[
 [79,44,'小さなスプーン','持ち手に「まるい子用」。角がぜんぶ削ってある。'],
 [39,13,'折りたたんだ雲','ほどくと、ふかふかの座布団になった。'],
 [15,19,'粉まみれの型紙','三角をふたつ切り抜いた跡。何のかたちだろう。'],
 [17,46,'いちご色のリボン','端っこに、小さな小さな「と」の刺しゅう。']
];
function findScrap(part,n){
 const [, ,item,line]=scraps[part],g=U.g;
 if(g.flags.includes('scrap'+part))return;
 g.flags.push('scrap'+part);g.bag.jam++;save();sound('bell');map(part,n.id);
 const found=scraps.filter((_,i)=>g.flags.includes('scrap'+i)).length;
 modal(item,`<p>${line}</p><p>なかよしジャムを1つ見つけた！</p><small>丘の落としもの　${found}/4</small>${found===4?'<p>ふたばのおうちに、最後のお願いが届いたよ。</p>':''}`);
}
function terrain(part){
 if(part===1)return `<path d="M-28 144Q84 24 279 61T577 34Q664 -5 817 166Q631 278 439 197T-28 144" fill="#6ac9e4" stroke="#e0fff7" stroke-width="14"/>
 <path d="M81 110h90m34-20h45m228 53h71m16-56h30" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
 <use href="#cloud" transform="translate(400 402) scale(.85)"/><use href="#cloud" transform="translate(755 235) scale(.75)"/>`;
 if(part===2)return `<path d="M0 146Q234 88 382 162T800 104V480H0Z" fill="#f6c258"/>
 ${Array.from({length:12},(_,i)=>`<path d="M${i*79-140} 505l125 -330" stroke="#ffe593" stroke-width="38" stroke-linecap="round" stroke-dasharray="9 35"/>`).join('')}
 <use href="#mill" transform="translate(597 173) scale(.86)"/>`;
 if(part===3)return `<path d="M0 478V37Q309 199 422 82T800 0V480Z" fill="#d6eaaa"/>
 <path d="M-20 460Q-8 266 285 338T477 516" fill="#9bd19a"/>
 <use href="#cloud" transform="translate(736 124)"/><use href="#cloud" transform="translate(123 459) scale(1.4)"/>
 <use href="#cloud" transform="translate(408 149) scale(.63)"/>`;
 return '';
}
function atlas(part,active){
 const g=U.g,region=nodes.filter(n=>n.part===part),coords=points[part];
 const pos=id=>coords[region.findIndex(n=>n.id===id)];
 const trails=region.map(n=>n.req.map(r=>{
  if(byId[r].part!==part)return '';
  const [a,b]=pos(r),[x,y]=pos(n.id);
  return `<path d="M${a} ${b}Q${(a+x)/2+5} ${(b+y)/2+4} ${x} ${y}" />`;
 }).join('')).join('');
 const labels=region.map((n,i)=>{
  const done=cleared(g,n),open=M.available(g,n);
  const face=!open?'lock':done?'check':n.boss?'bolt':n.bell?'bell':n.pack?'team':n.buttons?'star':n.rest?'heart':'talk';
  const [x,y]=coords[i];
  return btn(icon(face)+`<span>${open?n.name:'？？？'}</span>`,open?()=>map(part,n.id):null,
   'pin '+(done?'visited':n.boss?'boss':n.side?'side':'')+(active===n?' here':''),`aria-label="${open?n.name:'未開放'}" style="left:${x}%;top:${y}%"`);
 }).join('');
 const [sx,sy]=scraps[part];
 const glint=!g.flags.includes('scrap'+part)?btn('✦',()=>findScrap(part,active),'bare glint',`aria-label="光るものを調べる" style="top:${sy}%;left:${sx}%"`):'';
 const decor=[[42,90,'tree',.53],[750,285,'tree',.6],[240,354,'tree',.63],[450,196,'tree',.6],[583,462,'tree',.56],[690,476,'tree',.83],[67,253,'tree',.56],[400,449,'tree',.5],[383,98,part===2?'mill':'house',.49]];
 return `<div class="atlas zone${part}"><svg viewBox="0 0 800 480" preserveAspectRatio="none">
 <path fill="#fff7ac" opacity=".5" d="M0 0H800V363Q547 335 462 155T0 75"/>
 <g opacity="${part===0?1:0}"><path d="M0 217C211 282 232 -24 333 148S106 429 420 510" fill="none" stroke="#fff8bb" stroke-width="56"/>
 <path d="M0 217C211 282 232 -24 333 148S106 429 420 510" fill="none" stroke="#6cd4ea" stroke-width="39"/>
 <path d="M0 222C211 287 232 -19 333 153S106 434 420 515" fill="none" stroke="#b3edf5" stroke-width="5" stroke-dasharray="15 32"/></g>${terrain(part)}
 ${Array.from({length:36},(_,i)=>`<use href="#flower" fill="${i%3===0?'#ff9d92':'#fffde5'}" transform="translate(${(i*93)%790} ${(i*i*7+37)%470}) scale(.38)"/>`).join('')}
 ${decor.filter((a,i)=>!part||i<7&&i%2===0).map(([x,y,id,s])=>`<use href="#${id}" transform="translate(${x} ${y}) scale(${s})"/>`).join('')}</svg>
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke-linecap="round"><g stroke="#c79049" stroke-width="4.4">${trails}</g><g stroke="#ffe0a0" stroke-width="3.6">${trails}</g><g stroke="#fffcec" stroke-width=".85" stroke-dasharray="1 2">${trails}</g></svg>${glint}${labels}</div>`;
}
function map(part=U.g.part,id){
 const g=U.g,region=nodes.filter(n=>n.part===part);
 const n=region.find(m=>m.id===id&&M.available(g,m))||region.find(m=>!m.side&&!cleared(g,m)&&M.available(g,m))||
  region.find(m=>!cleared(g,m)&&M.available(g,m))||region.at(-1);
 const done=cleared(g,n);
 const title=n.boss?'大物':n.pack?'野生のもちめ':n.buttons?'しかけ':n.rest?'ひと休み':'できごと';
 page('map','そよかぜの丘',()=>`<div class="travel">
 <section><div class="tabs">${chapters.map((c,i)=>btn(i<=3&&(!i||g.done.includes('chime'+i))?c:icon('lock'),!i||g.done.includes('chime'+i)?()=>{g.part=i;save();map(i)}:null,part===i?'green':'')).join('')}</div>
 ${atlas(part,n)}</section>
 <aside class="panel destination">
 <div class="row spread"><small>${n.side?'寄り道':done?'達成済み':'目的地'} ・ ${title}</small><small>${region.filter(m=>cleared(g,m)).length}/7</small></div>
 <h2>${icon(n.side?'star':'flag')} ${n.name} ${n.lv?'Lv.'+n.lv:''}</h2>
 <div class="locals">${(n.pack||[n.story[0][0]]).map((k,i)=>`<div>${art(k)}<small>${M.species[k].name.replace('もちめ','')||'もちめ'}${n.pack&&((i===0&&n.boss)||!M.canInvite(k))?'（勧誘不可）':''}</small></div>`).join('')}</div>
 <small>${n.pack?'経験値 '+n.xp+'　':n.buttons?'順番を考えてみよう。':n.rest?'みんなを全快できるよ。':'お話をきいてみよう。'}${n.boss?'大旋風に注意！':''}</small>
 ${btn((done?n.pack?'もう一度たたかう':'お話を読む':'ここへ行く')+icon('go'),()=>enter(n),'orange wide')}
 ${done&&n.pack?btn(icon("book")+"会話をふりかえる",()=>talk([...n.story,...n.after],()=>map(part,n.id),part),"recall"):""}<div class="minis">${g.front.map(i=>btn(art(g.units[i].k)+'<small>Lv.'+g.units[i].lv+'</small>',()=>U.detail(i),'bare')).join('')}</div>
 </aside></div>`,null,part,()=>map(part,n.id));
}
function enter(n){
 const replay=cleared(U.g,n);
 save();
 if(replay&&n.pack)return U.fight(n,true);
 talk(n.story,()=>{
  if(n.pack)return U.fight(n,false);
  if(n.buttons)return puzzle(n);
  if(replay&&n.rest){Object.values(U.g.units).forEach(u=>M.recover(u));save();toast('みんな全快！')}
  finish(n);
 },n.part);
}
function puzzle(n,code='',error=false){
 const wrong=code.length===n.answer.length&&code!==n.answer;
 if(code===n.answer){close();sound('bell');talk(n.after,()=>finish(n),n.part);return}
 if(wrong)return puzzle(n,'',true);
 modal(n.name,`<div class="puzzle">${art(n.story[0][0])}<p>${n.story[0][1]}</p></div>
 <div class="answer">${[...n.answer].map((_,i)=>`<b>${n.buttons[code[i]]||'？'}</b>`).join('')}</div>
 <div class="row">${n.buttons.map((s,i)=>btn(s,()=>puzzle(n,code+i),'green')).join('')}${btn('やり直す',()=>puzzle(n))}</div><p>${error?'ぽすっ。もう一度、順番を考えてみよう。':'順番にタップしてね。'}</p>`,()=>{close();map(n.part,n.id)});
}
function finish(n){
 const g=U.g,first=!cleared(g,n);
 M.finish(g,n);save();
 if(!first)return map(n.part,n.id);
 if(n.id==='finale'){
  sound('win');
  screen('story',()=>`<div class="portrait actor">${art('m001')}</div><div class="panel ending"><small>第一章　そよかぜの丘</small><h2>お皿を、ひとつ多めに。</h2><p>第一章クリア！　次の旅は「しおさいの浜」。<br>今はここまで。丘の探索や配合は引き続き楽しめるよ。</p>${btn('ふたばのおうちへ',()=>home(),'orange wide')}</div>`,3);return;
 }
 map(g.part);
 if(n.bell)sound('bell');
 if(!n.pack)modal(n.bell?'風鈴が鳴った！':n.name,`<h3>${n.bell?'「'+chapters[g.part]+'」へ道が開いた！':'できた！'}</h3><p>${reward(n.prize)}</p>
 ${n.rest||n.bell?'<p>みんなのHP・MPが全快したよ。</p>':''}
 ${btn('先へ進む',close,'green wide')}`);
}
Object.assign(U,{talk,map,finish});
})();
