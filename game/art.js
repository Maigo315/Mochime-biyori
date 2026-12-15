(() => {
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const use=(id,x,y,s=1,extra='')=>`<use href="#${id}" transform="translate(${x} ${y}) scale(${s}) ${extra}"/>`;
const grad=(id,a,b,c='')=>`<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/>${c?`<stop offset=".55" stop-color="${c}"/>`:''}<stop offset="1" stop-color="${b}"/></linearGradient>`;
const star=`<path d="M0 -24Q3 -5 19 0Q3 4 0 24Q-4 5 -19 0Q-3 -5 0 -24" fill="#ffce43" stroke="#fffbe2" stroke-width="5"/>`;
function logo(){
 const letters=[
 'M53 14Q39 67 42 80C42 113 122 108 93 58 M18 32Q49 42 80 34 M14 63Q42 73 69 65',
 'M16 32Q48 35 94 24 M54 11L37 65C109 31 121 107 40 100',
 'M21 25C40 105 72 111 76 12 M69 25C54 101 14 109 13 75C11 30 91 9 99 59Q105 90 74 99',
 'M16 29L41 23C-25 115 100 132 80 28 Q84 48 103 60 M84 1L87 7 M111 -3L114 3',
 'M54 10C53 44 68 91 49 98C19 108 3 70 36 69Q58 65 96 91 M59 37L90 33',
 'M33 15Q24 46 32 62 M79 11Q96 90 42 101'
 ];
 const chars=(color,width,y)=>letters.map((d,i)=>`<path transform="translate(${i*114+58} ${[56,43,37,35,42,55][i]+y}) rotate(${[-9,-4,-2,3,4,10][i]} 55 55)" d="${d}" stroke="${color||(i<3?'url(#orange)':'url(#green)')}" stroke-width="${width}" />`).join('');
 return `<svg class="logo" viewBox="0 0 820 290" role="img" aria-label="もちめびより 〜とがったあの子と三時のおやつ〜"><defs>
 ${grad('orange','#ffb652','#ed611f','#ff8529')}${grad('green','#d7ed51','#70bb17','#a5db27')}${grad('ribbon','#fff7af','#ffbf2b','#ffdf58')}
 <g id="star">${star}</g>
 </defs>
 <g fill="none" stroke-linecap="round" stroke-linejoin="round">
 ${chars('#fffcef',45,6)}${chars('#80411a',34,7)}${chars('#ac5117',28,6)}${chars('#773912',33,0)}${chars('#ffeb9b',25,0)}${chars('',22,0)}
 <path d="M74 83l6 2M130 129l2 7M222 49l-2 6M315 65l3 8M424 66l10-3M581 55l2 10M676 68l-2 8M730 77l2 6" stroke="#fffeeb" stroke-width="6" opacity=".9"/>
 <path d="M301 42Q295 10 270 16Q249 31 301 42Q308 8 334 13Q356 35 301 42Z" fill="url(#green)" stroke="#fffbea" stroke-width="14"/>
 <path d="M301 42Q295 10 270 16Q249 31 301 42Q308 8 334 13Q356 35 301 42Z" fill="url(#green)" stroke="#774520" stroke-width="5"/>
 </g>
 ${use('star',38,128)}${use('star',170,39,.65)}${use('star',782,92)}${use('star',760,164,.66)}
 <g stroke="#874018" stroke-width="5" stroke-linejoin="round">
 <path d="M134 213L53 226L85 248L66 282L164 264L154 228 M686 213L767 226L735 248L754 282L656 264L666 228" fill="#ffb820"/>
 <path d="M106 201Q410 153 714 201L705 258Q410 213 115 258Z" fill="url(#ribbon)"/>
 <path d="M116 207Q410 160 704 207" stroke="#fff7ce" fill="none" stroke-width="5"/></g>
 <path id="curve" d="M110 242Q410 196 710 242" fill="none"/>
 <text font-size="29" stroke="#713514" fill="#713514" stroke-width="1.4" font-weight="900" letter-spacing="1"><textPath href="#curve" startOffset="50%" text-anchor="middle">〜とがったあの子と三時のおやつ〜</textPath></text></svg>`;
}
function scenery(part=0,home=false){
 let seed=43;
 const random=()=>((seed=16807*seed%2147483647)/2147483647);
 const cloud=`<path fill="url(#fluff)" d="M-120 0Q-155 -33 -92 -32Q-92 -80 -49 -60C-36 -139 53 -111 54 -62Q108 -74 103 -34Q162 -28 129 0Q4 15 -120 0Z"/>`;
 const tree=`<path d="M-6 0L-4 -55H6L7 0Z" fill="#916438"/><path d="M0 -143C-27 -149 -60 -46 -38 -28Q0 -4 38 -28C60 -46 27 -149 0 -143" fill="url(#treeG)"/><path d="M-27 -74Q-24 -97 -12 -111" stroke="#d0eb67" stroke-width="8" stroke-linecap="round" fill="none" opacity=".65"/>`;
 const flower=`${seq(6,i=>`<ellipse cy="-9" rx="5.5" ry="8" transform="rotate(${i*60})"/>`)}<circle r="6" fill="#ffa621"/><circle r="3" cy="-1" fill="#ffdc50"/>`;
 const house=`<rect x="-91" y="-104" width="182" height="108" rx="16" fill="#fff3bf" stroke="#cd904f" stroke-width="5"/><rect x="42" y="-174" width="28" height="70" fill="#bc7340"/>
 <path d="M-115 -90Q-17 -252 42 -177L116 -90Q94 -69 74 -90Q54 -69 36 -90Q18 -69 -1 -90Q-20 -69 -42 -90Q-62 -69 -80 -90Q-103 -69 -115 -90Z" fill="url(#roof)" stroke="#b35c34" stroke-width="6"/>
 <path d="M-24 2V-42a24 24 0 0 1 48 0V2Z" fill="#a65d31" stroke="#7d4526" stroke-width="5"/><circle cx="12" cy="-22" r="4" fill="#ffdc51"/>
 ${[-58,58].map(x=>`<g transform="translate(${x} -46)" stroke="#d28c45" stroke-width="5"><circle r="17" fill="#89dae4"/><path d="M0 -17V17M-17 0H17"/></g>`).join('')}`;
 const mill=`<path d="M-50 3L-33 -148H33L50 3" fill="#fff2c5" stroke="#cd9e58" stroke-width="4"/><path d="M-47 -138Q0 -231 47 -138Z" fill="#ef7443"/>
 <path fill="#99633a" d="M-12 0V-22a12 12 0 1 1 24 0V0"/><g transform="translate(0 -125)"><g class="spin">${seq(4,i=>`<path transform="rotate(${i*90+27})" d="M0 0V-100H25L14 -32H0" fill="#fffce5" stroke="#b68044" stroke-width="5" stroke-linejoin="round"/>`)}<circle r="12" fill="#e47942" stroke="#995731" stroke-width="4"/></g></g>`;
 const colors=[['#6bcff2','#f2fcff','#c9ed70','#72c747'],['#80c0ef','#eefbff','#c6ee91','#5abf8b'],['#79cef0','#ffefd9','#ffe284','#d7ae3f'],['#81afea','#fee6df','#bde985','#71c492']][part];
 return `<svg viewBox="0 0 1600 960" preserveAspectRatio="xMidYMid slice" width="100%" height="100%"><defs>
 ${grad('sky',colors[0],colors[1])}${grad('fluff','#fff','#fbfff6')}${grad('treeG','#b9e640','#419c54')}${grad('roof','#ffab59','#e45433')}
 ${grad('greenG',colors[2],colors[3])}${grad('far','#bce79c','#76cba1')}${grad('grass','#a4dc44','#3a9c51')}
 <g id="cloud">${cloud}</g><g id="tree">${tree}</g><g id="house">${house}</g><g id="mill">${mill}</g>
 <g id="bush"><path d="M-76 5Q-90 -44 -49 -35Q-42 -79 0 -80Q41 -78 43 -34Q86 -46 75 5" fill="url(#treeG)"/></g>
 <g id="flower">${flower}</g></defs>
 <rect width="1600" height="960" fill="url(#sky)"/>
 ${seq(22,i=>`<path d="M800 435L-600 -91L-600 42Z" fill="#fff" opacity=".075" transform="rotate(${i*360/22} 800 435)"/>`)}
 <g class="drift">${[[50,242,1.56],[332,352,.91],[1325,304,1.13],[1560,199,1.31],[459,101,.4],[1180,91,.45],[920,441,1.45],[597,420,.8]].map(a=>use('cloud',...a)).join('')}</g>
 ${seq(26,()=>use('cloud',random()*1700,541+random()*40,random()+.45))}
 <path d="M0 500Q272 350 617 565Q990 344 1254 520Q1375 305 1600 439V800H0" fill="url(#far)"/>
 <path d="M0 495Q301 453 885 666Q1392 403 1600 554V820H0" fill="url(#greenG)"/>
 ${seq(40,i=>use('tree',i*43,537+Math.sin(i/11)*69+random()*23,.23+random()*.37))}
 <path d="M0 648Q372 450 810 647Q1234 438 1600 599V820H0" fill="url(#greenG)"/>
 ${use(home?'house':'mill',home?490:351,572,home?1.28:1.05)}
 ${use('house',1241,544,.59)}${use('house',1374,558,.4)}
 ${[75,166,228,452,1112,1170,1321,1479,1565].map(x=>use('tree',x,595+random()*47,random()*.7+.66)).join('')}
 <path d="M0 587Q451 635 791 592T1600 589V960H0" fill="url(#greenG)"/>
 <path d="M1411 558Q1068 606 1317 666Q1457 736 911 891L1304 909Q1551 738 1368 660Q1168 609 1411 558" fill="#fce29e" opacity=".85"/>
 <g stroke="#be8846" stroke-width="4" fill="#ffe29b" transform="translate(0 629) rotate(4)"><rect width="510" height="16" rx="7"/>${seq(8,i=>`<path transform="translate(${i*66+20})" d="M-11 51V-17L0 -29L11 -17V51Z"/>`)}</g>
 ${seq(180,()=>`<ellipse cx="${random()*1600}" cy="${605+random()*295}" rx="${3+random()*9}" ry="3" fill="#fcff9b" opacity=".64"/>`)}
 ${seq(100,i=>`<g fill="${['#fffef1','#ffb2b1','#fff494'][i%3]}">${use('flower',random()*1600,617+random()*260,.18+random()*.41)}</g>`)}
 <path d="M0 699Q379 891 838 874Q1272 921 1600 693V960H0" fill="url(#grass)"/>
 ${seq(28,i=>use('bush',i*64,914-Math.abs(i-13)*10+random()*54,1+random()))}
 <path d="M0 799Q800 1021 1600 780V960H0" fill="url(#grass)"/>
 ${seq(55,i=>`<g fill="${['#fffef4','#ff9d99','#fffed9','#ffdd50'][i%4]}">${use('flower',i*31,953-Math.abs(i-26)*6+random()*87,random()*1.24+.46,'rotate('+i*35+')')}</g>`)}
 </svg>`;
}
const paths={
 home:'M3 11L12 3L21 11V21H15V14H9V21H3Z',
 bag:'M8 6V4Q8 2 12 2T16 4V6M4 10Q4 6 8 6H16Q20 6 20 10V21H4ZM8 20V14H16V20M9 10H15',
 team:'M12 8C5 8 4 13 4 17S9 22 12 22S20 21 20 17S19 8 12 8ZM12 8Q3 7 5 3Q10 1 12 8Q14 1 19 3Q21 7 12 8M9 15V16M15 15V16',
 book:'M12 6Q8 3 2 5V20Q8 18 12 21Q16 18 22 20V5Q16 3 12 6V21',
 heart:'M12 21L4 13C-3 5 8 0 12 7C16 0 27 5 20 13Z',
 cross:'M5 5L19 19M19 5L5 19',back:'M16 4L7 12L16 20',go:'M8 4L17 12L8 20',
 sound:'M3 9H7L13 4V20L7 15H3ZM16 9Q19 12 16 15M19 5Q25 12 19 19',
 mute:'M3 9H7L13 4V20L7 15H3ZM17 10L22 15M17 15L22 10',
 map:'M2 5L9 3L15 6L22 4V19L15 21L9 18L2 20ZM9 3V18M15 6V21',
 save:'M3 3H17L21 7V21H3ZM8 3V9H16V3M7 21V14H17V21',
 fuse:'M8 21V16Q8 12 12 12Q16 12 16 16V21ZM2 5L4 3L7 5V9H2ZM17 5L20 3L22 5V9H17ZM5 9L9 13M19 9L15 13',
 star:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',
 help:'M9 9A3 3 0 1 1 13 12Q12 13 12 14M12 17V17.3M12 2A10 10 0 1 1 11.99 2Z',
 shop:'M3 10L5 4H19L21 10Q19 15 15 11Q12 15 9 11Q5 15 3 10ZM5 13V21H19V13M10 21V16H14V21',
 talk:'M3 5Q3 3 6 3H18Q21 3 21 6V14Q21 17 18 17H10L5 21V17Q3 17 3 14ZM8 10H8.2M12 10H12.2M16 10H16.2',
 check:'M4 12L10 18L21 6', lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 15V17',
 bell:'M4 17H20L18 13V9A6 6 0 0 0 6 9V13ZM10 20Q12 23 14 20M12 2V3',
 bolt:'M14 2L4 14H11L10 22L20 9H13Z', flag:'M5 22V3Q10 0 14 4Q17 6 21 4V14Q17 16 14 14Q10 10 5 13'
};
const icon=id=>`<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`;
Object.assign(Mochi,{logo,scenery,icon});
})();
