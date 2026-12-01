// SWE CITY: PARIJSJE – autoritatieve server (Node + ws). Geld, aankopen en jobs worden HIER gecontroleerd.
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),{WebSocketServer}=require('ws');
const PORT=process.env.PORT||3000,DB=process.env.DB_FILE||path.join(__dirname,'data.json');
let db={};try{db=JSON.parse(fs.readFileSync(DB))}catch{}
let dirty=false;setInterval(()=>{if(dirty){dirty=false;fs.writeFile(DB,JSON.stringify(db),()=>{})}},3000);
const CARS={mini:['Stadswagen',4000,24],sedan:['BMW-sedan',12000,36],suv:['SUV',20000,32],van:['Bestelwagen',9000,26],sport:['Porsche-sportwagen',60000,52],ferrari:['Ferrari',250000,72]};
const CLOTHES={hoodie:['Hoodie',60],nike:['Nike-trainingspak',120],adidas:['Adidas-trainingspak',120],jeans:['Jeans',45],cargo:['Cargo pants',55],jacket:['Lederen jas',150],sneak:['Witte sneakers',90],cap:['Pet',25]};
const SPOTS=[[-30,90],[90,30],[150,-90],[-150,30],[30,-150],[-90,150],[120,120]];
const WEAPONS={pistol:['Pistool',600,15,350],ak:['AK-47 (game)',3500,12,110],sniper:['Sniper met scope',7000,70,1300],rocket:['Rocket launcher',10000,75,2600]};
const JOBS={deliver:['Bezorger',1,80,0],taxi:['Taxichauffeur (ophalen + afzetten)',2,160,0],courier:['Koerier – tijdrit',3,300,150],trash:['Vuilnisophaler (ronde)',4,260,0],truck:['Vrachtwagenchauffeur',2,320,0],bus:['Buschauffeur (route)',5,380,0],smug:['Smokkelmissie: pakketten ophalen (fictief, illegaal)',2,450,0,1],deal:['Smokkelmissie: rondbrengen, 3 adressen (fictief, illegaal)',3,650,180,1]};
const RCP=[[0,-120],[120,-120],[120,0],[120,120],[0,120],[-120,120],[-120,0],[-120,-120],[-30,-120]],RSTAKES=[100,500,1000,5000],races=new Map(),FOOD={snack:[5,15],drink:[8,30],aid:[25,100]};
const HEISTS={bank:{n:'De bank',c:[591,392],cd:600000,min:2000,rng:2001,w:3,w2:4,t:6000},super:{n:'De supermarkt',c:[831,392],cd:240000,min:300,rng:501,w:2,w2:3,t:4000},job:{n:"McDonald's",c:[531,392],cd:300000,min:500,rng:701,w:2,w2:3,t:4000}};
const hash=(n,p)=>crypto.createHash('sha256').update(n+':'+p).digest('hex');
const MIME={'.html':'text/html;charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,r)=>{let f=path.join(__dirname,'public',q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);
 if(!f.startsWith(path.join(__dirname,'public')))return r.writeHead(403).end();
 fs.readFile(f,(e,d)=>{if(e)return r.writeHead(404).end('404');r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const wss=new WebSocketServer({server:srv,maxPayload:4096});
const rooms=new Map(),online=new Set();let nid=1;
const send=(ws,o)=>ws.readyState===1&&ws.send(JSON.stringify(o));
const num=v=>Number.isFinite(+v)?+v:0,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mine=p=>({cash:p.a.cash,bank:p.a.bank,cars:p.a.cars,clothes:p.a.clothes,wear:p.a.wear,weapons:p.a.weapons});
const setW=(p,w)=>{p.w=Math.max(0,Math.min(5,w));p.wt=Date.now();send(p.ws,{t:'wanted',w:p.w})};
const push=p=>{dirty=true;send(p.ws,{t:'me',me:mine(p)})};
function jobView(p){const j=p.job,J=JOBS[j.k];return{k:j.k,seq:j.seq,s:j.s,limit:J[3]?Math.max(0,Math.ceil((J[3]*1000-(Date.now()-j.t))/1000)):0}}
function hurt(a,b,dmg){const n=Date.now();b.hp-=dmg;b.cmb=a.cmb=n;send(b.ws,{t:'hp',hp:Math.max(0,b.hp)});send(a.ws,{t:'hitm'});
 if(b.hp<=0&&!b.dead){b.dead=true;b.hp=0;const l=Math.floor(b.a.cash*.2);b.a.cash-=l;a.a.cash+=l;push(a);push(b);bcast(a.room,{t:'chat',n:'☠',m:a.name+' schakelde '+b.name+' uit (+€'+l+')'});
  setTimeout(()=>{b.dead=false;b.hp=100;b.prot=Date.now()+4000;b.x=0;b.z=6;send(b.ws,{t:'respawn',x:0,z:6});send(b.ws,{t:'hp',hp:100})},3000)}}
const rview=r=>r?{host:r.host.name,stake:r.stake,n:r.pl.size,state:r.state,names:[...r.pl].map(q=>q.name)}:null;
const rpush=c=>bcast(c,{t:'race',r:rview(races.get(c))});
function raceLeave(p){const r=races.get(p.room);if(!r||!r.pl.has(p))return;
 if(r.state==='lobby'){const all=r.host===p?[...r.pl]:[p];for(const q of all){q.a.cash+=r.stake;r.pl.delete(q);push(q)}if(r.host===p)races.delete(p.room)}
 else{r.pl.delete(p);if(!r.pl.size)races.delete(p.room)}rpush(p.room)}
function bcast(code,o){const r=rooms.get(code);if(r)for(const p of r)send(p.ws,o)}
wss.on('connection',ws=>{let p=null;
 ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch{return}
  if(m.t==='join'&&!p){const name=String(m.name||'').trim().slice(0,14),pin=String(m.pin||'').slice(0,16),key=name.toLowerCase();
   if(!name||pin.length<3)return send(ws,{t:'err',e:'Kies een naam en een pincode (min. 3 tekens).'});
   const h=hash(key,pin);let a=db[key];if(!a)a=db[key]={h,cash:0,bank:0,cars:[],clothes:[],wear:{},weapons:[]};
   if(a.h!==h)return send(ws,{t:'err',e:'Verkeerde pincode voor deze naam.'});
   a.weapons=a.weapons||[];if(online.has(key))return send(ws,{t:'err',e:'Dit account is al online.'});
   let code=String(m.room||'').toUpperCase().slice(0,5);
   if(m.create||!code)code=Math.random().toString(36).slice(2,6).toUpperCase();
   else if(!rooms.has(code))return send(ws,{t:'err',e:'Deze kamer bestaat niet.'});
   if(!rooms.has(code))rooms.set(code,new Set());
   if(rooms.get(code).size>=16)return send(ws,{t:'err',e:'Kamer is vol (max 16).'});
   p={ws,id:nid++,a,key,name,ch:CH_OK(m.ch),room:code,x:0,z:0,ry:0,car:null,job:null,w:0,wt:0,hs:0,hp:100,pvp:false,prot:0,dead:false,wp:null,cmb:0};online.add(key);rooms.get(code).add(p);
   send(ws,{t:'welcome',id:p.id,code,me:mine(p),CARS,CLOTHES,SPOTS,JOBS,WEAPONS});bcast(code,{t:'chat',n:'★',m:name+' is binnengekomen'});dirty=true;return}
  if(!p)return;
  if(m.t==='pos'){if(p.dead)return;p.x=clamp(num(m.x),-900,900);p.z=clamp(num(m.z),-900,900);p.ry=num(m.ry);p.car=CARS[m.car]&&p.a.cars.includes(m.car)?m.car:null;p.ch=CH_OK(m.ch);p.wp=p.a.weapons.includes(m.wp)?m.wp:null}
  else if(m.t==='heist'){const H=HEISTS[m.k];if(!H)return;const now=Date.now();p.a.hcd=p.a.hcd||{};
   if(Math.hypot(p.x-H.c[0],p.z-H.c[1])>8)return send(ws,{t:'toast',m:'Ga naar het doelwit.'});
   if(p.hs&&(p.hk!==m.k||now-p.hs>60000))p.hs=0;
   if(!p.hs){if(now<(p.a.hcd[m.k]||0))return send(ws,{t:'toast',m:'Leeg. Cooldown: nog '+Math.ceil((p.a.hcd[m.k]-now)/60000)+' min.'});
    p.hs=now;p.hk=m.k;p.a.hcd[m.k]=now+H.cd;dirty=true;setW(p,Math.max(p.w,H.w));bcast(p.room,{t:'chat',n:'★ ALARM',m:H.n+' wordt overvallen!'});send(ws,{t:'toast',m:'ALARM! Blijf '+H.t/1000+' s en druk dan weer op E.'})}
   else if(now-p.hs>=H.t){const g=H.min+Math.floor(Math.random()*H.rng);p.a.cash+=g;p.hs=0;setW(p,Math.max(p.w,H.w2));push(p);send(ws,{t:'toast',m:'Buit: €'+g+'! Ontsnap aan de politie.'})}
   else send(ws,{t:'toast',m:'Nog even wachten…'})}
  else if(m.t==='busted'){if(p.w>0){const f=Math.floor(p.a.cash*.3);p.a.cash-=f;setW(p,0);push(p);send(ws,{t:'toast',m:'Gearresteerd! Boete €'+f})}}
  else if(m.t==='pvp'){const n=Date.now(),on=!!m.on;if(!on&&n-p.cmb<10000)return send(ws,{t:'toast',m:'Je zit in een gevecht: wacht 10 s om PvP uit te zetten.'});p.pvp=on;send(ws,{t:'pvp',on})}
  else if(m.t==='buyGun'){const g=WEAPONS[m.id];if(!g||p.a.weapons.includes(m.id))return;if(p.a.cash<g[1])return send(ws,{t:'toast',m:'Te weinig contant geld.'});p.a.cash-=g[1];p.a.weapons.push(m.id);push(p);send(ws,{t:'toast',m:g[0]+' gekocht!'})}
  else if(m.t==='mug'){const n=Date.now();if(!p.wp||n-(p.mugT||0)<15000)return send(ws,{t:'toast',m:'Nog even wachten voor de volgende overval.'});p.mugT=n;const g=40+Math.floor(Math.random()*181);p.a.cash+=g;setW(p,Math.max(p.w,1));push(p);send(ws,{t:'toast',m:'NPC overvallen: +€'+g})}
  else if(m.t==='crime'){const n=Date.now();if(n-(p.crT||0)<5000)return;p.crT=n;setW(p,Math.max(p.w,2))}
  else if(m.t==='shoot'){const w=WEAPONS[m.w],n=Date.now();if(!w||!p.a.weapons.includes(m.w)||p.dead||n-p.lf<w[3]*.8)return;p.lf=n;
   const o=[0,1,2].map(i=>num((m.o||[])[i])),d0=[0,1,2].map(i=>num((m.d||[])[i])),dl=Math.hypot(...d0)||1,d=d0.map(v=>v/dl),rng=clamp(num(m.r),1,m.w==='sniper'?300:120);
   if(Math.hypot(o[0]-p.x,o[2]-p.z)>16)return;
   const e=m.p?[0,1,2].map(i=>num(m.p[i])):null;bcast(p.room,{t:'fx',id:p.id,w:m.w,o,d,r:rng,p:e});
   if(!p.pvp||p.prot>n)return;
   if(m.w==='rocket'&&e){if(Math.hypot(e[0]-o[0],e[2]-o[2])>rng+10)return;for(const q of rooms.get(p.room)){if(q===p||!q.pvp||q.dead||q.prot>n)continue;const dd=Math.hypot(q.x-e[0],1-e[1],q.z-e[2]);if(dd<8)hurt(p,q,Math.round(w[2]*(1-dd/10)))}}
   else{let best=null,bt=1e9;for(const q of rooms.get(p.room)){if(q===p||!q.pvp||q.dead||q.prot>n)continue;const v=[q.x-o[0],1.1-o[1],q.z-o[2]],t=v[0]*d[0]+v[1]*d[1]+v[2]*d[2];if(t<0||t>rng)continue;if(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]-t*t<.36&&t<bt){bt=t;best=q}}if(best)hurt(p,best,w[2])}}
  else if(m.t==='buyFood'){const f=FOOD[m.id];if(!f||p.dead)return;if(p.a.cash<f[0])return send(ws,{t:'toast',m:'Te weinig contant geld.'});p.a.cash-=f[0];p.hp=Math.min(100,p.hp+f[1]);send(ws,{t:'hp',hp:p.hp});push(p)}
  else if(m.t==='race'){const code=p.room;let r=races.get(code);
   if(m.act==='create'){if(r)return send(ws,{t:'toast',m:'Er is al een race in deze kamer.'});const st=+m.stake;if(!RSTAKES.includes(st)||!p.a.cars.length||p.a.cash<st)return send(ws,{t:'toast',m:'Je hebt een eigen auto en genoeg contant geld nodig.'});
    p.a.cash-=st;push(p);r={host:p,stake:st,pl:new Set([p]),state:'lobby',prog:new Map(),pot:st};races.set(code,r);rpush(code);bcast(code,{t:'chat',n:'🏁',m:p.name+' start een race, inzet €'+st+'. Ga naar de Racebaan!'})}
   else if(!r)return;
   else if(m.act==='join'){if(r.state!=='lobby'||r.pl.has(p)||r.pl.size>=6||!p.a.cars.length||p.a.cash<r.stake)return send(ws,{t:'toast',m:'Meedoen niet mogelijk (auto + €'+r.stake+' nodig).'});p.a.cash-=r.stake;r.pot+=r.stake;r.pl.add(p);push(p);rpush(code)}
   else if(m.act==='leave'){raceLeave(p)}
   else if(m.act==='start'){if(r.host!==p||r.state!=='lobby'||r.pl.size<2)return send(ws,{t:'toast',m:'Minstens 2 spelers nodig.'});r.state='cd';let g=0;for(const q of r.pl){r.prog.set(q,0);send(q.ws,{t:'racego',cd:5000,grid:g++})}rpush(code);
    setTimeout(()=>{if(races.get(code)!==r)return;r.state='run';r.t0=Date.now();rpush(code)},5000);
    setTimeout(()=>{if(races.get(code)!==r)return;for(const q of r.pl){q.a.cash+=Math.floor(r.pot/r.pl.size);push(q);send(q.ws,{t:'raceover',m:'Tijd om – inzet terug.'})}races.delete(code);rpush(code)},170000)}}
  else if(m.t==='chat'){const s=String(m.m||'').slice(0,120).trim();if(s)bcast(p.room,{t:'chat',n:p.name,m:s})}
  else if(m.t==='buyCar'){const c=CARS[m.id];if(!c||p.a.cars.includes(m.id))return send(ws,{t:'toast',m:'Niet mogelijk.'});
   if(p.a.cash<c[1])return send(ws,{t:'toast',m:'Te weinig contant geld (haal geld van de bank).'});p.a.cash-=c[1];p.a.cars.push(m.id);push(p);send(ws,{t:'toast',m:c[0]+' gekocht!'})}
  else if(m.t==='buyCloth'){const c=CLOTHES[m.id];if(!c||p.a.clothes.includes(m.id))return;
   if(p.a.cash<c[1])return send(ws,{t:'toast',m:'Te weinig contant geld.'});p.a.cash-=c[1];p.a.clothes.push(m.id);p.a.wear[m.id]=true;push(p)}
  else if(m.t==='wear'){if(p.a.clothes.includes(m.id)){p.a.wear[m.id]=!p.a.wear[m.id];push(p)}}
  else if(m.t==='deposit'){const v=Math.floor(p.a.cash);p.a.bank+=v;p.a.cash-=v;push(p)}
  else if(m.t==='withdraw'){p.a.cash+=p.a.bank;p.a.bank=0;push(p)}
  else if(m.t==='job'){if(p.job)return send(ws,{t:'toast',m:'Je hebt al een job bezig.'});const k=m.k||'deliver',J=JOBS[k];if(!J)return;const seq=[];while(seq.length<J[1]){const i=Math.floor(Math.random()*SPOTS.length);if(seq[seq.length-1]!==i)seq.push(i)}
   p.job={k,seq,s:0,t:Date.now(),ts:Date.now()};send(ws,{t:'job',j:jobView(p)});send(ws,{t:'toast',m:J[0]+' gestart!'})}
  else if(m.t==='quitjob'){p.job=null;send(ws,{t:'job',j:null})}
  else if(m.t==='deliver'){const j=p.job;if(!j)return;const J=JOBS[j.k],now=Date.now();
   if(J[3]&&now-j.t>J[3]*1000){p.job=null;send(ws,{t:'job',j:null});return send(ws,{t:'toast',m:'Te laat! Opdracht mislukt.'})}
   const sp=SPOTS[j.seq[j.s]];if(Math.hypot(p.x-sp[0],p.z-sp[1])>12||now-j.ts<4000)return;j.s++;j.ts=now;if(J[4]&&j.s==1){setW(p,Math.max(p.w,2));send(ws,{t:'toast',m:'Pakket opgehaald – de politie let op je!'})}
   if(j.s>=j.seq.length){p.job=null;p.a.cash+=J[2];push(p);send(ws,{t:'job',j:null});send(ws,{t:'toast',m:J[0]+' klaar: +€'+J[2]})}else{send(ws,{t:'job',j:jobView(p)});send(ws,{t:'toast',m:'Volgende stop!'})}}
 });
 ws.on('close',()=>{if(!p)return;raceLeave(p);online.delete(p.key);const r=rooms.get(p.room);r.delete(p);if(!r.size)rooms.delete(p.room);else bcast(p.room,{t:'chat',n:'★',m:p.name+' is vertrokken'});dirty=true});
});
const CH_OK=c=>['louis','henri','leon','nathan','lennert','parsa','thomas','viktor','mattizzz','henri_m','arthur'].includes(c)?c:'louis';
setInterval(()=>{for(const[c,r]of rooms){const pl=[...r].map(p=>({id:p.id,n:p.name,ch:p.ch,x:p.x,z:p.z,ry:p.ry,car:p.car,w:p.a.wear,hp:p.hp,pvp:p.pvp,wp:p.wp}));
 for(const p of r)send(p.ws,{t:'state',pl,on:pl.length})}},100);
