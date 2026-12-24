{
const K='kyujitsu-v1';
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>ymd(new Date());
const daysAgo=s=>{const[a,b,c]=s.split('-').map(Number);return Math.round((new Date(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())-new Date(a,b-1,c))/864e5)};
const hm=x=>Math.floor(x/60)+':'+String(x%60).padStart(2,'0');
const toM=s=>{const[a,b]=String(s||'').split(':').map(Number);return isNaN(a)?null:a*60+(b||0)};
const nowM=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const dl=m=>m>=240?'半日':m>=120?'2時間':m>=90?'1時間半':m>=60?'1時間':m+'分';
const weekKey=()=>{const d=new Date();const w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);return ymd(d)};
const pD=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const wkOf=s=>{const d=pD(s);d.setDate(d.getDate()-(d.getDay()+6)%7);return ymd(d)};
const wkPrev=s=>{const d=pD(s);d.setDate(d.getDate()-7);return ymd(d)};
const isOffDay=s=>{const g=pD(s).getDay();return g===0||g===6||HOL.has(s)};
function rng(seed){let h=1779033703;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),3432918353),h=h<<13|h>>>19;return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}}

const WX=[['sun','晴れ'],['cloud','くもり'],['rain','雨'],['snow','雪']];
const HP=[[3,'元気'],[2,'ふつう'],[1,'だるい']];
const MD=[['calm','のんびり'],['move','動きたい'],['make','作りたい'],['learn','学びたい'],['new','新しいこと']];
const RX={learn:/勉強|学|読|本|調べ|講座|資格|英語|単語|ニュース|まとめ|要約|辞書|問題|練習|事例|データベース|展示|資料館|美術館|見学/,new:/初めて|知らない|行ったことのない|乗ったことのない|新し|普段入らない|違う道|増やす|試|未知|旬/};
function mdsOf(x){const r=new Set([x.v]);for(const k in RX)if(RX[k].test(x.t||''))r.add(k);return r}
const HOL=new Set(['2026-01-01','2026-01-12','2026-02-11','2026-02-23','2026-03-20','2026-04-29','2026-05-03','2026-05-04','2026-05-05','2026-05-06','2026-07-20','2026-08-11','2026-09-21','2026-09-22','2026-09-23','2026-10-12','2026-11-03','2026-11-23','2027-01-01','2027-01-11','2027-02-11','2027-02-23','2027-03-21','2027-03-22','2027-04-29','2027-05-03','2027-05-04','2027-05-05','2027-07-19','2027-08-11','2027-09-20','2027-09-23','2027-10-11','2027-11-03','2027-11-23','2027-12-31','2026-12-31','2027-01-02','2027-01-03','2026-01-02','2026-01-03']);
const VER=25;
const WK=['21:00','22:00'];
function workInp(){return{...st.inp,wx:'cloud',hp:3,md:['learn'],ts:WK[0],te:WK[1],meals:{b:{on:false},l:{on:false},d:{on:false}},q:'work'}}
function ensureWork(){if(mode()!=='work')return false;const p=st.plan;if(p&&p.d===today()&&p.inp&&p.inp.q==='work'&&p.inp.ts===WK[0]&&p.inp.te===WK[1])return false;const n=build(workInp());if(!n)return false;st.plan=n;save();return true}
const QM=[['work','Business days QUEST'],['off','Day OFF QUEST']];
function autoMode(){const d=new Date();return d.getDay()===0||d.getDay()===6||HOL.has(today())?'off':'work'}
function mode(){return st.modeOv&&st.modeOv.d===today()?st.modeOv.m:autoMode()}
function I(){return mode()==='work'?st.inpW:st.inp}
const isLearn=x=>mdsOf(x).has('learn');
const mdArr=inp=>Array.isArray(inp.md)?inp.md:(inp.md?[inp.md]:[]);
const PL={in:'家',out:'外',rain:'外・雨OK'},EN={1:'軽め',2:'ふつう',3:'しっかり'},MV={calm:'のんびり',move:'動きたい',make:'作りたい',learn:'学びたい',new:'新しいこと'};
const DIF={1:['かんたん',10],2:['ふつう',25],3:['むずかしい',50]};
const difOf=x=>x&&[1,2,3].includes(+x.dif)?+x.dif:Math.min(3,Math.max(1,(+(x&&x.e)||2)+((x&&x.m)>=120?1:0)));
const statKey=b=>b.c==='study'?b.t.replace(/^(勉強（.*?）)：[\s\S]*$/,'$1'):b.t;
function lvOf(e){let L=1,need=100,acc=0;while(e>=acc+need){acc+=need;L++;need+=50}return{L,into:e-acc,need}}
const CT={study:['t-grow','成長'],core:['t-grow','成長'],grow:['t-grow','成長'],rel:['t-rel','関連'],rand:['t-rand','ランダム'],list:['t-list','リスト']};

