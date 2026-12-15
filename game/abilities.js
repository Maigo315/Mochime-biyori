(() => {
const M = Mochi;
const labels = ['HP','MP','ちから','かたさ','すばやさ','かしこさ'];
const traits = {
  a:['おかわり上手','毎ターン終了時、MPを2回復'],
  b:['別腹','毎ターン終了時、HPを5%回復'],
  c:['こんがり根性','HP半分以下で与えるダメージ1.35倍'],
  d:['ふとん一枚','初ターンの被ダメージ半減'],
  e:['つまみぐい','与えたダメージの15%を吸収'],
  f:['お先に三時','初ターンのすばやさ2倍、与ダメージ1.2倍'],
  g:['包み紙','状態異常を受ける確率が半分'],
  h:['愛情ひとさじ','回復技の効果1.35倍'],
  i:['大当たり','会心率が12ポイント上がる'],
  j:['ねばりもち','満タンから倒れる一撃をHP1で耐える'],
  k:['節約じょうず','消費MPが1減る（最低1）'],
  l:['お茶のじかん','交代で前に出るとHPを20%回復（各戦1回）']
};
const states={crack:'ひび割れ',slow:'べたべた',nap:'うとうと',poison:'食あたり',wall:'まく',up:'気合',guard:'防御'};
const effects={
 hit:['物理','ひとり'], rush:['物理','ひとり','先制'], sweep:['物理','全体'], burst:['魔法','全体'],
 spell:['魔法','ひとり'], sip:['魔法','ひとり','半分吸収'], smash:['物理','ひとり','ひび割れ 80%'],
 glue:['魔法','全体','べたべた 75%'], toxin:['魔法','ひとり','食あたり 85%'], lull:['魔法','ひとり','うとうと 55%'],
 heal:['回復','仲間ひとり'], cure:['回復','仲間ひとり','状態異常を消す'], picnic:['回復','仲間全体'],
 dome:['補助','仲間全体','先制で2ターン、被ダメージ35%減'],
 cheer:['補助','仲間全体','先制で2ターン、与ダメージ35%増'],
 guard:['補助','自分','先制でこのターン被ダメージ70%減、MP＋3']
};
const skills={};
function make(id,name,kind,attr,power,mp){
 const [type,scope,note]=effects[kind];
 return skills[id]={id,name,kind,attr,power,mp,type,scope,ally:scope.startsWith('仲')||scope==='自分',all:scope.includes('全体'),
  desc:[scope,type,attr==='無'?'':attr,power?'威力'+power:'',note].filter(Boolean).join('・')};
}
make('attack','たたかう','hit','無',100,0);
make('guard','まるくなる','guard','無',0,0);
const trees={};
function tree(id,name,max,stat,first,last,needs=[]){
 const steps=[max===80?3:max===100?5:10,Math.floor(max*.15),Math.floor(max*.35),Math.floor(max*.65),max];
 const tech=(n,args)=>make(id+n,...args).id;
 trees[id]={id,name,max,needs,nodes:[tech(1,first),[stat,stat?6:15],tech(2,last),[stat,stat?14:35],[stat,stat?32:80]]
 .map((effect,i)=>({at:steps[i],effect,label:typeof effect==='string'?skills[effect].name:labels[effect[0]]+'＋'+effect[1]}))};
}
tree('roll','もち道',80,0,['もちころがし','rush','無',108,3],['おもちの雪崩','sweep','無',112,7]);
tree('leaf','若葉の救急箱',80,5,['つゆのしずく','heal','無',105,4],['よもぎの手当て','cure','無',152,7]);
tree('rock','石のきもち',80,3,['ひび入れ','smash','土',96,4],['かちかちの誓い','dome','無',0,9]);
tree('foot','ぴょん足',80,4,['先取りキック','rush','風',112,3],['はずむ大行進','cheer','無',0,9]);
tree('grill','焼き加減',80,2,['炭火パンチ','hit','火',125,4],['両面焼き','sweep','火',95,7]);
tree('breeze','風のみち',80,1,['くるり風','spell','風',123,4],['ほこり旋風','burst','風',108,8]);
tree('soda','しゅわしゅわ',80,1,['ラムネの泡','spell','水',121,4],['水あめ注意報','glue','水',78,7]);
tree('night','夜ふかし',100,5,['おねむの歌','lull','月',95,5],['夜のつまみ食い','sip','月',138,8]);
tree('spice','ひみつの薬味',100,4,['にがい粉','toxin','土',104,4],['七味しぐれ','burst','火',130,10]);
tree('star','星読み',100,5,['朝いちばん星','spell','光',138,5],['星のビスケット','picnic','無',86,11]);
tree('bell','昼寝の鐘',100,0,['おはようの音','cure','無',108,5],['ぐっすりの音','lull','水',126,7]);
tree('muscle','こねこね筋',100,2,['手ごね','smash','無',115,5],['千回ぺったん','hit','土',195,10]);
tree('storm','春一番',150,4,['嵐の足音','glue','風',109,8],['山おろし','burst','風',169,14],['breeze','foot']);
tree('lunch','お弁当びより',150,0,['輪になってごはん','picnic','無',99,9],['特大おむすび','cure','無',230,10],['leaf','roll']);
tree('kiln','登り窯',150,2,['窯割り','smash','火',152,8],['焼きたて地割れ','sweep','土',148,12],['grill','rock']);
tree('eclipse','日食のうた',150,1,['影ふみ','sip','月',152,8],['光のカーテン','burst','光',161,13],['night','star']);
tree('tea','天空のお茶会',200,5,['虹のティーポット','picnic','無',142,13],['三時の流れ星','burst','光',208,18],['storm','lunch']);
tree('nova','まっかな満月',200,2,['深紅の一撃','rush','月',177,9],['月までとどけ','hit','光',275,17],['kiln','eclipse']);

// Relative stat weights. Each row also defines two starting trees and an XP factor.
const roles={
 芯:[[120,66,92,90,83,84],'roll','leaf',100],
 盾:[[143,59,74,156,48,63],'rock','roll',105],
 癒:[[103,115,48,86,78,130],'leaf','bell',97],
 速:[[87,66,103,62,142,65],'foot','roll',94],
 剛:[[120,45,137,86,70,44],'muscle','grill',108],
 術:[[78,132,44,64,93,158],'star','breeze',109],
 舞:[[89,94,72,71,114,113],'foot','spice',98],
 影:[[92,87,94,61,109,104],'night','spice',101],
 壁:[[115,98,58,123,60,126],'rock','star',103],
 鉄:[[31,68,79,259,131,71],'rock','foot',117],
 轟:[[128,82,116,98,55,83],'muscle','soda',111],
 翼:[[94,104,58,59,127,121],'breeze','leaf',102]
};
const rolesText={芯:'万能',盾:'守り役',癒:'回復役',速:'先制役',剛:'物理特化',術:'魔法特化',舞:'先手支援',影:'妨害役',壁:'持久支援',鉄:'高速要塞',轟:'重い一撃',翼:'速攻魔法'};
const elements='火水風土光月';
const costs={hit:4,rush:4,sweep:6,burst:7,spell:4,sip:5,smash:5,glue:7,toxin:4,lull:5,heal:4,cure:5,picnic:8,dome:8,cheer:8};
// key, role & growth, resistance/weakness, fixed traits, signature, type, potency, first tree override
const rows=`
001 芯早 土月 bji もちっとプレス smash 110
002 癒早 光土 hak ほっぺの湯 heal 127
003 影普 月光 eic 黒ごま泥棒 sip 109
004 速早 風土 flb まんまる特急 rush 118
005 盾普 土水 dgc 角でごつん hit 145
006 速早 風火 fjk 一番ぴよ rush 112 breeze
007 壁普 月火 gbh ひつじが一匹 lull 83 bell
008 盾晩 水風 abl 残る足あと glue 71 soda
009 舞早 火水 ikf 狐火ふたつ burst 94 grill
010 速普 光月 ifl 月まで跳躍 hit 139
011 影晩 土火 kga きのこの置き土産 toxin 97
012 癒早 光風 hbl 花びら絆創膏 cure 112
013 盾早 土風 jdb 地面から失礼 smash 121
014 翼普 風土 afk そよ風の輪 burst 93
015 盾晩 土水 dja 小石の屋根 dome 0
016 壁早 水火 bla しみこむゼリー sip 105 soda
017 芯普 土火 gik 年輪スタンプ hit 146 rock
018 舞早 月光 fgj ぼやけた景色 glue 80 night
019 轟普 火水 cbi 舟盛り突撃 sweep 107 grill
020 速晩 水土 lif しっぽの先制 rush 131 soda
021 剛早 火水 cjd やきもち爆発 hit 156
022 癒普 水火 ahg カラメルの雨 picnic 76 soda
023 盾普 土月 bhl 塩むすび heal 139 leaf
024 芯晩 光月 jci 旅立ちの号令 cheer 0 foot
025 剛普 土風 icg 木こりの一振り smash 138
026 癒晩 月光 khg 枕のおすそわけ lull 103
027 翼早 風月 ahl 妖精の粉 cure 125
028 影普 月風 gek 毒見してください toxin 113 spice
029 術早 月光 ejf 足元すうすう spell 134 night
030 壁早 光月 ghd まっさらシーツ cure 138
031 盾普 土火 bce おなかで一掃 sweep 112
032 舞普 風火 fal キューティクルの壁 dome 0
033 剛晩 火水 cje 沸点いちど hit 160
034 影普 月光 cie とんがり宣言 smash 130
035 速早 風土 fki 巣立ちの風 sweep 99 breeze
036 速普 月光 ief 遠ぼえ cheer 0 night
037 翼晩 水土 kaj ぷかぷか睡眠 lull 106 soda
038 轟普 水風 lci 八本まとめて sweep 110
039 速晩 火水 blj しっぽ切り rush 138 grill
040 癒普 光火 hai 四枚のしあわせ picnic 87 star
041 壁晩 土水 bgh 根っこのごちそう sip 124 leaf
042 術早 水火 djk 雪玉ころころ glue 91 soda
043 盾普 水風 bke 床と一体化 glue 83 soda
044 芯晩 土月 jbl 中からもう一体 cheer 0
045 影晩 月光 gfa 見えないドット lull 119
046 鉄早 光土 jgl 鏡の反射 rush 117
047 剛早 火水 fld 衣アタック hit 146 grill
048 盾早 土水 dbe パリパリの羽 dome 0 grill
049 剛晩 火風 cbj 骨までぶんぶん sweep 114
050 癒早 火水 hlb ケチャップの手紙 cure 147
051 癒晩 光月 hka いちごのおまけ picnic 95 star
052 舞早 月風 kaf 定時ダッシュ rush 134
053 術普 火水 aki とんがり大花火 burst 113 grill
054 癒普 光月 hgb おてあての極意 heal 175
055 芯普 火土 kch 厨房から応援 cheer 0 grill
056 翼普 光月 hja 天使の寝息 picnic 81 star
057 壁早 光水 dbf まぶしい額 spell 147
058 轟晩 月光 ejg 腐ってももち toxin 114 night
059 影普 月光 eic 小悪魔の契約 sip 132
060 芯普 月光 gck 白黒つけます smash 142 night
061 剛晩 土風 cbi 上腕二頭もち hit 172
062 速普 風火 flg 遠くから失礼 sweep 109
063 壁晩 水光 bla 湖面の影 dome 0 soda
064 速早 土風 fic 丘を越える突進 rush 145
065 影晩 月火 ega 巻きつく視線 lull 123
066 剛普 風土 lfi ポケットから一発 hit 162 foot
067 壁晩 水火 dag 氷河のゆりかご glue 98 soda
068 轟早 火水 cja 燃えさかる抱擁 smash 148 grill
069 翼早 光土 fia 雷雲びっくり burst 114
070 壁晩 土火 bka 千年のひとしずく heal 167 leaf
071 影普 水光 gek にじむ猛毒 toxin 131 soda
072 盾普 光水 dgi 全自動ぺったん sweep 122
073 舞早 光水 fig はがれる金メッキ spell 149 star
074 芯早 風土 jfa 白い余白 dome 0
075 盾晩 火水 bci 重ねてどすん smash 150 grill
076 癒普 水火 hka 背高クリーム picnic 96 soda
077 轟普 月水 icg 渋みの一撃 hit 172 night
078 剛早 水光 efi 大波ざぶん sweep 119 soda
079 剛晩 土風 icj 大地をふたつに smash 159
080 術晩 月光 aki 大魔法の実験 burst 129 night
081 術晩 光月 kaj 渦巻く天の川 glue 111
082 壁普 月光 ahd 満ち欠けのうた lull 130 bell
083 翼早 光土 fki またたく流星 spell 155 star
084 轟早 月光 fic 箱からがぶり hit 166
085 影普 月光 egb ひとくちだけ sip 139
086 芯晩 風月 abk 無限の輪 sweep 126
087 芯早 土火 gdi 現実の重み hit 175
088 舞普 光月 hfl 七色のエール cheer 0 star
089 轟晩 火水 cdi 竜のあくび burst 138 grill
090 翼晩 火水 jbh 不死鳥の羽 picnic 107 grill
091 翼普 風土 fik 大荒れ予報 glue 111
092 壁晩 土火 bha 木陰の大広間 picnic 111 leaf
093 鉄普 水土 glb 液体の足止め glue 97 soda
094 盾晩 水火 bjd 王様の弾力 sweep 128 soda
095 影早 月光 kfe 文字化けの沼 toxin 138
096 癒普 光火 hga 幸せの切り分け picnic 106
097 剛晩 火水 cjl 丸焼きの意地 hit 182
098 芯早 光月 jic 勇気のしるし smash 164
099 盾普 光月 dgk 玉座から応援 cheer 0
100 盾晩 光月 djh 白銀の陣 dome 0
101 癒晩 光土 ahk 賢者の処方箋 cure 192 star
102 舞晩 月光 fak 針の止まる音 lull 137 bell
103 術普 水土 iga 大海のひとさじ burst 138 soda
104 影普 月火 gel どこか違う味 sip 138
105 轟晩 月光 ecj 夜の足音 sweep 141
106 芯普 土月 jka 原点回帰 cure 180
107 舞晩 火水 fie 九尾の火遊び burst 132 grill
108 術早 火水 cai 真昼のひとみ spell 188
109 盾晩 土風 dcj 岩盤ちゃぶ台返し smash 173
110 鉄晩 光土 jga 王冠の照り返し sweep 125
111 癒普 土火 hba ごはん大盛り picnic 117
112 剛晩 光月 ijc 語り継ぐ一太刀 hit 193
113 翼晩 光月 hag 祝福の六枚羽 cure 195 star
114 轟晩 月光 cdi 玉座ごと突進 sweep 145 night
115 影晩 月光 eci とげだらけの夜 burst 143
116 術普 光月 kah 夢の続き lull 150 bell
117 轟晩 月光 ceg 甘くない世界 burst 154 night
`;
for(const row of rows.trim().split('\n')){
 const [key,[role,curve],[res,weak],pass,name,kind,p,override]=row.split(' ');
 const s=M.species['m'+key], [base,t1,t2,rate]=roles[role];
 const power=Number(p);
 // Offence and power shift the profile within the role, then normalize the weighted budget.
 const w=base.slice(), shift=power%13;
 w[effects[kind][0]==='物理'?2:5]+=shift;
 w[elements.indexOf(res)]+=9;
 w[effects[kind][0]==='回復'?1:3]+=curve==='晩'?6:2;
 const cost=w.reduce((a,v,i)=>a+v*(i%2?1:2),0);
 const caps=w.map(v=>2*Math.floor(v*4000/cost));
 caps[0]+=(8000-caps.reduce((a,v,i)=>a+v*(i%2?1:2),0))/2;
 const start=caps.map((v,i)=>Math.round([18,6,4,4,4,5][i]+v*(i===0?.032:.018)));
 const resist={[res]:.5,[weak]:1.5};
 if(role==='鉄')Object.assign(resist,{火:.25,風:.25,月:.25,水:.25,poison:0});
 if(kind==='toxin'||kind==='lull'||kind==='glue') resist[{toxin:'poison',lull:'nap',glue:'slow'}[kind]]=0;
 if(role==='盾')resist.crack=.5;
 const sig=make(s.id,name,kind,['回復','補助'].includes(effects[kind][0])?'無':res,power,costs[kind]+Math.max(0,Math.floor((power-120)/22)));
 Object.assign(s,{caps,start,resist,sig:sig.id,role:rolesText[role],curve,rate:rate+elements.indexOf(weak),traits:[...pass],trees:[...new Set([override||t1,t2,t1])].slice(0,2)});
}
const items={
 bun:['ひとくち大福',12,'HPを80回復'], tea:['小さな麦茶',18,'MPを24回復'], salt:['おきよめ塩',12,'状態異常を消し、HPを30回復'],
 jam:['なかよしジャム',24,'おすそわけの成功率＋35ポイント'],
 hat:['なべのふた',50,'かたさ＋14',3,14], ribbon:['赤いくつひも',45,'すばやさ＋12',4,12],
 spoon:['おおさじ',65,'ちから＋10',2,10], book:['レシピの切れ端',65,'かしこさ＋10',5,10],
 pillow:['巨大まくら',80,'HP＋35',0,35], flask:['水筒のなかの海',90,'MP＋18',1,18]
};
Object.assign(M,{traits,states,labels,skills,trees,items,elements});
})();