setInterval(()=>{for(const r of rooms.values())for(const p of r){const n=Date.now();if(p.w>0&&n-p.wt>40000)setW(p,p.w-1);if(!p.dead&&p.hp<100&&n-p.cmb>8000){p.hp=Math.min(100,p.hp+5);send(p.ws,{t:'hp',hp:p.hp})}}},1000);
setInterval(()=>{for(const[code,r]of races){if(r.state!=='run')continue;for(const q of r.pl){const cp=r.prog.get(q),t=RCP[cp];if(!t||Math.hypot(q.x-t[0],q.z-t[1])>16)continue;if(cp+1>=RCP.length&&Date.now()-r.t0<=15000)continue;r.prog.set(q,cp+1);send(q.ws,{t:'rp',cp:cp+1,total:RCP.length});
 if(cp+1>=RCP.length){q.a.cash+=r.pot;push(q);bcast(code,{t:'chat',n:'🏁',m:q.name+' wint de race en pakt €'+r.pot+'!'});for(const o of r.pl)send(o.ws,{t:'raceover',m:o===q?'Je won! +€'+r.pot:q.name+' won de race.'});races.delete(code);rpush(code);break}}}},200);
srv.listen(PORT,()=>console.log('SWE CITY: PARIJSJE draait op http://localhost:'+PORT));