const CORE=[
 {id:'run',t:'ランニング',m:30,p:'out',e:2,v:'move',at:'09:00',on:true},
 {id:'gym',t:'筋トレ',m:30,p:'in',e:2,v:'move',at:'15:00',on:true},
 {id:'read',t:'読書',m:60,p:'in',e:1,v:'calm',at:'20:00',on:true},
 {id:'study',t:'勉強（金融・技術・起業の種から毎日1つ）',m:60,p:'in',e:1,v:'make',at:'10:30',on:true,dif:3}
];
const STUDY=[
 ['金融',['新NISAのつみたて投資枠と成長投資枠の違いを図にする','金利が上がると、株・債券・住宅ローンにどう効くかをまとめる','円安と円高が、輸出企業と家計に与える影響を調べる','気になる会社の決算短信を1社読み、売上と利益の流れを書く','インフレと実質賃金の関係を、最新の統計で確かめる','複利の計算を自分で表にしてみる','日銀の金融政策の今の方針を、一言でまとめる','キャッシュフロー計算書の3つの区分を、身近な例で説明する']],
 ['技術',['生成AIの「エージェント」とは何かを、使い道3つと一緒にまとめる','AIに資料を読ませる仕組み（RAG）を調べ、本業での使い道を考える','Pythonで簡単なデータ集計を1つ書いてみる','半導体の作られ方（設計・製造・後工程）を図にする','画像検査AIが製造現場でどう使われているかを調べる','APIとは何かを、実際の例で説明できるようにする','ExcelのPower Queryで、表の整形を1つ試す','量子コンピュータで今できることと、できないことをまとめる']],
 ['起業の種',['身の回りの「負」を1つ選び、なぜまだ解かれていないかを3行で書く','海外で伸びている小さなサービスを1つ調べ、日本向けに置き換えて考える','新しいサービスの紹介サイトで今週の上位を見て、仕組みを1つ書き出す','1人で始められるサブスクの事例を1つ調べる','本業の「面倒」を3つ書き出し、道具にできないか考える','1つの商品で、原価・競合・価値から値段を試算する','小さな会社の失敗例を1つ読み、崩れた原因を書く','ずる賢い考え方で、今週の案を1つ点数にする']]
];
function studyFor(dateStr){
 const[y,m,d]=dateStr.split('-').map(Number);const n=Math.floor(Date.UTC(y,m-1,d)/864e5);
 const cat=STUDY[n%3];let k=Math.floor(n/3);
 for(let i=0;i<cat[1].length;i++){const t='勉強（'+cat[0]+'）：'+cat[1][(k+i)%cat[1].length];if(!hidden(t))return t}
 return '勉強（'+cat[0]+'）：'+cat[1][k%cat[1].length];
}
const SAMPLE=[
 {t:'近所を散歩して、知らない道を1本通る',m:30,p:'out',e:2,v:'move'},
 {t:'部屋の1か所だけ片付ける',m:30,p:'in',e:2,v:'move'},
 {t:'noteの下書きを書く',m:60,p:'in',e:2,v:'make'},
 {t:'日本酒の味のデータベースで、知らない銘柄を調べる',m:30,p:'in',e:1,v:'calm'},
 {t:'行ったことのないカフェで過ごす',m:60,p:'rain',e:1,v:'calm'},
 {t:'寒菊に似た1本を、酒屋まで探しに行く',m:120,p:'rain',e:2,v:'move'},
 {t:'料理を1品、ていねいに作る',m:60,p:'in',e:2,v:'make'},
 {t:'昼寝をする',m:30,p:'in',e:1,v:'calm'},
 {t:'銭湯かサウナに行く',m:120,p:'rain',e:1,v:'calm'},
 {t:'気になっていた展示を見に行く',m:240,p:'rain',e:2,v:'move'},
 {t:'映画を1本選んで、通しで観る',m:120,p:'in',e:1,v:'calm'}
];
const GROW=[
 {t:'仕事に関わる本を1章読み、要点を3行にまとめる',m:60,p:'in',e:1,v:'make'},
 {t:'英語のニュースを1本読み、知らない単語を5つ覚える',m:30,p:'in',e:1,v:'calm'},
 {t:'気になるAIの使い方を1つ試して、結果をメモする',m:60,p:'in',e:2,v:'make'},
 {t:'経済ニュースを1本選び、自分の言葉で要約する',m:30,p:'in',e:1,v:'make'},
 {t:'今週うまくいかなかったことと、その原因を書き出す',m:30,p:'in',e:1,v:'calm'},
 {t:'資格の問題を10問だけ解く',m:60,p:'in',e:2,v:'make'},
 {t:'図書館で、知らない分野の棚から1冊借りる',m:60,p:'rain',e:1,v:'calm'},
 {t:'起業の事例を1つ調べ、自分ならどう真似るか書く',m:60,p:'in',e:2,v:'make'},
 {t:'ストレッチを20分、ていねいにやる',m:30,p:'in',e:1,v:'move'},
 {t:'家計の固定費を1つ見直す',m:60,p:'in',e:2,v:'make'},
 {t:'料理のレパートリーを1品増やす',m:60,p:'in',e:2,v:'make'},
 {t:'人に説明するつもりで、最近学んだことを1枚にまとめる',m:60,p:'in',e:2,v:'make'},
 {t:'ニュースの見出しを10本読み、気になった1本を深掘りする',m:30,p:'in',e:1,v:'make'},
 {t:'新しく知った言葉を5つ調べて、自分用の辞書に足す',m:30,p:'in',e:1,v:'calm'},
 {t:'無料のオンライン講座を1本見て、要点を書く',m:60,p:'in',e:1,v:'make'},
 {t:'仕事の段取りを1つ見直して、手順書にする',m:60,p:'in',e:2,v:'make'},
 {t:'1か月後の自分にやってほしいことを3つ書く',m:30,p:'in',e:1,v:'calm'},
 {t:'苦手なことを1つ選び、15分だけ練習する',m:30,p:'in',e:2,v:'make'},
 {t:'好きなことを3分で話す練習をする',m:30,p:'in',e:1,v:'make'},
 {t:'平均とばらつきを、身近な数字で計算してみる',m:60,p:'in',e:2,v:'make'},
 {t:'歩きながら、店や看板の工夫を3つメモする',m:60,p:'out',e:2,v:'move'},
 {t:'姿勢を整える体操を15分やる',m:30,p:'in',e:1,v:'move'}
];
const RAND=[
 {t:'行ったことのない駅で降りて、1時間歩く',m:120,p:'out',e:2,v:'move'},
 {t:'しばらく話していない友人に近況を送る',m:30,p:'in',e:1,v:'calm'},
 {t:'夕日を見に、見晴らしのいい場所へ行く',m:60,p:'out',e:1,v:'calm'},
 {t:'初めての国のレシピで1品作る',m:120,p:'in',e:2,v:'make'},
 {t:'地元の小さな資料館か美術館に行く',m:120,p:'rain',e:1,v:'calm'},
 {t:'写真を10枚だけ撮ると決めて散歩する',m:60,p:'out',e:2,v:'move'},
 {t:'誰かに手紙かはがきを1通書く',m:30,p:'in',e:1,v:'make'},
 {t:'知らないジャンルの音楽を、アルバム1枚通して聴く',m:60,p:'in',e:1,v:'calm'},
 {t:'日帰り温泉に行く',m:240,p:'rain',e:1,v:'calm'},
 {t:'公園でコーヒーを淹れて飲む',m:60,p:'out',e:1,v:'calm'},
 {t:'今日の出来事を手書きで日記にする',m:30,p:'in',e:1,v:'make'},
 {t:'近くのお祭りやイベントを調べて、1つ行ってみる',m:120,p:'rain',e:2,v:'move'},
 {t:'普段入らない種類のお店に入ってみる',m:60,p:'rain',e:1,v:'move'},
 {t:'部屋の模様替えを1か所だけする',m:60,p:'in',e:2,v:'make'},
 {t:'乗ったことのない路線のバスで、終点まで行ってみる',m:120,p:'rain',e:1,v:'move'},
 {t:'作った料理の盛り付けを工夫して、写真に撮る',m:60,p:'in',e:2,v:'make'},
 {t:'近所の神社やお寺をめぐる',m:60,p:'out',e:2,v:'move'},
 {t:'子どもの頃に好きだった遊びを1つやってみる',m:60,p:'in',e:2,v:'move'},
 {t:'古本屋で気になる1冊を探す',m:60,p:'rain',e:1,v:'calm'},
 {t:'部屋の明かりを落として、ゆっくりお茶をいれる',m:30,p:'in',e:1,v:'calm'},
 {t:'地元の商店街を端から端まで歩く',m:60,p:'out',e:2,v:'move'},
 {t:'知らない国の映画を1本観る',m:120,p:'in',e:1,v:'calm'},
 {t:'スケッチか落書きを1枚描く',m:30,p:'in',e:1,v:'make'},
 {t:'公園のベンチで本を読む',m:60,p:'out',e:1,v:'calm'},
 {t:'季節の花が咲いている場所を調べて、見に行く',m:120,p:'out',e:2,v:'move'}
];
const REL=[
 [/日本酒|酒/,[{t:'酒蔵見学を調べて、行ける蔵を1つ決める',m:30,p:'in',e:1,v:'calm'},{t:'飲んだ日本酒の感想を3行で記録する',m:30,p:'in',e:1,v:'make'},{t:'日本酒に合うつまみを1品作る',m:60,p:'in',e:2,v:'make'},{t:'酒屋で店の人におすすめを聞いてみる',m:60,p:'rain',e:1,v:'calm'}]],
 [/本|読/,[{t:'本屋で表紙だけを見て1冊選ぶ',m:60,p:'rain',e:1,v:'calm'},{t:'読んだ本の感想を、noteの下書きにする',m:60,p:'in',e:2,v:'make'}]],
 [/散歩|歩/,[{t:'神社かお寺を目印にして、違う道を歩く',m:60,p:'out',e:2,v:'move'},{t:'歩いた道を地図に書き込む',m:30,p:'in',e:1,v:'make'}]],
 [/note|書/,[{t:'書きたいネタを3つメモする',m:30,p:'in',e:1,v:'make'},{t:'前に書いた下書きを1本読み直して直す',m:60,p:'in',e:2,v:'make'}]],
 [/カフェ|コーヒー/,[{t:'カフェで飲んだ豆を買って、家で淹れてみる',m:60,p:'rain',e:1,v:'make'}]],
 [/料理/,[{t:'作った料理を写真と一緒に記録する',m:30,p:'in',e:1,v:'make'},{t:'旬の食材を1つ買って、使い方を調べる',m:60,p:'rain',e:1,v:'make'}]],
 [/映画/,[{t:'観た映画の監督の、別の作品を1本選ぶ',m:30,p:'in',e:1,v:'calm'}]],
 [/片付/,[{t:'使っていない物を1つ手放す',m:30,p:'in',e:1,v:'move'}]],
 [/銭湯|サウナ|温泉/,[{t:'行ったことのない地域の銭湯を調べて行く',m:120,p:'rain',e:1,v:'calm'}]],
 [/展示|美術/,[{t:'見た展示の感想を一言で書いておく',m:30,p:'in',e:1,v:'make'}]],
 [/調べ|データベース/,[{t:'調べたことを1枚にまとめる',m:30,p:'in',e:1,v:'make'}]],
 [/ランニング|走/,[{t:'走ったことのないコースを1本決める',m:30,p:'in',e:1,v:'calm'}]],
 [/筋トレ/,[{t:'筋トレの種目を1つ増やして、やり方を調べる',m:30,p:'in',e:1,v:'make'}]]
];

