(() => {
const M=Mochi;
const chapters=['ふたばの原','ひつじ雲の谷','風車の麦畑','空に近い丘'];
const intro=[
 ['m001','あ。きみ、きょうも来てくれたんだ。\nもうすぐ三時だよ。お皿、何枚いる？'],
 ['m034','そこまでだ、もちめども！\nもちめとはちがう、とがったぼくが……'],
 ['m034','世界じゅうの「おやつの時間」を、いただいた！'],
 ['m001','……二時五十九分。\n……二時六十分。……二時六十一分？'],
 ['m034','ふっふっふ。もう、だれも三時には集まれまい！\n……いちごプリンは、しまっといてね。'],
 ['m001','とげめ、丘の方へ行っちゃった。\nねえ、きみ。いっしょに三時をさがしに行こうよ。']
];
const nodes=[];
const k=n=>'m'+String(n).padStart(3,'0');
function spot(id,name,req,story,prize={},extra={}){
 const part=Math.floor(nodes.length/7);
 const n={id,name,part,req:req?req.split(' '):[],story,prize,...extra};
 nodes.push(n);return n;
}
function fight(id,name,req,lv,pack,xp,story,after,prize={},boss=0,extra={}){
 return spot(id,name,req,story,prize,{lv,pack:pack.map(k),xp,after,boss,...extra});
}
function puzzle(id,name,req,story,buttons,answer,after,prize,extra={}){
 spot(id,name,req,story,prize,{buttons:buttons.split(' '),answer,after,...extra});
}
const side={side:true};
fight('hello','たんぽぽ坂','',1,[6],35,
 [[1,'あっ、ぴよもちめ。おなかが鳴ってる。\n「おすそわけ」で仲間に誘おう。今なら必ず来てくれるよ。']],
 [[6,'ぴ！　おやつの時間、ごと、とられたの？\nこの先の郵便屋さんなら何か見たかも。'],
 [1,'「なかま」でぼくを選ぶと、SPを使って技を覚えられるよ。次は風のポストへ！']],{bun:2});
spot('post','風のポスト','hello',[[10,'お手紙です。「三時の鐘は、おやすみします」\n差出人は……三時の鐘。筆圧が強いね。'],
 [1,'丘の上の鐘だ！　鳴らせば三時が戻るかな？'],
 [10,'山道を開くには、道中にある小さな風鈴を三つ鳴らしてね。まずは丸太橋の向こう。']],{jam:2});
fight('grove','花のかくれ道','post',3,[12,10],51,[[12,'しーっ。うさぎとかくれんぼ中なの。\n……あれ、いま、わたしが鬼？']],
 [[10,'見つかっちゃった！　足音を消すつもりで、ひもをほどいてたの。']],{ribbon:1},0,side);
fight('bridge','ころころ丸太橋','post',2,[4,1],58,[[4,'わたしたちの中に一本だけ丸太がまざっています。\n正解は足元！']],
 [[1,'ふう。落ちるかと思った。左の石段に、木の実がいくつか転がってるね。']],{tea:1});
puzzle('seeds','木の実の石段','bridge',[[13,'ぼくは埋まってるだけ。ここは数の階段。\nどんぐりを一つ、次はその倍、最後はさらにその倍置いて。']],
 'ふたつ よっつ ひとつ','201',[[13,'階段が下がった！　ぼくは相対的に出てきた！']],{hat:1,money:22},side);
fight('buds','芽吹きのひろば','bridge',4,[13,12],72,[[13,'根っこにつまずいた？　それ、わたしの足。\nひび割れで守りを崩して、回復役からどうぞ。']],
 [[12,'風鈴に、みどりの芽が絡まってる。風が吹く順にゆらしてね。']],{jam:1});
puzzle('chime1','若葉の風鈴','buds',[[1,'土の下から伸びてきて、双葉を開いて、花が咲く。\nその順に触れてみよう。']],
 'ふたば 花 たね','201',[[1,'ちりん。……風が、ひつじのにおいになった！'],
 [10,'次はひつじ雲の谷。ここから先も、いつでもおうちに戻って休めるよ。']],{money:38,tea:2},{bell:true});
fight('wool','毛糸のこみち','chime1',5,[7,6],85,[[7,'ひつじを数えすぎて、何匹目が自分かわからない……。\n眠ってしまったら、おきよめ塩だよ。']],
 [[7,'長い耳の郵便屋さんが、谷にお手紙を落としたよ。風車宛てだって。']],{salt:2});
fight('pond','空うつしの池','wool',6,[8,16],98,[[8,'ぼくら、きのうの集合時間に向かってるところ。\n背中に乗ってく？']],
 [[16,'水に映った鐘、逆さまだ。音まで逆さまになっちゃうかな。']],{jam:2},0,side);
puzzle('mail','宛先のない手紙','pond',[[10,'切手がはがれちゃった。封筒の裏に「この池は鏡です」だって。\n水面に映った暗号は、右・左・左。左右を反対にして押してね。']],
 '左 右','011',[[10,'ありがとう。中身は風車のお給料、風一か月ぶん！\n封筒に残った風は、この水筒に入れたよ。']],{flask:1},side);
fight('mush','きのこの背比べ','wool',6,[11,11,2],112,[[11,'食べられないよ。こっちのきのこも。\nピンクの子は……もっと食べられないよ！']],
 [[2,'食あたりは、何もしなくても少しずつ痛いよ。「おきよめ塩」を忘れずにね。']],{salt:2,bun:2});
spot('oven','石のかまど','mush',[[15,'石の上にも三時。ここでひと休みしていきな。\nLv10以上のふたりは、おうちで「配合」できるよ。'],
 [15,'親ふたりは旅を終えて、かわりに強さを受け継いだ子が来る。ふたりを残したいときは鍵をかけてな。'],
 [15,'たとえば、もちめとマテリアル系で角のある子。\nひつじもちめ同士で、すごくねむい子さ。']],{spoon:1},{rest:true,hints:['m005','m026']});
fight('keeper','雲の番をする石','oven',9,[15,7,4],152,[[15,'この先は風が強いぞ。吹き飛ばされないか試そう！\n3の倍数のターンは大旋風。「まるくなる」でしのげ。']],
 [[15,'合格だ。おっと、風鈴を枕にしてた。']],{money:32,jam:2},2.8);
puzzle('chime2','ねむりの風鈴','keeper',[[7,'ひつじが……いっぴき、にひき、ねむい。\n鈴はその反対の順で。すぅ。']],
 'いっぴき にひき ねむい','210',[[1,'ちりりん。あっ、あの雲。きれいにたたまれてる。'],
 [7,'いま起きたからね。次は麦畑だよ。']],{money:40,tea:2},{bell:true});
fight('field','パンの香る畑','chime2',10,[23,21,9],145,[[23,'パンの香りにあこがれて、麦畑に引っ越しました。\nまだお米です。']],
 [[21,'風車が動かないから、粉がひけなくて。焼くものがないと、じぶんを焼いちゃうよ。']],{bun:3});
fight('den','きつねの抜け穴','field',11,[9,3,9],170,[[9,'きつねが二匹、影はひとつ。どっちの影かな？']],
 [[3,'どっちのでもないです。']],{book:1},0,side);
puzzle('flour','粉まみれの足跡','den',[[17,'穴から出た足跡は 小・大・小・小。\n犯人が後ろ歩きで帰ったとき、踏んだ順に並べてみて。']],
 '大 小','1101',[[17,'ぴったり重なった！　ところで私、足跡を彫るのが趣味なんです。']],{pillow:1,money:46},side);
fight('mill','風車の台所','field',12,[17,15,8],185,[[17,'水車なら水で動く。風車なら？\n……そう、やる気！']],
 [[17,'ごめん、やっぱり風だった。歯車を合わせてくれる？']],{jam:2});
puzzle('cog','うそつき歯車','mill',[[17,'となり合った歯車は、必ず逆向きに回るよ。\nいちばん左が右回り。そこから四つ、順番にね。']],
 '左回り 右回り','1010',[[1,'ごとん、ごとん。挽きたての小麦……くしゅん！'],
 [17,'粉をかぶると白くなる。でも、しろもちめとはちょっとちがう。']],{tea:2,money:24},{rest:true});
fight('flock','羽根の上の巣','cog',13,[35,14,6],225,[[35,'回るおうちも住んでみれば……酔う！\n止めて、止めてーっ！']],
 [[35,'巣は屋根にお引っ越し。余った羽根を風鈴につけておくね。']],{jam:2},4.6);
puzzle('chime3','こむぎの風鈴','flock',[[35,'羽根が上から時計回りに、一周する直前まで。\n四つの音を鳴らしてみて。']],
 '下 左 上 右','2301',[[1,'ちりりりん！　三つの音がそろった。'],
 [34,'……もう来たの？　べつに、待ってたわけじゃない。\n山頂の鐘には、絶対に、近づくなよ！']],{money:60},{bell:true});
fight('pass','ひゅるり峠','chime3',13,[14,10,35],220,[[14,'風に乗ってきた紙きれに、「立入きんし」の文字。\n裏には……プリンの絵？']],
 [[1,'風が強いね。空の近くって、雲の味がする。']],{salt:3,tea:2});
fight('fairy','虹の水たまり','pass',14,[27,12,2],236,[[27,'雨も降っていないのに虹が出る。\nそんな日は、思いきっておひさまを洗うの。']],
 [[27,'もちめとわたしで、葉っぱが四枚の子。\n普通のもちめが四体、祖父母の代に並んでも会えるよ。']],{jam:3},0,{...side,hints:['m040']});
fight('moon','まひるのお月見','fairy',17,[26,22,7,13],300,[[26,'お月さまが昇るまで、お昼寝のお稽古中。\nきみもまざる？']],
 [[22,'寝言でケーキを注文しちゃった。いちごはそっちのプリンにどうぞ。']],{money:88,book:1},0,{...side,hints:['m051']});
fight('wolf','風見の門','pass',15,[36,24,15,14],255,[[36,'鐘のロープに、とげとげの結び目がある。\nほどく前に、ひとつ勝負だ。']],
 [[36,'風には土。あらしの真ん中には静かな場所がある。\n守るターンと攻めるターンを分けてみろ。']],{bun:4,tea:2});
spot('roost','鐘守のベンチ','wolf',[[34,'……三時になると、きみたちはいつも集まる。\nぼくはもちめじゃないから、行かないんだ。'],
 [1,'椅子、ひとつ余ってるよ。きみのぶん。'],
 [34,'い、いらない！　その鐘だってもう鳴らないからな！'],
 [1,'雲の中で、何かが大きく息をすった。\nいったん休もう。大旋風は「わざ」のまるくなるで防げるよ。']],{jam:2},{rest:true});
fight('summit','三時の鐘楼','roost',16,[91,14,7],360,[[91,'ゴォォォ……。'],
 [1,'あらしもちめが、鐘の中で息を止めてる！\n三つ数えると、がまんできなくなるみたい。']],
 [[91,'ぷはああっ！　「三時まで息を止めてて」って言われたの。\nねえ、いま何時？'],
 [1,'二時……八百五十六分。']],
 {money:120},9.2);
spot('finale','ひとつめの音','summit',[[1,'せーのっ。'],
 [91,'かああぁぁん……。'],
 [1,'あ。お皿が、ひとりでに並びはじめた！\nでも時計は、まだ二時のまま。'],
 [10,'速達でーす。波の音がする貝がらと、お手紙です。'],
 [34,'「追ってくるな。あと、プリンは冷やしておくこと。」'],
 [1,'ふふ。お皿はこのままにしとこう。\nとがったあの子のぶんも、ひとつ。']],{jam:4},{rest:true});
for(const n of nodes)for(const lines of [n.story,n.after])if(lines)for(const line of lines)line[0]=k(line[0]);
const byId=Object.fromEntries(nodes.map(n=>[n.id,n]));
const available=(g,n)=>n.req.every(id=>g.done.includes(id));
function finish(g,n){
 M.assert(available(g,n));if(g.done.includes(n.id))return;
 g.done.push(n.id);
 for(const [id,count] of Object.entries(n.prize))if(id==='money')g.money+=count;else g.bag[id]+=count;
 if(n.rest||n.bell)for(const u of Object.values(g.units))M.recover(u);
 if(n.bell)g.part=n.part+1;
}
const revealed=(g,k)=>g.got.includes(k)||g.seen.includes(k)||g.done.some(id=>byId[id].hints?.includes(k))||g.learned.some(id=>M.special.find(r=>r.id===id)?.out===k||M.lookup[id]===k);
const known=(g,r)=>M.open(g,r)&&(g.learned.includes(r.id)||g.done.some(id=>byId[id].hints?.includes(r.out))||
 r.needs?.every(n=>g.got.some(k=>k===n||M.species[k].family===n))||(!r.needs&&g.got.includes(r.out)));
const errands=[
 ['stamp','post','足の速い配達係',10,'すばやさ80以上の子を見せて！ 風より先に、お手紙を届けたいの。',g=>Object.values(g.units).some(u=>M.buffs(u).stats[4]>=80),{jam:3},'助かった！ ところで、届け先は……わたしだ。'],
 ['roof','oven','四角い屋根',15,'しかくもちめに会わせて。屋根の角度を相談するんだ。',g=>Object.values(g.units).some(u=>u.k==='m005'),{pillow:1,money:50},'四角は、角が四つもあるんだなあ。ためになる。'],
 ['sleep','wool','不眠のお悩み',7,'「うとうと」を使える子と、回復技を使える別の子を前衛に並べてほしいの。',g=>g.front.some(i=>M.buffs(g.units[i]).moves.some(m=>M.skills[m].kind==='lull')&&g.front.some(j=>i!==j&&M.buffs(g.units[j]).moves.some(m=>M.skills[m].type==='回復'))),{tea:5,money:55},'眠れた！ 今度は起こしてほし……すぅ。'],
 ['picnic','mill','麦畑の大食堂',23,'図鑑に12種の仲間を記録して、おにぎりの具の好みを調べよう。',g=>g.got.length>=12,{spoon:1,jam:4},'人気の具、第1位は「もうひとつのおにぎり」！'],
 ['paper','pass','紙ひこうき選手権',14,'配合で＋6以上になった子に、紙ひこうきを飛ばしてほしいな。',g=>Object.values(g.units).some(u=>M.plus(u)>=6),{flask:1,money:70},'遠いなあ。来年のお正月には帰ってくるかな。'],
 ['cloth','hello','とがった子の席',10,'丘の光る落としものを4つ集めてね。各区画にひとつずつあるよ。',g=>[0,1,2,3].every(i=>g.flags.includes('scrap'+i)),{pillow:1,jam:3},'切り抜いたのは、とげめの頭がつかえないテーブルクロス。……あの子、自分で縫ってたんだね。'],
 ['seat','finale','余った椅子',1,'丘の28か所、全部まわれたら、ベンチでおやつの予行演習をしよう。',g=>g.done.length===nodes.length,{jam:8,money:150},'三時じゃなくても、きみがいて、みんながいて。……いい日だねえ。']
].map(([id,at,title,who,task,test,prize,end])=>({id,at,title,who:k(who),task,test,prize,end}));
function claim(g,e){
 M.assert(g.done.includes(e.at)&&e.test(g)&&!g.flags.includes(e.id));
 g.flags.push(e.id);
 for(const [key,n] of Object.entries(e.prize))if(key==='money')g.money+=n;else g.bag[key]+=n;
}
Object.assign(M,{chapters,intro,nodes,byId,available,finish,revealed,known,errands,claim});
})();
