// Kids Accounts. Your Firebase details live in config.js, not here.
import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import {getAuth,initializeAuth,inMemoryPersistence,onAuthStateChanged,setPersistence,browserLocalPersistence,browserSessionPersistence,signInWithEmailAndPassword,createUserWithEmailAndPassword,updatePassword,deleteUser,signOut,sendPasswordResetEmail} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {initializeFirestore,doc,collection,onSnapshot,getDoc,getDocs,setDoc,updateDoc,writeBatch,runTransaction,serverTimestamp,Timestamp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
import {firebaseConfig,vapidKey} from './config.js';
const cfg={vapidKey:/PASTE/.test(vapidKey||'PASTE')?'':vapidKey};
if(/PASTE/.test(firebaseConfig.apiKey)){document.querySelector('#app').innerHTML='<main class="home"><div class="w"><h1>Almost there</h1><p style="margin-top:14px;font-size:18px">Paste your Firebase details into config.js. Step 4 of the setup guide shows where to find them.</p></div></main>';throw new Error('config.js is not filled in yet')}
const fb=initializeApp(firebaseConfig),auth=getAuth(fb),db=initializeFirestore(fb,{ignoreUndefinedProperties:true});

const $=q=>document.querySelector(q),app=$('#app'),dlg=$('#dlg');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fm=c=>(c<0?'-':'')+'$'+(Math.abs(c)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const cents=v=>{const t=String(v).replace(/[$,\s]/g,'');return /^\d*\.?\d{0,2}$/.test(t)&&+t>0?Math.round(+t*100):0};
const id=()=>Math.random().toString(36).slice(2,10);
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return iso(d)};
const nice=s=>s===ago(0)?'Today':s===ago(1)?'Yesterday':new Date(s+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});
const COL=[['#2743d9','Blue'],['#c4401b','Orange'],['#00736f','Teal'],['#b3246a','Pink'],['#6b3fa8','Purple'],['#2c7434','Green'],['#b01e35','Red'],['#14657f','Ocean'],['#7a4a21','Brown'],['#2b2f45','Midnight']];
// Wallet covers: small white patterns that repeat over the wallet color.
const COVER={plain:['Plain'],stripes:['Stripes',24,24,'<path d="M-6 18L18-6M6 30L30 6" stroke="#fff" stroke-width="7"/>'],dots:['Dots',26,26,'<circle cx="7" cy="7" r="4.5"/><circle cx="20" cy="20" r="4.500"/>'],checks:['Checks',32,32,'<path d="M0 0h16v16H0zM16 16h16v16H16z"/>'],waves:['Waves',40,18,'<path d="M0 9q10-11 20 0t20 0" fill="none" stroke="#fff" stroke-width="4"/>'],stars:['Stars',52,52,'<path d="M14 3l3.500 7.500 8 1-6 5.500 1.500 8-7-4-7 4 1.500-8-6-5.500 8-1zM40 29l2.500 5.500 6 .8-4.500 4 1.200 6-5.200-3-5.200 3 1.200-6-4.500-4 6-.8z"/>'],bolts:['Lightning',46,54,'<path d="M17 3L5 20h8l-4 14 15-19h-9zM38 28l-9 13h6l-3 11 12-15h-7z"/>'],hearts:['Hearts',48,46,'<path d="M13 21C-2 10 7 1 13 8c6-7 15 2 0 13zM36 43c-12-9-5-16 0-10.500 5-5.500 12 1.500 0 10.500z"/>'],paws:['Paws',54,54,'<ellipse cx="15" cy="20" rx="7" ry="5.500"/><circle cx="5.500" cy="12" r="3"/><circle cx="11.500" cy="7" r="3"/><circle cx="18.500" cy="7" r="3"/><circle cx="24.500" cy="12" r="3"/><ellipse cx="40" cy="46" rx="6" ry="4.500"/><circle cx="32" cy="39" r="2.500"/><circle cx="37" cy="35" r="2.500"/><circle cx="43" cy="35" r="2.500"/><circle cx="48" cy="39" r="2.500"/>'],planets:['Planets',64,60,'<circle cx="20" cy="18" r="9"/><ellipse cx="20" cy="18" rx="16" ry="4.500" fill="none" stroke="#fff" stroke-width="2.500" transform="rotate(-20 20 18)"/><circle cx="50" cy="44" r="6"/><circle cx="48" cy="10" r="1.800"/><circle cx="14" cy="48" r="1.800"/><circle cx="32" cy="38" r="1.500"/>']};
const svgBg=(w,h,o,x)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><g fill="#fff" opacity="${o}">${x}</g></svg>`).replace(/'/g,'%27')}")`;
const cover=(k,o)=>{const c=Object.hasOwn(COVER,k?.cover||'')&&COVER[k.cover];return c&&c[3]?svgBg(c[1],c[2],o,c[3]):'none'};
const look=(k,o=.3)=>`--k:${/^#[0-9a-f]{6}$/i.test(k?.col)?k.col:'#2743d9'};--cv:${esc(cover(k,o))}`;
const P={toy:'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.500l8 4.500 8-4.500M12 12v9',food:'M6 8h12l-1.500 13h-9zM5 8h14M12 8l2-6h3',game:'M7 8h10a5 5 0 0 1 4 8c-1 2-3 1-4-1H7c-1 2-3 3-4 1a5 5 0 0 1 4-8zM8 10v4M6 12h4M16 12h.1',cloth:'M8 4L3 8l3 4 1-1v9h10v-9l1 1 3-4-5-4c-1 3-7 3-8 0z',book:'M12 6c-2-2-5-2-8-1v14c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1zM12 6v14',gift:'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C8 7 7 3 9 3s3 4 3 4 1-4 3-4 1 4-3 4',other:'M5 8h14l1 13H4zM9 8a3 3 0 0 1 6 0',in:'M12 4v14M6 12l6 6 6-6',move:'M4 9h15l-4-4M20 15H5l4 4',wallet:'M3 7h16v13H3zM3 7l12-4v4M15 12h6v4h-6z',list:'M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1',scale:'M12 3v18M7 21h10M4 7h16M4 7l-3 7h6zM20 7l-3 7h6z',goal:'M5 22V3M5 4h14l-3 4 3 4H5',kids:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-9 14-9 14 0M17 11a3 3 0 1 0-1-6M19 20h3c0-4-2-6-4-6',set:'M4 7h9M19 7h1M4 17h1M11 17h9M16 4v6M8 14v6'};
const ico=n=>`<svg class="l" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]||P.other}"/></svg>`;
const CAT={toy:'Toys',food:'Food and treats',game:'Games',cloth:'Clothes',book:'Books and art',gift:'Gifts for others',other:'Other'};
const opt=(o,v)=>o.map(([a,b])=>`<option value="${esc(a)}"${a===v?' selected':''}>${esc(b)}</option>`).join('');

// Starting comparison items and questions. Parents can change these in the app.
const DEFAULTS={prices:[['Ice cream cone',450],['Pack of trading cards',500],['Boba tea',650],['Paperback book',900],['Movie ticket',1200],['Small building set',1500],['Stuffed animal',1800],['Basketball',2000],['Board game',2500],['Video game',4000]].map(([name,cost],i)=>({id:'p'+i,name,cost})),
qs:[
{id:'q1',on:1,t:'Do I already have something like this?',a:[['No, nothing like it',1,'It’s different from what I have'],['Kind of',0],['Yes, I do',-1,'I already have something like it']]},
{id:'q2',on:1,t:'How long have I wanted it?',a:[['A long time',1,'I’ve wanted it a long time'],['A few days',0],['I just saw it',-1,'I only just saw it']]},
{id:'q3',on:1,t:'Do I have a good place to keep it?',a:[['Yes, I know where',1,'I have a place for it'],['Not sure',0],['No, not really',-1,'I don’t have a place for it']]},
{id:'q4',on:1,t:'Will I still use it a month from now?',a:[['Yes, a lot',1,'I’ll use it a lot'],['Maybe',0],['Probably not',-1,'I might stop using it']]},
{id:'q5',on:1,t:'Would I still want it if none of my friends had one?',a:[['Yes',1,'I want it for me'],['Not sure',0],['No',-1,'I want it because others have it']]},
{id:'q6',on:1,goal:1,t:'Which would make me happier: this, or getting closer to my goal?',a:[['This',1,'I want it more than my goal'],['I can’t decide',0],['My goal',-1,'I want my goal more']]},
{id:'q7',on:1,t:'Is it worth more to me than the other things that cost the same?',a:[['Yes',1,'It beats other things at this price'],['About the same',0],['No',-1,'I’d rather have something else for the money']]}]};
const EMPTY=()=>({kids:[],tx:[],goals:[],wait:[],asks:[],parents:[],priv:{},prices:clone(DEFAULTS.prices),qs:clone(DEFAULTS.qs)});
const clone=o=>JSON.parse(JSON.stringify(o));
const fresh=()=>({s:'home',tab:'wallet',pin:'',f:'all',ptab:'kids'});
let S=EMPTY(),V=fresh(),undo,tt;
const photos={}; // full pictures by transaction id, saved in their own documents so lists load fast
const me=()=>S.parents.find(p=>p.id===auth.currentUser?.uid)?.name||'Parent';
const grown=()=>S.parents.map(p=>p.name).join(' or ')||'your parent';
const asked=k=>S.asks.filter(r=>r.kid===k&&r.st==='ask').reduce((n,r)=>n+r.amt,0);

/* What this phone remembers: which wallets to show. Passcodes are never stored here. */
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch{return null}};
const phone=()=>store('ka-phone')||{kids:[],hide:[]};