/* ---------- state ---------- */
let st;
function fresh(){return{list:SAMPLE.map(x=>({...x})),core:CORE.map(x=>({...x})),inp:{wx:'sun',hp:2,md:['calm'],ts:'09:00',te:'21:00',meals:{b:{on:true,t:'08:30',m:30},l:{on:true,t:'12:00',m:60},d:{on:true,t:'18:30',m:60}}},inpW:{ts:'19:30',te:'22:30',meals:{b:{on:false,t:'07:00',m:30},l:{on:false,t:'12:00',m:60},d:{on:true,t:'19:00',m:45}}},modeOv:null,plan:null,log:[],swaps:[],sug:null,xp:{earned:0,spent:0},stat:{},rewards:[],redeems:[],wk:{},wkBest:0}}
function norm(s){const f=fresh();if(!s||typeof s!=='object')return f;
 const o={...f,...s};o.inp={...f.inp,...(s.inp||{})};o.inp.meals={...f.inp.meals,...((s.inp||{}).meals||{})};o.inp.md=mdArr(o.inp).filter(v=>MV[v]);if(!o.inp.md.length)o.inp.md=['calm'];const sw=s.inpW||{};o.inpW={...f.inpW,...sw};o.inpW.meals={...f.inpW.meals,...(sw.meals||{})};
 if(!Array.isArray(o.list))o.list=f.list;if(!Array.isArray(o.core))o.core=f.core;else{CORE.forEach(c=>{if(!o.core.some(x=>x.id===c.id))o.core.push({...c})});const sc=o.core.find(x=>x.id==='study');if(sc&&!sc.dif)sc.dif=3}if(!Array.isArray(o.log))o.log=[];if(!Array.isArray(o.swaps))o.swaps=[];if(!o.xp||typeof o.xp!=='object')o.xp={earned:0,spent:0};if(!o.stat||typeof o.stat!=='object')o.stat={};if(!Array.isArray(o.rewards))o.rewards=[];if(!Array.isArray(o.redeems))o.redeems=[];if(!s.wk||typeof s.wk!=='object'){o.wk={};o.log.forEach(l=>{if(l.d&&isOffDay(l.d)){const w=wkOf(l.d);o.wk[w]=(o.wk[w]||0)+1}})}if(!(o.wkBest>=0))o.wkBest=0;
 o.log=o.log.filter(l=>l.d&&daysAgo(l.d)<=30);o.swaps=o.swaps.filter(w=>w.d&&daysAgo(w.d)<=30);return o}
function load(){try{return norm(JSON.parse(localStorage.getItem(K)))}catch(e){return fresh()}}
function save(){try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}}

/* ---------- swaps (30 days, hide after 2) ---------- */
function swapCount(t){return st.swaps.filter(w=>w.t===t&&daysAgo(w.d)<=30).length}
const hidden=t=>swapCount(t)>=2;

/* ---------- daily suggestions ---------- */
function daily(){
 const day=today(),ver=(st.ext&&st.ext.u)||'';if(st.sug&&st.sug.d===day&&st.sug.v===3&&(st.sug.u||'')===ver)return st.sug.items;
 const r=rng(day+ver),have=new Set(st.list.map(x=>x.t)),seen=st.seen||{};
 const fresh=t=>!seen[t]||daysAgo(seen[t])>7||seen[t]===day;
 const ext=(st.ext&&st.ext.items)||[],X=c=>ext.filter(x=>x.c===c).map(x=>({...x,_x:1}));
 const pick=(arr,n)=>{const u=new Set();return arr.filter(x=>!have.has(x.t)&&!hidden(x.t)&&!u.has(x.t)&&u.add(x.t)).map(x=>({x,k:r()+(fresh(x.t)?0:1)-(x._x?.5:0)})).sort((a,b)=>a.k-b.k).slice(0,n).map(o=>{const y={...o.x};delete y._x;return y})};
 const rel=X('rel');REL.forEach(([re,items])=>{if(st.list.some(x=>re.test(x.t))||st.core.some(x=>x.on&&re.test(x.t)))rel.push(...items)});
 const relItems=pick(rel,3).map(x=>({...x,c:'rel'}));const short=3-relItems.length;
 const items=[...pick([...X('grow'),...GROW],4+Math.ceil(short/2)).map(x=>({...x,c:'grow'})),...relItems,...pick([...X('rand'),...RAND],3+Math.floor(short/2)).map(x=>({...x,c:'rand'}))];
 st.seen=Object.fromEntries(Object.entries(seen).filter(([t,d])=>daysAgo(d)<=30));items.forEach(x=>st.seen[x.t]=day);
 st.sug={d:day,v:3,u:ver,items};save();return items;
}

