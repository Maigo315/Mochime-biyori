(() => {
const M=Mochi, {species:S,trees,items,normal,special}=M;
const ranks=['D','C','B','A','S','SS'];
const rank=k=>ranks.indexOf(S[k].rank);
const uniq=a=>[...new Set(a)];
const sum=a=>a.reduce((x,y)=>x+y,0);
const assert=(ok,msg='記録の内容を確認できません')=>{if(!ok) throw Error(msg)};
const plus=u=>Number(BigInt(u.plus)>99n?99n:u.plus);
const limit=u=>plus(u)>=50?99:plus(u)>=25?75:plus(u)>=10?50:30;
function interpolate(x,points,scale=1,den=1){
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[c,d]=points[i];
  if(x<=c)return Math.floor(scale*(b*(c-x)+d*(x-a))/((c-a)*den));
 }
 throw Error('育成値の範囲外');
}
const caps=u=>S[u.k].caps.map(v=>interpolate(plus(u),[[0,50],[10,65],[25,80],[50,90],[75,95],[99,100]],v,100));
const earned=lv=>interpolate(lv,[[1,0],[10,15],[30,40],[50,65],[75,90],[99,120]]);
const total=u=>u.bonus+earned(u.lv);
const free=u=>total(u)-sum(Object.values(u.sp));
const needed=u=>Math.floor((10+4*u.lv+Math.floor(u.lv*u.lv/8))*S[u.k].rate/100);
const active=u=>S[u.k].traits.slice(0,1+Number(plus(u)>=25)+Number(plus(u)>=50));
const tag=u=>u.nick||S[u.k].name;
const uniqueId=g=>'u'+g.next;
const growth={早:[340,560,775],普:[267,510,762],晩:[215,452,726]};
function base(u){
 const s=S[u.k], maxima=caps(u), [x,y,z]=growth[s.curve];
 return s.start.map((v,i)=>Math.min(maxima[i],v+u.inherit[i]+interpolate(u.lv,[[1,0],[30,x],[50,y],[75,z],[99,1000]],s.caps[i]-v,1000)));
}
function buffs(u){
 const stats=base(u), moves=['attack',S[u.k].sig,'guard'];
 for(const [id,p] of Object.entries(u.sp))
  for(const {at,effect} of trees[id].nodes)if(p>=at){
   if(typeof effect==='string')moves.push(effect);
   else stats[effect[0]]+=effect[1];
  }
 if(u.gear){const [,,,i,v]=items[u.gear];stats[i]+=v}
 return {stats,moves};
}
function recover(u,ratio=1){
 const {stats:[hp,mp]}=buffs(u);
 u.hp=Math.min(hp,(u.hp||0)+Math.ceil(hp*ratio));
 u.mp=Math.min(mp,(u.mp||0)+Math.ceil(mp*ratio));
 return u;
}
function unit(id,k,lv=1,learn=S[k].trees){
 return recover({id,k,lv,nick:'',lock:false,gear:null,plus:'0',parents:[],bonus:0,xp:0,
  sp:Object.fromEntries(learn.map(t=>[t,0])),inherit:[0,0,0,0,0,0],ai:'おまかせ'});
}
function gain(u,xp){
 const cap=limit(u), before=u.lv;
 u.xp+=xp;
 while(u.lv<cap&&u.xp>=needed(u)){
  u.xp-=needed(u); u.lv++;
 }
 if(u.lv===cap)u.xp=0;
 if(before!==u.lv)recover(u);
 return u.lv-before;
}
function award(g,xp,front=g.front){
 const ups=[];
 for(const u of Object.values(g.units)){
  const n=gain(u,Math.floor(xp*(front.includes(u.id)?1:(g.back.includes(u.id)||g.front.includes(u.id))?.5:.25)));
  if(n)ups.push([u.id,n]);
 }
 return ups;
}
function put(g,u){
 assert(!g.units[u.id]&&!g.history[u.id]&&u.id===uniqueId(g));
 g.next++;g.units[u.id]=u;
 if(g.front.length<4)g.front.push(u.id);
 else if(g.back.length<4)g.back.push(u.id);
 if(!g.got.includes(u.k))g.got.push(u.k);
 return u;
}
function fresh(){
 const g={version:1,next:1,units:{},history:{},front:[],back:[],got:[],seen:[],learned:[],flags:[],done:[],area:'hill',part:0,money:60,
  bag:{...Object.fromEntries(Object.keys(items).map(k=>[k,0])),bun:4,tea:2,jam:3},speed:1};
 put(g,unit('u1','m001'));return g;
}
function equip(g,u,key){
 assert(!key||(items[key]?.length===5&&g.bag[key]>0));
 if(u.gear)g.bag[u.gear]++;
 u.gear=key;
 if(key)g.bag[key]--;
 recover(u,0);
}
function distribute(g,u,sp){
 assert(Object.keys(sp).length===Object.keys(u.sp).length);
 const reset=Object.keys(u.sp).some(t=>sp[t]<u.sp[t]);
 for(const [k,n] of Object.entries(sp))assert(Object.hasOwn(u.sp,k)&&Number.isInteger(n)&&n>=0&&n<=trees[k].max);
 assert(sum(Object.values(sp))<=total(u));
 if(reset){assert(g.money>=30,'こづかいが足りないよ');g.money-=30}
 u.sp={...sp};recover(u,0);
}
function arrange(g,id,where,other){
 const f=g.front.filter(x=>x!==id),b=g.back.filter(x=>x!==id);
 assert(g.units[id]&&['front','back','home'].includes(where));
 if(where!=='home'){
  const dst=where==='front'?f:b;
  if(other){
   assert(dst.includes(other));
   dst.splice(dst.indexOf(other),1,id);
   if(g.front.includes(id))f.push(other);
   if(g.back.includes(id))b.push(other);
  }else dst.push(id);
 }
 assert(f.length&&f.length<=4&&b.length<=4,'前衛を1〜4体、控えを4体までにしてね');
 g.front=f;g.back=b;
}
const lookup=Object.fromEntries(normal.map(r=>[r.id,r.out]));
const normalKey=(a,b)=>[...[S[a].family,S[b].family].sort(),ranks[Math.min(3,Math.max(rank(a),rank(b)))]].join('|');
const open=(g,r)=>!r.unlock||g.flags.includes(r.unlock);
function match(needs,keys){
 if(needs.length!==keys.length)return false;
 const left=keys.slice();
 for(const n of needs){
  const i=left.findIndex(k=>k===n||S[k].family===n);
  if(i<0)return false;
  left.splice(i,1);
 }
 return true;
}
const two=special.filter(r=>r.needs.length===2),four=special.filter(r=>r.needs.length===4);
const pairs=new Map();
function options(g,a,b){
 if(!a||!b||a===b||a.id===b.id||a.lock||b.lock)return [];
 const keys=[a.k,b.k],cached=keys.slice().sort().join('/');
 if(!pairs.has(cached)){
  const id=normalKey(...keys);
  pairs.set(cached,[{out:lookup[id],id,kind:'通常'},...two.filter(r=>match(r.needs,keys)).map(r=>({...r,kind:'特殊'}))]);
 }
 const relatives=[...a.parents,...b.parents].map(id=>g.history[id]?.k);
 const list=[...pairs.get(cached)];
 if(relatives.length===4&&relatives.every(Boolean))
  list.push(...four.filter(r=>match(r.needs,relatives)).map(r=>({...r,kind:'四体'})));
 list.push(...keys.map(out=>({out,kind:'同種'})));
 const result=new Map();
 for(const r of list)if(open(g,r)&&open(g,S[r.out])){
  if(!result.has(r.out))result.set(r.out,{out:r.out,kinds:[],ids:[]});
  const o=result.get(r.out);
  if(!o.kinds.includes(r.kind))o.kinds.push(r.kind);
  if(r.id)o.ids.push(r.id);
 }
 return [...result.values()];
}
// The search chooses a representative for interchangeable pairs. A pinned individual always takes precedence.
function search(g,pin='',target=''){
 const groups=new Map(),list=[];
 for(const u of Object.values(g.units))if(!u.lock&&u.id!==pin){
  const key=pin?u.id:[u.k,...u.parents.map(id=>g.history[id].k).sort()].join('/');
  if(!groups.has(key))groups.set(key,[]);
  const sample=groups.get(key);
  sample.push(u);sample.sort((a,b)=>b.lv-a.lv);sample.splice(2);
 }
 const members=[...groups.values()];
 for(const [i,[a]] of (pin?[[g.units[pin]]]:members).entries()){
  for(let j=pin?0:i;j<members.length;j++){
   const b=members[j][!pin&&i===j?1:0];
   const results=options(g,a,b).filter(o=>!target||o.out===target);
   if(results.length)list.push({a,b,results,ready:a.lv>=10&&b.lv>=10});
  }
 }
 return list.sort((a,b)=>Number(b.ready)-Number(a.ready)||b.results.length-a.results.length);
}
function plans(g){
 const stock=Object.values(g.units).filter(u=>!u.lock).sort((a,b)=>b.lv-a.lv);
 return four.filter(r=>open(g,r)).flatMap(r=>{
  const chosen=[];
  for(const k of r.needs){
   const u=stock.find(m=>!chosen.includes(m)&&(m.k===k||S[m.k].family===k));
   if(!u)return [];
   chosen.push(u);
  }
  return [{r,chosen}];
 });
}
function pool(a,b,k){
 const completed=new Set([a,b].flatMap(u=>Object.keys(u.sp).filter(id=>u.sp[id]===trees[id].max)));
 const merges=Object.values(trees).filter(t=>t.needs.length&&t.needs.every(x=>completed.has(x))).map(t=>t.id);
 return uniq([...S[k].trees,...Object.keys(a.sp),...Object.keys(b.sp),...merges]);
}
function birth(a,b,child){
 const add=1+Math.min(4,Math.floor((a.lv+b.lv-20)/20))*5;
 child.plus=String(BigInt(a.plus)+BigInt(b.plus)+BigInt(add));
 child.parents=[a.id,b.id];child.bonus=Math.floor((total(a)+total(b))/2);
 const other=base(b);
 child.inherit=base(a).map((v,i)=>Math.floor((v+other[i])/4));
 return recover(child);
}
function preview(g,x,y,k,learn){
 const a=g.units[x],b=g.units[y];
 assert(a&&b&&a.lv>=10&&b.lv>=10&&options(g,a,b).some(r=>r.out===k),'配合条件を確認してね');
 const choices=pool(a,b,k);
 learn??=choices.slice(0,3);
 assert(learn.length<=3&&uniq(learn).length===learn.length&&learn.every(t=>choices.includes(t)));
 return birth(a,b,unit(uniqueId(g),k,1,learn));
}
function fuse(g,x,y,k,learn){
 const child=preview(g,x,y,k,learn);
 const a=g.units[x],b=g.units[y];
 const known=options(g,a,b).flatMap(o=>o.ids);
 const rows=['front','back'];
 const to=rows.find(side=>g[side].some(id=>child.parents.includes(id)));
 for(const side of rows)g[side]=g[side].filter(id=>!child.parents.includes(id));
 for(const p of [a,b]){
  if(p.gear)g.bag[p.gear]++;
  g.history[p.id]=p;delete g.units[p.id];
 }
 g.learned=uniq([...g.learned,...known]);
 if(to==='back'&&g.front.length<4){
  g.back.push(child.id);g.next++;g.units[child.id]=child;g.got=uniq([...g.got,k]);return child;
 }
 put(g,child);
 if(to==='front'&&g.front.length<4&&g.back.length)g.front.push(g.back.shift());
 return child;
}
Object.assign(M,{ranks,rank,uniq,sum,assert,plus,limit,caps,earned,total,free,needed,active,base,buffs,recover,tag,unit,gain,award,put,fresh,equip,distribute,arrange,
 lookup,normalKey,match,open,options,search,plans,pool,birth,preview,fuse,uniqueId});
})();