const kid=()=>S.kids.find(k=>k.id===V.kid)||phone().kids.find(k=>k.id===V.kid);
const bal=(k,p)=>S.tx.reduce((n,t)=>t.kid!==k?n:n+(t.type==='move'?(t.pot===p?t.amt:-t.amt):t.pot===p?(t.type==='in'?t.amt:-t.amt):0),0);
const goals=()=>S.goals.filter(g=>g.kid===V.kid).sort((a,b)=>(b.star|0)-(a.star|0));

/* Saving. change() edits a copy in memory, then writes only the documents that differ. */
const LISTS=['tx','goals','wait','asks'];
async function commit(a,b){
  const B=writeBatch(db);
  for(const n of LISTS){
    const was=new Map(a[n].map(x=>[x.id,x])),now=new Map(b[n].map(x=>[x.id,x]));
    for(const [i,x] of now){
      if(JSON.stringify(x)===JSON.stringify(was.get(i)))continue;
      const {id:_,kid:k,...data}=x;
      if(n==='tx'){data.at=data.at?Timestamp.fromMillis(data.at):serverTimestamp();
        if(photos[i]&&data.pic&&photos[i]!==was.get(i)?.full)B.set(doc(db,'kids',k,'photos',i),{data:photos[i],at:data.at})}
      B.set(doc(db,'kids',k,n,i),data);
    }
    for(const [i,x] of was)if(!now.has(i)){B.delete(doc(db,'kids',x.kid,n,i));if(n==='tx'&&x.pic)B.delete(doc(db,'kids',x.kid,'photos',i))}
  }
  for(const k of b.kids){const o=a.kids.find(x=>x.id===k.id);if(o&&(o.name!==k.name||o.col!==k.col||o.cover!==k.cover))B.update(doc(db,'kids',k.id),{name:k.name,col:k.col,cover:k.cover||'plain'})}
  if(JSON.stringify([a.prices,a.qs])!==JSON.stringify([b.prices,b.qs]))B.set(doc(db,'config','main'),{prices:b.prices,qs:JSON.stringify(b.qs)});
  await B.commit();
}
const why=e=>/permission/.test(e?.code||'')?'That wasn’t allowed. Check the Firestore rules.':/network|unavailable/.test(e?.code||'')?'No internet right now. Try again in a minute.':'That didn’t save. Try again.';
const online=()=>navigator.onLine||(toast('No internet right now. Try again in a minute.'),false);
const change=(msg,fn,canUndo=true)=>{
  if(!online())return;
  const old=clone(S);fn();const now=clone(S);render();
  undo=canUndo?()=>commit(now,old):null;toast(msg,canUndo);
  commit(old,now).catch(e=>{undo=null;console.error(e);toast(why(e))});
};
const toast=(m,u)=>{const t=$('#toast');t.innerHTML=`<span>${esc(m)}</span>${u?'<button data-a="undo">Undo</button>':'<button data-a="hush">OK</button>'}`;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,7000)};

const cash=c=>{const D=[[10000,'100','#dfeaf6','#23588f'],[5000,'50','#fbe3e6','#9a3345'],[2000,'20','#e2f1dc','#2f6b2c'],[1000,'10','#fdebcb','#93580b'],[500,'5','#ebe4f7','#5c3d92'],[100,'1','#eff0e6','#4f5b45']],C=[[25,38,'#dfe3e8','#4d5663'],[10,29,'#dfe3e8','#4d5663'],[5,33,'#d3d8de','#4d5663'],[1,31,'#eab38a','#7a3c12']];let r=Math.max(0,c),h='';
for(const[v,l,p,k]of D){const n=Math.floor(r/v);r-=n*v;if(n)h+=`<div class="grp">${`<div class="bill" style="--p:${p};--c:${k}">$${l}</div>`.repeat(Math.min(n,12))}</div>`}
let co='';for(const[v,s,p,k]of C){const n=Math.floor(r/v);r-=n*v;co+=`<div class="coin" style="width:${s}px;height:${s}px;--p:${p};--c:${k}">${v}</div>`.repeat(n)}
if(co)h+=`<div class="grp">${co}</div>`;return h?`<div class="cash" role="img" aria-label="${fm(c)} shown as bills and coins">${h}</div>`:'<p style="margin-top:16px">No money in here right now.</p>'};
const txRow=(t,p)=>{const w=S.kids.find(k=>k.id===t.kid),im=/^data:image\/jpeg/.test(t.thumb||'')?`<img class="ic" src="${esc(t.thumb)}" alt="">`:`<span class="ic">${ico(t.type==='out'?t.cat:t.type)}</span>`;
return`<button class="tx" data-a="tx" data-id="${t.id}">${im}<div><strong>${esc(t.label)}</strong><span class="mute">${p?esc(w?.name)+', ':''}${nice(t.date)}${t.type==='move'?'':t.pot==='save'?', savings':''}</span></div><b class="${t.type==='in'?'in':''}">${t.type==='in'?'+':t.type==='out'?'-':''}${fm(t.amt)}</b></button>`};
const sorted=l=>[...l].sort((a,b)=>b.date.localeCompare(a.date)||(b.at||Infinity)-(a.at||Infinity)||0);
const nav=(items,cur,a)=>`<nav aria-label="Sections"><div class="w">${items.map(([k,l,i])=>`<button data-a="${a}" data-v="${k}" class="${cur===k?'on':''}"${cur===k?' aria-current="page"':''}>${ico(i)}${l}</button>`).join('')}</div></nav>`;
const head=(h)=>`<header class="field"${V.s==='kid'?` style="${look(kid(),.12)}"`:''}><div class="w"><div class="top"><span>${V.s==='kid'?esc(kid().name)+'’s wallet':'Parent'}</span><button data-a="lock">Lock</button></div>${h}</div></header>`;