/* ---------- scheduling ---------- */
function ok(x,inp,start){
 if(x.e>inp.hp)return false;
 if(x.p==='out'&&(inp.wx==='rain'||inp.wx==='snow'))return false;
 if(x.p!=='in'&&start>=17*60)return false;
 if(/昼寝/.test(x.t)&&(start<12*60||start>=17*60))return false;
 return !hidden(x.t);
}
function score(x,inp){let s=Math.random();const md=mdArr(inp),ms=mdsOf(x),hit=md.filter(v=>ms.has(v)).length;if(hit)s+=3+(hit-1)*1.2;if(md.includes('new')&&!(st.stat&&st.stat[x.t]))s+=1.2;if(inp.hp===1&&x.e===1)s+=1;if(inp.wx==='sun'&&x.p!=='in'&&inp.hp>1)s+=.8;return s}
const THEMES=[/銭湯|サウナ|温泉/,/日本酒|酒/,/カフェ|コーヒー/,/散歩|歩/,/note|日記|手紙|書く/,/料理|レシピ|つまみ/,/映画|音楽/];
function clash(t,usedT){return THEMES.some(re=>re.test(t)&&usedT.some(u=>re.test(u)))}
function pool(){return st.list.map(x=>({...x,c:'list'}))}
function extra(){const seen=new Set();return[...GROW.map(x=>({...x,c:'grow'})),...RAND.map(x=>({...x,c:'rand'})),...REL.flatMap(r=>r[1]).map(x=>({...x,c:'rel'}))].filter(x=>!seen.has(x.t)&&seen.add(x.t))}
function mergeGaps(b){
 const nice=x=>x&&x.k==='act'&&x.c!=='core'&&x.c!=='study';
 for(let i=0;i<b.length;i++){const g=b[i];if(g.k!=='gap')continue;
  const pv=b[i-1],nx=b[i+1];
  if(nice(pv)&&pv.e===g.s)pv.e=g.e;
  else if(nice(nx)&&nx.s===g.e)nx.s=g.s;
  else if(g.e-g.s>=30){g.k='free';g.t='空き（リストに足すと予定が入ります）';continue}
  else if(pv&&pv.k==='meal'&&pv.e===g.s)pv.e=g.e;
  else if(nx&&nx.k==='meal'&&nx.s===g.e)nx.s=g.s;
  else if(pv&&pv.k!=='rest'&&pv.e===g.s)pv.e=g.e;
  else if(nx&&nx.s===g.e)nx.s=g.s;
  else if(pv&&pv.e===g.s)pv.e=g.e;
  else continue;
  b.splice(i,1);i--}
 return b.filter(x=>x.k!=='gap');
}
function build(inp){
 const S=toM(inp.ts),E=toM(inp.te);if(S==null||E==null||E-S<60)return null;
 const fixed=[];
 [['b','朝ごはん'],['l','昼ごはん'],['d','夕ごはん']].forEach(([k,t])=>{const m=inp.meals[k];if(!m||!m.on)return;const a=toM(m.t);if(a==null)return;const s=Math.max(a,S),e=Math.min(a+(+m.m||30),E);if(e-s>=10)fixed.push({s,e,t,k:'meal'})});
 const free=(s,e)=>s>=S&&e<=E&&!fixed.some(f=>s<f.e&&f.s<e);
 /* 1) 枠（勉強・成長）を先に、目安の時刻に近い空きへ置く */
 const order=['study','run','gym','read'];
 const W=inp.q==='work';const cores=st.core.filter(c=>c.on&&(!W||c.id==='study'||c.id==='read')).sort((a,b)=>(order.indexOf(a.id)+1||9)-(order.indexOf(b.id)+1||9)).map(c=>({...c,t:c.id==='study'?studyFor(today()):c.t,c:c.id==='study'?'study':'core'}));
 const miss=[];
 cores.forEach(c=>{
  const pref=Math.min(Math.max(toM(c.at)??S,S),E-c.m);let placed=false;
  for(let d=0;d<=E-S&&!placed;d+=15){for(const s of d?[pref+d,pref-d]:[pref]){if(s<S||s+c.m>E)continue;if(free(s,s+c.m)&&ok(c,inp,s)){fixed.push({s,e:s+c.m,t:c.t,k:'act',c:c.c,m:c.m,dif:difOf(c)});placed=true;break}}}
  if(!placed)miss.push(c.id==='study'?'勉強':c.t);
 });
 fixed.sort((a,b)=>a.s-b.s);
 /* 2) 残りの空きをやりたいことリストだけで埋める。90分続いたら15分休憩 */
 const P=W?pool().filter(isLearn):pool(),used=new Set(),out=[];let short=false;
 const segs=[];let cur=S;fixed.forEach(f=>{if(f.s>cur)segs.push([cur,f.s]);segs.push(f);cur=Math.max(cur,f.e)});if(cur<E)segs.push([cur,E]);
 let since=0;
 segs.forEach(g=>{
  if(!Array.isArray(g)){out.push(g);since=g.k==='meal'?0:since+(g.e-g.s);return}
  let t=g[0];const end=g[1];
  while(end-t>=30){
   if(since>=90&&end-t>=45){out.push({s:t,e:t+15,t:'休憩',k:'rest'});t+=15;since=0;continue}
   const c=P.map((x,i)=>({x,i})).filter(o=>!used.has(o.i)&&o.x.m<=end-t&&ok(o.x,inp,t)).map(o=>({...o,sc:score(o.x,inp)-(clash(o.x.t,out.concat(fixed).map(b=>b.t))?2.5:0)})).sort((a,b)=>b.sc-a.sc)[0];
   let x=c?c.x:null;
   if(c)used.add(c.i);
   else{const l=out[out.length-1],cnt=y=>out.filter(b=>b.t===y.t).length;x=P.filter(y=>y.m<=end-t&&ok(y,inp,t)&&!(l&&l.t===y.t)&&cnt(y)<2).map(y=>({y,sc:score(y,inp)})).sort((a,b)=>b.sc-a.sc).map(o=>o.y)[0];short=true}
   if(!x)break;
   out.push({s:t,e:t+x.m,t:x.t,k:'act',c:x.c,m:x.m,dif:difOf(x)});t+=x.m;since+=x.m;
  }
  if(end>t){out.push({s:t,e:end,k:'gap',t:''});if(end-t>=30)short=true}
 });
 const b=mergeGaps(out);
 return{d:today(),inp:JSON.parse(JSON.stringify(inp)),b,miss,short};
}
function swap(j){
 const p=st.plan,b=p.b[j],len=b.e-b.s;
 st.swaps.push({t:b.t,d:today()});
 const usedT=new Set(p.b.filter(x=>x.k==='act').map(x=>x.t));
 const c=(p.inp.q==='work'?pool().filter(isLearn):pool()).filter(x=>!usedT.has(x.t)&&x.m<=len&&ok(x,p.inp,b.s)).map(x=>({x,sc:score(x,p.inp)})).sort((a,c2)=>c2.sc-a.sc).map(o=>o.x)[0];
 if(!c){st.swaps.pop();toast('この時間に入る別の案がありません');return}
 const nb={s:b.s,e:b.s+c.m,t:c.t,k:'act',c:c.c,m:c.m,dif:difOf(c)};
 const rep=[nb];if(len>c.m)rep.push({s:nb.e,e:b.e,k:'gap',t:''});
 p.b.splice(j,1,...rep);p.b=mergeGaps(p.b);
 toast(hidden(b.t)?'「'+b.t+'」は30日で2回替えたので、しばらく出しません':'別の予定に替えました');
}

