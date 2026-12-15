(() => {
const M=Mochi,{species:S,assert,uniq,byId,items}=M;
const int=(n,cap=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=cap;
function list(arr,ok,max=Infinity){
 assert(Array.isArray(arr)&&arr.length<=max&&uniq(arr).length===arr.length&&arr.every(ok));
}
const plain=o=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.getPrototypeOf(o)===Object.prototype;
const key=(obj,id)=>typeof id==='string'&&Object.hasOwn(obj,id);
const records=new Map([...M.special,...M.normal].map(r=>[r.id,r]));
function validate(g){
 assert(plain(g)&&g.version===1&&g.area==='hill','この版では読めない記録です');
 assert(plain(g.units)&&plain(g.history)&&plain(g.bag)&&int(g.money)&&int(g.next)&&[1,2,3].includes(g.speed));
 assert(Object.keys(g.bag).length===Object.keys(items).length);
 for(const id in items)assert(int(g.bag[id]));
 for(const side of ['front','back'])list(g[side],id=>key(g.units,id),4);
 assert(g.front.length&&!g.front.some(id=>g.back.includes(id)));
 list(g.flags,f=>typeof f==='string'&&(/^scrap[0-3]$/.test(f)&&(!+f.at(-1)||g.done.includes('chime'+f.at(-1)))||M.errands.some(e=>e.id===f&&g.done.includes(e.at))));
 list(g.done,id=>key(byId,id));
 assert(g.done.every(id=>M.available(g,byId[id]))&&int(g.part,3)&&(!g.part||g.done.includes('chime'+g.part)));
 list(g.learned,id=>records.has(id)&&M.open(g,records.get(id)));
 list(g.seen,k=>key(S,k)&&M.open(g,S[k]));
 list(g.got,k=>key(S,k)&&M.open(g,S[k]));
 const used=new Set(),current=Object.values(g.units),old=Object.values(g.history);
 assert(old.length+current.length===g.next-1);
 const got=new Set(g.got);
 // Records have strictly increasing keys. Every ancestor must have exactly one consumer.
 for(let n=1;n<g.next;n++){
  const id='u'+n,u=g.units[id]||g.history[id];
  assert(plain(u)&&u.id===id&&got.has(u.k)&&typeof u.nick==='string'&&u.nick.length<=32);
  assert(typeof u.plus==='string'&&/^(0|[1-9][0-9]*)$/.test(u.plus)&&int(u.lv,M.limit(u))&&u.lv>=1&&int(u.xp,M.needed(u)-1));
  assert(typeof u.lock==='boolean'&&M.tactics.includes(u.ai)&&int(u.bonus)&&(u.gear===null||key(items,u.gear)&&items[u.gear].length===5));
  assert(Array.isArray(u.inherit)&&u.inherit.length===6&&u.inherit.every(v=>int(v)));
  assert(plain(u.sp)&&Object.keys(u.sp).length<=3);
  for(const [t,p] of Object.entries(u.sp))assert(key(M.trees,t)&&int(p,M.trees[t].max));
  assert(M.free(u)>=0);
  const {stats}=M.buffs(u);
  assert(int(u.hp,stats[0])&&u.hp>0&&int(u.mp,stats[1]));
  list(u.parents,p=>key(g.history,p)&&Number(p.slice(1))<n,2);
  let choices=S[u.k].trees;
  if(u.parents.length){
   assert(u.parents.length===2);
   for(const p of u.parents){assert(!used.has(p));used.add(p)}
   const [a,b]=u.parents.map(p=>g.history[p]);
   assert(a.lv>=10&&b.lv>=10&&M.options(g,a,b).some(o=>o.out===u.k));
   const child=M.birth(a,b,M.unit(id,u.k));
   assert(u.plus===child.plus&&u.bonus===child.bonus&&u.inherit.every((v,i)=>v===child.inherit[i]));
   choices=M.pool(a,b,u.k);
  }else assert(M.canInvite(u.k)&&u.plus==='0'&&u.bonus===0&&u.inherit.every(v=>v===0));
  assert(Object.keys(u.sp).every(t=>choices.includes(t)));
 }
 assert(used.size===old.length&&uniq([...current,...old].map(u=>u.k)).length===g.got.length);
 return g;
}
const saveKey='mochime-biyori.v1';
function load(text){return validate(JSON.parse(text))}
function store(g){localStorage.setItem(saveKey,JSON.stringify(g))}
function restore(text){
 const g=load(text),previous=localStorage.getItem(saveKey);
 if(previous)localStorage.setItem(saveKey+'.previous',previous);
 store(g);return g;
}
Object.assign(M,{load,store,restore,saveKey,validate});
})();