const shell=(h,col)=>`<main class="home"${col?` style="background:${esc(col)}"`:''}><div class="w">${h}</div></main>`;
// Home screen stickers: money things and thinking things.
const STICK={
coin:'<circle cx="24" cy="24" r="20" fill="#ffd33d"/><circle cx="24" cy="24" r="14.500" fill="none"/><path d="M29 18.500c-2-3-10-3-10 1.500 0 5 10 3 10 8 0 5-9 5-11 1M24 13v22" fill="none"/>',
bulb:'<path d="M24 4C9 4 6 21 15 28c2 2 3 4 3 7h12c0-3 1-5 3-7 9-7 6-24-9-24z" fill="#fff3b0"/><path d="M20 23l4 4 4-4M24 27v8" fill="none"/><path d="M18 35h12v5q-6 7-12 0z" fill="#c9d2f5"/>',
pig:'<path d="M14 36v7h6v-5M30 37v6h6v-8" fill="#f58ba2"/><path d="M7 25C5 24 3 22 4 19" fill="none"/><path d="M7 26c0-9 8-14 17-14 3 0 5 .5 7 1.500l7-4-.5 8c2 2 3 4 3.500 6h4v8h-5c-3 6-9 8-16 8-10 0-17-5-17-13.500z" fill="#ffabbc"/><path d="M19 17q5-2 10 0" fill="none"/><circle cx="35" cy="23" r="1.300" fill="#141b4d"/>',
ask:'<path d="M24 5c12 0 20 7 20 16s-8 16-20 16l-9 7v-9C8 32 4 27 4 21 4 12 12 5 24 5z" fill="#ff8a65"/><path d="M18.500 17c0-7 11-7 11 0 0 5-5.500 4-5.500 9M24 31v.1" fill="none" stroke-width="3.500"/>',
card:'<rect x="4" y="10" width="40" height="28" rx="5" fill="#5fd3c4"/><path d="M4 17h40v6H4z" fill="#141b4d"/><path d="M10 31h9M31 31h6" fill="none"/>',
scale:'<path d="M24 9v31M14 41h20M8 14h32" fill="none"/><path d="M1.500 28L8 14l6.500 14q-6.500 6-13 0zM33.500 28L40 14l6.500 14q-6.500 6-13 0z" fill="#fff"/><circle cx="24" cy="9" r="4" fill="#ffd33d"/>'};
const stick=(n,x)=>`<svg class="st" viewBox="0 0 48 48" style="${x}" aria-hidden="true">${STICK[n]}</svg>`;
const HOMEBG=svgBg(150,150,.13,'<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="28" cy="30" r="15"/><path d="M33 26c-2-3-9-2-9 1 0 4 9 2 9 6 0 4-8 4-10 1M28 21v19M96 24c0-10 16-10 16 0 0 7-8 6-8 13M104 46v.1M28 96c-12 0-14 14-7 20 2 2 2 3 2 6h10c0-3 0-4 2-6 7-6 5-20-7-20zM25 128h6M92 98h38v24H92zM92 106h38"/></g>');
const wal=(k,tag='button',x='')=>`<${tag} class="wlt" style="${look(k)}" ${x}><i></i><i></i><span><em>${esc(k.name)}</em></span><b></b></${tag}>`;
const home=()=>{const p=phone(),l=p.kids.filter(k=>!p.hide.includes(k.id));return`<main class="home hm" style="background-image:${esc(HOMEBG)}"><div class="w"><div class="think">${stick('bulb','left:1%;top:6px;transform:rotate(-12deg)')}${stick('coin','right:2%;top:0;transform:rotate(10deg)')}${stick('pig','left:0;bottom:4px;transform:rotate(-5deg);width:72px')}${stick('ask','right:1%;bottom:16px;transform:rotate(7deg)')}<svg class="bub" viewBox="0 0 300 190" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="M70 138c-34 4-56-14-50-40-14-24 6-46 34-44 12-32 56-40 80-20 26-22 74-14 84 12 34-2 56 18 46 44 14 28-10 50-44 46-20 22-56 22-76 6-22 16-56 14-74-4z"/><circle cx="140" cy="164" r="11"/><circle cx="150" cy="183" r="6"/></svg><h1>${l.length?'Whose wallet?':'Kids Accounts'}</h1></div>${l.length?`<div class="wal">${l.map(k=>wal(k,'button',`data-a="open" data-v="${esc(k.id)}" aria-label="Open ${esc(k.name)}’s wallet"`)).join('')}</div>`:'<p style="margin:14px auto 22px;font-size:18px;max-width:24em;text-align:center">A parent signs in once to set up this phone. After that, the kids’ wallets show up here.</p>'}<div class="foot"><button class="b ${l.length?'ghost':'sun'}" data-a="plogin">Parent sign in</button></div></div></main>`};
const loading=()=>shell('<h1>Opening…</h1>',kid()?.col);
const login=()=>shell(`<h1>Parent sign in</h1><form data-f="login" style="margin-top:22px"><label>Email<input id="em" name="email" type="email" autocomplete="username" required></label><label>Password<input id="pw" name="password" type="password" autocomplete="current-password" required></label><label class="c"><input type="checkbox" id="kp" name="keep">Keep me signed in on this phone</label><p class="err" role="alert" hidden></p><button class="b sun wide">Sign in</button><button type="button" class="t" data-a="forgot">Forgot password?</button><button type="button" class="t" data-a="lock">Back</button></form>`,'#171a26');
const nameV=()=>shell(`<h1>What do your kids call you?</h1><form data-f="name" style="margin-top:22px"><label>Your name<input id="pn" name="name" maxlength="20" required placeholder="Mama"></label><p>The app will tell them to talk to you by this name.</p><p class="err" role="alert" hidden></p><button class="b sun wide">Continue</button></form>`,'#171a26');
const pin=()=>{const k=kid();return`<main class="home pinv" style="${look(k,.12)}"><div class="w" style="text-align:center"><h1>Hi, ${esc(k.name)}</h1><p style="margin-top:8px" role="status">${V.busy?'Checking…':esc(V.bad||'Enter your passcode')}</p><div class="dots" aria-label="${V.pin.length} of 4 entered">${[0,1,2,3].map(i=>`<i class="${i<V.pin.length?'on':''}"></i>`).join('')}</div><div class="pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-a="key" data-v="${n}">${n}</button>`).join('')}<button class="t" data-a="lock">Back</button><button data-a="key" data-v="0">0</button><button class="t" data-a="del">Delete</button></div></div></main>`};

const wallet=()=>{const k=kid(),sp=bal(k.id,'spend'),sv=bal(k.id,'save'),g=goals()[0];return head(`<p>Ready to spend</p><p class="bal">${fm(sp)}</p>${cash(sp)}`)+`<main class="main w stk"><div class="acts"><button class="b" data-a="buy">I bought something</button><button class="b sun" data-a="ktab" data-v="think">Should I buy it?</button></div>
<div class="pots"><button class="pot" data-a="ktab" data-v="goals"><span class="mute">Savings</span><strong>${fm(sv)}</strong></button><div class="pot"><span class="mute">All my money</span><strong>${fm(sp+sv)}</strong></div></div>
${askCards()}${g?gcard(g,sv,1):''}<button class="b alt wide" data-a="design">Design my wallet</button><div class="row sp" style="margin-top:8px"><h2>Latest</h2><button data-a="ktab" data-v="tx" style="color:var(--kt);font-weight:600">See all</button></div><div>${sorted(S.tx.filter(t=>t.kid===k.id)).slice(0,4).map(t=>txRow(t)).join('')||'<p class="mute">Nothing yet.</p>'}</div></main>`};
const askCards=()=>S.asks.filter(r=>r.kid===V.kid).map(r=>`<div class="goal ${r.st==='ask'?'':'star'}"><div class="row sp"><strong style="font-size:18px">${r.st==='ask'?'Waiting for an answer':r.st==='yes'?`${esc(r.by||'They')} said yes! It’s in my spending money`:'Not right now'}</strong><strong>${fm(r.amt)}</strong></div><p>${esc(r.why)}</p>${r.st==='ask'?`<p class="mute">Talk to ${grown()} about this. The money stays in savings until they decide.</p>`:r.reply?`<p>${esc(r.by||'They')} said: ${esc(r.reply)}</p>`:r.st==='no'?`<p class="mute">The money is still in my savings. I can talk to ${grown()} about it.</p>`:''}<div class="chips"><button data-a="askoff" data-id="${r.id}">${r.st==='ask'?'Cancel request':'Got it'}</button>${r.st==='ask'&&pushable()&&!pushOn()?'<button data-a="push">Tell me when they answer</button>':''}</div></div>`).join('');
const gcard=(g,sv,mini)=>{const p=Math.max(0,Math.min(100,sv/g.cost*100)),l=g.cost-sv;return`<div class="goal ${g.star?'star':''}"><div class="row sp"><strong style="font-size:18px">${esc(g.name)}</strong><strong>${fm(g.cost)}</strong></div><div class="bar" role="img" aria-label="${Math.round(p)} percent saved"><i class="s" style="width:${p}%"></i></div><p class="mute">${g.ok?'Approved! The money is in my spending.':l>0?fm(l)+' to go with my savings':'My savings can cover this'}</p>${mini?'':`<div class="chips">${g.star?'<button class="on" disabled>Main goal</button>':`<button data-a="star" data-id="${g.id}">Make main goal</button>`}<button data-a="goal" data-id="${g.id}">Edit</button>${g.ok?`<button data-a="gotgoal" data-id="${g.id}">I bought it</button>`:l<=0&&!S.asks.some(r=>r.goal===g.id&&r.st==='ask')?`<button data-a="ask" data-id="${g.id}">Ask to buy it</button>`:''}</div>`}</div>`};
const txs=()=>{const all=S.tx.filter(t=>t.kid===V.kid),F={all:()=>1,in:t=>t.type==='in',out:t=>t.type==='out',move:t=>t.type==='move'||t.pot==='save'},l=sorted(all.filter(F[V.f])),m=all.filter(t=>t.type==='out'&&t.date>=ago(30)),sum=m.reduce((n,t)=>n+t.amt,0),by=Object.keys(CAT).map(c=>[c,m.filter(t=>t.cat===c).reduce((n,t)=>n+t.amt,0)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
return head('<h1>Transactions</h1>')+`<main class="main w stk"><h2>Where my money went: ${fm(sum)} in 30 days</h2>${by.map(([c,v])=>`<div><div class="row sp"><span>${CAT[c]}</span><b>${fm(v)}</b></div><div class="bar"><i style="width:${v/by[0][1]*100}%"></i></div></div>`).join('')||'<p class="mute">I haven’t spent anything.</p>'}<div class="chips" style="margin-top:10px">${[['all','All'],['in','Money in'],['out','Spent'],['move','Savings']].map(([v,t])=>`<button data-a="filter" data-v="${v}" class="${V.f===v?'on':''}" aria-pressed="${V.f===v}">${t}</button>`).join('')}</div><div>${l.map(t=>txRow(t)).join('')||'<p class="mute">Nothing here yet.</p>'}</div></main>`};
const goalsV=()=>{const sv=bal(V.kid,'save'),gs=goals();return head(`<p>My savings</p><p class="bal">${fm(sv)}</p>${cash(sv)}`)+`<main class="main w stk"><div class="acts"><button class="b" data-a="move" data-v="save">Put money in</button><button class="b alt" data-a="ask">Ask to use savings</button></div>${askCards()}<div class="row sp" style="margin-top:8px"><h2>Things I’m saving for</h2><button class="b alt" data-a="goal">Add a goal</button></div>${gs.map(g=>gcard(g,sv)).join('')||'<p class="mute">Add something you really want and what it costs.</p>'}</main>`};

const compare=p=>{const l=[];for(const c of S.prices){const r=p/c.cost;if(r>=.75&&r<1.5)l.push([Math.abs(1-r),1,c.name,fm(c.cost)]);else if(r>=1.5&&r<=15)l.push([1+Math.abs(r-Math.round(r)),Math.round(r),c.name,fm(c.cost)+' each'])}
for(const t of S.tx)if(t.kid===V.kid&&t.type==='out'&&p/t.amt>=.75&&p/t.amt<1.35&&!l.some(x=>x[2]===t.label))l.push([.1,1,t.label,'I bought this for '+fm(t.amt)]);return l.sort((a,b)=>a[0]-b[0]).slice(0,4)};
const scale=()=>{const T=V.T,ws=Object.values(T.ans).map(a=>a.w),y=ws.filter(w=>w>0).length,n=ws.filter(w=>w<0).length,a=Math.max(-16,Math.min(16,(y-n)*4))*Math.PI/180,dx=104*Math.cos(a),dy=104*Math.sin(a);
const pan=(x,py,c,f)=>`<path d="M${x} ${py}l-40 62h80z" fill="none" stroke="var(--mute)" stroke-width="2"/>${Array.from({length:c},(_,i)=>{const r=Math.floor(i/3);return`<rect x="${x-34+(i%3)*23}" y="${py+40-r*22}" width="21" height="20" rx="5" fill="${f}" stroke="var(--bg)"/>`}).join('')}<path d="M${x-46} ${py+62}h92q-8 16-46 16t-46-16z" fill="var(--ink)"/>`;
return`<svg class="scale" viewBox="0 0 320 212" role="img" aria-label="${n} reasons to wait, ${y} reasons to get it"><path d="M160 34v138M116 176h88" stroke="var(--ink)" stroke-width="9" stroke-linecap="round"/><path d="M${160-dx} ${42-dy}L${160+dx} ${42+dy}" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/><circle cx="160" cy="42" r="11" fill="var(--sun)" stroke="var(--ink)" stroke-width="3"/>${pan(160-dx,42-dy,n,'var(--kt)')}${pan(160+dx,42+dy,y,'var(--sun)')}<text x="56" y="206" text-anchor="middle">Wait</text><text x="264" y="206" text-anchor="middle">Get it</text></svg>`};
const activeQ=()=>S.qs.filter(q=>q.on&&(!q.goal||goals()[0]));
const think=()=>{const T=V.T,h=t=>head(`<h1>${t}</h1>`),g=goals()[0],sp=bal(V.kid,'spend');
if(!T){const w=S.wait.filter(x=>x.kid===V.kid);return h('Should I buy it?')+`<main class="main w stk"><form data-f="think"><label>What is it?<input id="ti" name="item" maxlength="60" required placeholder="Like a yo-yo"></label><label>How much does it cost?<input id="tp" name="price" class="money" inputmode="decimal" required placeholder="$0.00"></label><p class="err" hidden></p><button class="b wide">See what else that could buy</button></form>${w.length?`<h2 style="margin-top:14px">I’m waiting on</h2><div>${w.map(x=>`<div class="tx"><div><strong>${esc(x.name)}, ${fm(x.price)}</strong><span class="mute">Since ${nice(x.date)}</span></div><button class="b alt" data-a="again" data-id="${x.id}">Still want it?</button><button data-a="unwait" data-id="${x.id}" aria-label="Remove ${esc(x.name)}">Remove</button></div>`).join('')}</div>`:''}</main>`}
if(T.step<0){const c=compare(T.price);return h(`${esc(T.item)}, ${fm(T.price)}`)+`<main class="main w stk"><h2>That’s about the same as</h2><div class="cmp">${c.map(x=>`<div><b>${x[1]}</b>${esc(x[2])}<br><span class="mute">${esc(x[3])}</span></div>`).join('')||'<p>Nothing on the price list is close to this.</p>'}</div>
<h2 style="margin-top:8px">My money</h2><p>${T.price<=sp?`I’d have <b>${fm(sp-T.price)}</b> left to spend.`:`I’m <b>${fm(T.price-sp)}</b> short in my spending money.`}</p>${g?`<h2 style="margin-top:8px">My goal: ${esc(g.name)}</h2><div class="bar"><i style="width:${Math.min(100,T.price/g.cost*100)}%"></i></div><p>${T.price<g.cost?`This costs as much as <b>${Math.max(1,Math.round(T.price/g.cost*100))}%</b> of it.`:'This costs as much as my whole goal.'}</p>`:''}<button class="b wide" data-a="next">${activeQ().length?'Weigh it up':'Decide'}</button><button class="b alt" data-a="tback">Start over</button></main>`}
const Q=activeQ();if(T.step<Q.length){const q=Q[T.step];return h(esc(T.item))+`<main class="main w stk">${scale()}<p class="mute">Question ${T.step+1} of ${Q.length}</p><h2 style="font-size:24px">${esc(q.t)}</h2>${q.goal?`<p class="mute">My goal is: ${esc(g.name)}</p>`:''}<div class="ans">${q.a.map((a,i)=>`<button data-a="ans" data-v="${i}">${esc(a[0])}</button>`).join('')}</div><button class="b alt" data-a="qback">Back</button></main>`}
const R=Object.values(T.ans),li=s=>R.filter(a=>a.w*s>0).map(a=>`<li>${esc(a.r)}</li>`).join('')||'<li>Nothing here</li>';
return h('What do I think?')+`<main class="main w stk">${scale()}<div class="two"><div><b>Reasons to wait</b><ul>${li(-1)}</ul></div><div><b>Reasons to get it</b><ul>${li(1)}</ul></div></div><p style="margin-top:6px">I get to decide.</p><button class="b wide" data-a="tbuy">I’m getting it</button><button class="b sun wide" data-a="twait">I’ll wait and think</button><button class="b alt wide" data-a="tgoal">Save up for it as a goal</button><button class="b alt wide" data-a="tno">I don’t need it</button><button data-a="qback">Change my answers</button></main>`};

const parent=()=>{const pend=S.asks.filter(r=>r.st==='ask'),held=S.kids.reduce((n,k)=>n+bal(k.id,'spend')+bal(k.id,'save'),0);let h;
if(V.ptab==='kids')h=head(`<p>You’re holding</p><p class="bal">${fm(held)}</p>`)+`<main class="main w stk">${pend.length?'<h2>Savings requests</h2>':''}${pend.map(r=>{const k=S.kids.find(x=>x.id===r.kid);return`<div class="goal star" style="--k:${k.col}"><div class="row sp"><h2 style="color:var(--kt)">${esc(k.name)}</h2><strong style="font-size:21px">${fm(r.amt)}</strong></div><p>${esc(r.why)}</p><p class="mute">Asked ${nice(r.date).replace(/^[TY](?=od|es)/,c=>c.toLowerCase())}. ${fm(bal(k.id,'save')-r.amt)} would be left in savings.</p><div class="acts"><button class="b" data-a="askyes" data-id="${r.id}">Approve</button><button class="b alt" data-a="askno" data-id="${r.id}">Not right now</button></div></div>`}).join('')}<button class="b wide" data-a="add">Add money to an account</button>${S.kids.map(k=>`<div class="goal" style="--k:${k.col}"><div class="row sp"><h2 style="color:var(--kt)">${esc(k.name)}</h2><button data-a="kidedit" data-id="${k.id}" style="font-weight:600">Edit</button></div><div class="pots"><div class="pot"><span class="mute">Spending</span><strong>${fm(bal(k.id,'spend'))}</strong></div><div class="pot"><span class="mute">Savings</span><strong>${fm(bal(k.id,'save'))}</strong></div></div><div class="chips"><button data-a="add" data-id="${k.id}">Add money</button><button data-a="pbuy" data-id="${k.id}">Record a purchase</button></div></div>`).join('')}<button class="b alt" data-a="kidedit">Add a child</button></main>`;
else if(V.ptab==='tx'){const l=sorted(S.tx.filter(t=>!V.pk||t.kid===V.pk));h=head('<h1>Transactions</h1>')+`<main class="main w stk"><div class="chips"><button data-a="pk" data-v="" class="${V.pk?'':'on'}">Everyone</button>${S.kids.map(k=>`<button data-a="pk" data-v="${k.id}" class="${V.pk===k.id?'on':''}">${esc(k.name)}</button>`).join('')}</div><p class="mute">Tap any line to edit or delete it.</p><div>${l.map(t=>txRow(t,1)).join('')||'<p>Nothing yet.</p>'}</div></main>`}
else h=head('<h1>Settings</h1>')+`<main class="main w stk"><div class="row sp"><span>Signed in as <b>${esc(me())}</b></span><button class="b alt" data-a="myname">Change name</button></div>
<h2 style="margin-top:12px">Notifications</h2>${pushOn()?'<p>On for this phone. You’ll hear about savings requests.</p>':pushable()?'<p class="mute">Get a message on this phone when a child asks to use savings.</p><button class="b" data-a="push">Turn on notifications</button>':`<p class="mute">${cfg.vapidKey?'Not available here. On an iPhone, add this app to the Home Screen and open it from there.':'Not set up yet. See step 7 in the setup guide.'}</p>`}
<h2 style="margin-top:12px">Wallets on this phone</h2>${S.kids.map(k=>`<label class="c"><input type="checkbox" id="h${k.id}" data-c="hide" data-id="${k.id}"${phone().hide.includes(k.id)?'':' checked'}>${esc(k.name)}</label>`).join('')||'<p class="mute">Add a child first.</p>'}
<div class="row sp" style="margin-top:12px"><h2>Questions before buying</h2><button class="b alt" data-a="q">Add</button></div>${S.qs.map(q=>`<div class="row" style="flex-wrap:nowrap"><label class="c" style="flex:1"><input type="checkbox" id="c${q.id}" data-c="q" data-id="${q.id}"${q.on?' checked':''}>${esc(q.t)}</label>${q.mine?`<button data-a="qdel" data-id="${q.id}">Delete</button>`:''}</div>`).join('')}
<div class="row sp" style="margin-top:12px"><h2>Things to compare with</h2><button class="b alt" data-a="price">Add</button></div><p class="mute">These are starter prices. Change them to things your kids care about.</p><div>${[...S.prices].sort((a,b)=>a.cost-b.cost).map(p=>`<button class="tx" data-a="price" data-id="${p.id}"><div><strong>${esc(p.name)}</strong></div><b>${fm(p.cost)}</b></button>`).join('')}</div></main>`;
return h+nav([['kids',pend.length?`Accounts (${pend.length})`:'Accounts','kids'],['tx','Transactions','list'],['set','Settings','set']],V.ptab,'ptab')};

function render(){
  document.documentElement.style.setProperty('--k',V.s==='kid'||V.s==='pin'||V.s==='load'?kid()?.col||'#2743d9':'#2743d9');
  const keep=[...app.querySelectorAll('main form input:not([type=checkbox])')].map(e=>[e.id,e.value]),on=document.activeElement?.id;
  app.innerHTML=({home,pin,login,name:nameV,load:loading,parent})[V.s]?.()??({wallet,tx:txs,think,goals:goalsV}[V.tab]()+nav([['wallet','Wallet','wallet'],['tx','Transactions','list'],['think','Should I?','scale'],['goals','Savings','goal']],V.tab,'ktab'));
  for(const [i,v] of keep){const e=document.getElementById(i);if(e){e.value=v;if(on===i)e.focus()}}
}
const go=()=>{$('#toast').hidden=true;undo=null;render();scrollTo(0,0)};

/* forms */
let photo='',thumb='',onSave;
const sheet=(title,body,btn,fn,extra='')=>{onSave=fn;dlg.dataset.busy='';dlg.innerHTML=`<form data-f="sheet"><h2>${esc(title)}</h2>${body}<p class="err" role="alert" hidden></p><button class="b wide">${btn}</button>${extra}<button type="button" class="b alt wide" data-a="close">Cancel</button></form>`;if(!dlg.open)dlg.showModal()};
const inp=(n,l,v='',x='')=>`<label>${l}<input id="f-${n}" name="${n}" value="${esc(v)}" ${x}></label>`;
const mon=(v)=>inp('amt','How much?',v?(v/100).toFixed(2):'','class="money" inputmode="decimal" required placeholder="$0.00"');
const sel=(n,l,o,v)=>`<label>${l}<select id="f-${n}" name="${n}">${opt(o,v)}</select></label>`;
const pots=[['spend','Spending'],['save','Savings']];
const photoF=()=>`<label>Picture<input type="file" id="f-photo" accept="image/*"></label><img class="pic" id="pv" alt="Your picture" ${photo?`src="${photo}"`:'hidden'}>`;
const buy=(k,d={},done)=>{photo=thumb='';const par=V.s==='parent';sheet(par?'Record a purchase':'I bought something',inp('label','What was it?',d.label,'maxlength="60" required')+mon(d.amt)+photoF()+sel('cat','What kind of thing?',Object.entries(CAT),d.cat||'toy')+(par?sel('pot','Pay from',pots,d.pot||'spend'):''),'Save',f=>{const a=cents(f.amt),p=f.pot||'spend';if(!a)return'Type a price like 4.50';if(!par&&a>bal(k,p))return`There’s only ${fm(bal(k,p))} in my spending money. I can check the price, or ask to use savings.`;const ph=photo;const i=id(),th=thumb;if(ph)photos[i]=ph;change(`${fm(a)} taken out`,()=>{S.tx.push({id:i,kid:k,type:'out',amt:a,label:f.label,cat:f.cat,pot:p,date:ago(0),pic:!!ph,thumb:th,...(par?{by:me()}:{})});done?.()})})};
const addMoney=k=>sheet('Add money',(S.kids.length?sel('kid','Whose account?',S.kids.map(x=>[x.id,x.name]),k):'')+mon()+inp('label','What’s it for?','','list="labs" maxlength="60" required placeholder="They’ll see this label"')+`<datalist id="labs"><option>Allowance<option>Chores<option>Birthday money<option>Gift<option>Good job at school</datalist><div class="chips">${['Allowance','Chores','Gift','Birthday money'].map(l=>`<button type="button" data-a="lab" data-v="${l}">${l}</button>`).join('')}</div>`+sel('pot','Put it in',pots),'Add money',f=>{const a=cents(f.amt);if(!f.kid)return'Add a child first';if(!a)return'Type an amount like 10.00';change(`${fm(a)} added`,()=>S.tx.push({id:id(),kid:f.kid,type:'in',amt:a,label:f.label,pot:f.pot,cat:'other',by:me(),date:ago(0)}))});
const goalF=(g,d={})=>sheet(g?'Edit goal':'New goal',inp('label','What do I want?',g?.name||d.name,'maxlength="50" required')+mon(g?.cost||d.cost),'Save',f=>{const a=cents(f.amt);if(!a)return'Type a price like 25.00';change('Goal saved',()=>{if(g){const x=S.goals.find(y=>y.id===g.id);x.name=f.label;x.cost=a}else S.goals.push({id:id(),kid:V.kid,name:f.label,cost:a,star:goals().length?0:1});if(d.done)d.done()})},g?`<button type="button" class="b alt wide err" data-a="gdel" data-id="${g.id}">Delete goal</button>`:'');

const A={
open:d=>{V={...fresh(),s:'pin',kid:d.v};go()},plogin:()=>{V={...fresh(),s:'login'};go()},
lock:async()=>{stop();S=EMPTY();V=fresh();for(const k in photos)delete photos[k];go();await signOut(auth).catch(()=>{})},
key:async d=>{if(V.busy)return;V.bad='';V.pin+=d.v;if(V.pin.length<4){render();app.querySelector(`[data-a=key][data-v="${d.v}"]`)?.focus({focusVisible:false});return}
  V.busy=1;render();const k=kid();
  try{await setPersistence(auth,browserSessionPersistence);const u=await signInWithEmailAndPassword(auth,k.login,V.pin+k.key);await enterKid(u.user.uid)}
  catch(e){console.error(e);V={...fresh(),s:'pin',kid:k.id,bad:/too-many/.test(e.code||'')?'Too many tries. Wait a few minutes.':/network/.test(e.code||'')?'No internet right now.':/credential|password|not-found|disabled/.test(e.code||'')?'That’s not it. Try again.':'Couldn’t open this wallet. Ask a parent to sign in on this phone.'};render()}},
del:()=>{if(V.busy)return;V.pin=V.pin.slice(0,-1);render()},
forgot:async()=>{const e=$('#em').value.trim(),er=$('form p.err');er.hidden=false;if(!e)return er.textContent='Type your email first.';try{await sendPasswordResetEmail(auth,e)}catch{}er.textContent='If that email has an account, a reset link is on its way.'},
myname:()=>sheet('What do your kids call you?',inp('name','Your name',me(),'maxlength="20" required'),'Save',async f=>{await setDoc(doc(db,'parents',auth.currentUser.uid),{name:f.name})}),
push:()=>turnOnPush(true),
design:()=>{const k=kid(),pick=(n,l,cur,f)=>`<fieldset><legend>${n==='col'?'Color':'Cover'}</legend><div class="sw ${n}">${l.map(([v,t])=>`<label title="${t}"><input type="radio" name="${n}" value="${v}" aria-label="${t}"${v===cur?' checked':''}><span style="${esc(f(v)).replace(/&#38;/g,'&')}"></span></label>`).join('')}</div></fieldset>`,c=k.cover||'plain';
  sheet('Design my wallet',`<div id="prev">${wal(k,'div')}</div>`+pick('col',COL,k.col,v=>'background:'+v)+pick('cover',Object.entries(COVER).map(([v,x])=>[v,x[0]]),c,v=>`background-image:${cover({cover:v},.55)}`),'Save my wallet',f=>change('Looks great!',()=>{const x=S.kids.find(y=>y.id===k.id);x.col=f.col||x.col;x.cover=f.cover}))},
ktab:d=>{V.tab=d.v;if(d.v==='think'&&V.T?.done)V.T=null;go()},ptab:d=>{V.ptab=d.v;go()},pk:d=>{V.pk=d.v;render()},filter:d=>{V.f=d.v;render()},
undo:async()=>{const u=undo;undo=null;$('#toast').hidden=true;if(u)try{await u();toast('Put back')}catch(e){console.error(e);toast('It’s too late to undo that. Ask a parent to fix it.')}},hush:()=>$('#toast').hidden=true,close:()=>dlg.close(),
buy:()=>buy(V.kid),pbuy:d=>buy(d.id),add:d=>addMoney(d.id),lab:d=>{$('#f-label').value=d.v},goal:d=>goalF(S.goals.find(g=>g.id===d.id)),
gdel:d=>{dlg.close();change('Goal deleted',()=>S.goals=S.goals.filter(g=>g.id!==d.id))},star:d=>change('New main goal',()=>S.goals.forEach(g=>{if(g.kid===V.kid)g.star=g.id===d.id?1:0})),
gotgoal:d=>{const g=S.goals.find(x=>x.id===d.id);buy(V.kid,{label:g.name,amt:g.cost},()=>S.goals=S.goals.filter(x=>x.id!==d.id))},
move:()=>sheet('Put money in savings',`<p>I have ${fm(bal(V.kid,'spend'))} to spend. Once money is in savings, I’ll need to ask before I use it.</p>`+mon(),'Move it',f=>{const a=cents(f.amt);if(!a)return'Type an amount like 5.00';if(a>bal(V.kid,'spend'))return'That’s more than I have to spend.';change(`${fm(a)} moved to savings`,()=>S.tx.push({id:id(),kid:V.kid,type:'move',amt:a,label:'Moved to savings',pot:'save',cat:'other',date:ago(0)}))}),
ask:d=>{const g=S.goals.find(x=>x.id===d.id),left=bal(V.kid,'save')-asked(V.kid);sheet('Ask to use savings',`<p><b>This is something to talk to ${grown()} about.</b> I can send the request now, and the money will stay in savings until they say yes.</p><p>I can ask for up to ${fm(Math.max(0,left))}.</p>`+mon(g?.cost)+inp('label','What do I want it for?',g?.name,'maxlength="60" required')+inp('why','Why is it worth using my savings?','','maxlength="140" required'),'Send request',f=>{const a=cents(f.amt);if(!a)return'Type an amount like 5.00';if(a>left)return'That’s more than I have in savings.';change('Request sent. Go talk about it!',()=>S.asks.push({id:id(),kid:V.kid,amt:a,why:f.label+': '+f.why,what:f.label,goal:g?.id,date:ago(0),st:'ask'}))})},
askoff:d=>{const r=S.asks.find(x=>x.id===d.id);change(r.st==='ask'?'Request canceled':'Cleared',()=>S.asks=S.asks.filter(x=>x.id!==d.id),false)},
askyes:async d=>{const r=S.asks.find(x=>x.id===d.id);if(r.amt>bal(r.kid,'save'))return toast('There isn’t enough in savings for this anymore.');
  try{const i=await answer(r,'yes');toast(`Approved. ${fm(r.amt)} moved to spending`,true);undo=()=>unanswer(r,i)}catch(e){console.error(e);toast(e.message==='answered'?'This request was already answered.':why(e))}},
askno:d=>{const r=S.asks.find(x=>x.id===d.id);sheet('Not right now',inp('reply','Add a note (optional)','','maxlength="140" placeholder="Let’s look at prices together first"'),'Send answer',async f=>{try{await answer(r,'no',f.reply)}catch(e){console.error(e);return e.message==='answered'?'This request was already answered.':why(e)}toast('Answer sent')})},
tx:d=>{const t=S.tx.find(x=>x.id===d.id),pic=t.pic?`<img class="pic" id="big" src="${esc(photos[t.id]||t.thumb)}" alt="Picture of ${esc(t.label)}">`:'';if(t.pic)loadPhoto(t);
if(V.s!=='parent'){dlg.innerHTML=`<div class="stk"><h2>${esc(t.label)}</h2>${pic}<p style="font-size:34px;font-weight:700">${t.type==='in'?'+':t.type==='out'?'-':''}${fm(t.amt)}</p><p>${nice(t.date)}${t.type==='out'?', '+CAT[t.cat]:''}${t.type==='move'?'':t.type==='in'?', into '+(t.pot==='save'?'savings':'spending'):', from '+(t.pot==='save'?'savings':'spending')}${t.by?`. Added by ${esc(t.by)}`:''}</p><button class="b wide" data-a="close">Done</button></div>`;return dlg.showModal()}
photo=photos[t.id]||t.thumb||'';thumb='';sheet('Edit transaction',(t.type==='out'?photoF():'')+inp('label','Label',t.label,'maxlength="60" required')+mon(t.amt)+(t.type==='out'?sel('cat','Kind',Object.entries(CAT),t.cat):'')+(t.type==='move'?'':sel('pot','Account',pots,t.pot))+inp('date','Date',t.date,'type="date" required')+(t.by?`<p class="mute">Added by ${esc(t.by)}</p>`:''),'Save changes',f=>{const a=cents(f.amt);if(!a)return'Type an amount like 4.50';const th=thumb;if(th)photos[t.id]=photo;change('Changes saved',()=>Object.assign(S.tx.find(x=>x.id===t.id),{label:f.label,amt:a,date:f.date,...(f.pot?{pot:f.pot}:{}),...(f.cat?{cat:f.cat}:{}),...(th?{thumb:th,pic:true}:{})}))},`<button type="button" class="b alt wide err" data-a="tdel" data-id="${t.id}">Delete</button>`)},
tdel:d=>{dlg.close();change('Transaction deleted',()=>S.tx=S.tx.filter(t=>t.id!==d.id))},
next:()=>{V.T.step=0;go()},tback:()=>{V.T=null;go()},qback:()=>{const T=V.T;T.step--;if(T.step>=0)delete T.ans[activeQ()[T.step].id];go()},
ans:d=>{const T=V.T,q=activeQ()[T.step],a=q.a[d.v];T.ans[q.id]={w:a[1],r:a[2]};T.step++;go()},
tbuy:()=>{const T=V.T;buy(V.kid,{label:T.item,amt:T.price},()=>{if(T.w)S.wait=S.wait.filter(x=>x.id!==T.w);V.T=null;V.tab='wallet'})},
twait:()=>{const T=V.T;V.T=null;change('Saved. Come back and see if you still want it.',()=>{if(!T.w)S.wait.push({id:id(),kid:V.kid,name:T.item,price:T.price,date:ago(0)})})},
tgoal:()=>{const T=V.T;goalF(null,{name:T.item,cost:T.price,done:()=>{if(T.w)S.wait=S.wait.filter(x=>x.id!==T.w);V.T=null;V.tab='goals'}})},
tno:()=>{const T=V.T;V.T=null;V.tab='wallet';change(`Kept ${fm(T.price)}`,()=>S.wait=S.wait.filter(x=>x.id!==T.w));scrollTo(0,0)},
again:d=>{const w=S.wait.find(x=>x.id===d.id);V.T={item:w.name,price:w.price,step:-1,ans:{},w:w.id};go()},unwait:d=>change('Removed',()=>S.wait=S.wait.filter(x=>x.id!==d.id)),
kidedit:d=>{const k=S.kids.find(x=>x.id===d.id),p=k&&S.priv[k.id];sheet(k?'Edit '+k.name:'Add a child',inp('name','Name',k?.name,'maxlength="20" required')+inp('code','Passcode, 4 numbers',p?.pin,'inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required')+sel('col','Color',COL,k?.col||COL[S.kids.length%6][0]),'Save',async f=>{if(!/^\d{4}$/.test(f.code))return'The passcode needs to be 4 numbers';
  try{if(k){if(p&&p.pin!==f.code)await newPasscode(k.id,p,f.code);await updateDoc(doc(db,'kids',k.id),{name:f.name,col:f.col})}else await addKid(f.name,f.code,f.col);toast(k?'Saved':`${f.name}’s wallet is ready`)}catch(e){console.error(e);return why(e)}},k?`<button type="button" class="b alt wide err" data-a="kdel" data-id="${k.id}">Remove ${esc(k.name)}’s account</button>`:'')},
kdel:d=>{const k=S.kids.find(x=>x.id===d.id);sheet(`Remove ${k.name}?`,`<p>This permanently deletes ${esc(k.name)}’s sign-in, transactions, pictures and goals. It can’t be undone.</p>`,'Remove account',async()=>{try{await removeKid(k.id);toast('Account removed')}catch(e){console.error(e);return why(e)}})},
price:d=>{const p=S.prices.find(x=>x.id===d.id);sheet(p?'Edit item':'Add an item',inp('label','Item',p?.name,'maxlength="40" required')+mon(p?.cost),'Save',f=>{const a=cents(f.amt);if(!a)return'Type a price like 6.50';change('Saved',()=>{if(p)Object.assign(S.prices.find(x=>x.id===p.id),{name:f.label,cost:a});else S.prices.push({id:id(),name:f.label,cost:a})})},p?`<button type="button" class="b alt wide err" data-a="prdel" data-id="${p.id}">Delete</button>`:'')},
prdel:d=>{dlg.close();change('Deleted',()=>S.prices=S.prices.filter(x=>x.id!==d.id))},
q:()=>sheet('Add a question',inp('t','Yes or no question','','maxlength="110" required placeholder="Could I borrow one instead?"')+sel('g','Answering yes means',[['1','A reason to get it'],['-1','A reason to wait']]),'Add question',f=>change('Question added',()=>S.qs.push({id:id(),on:1,mine:1,t:f.t,a:[['Yes',+f.g,f.t+' Yes'],['Not sure',0],['No',-f.g,f.t+' No']]}))),
qdel:d=>change('Question deleted',()=>S.qs=S.qs.filter(q=>q.id!==d.id))};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a](b.dataset)});
document.addEventListener('keydown',e=>{if(V.s==='pin'&&!e.metaKey&&!e.ctrlKey){if(/^\d$/.test(e.key))A.key({v:e.key});else if(e.key==='Backspace')A.del()}});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f)),er=f.querySelector('.err[hidden],p.err'),bad=m=>{er.textContent=m;er.hidden=false};for(const k in d)if(typeof d[k]==='string')d[k]=d[k].trim();
if(['label','name','item','t'].some(k=>k in d&&!d[k]))return bad('Fill in the name first');
if(f.dataset.f==='login'){er.hidden=true;const b=f.querySelector('.b');b.disabled=true;b.textContent='Signing in…';try{await setPersistence(auth,d.keep?browserLocalPersistence:browserSessionPersistence);await signInWithEmailAndPassword(auth,d.email,d.password);await enterParent()}catch(x){console.error(x);b.disabled=false;b.textContent='Sign in';if(V.s!=='login'){V={...fresh(),s:'login'};render()}const q=$('form p.err');q.textContent=/permission/.test(x.code||'')?'You signed in, but this account isn’t listed as a parent in the Firestore rules.':/network|unavailable/.test(x.code||'')?'No internet right now.':/too-many/.test(x.code||'')?'Too many tries. Wait a few minutes.':/credential|password|not-found|invalid-email/.test(x.code||'')?'That email or password isn’t right.':'Something went wrong: '+(x.code||x.message);q.hidden=false}return}
if(f.dataset.f==='name'){try{await setDoc(doc(db,'parents',auth.currentUser.uid),{name:d.name});await enterParent()}catch(x){console.error(x);bad(why(x))}return}
if(f.dataset.f==='think'){const p=cents(d.price);if(!p)return bad('Type a price like 4.50');V.T={item:d.item,price:p,step:-1,ans:{}};return go()}
if(dlg.dataset.busy)return;dlg.dataset.busy='1';er.hidden=true;let m;try{m=await onSave(d)}catch(x){console.error(x);m=why(x)}dlg.dataset.busy='';if(typeof m==='string')bad(m);else dlg.close()});
document.addEventListener('change',async e=>{const t=e.target;if(t.type==='radio'&&$('#prev')){const d=Object.fromEntries(new FormData(t.form));$('#prev').innerHTML=wal({...kid(),...d},'div');t.form.style.setProperty('--k',d.col);return}
if(t.dataset.c==='q')change('Saved',()=>S.qs.find(q=>q.id===t.dataset.id).on=t.checked?1:0);
else if(t.dataset.c==='hide'){const p=phone();p.hide=p.hide.filter(x=>x!==t.dataset.id);if(!t.checked)p.hide.push(t.dataset.id);store('ka-phone',p)}
else if(t.id==='f-photo'&&t.files[0]){const u=URL.createObjectURL(t.files[0]),i=new Image();i.src=u;try{await i.decode();const shrink=(m,q)=>{const s=Math.min(1,m/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.max(1,i.width*s);c.height=Math.max(1,i.height*s);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)};photo=shrink(1000,.72);if(photo.length>9e5)photo=shrink(700,.6);thumb=shrink(110,.65);const p=$('#pv');if(p){p.src=photo;p.hidden=false}}catch{const r=dlg.querySelector('p.err');if(r){r.textContent='That picture couldn’t be opened. Try another one.';r.hidden=false}}URL.revokeObjectURL(u)}});

/* Live data */
let subs=[];
const stop=()=>{subs.forEach(f=>f());subs=[]};
let due;const soon=()=>{clearTimeout(due);due=setTimeout(()=>{if(V.s==='kid'||V.s==='parent')render()},30)};
// Resolves once the first copy of the data has arrived, then keeps it up to date.
const watch=(ref,fn)=>new Promise((ok,no)=>{subs.push(onSnapshot(ref,s=>{fn(s);ok();soon()},e=>{console.error(e);no(e)}))});
const read=(d,k)=>{const x=d.data({serverTimestamps:'estimate'});return{id:d.id,...(k?{kid:k}:{}),...x,...(x.at?.toMillis?{at:x.at.toMillis()}:{})}};
const watchKid=k=>Promise.all(LISTS.map(n=>watch(collection(db,'kids',k,n),s=>{S[n]=S[n].filter(x=>x.kid!==k).concat(s.docs.map(d=>read(d,k)))})));
const watchShared=()=>Promise.all([
  watch(collection(db,'parents'),s=>{S.parents=s.docs.map(d=>read(d))}),
  watch(doc(db,'config','main'),s=>{if(s.exists()){const c=s.data();S.prices=c.prices;S.qs=JSON.parse(c.qs)}})]);

async function enterKid(uid){
  stop();S=EMPTY();V={...fresh(),s:'load',kid:uid};render();
  await Promise.all([watch(doc(db,'kids',uid),s=>{if(s.exists()){S.kids=[read(s)];const p=phone(),k=p.kids.find(x=>x.id===uid);if(k){Object.assign(k,{name:s.data().name,col:s.data().col,cover:s.data().cover});store('ka-phone',p)}}}),watchKid(uid),watchShared()]);
  if(!S.kids.length)throw new Error('no wallet');
  V={...fresh(),s:'kid',kid:uid};go();turnOnPush(false);
}
async function enterParent(){
  const uid=auth.currentUser.uid,mine=await getDoc(doc(db,'parents',uid));
  if(!mine.exists()){V={...fresh(),s:'name'};return go()}
  stop();S=EMPTY();V={...fresh(),s:'load'};render();
  const seen=new Set();let kidsReady=[];
  await Promise.all([watchShared(),
    watch(collection(db,'private'),s=>{S.priv=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));remember()}),
    watch(collection(db,'kids'),s=>{S.kids=s.docs.map(d=>read(d)).sort((a,b)=>a.made-b.made);for(const n of LISTS)S[n]=S[n].filter(x=>S.kids.some(k=>k.id===x.kid));
      for(const k of S.kids)if(!seen.has(k.id)){seen.add(k.id);const w=watchKid(k.id);w.catch(()=>{});kidsReady.push(w)}remember()})]);
  await Promise.all(kidsReady);
  V={...fresh(),s:'parent'};go();turnOnPush(false);
}
// Lets this phone show the wallets on its first screen.
function remember(){if(!S.kids.every(k=>S.priv[k.id]))return;const p=phone();p.kids=S.kids.map(k=>({id:k.id,name:k.name,col:k.col,cover:k.cover,login:S.priv[k.id].login,key:S.priv[k.id].key}));store('ka-phone',p)}

/* Kid sign-ins. A second Firebase connection is used so the parent stays signed in. */
let side;
const sideAuth=()=>side??=initializeAuth(initializeApp(firebaseConfig,'side'),{persistence:inMemoryPersistence});
const secret=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
async function addKid(name,pin,col){
  const a=sideAuth(),login=`kid-${secret(8)}@${firebaseConfig.authDomain}`,key=secret(16),{user}=await createUserWithEmailAndPassword(a,login,pin+key);
  try{const B=writeBatch(db);B.set(doc(db,'private',user.uid),{login,key,pin});B.set(doc(db,'kids',user.uid),{name,col,made:Date.now()});await B.commit()}
  catch(e){await deleteUser(user).catch(()=>{});throw e}finally{await signOut(a).catch(()=>{})}
}
async function newPasscode(uid,p,pin){
  const a=sideAuth(),{user}=await signInWithEmailAndPassword(a,p.login,p.pin+p.key);
  try{await updatePassword(user,pin+p.key);try{await updateDoc(doc(db,'private',uid),{pin})}catch(e){await updatePassword(user,p.pin+p.key);throw e}}finally{await signOut(a).catch(()=>{})}
}
async function removeKid(uid){
  const p=S.priv[uid],refs=[];
  for(const n of [...LISTS,'photos'])for(const d of (await getDocs(collection(db,'kids',uid,n))).docs)refs.push(d.ref);
  for(let i=0;i<refs.length;i+=400){const B=writeBatch(db);refs.slice(i,i+400).forEach(x=>B.delete(x));await B.commit()}
  const a=sideAuth();try{const {user}=await signInWithEmailAndPassword(a,p.login,p.pin+p.key);await deleteUser(user)}catch(e){if(!/credential|not-found/.test(e.code||''))throw e}
  const B=writeBatch(db);B.delete(doc(db,'kids',uid));B.delete(doc(db,'private',uid));await B.commit();
}

/* Savings requests. A transaction stops two parents from both approving the same one. */
async function answer(r,st,reply=''){
  if(!navigator.onLine)throw Object.assign(new Error(),{code:'unavailable'});
  const i=id(),by=me(),ask=doc(db,'kids',r.kid,'asks',r.id),g=r.goal&&doc(db,'kids',r.kid,'goals',r.goal);
  await runTransaction(db,async t=>{
    const now=await t.get(ask),goal=g&&await t.get(g);
    if(!now.exists()||now.data().st!=='ask')throw new Error('answered');
    t.update(ask,{st,by,reply});
    if(st==='yes'){t.set(doc(db,'kids',r.kid,'tx',i),{type:'move',amt:r.amt,label:'From savings: '+(r.what||r.why),pot:'spend',cat:'other',by,date:ago(0),at:serverTimestamp()});if(goal?.exists())t.update(g,{ok:1})}
  });return i;
}
async function unanswer(r,i){const B=writeBatch(db);B.update(doc(db,'kids',r.kid,'asks',r.id),{st:'ask',by:'',reply:''});B.delete(doc(db,'kids',r.kid,'tx',i));if(S.goals.some(g=>g.id===r.goal))B.update(doc(db,'kids',r.kid,'goals',r.goal),{ok:0});await B.commit()}
async function loadPhoto(t){if(photos[t.id])return;try{const s=await getDoc(doc(db,'kids',t.kid,'photos',t.id)),x=s.data()?.data;if(!/^data:image\/jpeg/.test(x||''))return;photos[t.id]=x;if(photo===t.thumb)photo=x;const e=$('#big')||$('#pv');if(e&&e.getAttribute('src')===t.thumb)e.src=x}catch(e){console.error(e)}}

/* Notifications (optional) */
let worker;if('serviceWorker'in navigator)worker=navigator.serviceWorker.register('./sw.js').catch(e=>console.error(e));
function pushable(){return!!cfg.vapidKey&&'Notification'in window&&'PushManager'in window&&'serviceWorker'in navigator}
function pushOn(){return pushable()&&Notification.permission==='granted'&&(store('ka-push')||[]).includes(auth.currentUser?.uid)}
async function turnOnPush(askFirst){
  if(!pushable()||(!askFirst&&!pushOn()))return;
  try{
    if(askFirst&&await Notification.requestPermission()!=='granted')return toast('Notifications are blocked. You can allow them in the phone’s settings.');
    const uid=auth.currentUser.uid,{getMessaging,getToken}=await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging.js');
    await worker;const token=await getToken(getMessaging(fb),{vapidKey:cfg.vapidKey,serviceWorkerRegistration:await navigator.serviceWorker.ready});
    await setDoc(doc(db,'push',uid+'_'+token),{uid,token,role:V.s==='parent'?'parent':'kid'});
    if(askFirst){store('ka-push',[...new Set([...(store('ka-push')||[]),uid])]);render();toast('Notifications are on')}
  }catch(e){console.error(e);if(askFirst)toast('Notifications couldn’t be turned on. Everything else still works.')}
}

/* Start: pick up a parent who chose to stay signed in, or a reload */
V={...fresh(),s:'load'};render();
const first=onAuthStateChanged(auth,async u=>{first();
  if(!u){V=fresh();return render()}
  try{await(u.email.startsWith('kid-')?enterKid(u.uid):enterParent())}catch(e){console.error(e);A.lock()}
});