/* ---------- reorder ---------- */
function runsOf(b){const r=[];let cur=null;b.forEach((x,i)=>{if(x.k==='meal'){cur=null;return}if(!cur){cur={s:x.s,e:x.e,acts:[]};r.push(cur)}cur.e=x.e;if(x.k==='act')cur.acts.push(x)});return r}
function layout(run){
 const out=[];let t=run.s,since=0;const dur=a=>a.m||a.e-a.s;
 run.acts.forEach((a,i)=>{a._r=run.acts.slice(i).reduce((x,y)=>x+dur(y),0)});
 for(const a of run.acts){const m=dur(a);
  if(since>=90&&run.e-t>=15+a._r){out.push({s:t,e:t+15,t:'休憩',k:'rest'});t+=15;since=0}
  if(t+m>run.e)return null;
  const o={...a,s:t,e:t+m};delete o._r;out.push(o);t+=m;since+=m}
 if(run.e>t)out.push({s:t,e:run.e,k:'gap',t:''});
 return mergeGaps(out);
}
function move(j,dir){
 const p=st.plan,acts=p.b.map((x,i)=>x.k==='act'?i:-1).filter(i=>i>=0),pos=acts.indexOf(j),k=acts[pos+dir];
 if(k==null){toast(dir<0?'これより前の予定はありません':'これより後の予定はありません');return false}
 const A=p.b[j],B=p.b[k],runs=runsOf(p.b);
 runs.forEach(r=>{r.acts=r.acts.map(x=>x===A?B:x===B?A:x)});
 const laid=runs.map(layout);if(laid.some(x=>!x)){toast('入れ替えると時間に収まらないので、動かせません');return false}
 const nb=[];let ri=0,inRun=false;p.b.forEach(x=>{if(x.k==='meal'){nb.push(x);inRun=false;return}if(!inRun){nb.push(...laid[ri++]);inRun=true}});
 p.b=nb;return true;
}
/* ---------- streak (weeks with a Day OFF quest done) ---------- */
function streak(){const cur=weekKey(),has=w=>(st.wk[w]||0)>0,now=has(cur);let w=now?cur:wkPrev(cur),n=0;while(has(w)){n++;w=wkPrev(w)}if(n>(st.wkBest||0))st.wkBest=n;return{n,now,best:st.wkBest||0}}
function wkAdd(b,v){if(!st.plan||st.plan.inp.q==='work')return false;const w=weekKey(),was=(st.wk[w]||0)>0;st.wk[w]=Math.max(0,(st.wk[w]||0)+v);if(!st.wk[w])delete st.wk[w];return v>0&&!was}
/* ---------- render ---------- */
let tt;function toast(m){const el=$('toast');el.textContent=m;el.hidden=false;clearTimeout(tt);tt=setTimeout(()=>el.hidden=true,3200)}
function seg(id,arr,key){const cur=st.inp[key];$(id).innerHTML=arr.map(([v,l])=>'<button type="button" data-v="'+v+'" aria-pressed="'+(Array.isArray(cur)?cur.includes(v):String(cur)===String(v))+'">'+l+'</button>').join('');}
function mealsUI(){const L={b:'朝',l:'昼',d:'夕'};$('meals').innerHTML=Object.keys(L).map(k=>{const m=I().meals[k];return '<div class="meal"><label><input type="checkbox" id="mo-'+k+'" '+(m.on?'checked':'')+'>'+L[k]+'</label><input type="time" id="mt-'+k+'" value="'+esc(m.t)+'" aria-label="'+L[k]+'ごはんの時刻"><select id="mm-'+k+'" aria-label="'+L[k]+'ごはんの長さ">'+[15,30,45,60,90].map(x=>'<option value="'+x+'"'+(+m.m===x?' selected':'')+'>'+x+'分</option>').join('')+'</select></div>'}).join('')}
function inputs(){const q=mode();$('qm').innerHTML=QM.map(([v,l])=>'<button type="button" data-q="'+v+'" aria-pressed="'+(q===v)+'">'+l+'</button>').join('');$('qmn').textContent=q==='work'?'平日は入力なしで、21時から22時に学びのタスクを自動で入れます。休みの日は「Day OFF QUEST」に切り替えてください。':'やりたいことリスト全体から1日を組みます。'+(autoMode()==='work'?'今日は平日ですが、Day OFF QUESTにしています。':'');['mdr','tsr','mlr','wxr','hpr','mk','pn'].forEach(id=>$(id).hidden=q==='work');seg('wx',WX,'wx');seg('hp',HP,'hp');seg('md',MD,'md');$('ts').value=I().ts;$('te').value=I().te;mealsUI()}
const why=inp=>{if(inp.q==='work')return 'Business days QUEST：21時から22時に学びを入れました。「替える」でリストの学びの項目にも替えられます。';const w=WX.find(x=>x[0]===inp.wx)[1],h=HP.find(x=>x[0]==inp.hp)[1],m=MD.filter(x=>mdArr(inp).includes(x[0])).map(x=>x[1]).join('と')||'気分なし';return w+'・'+h+'・'+m+'で組みました。'};
const tag=c=>CT[c]?'<span class="tag '+CT[c][0]+'">'+CT[c][1]+'</span>':'';
function curBlock(){const p=st.plan;if(!p||p.d!==today())return null;const n=nowM();return p.b.find(b=>b.s<=n&&n<b.e)||null}
function drawNow(){
 const d=new Date();$('dt').textContent=(d.getMonth()+1)+'月'+d.getDate()+'日（'+'日月火水木金土'[d.getDay()]+'）　ver.'+VER;
 const p=st.plan,cb=curBlock();
 if(!p||p.d!==today()){$('now').innerHTML='<div class="lb">今日の予定はまだありません</div><h2>天気と気分を選んで、1日を組みましょう</h2><div class="rw"><a class="btn c" href="#plan" style="text-decoration:none;display:inline-grid;place-items:center">予定を組む</a></div>';return}
 if(!cb){const nx=p.b.find(b=>b.s>nowM());$('now').innerHTML=nx?'<div class="lb">次の予定 '+hm(nx.s)+'から</div><h2>'+tag(nx.c)+esc(nx.t)+'</h2>':'<div class="lb">今日の予定はおしまいです</div><h2>おつかれさまでした</h2>';return}
 const j=p.b.indexOf(cb);
 $('now').innerHTML='<div class="lb">今やること '+hm(cb.s)+'〜'+hm(cb.e)+'（あと'+(cb.e-nowM())+'分）</div><h2>'+tag(cb.c)+esc(cb.t)+'</h2>'+(cb.k==='act'?'<div class="rw"><button class="sm" data-dn="'+j+'" aria-pressed="'+!!cb.done+'">やった</button><button class="sm" data-sw="'+j+'">替える</button></div>':'');
}
function drawPlan(){
 const el=$('plan'),p=st.plan;
 if(!p){el.innerHTML='<div class="empty" style="margin-top:14px">「予定を組む」を押すと、ここに今日の予定が並びます。</div>';return}
 const n=nowM(),isT=p.d===today();
 el.innerHTML='<p class="why">'+(isT?'':'（'+esc(p.d)+'の予定）')+esc(why(p.inp))+(p.short&&p.inp.q==='work'?' 学びの項目が足りないので、同じ項目を2回入れたり延ばしたりしています。今日の提案から学びの項目をリストに足してください。':'')+(p.short&&p.inp.q!=='work'?' やりたいことリストの予定が足りないので、同じ予定を2回入れたり延ばしたりしています。今日の提案からリストに足してください。':'')+(p.miss&&p.miss.length?' 「'+esc(p.miss.join('」「'))+'」は今日の条件では入れていません。':'')+'</p><ol class="tl">'+p.b.map((b,j)=>{
  const on=isT&&b.s<=n&&n<b.e;
  return '<li class="blk k-'+b.k+(on?' on':'')+(b.done?' dn':'')+'"><div class="tm">'+hm(b.s)+'<small>〜'+hm(b.e)+'</small></div><div class="tt">'+tag(b.c)+esc(b.t)+(b.k==='act'?'<br><button class="dfl" data-pd="'+j+'"'+(b.done?' disabled':'')+' aria-label="難易度を変える">'+DIF[b.dif||difOf(b)][0]+'・'+DIF[b.dif||difOf(b)][1]+'経験値 ▾</button>':'')+'</div>'+(b.k==='act'?'<div class="acts"><button class="sm" data-mv="'+j+'" data-d="-1" aria-label="上へ">▲</button><button class="sm" data-mv="'+j+'" data-d="1" aria-label="下へ">▼</button><button class="sm" data-sw="'+j+'">替える</button><button class="sm" data-dn="'+j+'" aria-pressed="'+!!b.done+'">やった</button></div>':'')+'</li>'}).join('')+'</ol><button class="sm" id="rb" style="margin-top:10px;padding:0 16px">全部組み直す</button>';
}
function drawIdeas(){
 const items=daily();
 $('wkn').textContent='毎日10個、新しい案が出ます。気に入ったものを「リストへ」で入れると、予定に入るようになります。';
 const have=new Set(st.list.map(x=>x.t));
 $('ideas').innerHTML=items.map((x,i)=>'<li><span class="t">'+tag(x.c)+esc(x.t)+'</span><span class="m">'+dl(x.m)+'・'+PL[x.p]+'</span>'+(have.has(x.t)?'<span class="m">リスト済み</span>':'<button class="sm" data-ad="'+i+'">リストへ</button>')+'</li>').join('')||'<li><span class="t">今日の提案はありません</span></li>';
}
function drawList(){
 const opt=(arr,cur)=>arr.map(([v,l])=>'<option value="'+v+'"'+(String(cur)===String(v)?' selected':'')+'>'+l+'</option>').join('');
 const MS=[[15,'15分'],[30,'30分'],[45,'45分'],[60,'1時間'],[90,'1時間半'],[120,'2時間'],[180,'3時間'],[240,'半日']];
 const ed=(x,full)=>'<li class="ed"><div class="eg">'+(full?'<label class="ew">やること<input id="e-t" maxlength="40" value="'+esc(x.t)+'"></label>':'')+
  '<label>時間<select id="e-m">'+opt(MS,x.m)+'</select></label>'+
  (full?'<label>場所<select id="e-p">'+opt([['in','家で'],['out','外で（晴れの日）'],['rain','外で（雨でも行ける）']],x.p)+'</select></label><label>体力<select id="e-e">'+opt([[1,'軽め'],[2,'ふつう'],[3,'しっかり']],x.e)+'</select></label><label>気分<select id="e-v">'+opt(MD,x.v)+'</select></label>':'')+
  '<label>難易度<select id="e-d">'+opt([[1,'かんたん'],[2,'ふつう'],[3,'むずかしい']],difOf(x))+'</select></label></div>'+
  '<div class="ea"><button class="sm sv" data-es="1">保存</button><button class="sm" data-ec="1">やめる</button>'+(full?'<button class="sm del" data-ex="1">消す</button>':'')+'</div></li>';
 const coreName=c=>c.id==='study'?'勉強（今日は'+esc(studyFor(today()).replace(/^勉強（(.*?)）：[\s\S]*$/,'$1'))+'）':esc(c.t);
 $('core').innerHTML=st.core.map((c,i)=>uiEdit.k==='core'&&uiEdit.i===i?ed(c,false):
  '<li class="rw2"><input type="checkbox" data-co="'+i+'" '+(c.on?'checked':'')+' aria-label="'+esc(c.t)+'を入れる" class="cb"><button class="rowb" data-ce="'+i+'"><span class="t">'+coreName(c)+'</span><span class="m">'+dl(c.m)+'・'+DIF[difOf(c)][0]+(c.id==='study'?'・'+esc(studyFor(today()).replace(/^勉強（.*?）：/,'')):'')+'</span></button></li>').join('');
 $('list').innerHTML=st.list.map((x,i)=>uiEdit.k==='list'&&uiEdit.i===i?ed(x,true):
  '<li class="rw2"><button class="rowb" data-le="'+i+'"><span class="t">'+esc(x.t)+(hidden(x.t)?' <span class="hid">しばらく出しません</span>':'')+'</span><span class="m">'+dl(x.m)+'・'+PL[x.p]+'・'+DIF[difOf(x)][0]+'</span></button></li>').join('')||'<li><span class="t">まだありません</span></li>';
}
const uiEdit={k:null,i:-1};
function drawXP(){
 const e=st.xp.earned,lv=lvOf(e),av=e-st.xp.spent,pct=Math.round(lv.into/lv.need*100);
 const sk=streak();
 $('xph').innerHTML='<b>レベル'+lv.L+'</b><span class="xb"><i style="width:'+pct+'%"></i></span><span>次まで '+(lv.need-lv.into)+'</span><button class="stk'+(sk.now?' lit':'')+'" id="stk" type="button" aria-label="'+sk.n+'週連続。カードを引く">'+(sk.n?sk.n+'週連続':'連続 0週')+'</button>';
 $('skn').textContent=sk.n;$('skb').textContent=sk.best;$('skw').textContent=sk.now?'達成':'まだ';
 $('skt').textContent=sk.now?'今週はもうクエストをこなしました。来週も1つこなすと'+(sk.n+1)+'週連続です。':sk.n?'今週はまだです。日曜までに休日のクエストを1つ「やった」にすると'+(sk.n+1)+'週連続になります。':'休日のクエストを1つ「やった」にすると、1週目が始まります。1週空くと0に戻ります。';
 $('lvn').textContent=lv.L;$('xpe').textContent=e;$('xpa').textContent=av;$('xpbar').style.width=pct+'%';
 $('xpt').textContent='次のレベルまで あと'+(lv.need-lv.into)+' 経験値（かんたん10・ふつう25・むずかしい50）';
 $('rw').innerHTML=st.rewards.map((r,i)=>'<li><span class="t">'+esc(r.name)+'</span><span class="m">'+r.cost+' 経験値</span><button class="sm" data-rx="'+i+'"'+(av<r.cost?' disabled':'')+'>交換する</button><button class="x" data-rd="'+i+'" aria-label="消す">×</button></li>').join('')||'<li><span class="t" style="color:var(--soft)">ご褒美はまだありません。下で名前と必要な経験値を決めて足せます。</span></li>';
 $('rh').innerHTML=st.redeems.slice(-5).reverse().map(r=>'<li><span class="t">'+esc(r.name)+' と交換</span><span class="m">'+esc(r.d.slice(5).replace('-','/'))+'・'+r.cost+'</span></li>').join('');
}
function drawLook(){
 const ent=Object.entries(st.stat);
 const by={};ent.forEach(([k,v])=>{const c=CT[v.c]?CT[v.c][1]:'リスト';const o=by[c]||(by[c]={n:0,min:0});o.n+=v.n;o.min+=v.min});
 const mx=Math.max(1,...Object.values(by).map(o=>o.min));
 $('lc').innerHTML=Object.entries(by).sort((a,b)=>b[1].min-a[1].min).map(([c,o])=>'<div class="lcr"><span>'+esc(c)+'</span><span class="lb2"><i style="width:'+Math.round(o.min/mx*100)+'%"></i></span><span class="m">'+o.n+'回・'+o.min+'分</span></div>').join('')||'<p class="note">まだ記録がありません。</p>';
 $('lt').innerHTML=ent.length?'<table class="stack"><thead><tr><th>項目</th><th>回数</th><th>時間</th><th>経験値</th></tr></thead><tbody>'+ent.sort((a,b)=>b[1].n-a[1].n||b[1].min-a[1].min).map(([k,v])=>'<tr><td>'+esc(k)+'</td><td>'+v.n+'回</td><td>'+v.min+'分</td><td>'+v.xp+'</td></tr>').join('')+'</tbody></table>':'';
}
function drawLog(){drawXP();drawLook();
 const td=st.log.filter(l=>l.d===today()),mins=td.reduce((a,l)=>a+(l.m||0),0),all=st.log.reduce((a,l)=>a+(l.m||0),0);
 $('n1').textContent=td.length;$('n2').textContent=mins;$('n3').textContent=all;
 $('br').style.width=Math.min(100,mins/180*100)+'%';
 $('bt').textContent=mins>=180?'今日の目標180分に届きました。':'今日の目標は180分です。あと'+(180-mins)+'分。';
 const g={};st.swaps.forEach(w=>{(g[w.t]=g[w.t]||[]).push(w.d)});
 $('sw').innerHTML=Object.entries(g).sort((a,b)=>b[1].length-a[1].length).map(([t,ds])=>'<li><span class="t">'+esc(t)+(ds.length>=2?' <span class="hid">もう出しません</span>':'')+'</span><span class="m">'+ds.length+'回<br>最後 '+esc(ds[ds.length-1].slice(5).replace('-','/'))+'</span><button class="sm" data-un="'+esc(t)+'">戻す</button></li>').join('')||'<li><span class="t">まだありません</span></li>';
}
function all(){drawNow();drawPlan();drawIdeas();drawList();drawLog()}
function route(){const v=(location.hash||'#plan').slice(1);const ok=['plan','ideas','list','log'].includes(v)?v:'plan';['plan','ideas','list','log'].forEach(x=>{$('v-'+x).hidden=x!==ok});document.querySelectorAll('nav a').forEach(a=>a.setAttribute('aria-current',a.dataset.v===ok?'page':'false'))}

