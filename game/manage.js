(() => {
const M=Mochi,U=M.ui,{species:S,trees,traits,skills,items,labels,icon,active,base,buffs,free,total,needed,limit,plus}=M;
const {art,btn,name,unitName,page,save,modal,ask,close,toast,esc}=U;
const get=id=>U.g.units[id]||U.g.history[id];
const loc=u=>U.g.front.includes(u.id)?'前衛':U.g.back.includes(u.id)?'控え':'お留守番';
const chip=(txt,style='')=>`<span class="chip ${style}">${txt}</span>`;
const skillLine=s=>`<div class="tech"><b>${s.name}　MP ${s.mp}</b><small>${s.desc}</small></div>`;
const title=k=>`${chip(S[k].rank)} ${S[k].name}`;
const stats=(u,raw=false)=>{
 const a=base(u),actual=raw?a:buffs(u).stats,caps=M.caps(u);
 return `<div class="stats">${labels.map((l,i)=>`<span>${l}<b>${actual[i]}</b><small>${a[i]} / ${caps[i]}</small></span>`).join('')}</div><small>下段は基本値 / 上限　上段は${raw?'基本値':'補正込み'}</small>`;
};
function dossier(k,u){
 const s=S[k];
 return `<div class="info"><div class="row">${chip(s.family)}${chip(s.role)}${chip({早:'早熟',普:'普通',晩:'晩成'}[s.curve])}${chip(s.acquisition)}</div>
 <p>${Object.entries(s.resist).map(([a,v])=>chip((M.states[a]||a)+' '+v*100+'%',v>1?'weak':'resist')).join(' ')}</p>
 ${skillLine(skills[s.sig])}
 ${s.traits.map((id,i)=>`<div class="tech ${u&&!active(u).includes(id)?'dim':''}"><b>${['初期','＋25','＋50'][i]}　${traits[id][0]}</b><small>${traits[id][1]}</small></div>`).join('')}</div>`;
}
function thumb(u,fn,extra='',cls=''){
 return btn(art(u.k)+`<span>${unitName(u)}${extra}</span>`,fn,'unit '+cls);
}
const canSpend=u=>free(u)>0&&Object.keys(u.sp).some(t=>u.sp[t]<trees[t].max);
function team(filter='',order='ID',start=0){
 const g=U.g;
 const show=()=>team(filter,order,start);
 const match=u=>[u.nick,S[u.k].name,S[u.k].family,S[u.k].rank].some(s=>s.includes(filter));
 const sorted=list=>list.sort((a,b)=>order==='Lv'?b.lv-a.lv:order==='SP'?free(b)-free(a):order==='＋'?Number(BigInt(b.plus)-BigInt(a.plus)):a.id.slice(1)-b.id.slice(1));
 const members=sorted(Object.values(g.units).filter(u=>loc(u)==='お留守番'&&match(u)));
 const row=(title,arr,extra='')=>`<h3>${title} ${extra}</h3><div class="roster">${arr.map(u=>thumb(u,()=>detail(u.id),`<small>HP ${u.hp}　${canSpend(u)?'✦ ':''}SP ${free(u)}</small>`)).join('')||'<small>ここにはまだいないよ</small>'}</div>`;
 page('team','なかま　'+Object.keys(g.units).length+'体',()=>`<div class="panel stack">
 <small>顔を押して育成・編成・もちものを選ぼう。✦ は使えるSPがあるしるし。</small>
 ${row('前衛',g.front.map(get),'・ 経験値100%')}${row('控え',g.back.map(get),'・ 50%')}
 <div class="row"><input id="find" value="${esc(filter)}" placeholder="お留守番を名前や系統で検索" aria-label="お留守番の検索">${btn('検索',()=>team(U.$('#find').value,order))}
 <select id="order" aria-label="並べ替え">${['ID','Lv','＋','SP'].map(s=>`<option ${s===order?'selected':''}>${s}</option>`).join('')}</select></div>
 ${row('お留守番',members.slice(start,start+32),'・ 25%　'+members.length+'体')}
 ${pager(start,members.length,i=>team(filter,order,i))}</div>`,null,g.part,show);
 U.$('#order').onchange=e=>team(filter,e.target.value);
 U.$('#find').onkeydown=e=>{if(e.key==='Enter')team(e.target.value,order)};
}
function pager(start,n,go){
 return n<=32?'':`<div class="row">${btn('前へ',start?()=>go(start-32):null)}${start+1}〜${Math.min(n,start+32)} / ${n}${btn('次へ',start+32<n?()=>go(start+32):null)}</div>`;
}
function update(fn){
 const scroll=window.scrollY;save();U.refresh();window.scrollTo(0,scroll);if(fn)fn();
}
function detail(id){
 const u=get(id),g=U.g,again=()=>detail(id);
 modal(name(u),`<div class="profile">${art(u.k)}<div>${title(u.k)}<small>${loc(u)}　Lv.${u.lv} / ${limit(u)}</small>
 <small>＋${u.plus}　${limit(u)===u.lv?'Lv上限':'次まで '+(needed(u)-u.xp)+' EXP'}</small>
 <small>HP ${u.hp}　MP ${u.mp}</small>
 ${btn('スキル　残り '+free(u)+' SP',()=>learn(id),'green')}</div></div>
 <div class="grid2">
 ${btn('編成を変える',()=>arrange(id))}
 ${btn(icon('bag')+(u.gear?items[u.gear][0]:'もちもの'),()=>gear(id))}
 ${btn('名前を変える',()=>modal('ニックネーム',`<div class="stack"><input id="nick" maxlength="16" value="${esc(u.nick)}" placeholder="${S[u.k].name}">${btn('決定',()=>{u.nick=U.$('#nick').value.trim();update(again)},'green')}</div>`,again))}
 ${btn(icon('lock')+(u.lock?'保護を外す':'保護する'),()=>{u.lock=!u.lock;update(again)},u.lock?'orange':'')}
 ${btn('系譜図',()=>lineage(id,again))}
 ${btn('配合を探す',u.lock?null:()=>lab(id))}</div>
 ${stats(u)}${dossier(u.k,u)}<h3>覚えた技</h3>${buffs(u).moves.slice(2).map(m=>skillLine(skills[m])).join('')}`);
}
function arrange(id){
 const g=U.g,u=get(id),back=()=>detail(id);
 const move=(side,other)=>()=>{M.arrange(g,id,side,other);update()};
 modal('編成 ・ '+name(u),`<p>移動先か、入れ替える子を選んでね。</p>`+
 ['front','back'].map((side,i)=>`<h3>${i?'控え':'前衛'}</h3><div class="grid2">${g[side].filter(x=>x!==id).map(x=>thumb(get(x),move(side,x))).join('')}
 ${g[side].length<4&&!g[side].includes(id)?btn('ここに入れる',move(side),'green'):''}</div>`).join('')+`<p>${btn('お留守番にする',loc(u)==='お留守番'?null:move('home'))}</p>`,back);
}
function gear(id){
 const u=get(id),g=U.g;
 const change=k=>()=>{M.equip(g,u,k);update(()=>detail(id))};
 modal('もちもの ・ 1枠',`<p>いまは${u.gear?items[u.gear][0]:'手ぶら'}　${u.gear?btn('外す',change(null)):''}</p>`+
 Object.entries(items).filter(([,a])=>a.length===5).map(([k,[n,,d]])=>`<div class="line"><div>${n} ×${g.bag[k]}<small>${d}</small></div>${btn('持たせる',g.bag[k]?change(k):null)}</div>`).join(''),()=>detail(id));
}
function lineage(id,back){
 const u=get(id),go=i=>lineage(i,()=>lineage(id,back));
 const card=x=>x?btn(art(get(x).k)+`<span>${unitName(get(x))}<small>${S[get(x).k].name}</small></span>`,()=>go(x),'ancestor'):'<span></span>';
 modal('系譜図',`<div class="profile">${art(u.k)}<div>${name(u)}<small>${S[u.k].name} Lv.${u.lv}</small><small>＋${u.plus}</small></div></div>
 ${u.parents.length?`<small>親を押すと、さらにさかのぼれるよ。</small><div class="grid2 branches">${u.parents.map(x=>`<div>${card(x)}<div class="grid2 branches">${get(x).parents.map(card).join('')}</div></div>`).join('')}</div>`:'<p>ここが、この家系のはじまり。</p>'}`,back);
}
const nodeText=n=>typeof n.effect==='string'?skills[n.effect].desc+'・MP '+skills[n.effect].mp:'基本値とは別に加算';
function learn(id,sp={...get(id).sp},tab=Object.keys(sp)[0]){
 const u=get(id),t=trees[tab],left=total(u)-M.sum(Object.values(sp));
 const refresh=()=>learn(id,sp,tab);
 const add=n=>()=>{sp[tab]=Math.max(0,Math.min(t.max,sp[tab]+Math.min(n,left)));refresh()};
 modal('スキル ・ '+name(u),`<div class="row spread"><h3>残り ${left} / ${total(u)} SP</h3>${btn('振り直し',M.sum(Object.values(u.sp))&&U.g.money>=30?()=>ask('30こづかいで振り直す？','選んだツリーはそのまま。すべて未使用SPに戻すよ。',()=>{M.distribute(U.g,u,Object.fromEntries(Object.keys(sp).map(k=>[k,0])));update(()=>learn(id))},refresh):null)}</div>
 <small>振り直し 30こづかい　所持 ${U.g.money}</small><p></p>
 <div class="row">${Object.keys(sp).map(k=>btn(trees[k].name+' '+sp[k],()=>learn(id,sp,k),tab===k?'green':'')).join('')}</div>
 ${t?`<p>${t.name}　${sp[tab]} / ${t.max}</p><div class="row">
 ${btn('一つ戻す',sp[tab]>u.sp[tab]?add(-1):null)}${btn('＋1',left&&sp[tab]<t.max?add(1):null)}${btn('次の段階へ',left&&sp[tab]<t.max?add(t.nodes.find(n=>n.at>sp[tab]).at-sp[tab]):null,'green')}</div>
 ${t.nodes.map(n=>`<div class="line"><div>${n.at<=sp[tab]?'✓ ':''}${n.at} SP　${n.label}<small>${nodeText(n)}</small></div></div>`).join('')}`:'配合でツリーを選ぼう。'}
 <p>${btn('この配分で決定',left<free(u)?()=>{M.distribute(U.g,u,sp);update(()=>detail(id));U.sound('heal')}:null,'orange wide')}</p>
 ${btn('合成の組み合わせ',()=>merges(refresh))}`,()=>detail(id));
}
function merges(back){
 modal('スキル合成','<p>配合前に両方を最後まで習得すると、子の候補に加わるよ。同じ子が両方持っていても大丈夫。</p>'+Object.values(trees).filter(t=>t.needs.length).map(t=>`<div class="tech">${t.needs.map(k=>trees[k].name).join(' ＋ ')}<small>→ ${t.name}（${t.max} SP）</small></div>`).join(''),back);
}
function lab(pin='',target='',start=0,mode='all'){
 const g=U.g,again=()=>lab(pin,target,start,mode);
 const stock=Object.values(g.units).filter(u=>!u.lock);
 const plans=M.plans(g),all=M.search(g,pin),list=all.map(r=>target?{...r,results:r.results.filter(o=>o.out===target)}:r).filter(r=>r.results.length).filter(r=>(mode!=='ready'||r.ready)&&(mode!=='rare'||r.results.some(o=>o.kinds.some(s=>s==='特殊'||s==='四体'))));
 const ids=M.uniq(all.flatMap(r=>r.results.map(o=>o.out)));
 const block=(a,b,results,ready)=>`<article class="pair">
 <div class="crossing">${[a,b].map(u=>thumb(u,()=>detail(u.id),'<small>'+loc(u)+' #'+u.id.slice(1)+'</small>')).join('<b>＋</b>')}</div>
 <div class="products">${results.map(o=>btn(art(o.out)+`<span>${S[o.out].name}<small>${o.kinds.join('・')} ${g.got.includes(o.out)?'':'✦'}</small></span>`,ready?()=>outcome(a,b,o.out):null,'product')).join('')}</div>${!ready?'<small>両方をLv10まで育てよう</small>':''}</article>`;
 page('lab','配合のアトリエ',()=>`<div class="panel stack">
 <p>保護していないLv10以上のふたりから、ひとりの子へ。親は系譜に残るよ。✦ は未入手。候補を押して能力を比べよう。</p>
 <div class="row"><select aria-label="親で絞り込み" id="pin"><option value="">すべての親</option>${stock.map(u=>`<option value="${u.id}" ${pin===u.id?'selected':''}>${name(u)} Lv.${u.lv} ・${loc(u)} #${u.id.slice(1)}</option>`).join('')}</select>
 <select id="target" aria-label="子で絞り込み"><option value="">すべての子</option>${M.uniq([...ids,...(target?[target]:[])]).map(k=>`<option value="${k}" ${target===k?'selected':''}>${S[k].name}</option>`).join('')}</select>
 ${btn('合成表',()=>merges(close))}</div>
 <div class="row">${Object.entries({all:'すべて',ready:'今できる',rare:'特殊・四体',plan:'四体の準備 '+plans.length}).map(([v,t])=>btn(t,()=>lab(pin,target,0,v),v===mode?'green':'')).join('')}</div>
 ${mode==='plan'?'<small>全所持から検索。左の2体と右の2体を別々に配合し、中間の子をどちらもLv10まで育てて配合しよう。親の各組もLv10が必要。</small>'+plans.map(({r,chosen})=>`<div class="pair"><h3>${title(r.out)}</h3><div class="grid2">${[0,2].map(i=>`<div>${chosen.slice(i,i+2).map(u=>thumb(u,()=>detail(u.id),'#'+u.id.slice(1))).join('')}</div>`).join('')}</div></div>`).join('')+(plans.length?'':'まだ素材がそろっていないよ'):
 `<small>${list.length}組 ・ 同じ種と祖先種の組は高Lvを代表表示。親を指定すると相手は全個体を表示。</small><div class="pairs">${list.slice(start,start+32).map(r=>block(r.a,r.b,r.results,r.ready)).join('')||'該当する組はないよ。仲間を誘って、Lv10を目指そう！'}</div>${pager(start,list.length,i=>lab(pin,target,i,mode))}`}</div>`,null,g.part,again);
 U.$('#pin').onchange=e=>lab(e.target.value,'',0,mode);U.$('#target').onchange=e=>lab(pin,e.target.value,0,mode);
}
function outcome(a,b,k,learn=M.pool(a,b,k).slice(0,3)){
 const g=U.g,c=M.preview(g,a.id,b.id,k,learn),again=()=>outcome(a,b,k,learn);
 const choices=M.pool(a,b,k);
 const toggle=t=>{if(!learn.includes(t)&&learn.length===3){U.$('.choices').previousElementSibling.textContent='3枠選択中。まず緑のツリーを一つ外してね。';return}outcome(a,b,k,learn.includes(t)?learn.filter(x=>x!==t):[...learn,t])};
 function commit(){
  const kid=M.fuse(g,a.id,b.id,k,learn);save();U.sound('win');
  U.talk([[k,'ぽんっ！　'+S[k].name+' が仲間に加わった！\n＋'+kid.plus+'　未使用 '+total(kid)+' SP']],()=>{team();detail(kid.id)});
 }
 modal('配合のプレビュー',`<div class="profile">${art(k)}<div>${title(k)}<small>Lv.1　＋${c.plus}　上限 Lv.${limit(c)}</small><b>未使用 ${total(c)} SP</b><small>親の全SP（${total(a)} ＋ ${total(b)}）の半分</small></div></div>
 <h3>スキルを選ぼう　${learn.length}/3</h3><small>選ばなかった分もSPに含まれるよ。名前の横の＋は合成候補。</small>
 <div class="row choices">${choices.map(t=>btn((learn.includes(t)?'✓ ':'')+trees[t].name+(trees[t].needs.length?' ＋':''),()=>toggle(t),learn.includes(t)?'green':'')).join('')}</div>
 ${btn('この子に決める',learn.length?()=>ask('親ふたりは系譜に残ります',name(a)+' と '+name(b)+' は手持ちからいなくなり、'+S[k].name+' が仲間になるよ。もちものは返ってくるよ。',commit,again,'配合する'):null,'orange wide')}
 ${stats(c,true)}${dossier(k,c)}
 ${choices.map(t=>`<details><summary>${trees[t].name}</summary>${trees[t].nodes.map(n=>`<p>${n.at}　${n.label}<small>${nodeText(n)}</small></p>`).join('')}</details>`).join('')}`);
}
function dex(mode='known',filter=''){
 const g=U.g;
 const visible=k=>M.revealed(g,k);
 const list=Object.keys(S).filter(k=>(mode==='all'||(mode==='got'?g.got.includes(k):visible(k)))&&(!filter||visible(k)&&[S[k].name,S[k].family,S[k].rank].some(n=>n.includes(filter))));
 page('dex','もちめ図鑑',()=>`<div class="panel stack"><div class="row"><h3>仲間 ${g.got.length} / 117</h3>
 ${Object.entries({known:'見つけた',got:'仲間',all:'全ページ'}).map(([k,v])=>btn(v,()=>dex(k,filter),mode===k?'green':'')).join('')}
 <input id="word" value="${esc(filter)}" placeholder="名前・系統・ランク" aria-label="図鑑検索">${btn('検索',()=>dex(mode,U.$('#word').value))}</div>
 <small>顔を押すと特性・判明した配合が見られるよ。</small>
 <div class="album">${list.map(k=>visible(k)?btn(`<small>${k.slice(1)} ${g.got.includes(k)?'✓':''}</small>${art(k)}${S[k].name}`,()=>entry(k),'entry'):btn('<small>'+k.slice(1)+'</small>？<br>？？？？',null,'entry')).join('')}</div></div>`,null,g.part,()=>dex(mode,filter));
 U.$('#word').onkeydown=e=>{if(e.key==='Enter')dex(mode,e.target.value)};
}
function entry(k){
 const g=U.g,recipes=[...M.special,...M.normal].filter(r=>r.out===k&&M.known(g,r));
 const txt=r=>{
  if(r.needs)return (r.needs.length===4?'祖父母':'親')+'　'+r.needs.map(n=>S[n]?M.revealed(g,n)?S[n].name:'？？？？':n).join(' × ');
  const [a,b,rank]=r.id.split('|');return a+' × '+b+'　'+rank+(rank==='A'?'以上':'')+'基準';
 };
 const places=M.nodes.filter(n=>g.done.includes(n.id)&&n.pack?.some((s,i)=>s===k&&(i||!n.boss)&&M.canInvite(s)));
 modal(S[k].name,`<div class="profile">${art(k)}<div>${chip(S[k].rank)} ${g.got.includes(k)?'仲間にした':'未入手'}<small>${places.map(n=>n.name).join('、')}</small></div></div>
 ${dossier(k)}<h3>解明した配合</h3>${recipes.map(r=>`<p>${txt(r)}</p>`).join('')||'<small>まだ手がかりがないよ</small>'}
 <p>${btn('この子を配合で探す',()=>lab('',k),'green wide')}</p>`);
}
Object.assign(U,{team,detail,lab,dex,dossier,skillLine});
})();
