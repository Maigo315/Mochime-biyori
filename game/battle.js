(() => {
const M=Mochi,{species:S,skills,items,active,tag,buffs,recover,unit,assert,rank}=M;
const tactics=['おまかせ','がんがん','いのち大事','MP温存'];
const alive=xs=>xs.filter(u=>u.hp>0);
const low=xs=>alive(xs).sort((a,b)=>a.hp/a.stats[0]-b.hp/b.stats[0])[0];
const has=(u,t)=>u.traits.includes(t);
const cost=(u,skill)=>skill.mp?Math.max(1,skill.mp-Number(has(u,'k'))):0;
const canInvite=k=>S[k].acquisition!=='限定'&&(rank(k)<4||k==='m110');
function fighter(u,foe=false){
 return {...u,...buffs(u),foe,traits:active(u),status:{},asked:0,entered:false};
}
function begin(g,node,rematch=false){
 const foes=node.pack.map((k,i)=>{
  const u=fighter(unit('e'+i,k,node.lv),true);
  u.boss=!!node.boss&&i===0;
  u.wild=!u.boss&&canInvite(k);
  if(u.boss){
   u.hp=u.stats[0]=Math.floor(u.hp*node.boss);
   u.mp=999;u.traits=u.traits.filter(t=>t!=='b');
  }
  return u;
 });
 const b={turn:1,front:g.front.map(id=>fighter(g.units[id])),back:g.back.map(id=>fighter(g.units[id])),
  foes,log:[],joined:[],bag:{...g.bag},node,rematch,counts:{}};
 for(const u of Object.values(g.units))b.counts[u.k]=(b.counts[u.k]||0)+1;
 fill(b);return b;
}
function swap(b,x,y){
 const i=b.front.findIndex(u=>u.id===x),j=b.back.findIndex(u=>u.id===y);
 assert(!b.over&&i>=0&&j>=0&&b.back[j].hp>0);
 const u=b.back[j];
 if(!u.entered&&has(u,'l'))u.hp=Math.min(u.stats[0],u.hp+Math.ceil(u.stats[0]*.2));
 u.entered=true;b.back[j]=b.front[i];b.front[i]=u;
}
function fill(b){
 for(const u of b.front)if(!u.hp&&alive(b.back).length)swap(b,u.id,alive(b.back)[0].id);
}
function chance(b,u,jam=false){
 if(!u?.wild||!u.hp)return 0;
 if(b.node.id==='hello'&&!b.rematch)return 100;
 const count=(b.counts[u.k]||0)+b.joined.filter(m=>m.k===u.k).length;
 const lv=Math.max(...alive(b.front).map(m=>m.lv));
 return Math.min(100,Math.max(5,Math.floor((62-8*rank(u.k)+35*(1-u.hp/u.stats[0])+Math.min(10,lv-u.lv)+u.asked*15)/(1+.32*count)))+(jam?35:0));
}
const warning=b=>alive(b.foes).some(u=>u.boss)&&b.turn%3===0;
const charged={id:'gust',kind:'burst',attr:'風',power:172,mp:0,type:'魔法',name:'三時ぴったり大旋風',all:true};
function amount(b,u,v,s){
 const physical=s.type==='物理', [,,atk,,,wis]=u.stats;
 if(s.type==='回復')return (9+.53*wis)*s.power/100*(has(u,'h')?1.35:1);
 const def=(physical?v.stats[3]:(v.stats[5]+v.stats[3])/2)*(v.status.crack?.5:1);
 const power=physical?atk:wis;
 const raw=5+.58*power*(power+42)/(power+.64*def+42);
 return raw*s.power/100*(S[v.k].resist[s.attr]??1)*(u.status.up?1.35:1)
  *(v.status.guard?.3:1)*(v.status.wall?.65:1)*(has(v,'d')&&b.turn===1?.5:1)
  *(has(u,'f')&&b.turn===1?1.2:1)*(has(u,'c')&&u.hp<=u.stats[0]/2?1.35:1)*(u.foe?(u.boss?1.05:.83):1);
}
function decide(b,u){
 const party=alive(u.foe?b.foes:b.front),enemies=alive(u.foe?b.front:b.foes);
 if(u.boss&&warning(b))return {move:'gust'};
 const moves=u.moves.map(k=>skills[k]).filter(s=>cost(u,s)<=u.mp&&(!cost(u,s)||u.ai!=='MP温存'));
 const target=low(party);
 const heal=moves.find(s=>s.type==='回復'&&(s.all||party.filter(v=>v.hp<v.stats[0]*.7).length<2))||moves.find(s=>s.type==='回復');
 if(heal&&target&&target.hp<target.stats[0]*(u.ai==='いのち大事'?.83:u.ai==='がんがん'?.25:.57))return {move:heal.id,to:target.id};
 const wall=moves.find(s=>s.kind==='dome'),up=moves.find(s=>s.kind==='cheer');
 if(!u.foe&&warning(b)&&u.ai!=='がんがん'&&u.ai!=='MP温存'){
  if(wall&&!u.status.wall)return {move:wall.id};
  if(!u.status.wall&&(u.hp<u.stats[0]*.6||u.ai==='いのち大事'))return {move:'guard'};
 }
 if(up&&!u.status.up&&party.length>=2&&b.turn%3===1)return {move:up.id};
 if(wall&&u.foe&&party.length>=2&&b.turn===1)return {move:wall.id};
 let best=-1,cmd={move:'attack'};
 for(const s of moves.filter(s=>!s.ally))for(const v of enemies){
  const dmg=amount(b,u,v,s);
  const score=(s.all?enemies.reduce((n,e)=>n+Math.min(e.hp,amount(b,u,e,s)),0):Math.min(v.hp,dmg))
   +(dmg>=v.hp?9:0)+(s.kind==='smash'&&!v.status.crack?6:0)-cost(u,s)*.48;
  if(score>best){best=score;cmd={move:s.id,to:v.id}}
 }
 return cmd;
}
function round(b,orders={},random=Math.random){
 assert(!b.over);
 const events=[],all=[...b.front,...b.foes],living=alive(all);
 function note(u,msg,hits=[]){
  const e={id:u.id,msg,hits,snapshot:all.map(m=>[m.id,m.hp,m.mp,{...m.status}])};
  b.log.push(msg);events.push(e);
 }
 const queue=living.map(u=>{
  const cmd=(!u.foe&&orders[u.id])||decide(b,u);
  const s=cmd.move==='gust'?charged:skills[cmd.move];
  const priority=cmd.invite||cmd.item?3:['guard','dome','cheer'].includes(s?.kind)?2:s?.kind==='rush'?1:0;
  const speed=u.stats[4]*(u.status.slow?.5:1)*(has(u,'f')&&b.turn===1?2:1);
  return {u,cmd,s,order:priority*1e6+speed+random()};
 }).sort((a,c)=>c.order-a.order);
 for(const {u,cmd,s} of queue){
  if(!u.hp||!alive(b.front).length||!alive(b.foes).length)continue;
  if(u.status.nap){note(u,tag(u)+' は夢のなか…');continue}
  const friends=alive(u.foe?b.foes:b.front),enemies=alive(u.foe?b.front:b.foes);
  if(cmd.invite){
   const v=enemies.find(m=>m.id===cmd.invite);
   if(!v?.wild){note(u,'おすそわけの相手はもういない…');continue}
   const jam=!!(cmd.jam&&b.bag.jam);
   if(jam)b.bag.jam--;
   if(random()*100<chance(b,v,jam)){
    b.joined.push(v);v.hp=0;note(u,tag(v)+' とおやつの約束をした！',[[v.id,'仲間！']]);
   }else{v.asked++;note(u,tag(v)+' は迷っている。次は誘いやすい！')}
   continue;
  }
  if(cmd.item){
   const v=friends.find(m=>m.id===cmd.to)||low(friends);
   if(!b.bag[cmd.item]){note(u,'どうぐが切れていた…');continue}
   b.bag[cmd.item]--;
   if(cmd.item==='tea')v.mp=Math.min(v.stats[1],v.mp+24);
   else{
    v.hp=Math.min(v.stats[0],v.hp+(cmd.item==='bun'?80:30));
    if(cmd.item==='salt')clean(v);
   }
   note(u,tag(u)+' → '+tag(v)+' に'+items[cmd.item][0],[[v.id,'回復']]);continue;
  }
  const valid=s===charged||u.moves.includes(s.id)&&u.mp>=cost(u,s);
  assert(valid);
  u.mp-=cost(u,s);
  const pool=s.ally?friends:enemies;
  const targets=s.kind==='guard'?[u]:s.all?pool:[pool.find(m=>m.id===cmd.to)||low(pool)];
  const hits=[];
  for(const v of targets){
   if(s.kind==='guard'){v.status.guard=1;v.mp=Math.min(v.stats[1],v.mp+3);hits.push([v.id,'防御']);continue}
   if(s.type==='補助'){v.status[s.kind==='dome'?'wall':'up']=2;hits.push([v.id,s.kind==='dome'?'まく':'気合']);continue}
   let n=amount(b,u,v,s);
   if(s.type==='回復'){
    if(s.kind==='cure')clean(v);
    n=Math.min(v.stats[0]-v.hp,Math.round(n));v.hp+=n;hits.push([v.id,'＋'+n]);continue;
   }
   const crit=random()< (has(u,'i')?.16:.04);
   n=Math.round(n*(crit?1.5:1)*(.93+.14*random()));
   n=Math.min(n,v.hp-Number(has(v,'j')&&v.hp===v.stats[0]));
   v.hp-=n;
   const drain=(s.kind==='sip'?.5:0)+(has(u,'e')?.15:0);
   u.hp=Math.min(u.stats[0],u.hp+Math.floor(n*drain));
   let result=(crit?'会心 ':S[v.k].resist[s.attr]===1.5?'弱点 ':'')+'−'+n;
   const status={smash:['crack',.8],lull:['nap',.55],glue:['slow',.75],toxin:['poison',.85]}[s.kind];
   if(status&&v.hp){
    const [key,rate]=status;
    const p=rate*(S[v.k].resist[key]??1)*(v.boss?(key==='nap'?0:.6):1)*(has(v,'g')?.5:1);
    if(random()<p&&!v.status[key]){
     const after=queue.findIndex(q=>q.u===v)>queue.findIndex(q=>q.u===u);
     v.status[key]=key==='nap'?(after?1:2):key==='crack'?2:3;
     result+=' '+M.states[key];
    }
   }
   hits.push([v.id,result]);
  }
  note(u,tag(u)+' の '+s.name+'！ '+hits.map(([id,n])=>tag(all.find(m=>m.id===id))+' '+n).join('、'),hits);
 }
 for(const u of alive(all)){
  if(u.status.poison){
   const n=Math.min(u.hp,Math.ceil(u.stats[0]*(u.boss?.035:.11)));u.hp-=n;
   note(u,tag(u)+' は食あたりで '+n+' ダメージ',[[u.id,'−'+n]]);
  }
  if(u.hp&&has(u,'a'))u.mp=Math.min(u.stats[1],u.mp+2);
  if(u.hp&&has(u,'b'))u.hp=Math.min(u.stats[0],u.hp+Math.ceil(u.stats[0]*.05));
  for(const k of Object.keys(u.status))if(--u.status[k]<=0)delete u.status[k];
 }
 fill(b);b.turn++;
 b.over=!alive(b.front).length?'lose':!alive(b.foes).length?'win':null;
 return events;
}
function clean(v){for(const k of ['crack','slow','nap','poison'])delete v.status[k]}
function settle(g,b,random=Math.random){
 assert(b.over&&!b.paid);b.paid=true;
 g.bag=b.bag;
 for(const u of [...b.front,...b.back]){
  const m=g.units[u.id];m.hp=u.hp;m.mp=u.mp;m.ai=u.ai;
 }
 g.seen=M.uniq([...g.seen,...b.foes.map(u=>u.k)]);
 const result={newbies:[],ups:[],money:0,xp:0};
 if(b.over==='win'){
  const xp=result.xp=b.node.xp;
  result.money=Math.round(xp/4)+4;g.money+=result.money;
  result.ups=M.award(g,xp,b.front.map(u=>u.id));
  const v=b.foes.find(m=>m.wild&&!b.joined.includes(m)&&random()<.19*chance(b,{...m,hp:1})/100);
  if(v){b.joined.push(v);result.followed=v.k}
 }
 for(const v of b.joined){
  const m=M.put(g,unit(M.uniqueId(g),v.k,v.lv));result.newbies.push(m.id);
 }
 if(b.over==='lose'){result.money=-Math.ceil(g.money/2);g.money+=result.money}
 for(const m of Object.values(g.units))recover(m,b.over==='lose'?1:.24);
 return result;
}
Object.assign(M,{tactics,alive,cost,canInvite,begin,swap,chance,warning,decide,round,settle});
})();