/* ---------- card ---------- */
const WORDS=[['集中','ひとつのことだけに、今日の力を使う'],['挑戦','少しだけ、いつもより難しいほうを選ぶ'],['規律','決めたことを、気分より先にやる'],['継続','小さくても、今日もつなげる'],['好奇心','知らないものに、ひとつ手を伸ばす'],['一歩','完璧より、まず動き出す'],['整える','部屋と頭の中を、少しだけ軽くする'],['休息','しっかり休むのも、クエストのうち'],['発見','いつもの道で、新しいものを探す'],['丁寧','急がず、ひとつずつ仕上げる'],['勇気','後回しにしていたことに、手をつける'],['準備','明日の自分が楽になることを、ひとつ']];
let lastW=-1,hidAt=0;
function recQuest(){
 const p=st.plan,n=nowM();
 if(p&&p.d===today()){const a=p.b.filter(b=>b.k==='act'&&!b.done);if(!p.b.some(b=>b.k==='act'))return null;const c=a.find(b=>b.s<=n&&n<b.e)||a.find(b=>b.s>=n)||a[0];return c?{t:c.t,c:c.c,s:hm(c.s)+'から'}:{t:'今日の予定はすべてやりました',c:'',s:'おつかれさまでした'}}
 if(mode()==='work')return{t:studyFor(today()),c:'study',s:'21時から'};
 const it=daily(),g=it.filter(x=>x.c==='grow');const x=g[0]||it[0];return x?{t:x.t,c:x.c,s:'予定を組むとリストから入ります'}:null;
}
function showCard(){
 const ov=$('ov');if(!ov||!st)return;
 let i;do{i=Math.floor(Math.random()*WORDS.length)}while(i===lastW&&WORDS.length>1);lastW=i;
 const w=WORDS[i],q=recQuest(),sk=streak();
 $('cfw').textContent=w[0];$('cfl').textContent=w[1];
 $('cfq').innerHTML=q?'<span class="cql">今日のおすすめクエスト'+(q.s?'・'+esc(q.s):'')+'</span><span class="cqt">'+tag(q.c)+esc(q.t)+'</span>':'<span class="cql">今日のおすすめクエスト</span><span class="cqt">予定を組むと、ここに出ます</span>';
 $('cfs').textContent=sk.n?sk.n+'週連続'+(sk.now?'（今週も達成）':'（今週はまだ）'):'連続記録 0週';
 ov.classList.remove('flip');ov.hidden=false;
 const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(rm)ov.classList.add('flip');else{void ov.offsetWidth;setTimeout(()=>ov.classList.add('flip'),450)}
 setTimeout(()=>{const b=$('cgo');if(b)b.focus()},rm?0:1300);
}
function hideCard(){const ov=$('ov');if(ov)ov.hidden=true}

/* ---------- events ---------- */
$('ov').addEventListener('click',e=>{const ov=$('ov');if(!ov.classList.contains('flip')){ov.classList.add('flip');return}if(e.target.closest('#cgo')||e.target===ov||e.target.closest('.cin'))hideCard()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('ov').hidden)hideCard()});
$('xph').addEventListener('click',e=>{if(e.target.closest('#stk'))showCard()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)hidAt=Date.now();else if(hidAt&&Date.now()-hidAt>=30*60e3){hidAt=0;if(ensureWork())inputs();all();showCard()}});
function onSeg(id,key){$(id).addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;const v=b.dataset.v;if(key==='md'){const a=mdArr(st.inp).slice(),i=a.indexOf(v);if(i>=0){if(a.length>1)a.splice(i,1);else{toast('気分は1つ以上選んでください');return}}else a.push(v);st.inp.md=a}else st.inp[key]=key==='hp'?+v:v;save();inputs()})}
onSeg('wx','wx');onSeg('hp','hp');onSeg('md','md');
['ts','te'].forEach(id=>$(id).addEventListener('change',()=>{st.inp[id]=$(id).value;save()}));
$('meals').addEventListener('change',e=>{const id=e.target.id;const k=id.slice(3),m=I().meals[k];if(!m)return;if(id.startsWith('mo-'))m.on=e.target.checked;if(id.startsWith('mt-'))m.t=e.target.value;if(id.startsWith('mm-'))m.m=+e.target.value;save()});
$('qm').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;st.modeOv=b.dataset.q===autoMode()?null:{d:today(),m:b.dataset.q};save();inputs();ensureWork();all()});
$('mk').addEventListener('click',()=>{if(mode()!=='work'){I().ts=$('ts').value;I().te=$('te').value}const W=mode()==='work';const p=build(W?workInp():{...st.inp,ts:I().ts,te:I().te,meals:I().meals,q:'off'});if(!p){toast('活動時間は1時間以上にしてください');return}st.plan=p;save();all();$('plan').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
function blockActs(e){
 const sw=e.target.closest('[data-sw]'),dn=e.target.closest('[data-dn]'),mv=e.target.closest('[data-mv]');
 if(mv){if(move(+mv.dataset.mv,+mv.dataset.d)){save();all()}return}
 const pd=e.target.closest('[data-pd]');
 if(pd){const b=st.plan.b[+pd.dataset.pd];if(!b||b.done)return;const nd=(b.dif||difOf(b))%3+1;b.dif=nd;
  const src=b.c==='study'?st.core.find(c=>c.id==='study'):b.c==='core'?st.core.find(c=>c.t===b.t):st.list.find(x=>x.t===b.t);if(src)src.dif=nd;
  syncDif();save();all();toast('難易度を「'+DIF[nd][0]+'」にしました');return}
 if(e.target.id==='rb'){st.plan=build(st.plan.inp);save();all();return}
 if(sw){swap(+sw.dataset.sw);save();all();return}
 if(dn){const b=st.plan.b[+dn.dataset.dn];b.done=!b.done;
  const xp=DIF[b.dif||difOf(b)][1],key=statKey(b),mins=b.e-b.s,before=lvOf(st.xp.earned).L;
  const sv=st.stat[key]||(st.stat[key]={n:0,min:0,xp:0,c:b.c||'',last:''});
  if(b.done){st.log.push({d:today(),t:b.t,m:mins,c:b.c||'',xp});st.xp.earned+=xp;sv.n++;sv.min+=mins;sv.xp+=xp;sv.last=today();sv.c=b.c||sv.c;
   const first=wkAdd(b,1),after=lvOf(st.xp.earned).L;toast((after>before?'+'+xp+' 経験値　レベル'+after+'になりました':'+'+xp+' 経験値')+(first?'　今週のクエスト達成！'+streak().n+'週連続':''))}
  else{const i=st.log.map(l=>l.d===today()&&l.t===b.t).lastIndexOf(true);if(i>=0){const l=st.log[i];st.log.splice(i,1);const x2=l.xp||xp;st.xp.earned=Math.max(0,st.xp.earned-x2);sv.n=Math.max(0,sv.n-1);sv.min=Math.max(0,sv.min-(l.m||mins));sv.xp=Math.max(0,sv.xp-x2)}if(!sv.n)delete st.stat[key];wkAdd(b,-1)}
  save();all()}
}
$('plan').addEventListener('click',blockActs);$('now').addEventListener('click',blockActs);
$('ideas').addEventListener('click',e=>{const b=e.target.closest('[data-ad]');if(!b)return;const x=st.sug.items[+b.dataset.ad];st.list.push({t:x.t,m:x.m,p:x.p,e:x.e,v:x.v,dif:difOf(x)});save();all();toast('リストに入れました')});
function syncDif(){const p=st.plan;if(!p)return;p.b.forEach(b=>{if(b.k!=='act'||b.done)return;const src=b.c==='study'?st.core.find(c=>c.id==='study'):b.c==='core'?st.core.find(c=>c.t===b.t):st.list.find(x=>x.t===b.t);if(src)b.dif=difOf(src)})}

$('core').addEventListener('change',e=>{const co=e.target.dataset.co,cm=e.target.dataset.cm,cd=e.target.dataset.cd;if(co==null&&cm==null&&cd==null)return;if(cd!=null){st.core[+cd].dif=+e.target.value;syncDif();save();all();return}if(co!=null)st.core[+co].on=e.target.checked;if(cm!=null)st.core[+cm].m=+e.target.value;save();drawList()});
function renameIn(oldT,newT){if(oldT===newT)return;if(st.plan)st.plan.b.forEach(b=>{if(b.t===oldT&&!b.done)b.t=newT});st.swaps.forEach(w=>{if(w.t===oldT)w.t=newT});if(st.stat[oldT]&&!st.stat[newT]){st.stat[newT]=st.stat[oldT];delete st.stat[oldT]}}
function editClick(e,kind){
 const open=e.target.closest(kind==='list'?'[data-le]':'[data-ce]');
 if(open){uiEdit.k=kind;uiEdit.i=+(kind==='list'?open.dataset.le:open.dataset.ce);drawList();setTimeout(()=>{const f=$(kind==='list'?'e-t':'e-m');if(f)f.focus()},0);return}
 if(e.target.closest('[data-ec]')){uiEdit.k=null;drawList();return}
 if(e.target.closest('[data-ex]')&&kind==='list'){st.list.splice(uiEdit.i,1);uiEdit.k=null;save();all();toast('リストから消しました');return}
 if(e.target.closest('[data-es]')){
  const x=kind==='list'?st.list[uiEdit.i]:st.core[uiEdit.i];if(!x)return;
  if(kind==='list'){const t=$('e-t').value.trim();if(!t){toast('やることを書いてください');return}renameIn(x.t,t);x.t=t;x.p=$('e-p').value;x.e=+$('e-e').value;x.v=$('e-v').value}
  x.m=+$('e-m').value;x.dif=+$('e-d').value;uiEdit.k=null;syncDif();save();all();toast('直しました')}
}
$('list').addEventListener('click',e=>editClick(e,'list'));
$('core').addEventListener('click',e=>editClick(e,'core'));
$('add').addEventListener('submit',e=>{e.preventDefault();const t=$('nt').value.trim();if(!t)return;st.list.push({t,m:+$('nm').value,p:$('np').value,e:+$('ne').value,v:$('nv').value,dif:+$('nd').value});$('nt').value='';save();all();toast('リストに足しました')});
$('sw').addEventListener('click',e=>{const b=e.target.closest('[data-un]');if(!b)return;const t=b.dataset.un;st.swaps=st.swaps.filter(w=>w.t!==t);save();all();toast('「'+t+'」をまた出すようにしました')});
$('rw').addEventListener('click',e=>{const x=e.target.closest('[data-rx]'),d=e.target.closest('[data-rd]');
 if(x){const r=st.rewards[+x.dataset.rx],av=st.xp.earned-st.xp.spent;if(!r||av<r.cost)return;st.xp.spent+=r.cost;st.redeems.push({d:today(),name:r.name,cost:r.cost});save();all();toast('「'+r.name+'」と交換しました')}
 if(d){st.rewards.splice(+d.dataset.rd,1);save();all()}});
$('radd').addEventListener('submit',e=>{e.preventDefault();const n=$('rn').value.trim(),c=Math.round(+$('rc').value);if(!n||!(c>0))return;st.rewards.push({name:n,cost:c});$('rn').value='';save();all();toast('ご褒美を足しました')});
addEventListener('hashchange',route);

/* ---------- start ---------- */
function okIdea(x){return x&&typeof x.t==='string'&&x.t.trim()&&x.t.length<=60&&[15,30,45,60,90,120,180,240].includes(+x.m)&&PL[x.p]&&[1,2,3].includes(+x.e)&&MV[x.v]&&['grow','rel','rand'].includes(x.c)}
function loadIdeas(){fetch('ideas.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(!j||!Array.isArray(j.items))return;const items=j.items.filter(okIdea).map(x=>({t:x.t.trim(),m:+x.m,p:x.p,e:+x.e,v:x.v,c:x.c}));if(!items.length)return;const u=String(j.updated||'');if(st.ext&&st.ext.u===u&&st.ext.items.length===items.length)return;st.ext={u,items};save();all()}).catch(()=>{})}
function start(d){st=d&&d.list?norm(d):load();syncDif();inputs();ensureWork();route();all();showCard();setInterval(()=>{if(ensureWork()){inputs();all()}else drawNow()},30000);loadIdeas()}
window.claude?.hot?.snapshot?.(()=>st);
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
if('serviceWorker' in navigator&&location.protocol==='https:'&&location.hostname.endsWith('github.io')){navigator.serviceWorker.register('sw.js').catch(()=>{})}
}
