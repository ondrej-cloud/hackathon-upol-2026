(()=>{var mp=Object.defineProperty;var vp=(i,e)=>{for(var t in e)mp(i,t,{get:e[t],enumerable:!0})};var yo=["naplno","plan","provoz","rozdil"],gp=["pracovni","vikend","zapas"],yp=["mapa","rozpis","model","mesto","pravidlo","oprojektu"],xp=["hokej","fotbal"],ys=["senzory","planovane","jistota","budovy","mista"],cn=Object.freeze({cas:21.5,hraje:!1,rychlost:1,den:"pracovni",sport:"hokej",zacatek:18,rezim:"provoz",pohled:"mapa",ulice:null,usek:-1,senzor:null,vrstvy:Object.freeze({senzory:!1,planovane:!1,jistota:!1,budovy:!0,mista:!1}),kapacita:900,rezerva:20,norma:!1}),lt={...cn,vrstvy:{...cn.vrstvy}},vo=new Set,qr=(i,e,t)=>Math.max(e,Math.min(t,i)),Xn=(i=lt.cas)=>(i%24+24)%24,xs=()=>lt.kapacita!==cn.kapacita||lt.rezerva!==cn.rezerva||lt.norma!==cn.norma;function _p(i,e){switch(i){case"cas":return isFinite(e)?qr(+e,15,33):lt.cas;case"rychlost":return[1,2,4].includes(+e)?+e:1;case"den":return gp.includes(e)?e:lt.den;case"sport":return xp.includes(e)?e:lt.sport;case"zacatek":return isFinite(e)?qr(Math.round(+e*2)/2,12,22):lt.zacatek;case"rezim":return yo.includes(e)?e:lt.rezim;case"pohled":return yp.includes(e)?e:lt.pohled;case"ulice":case"senzor":return e?String(e):null;case"usek":return Number.isInteger(+e)?+e:-1;case"kapacita":return isFinite(e)?qr(Math.round(+e/50)*50,600,1800):lt.kapacita;case"rezerva":return isFinite(e)?qr(Math.round(+e),0,40):lt.rezerva;case"hraje":case"norma":return!!e;case"vrstvy":{let t={...lt.vrstvy};return ys.forEach(n=>{e&&n in e&&(t[n]=!!e[n])}),t}default:return}}function Rn(i){let e=new Set;for(let t of Object.keys(i||{})){let n=_p(t,i[t]);if(n===void 0)continue;(t==="vrstvy"?ys.every(r=>n[r]===lt.vrstvy[r]):n===lt[t])||(lt[t]=n,e.add(t))}return e.size&&(vo.forEach(t=>{try{t(lt,e)}catch(n){console.error(n)}}),bp()),e}function yr(i){return vo.add(i),()=>vo.delete(i)}var Mp=["ulice","usek","senzor","cas","rezim","den","sport","zacatek","pohled","kapacita","rezerva","norma"],nu=0,go=!1;function Gi(){let i=[];Mp.forEach(t=>{let n=lt[t];n===cn[t]||n===null||t==="usek"&&(n<0||lt.ulice)||(t==="sport"||t==="zacatek")&&lt.den!=="zapas"||i.push(t+"="+encodeURIComponent(t==="cas"?Math.round(n*100)/100:t==="norma"?1:n))});let e=ys.filter(t=>lt.vrstvy[t]!==cn.vrstvy[t]).map(t=>(lt.vrstvy[t]?"":"-")+t);return e.length&&i.push("vrstvy="+e.join(",")),i.length?"#"+i.join("&"):""}function bp(){typeof history>"u"||(clearTimeout(nu),nu=setTimeout(()=>{let i=Gi();i!==location.hash&&(go=!0,history.replaceState(null,"",i||location.pathname+location.search),go=!1)},lt.hraje?600:180))}function xo(){if(typeof location>"u")return;let i={};new URLSearchParams(location.hash.replace(/^#/,"")).forEach((e,t)=>{if(t==="vrstvy"){let n={};e.split(",").forEach(s=>{s&&(n[s.replace(/^-/,"")]=!s.startsWith("-"))}),i.vrstvy=n}else t==="norma"?i.norma=e==="1"||e==="true":["cas","usek","zacatek","kapacita","rezerva"].includes(t)?i[t]=parseFloat(e):i[t]=e}),Rn(i)}typeof addEventListener<"u"&&addEventListener("hashchange",()=>{go||xo()});var Sp=i=>i<=2?0:i===3?1:2,iu=i=>(i||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");function Ep(i,e,t){let n=1/0;for(let s=0;s<i.length;s+=2)n=Math.min(n,Math.hypot(i[s]-e,i[s+1]-t));return n}function su(i,e,t){let n=e&&e.ulice||[],s=[];i.senzory.forEach(l=>{if(l.profil_id==null)return;let c=n.find(h=>h.profil_id===l.profil_id);if(!c)return;let d=c.aut_za_hodinu.reduce((h,f)=>h+f,0);d>0&&s.push({x:l.x,y:l.y,klic:iu(c.ulice),tvar:c.aut_za_hodinu.map(h=>h/d),ulice:c})});let r=i.useky.map((l,c)=>{let[d,h,f,v,x,_,m]=l,p=Sp(d),I=i.jmena[v]||"",R=0;for(let L=2;L<m.length;L+=2)R+=Math.hypot(m[L]-m[L-2],m[L+1]-m[L-1]);let A=m[0],B=m[1],N=0;for(let L=2;L<m.length;L+=2){let G=Math.hypot(m[L]-m[L-2],m[L+1]-m[L-1]);if(N+G>=R/2&&G>0){let O=(R/2-N)/G;A=m[L-2]+O*(m[L]-m[L-2]),B=m[L-1]+O*(m[L+1]-m[L-1]);break}N+=G}let P=i.prubeh_dne[p],U=null;if(_===1&&I){let L=iu(I),G=700;s.forEach(O=>{if(O.klic!==L)return;let Q=Ep(m,O.x,O.y);Q<G&&(G=Q,U=O)}),U&&(P=U.tvar)}let S=h||2,b=P.map(L=>x*L);return{i:c,t:d,druh:p,pruhy:S,jedn:f,jm:v,jmeno:I,aut:x,zdroj:_,body:m,delka:R,cx:A,cy:B,tvar:P,profil:U,hod:b,plan:t.rozpisPlan(b,S),prov:t.rozpisProvoz(b,S),intenzita:t.trida(b,S)}}),o=r.length,a=new Uint8Array(24*o*4);return r.forEach((l,c)=>{for(let d=0;d<24;d++){let h=(c*24+d)*4;a[h]=Math.round(l.plan[d]*2.55),a[h+1]=Math.round(l.prov[d]*2.55),a[h+2]=0,a[h+3]=255}}),{useky:r,rozpis:a,profily:s,N:o}}function ru(i,e=60){let t=new Map,n=(s,r,o)=>{let a=s+","+r,l=t.get(a);l||t.set(a,l=[]),l.push(o)};return i.forEach(s=>{let r=s.body;for(let o=2;o<r.length;o+=2){let a=r[o-2],l=r[o-1],c=r[o],d=r[o+1],h=Math.floor(Math.min(a,c)/e),f=Math.floor(Math.max(a,c)/e),v=Math.floor(Math.min(l,d)/e),x=Math.floor(Math.max(l,d)/e);for(let _=h;_<=f;_++)for(let m=v;m<=x;m++)n(_,m,[s.i,a,l,c,d])}}),function(r,o,a,l){let c=Math.floor((r-a)/e),d=Math.floor((r+a)/e),h=Math.floor((o-a)/e),f=Math.floor((o+a)/e),v=-1,x=a;for(let _=c;_<=d;_++)for(let m=h;m<=f;m++){let p=t.get(_+","+m);if(p)for(let[I,R,A,B,N]of p){if(l&&!l(I))continue;let P=B-R,U=N-A,S=P*P+U*U,b=S>0?Math.max(0,Math.min(1,((r-R)*P+(o-A)*U)/S)):0,L=Math.hypot(r-R-b*P,o-A-b*U);L<x&&(x=L,v=I)}}return v}}var ci=Object.freeze({kapacita:900,rezerva:20,norma:!1}),au=[100,75,50],ni=16.25,Wi=7.25,$r=i=>(i=(i%24+24)%24,i>=ni||i<Wi),wp=i=>i>=5&&i<22?100:i===22||i===23||i===4?75:50,Tp=i=>i>=5&&i<23?100:75,lu=(i,e)=>i>0&&(e?i>=2:i>=4),ou=(i,e,t)=>Math.max(e,Math.min(t,i));function _o(i={}){let e={...ci};return isFinite(i.kapacita)&&i.kapacita!==null&&i.kapacita!==""&&(e.kapacita=ou(Math.round(+i.kapacita/50)*50,600,1800)),isFinite(i.rezerva)&&i.rezerva!==null&&i.rezerva!==""&&(e.rezerva=ou(Math.round(+i.rezerva),0,40)),i.norma!==void 0&&(e.norma=!!i.norma),e}function Mo(i){let{kapacita:e,rezerva:t,norma:n}=_o(i),s=e,r=1+t/100,o=.45,a=.15,l=f=>n&&f?[.65,.35]:[o,a],c=f=>s*Math.max(2,f||2),d=(f,v,x)=>{let _=f/c(v),m=n&&x;return _>(m?.65:o)?2:_>(m?.35:a)?1:0},h=(f,v,x)=>d(Math.max.apply(null,f),v,x);return{kapacita:e,rezerva:t,norma:n,KAP:s,REZERVA:r,VYSOKA:o,NIZKA:a,ZAPAD:ni,VYCHOD:Wi,UROVNE:au,vychozi:e===ci.kapacita&&t===ci.rezerva&&n===ci.norma,stupen:d,trida:h,kapacitaUlice:c,sviti:$r,nazevTridy:f=>["nízká","střední","vysoká"][f],hranice:(f,v)=>{let[x,_]=l(v);return{vysoka:x*c(f),nizka:_*c(f)}},rozpisPlan:(f,v,x,_)=>(x=x??h(f,v,_),f.map((m,p)=>x===2?wp(p):x===1?Tp(p):100)),rozpisProvoz:(f,v,x,_)=>(x=x??h(f,v,_),f.map(m=>au[Math.max(0,Math.min(2,x-d(m*r,v,_)))]))}}var un={};vp(un,{DRUH:()=>_s,INTENZITA:()=>Kr,JISTOTA:()=>Jr,MINUS:()=>ji,NBSP:()=>ut,ZDROJ:()=>Ms,ZDROJ_KRATCE:()=>bo,auta:()=>Ot,cas:()=>St,cislo:()=>qe,datum:()=>bs,delka:()=>ui,esc:()=>Eo,hodin:()=>So,klic:()=>on,km:()=>Xt,mnozne:()=>Zi,nazevMista:()=>Zn,procenta:()=>Jt,rozsah:()=>ii,rozsahCasu:()=>Xi,uspora:()=>Qt,vCas:()=>si,zaokrouhli:()=>On});var On=i=>i>=1e3?Math.round(i/100)*100:i>=100?Math.round(i/10)*10:Math.round(i);var M_=Array.from({length:24},(i,e)=>(e+12)%24);var ut=" ",ji="−",_s=["místní","sběrná","hlavní"],Kr=["nízká","střední","vysoká"],Ms=["odhad modelu","měřeno městským senzorem","měření a odhad","sčítání ŘSD 2025"],bo=["odhad","měřeno","směs","ŘSD"],Jr={spolehlivy:"stejný v celém pásmu",nejisty:"závisí na přesném čísle"};function qe(i,e=0){if(i==null||!isFinite(i))return"–";let t=Math.abs(i).toFixed(e),n=i<0&&+t!=0,[s,r]=t.split(".");return(n?ji:"")+s.replace(/\B(?=(\d{3})+(?!\d))/g,ut)+(r?","+r:"")}var Ot=i=>qe(On(i)),ii=(i,e)=>Ot(i)+"–"+Ot(e),Jt=(i,e=0)=>qe(i,e)+ut+"%";function Qt(i,e=0){let t=Number(Math.abs(i).toFixed(e));return(t===0?"":i>0?ji:"+")+qe(t,e)+ut+"%"}function St(i){let e=Math.round((i%24+24)%24*60)%1440;return Math.floor(e/60)+":"+String(e%60).padStart(2,"0")}function si(i){let e=Math.round((i%24+24)%24*60)%1440,t=Math.floor(e/60);return e===0?"o půlnoci":([2,3,4,12,13,14,20,21,22,23].includes(t)?"ve":"v")+ut+St(i)}var Xi=(i,e)=>St(i)+"–"+St(e);function ui(i){return i<1e3?qe(Math.max(10,Math.round(i/10)*10))+ut+"m":Xt(i/1e3)}var Xt=i=>(Math.abs(i)<10?qe(i,1):qe(i))+ut+"km",So=i=>qe(Math.round(i))+ut+"h",on=i=>(i||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");function Zi(i,e,t,n){let s=Math.abs(i);return s===1?e:s>=2&&s<=4?t:n}function Zn(i){let e=String(i||"").split(",")[0].replace(/_/g," ").trim();return e=e.replace(/^[CK]\d+\s+(ELTODO\s+)?/,"").replace(/^\d+\s+/,"").replace(/^\d+\./,""),e=e.replace(/\.(IN|OUT)$/,"").replace(/\s*\([^)]*$/,""),e=e.replace(/([^\s.]+)\.(?=\S)/g,(t,n)=>/^\d+$/.test(n)||n.length<=3?n+". ":n+" "),e=e.replace(/(\p{L})\d+(?=\s|$)/gu,"$1").replace(/\s+x\s+/g," × ").replace(/\s+-\s+/g," – "),e.replace(/\s+\)/g,")").replace(/\s+/g," ").trim()}var bs=i=>i.getDate()+"."+ut+(i.getMonth()+1)+"."+ut+i.getFullYear(),Eo=i=>String(i).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);var Yi="text/csv;charset=utf-8",uu="application/json;charset=utf-8",cu=["ulice","den","druh","pruhy","aut_za_den","aut_pasmo_od","aut_pasmo_do","zdroj","intenzita","jistota"],Ap=Array.from({length:24},(i,e)=>"h"+String(e).padStart(2,"0")),kp={ulice:"jméno ulice",den:"pracovní / víkend (víkend a svátek)",druh:"místní / sběrná / hlavní",pruhy:"pruhy nejrušnějšího úseku (v mapě neuvedeno = počítáme 2)",aut_za_den:"aut za pracovní den na nejrušnějším úseku, zaokrouhleno",aut_pasmo_od:"u odhadu: dolní okraj pásma 25–75 %",aut_pasmo_do:"u odhadu: horní okraj pásma 25–75 %",zdroj:"odkud je počet aut",intenzita:"třída ulice podle špičky pracovního dne",jistota:"u odhadu: rozpis stejný v celém pásmu odhadu / závisí na přesném čísle",vykon:"výkon lamp v % po hodinách 0–23 (h00 = 0:00–1:00)"},zp=i=>{let e=i==null?"":String(i);return/[;"\r\n]/.test(e)?'"'+e.replace(/"/g,'""')+'"':e};function wo(i){return"\uFEFF"+[cu.concat(Ap).join(";")].concat(i.map(t=>cu.map(n=>zp(t[n])).concat(t.vykon).join(";"))).join(`\r
`)+`\r
`}function du(i,e){return JSON.stringify({popis:"Světlo na míru, Hackathon Olomouckého kraje 2026. Rozpis výkonu lamp podle provozu pro každou ulici Olomouce, pracovní den a víkend. Je to návrh pro město, ne řízení lamp. Ulice = všechny úseky stejného jména, rozpis podle nejrušnějšího úseku.",pravidlo:e,vytvoreno:new Date().toISOString().slice(0,10),sloupce:kp,radky:i})}function hu(i,e,t=Yi){if(typeof document>"u"||typeof Blob>"u")return!1;let n=URL.createObjectURL(new Blob([e],{type:t})),s=document.createElement("a");return s.href=n,s.download=i,s.style.display="none",document.body.appendChild(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(n),1e3),!0}var{NBSP:rt}=un,To=520,Qr={hokej:"Zimní stadion",fotbal:"Andrův stadion"},Cp=150,Rp=60,pu=30,Ss=3e3,ea=Math.floor(ni),Ao=24+Wi,Pp=[["pracovni","pracovní"],["vikend","víkend"]],Ip="22."+rt+"11."+rt+"2026",Lp="2026-11-22",xr="Dálnici spravuje ŘSD, ne město. Rozpis pro ni nedáváme.",ta=Object.freeze(new Array(24).fill(0)),di=i=>i==="vikend",Es=i=>i.reduce((e,t)=>e+t,0),fu=i=>(i%24+24)%24,mu=i=>(i-12+24)%24,_u=/^d\d+(\s+d\d+)*$/i,Mu=/^\d+[a-z]?(\s+\d+[a-z]?)*$/i,vu=/(^|\s)(tř|nám)\./i,Dp=i=>on(String(i).replace(/(^|\s)tř\.\s*/gi,"$1třída ").replace(/(^|\s)nám\.\s*/gi,"$1náměstí ")),Up=i=>_u.test(i)?i.toUpperCase():Mu.test(i)?"silnice "+i:i.replace(/(^|\s)tř\.\s*/g,"$1třída ").replace(/(^|\s)nám\.(\s|$)/g,"$1náměstí$2").trim(),Np=i=>({2:"dva",3:"tři",4:"čtyři"})[i]||String(i),gu=i=>i.length<=1?i.join(""):i.slice(0,-1).join(", ")+" a "+i[i.length-1],yu=i=>qe(i,Math.abs(i*10-Math.round(i*10))<1e-9?1:2),xu=(i,e)=>i===e||String(i).split(",")[0]===String(e).split(",")[0];function $t(i){return i&&i.den==="zapas"?{sport:i.sport==="fotbal"?"fotbal":"hokej",zacatek:isFinite(i.zacatek)?+i.zacatek:18}:null}function qi(i,e,t){if(i.length<4)return Math.hypot(i[0]-e,i[1]-t);let n=1/0;for(let s=2;s<i.length;s+=2){let r=i[s-2],o=i[s-1],a=i[s]-r,l=i[s+1]-o,c=a*a+l*l,d=c>0?Math.max(0,Math.min(1,((e-r)*a+(t-o)*l)/c)):0;n=Math.min(n,Math.hypot(e-r-d*a,t-o-d*l))}return n}function Fp(i){let e=i.filter(n=>n.jedn),t=n=>Math.atan2(n[n.length-1]-n[1],n[n.length-2]-n[0]);for(let n of e)for(let s of e){if(n===s)continue;let r=Math.atan2(Math.sin(t(n.body)-t(s.body)),Math.cos(t(n.body)-t(s.body)));if(Math.abs(Math.abs(r)-Math.PI)<.5&&qi(s.body,n.cx,n.cy)<60)return!0}return!1}function Op(i,e){let t=new Array(24).fill(0);for(let n=Math.floor(i);n<24;n++)t[n]+=n+1-Math.max(n,i);for(let n=0;n<e;n++)t[n]+=Math.min(n+1,e)-n;return t}function _r(i,e){let t={...ci},n=Mo(t),s=1,o=su(i,e,n).useky,a=o.length,l=new Map,c=new Map,d=(u,M,k=l)=>(k.has(u)||k.set(u,M()),k.get(u)),h=e.fakta&&e.fakta.plan||null,f=(e.ulice||[]).filter(u=>u.aut_za_hodinu&&u.aut_za_hodinu_vikend),v=new Array(24).fill(0),x=new Array(24).fill(0);f.forEach(u=>{for(let M=0;M<24;M++)v[M]+=u.aut_za_hodinu[M],x[M]+=u.aut_za_hodinu_vikend[M]});let _=v.map((u,M)=>u>0?x[M]/u:1),m="víkend dopočítán podle "+f.length+" měřených ulic",p=e.rok,I=[new Array(24).fill(0),new Array(24).fill(0)],R=0;if(p&&p.zap)for(let u=0;u<p.zap.length;u++){let M=p.typ[u]?1:0,k=(u+1<p.zap.length?p.typ[u+1]:p.typ[u])?1:0;for(let w=Math.floor(p.zap[u]);w<24;w++)I[M][w]+=w+1-Math.max(w,p.zap[u]);for(let w=0;w<p.vyp[u];w++)I[k][w]+=Math.min(w+1,p.vyp[u])-w;R+=24-p.zap[u]+p.vyp[u]}let A=Op(ni,Wi),B=Es(A),N=(u,M,k)=>{let w=0,g=0;for(let z=0;z<24;z++)w+=(I[0][z]+I[1][z])*u[z],g+=I[0][z]*M[z]+I[1][z]*k[z];return{plan:100-w/R,provoz:100-g/R}},P=u=>{let M=0;for(let k=0;k<24;k++)M+=A[k]*u[k];return 100-M/B},U=i.mista||{},S={};Object.keys(Qr).forEach(u=>{let M=U[Qr[u]];M&&(S[u]={x:M[0],y:M[1]})});let b=u=>i.pasmo&&(i.pasmo[u]||i.pasmo[String(u)])||null;o.forEach(u=>{if(u.pruhyMapa=i.useky[u.i][1]||0,u.vice=lu(u.pruhyMapa,u.jedn),u.dalnice=u.t>=6||_u.test(u.jmeno),u.profil&&u.profil.ulice&&u.profil.ulice.aut_za_hodinu_vikend){let M=u.profil.ulice,k=Es(M.aut_za_hodinu);u.vikend=M.aut_za_hodinu_vikend.map(w=>u.aut*w/k),u.vikendDopocitan=!1}else u.vikend=u.hod.map((M,k)=>M*_[k]),u.vikendDopocitan=!0;u.stadion={},Object.keys(Qr).forEach(M=>{u.stadion[M]=S[M]?qi(u.body,S[M].x,S[M].y):1/0}),u.ulice=-1});let L=u=>Math.max(2,u.pruhy||2),G=(u,M)=>M.aut-u.aut||L(u)-L(M)||M.t-u.t||u.jedn-M.jedn||M.pruhyMapa-u.pruhyMapa||M.delka-u.delka||u.i-M.i,O=u=>u>0?u+rt+Zi(u,"pruh","pruhy","pruhů"):"počítáme 2"+rt+"pruhy";function Q(u,M,k,w){let g=M.map(Qe=>o[Qe]),z=g.filter(Qe=>!Qe.dalnice),T=!z.length,C=T?g:z,F=C.slice().sort(G)[0],ne=Es(C.map(Qe=>Qe.delka)),_e=!T&&(F.zdroj===0||F.zdroj===2),we=_e?b(F.druh):null,Ve=we?{od:F.aut*we[1],do:F.aut*we[2],odSiroke:F.aut*we[0],doSiroke:F.aut*we[3]}:null;w===void 0&&(w=!T&&C.every(Qe=>Qe.jedn)&&Math.max(...C.map(Qe=>Qe.druh))<2&&!Fp(C));let Ze=C.some(Qe=>Qe.aut!==F.aut);return{i:-1,klic:null,klice:[],jmeno:u,bezJmena:!!k,dalnice:T,silnice:!k&&Mu.test(String(u).replace(/^silnice /,"")),druh:F.druh,nazevDruhu:_s[F.druh],pruhy:F.pruhy,pruhyZnamy:F.pruhyMapa>0,delka:ne,jednosmerna:w,useky:M,hlavni:F.i,aut:F.aut,zdroj:F.zdroj,odhad:_e,ruznyProvoz:Ze,pasmo:Ve,pasmoKoef:we,texty:{aut:Ve?"asi"+rt+Ot(F.aut)+", nejspíš "+ii(Ve.od,Ve.do):Ot(F.aut),autKratce:Ve?ii(Ve.od,Ve.do):Ot(F.aut),cislo:Ve?ii(Ve.od,Ve.do):Ot(F.aut),siroke:Ve?ii(Ve.odSiroke,Ve.doSiroke):null,zdroj:Ms[F.zdroj],zdrojKratce:bo[F.zdroj],podleUseku:Ze?"podle nejrušnějšího úseku":null,smer:F.jedn&&F.zdroj===3?"v jednom směru":null,popis:T?"dálnice · spravuje ŘSD · "+ui(ne):[_s[F.druh],O(F.pruhyMapa),ui(ne)].concat(w?["jednosměrná"]:[]).join(" · ")},trida:0,nazevIntenzity:"",jistota:null,_v:-1,_c:{},_senzory:null}}let ae=new Map;o.forEach(u=>{if(!u.jmeno)return;let M=Dp(u.jmeno),k=ae.get(M);k||ae.set(M,k={idx:[],jmena:new Map}),k.idx.push(u.i),k.jmena.set(u.jmeno,(k.jmena.get(u.jmeno)||0)+u.delka)});let q=[...ae.entries()].map(([u,M])=>{let k=[...M.jmena.entries()].sort((g,z)=>vu.test(g[0])-vu.test(z[0])||z[1]-g[1])[0][0],w=Q(Up(k),M.idx,!1);return w.klic=u,w.klice=[...new Set([u,...[...M.jmena.keys()].map(on)])],w.nazvy=[...M.jmena.keys()],w});q.sort((u,M)=>u.jmeno.localeCompare(M.jmeno,"cs")||u.useky[0]-M.useky[0]);let K=new Map,j=new Int32Array(a).fill(-1);q.forEach((u,M)=>{u.i=M,u.klic||(u.klic="ulice"+M),u.useky.forEach(k=>{j[k]=M,o[k].ulice=M})}),q.forEach(u=>u.klice.forEach(M=>{M&&!K.has(M)&&K.set(M,u)})),q.forEach(u=>K.set(u.klic,u));let ze=new Map;function se(u){let M=o[u];if(!M)return null;if(!ze.has(u)){let k=M.ulice>=0?q[M.ulice]:null;ze.set(u,Q(k?k.jmeno:"ulice bez jména",[u],!M.jmeno,k?k.jednosmerna:!1))}return me(ze.get(u))}function Te(u){return u==null?null:typeof u=="number"?q[u]||null:typeof u=="string"?K.get(u)||null:u&&u.useky&&u.hlavni!==void 0?u:null}let Ce=u=>{let M=Te(u);if(!M)throw new Error("model: neznámá ulice "+u);return me(M)},et=u=>typeof u=="number"?o[u]:u,re=()=>q.filter(u=>!u.dalnice);function me(u){if(u._v===s)return u;u._v=s,u._c={};let M=o[u.hlavni];if(u.trida=M.trida,u.nazevIntenzity=u.dalnice?"":Kr[u.trida],u.pasmoKoef){let k=u.pasmoKoef,w=Math.max(...M.hod),g=n.stupen(w*k[1],M.pruhy,M.vice),z=n.stupen(w*k[2],M.pruhy,M.vice);u.jistota=g===u.trida&&z===u.trida?"spolehlivy":"nejisty"}else u.jistota=null;return u}function Ee(){for(let u of o){let M=n.trida(u.hod,u.pruhy,u.vice);u.trida=u.intenzita=M,u.plan=n.rozpisPlan(u.hod,u.pruhy,M,u.vice),u.prov=n.rozpisProvoz(u.hod,u.pruhy,M,u.vice),u.provVikend=n.rozpisProvoz(u.vikend,u.pruhy,M,u.vice)}l.clear(),q.forEach(me)}Ee();function Ae(u){let M=_o({...t,...u||{}});return M.kapacita===t.kapacita&&M.rezerva===t.rezerva&&M.norma===t.norma?!1:(t=M,n=Mo(M),s++,Ee(),!0)}function Oe(u){if(!u||!S[u.sport]||!isFinite(u.zacatek))return null;let M=+u.zacatek-2,k=+u.zacatek+3,w=new Array(24).fill(!1);for(let C=0;C<24;C++)(C<k&&C+1>M||C+24<k&&C+25>M)&&(w[C]=!0);let g=!1;for(let C=ea;C<Ao;C++)w[C%24]&&(g=!0);let z=Math.floor(M),T=Math.ceil(k);return{sport:u.sport,zacatek:+u.zacatek,od:M,do:k,hodiny:w,sviti:g,text:Xi(Math.max(z,ni),T%24)}}let $e=(u,M)=>!u.dalnice&&u.stadion[M]<=To,Ie=(u,M)=>u.map((k,w)=>M.hodiny[w]?100:k),Je=(u,M)=>{let k=et(u);return di(M)?k.vikend:k.hod};function Be(u,M,k){let w=et(u),g=di(M),z=Oe(k);if(w.dalnice)return{plan:ta,provoz:ta,trida:w.trida,hod:g?w.vikend:w.hod,zapas:!1,dalnice:!0};let T=g?w.provVikend:w.prov,C=!1;return z&&z.sviti&&$e(w,z.sport)&&(T=Ie(T,z),C=!0),{plan:w.plan,provoz:T,trida:w.trida,hod:g?w.vikend:w.hod,zapas:C,dalnice:!1}}function Ge(u,M,k){let w=Ce(u),g=o[w.hlavni],z=di(M),T=Oe(k),C={trida:g.trida,hod:z?g.vikend:g.hod,hodPracovni:g.hod,usek:g.i};if(w.dalnice)return{...C,plan:ta,provoz:ta,vikendDopocitan:!1,vikendText:null,zapas:!1,zapasText:null,dalnice:!0};let F=z?g.provVikend:g.prov,ne=!1;return T&&T.sviti&&w.useky.some(_e=>$e(o[_e],T.sport))&&(F=Ie(F,T),ne=!0),{...C,plan:g.plan,provoz:F,vikendDopocitan:z&&g.vikendDopocitan,vikendText:z&&g.vikendDopocitan?m:null,zapas:ne,zapasText:ne?"večer zápasu svítí naplno "+T.text:null,dalnice:!1}}function X(u,M){let k=Ce(u),w=k.pasmoKoef;if(!w)return null;let g=Je(k.hlavni,M);return{od:g.map(z=>z*w[1]),do:g.map(z=>z*w[2]),odSiroke:g.map(z=>z*w[0]),doSiroke:g.map(z=>z*w[3])}}function Ke(u){let M=o[Ce(u).hlavni];return n.hranice(M.pruhy,M.vice)}function Re(u,M){let k=Ce(u),w=k.pasmoKoef;if(!w)return null;let g=o[k.hlavni],z=Je(g,M),T=di(M)?g.provVikend:g.prov,C=_e=>n.rozpisProvoz(z.map(we=>we*_e),g.pruhy,n.trida(g.hod.map(we=>we*_e),g.pruhy,g.vice),g.vice),F=C(w[1]),ne=C(w[2]);return T.map((_e,we)=>_e!==F[we]||_e!==ne[we])}function he(u){for(let M=ea;M<Ao;M++)if(u[M%24]<100)return M===ea?ni:M%24;return null}let de=u=>u===ni?"hned od rozsvícení":"od"+rt+St(u);function fe(u,M){let k=Oe(M);return d("tex|"+(di(u)?"v":"p")+"|"+(k?k.sport+k.od:""),()=>{let w=new Uint8Array(24*a*4);for(let g=0;g<a;g++){let z=Be(g,u,M);for(let T=0;T<24;T++){let C=(g*24+T)*4;w[C]=Math.round(z.plan[T]*2.55),w[C+1]=Math.round(z.provoz[T]*2.55),w[C+2]=0,w[C+3]=255}}return w})}function ve(u,M=ni,k=Wi){let w=Math.floor(M),g=u[w%24],z=[{cas:M,vykon:g,text:St(M)+rt+"rozsvítit"+rt+g+rt+"%"}];for(let T=w+1;T<k+24;T++){let C=T%24;u[C]!==g&&(g=u[C],z.push({cas:C,vykon:g,text:St(C)+rt+"→"+rt+g+rt+"%"}))}return z.push({cas:k,vykon:0,text:St(k)+rt+"zhasnout"}),z}let E=(u,M,k)=>ve(u,M,k).map(w=>w.text).join(" · ");function y(u,M,k){let w=Ge(u,M,k);if(w.dalnice)return xr;if(w.trida===0)return"Tady se nic nemění: i ve špičce tu jezdí málo aut, lampy svítí celou noc naplno.";if(w.zapas)return"Večer zápasu tu lampy svítí naplno "+Oe(k).text+", dokud lidé neodjedou.";let g=he(w.plan),z=he(w.provoz);if(z===null)return"Provoz tu ani v noci neklesne o stupeň, proto podle provozu svítí celou noc naplno. Plán města ubírá "+de(g)+".";if(g===null)return"Letošní provoz dovoluje ubrat "+de(z)+".";let T=mu(Math.floor(z)),C=mu(Math.floor(g));if(T<C)return"Letošní provoz dovoluje ubrat "+de(z)+", plán města ubírá "+de(g)+".";if(T>C)return"Plán města ubírá "+de(g)+", letošní provoz dovoluje ubrat "+de(z)+".";let F=P(w.plan),ne=P(w.provoz);return Math.abs(F-ne)<1e-9?"Letošní provoz vychází stejně jako plán města: ubírá "+de(z)+".":"Plán města i letošní provoz ubírají "+de(z)+"; podle provozu se v noci ubere "+(ne>F?"víc":"méně")+"."}function D(u,M,k,w){let g=Ce(u),z=fu(M),T=Math.floor(z);if(g.dalnice)return{hodina:T,vykon:0,text:xr,kapacita:null};let C=Ge(g,k,w),F=o[g.hlavni],ne=C.provoz[T],_e=n.norma&&F.vice,we=_e?65:45,Ve=_e?35:15,Ze=n.hranice(F.pruhy,F.vice),Qe=n.kapacitaUlice(F.pruhy),mt=Math.max(2,F.pruhy||2),at="Kapacita "+qe(Qe)+rt+"aut za hodinu = "+qe(n.KAP)+" na pruh × "+mt+rt+Zi(mt,"pruh","pruhy","pruhů")+". "+(n.KAP===ci.kapacita?qe(n.KAP)+" je náš předpoklad":qe(n.KAP)+" je vaše nastavení (náš předpoklad je "+qe(ci.kapacita)+")")+", "+(F.pruhyMapa>=2?"pruhy jsou z OpenStreetMap":F.pruhyMapa===1?"OpenStreetMap uvádí 1 pruh, počítáme nejméně 2":"OpenStreetMap počet pruhů neuvádí, počítáme 2")+". "+(n.rezerva?"Rezerva "+n.rezerva+rt+"% (× "+yu(n.REZERVA)+") je "+(n.rezerva===ci.rezerva?"taky náš předpoklad":"vaše nastavení")+".":"Rezervu máte vypnutou.")+(_e?" Vícepruhová silnice: hranice 65 a 35 % kapacity (přepínač normy).":""),je=St(T)+" · ";if(!$r(z))return{hodina:T,vykon:0,text:St(z)+" · lampy nesvítí, svítí se "+Xi(ni,Wi)+".",kapacita:at};let dt=Oe(w);if(C.zapas&&dt.hodiny[T])return{hodina:T,vykon:ne,kapacita:at,text:je+"večer zápasu: do "+To+rt+"m od stadionu se svítí naplno od 2 hodin před začátkem do 3 hodin po něm ("+dt.text+") → "+ne+rt+"%."};let ot=g.odhad,At=C.hod[T],Lt=At*n.REZERVA,ct=ot?"asi ":"",Tt=di(k)?"ve špičce pracovního dne":"ve špičce";if(C.trida===0){let mo=Math.max(...F.hod),fp=Math.round(mo)<Math.round(Ze.nizka)?qe(Math.round(mo)):qe(mo,1);return{hodina:T,vykon:ne,kapacita:at,text:je+"ulice má "+Tt+" nejvýš "+ct+fp+rt+"aut za hodinu, to je pod "+qe(Math.round(Ze.nizka))+" ("+Ve+rt+"% kapacity) → nízká intenzita → netlumí se → "+ne+rt+"%."}}let st=n.stupen(Lt,F.pruhy,F.vice),Rt=C.trida-st,Dt=Math.round(At),qt=Math.round(Dt*n.REZERVA),Mn=Math.round(Ze.nizka),jn=Math.round(Ze.vysoka),Yr=st===0?qt<Mn:st===1?qt>Mn&&qt<=jn:qt>jn,[cp,up]=Yr?[qe(Dt),qe(qt)]:[qe(At,1),qe(Lt,1)],dp=ct+cp+rt+"aut"+(n.rezerva?" × "+yu(n.REZERVA)+" = "+ct+up:""),hp=st===0?"pod "+qe(Math.round(Ze.nizka))+" ("+Ve+rt+"% kapacity) → nízká intenzita":st===1?"mezi "+qe(Math.round(Ze.nizka))+" a "+qe(Math.round(Ze.vysoka))+" ("+Ve+"–"+we+rt+"% kapacity) → střední intenzita":"nad "+qe(Math.round(Ze.vysoka))+" ("+we+rt+"% kapacity) → vysoká intenzita",pp=Rt>=2?"o dva stupně níž":Rt===1?"o stupeň níž":"naplno";return{hodina:T,vykon:ne,kapacita:at,text:je+dp+", to je "+hp+". Ulice má "+Tt+" "+["nízkou","střední","vysokou"][C.trida]+" → "+pp+" → "+ne+rt+"%."}}function ee(u){let M=Ce(u);if(M.dalnice)return null;if(!M._c.rok){let k=o[M.hlavni],w=N(k.plan,k.prov,k.provVikend);M._c.rok={hodin:R,plan:w.plan,provoz:w.provoz,text:oe(w,0),textPresne:oe(w,1)}}return M._c.rok}let oe=(u,M)=>u.plan<1e-9&&u.provoz<1e-9?"svítí celou noc naplno, bez úspory":"plán města "+Qt(u.plan,M)+", podle provozu "+Qt(u.provoz,M)+" proti svícení naplno";function le(u,M,k){let w=Ge(u,M,k);if(w.dalnice)return null;let g={plan:P(w.plan),provoz:P(w.provoz)};return{hodin:B,plan:g.plan,provoz:g.provoz,text:oe(g,0)}}let H=u=>Ce(u).jistota,$=u=>{let M=H(u);return M==="spolehlivy"?"rozpis vychází stejně v celém pásmu odhadu":M==="nejisty"?"rozpis tu závisí na přesném čísle: pomohlo by dočasné měření":null},te=(u,M,k)=>Math.min(...u.useky.map(w=>qi(o[w].body,M,k))),pe=u=>u<25?"přímo u ulice":ui(u),J=u=>Ot(u.aut_den)+rt+"aut za den"+(u.typ==="křižovatka"?", celá křižovatka":"");function be(u,M=3){let k=Ce(u);return k._senzory||(k._senzory=(i.senzory||[]).map(w=>({s:w,d:te(k,w.x,w.y)})).sort((w,g)=>w.d-g.d).slice(0,10).map(({s:w,d:g})=>({id:w.id,nazev:Zn(w.nazev),typ:w.typ,x:w.x,y:w.y,vzdalenost:g,aut:w.aut_den,text:{nazev:Zn(w.nazev),vzdalenost:pe(g),aut:J(w)}}))),k._senzory.slice(0,M)}function ye(u){if(u._merici===void 0){let M=u.klice.length?u.klice:[on(u.jmeno)];u._merici=(i.senzory||[]).filter(k=>k.typ==="senzor"&&te(u,k.x,k.y)<=Rp&&Zn(k.nazev).split(/\s+/).map(on).some(w=>w.length>=4&&M.some(g=>g.includes(w)))).sort((k,w)=>k.aut_den-w.aut_den)}return u._merici}function Se(u,M){let k=o[u];return k.dalnice?"úsek dálnice · spravuje ŘSD":[(M?ye(M).find(z=>qi(k.body,z.x,z.y)<=pu):null)?"úsek u senzoru":["úsek bez měření","měřený úsek","úsek s měřením a odhadem","úsek se sčítáním ŘSD"][k.zdroj],_s[k.druh],O(k.pruhyMapa),M?"celá ulice "+ui(M.delka):"úsek "+ui(k.delka)].join(" · ")}function Ue(u,M){let k=ye(u);if(k.length<2)return null;let w=k[k.length-1],g=o[u.hlavni],z=M?k.find(F=>qi(M.body,F.x,F.y)<=pu):null,T="Ulici měří "+Np(k.length)+" "+Zi(k.length,"senzor","senzory","senzorů")+": ",C=On(g.aut)===On(w.aut_den);if(z){let F=k.filter(ne=>ne!==z).map(ne=>"o"+rt+ui(Math.hypot(ne.x-z.x,ne.y-z.y))+" dál "+Ot(ne.aut_den));return T+gu(["tady "+Ot(z.aut_den)].concat(F))+rt+"aut za den. "+(z===w&&C?"Rozpis celé ulice je podle tohoto, rušnějšího úseku.":"Tady ukazujeme tento úsek, rozpis celé ulice je podle "+(C?k.length===2?"rušnějšího.":"nejrušnějšího.":"nejrušnějšího úseku."))}return T+gu(k.map(F=>Ot(F.aut_den)))+rt+"aut za den. Rozpis celé ulice je podle "+(C?k.length===2?"rušnějšího.":"nejrušnějšího.":"nejrušnějšího úseku ("+u.texty.cislo+rt+"aut, "+u.texty.zdrojKratce+").")}function We(u,M){if(!(M.zdroj===0||M.zdroj===2))return null;let k=u.useky.map(z=>o[z]).filter(z=>!z.dalnice&&(z.zdroj===1||z.zdroj===3));if(!k.length)return null;let w=o[u.hlavni],g=w.zdroj===1||w.zdroj===3?w:k.slice().sort(G)[0];return"Na tomhle úseku senzor ani sčítání není, číslo je odhad modelu. Jinde na ulici "+(g.zdroj===3?"je sčítání ŘSD 2025":"měří senzor")+": až "+Ot(g.aut)+rt+"aut za den"+(g.jedn&&g.zdroj===3?" v jednom směru":"")+(g===w?"; podle toho má rozpis celá ulice.":".")}function Le(u){if(!u)return null;let M=u.usek===null||u.usek===void 0||u.usek===""?-1:+u.usek,k=Number.isInteger(M)&&M>=0&&M<a;if(u.ulice){let C=Te(String(u.ulice));if(!C)return null;me(C);let F=k&&j[M]===C.i?o[M]:null,ne=null;if(!C.dalnice&&F&&!F.dalnice&&F.aut!==C.aut){let _e=se(M);ne="Vybraný úsek má "+_e.texty.aut+rt+"aut za den ("+_e.texty.zdrojKratce+"); rozpis celé ulice je podle nejrušnějšího úseku."}else C.dalnice||(ne=Ue(C,null));return{ulice:C,jeUsek:!1,celaUlice:C,useky:C.useky,nadpis:C.jmeno,popis:C.texty.popis,poznamka:ne,dalnice:C.dalnice?xr:null}}if(!k)return null;let w=se(M),g=o[M],z=g.ulice>=0?me(q[g.ulice]):null,T=null;return!g.dalnice&&z&&(T=We(z,g)||Ue(z,g)||(g.aut!==z.aut?"Celá ulice má rozpis podle nejrušnějšího úseku: "+z.texty.aut+rt+"aut za den ("+z.texty.zdrojKratce+").":null)),{ulice:w,jeUsek:!0,celaUlice:z,useky:z?z.useky:[M],nadpis:w.jmeno,popis:Se(M,z),poznamka:T,dalnice:g.dalnice?xr:null}}function Fe(u,M){let k=Oe(M);return d("rozdil|"+(di(u)?"v":"p")+"|"+(k?k.sport+k.od:""),()=>{let w=new Array(24).fill(0),g=new Array(24).fill(0);for(let z=0;z<a;z++){if(o[z].dalnice)continue;let T=Be(z,u,M),C=o[z].delka/1e3;for(let F=0;F<24;F++)T.provoz[F]<T.plan[F]?w[F]+=C:T.provoz[F]>T.plan[F]&&(g[F]+=C)}return{ubira:w,pridava:g}})}function Y(u,M,k){let w=fu(u),g=Math.floor(w);if(!$r(w))return{sviti:!1,km:0,kmUbira:0,kmPridava:0,text:"lampy teď nesvítí",textObe:"lampy teď nesvítí",textUbira:null,textPridava:null};let z=Fe(M,k),T=z.ubira[g],C=z.pridava[g],F=T+C,ne=Ze=>Ze<.05,_e=ne(T)?null:"letošní provoz dovoluje ubrat víc na "+Xt(T),we=ne(C)?null:"svítit víc než plán je potřeba na "+Xt(C),Ve=ne(F)?"teď se od plánu neliší":_e&&we?_e+" · "+we:_e?_e+" · nikde není potřeba svítit víc než plán":we+" · ubrat víc teď provoz nedovoluje nikde";return{sviti:!0,km:F,kmUbira:T,kmPridava:C,text:ne(F)?"teď se od plánu neliší":"teď se liší "+Xt(F)+" ulic",textObe:Ve,textUbira:_e,textPridava:we}}let Pe=(u,M)=>{for(let k=ea;k<Ao;k++)if(u[k%24]!==M[k%24])return!0;return!1};function W(u,M){let k=Oe(M);return d("mesto|"+(di(u)?"v":"p")+"|"+(k?k.sport+k.od:""),()=>{let w=0,g=0,z=0,T=0,C=0,F=0,ne=0,_e=0,we=0,Ve=new Array(24).fill(0),Ze=new Array(24).fill(0),Qe=new Array(24).fill(0),mt=[0,0,0],at=[0,0,0,0];for(let ct=0;ct<a;ct++){let Tt=o[ct],st=Tt.delka/1e3;if(w+=st,Tt.dalnice)continue;let Rt=Be(ct,u,M);g+=st,mt[Tt.trida]+=st,at[Tt.zdroj]+=st,he(Rt.provoz)!==null&&(z+=st),Pe(Rt.provoz,Rt.plan)&&(T+=st);for(let Dt=0;Dt<24;Dt++)Ve[Dt]+=st*Rt.plan[Dt],Ze[Dt]+=st*Rt.provoz[Dt],Qe[Dt]+=st*Rt.hod[Dt];if(Tt.trida>=1){let Dt=N(Tt.plan,Tt.prov,Tt.provVikend);C+=st,F+=st*Dt.plan,ne+=st*Dt.provoz,_e+=st*P(Rt.plan),we+=st*P(Rt.provoz)}}let je={plan:C?F/C:0,provoz:C?ne/C:0},dt={plan:C?_e/C:0,provoz:C?we/C:0},ot=ct=>"Na ulicích, kde se tlumí: plán města "+Qt(ct.plan)+", podle provozu "+Qt(ct.provoz)+".",At=e.fakta&&e.fakta.uspora,Lt=At?At.rocne_mil_kc_overeno:null;return{km:w,kmText:Xt(w),kmSRozpisem:g,kmSRozpisemText:Xt(g),kmTlumi:z,kmTlumiText:Xt(z),kmLisi:T,kmLisiText:Xt(T),noc:{plan:Ve.map(ct=>ct/g),provoz:Ze.map(ct=>ct/g),provoz_aut:Qe},energie:{...je,km:C,text:ot(je),pozn:"váženo délkou ulic, počty lamp po ulicích neznáme"},energieNoc:{...dt,km:C,text:ot(dt)},intenzitaKm:mt,zdrojKm:at,penize:Lt==null?null:{milKc:Lt,text:(Number.isInteger(Lt)?qe(Lt)+rt+Zi(Lt,"milion","miliony","milionů"):qe(Lt,1)+rt+"milionu")+" korun ročně",pod:"odhad úspory na elektřině za osvětlení, ověřeno konzultací na hackathonu 21."+rt+"11."+rt+"2026"},olomouc:h?{svitidel:h.svitidel,rozvadecu:h.rozvadecu,rozvadecuSRegulaci:h.rozvadecu_s_regulaci,rokRegulace:h.rok,hodinSviceni:h.hodin_sviceni_rocne,modernizaceMilKc:h.modernizace_mil_kc,modernizaceRoky:h.modernizace_roky,zdroj:h.zdroj,texty:{svitidel:qe(h.svitidel)+rt+"svítidel",rozvadecu:qe(h.rozvadecu)+rt+"rozvaděčů (v roce "+h.rok+" jich "+h.rozvadecu_s_regulaci+" umělo regulovat)",hodin:qe(h.hodin_sviceni_rocne)+rt+"hodin svícení ročně",modernizace:"modernizace za "+qe(h.modernizace_mil_kc,1)+rt+"milionu korun v letech "+h.modernizace_roky,zdroj:"Zdroj: "+h.zdroj}}:null}})}function ie(){return d("pocty",()=>{let u=q.filter(g=>g.dalnice),M=q.length-u.length,k=Es(o.map(g=>g.delka))/1e3,w=Es(o.filter(g=>g.dalnice).map(g=>g.delka))/1e3;return{jmen:i.jmena.length,ulic:M,vsechUlic:q.length,dalnic:u.length,useku:a,usekuDalnic:o.filter(g=>g.dalnice).length,km:k,kmDalnic:w,kmSRozpisem:k-w,senzoru:(i.senzory||[]).length,planovanych:(i.planovane||[]).length,texty:{ulic:qe(M)+rt+Zi(M,"ulice","ulice","ulic")+" s rozpisem",km:"v mapě "+Xt(k)+" silnic, z toho "+Xt(w)+" dálnic bez rozpisu",dalnice:"Dálnice ("+u.map(g=>g.jmeno).join(", ")+") spravuje ŘSD, ne město; rozpis pro ně nedáváme."}}},c)}function ue(){return d("texty",()=>{let u=0,M=0;o.forEach(w=>{w.dalnice||w.druh!==0||(u+=w.delka/1e3,he(w.prov)!==null&&(M+=w.delka/1e3))});let k=e.nehody&&Array.isArray(e.nehody.krizovatky)?e.nehody.krizovatky.length:null;return{plan:h?"Plán města: časy regulace jsou z Plánu rozvoje veřejného osvětlení města Olomouce (11/"+h.rok+"). Kterou regulaci má která ulice, v otevřených datech není, proto ji zařazujeme podle letošního provozu. V roce "+h.rok+" umělo tlumit "+h.rozvadecu_s_regulaci+" z "+h.rozvadecu+" rozvaděčů.":null,nebere:["Chodci a cyklisté: pravidlo počítá jen auta. Z "+Xt(u)+" místních ulic se podle provozu ubírá jen na "+Xt(M)+", ostatní svítí celou noc naplno.","Přechody pro chodce"+(h&&h.prechodu?" (podle plánu města "+qe(h.prechodu)+")":"")+": pravidlo je nerozlišuje, rozpis platí pro ulici. Přisvětlení přechodů rozpis nemění.","Rychlost: pravidlo bere jen to, kolik aut za hodinu projede, ne jak rychle.","Nehody: do pravidla nevstupují."+(k?" Nehody na jedno auto známe pro "+k+" křižovatek se semafory (Policie ČR 2023–2025).":"")],pasport:"Rozpis je po ulicích. Kolik lamp stojí na které ulici, nevíme: je to v pasportu osvětlení města, který není veřejný. Lampy z pasportu si město k úsekům přiřadí v GIS. Které lampy umí tlumit, vědí Technické služby.",dalnice:xr,mistniKm:u,mistniTlumiKm:M}})}function xe(u,M){let k=Oe(M);return d("radky|"+(di(u)?"v":"p")+"|"+(k?k.sport+k.od:""),()=>re().map(w=>{me(w);let g=Ge(w,u,M),z=ee(w),T=w.trida===0?null:he(g.provoz);return{ulice:w,i:w.i,klic:w.klic,jmeno:w.jmeno,druh:w.druh,nazevDruhu:w.nazevDruhu,aut:w.aut,autText:w.texty.autKratce,zdroj:w.zdroj,zdrojText:w.texty.zdrojKratce,odhad:w.odhad,trida:w.trida,nazevIntenzity:w.nazevIntenzity,plan:g.plan,provoz:g.provoz,tlumiOd:T,tlumiOdText:T===null?"netlumí se":St(T),tlumi:T!==null,lisiSe:Pe(g.provoz,g.plan),energie:z.provoz,energiePlan:z.plan,energieText:Qt(z.provoz),energiePlanText:Qt(z.plan),rozdil:z.provoz-z.plan,jistota:w.jistota,jistotaText:w.jistota?Jr[w.jistota]:""}}))}function De(u){let M=[];return u.forEach(k=>{let w=Ce(k);w.dalnice||Pp.forEach(([g,z])=>{let T=Ge(w,g,null);M.push({ulice:w.jmeno,den:z,druh:w.nazevDruhu,pruhy:w.pruhy,aut_za_den:On(w.aut),aut_pasmo_od:w.pasmo?On(w.pasmo.od):null,aut_pasmo_do:w.pasmo?On(w.pasmo.do):null,zdroj:Ms[w.zdroj]+(w.texty.smer?", "+w.texty.smer:""),intenzita:Kr[w.trida],jistota:w.jistota?Jr[w.jistota]:null,vykon:T.provoz.slice()})})}),M}let Xe=()=>wo(De(q)),Z=u=>wo(De([u])),ge=()=>du(De(q),{...t,vychozi:n.vychozi}),Me=(u,M)=>u==="planovane"?"svetlo-na-miru-odhad-planovane-senzory.csv":"svetlo-na-miru-"+(M?Ce(M).klic||"usek":"rozpis")+"."+(u||"csv");function Ne(u){if(u._planovany===void 0){let M=null;(i.planovane||[]).forEach(k=>{let w=te(u,k.x,k.y);w<=Cp&&(!M||w<M.vzdalenost)&&(M={nazev:Zn(k.nazev),vzdalenost:w,odhad:k.odhad})}),u._planovany=M}return u._planovany}function ht(){return d("pomuze",()=>re().filter(u=>me(u).jistota==="nejisty").sort((u,M)=>M.delka-u.delka).map(u=>({ulice:u,delka:u.delka,delkaText:ui(u.delka),planovany:Ne(u)})))}function _t(u,M,k){let w=[u,String(u).replace(/^tř\.\s*/i,"třída "),String(u).replace(/^třída\s+/i,"tř. ")].map(on).filter(Boolean);for(let T of w)if(K.has(T))return K.get(T).klic;for(let T of w){let C=null;if(K.forEach((F,ne)=>{ne.length>=5&&T.startsWith(ne)&&(!C||ne.length>C[0].length)&&(C=[ne,F])}),C)return C[1].klic}let g=String(u).split(/\s+/).map(on).filter(T=>T.length>=4);if(M==null||!g.length)return null;let z=It(M,k,40);return z&&g.some(T=>q[z.ulice].klice.some(C=>C.includes(T)))?q[z.ulice].klic:null}let tt=u=>u.zmereno>=Ss==u.odhad>=Ss;function Mt(){return d("naslepo",()=>{let u=(e.test||[]).filter(M=>M.druh!=="křižovatka").sort((M,k)=>k.zmereno-M.zmereno).map(M=>{let k=(i.senzory||[]).find(g=>xu(g.nazev,M.nazev)),w=Zn(M.nazev);return{nazev:w,druh:M.druh,zmereno:M.zmereno,odhad:M.odhad,trefa:tt(M),klic:_t(w,k?k.x:null,k?k.y:null),x:k?k.x:null,y:k?k.y:null,text:{zmereno:"změřeno "+Ot(M.zmereno),odhad:"odhad "+Ot(M.odhad)}}});return{tref:u.filter(M=>M.trefa).length,celkem:u.length,hranice:Ss,mista:u}},c)}function Zt(){let u=e.fakta&&e.fakta.model;if(!u)return[];let M=w=>{let g=Object.values(w);return Math.min(...g)+"–"+Math.max(...g)+rt+"%"},k=w=>w+rt+"%";return[{kde:"se senzorem, celý den",chyba:M(u.chyba_se_senzorem_den),pozn:null},{kde:"se senzorem, jedna hodina",chyba:M(u.chyba_se_senzorem_hodina),pozn:null},{kde:"bez senzoru, hlavní silnice",chyba:k(u.chyba_bez_senzoru.hlavni),pozn:u.kontrola_rsd?"proti nezávislému sčítání ŘSD 2025 na "+u.kontrola_rsd.useku+" úsecích: "+k(u.kontrola_rsd.chyba):null},{kde:"bez senzoru, sběrné ulice",chyba:k(u.chyba_bez_senzoru.sberne),pozn:null},{kde:"bez senzoru, místní ulice",chyba:k(u.chyba_bez_senzoru.mistni),pozn:u.mistni?"s "+u.mistni.nejistych+" nejistými senzory "+k(u.mistni.chyba_vsechny):null},{kde:"bez senzoru, křižovatky",chyba:k(u.chyba_bez_senzoru.krizovatky),pozn:null}]}function It(u,M,k){let w=null,g=k;return o.forEach(z=>{if(z.ulice<0)return;let T=qi(z.body,u,M);T<g&&(g=T,w=z)}),w}let Ct={"místní ulice":0,"sběrná ulice":1,"hlavní silnice":2};function Kt(u){let M=(e.test||[]).find(z=>xu(z.nazev,u.nazev));if(!M)return{veta:null,trefa:null};let k=b(Ct[M.druh]);if(M.druh==="křižovatka"||!k)return{veta:"Kdyby tu detektory nebyly, model by odhadl asi "+Ot(M.odhad)+rt+"aut za den (změřeno "+Ot(M.zmereno)+").",trefa:null};let w=tt(M),g=qe(Ss);return{veta:"Kdyby tu senzor nebyl, model by odhadl asi "+Ot(M.odhad)+", nejspíš "+ii(M.odhad*k[1],M.odhad*k[2])+rt+"aut za den. "+(w?"Zařazení pod nebo nad "+g+rt+"aut za den by vyšlo stejně.":"Zařazení by vyšlo jinak: model by ulici měl za "+(M.odhad>=Ss?"rušnou":"klidnou")+", změřeno je "+(M.zmereno>=Ss?"nad":"pod")+" "+g+rt+"aut za den."),trefa:w}}function it(u){let M=(i.senzory||[]).find(z=>z.id===u);if(!M)return null;let k=M.profil_id!==null&&M.profil_id!==void 0?(e.ulice||[]).find(z=>z.profil_id===M.profil_id):null,w=It(M.x,M.y,40),g=Kt(M);return{id:M.id,nazev:Zn(M.nazev),typ:M.typ,novy:!!M.novy,x:M.x,y:M.y,aut:M.aut_den,autText:J(M),hod:k?k.aut_za_hodinu:null,vikend:k?k.aut_za_hodinu_vikend:null,klic:w?q[w.ulice].klic:null,naslepo:g.veta,naslepoTrefa:g.trefa}}function bt(){return d("planovane",()=>(i.planovane||[]).map((u,M)=>{let k=null,w=1/0;o.forEach(F=>{if(F.dalnice)return;let ne=qi(F.body,u.x,u.y);ne<w&&(w=ne,k=F)});let g=k?b(k.druh):null,z=g?u.odhad*g[1]:null,T=g?u.odhad*g[2]:null,C=g?", nejspíš "+ii(z,T):"";return{i:M,nazev:Zn(u.nazev),x:u.x,y:u.y,odhad:u.odhad,druh:k?k.druh:null,od:z,do:T,text:"náš odhad asi"+rt+Ot(u.odhad)+C+rt+"aut za den",veta:"Náš odhad zveřejněný "+Ip+": asi "+Ot(u.odhad)+C+rt+"aut za den. Až tu senzor začne měřit, porovnejte."}}),c)}function xt(){let u=bt().map(k=>[k.nazev,k.x,k.y,k.druh===null?"":_s[k.druh],On(k.odhad),k.od===null?"":On(k.od),k.do===null?"":On(k.do),Lp]),M=k=>{let w=String(k);return/[;"\r\n]/.test(w)?'"'+w.replace(/"/g,'""')+'"':w};return"\uFEFF"+[["misto","x_m","y_m","druh_ulice","odhad_aut_za_den","pasmo_od","pasmo_do","zverejneno"].join(";")].concat(u.map(k=>k.map(M).join(";"))).join(`\r
`)+`\r
`}function ft(u,M=18){let k=Oe({sport:u,zacatek:M});if(!k)return null;let w=S[u],g=e.stadion&&e.stadion[u],z=o.filter(F=>$e(F,u)).map(F=>F.i),T=null;if(g){let F=g.hodina_vuci_zacatku.indexOf(-1);F>=0&&(T={v_den_zapasu:g.vjezd_v_den_zapasu[F],bezne:g.vjezd_bezne[F],nasobek:Math.round(g.vjezd_v_den_zapasu[F]/g.vjezd_bezne[F])})}let C=u==="hokej"?"hokejem":"fotbalem";return{sport:u,misto:Qr[u],x:w.x,y:w.y,polomer:To,od:k.od,do:k.do,oknoText:Xi(k.od,k.do),useky:z,km:Es(z.map(F=>o[F].delka))/1e3,graf:g||null,predZacatkem:T,zapasu:g?g.zapasu:null,zmereno:T?"Změřeno: hodinu před "+C+" "+T.v_den_zapasu+rt+"aut na vjezdu parkoviště místo "+T.bezne+", tedy "+T.nasobek+"×"+rt+"víc (průměr "+g.zapasu+rt+"zápasů, podzim 2026).":null,navrh:"Návrh: večer zápasu netlumíme, dokud lidé neodjedou."}}function _n(u,M=8){let k=on(u);return k?q.filter(w=>w.klice.some(g=>g.includes(k))).sort((w,g)=>g.klice.some(z=>z.startsWith(k))-w.klice.some(z=>z.startsWith(k))||g.aut-w.aut).slice(0,M):[]}function ti(u,M=8){let k=String(u||"").trim();if(!on(k))return[];let w=[...new Set([k,k.replace(/^tr\.?\s+/i,"třída ").replace(/^tř\.?\s+/i,"třída "),k.replace(/(^|\s)nam\.?(\s|$)/i,"$1náměstí$2").replace(/(^|\s)nám\.?(\s|$)/i,"$1náměstí$2")].map(on).filter(Boolean))],g=(C,F)=>String(C).split(/\s+/).some(ne=>{let _e=on(ne);return _e&&_e.startsWith(F)}),z=[];q.forEach(C=>{if(!w.some(we=>C.klice.some(Ve=>Ve.includes(we))))return;let ne=w.some(we=>C.klice.some(Ve=>Ve.startsWith(we))||g(C.jmeno,we)),_e=o[C.hlavni];z.push({typ:"ulice",jmeno:C.jmeno,ulice:C,x:_e.cx,y:_e.cy,vedlejsi:C.dalnice?"dálnice · spravuje ŘSD":C.nazevDruhu+" · "+C.texty.autKratce+rt+"aut za den"+(C.odhad?" · odhad":""),_poradi:C.silnice||C.dalnice?2:0,_zacatek:ne?0:1,_aut:C.aut})}),Object.keys(U).forEach(C=>{let F=on(C);w.some(ne=>F.includes(ne))&&z.push({typ:"misto",jmeno:C,ulice:null,x:U[C][0],y:U[C][1],vedlejsi:"místo na mapě",_poradi:1,_zacatek:w.some(ne=>F.startsWith(ne)||g(C,ne))?0:1,_aut:0})}),z.sort((C,F)=>C._poradi-F._poradi||C._zacatek-F._zacatek||F._aut-C._aut||C.jmeno.localeCompare(F.jmeno,"cs"));let T=z.findIndex(C=>C.typ==="misto"&&w.includes(on(C.jmeno)));return T>0&&z.unshift(z.splice(T,1)[0]),z.slice(0,M).map(({_poradi:C,_zacatek:F,_aut:ne,..._e})=>_e)}return{get verze(){return s},get nastaveni(){return{...t}},get vychozi(){return n.vychozi},get pravidlo(){return n},get pocty(){return ie()},get texty(){return ue()},N:a,useky:o,ulice:q,ulicePodleKlice:K,uliceUseku:j,pomerVikend:_,nastav:Ae,hodiny:Je,rozpisUseku:Be,rozpisUlice:Ge,hodinyPasmo:X,hranice:Ke,nejisteHodiny:Re,tlumiOd:he,textura:fe,prepnuti:ve,prepnutiText:E,veta:y,proc:D,energieRoku:ee,energieNoci:le,jistota:H,jistotaText:$,nejblizsiSenzory:be,vyber:Le,rozdil:Y,mesto:W,radkyTabulky:xe,csv:Xe,json:ge,csvUlice:Z,jmenoSouboru:Me,kdePomuzeSenzor:ht,naslepo:Mt,presnost:Zt,senzor:it,planovane:bt,csvPlanovane:xt,zapasInfo:ft,uliceZUseku:se,najdiUlici:Te,hledej:_n,hledejVse:ti}}function ws(i,e){if(typeof i.vyber=="function")return i.vyber(e);let t=e.ulice?i.najdiUlici(e.ulice):null;if(t)return{ulice:t,jeUsek:!1,celaUlice:t,useky:t.useky,nadpis:t.jmeno,popis:t.texty.popis,poznamka:null,dalnice:null};if(!(e.usek>=0)||!i.useky[e.usek])return null;let n=i.uliceZUseku(e.usek);return{ulice:n,jeUsek:!0,celaUlice:null,useky:[e.usek],nadpis:n.jmeno,popis:n.texty.popis,poznamka:null,dalnice:null}}var gc="170";var Bp=0,bu=1,Vp=2;var kd=1,Hp=2,gi=3,Ni=0,En=1,yi=2,Di=0,Ws=1,Pa=2,Su=3,Eu=4,yc=5,is=100,Gp=101,Wp=102,jp=103,xc=104,Xp=200,Ja=201,Zp=202,Yp=203,nl=204,il=205,qp=206,$p=207,Kp=208,Jp=209,Qp=210,ef=211,tf=212,nf=213,sf=214,sl=0,rl=1,al=2,Ys=3,ol=4,ll=5,cl=6,ul=7,zd=0,rf=1,af=2,Ui=0,of=1,lf=2,cf=3,uf=4,df=5,hf=6,pf=7;var Cd=300,qs=301,$s=302,dl=303,hl=304,Qa=306,pl=1e3,as=1001,fl=1002,pn=1003,ff=1004;var na=1005;var Ln=1006,ko=1007;var os=1008;var Dn=1009,Rd=1010,Pd=1011,Pr=1012,_c=1013,ls=1014,ai=1015,ps=1016,Mc=1017,bc=1018,Ks=1020,Id=35902,Ld=1021,Dd=1022,Sn=1023,Ud=1024,Nd=1025,js=1026,Js=1027,Sc=1028,Ec=1029,Fd=1030,wc=1031;var Tc=1033,Aa=33776,ka=33777,za=33778,Ca=33779,ml=35840,vl=35841,gl=35842,yl=35843,xl=36196,_l=37492,Ml=37496,bl=37808,Sl=37809,El=37810,wl=37811,Tl=37812,Al=37813,kl=37814,zl=37815,Cl=37816,Rl=37817,Pl=37818,Il=37819,Ll=37820,Dl=37821,Ra=36492,Ul=36494,Nl=36495,Od=36283,Fl=36284,Ol=36285,Bl=36286;var Ia=2300,Vl=2301,zo=2302,wu=2400,Tu=2401,Au=2402;var mf=3200,vf=3201;var gf=0,yf=1,Li="",bn="srgb",rr="srgb-linear",eo="linear",Pt="srgb";var Ts=7680;var ku=519,xf=512,_f=513,Mf=514,Bd=515,bf=516,Sf=517,Ef=518,wf=519,zu=35044;var Cu="300 es",xi=2e3,La=2001,Fi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let s=this._listeners[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let n=this._listeners[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},dn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ru=1234567,zr=Math.PI/180,Ir=180/Math.PI;function ar(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(dn[i&255]+dn[i>>8&255]+dn[i>>16&255]+dn[i>>24&255]+"-"+dn[e&255]+dn[e>>8&255]+"-"+dn[e>>16&15|64]+dn[e>>24&255]+"-"+dn[t&63|128]+dn[t>>8&255]+"-"+dn[t>>16&255]+dn[t>>24&255]+dn[n&255]+dn[n>>8&255]+dn[n>>16&255]+dn[n>>24&255]).toLowerCase()}function vn(i,e,t){return Math.max(e,Math.min(t,i))}function Ac(i,e){return(i%e+e)%e}function Tf(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function Af(i,e,t){return i!==e?(t-i)/(e-i):0}function Cr(i,e,t){return(1-t)*i+t*e}function kf(i,e,t,n){return Cr(i,e,1-Math.exp(-t*n))}function zf(i,e=1){return e-Math.abs(Ac(i,e*2)-e)}function Cf(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Rf(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Pf(i,e){return i+Math.floor(Math.random()*(e-i+1))}function If(i,e){return i+Math.random()*(e-i)}function Lf(i){return i*(.5-Math.random())}function Df(i){i!==void 0&&(Ru=i);let e=Ru+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Uf(i){return i*zr}function Nf(i){return i*Ir}function Ff(i){return(i&i-1)===0&&i!==0}function Of(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Bf(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Vf(i,e,t,n,s){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+n)/2),d=o((e+n)/2),h=r((e-n)/2),f=o((e-n)/2),v=r((n-e)/2),x=o((n-e)/2);switch(s){case"XYX":i.set(a*d,l*h,l*f,a*c);break;case"YZY":i.set(l*f,a*d,l*h,a*c);break;case"ZXZ":i.set(l*h,l*f,a*d,a*c);break;case"XZX":i.set(a*d,l*x,l*v,a*c);break;case"YXY":i.set(l*v,a*d,l*x,a*c);break;case"ZYZ":i.set(l*x,l*v,a*d,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Vs(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function fn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Vd={DEG2RAD:zr,RAD2DEG:Ir,generateUUID:ar,clamp:vn,euclideanModulo:Ac,mapLinear:Tf,inverseLerp:Af,lerp:Cr,damp:kf,pingpong:zf,smoothstep:Cf,smootherstep:Rf,randInt:Pf,randFloat:If,randFloatSpread:Lf,seededRandom:Df,degToRad:Uf,radToDeg:Nf,isPowerOfTwo:Ff,ceilPowerOfTwo:Of,floorPowerOfTwo:Bf,setQuaternionFromProperEuler:Vf,normalize:fn,denormalize:Vs},kt=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(vn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},vt=class i{constructor(e,t,n,s,r,o,a,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c)}set(e,t,n,s,r,o,a,l,c){let d=this.elements;return d[0]=e,d[1]=s,d[2]=a,d[3]=t,d[4]=r,d[5]=l,d[6]=n,d[7]=o,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],d=n[4],h=n[7],f=n[2],v=n[5],x=n[8],_=s[0],m=s[3],p=s[6],I=s[1],R=s[4],A=s[7],B=s[2],N=s[5],P=s[8];return r[0]=o*_+a*I+l*B,r[3]=o*m+a*R+l*N,r[6]=o*p+a*A+l*P,r[1]=c*_+d*I+h*B,r[4]=c*m+d*R+h*N,r[7]=c*p+d*A+h*P,r[2]=f*_+v*I+x*B,r[5]=f*m+v*R+x*N,r[8]=f*p+v*A+x*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],d=e[8];return t*o*d-t*a*c-n*r*d+n*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],d=e[8],h=d*o-a*c,f=a*l-d*r,v=c*r-o*l,x=t*h+n*f+s*v;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/x;return e[0]=h*_,e[1]=(s*c-d*n)*_,e[2]=(a*n-s*o)*_,e[3]=f*_,e[4]=(d*t-s*l)*_,e[5]=(s*r-a*t)*_,e[6]=v*_,e[7]=(n*l-c*t)*_,e[8]=(o*t-n*r)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(Co.makeScale(e,t)),this}rotate(e){return this.premultiply(Co.makeRotation(-e)),this}translate(e,t){return this.premultiply(Co.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Co=new vt;function Hd(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Da(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Hf(){let i=Da("canvas");return i.style.display="block",i}var Pu={};function Ar(i){i in Pu||(Pu[i]=!0,console.warn(i))}function Gf(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}function Wf(i){let e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function jf(i){let e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}var wt={enabled:!0,workingColorSpace:rr,spaces:{},convert:function(i,e,t){return this.enabled===!1||e===t||!e||!t||(this.spaces[e].transfer===Pt&&(i.r=_i(i.r),i.g=_i(i.g),i.b=_i(i.b)),this.spaces[e].primaries!==this.spaces[t].primaries&&(i.applyMatrix3(this.spaces[e].toXYZ),i.applyMatrix3(this.spaces[t].fromXYZ)),this.spaces[t].transfer===Pt&&(i.r=Xs(i.r),i.g=Xs(i.g),i.b=Xs(i.b))),i},fromWorkingColorSpace:function(i,e){return this.convert(i,this.workingColorSpace,e)},toWorkingColorSpace:function(i,e){return this.convert(i,e,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Li?eo:this.spaces[i].transfer},getLuminanceCoefficients:function(i,e=this.workingColorSpace){return i.fromArray(this.spaces[e].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,e,t){return i.copy(this.spaces[e].toXYZ).multiply(this.spaces[t].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function _i(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Xs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Iu=[.64,.33,.3,.6,.15,.06],Lu=[.2126,.7152,.0722],Du=[.3127,.329],Uu=new vt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Nu=new vt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);wt.define({[rr]:{primaries:Iu,whitePoint:Du,transfer:eo,toXYZ:Uu,fromXYZ:Nu,luminanceCoefficients:Lu,workingColorSpaceConfig:{unpackColorSpace:bn},outputColorSpaceConfig:{drawingBufferColorSpace:bn}},[bn]:{primaries:Iu,whitePoint:Du,transfer:Pt,toXYZ:Uu,fromXYZ:Nu,luminanceCoefficients:Lu,outputColorSpaceConfig:{drawingBufferColorSpace:bn}}});var As,Hl=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{As===void 0&&(As=Da("canvas")),As.width=e.width,As.height=e.height;let n=As.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=As}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Da("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=_i(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(_i(t[n]/255)*255):t[n]=_i(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Xf=0,Ua=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Xf++}),this.uuid=ar(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Ro(s[o].image)):r.push(Ro(s[o]))}else r=Ro(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Ro(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Hl.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Zf=0,Un=class i extends Fi{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=as,s=as,r=Ln,o=os,a=Sn,l=Dn,c=i.DEFAULT_ANISOTROPY,d=Li){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Zf++}),this.uuid=ar(),this.name="",this.source=new Ua(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new kt(0,0),this.repeat=new kt(1,1),this.center=new kt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new vt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Cd)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case pl:e.x=e.x-Math.floor(e.x);break;case as:e.x=e.x<0?0:1;break;case fl:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case pl:e.y=e.y-Math.floor(e.y);break;case as:e.y=e.y<0?0:1;break;case fl:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Un.DEFAULT_IMAGE=null;Un.DEFAULT_MAPPING=Cd;Un.DEFAULT_ANISOTROPY=1;var Bt=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],d=l[4],h=l[8],f=l[1],v=l[5],x=l[9],_=l[2],m=l[6],p=l[10];if(Math.abs(d-f)<.01&&Math.abs(h-_)<.01&&Math.abs(x-m)<.01){if(Math.abs(d+f)<.1&&Math.abs(h+_)<.1&&Math.abs(x+m)<.1&&Math.abs(c+v+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let R=(c+1)/2,A=(v+1)/2,B=(p+1)/2,N=(d+f)/4,P=(h+_)/4,U=(x+m)/4;return R>A&&R>B?R<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(R),s=N/n,r=P/n):A>B?A<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(A),n=N/s,r=U/s):B<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(B),n=P/r,s=U/r),this.set(n,s,r,t),this}let I=Math.sqrt((m-x)*(m-x)+(h-_)*(h-_)+(f-d)*(f-d));return Math.abs(I)<.001&&(I=1),this.x=(m-x)/I,this.y=(h-_)/I,this.z=(f-d)/I,this.w=Math.acos((c+v+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Gl=class extends Fi{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new Bt(0,0,e,t),this.scissorTest=!1,this.viewport=new Bt(0,0,e,t);let s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ln,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new Un(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,s=e.textures.length;n<s;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new Ua(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},yn=class extends Gl{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Na=class extends Un{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=pn,this.minFilter=pn,this.wrapR=as,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Wl=class extends Un{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=pn,this.minFilter=pn,this.wrapR=as,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var oi=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let l=n[s+0],c=n[s+1],d=n[s+2],h=n[s+3],f=r[o+0],v=r[o+1],x=r[o+2],_=r[o+3];if(a===0){e[t+0]=l,e[t+1]=c,e[t+2]=d,e[t+3]=h;return}if(a===1){e[t+0]=f,e[t+1]=v,e[t+2]=x,e[t+3]=_;return}if(h!==_||l!==f||c!==v||d!==x){let m=1-a,p=l*f+c*v+d*x+h*_,I=p>=0?1:-1,R=1-p*p;if(R>Number.EPSILON){let B=Math.sqrt(R),N=Math.atan2(B,p*I);m=Math.sin(m*N)/B,a=Math.sin(a*N)/B}let A=a*I;if(l=l*m+f*A,c=c*m+v*A,d=d*m+x*A,h=h*m+_*A,m===1-a){let B=1/Math.sqrt(l*l+c*c+d*d+h*h);l*=B,c*=B,d*=B,h*=B}}e[t]=l,e[t+1]=c,e[t+2]=d,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],d=n[s+3],h=r[o],f=r[o+1],v=r[o+2],x=r[o+3];return e[t]=a*x+d*h+l*v-c*f,e[t+1]=l*x+d*f+c*h-a*v,e[t+2]=c*x+d*v+a*f-l*h,e[t+3]=d*x-a*h-l*f-c*v,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),d=a(s/2),h=a(r/2),f=l(n/2),v=l(s/2),x=l(r/2);switch(o){case"XYZ":this._x=f*d*h+c*v*x,this._y=c*v*h-f*d*x,this._z=c*d*x+f*v*h,this._w=c*d*h-f*v*x;break;case"YXZ":this._x=f*d*h+c*v*x,this._y=c*v*h-f*d*x,this._z=c*d*x-f*v*h,this._w=c*d*h+f*v*x;break;case"ZXY":this._x=f*d*h-c*v*x,this._y=c*v*h+f*d*x,this._z=c*d*x+f*v*h,this._w=c*d*h-f*v*x;break;case"ZYX":this._x=f*d*h-c*v*x,this._y=c*v*h+f*d*x,this._z=c*d*x-f*v*h,this._w=c*d*h+f*v*x;break;case"YZX":this._x=f*d*h+c*v*x,this._y=c*v*h+f*d*x,this._z=c*d*x-f*v*h,this._w=c*d*h-f*v*x;break;case"XZY":this._x=f*d*h-c*v*x,this._y=c*v*h-f*d*x,this._z=c*d*x+f*v*h,this._w=c*d*h+f*v*x;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],d=t[6],h=t[10],f=n+a+h;if(f>0){let v=.5/Math.sqrt(f+1);this._w=.25/v,this._x=(d-l)*v,this._y=(r-c)*v,this._z=(o-s)*v}else if(n>a&&n>h){let v=2*Math.sqrt(1+n-a-h);this._w=(d-l)/v,this._x=.25*v,this._y=(s+o)/v,this._z=(r+c)/v}else if(a>h){let v=2*Math.sqrt(1+a-n-h);this._w=(r-c)/v,this._x=(s+o)/v,this._y=.25*v,this._z=(l+d)/v}else{let v=2*Math.sqrt(1+h-n-a);this._w=(o-s)/v,this._x=(r+c)/v,this._y=(l+d)/v,this._z=.25*v}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(vn(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,d=t._w;return this._x=n*d+o*a+s*c-r*l,this._y=s*d+o*l+r*a-n*c,this._z=r*d+o*c+n*l-s*a,this._w=o*d-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*e._w+n*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let v=1-t;return this._w=v*o+t*this._w,this._x=v*n+t*this._x,this._y=v*s+t*this._y,this._z=v*r+t*this._z,this.normalize(),this}let c=Math.sqrt(l),d=Math.atan2(c,a),h=Math.sin((1-t)*d)/c,f=Math.sin(t*d)/c;return this._w=o*h+this._w*f,this._x=n*h+this._x*f,this._y=s*h+this._y*f,this._z=r*h+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},ce=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Fu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Fu.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*n),d=2*(a*t-r*s),h=2*(r*n-o*t);return this.x=t+l*c+o*h-a*d,this.y=n+l*d+a*c-r*h,this.z=s+l*h+r*d-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Po.copy(this).projectOnVector(e),this.sub(Po)}reflect(e){return this.sub(Po.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(vn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Po=new ce,Fu=new oi,bi=class{constructor(e=new ce(1/0,1/0,1/0),t=new ce(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Yn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Yn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Yn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Yn):Yn.fromBufferAttribute(r,o),Yn.applyMatrix4(e.matrixWorld),this.expandByPoint(Yn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ia.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ia.copy(n.boundingBox)),ia.applyMatrix4(e.matrixWorld),this.union(ia)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Yn),Yn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Mr),sa.subVectors(this.max,Mr),ks.subVectors(e.a,Mr),zs.subVectors(e.b,Mr),Cs.subVectors(e.c,Mr),ki.subVectors(zs,ks),zi.subVectors(Cs,zs),$i.subVectors(ks,Cs);let t=[0,-ki.z,ki.y,0,-zi.z,zi.y,0,-$i.z,$i.y,ki.z,0,-ki.x,zi.z,0,-zi.x,$i.z,0,-$i.x,-ki.y,ki.x,0,-zi.y,zi.x,0,-$i.y,$i.x,0];return!Io(t,ks,zs,Cs,sa)||(t=[1,0,0,0,1,0,0,0,1],!Io(t,ks,zs,Cs,sa))?!1:(ra.crossVectors(ki,zi),t=[ra.x,ra.y,ra.z],Io(t,ks,zs,Cs,sa))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Yn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Yn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(hi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),hi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),hi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),hi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),hi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),hi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),hi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),hi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(hi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},hi=[new ce,new ce,new ce,new ce,new ce,new ce,new ce,new ce],Yn=new ce,ia=new bi,ks=new ce,zs=new ce,Cs=new ce,ki=new ce,zi=new ce,$i=new ce,Mr=new ce,sa=new ce,ra=new ce,Ki=new ce;function Io(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Ki.fromArray(i,r);let a=s.x*Math.abs(Ki.x)+s.y*Math.abs(Ki.y)+s.z*Math.abs(Ki.z),l=e.dot(Ki),c=t.dot(Ki),d=n.dot(Ki);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>a)return!1}return!0}var Yf=new bi,br=new ce,Lo=new ce,Oi=class{constructor(e=new ce,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Yf.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;br.subVectors(e,this.center);let t=br.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(br,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Lo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(br.copy(e.center).add(Lo)),this.expandByPoint(br.copy(e.center).sub(Lo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},pi=new ce,Do=new ce,aa=new ce,Ci=new ce,Uo=new ce,oa=new ce,No=new ce,Lr=class{constructor(e=new ce,t=new ce(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,pi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=pi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(pi.copy(this.origin).addScaledVector(this.direction,t),pi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Do.copy(e).add(t).multiplyScalar(.5),aa.copy(t).sub(e).normalize(),Ci.copy(this.origin).sub(Do);let r=e.distanceTo(t)*.5,o=-this.direction.dot(aa),a=Ci.dot(this.direction),l=-Ci.dot(aa),c=Ci.lengthSq(),d=Math.abs(1-o*o),h,f,v,x;if(d>0)if(h=o*l-a,f=o*a-l,x=r*d,h>=0)if(f>=-x)if(f<=x){let _=1/d;h*=_,f*=_,v=h*(h+o*f+2*a)+f*(o*h+f+2*l)+c}else f=r,h=Math.max(0,-(o*f+a)),v=-h*h+f*(f+2*l)+c;else f=-r,h=Math.max(0,-(o*f+a)),v=-h*h+f*(f+2*l)+c;else f<=-x?(h=Math.max(0,-(-o*r+a)),f=h>0?-r:Math.min(Math.max(-r,-l),r),v=-h*h+f*(f+2*l)+c):f<=x?(h=0,f=Math.min(Math.max(-r,-l),r),v=f*(f+2*l)+c):(h=Math.max(0,-(o*r+a)),f=h>0?r:Math.min(Math.max(-r,-l),r),v=-h*h+f*(f+2*l)+c);else f=o>0?-r:r,h=Math.max(0,-(o*f+a)),v=-h*h+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Do).addScaledVector(aa,f),v}intersectSphere(e,t){pi.subVectors(e.center,this.origin);let n=pi.dot(this.direction),s=pi.dot(pi)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,l,c=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,f=this.origin;return c>=0?(n=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(n=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),d>=0?(r=(e.min.y-f.y)*d,o=(e.max.y-f.y)*d):(r=(e.max.y-f.y)*d,o=(e.min.y-f.y)*d),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(e.min.z-f.z)*h,l=(e.max.z-f.z)*h):(a=(e.max.z-f.z)*h,l=(e.min.z-f.z)*h),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,pi)!==null}intersectTriangle(e,t,n,s,r){Uo.subVectors(t,e),oa.subVectors(n,e),No.crossVectors(Uo,oa);let o=this.direction.dot(No),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Ci.subVectors(this.origin,e);let l=a*this.direction.dot(oa.crossVectors(Ci,oa));if(l<0)return null;let c=a*this.direction.dot(Uo.cross(Ci));if(c<0||l+c>o)return null;let d=-a*Ci.dot(No);return d<0?null:this.at(d/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ft=class i{constructor(e,t,n,s,r,o,a,l,c,d,h,f,v,x,_,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c,d,h,f,v,x,_,m)}set(e,t,n,s,r,o,a,l,c,d,h,f,v,x,_,m){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=d,p[10]=h,p[14]=f,p[3]=v,p[7]=x,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/Rs.setFromMatrixColumn(e,0).length(),r=1/Rs.setFromMatrixColumn(e,1).length(),o=1/Rs.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),d=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let f=o*d,v=o*h,x=a*d,_=a*h;t[0]=l*d,t[4]=-l*h,t[8]=c,t[1]=v+x*c,t[5]=f-_*c,t[9]=-a*l,t[2]=_-f*c,t[6]=x+v*c,t[10]=o*l}else if(e.order==="YXZ"){let f=l*d,v=l*h,x=c*d,_=c*h;t[0]=f+_*a,t[4]=x*a-v,t[8]=o*c,t[1]=o*h,t[5]=o*d,t[9]=-a,t[2]=v*a-x,t[6]=_+f*a,t[10]=o*l}else if(e.order==="ZXY"){let f=l*d,v=l*h,x=c*d,_=c*h;t[0]=f-_*a,t[4]=-o*h,t[8]=x+v*a,t[1]=v+x*a,t[5]=o*d,t[9]=_-f*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let f=o*d,v=o*h,x=a*d,_=a*h;t[0]=l*d,t[4]=x*c-v,t[8]=f*c+_,t[1]=l*h,t[5]=_*c+f,t[9]=v*c-x,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let f=o*l,v=o*c,x=a*l,_=a*c;t[0]=l*d,t[4]=_-f*h,t[8]=x*h+v,t[1]=h,t[5]=o*d,t[9]=-a*d,t[2]=-c*d,t[6]=v*h+x,t[10]=f-_*h}else if(e.order==="XZY"){let f=o*l,v=o*c,x=a*l,_=a*c;t[0]=l*d,t[4]=-h,t[8]=c*d,t[1]=f*h+_,t[5]=o*d,t[9]=v*h-x,t[2]=x*h-v,t[6]=a*d,t[10]=_*h+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(qf,e,$f)}lookAt(e,t,n){let s=this.elements;return Pn.subVectors(e,t),Pn.lengthSq()===0&&(Pn.z=1),Pn.normalize(),Ri.crossVectors(n,Pn),Ri.lengthSq()===0&&(Math.abs(n.z)===1?Pn.x+=1e-4:Pn.z+=1e-4,Pn.normalize(),Ri.crossVectors(n,Pn)),Ri.normalize(),la.crossVectors(Pn,Ri),s[0]=Ri.x,s[4]=la.x,s[8]=Pn.x,s[1]=Ri.y,s[5]=la.y,s[9]=Pn.y,s[2]=Ri.z,s[6]=la.z,s[10]=Pn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],d=n[1],h=n[5],f=n[9],v=n[13],x=n[2],_=n[6],m=n[10],p=n[14],I=n[3],R=n[7],A=n[11],B=n[15],N=s[0],P=s[4],U=s[8],S=s[12],b=s[1],L=s[5],G=s[9],O=s[13],Q=s[2],ae=s[6],q=s[10],K=s[14],j=s[3],ze=s[7],se=s[11],Te=s[15];return r[0]=o*N+a*b+l*Q+c*j,r[4]=o*P+a*L+l*ae+c*ze,r[8]=o*U+a*G+l*q+c*se,r[12]=o*S+a*O+l*K+c*Te,r[1]=d*N+h*b+f*Q+v*j,r[5]=d*P+h*L+f*ae+v*ze,r[9]=d*U+h*G+f*q+v*se,r[13]=d*S+h*O+f*K+v*Te,r[2]=x*N+_*b+m*Q+p*j,r[6]=x*P+_*L+m*ae+p*ze,r[10]=x*U+_*G+m*q+p*se,r[14]=x*S+_*O+m*K+p*Te,r[3]=I*N+R*b+A*Q+B*j,r[7]=I*P+R*L+A*ae+B*ze,r[11]=I*U+R*G+A*q+B*se,r[15]=I*S+R*O+A*K+B*Te,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],d=e[2],h=e[6],f=e[10],v=e[14],x=e[3],_=e[7],m=e[11],p=e[15];return x*(+r*l*h-s*c*h-r*a*f+n*c*f+s*a*v-n*l*v)+_*(+t*l*v-t*c*f+r*o*f-s*o*v+s*c*d-r*l*d)+m*(+t*c*h-t*a*v-r*o*h+n*o*v+r*a*d-n*c*d)+p*(-s*a*d-t*l*h+t*a*f+s*o*h-n*o*f+n*l*d)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],d=e[8],h=e[9],f=e[10],v=e[11],x=e[12],_=e[13],m=e[14],p=e[15],I=h*m*c-_*f*c+_*l*v-a*m*v-h*l*p+a*f*p,R=x*f*c-d*m*c-x*l*v+o*m*v+d*l*p-o*f*p,A=d*_*c-x*h*c+x*a*v-o*_*v-d*a*p+o*h*p,B=x*h*l-d*_*l-x*a*f+o*_*f+d*a*m-o*h*m,N=t*I+n*R+s*A+r*B;if(N===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let P=1/N;return e[0]=I*P,e[1]=(_*f*r-h*m*r-_*s*v+n*m*v+h*s*p-n*f*p)*P,e[2]=(a*m*r-_*l*r+_*s*c-n*m*c-a*s*p+n*l*p)*P,e[3]=(h*l*r-a*f*r-h*s*c+n*f*c+a*s*v-n*l*v)*P,e[4]=R*P,e[5]=(d*m*r-x*f*r+x*s*v-t*m*v-d*s*p+t*f*p)*P,e[6]=(x*l*r-o*m*r-x*s*c+t*m*c+o*s*p-t*l*p)*P,e[7]=(o*f*r-d*l*r+d*s*c-t*f*c-o*s*v+t*l*v)*P,e[8]=A*P,e[9]=(x*h*r-d*_*r-x*n*v+t*_*v+d*n*p-t*h*p)*P,e[10]=(o*_*r-x*a*r+x*n*c-t*_*c-o*n*p+t*a*p)*P,e[11]=(d*a*r-o*h*r-d*n*c+t*h*c+o*n*v-t*a*v)*P,e[12]=B*P,e[13]=(d*_*s-x*h*s+x*n*f-t*_*f-d*n*m+t*h*m)*P,e[14]=(x*a*s-o*_*s-x*n*l+t*_*l+o*n*m-t*a*m)*P,e[15]=(o*h*s-d*a*s+d*n*l-t*h*l-o*n*f+t*a*f)*P,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,l=e.z,c=r*o,d=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,d*a+n,d*l-s*o,0,c*l-s*a,d*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,d=o+o,h=a+a,f=r*c,v=r*d,x=r*h,_=o*d,m=o*h,p=a*h,I=l*c,R=l*d,A=l*h,B=n.x,N=n.y,P=n.z;return s[0]=(1-(_+p))*B,s[1]=(v+A)*B,s[2]=(x-R)*B,s[3]=0,s[4]=(v-A)*N,s[5]=(1-(f+p))*N,s[6]=(m+I)*N,s[7]=0,s[8]=(x+R)*P,s[9]=(m-I)*P,s[10]=(1-(f+_))*P,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=Rs.set(s[0],s[1],s[2]).length(),o=Rs.set(s[4],s[5],s[6]).length(),a=Rs.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],qn.copy(this);let c=1/r,d=1/o,h=1/a;return qn.elements[0]*=c,qn.elements[1]*=c,qn.elements[2]*=c,qn.elements[4]*=d,qn.elements[5]*=d,qn.elements[6]*=d,qn.elements[8]*=h,qn.elements[9]*=h,qn.elements[10]*=h,t.setFromRotationMatrix(qn),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,s,r,o,a=xi){let l=this.elements,c=2*r/(t-e),d=2*r/(n-s),h=(t+e)/(t-e),f=(n+s)/(n-s),v,x;if(a===xi)v=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===La)v=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=h,l[12]=0,l[1]=0,l[5]=d,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=v,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=xi){let l=this.elements,c=1/(t-e),d=1/(n-s),h=1/(o-r),f=(t+e)*c,v=(n+s)*d,x,_;if(a===xi)x=(o+r)*h,_=-2*h;else if(a===La)x=r*h,_=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*d,l[9]=0,l[13]=-v,l[2]=0,l[6]=0,l[10]=_,l[14]=-x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Rs=new ce,qn=new Ft,qf=new ce(0,0,0),$f=new ce(1,1,1),Ri=new ce,la=new ce,Pn=new ce,Ou=new Ft,Bu=new oi,Si=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],d=s[9],h=s[2],f=s[6],v=s[10];switch(t){case"XYZ":this._y=Math.asin(vn(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-d,v),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-vn(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(a,v),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(vn(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,v),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-vn(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,v),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(vn(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,v));break;case"XZY":this._z=Math.asin(-vn(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-d,v),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Ou.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Ou,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Bu.setFromEuler(this),this.setFromQuaternion(Bu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Si.DEFAULT_ORDER="XYZ";var Dr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Kf=0,Vu=new ce,Ps=new oi,fi=new Ft,ca=new ce,Sr=new ce,Jf=new ce,Qf=new oi,Hu=new ce(1,0,0),Gu=new ce(0,1,0),Wu=new ce(0,0,1),ju={type:"added"},em={type:"removed"},Is={type:"childadded",child:null},Fo={type:"childremoved",child:null},Vn=class i extends Fi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Kf++}),this.uuid=ar(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new ce,t=new Si,n=new oi,s=new ce(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ft},normalMatrix:{value:new vt}}),this.matrix=new Ft,this.matrixWorld=new Ft,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Dr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ps.setFromAxisAngle(e,t),this.quaternion.multiply(Ps),this}rotateOnWorldAxis(e,t){return Ps.setFromAxisAngle(e,t),this.quaternion.premultiply(Ps),this}rotateX(e){return this.rotateOnAxis(Hu,e)}rotateY(e){return this.rotateOnAxis(Gu,e)}rotateZ(e){return this.rotateOnAxis(Wu,e)}translateOnAxis(e,t){return Vu.copy(e).applyQuaternion(this.quaternion),this.position.add(Vu.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Hu,e)}translateY(e){return this.translateOnAxis(Gu,e)}translateZ(e){return this.translateOnAxis(Wu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(fi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ca.copy(e):ca.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Sr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?fi.lookAt(Sr,ca,this.up):fi.lookAt(ca,Sr,this.up),this.quaternion.setFromRotationMatrix(fi),s&&(fi.extractRotation(s.matrixWorld),Ps.setFromRotationMatrix(fi),this.quaternion.premultiply(Ps.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ju),Is.child=e,this.dispatchEvent(Is),Is.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(em),Fo.child=e,this.dispatchEvent(Fo),Fo.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),fi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),fi.multiply(e.parent.matrixWorld)),e.applyMatrix4(fi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ju),Is.child=e,this.dispatchEvent(Is),Is.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Sr,e,Jf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Sr,Qf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){let h=l[c];r(e.shapes,h)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),d=o(e.images),h=o(e.shapes),f=o(e.skeletons),v=o(e.animations),x=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),d.length>0&&(n.images=d),h.length>0&&(n.shapes=h),f.length>0&&(n.skeletons=f),v.length>0&&(n.animations=v),x.length>0&&(n.nodes=x)}return n.object=s,n;function o(a){let l=[];for(let c in a){let d=a[c];delete d.metadata,l.push(d)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};Vn.DEFAULT_UP=new ce(0,1,0);Vn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Vn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var $n=new ce,mi=new ce,Oo=new ce,vi=new ce,Ls=new ce,Ds=new ce,Xu=new ce,Bo=new ce,Vo=new ce,Ho=new ce,Go=new Bt,Wo=new Bt,jo=new Bt,ss=class i{constructor(e=new ce,t=new ce,n=new ce){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),$n.subVectors(e,t),s.cross($n);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){$n.subVectors(s,t),mi.subVectors(n,t),Oo.subVectors(e,t);let o=$n.dot($n),a=$n.dot(mi),l=$n.dot(Oo),c=mi.dot(mi),d=mi.dot(Oo),h=o*c-a*a;if(h===0)return r.set(0,0,0),null;let f=1/h,v=(c*l-a*d)*f,x=(o*d-a*l)*f;return r.set(1-v-x,x,v)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,vi)===null?!1:vi.x>=0&&vi.y>=0&&vi.x+vi.y<=1}static getInterpolation(e,t,n,s,r,o,a,l){return this.getBarycoord(e,t,n,s,vi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,vi.x),l.addScaledVector(o,vi.y),l.addScaledVector(a,vi.z),l)}static getInterpolatedAttribute(e,t,n,s,r,o){return Go.setScalar(0),Wo.setScalar(0),jo.setScalar(0),Go.fromBufferAttribute(e,t),Wo.fromBufferAttribute(e,n),jo.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Go,r.x),o.addScaledVector(Wo,r.y),o.addScaledVector(jo,r.z),o}static isFrontFacing(e,t,n,s){return $n.subVectors(n,t),mi.subVectors(e,t),$n.cross(mi).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return $n.subVectors(this.c,this.b),mi.subVectors(this.a,this.b),$n.cross(mi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;Ls.subVectors(s,n),Ds.subVectors(r,n),Bo.subVectors(e,n);let l=Ls.dot(Bo),c=Ds.dot(Bo);if(l<=0&&c<=0)return t.copy(n);Vo.subVectors(e,s);let d=Ls.dot(Vo),h=Ds.dot(Vo);if(d>=0&&h<=d)return t.copy(s);let f=l*h-d*c;if(f<=0&&l>=0&&d<=0)return o=l/(l-d),t.copy(n).addScaledVector(Ls,o);Ho.subVectors(e,r);let v=Ls.dot(Ho),x=Ds.dot(Ho);if(x>=0&&v<=x)return t.copy(r);let _=v*c-l*x;if(_<=0&&c>=0&&x<=0)return a=c/(c-x),t.copy(n).addScaledVector(Ds,a);let m=d*x-v*h;if(m<=0&&h-d>=0&&v-x>=0)return Xu.subVectors(r,s),a=(h-d)/(h-d+(v-x)),t.copy(s).addScaledVector(Xu,a);let p=1/(m+_+f);return o=_*p,a=f*p,t.copy(n).addScaledVector(Ls,o).addScaledVector(Ds,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Gd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Pi={h:0,s:0,l:0},ua={h:0,s:0,l:0};function Xo(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Et=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=bn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,wt.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=wt.workingColorSpace){return this.r=e,this.g=t,this.b=n,wt.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=wt.workingColorSpace){if(e=Ac(e,1),t=vn(t,0,1),n=vn(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=Xo(o,r,e+1/3),this.g=Xo(o,r,e),this.b=Xo(o,r,e-1/3)}return wt.toWorkingColorSpace(this,s),this}setStyle(e,t=bn){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=bn){let n=Gd[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=_i(e.r),this.g=_i(e.g),this.b=_i(e.b),this}copyLinearToSRGB(e){return this.r=Xs(e.r),this.g=Xs(e.g),this.b=Xs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=bn){return wt.fromWorkingColorSpace(hn.copy(this),e),Math.round(vn(hn.r*255,0,255))*65536+Math.round(vn(hn.g*255,0,255))*256+Math.round(vn(hn.b*255,0,255))}getHexString(e=bn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=wt.workingColorSpace){wt.fromWorkingColorSpace(hn.copy(this),t);let n=hn.r,s=hn.g,r=hn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,d=(a+o)/2;if(a===o)l=0,c=0;else{let h=o-a;switch(c=d<=.5?h/(o+a):h/(2-o-a),o){case n:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-n)/h+2;break;case r:l=(n-s)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=d,e}getRGB(e,t=wt.workingColorSpace){return wt.fromWorkingColorSpace(hn.copy(this),t),e.r=hn.r,e.g=hn.g,e.b=hn.b,e}getStyle(e=bn){wt.fromWorkingColorSpace(hn.copy(this),e);let t=hn.r,n=hn.g,s=hn.b;return e!==bn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Pi),this.setHSL(Pi.h+e,Pi.s+t,Pi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Pi),e.getHSL(ua);let n=Cr(Pi.h,ua.h,t),s=Cr(Pi.s,ua.s,t),r=Cr(Pi.l,ua.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},hn=new Et;Et.NAMES=Gd;var tm=0,cs=class extends Fi{static get type(){return"Material"}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:tm++}),this.uuid=ar(),this.name="",this.blending=Ws,this.side=Ni,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=nl,this.blendDst=il,this.blendEquation=is,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Et(0,0,0),this.blendAlpha=0,this.depthFunc=Ys,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ku,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ts,this.stencilZFail=Ts,this.stencilZPass=Ts,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ws&&(n.blending=this.blending),this.side!==Ni&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==nl&&(n.blendSrc=this.blendSrc),this.blendDst!==il&&(n.blendDst=this.blendDst),this.blendEquation!==is&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ys&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ku&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ts&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ts&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ts&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},Fa=class extends cs{static get type(){return"MeshBasicMaterial"}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new Et(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Si,this.combine=zd,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var en=new ce,da=new kt,Gt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=zu,this.updateRanges=[],this.gpuType=ai,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)da.fromBufferAttribute(this,t),da.applyMatrix3(e),this.setXY(t,da.x,da.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)en.fromBufferAttribute(this,t),en.applyMatrix3(e),this.setXYZ(t,en.x,en.y,en.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)en.fromBufferAttribute(this,t),en.applyMatrix4(e),this.setXYZ(t,en.x,en.y,en.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)en.fromBufferAttribute(this,t),en.applyNormalMatrix(e),this.setXYZ(t,en.x,en.y,en.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)en.fromBufferAttribute(this,t),en.transformDirection(e),this.setXYZ(t,en.x,en.y,en.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Vs(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=fn(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Vs(t,this.array)),t}setX(e,t){return this.normalized&&(t=fn(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Vs(t,this.array)),t}setY(e,t){return this.normalized&&(t=fn(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Vs(t,this.array)),t}setZ(e,t){return this.normalized&&(t=fn(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Vs(t,this.array)),t}setW(e,t){return this.normalized&&(t=fn(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=fn(t,this.array),n=fn(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=fn(t,this.array),n=fn(n,this.array),s=fn(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=fn(t,this.array),n=fn(n,this.array),s=fn(s,this.array),r=fn(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==zu&&(e.usage=this.usage),e}};var Oa=class extends Gt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Ba=class extends Gt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Mi=class extends Gt{constructor(e,t,n){super(new Float32Array(e),t,n)}},nm=0,Bn=new Ft,Zo=new Vn,Us=new ce,In=new bi,Er=new bi,rn=new ce,Hn=class i extends Fi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:nm++}),this.uuid=ar(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Hd(e)?Ba:Oa)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new vt().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Bn.makeRotationFromQuaternion(e),this.applyMatrix4(Bn),this}rotateX(e){return Bn.makeRotationX(e),this.applyMatrix4(Bn),this}rotateY(e){return Bn.makeRotationY(e),this.applyMatrix4(Bn),this}rotateZ(e){return Bn.makeRotationZ(e),this.applyMatrix4(Bn),this}translate(e,t,n){return Bn.makeTranslation(e,t,n),this.applyMatrix4(Bn),this}scale(e,t,n){return Bn.makeScale(e,t,n),this.applyMatrix4(Bn),this}lookAt(e){return Zo.lookAt(e),Zo.updateMatrix(),this.applyMatrix4(Zo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Us).negate(),this.translate(Us.x,Us.y,Us.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Mi(n,3))}else{for(let n=0,s=t.count;n<s;n++){let r=e[n];t.setXYZ(n,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new bi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new ce(-1/0,-1/0,-1/0),new ce(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];In.setFromBufferAttribute(r),this.morphTargetsRelative?(rn.addVectors(this.boundingBox.min,In.min),this.boundingBox.expandByPoint(rn),rn.addVectors(this.boundingBox.max,In.max),this.boundingBox.expandByPoint(rn)):(this.boundingBox.expandByPoint(In.min),this.boundingBox.expandByPoint(In.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Oi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new ce,1/0);return}if(e){let n=this.boundingSphere.center;if(In.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Er.setFromBufferAttribute(a),this.morphTargetsRelative?(rn.addVectors(In.min,Er.min),In.expandByPoint(rn),rn.addVectors(In.max,Er.max),In.expandByPoint(rn)):(In.expandByPoint(Er.min),In.expandByPoint(Er.max))}In.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)rn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(rn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,d=a.count;c<d;c++)rn.fromBufferAttribute(a,c),l&&(Us.fromBufferAttribute(e,c),rn.add(Us)),s=Math.max(s,n.distanceToSquared(rn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Gt(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let U=0;U<n.count;U++)a[U]=new ce,l[U]=new ce;let c=new ce,d=new ce,h=new ce,f=new kt,v=new kt,x=new kt,_=new ce,m=new ce;function p(U,S,b){c.fromBufferAttribute(n,U),d.fromBufferAttribute(n,S),h.fromBufferAttribute(n,b),f.fromBufferAttribute(r,U),v.fromBufferAttribute(r,S),x.fromBufferAttribute(r,b),d.sub(c),h.sub(c),v.sub(f),x.sub(f);let L=1/(v.x*x.y-x.x*v.y);isFinite(L)&&(_.copy(d).multiplyScalar(x.y).addScaledVector(h,-v.y).multiplyScalar(L),m.copy(h).multiplyScalar(v.x).addScaledVector(d,-x.x).multiplyScalar(L),a[U].add(_),a[S].add(_),a[b].add(_),l[U].add(m),l[S].add(m),l[b].add(m))}let I=this.groups;I.length===0&&(I=[{start:0,count:e.count}]);for(let U=0,S=I.length;U<S;++U){let b=I[U],L=b.start,G=b.count;for(let O=L,Q=L+G;O<Q;O+=3)p(e.getX(O+0),e.getX(O+1),e.getX(O+2))}let R=new ce,A=new ce,B=new ce,N=new ce;function P(U){B.fromBufferAttribute(s,U),N.copy(B);let S=a[U];R.copy(S),R.sub(B.multiplyScalar(B.dot(S))).normalize(),A.crossVectors(N,S);let L=A.dot(l[U])<0?-1:1;o.setXYZW(U,R.x,R.y,R.z,L)}for(let U=0,S=I.length;U<S;++U){let b=I[U],L=b.start,G=b.count;for(let O=L,Q=L+G;O<Q;O+=3)P(e.getX(O+0)),P(e.getX(O+1)),P(e.getX(O+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Gt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,v=n.count;f<v;f++)n.setXYZ(f,0,0,0);let s=new ce,r=new ce,o=new ce,a=new ce,l=new ce,c=new ce,d=new ce,h=new ce;if(e)for(let f=0,v=e.count;f<v;f+=3){let x=e.getX(f+0),_=e.getX(f+1),m=e.getX(f+2);s.fromBufferAttribute(t,x),r.fromBufferAttribute(t,_),o.fromBufferAttribute(t,m),d.subVectors(o,r),h.subVectors(s,r),d.cross(h),a.fromBufferAttribute(n,x),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,m),a.add(d),l.add(d),c.add(d),n.setXYZ(x,a.x,a.y,a.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,v=t.count;f<v;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),o.fromBufferAttribute(t,f+2),d.subVectors(o,r),h.subVectors(s,r),d.cross(h),n.setXYZ(f+0,d.x,d.y,d.z),n.setXYZ(f+1,d.x,d.y,d.z),n.setXYZ(f+2,d.x,d.y,d.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)rn.fromBufferAttribute(e,t),rn.normalize(),e.setXYZ(t,rn.x,rn.y,rn.z)}toNonIndexed(){function e(a,l){let c=a.array,d=a.itemSize,h=a.normalized,f=new c.constructor(l.length*d),v=0,x=0;for(let _=0,m=l.length;_<m;_++){a.isInterleavedBufferAttribute?v=l[_]*a.data.stride+a.offset:v=l[_]*d;for(let p=0;p<d;p++)f[x++]=c[v++]}return new Gt(f,d,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,n);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let d=0,h=c.length;d<h;d++){let f=c[d],v=e(f,n);l.push(v)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],d=[];for(let h=0,f=c.length;h<f;h++){let v=c[h];d.push(v.toJSON(e.data))}d.length>0&&(s[l]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let s=e.attributes;for(let c in s){let d=s[c];this.setAttribute(c,d.clone(t))}let r=e.morphAttributes;for(let c in r){let d=[],h=r[c];for(let f=0,v=h.length;f<v;f++)d.push(h[f].clone(t));this.morphAttributes[c]=d}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,d=o.length;c<d;c++){let h=o[c];this.addGroup(h.start,h.count,h.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Zu=new Ft,Ji=new Lr,ha=new Oi,Yu=new ce,pa=new ce,fa=new ce,ma=new ce,Yo=new ce,va=new ce,qu=new ce,ga=new ce,an=class extends Vn{constructor(e=new Hn,t=new Fa){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){va.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let d=a[l],h=r[l];d!==0&&(Yo.fromBufferAttribute(h,e),o?va.addScaledVector(Yo,d):va.addScaledVector(Yo.sub(t),d))}t.add(va)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ha.copy(n.boundingSphere),ha.applyMatrix4(r),Ji.copy(e.ray).recast(e.near),!(ha.containsPoint(Ji.origin)===!1&&(Ji.intersectSphere(ha,Yu)===null||Ji.origin.distanceToSquared(Yu)>(e.far-e.near)**2))&&(Zu.copy(r).invert(),Ji.copy(e.ray).applyMatrix4(Zu),!(n.boundingBox!==null&&Ji.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ji)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,d=r.attributes.uv1,h=r.attributes.normal,f=r.groups,v=r.drawRange;if(a!==null)if(Array.isArray(o))for(let x=0,_=f.length;x<_;x++){let m=f[x],p=o[m.materialIndex],I=Math.max(m.start,v.start),R=Math.min(a.count,Math.min(m.start+m.count,v.start+v.count));for(let A=I,B=R;A<B;A+=3){let N=a.getX(A),P=a.getX(A+1),U=a.getX(A+2);s=ya(this,p,e,n,c,d,h,N,P,U),s&&(s.faceIndex=Math.floor(A/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let x=Math.max(0,v.start),_=Math.min(a.count,v.start+v.count);for(let m=x,p=_;m<p;m+=3){let I=a.getX(m),R=a.getX(m+1),A=a.getX(m+2);s=ya(this,o,e,n,c,d,h,I,R,A),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let x=0,_=f.length;x<_;x++){let m=f[x],p=o[m.materialIndex],I=Math.max(m.start,v.start),R=Math.min(l.count,Math.min(m.start+m.count,v.start+v.count));for(let A=I,B=R;A<B;A+=3){let N=A,P=A+1,U=A+2;s=ya(this,p,e,n,c,d,h,N,P,U),s&&(s.faceIndex=Math.floor(A/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let x=Math.max(0,v.start),_=Math.min(l.count,v.start+v.count);for(let m=x,p=_;m<p;m+=3){let I=m,R=m+1,A=m+2;s=ya(this,o,e,n,c,d,h,I,R,A),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function im(i,e,t,n,s,r,o,a){let l;if(e.side===En?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,e.side===Ni,a),l===null)return null;ga.copy(a),ga.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(ga);return c<t.near||c>t.far?null:{distance:c,point:ga.clone(),object:i}}function ya(i,e,t,n,s,r,o,a,l,c){i.getVertexPosition(a,pa),i.getVertexPosition(l,fa),i.getVertexPosition(c,ma);let d=im(i,e,t,n,pa,fa,ma,qu);if(d){let h=new ce;ss.getBarycoord(qu,pa,fa,ma,h),s&&(d.uv=ss.getInterpolatedAttribute(s,a,l,c,h,new kt)),r&&(d.uv1=ss.getInterpolatedAttribute(r,a,l,c,h,new kt)),o&&(d.normal=ss.getInterpolatedAttribute(o,a,l,c,h,new ce),d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1));let f={a,b:l,c,normal:new ce,materialIndex:0};ss.getNormal(pa,fa,ma,f.normal),d.face=f,d.barycoord=h}return d}var us=class i extends Hn{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],d=[],h=[],f=0,v=0;x("z","y","x",-1,-1,n,t,e,o,r,0),x("z","y","x",1,-1,n,t,-e,o,r,1),x("x","z","y",1,1,e,n,t,s,o,2),x("x","z","y",1,-1,e,n,-t,s,o,3),x("x","y","z",1,-1,e,t,n,s,r,4),x("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Mi(c,3)),this.setAttribute("normal",new Mi(d,3)),this.setAttribute("uv",new Mi(h,2));function x(_,m,p,I,R,A,B,N,P,U,S){let b=A/P,L=B/U,G=A/2,O=B/2,Q=N/2,ae=P+1,q=U+1,K=0,j=0,ze=new ce;for(let se=0;se<q;se++){let Te=se*L-O;for(let Ce=0;Ce<ae;Ce++){let et=Ce*b-G;ze[_]=et*I,ze[m]=Te*R,ze[p]=Q,c.push(ze.x,ze.y,ze.z),ze[_]=0,ze[m]=0,ze[p]=N>0?1:-1,d.push(ze.x,ze.y,ze.z),h.push(Ce/P),h.push(1-se/U),K+=1}}for(let se=0;se<U;se++)for(let Te=0;Te<P;Te++){let Ce=f+Te+ae*se,et=f+Te+ae*(se+1),re=f+(Te+1)+ae*(se+1),me=f+(Te+1)+ae*se;l.push(Ce,et,me),l.push(et,re,me),j+=6}a.addGroup(v,j,S),v+=j,f+=K}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Qs(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function mn(i){let e={};for(let t=0;t<i.length;t++){let n=Qs(i[t]);for(let s in n)e[s]=n[s]}return e}function sm(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Wd(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:wt.workingColorSpace}var rm={clone:Qs,merge:mn},am=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,om=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ln=class extends cs{static get type(){return"ShaderMaterial"}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=am,this.fragmentShader=om,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Qs(e.uniforms),this.uniformsGroups=sm(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Va=class extends Vn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ft,this.projectionMatrix=new Ft,this.projectionMatrixInverse=new Ft,this.coordinateSystem=xi}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Ii=new ce,$u=new kt,Ku=new kt,gn=class extends Va{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Ir*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(zr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ir*2*Math.atan(Math.tan(zr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ii.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ii.x,Ii.y).multiplyScalar(-e/Ii.z),Ii.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ii.x,Ii.y).multiplyScalar(-e/Ii.z)}getViewSize(e,t){return this.getViewBounds(e,$u,Ku),t.subVectors(Ku,$u)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(zr*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Ns=-90,Fs=1,jl=class extends Vn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new gn(Ns,Fs,e,t);s.layers=this.layers,this.add(s);let r=new gn(Ns,Fs,e,t);r.layers=this.layers,this.add(r);let o=new gn(Ns,Fs,e,t);o.layers=this.layers,this.add(o);let a=new gn(Ns,Fs,e,t);a.layers=this.layers,this.add(a);let l=new gn(Ns,Fs,e,t);l.layers=this.layers,this.add(l);let c=new gn(Ns,Fs,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===xi)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===La)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,d]=this.children,h=e.getRenderTarget(),f=e.getActiveCubeFace(),v=e.getActiveMipmapLevel(),x=e.xr.enabled;e.xr.enabled=!1;let _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,o),e.setRenderTarget(n,2,s),e.render(t,a),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=_,e.setRenderTarget(n,5,s),e.render(t,d),e.setRenderTarget(h,f,v),e.xr.enabled=x,n.texture.needsPMREMUpdate=!0}},Ha=class extends Un{constructor(e,t,n,s,r,o,a,l,c,d){e=e!==void 0?e:[],t=t!==void 0?t:qs,super(e,t,n,s,r,o,a,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Xl=class extends yn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Ha(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:Ln}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new us(5,5,5),r=new ln({name:"CubemapFromEquirect",uniforms:Qs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:En,blending:Di});r.uniforms.tEquirect.value=t;let o=new an(s,r),a=t.minFilter;return t.minFilter===os&&(t.minFilter=Ln),new jl(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t,n,s){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},qo=new ce,lm=new ce,cm=new vt,Kn=class{constructor(e=new ce(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=qo.subVectors(n,t).cross(lm.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(qo),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||cm.getNormalMatrix(e),s=this.coplanarPoint(qo).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Qi=new Oi,xa=new ce,Ga=class{constructor(e=new Kn,t=new Kn,n=new Kn,s=new Kn,r=new Kn,o=new Kn){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=xi){let n=this.planes,s=e.elements,r=s[0],o=s[1],a=s[2],l=s[3],c=s[4],d=s[5],h=s[6],f=s[7],v=s[8],x=s[9],_=s[10],m=s[11],p=s[12],I=s[13],R=s[14],A=s[15];if(n[0].setComponents(l-r,f-c,m-v,A-p).normalize(),n[1].setComponents(l+r,f+c,m+v,A+p).normalize(),n[2].setComponents(l+o,f+d,m+x,A+I).normalize(),n[3].setComponents(l-o,f-d,m-x,A-I).normalize(),n[4].setComponents(l-a,f-h,m-_,A-R).normalize(),t===xi)n[5].setComponents(l+a,f+h,m+_,A+R).normalize();else if(t===La)n[5].setComponents(a,h,_,R).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Qi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Qi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Qi)}intersectsSprite(e){return Qi.center.set(0,0,0),Qi.radius=.7071067811865476,Qi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Qi)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(xa.x=s.normal.x>0?e.max.x:e.min.x,xa.y=s.normal.y>0?e.max.y:e.min.y,xa.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(xa)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function jd(){let i=null,e=!1,t=null,n=null;function s(r,o){t(r,o),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function um(i){let e=new WeakMap;function t(a,l){let c=a.array,d=a.usage,h=c.byteLength,f=i.createBuffer();i.bindBuffer(l,f),i.bufferData(l,c,d),a.onUploadCallback();let v;if(c instanceof Float32Array)v=i.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?v=i.HALF_FLOAT:v=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)v=i.SHORT;else if(c instanceof Uint32Array)v=i.UNSIGNED_INT;else if(c instanceof Int32Array)v=i.INT;else if(c instanceof Int8Array)v=i.BYTE;else if(c instanceof Uint8Array)v=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)v=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:v,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:h}}function n(a,l,c){let d=l.array,h=l.updateRanges;if(i.bindBuffer(c,a),h.length===0)i.bufferSubData(c,0,d);else{h.sort((v,x)=>v.start-x.start);let f=0;for(let v=1;v<h.length;v++){let x=h[f],_=h[v];_.start<=x.start+x.count+1?x.count=Math.max(x.count,_.start+_.count-x.start):(++f,h[f]=_)}h.length=f+1;for(let v=0,x=h.length;v<x;v++){let _=h[v];i.bufferSubData(c,_.start*d.BYTES_PER_ELEMENT,d,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(i.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let d=e.get(a);(!d||d.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var er=class i extends Hn{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),l=Math.floor(s),c=a+1,d=l+1,h=e/a,f=t/l,v=[],x=[],_=[],m=[];for(let p=0;p<d;p++){let I=p*f-o;for(let R=0;R<c;R++){let A=R*h-r;x.push(A,-I,0),_.push(0,0,1),m.push(R/a),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let I=0;I<a;I++){let R=I+c*p,A=I+c*(p+1),B=I+1+c*(p+1),N=I+1+c*p;v.push(R,A,N),v.push(A,B,N)}this.setIndex(v),this.setAttribute("position",new Mi(x,3)),this.setAttribute("normal",new Mi(_,3)),this.setAttribute("uv",new Mi(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},dm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,hm=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,pm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,fm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,mm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,vm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,gm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,ym=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,xm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,_m=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Mm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,bm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Sm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Em=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,wm=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Tm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Am=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,km=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,zm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Cm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Rm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Pm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Im=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Lm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Dm=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Um=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Nm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Fm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Om=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Bm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Vm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Hm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Gm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Wm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,jm=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Xm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Zm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Ym=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,qm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,$m=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Km=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Jm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Qm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,ev=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,tv=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,nv=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,iv=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,sv=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,rv=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,av=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ov=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lv=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,cv=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,uv=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,dv=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,hv=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,pv=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,fv=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,mv=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,vv=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,gv=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,yv=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,xv=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,_v=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Mv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,bv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Sv=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ev=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,wv=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Tv=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Av=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,kv=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,zv=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Cv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Rv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Pv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Iv=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Lv=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Dv=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Uv=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Nv=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Fv=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ov=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Bv=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Vv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Hv=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Gv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Wv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,jv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Xv=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Zv=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Yv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,qv=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,$v=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Kv=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Jv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Qv=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,eg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,tg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ng=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ig=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,sg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,rg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,ag=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,og=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,lg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,cg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,ug=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,dg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,hg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,pg=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,fg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,mg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,gg=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,yg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,xg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,_g=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Mg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Sg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Eg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,wg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Tg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ag=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,zg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Cg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Rg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Pg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ig=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Lg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Dg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ug=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ng=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Og=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Bg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Vg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Hg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Gg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,yt={alphahash_fragment:dm,alphahash_pars_fragment:hm,alphamap_fragment:pm,alphamap_pars_fragment:fm,alphatest_fragment:mm,alphatest_pars_fragment:vm,aomap_fragment:gm,aomap_pars_fragment:ym,batching_pars_vertex:xm,batching_vertex:_m,begin_vertex:Mm,beginnormal_vertex:bm,bsdfs:Sm,iridescence_fragment:Em,bumpmap_pars_fragment:wm,clipping_planes_fragment:Tm,clipping_planes_pars_fragment:Am,clipping_planes_pars_vertex:km,clipping_planes_vertex:zm,color_fragment:Cm,color_pars_fragment:Rm,color_pars_vertex:Pm,color_vertex:Im,common:Lm,cube_uv_reflection_fragment:Dm,defaultnormal_vertex:Um,displacementmap_pars_vertex:Nm,displacementmap_vertex:Fm,emissivemap_fragment:Om,emissivemap_pars_fragment:Bm,colorspace_fragment:Vm,colorspace_pars_fragment:Hm,envmap_fragment:Gm,envmap_common_pars_fragment:Wm,envmap_pars_fragment:jm,envmap_pars_vertex:Xm,envmap_physical_pars_fragment:iv,envmap_vertex:Zm,fog_vertex:Ym,fog_pars_vertex:qm,fog_fragment:$m,fog_pars_fragment:Km,gradientmap_pars_fragment:Jm,lightmap_pars_fragment:Qm,lights_lambert_fragment:ev,lights_lambert_pars_fragment:tv,lights_pars_begin:nv,lights_toon_fragment:sv,lights_toon_pars_fragment:rv,lights_phong_fragment:av,lights_phong_pars_fragment:ov,lights_physical_fragment:lv,lights_physical_pars_fragment:cv,lights_fragment_begin:uv,lights_fragment_maps:dv,lights_fragment_end:hv,logdepthbuf_fragment:pv,logdepthbuf_pars_fragment:fv,logdepthbuf_pars_vertex:mv,logdepthbuf_vertex:vv,map_fragment:gv,map_pars_fragment:yv,map_particle_fragment:xv,map_particle_pars_fragment:_v,metalnessmap_fragment:Mv,metalnessmap_pars_fragment:bv,morphinstance_vertex:Sv,morphcolor_vertex:Ev,morphnormal_vertex:wv,morphtarget_pars_vertex:Tv,morphtarget_vertex:Av,normal_fragment_begin:kv,normal_fragment_maps:zv,normal_pars_fragment:Cv,normal_pars_vertex:Rv,normal_vertex:Pv,normalmap_pars_fragment:Iv,clearcoat_normal_fragment_begin:Lv,clearcoat_normal_fragment_maps:Dv,clearcoat_pars_fragment:Uv,iridescence_pars_fragment:Nv,opaque_fragment:Fv,packing:Ov,premultiplied_alpha_fragment:Bv,project_vertex:Vv,dithering_fragment:Hv,dithering_pars_fragment:Gv,roughnessmap_fragment:Wv,roughnessmap_pars_fragment:jv,shadowmap_pars_fragment:Xv,shadowmap_pars_vertex:Zv,shadowmap_vertex:Yv,shadowmask_pars_fragment:qv,skinbase_vertex:$v,skinning_pars_vertex:Kv,skinning_vertex:Jv,skinnormal_vertex:Qv,specularmap_fragment:eg,specularmap_pars_fragment:tg,tonemapping_fragment:ng,tonemapping_pars_fragment:ig,transmission_fragment:sg,transmission_pars_fragment:rg,uv_pars_fragment:ag,uv_pars_vertex:og,uv_vertex:lg,worldpos_vertex:cg,background_vert:ug,background_frag:dg,backgroundCube_vert:hg,backgroundCube_frag:pg,cube_vert:fg,cube_frag:mg,depth_vert:vg,depth_frag:gg,distanceRGBA_vert:yg,distanceRGBA_frag:xg,equirect_vert:_g,equirect_frag:Mg,linedashed_vert:bg,linedashed_frag:Sg,meshbasic_vert:Eg,meshbasic_frag:wg,meshlambert_vert:Tg,meshlambert_frag:Ag,meshmatcap_vert:kg,meshmatcap_frag:zg,meshnormal_vert:Cg,meshnormal_frag:Rg,meshphong_vert:Pg,meshphong_frag:Ig,meshphysical_vert:Lg,meshphysical_frag:Dg,meshtoon_vert:Ug,meshtoon_frag:Ng,points_vert:Fg,points_frag:Og,shadow_vert:Bg,shadow_frag:Vg,sprite_vert:Hg,sprite_frag:Gg},Ye={common:{diffuse:{value:new Et(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new vt},alphaMap:{value:null},alphaMapTransform:{value:new vt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new vt}},envmap:{envMap:{value:null},envMapRotation:{value:new vt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new vt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new vt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new vt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new vt},normalScale:{value:new kt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new vt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new vt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new vt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new vt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Et(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Et(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new vt},alphaTest:{value:0},uvTransform:{value:new vt}},sprite:{diffuse:{value:new Et(16777215)},opacity:{value:1},center:{value:new kt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new vt},alphaMap:{value:null},alphaMapTransform:{value:new vt},alphaTest:{value:0}}},ri={basic:{uniforms:mn([Ye.common,Ye.specularmap,Ye.envmap,Ye.aomap,Ye.lightmap,Ye.fog]),vertexShader:yt.meshbasic_vert,fragmentShader:yt.meshbasic_frag},lambert:{uniforms:mn([Ye.common,Ye.specularmap,Ye.envmap,Ye.aomap,Ye.lightmap,Ye.emissivemap,Ye.bumpmap,Ye.normalmap,Ye.displacementmap,Ye.fog,Ye.lights,{emissive:{value:new Et(0)}}]),vertexShader:yt.meshlambert_vert,fragmentShader:yt.meshlambert_frag},phong:{uniforms:mn([Ye.common,Ye.specularmap,Ye.envmap,Ye.aomap,Ye.lightmap,Ye.emissivemap,Ye.bumpmap,Ye.normalmap,Ye.displacementmap,Ye.fog,Ye.lights,{emissive:{value:new Et(0)},specular:{value:new Et(1118481)},shininess:{value:30}}]),vertexShader:yt.meshphong_vert,fragmentShader:yt.meshphong_frag},standard:{uniforms:mn([Ye.common,Ye.envmap,Ye.aomap,Ye.lightmap,Ye.emissivemap,Ye.bumpmap,Ye.normalmap,Ye.displacementmap,Ye.roughnessmap,Ye.metalnessmap,Ye.fog,Ye.lights,{emissive:{value:new Et(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:yt.meshphysical_vert,fragmentShader:yt.meshphysical_frag},toon:{uniforms:mn([Ye.common,Ye.aomap,Ye.lightmap,Ye.emissivemap,Ye.bumpmap,Ye.normalmap,Ye.displacementmap,Ye.gradientmap,Ye.fog,Ye.lights,{emissive:{value:new Et(0)}}]),vertexShader:yt.meshtoon_vert,fragmentShader:yt.meshtoon_frag},matcap:{uniforms:mn([Ye.common,Ye.bumpmap,Ye.normalmap,Ye.displacementmap,Ye.fog,{matcap:{value:null}}]),vertexShader:yt.meshmatcap_vert,fragmentShader:yt.meshmatcap_frag},points:{uniforms:mn([Ye.points,Ye.fog]),vertexShader:yt.points_vert,fragmentShader:yt.points_frag},dashed:{uniforms:mn([Ye.common,Ye.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:yt.linedashed_vert,fragmentShader:yt.linedashed_frag},depth:{uniforms:mn([Ye.common,Ye.displacementmap]),vertexShader:yt.depth_vert,fragmentShader:yt.depth_frag},normal:{uniforms:mn([Ye.common,Ye.bumpmap,Ye.normalmap,Ye.displacementmap,{opacity:{value:1}}]),vertexShader:yt.meshnormal_vert,fragmentShader:yt.meshnormal_frag},sprite:{uniforms:mn([Ye.sprite,Ye.fog]),vertexShader:yt.sprite_vert,fragmentShader:yt.sprite_frag},background:{uniforms:{uvTransform:{value:new vt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:yt.background_vert,fragmentShader:yt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new vt}},vertexShader:yt.backgroundCube_vert,fragmentShader:yt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:yt.cube_vert,fragmentShader:yt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:yt.equirect_vert,fragmentShader:yt.equirect_frag},distanceRGBA:{uniforms:mn([Ye.common,Ye.displacementmap,{referencePosition:{value:new ce},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:yt.distanceRGBA_vert,fragmentShader:yt.distanceRGBA_frag},shadow:{uniforms:mn([Ye.lights,Ye.fog,{color:{value:new Et(0)},opacity:{value:1}}]),vertexShader:yt.shadow_vert,fragmentShader:yt.shadow_frag}};ri.physical={uniforms:mn([ri.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new vt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new vt},clearcoatNormalScale:{value:new kt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new vt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new vt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new vt},sheen:{value:0},sheenColor:{value:new Et(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new vt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new vt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new vt},transmissionSamplerSize:{value:new kt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new vt},attenuationDistance:{value:0},attenuationColor:{value:new Et(0)},specularColor:{value:new Et(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new vt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new vt},anisotropyVector:{value:new kt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new vt}}]),vertexShader:yt.meshphysical_vert,fragmentShader:yt.meshphysical_frag};var _a={r:0,b:0,g:0},es=new Si,Wg=new Ft;function jg(i,e,t,n,s,r,o){let a=new Et(0),l=r===!0?0:1,c,d,h=null,f=0,v=null;function x(I){let R=I.isScene===!0?I.background:null;return R&&R.isTexture&&(R=(I.backgroundBlurriness>0?t:e).get(R)),R}function _(I){let R=!1,A=x(I);A===null?p(a,l):A&&A.isColor&&(p(A,1),R=!0);let B=i.xr.getEnvironmentBlendMode();B==="additive"?n.buffers.color.setClear(0,0,0,1,o):B==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||R)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(I,R){let A=x(R);A&&(A.isCubeTexture||A.mapping===Qa)?(d===void 0&&(d=new an(new us(1,1,1),new ln({name:"BackgroundCubeMaterial",uniforms:Qs(ri.backgroundCube.uniforms),vertexShader:ri.backgroundCube.vertexShader,fragmentShader:ri.backgroundCube.fragmentShader,side:En,depthTest:!1,depthWrite:!1,fog:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(B,N,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),es.copy(R.backgroundRotation),es.x*=-1,es.y*=-1,es.z*=-1,A.isCubeTexture&&A.isRenderTargetTexture===!1&&(es.y*=-1,es.z*=-1),d.material.uniforms.envMap.value=A,d.material.uniforms.flipEnvMap.value=A.isCubeTexture&&A.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=R.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=R.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(Wg.makeRotationFromEuler(es)),d.material.toneMapped=wt.getTransfer(A.colorSpace)!==Pt,(h!==A||f!==A.version||v!==i.toneMapping)&&(d.material.needsUpdate=!0,h=A,f=A.version,v=i.toneMapping),d.layers.enableAll(),I.unshift(d,d.geometry,d.material,0,0,null)):A&&A.isTexture&&(c===void 0&&(c=new an(new er(2,2),new ln({name:"BackgroundMaterial",uniforms:Qs(ri.background.uniforms),vertexShader:ri.background.vertexShader,fragmentShader:ri.background.fragmentShader,side:Ni,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=A,c.material.uniforms.backgroundIntensity.value=R.backgroundIntensity,c.material.toneMapped=wt.getTransfer(A.colorSpace)!==Pt,A.matrixAutoUpdate===!0&&A.updateMatrix(),c.material.uniforms.uvTransform.value.copy(A.matrix),(h!==A||f!==A.version||v!==i.toneMapping)&&(c.material.needsUpdate=!0,h=A,f=A.version,v=i.toneMapping),c.layers.enableAll(),I.unshift(c,c.geometry,c.material,0,0,null))}function p(I,R){I.getRGB(_a,Wd(i)),n.buffers.color.setClear(_a.r,_a.g,_a.b,R,o)}return{getClearColor:function(){return a},setClearColor:function(I,R=1){a.set(I),l=R,p(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(I){l=I,p(a,l)},render:_,addToRenderList:m}}function Xg(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(b,L,G,O,Q){let ae=!1,q=h(O,G,L);r!==q&&(r=q,c(r.object)),ae=v(b,O,G,Q),ae&&x(b,O,G,Q),Q!==null&&e.update(Q,i.ELEMENT_ARRAY_BUFFER),(ae||o)&&(o=!1,A(b,L,G,O),Q!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(Q).buffer))}function l(){return i.createVertexArray()}function c(b){return i.bindVertexArray(b)}function d(b){return i.deleteVertexArray(b)}function h(b,L,G){let O=G.wireframe===!0,Q=n[b.id];Q===void 0&&(Q={},n[b.id]=Q);let ae=Q[L.id];ae===void 0&&(ae={},Q[L.id]=ae);let q=ae[O];return q===void 0&&(q=f(l()),ae[O]=q),q}function f(b){let L=[],G=[],O=[];for(let Q=0;Q<t;Q++)L[Q]=0,G[Q]=0,O[Q]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:G,attributeDivisors:O,object:b,attributes:{},index:null}}function v(b,L,G,O){let Q=r.attributes,ae=L.attributes,q=0,K=G.getAttributes();for(let j in K)if(K[j].location>=0){let se=Q[j],Te=ae[j];if(Te===void 0&&(j==="instanceMatrix"&&b.instanceMatrix&&(Te=b.instanceMatrix),j==="instanceColor"&&b.instanceColor&&(Te=b.instanceColor)),se===void 0||se.attribute!==Te||Te&&se.data!==Te.data)return!0;q++}return r.attributesNum!==q||r.index!==O}function x(b,L,G,O){let Q={},ae=L.attributes,q=0,K=G.getAttributes();for(let j in K)if(K[j].location>=0){let se=ae[j];se===void 0&&(j==="instanceMatrix"&&b.instanceMatrix&&(se=b.instanceMatrix),j==="instanceColor"&&b.instanceColor&&(se=b.instanceColor));let Te={};Te.attribute=se,se&&se.data&&(Te.data=se.data),Q[j]=Te,q++}r.attributes=Q,r.attributesNum=q,r.index=O}function _(){let b=r.newAttributes;for(let L=0,G=b.length;L<G;L++)b[L]=0}function m(b){p(b,0)}function p(b,L){let G=r.newAttributes,O=r.enabledAttributes,Q=r.attributeDivisors;G[b]=1,O[b]===0&&(i.enableVertexAttribArray(b),O[b]=1),Q[b]!==L&&(i.vertexAttribDivisor(b,L),Q[b]=L)}function I(){let b=r.newAttributes,L=r.enabledAttributes;for(let G=0,O=L.length;G<O;G++)L[G]!==b[G]&&(i.disableVertexAttribArray(G),L[G]=0)}function R(b,L,G,O,Q,ae,q){q===!0?i.vertexAttribIPointer(b,L,G,Q,ae):i.vertexAttribPointer(b,L,G,O,Q,ae)}function A(b,L,G,O){_();let Q=O.attributes,ae=G.getAttributes(),q=L.defaultAttributeValues;for(let K in ae){let j=ae[K];if(j.location>=0){let ze=Q[K];if(ze===void 0&&(K==="instanceMatrix"&&b.instanceMatrix&&(ze=b.instanceMatrix),K==="instanceColor"&&b.instanceColor&&(ze=b.instanceColor)),ze!==void 0){let se=ze.normalized,Te=ze.itemSize,Ce=e.get(ze);if(Ce===void 0)continue;let et=Ce.buffer,re=Ce.type,me=Ce.bytesPerElement,Ee=re===i.INT||re===i.UNSIGNED_INT||ze.gpuType===_c;if(ze.isInterleavedBufferAttribute){let Ae=ze.data,Oe=Ae.stride,$e=ze.offset;if(Ae.isInstancedInterleavedBuffer){for(let Ie=0;Ie<j.locationSize;Ie++)p(j.location+Ie,Ae.meshPerAttribute);b.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=Ae.meshPerAttribute*Ae.count)}else for(let Ie=0;Ie<j.locationSize;Ie++)m(j.location+Ie);i.bindBuffer(i.ARRAY_BUFFER,et);for(let Ie=0;Ie<j.locationSize;Ie++)R(j.location+Ie,Te/j.locationSize,re,se,Oe*me,($e+Te/j.locationSize*Ie)*me,Ee)}else{if(ze.isInstancedBufferAttribute){for(let Ae=0;Ae<j.locationSize;Ae++)p(j.location+Ae,ze.meshPerAttribute);b.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=ze.meshPerAttribute*ze.count)}else for(let Ae=0;Ae<j.locationSize;Ae++)m(j.location+Ae);i.bindBuffer(i.ARRAY_BUFFER,et);for(let Ae=0;Ae<j.locationSize;Ae++)R(j.location+Ae,Te/j.locationSize,re,se,Te*me,Te/j.locationSize*Ae*me,Ee)}}else if(q!==void 0){let se=q[K];if(se!==void 0)switch(se.length){case 2:i.vertexAttrib2fv(j.location,se);break;case 3:i.vertexAttrib3fv(j.location,se);break;case 4:i.vertexAttrib4fv(j.location,se);break;default:i.vertexAttrib1fv(j.location,se)}}}}I()}function B(){U();for(let b in n){let L=n[b];for(let G in L){let O=L[G];for(let Q in O)d(O[Q].object),delete O[Q];delete L[G]}delete n[b]}}function N(b){if(n[b.id]===void 0)return;let L=n[b.id];for(let G in L){let O=L[G];for(let Q in O)d(O[Q].object),delete O[Q];delete L[G]}delete n[b.id]}function P(b){for(let L in n){let G=n[L];if(G[b.id]===void 0)continue;let O=G[b.id];for(let Q in O)d(O[Q].object),delete O[Q];delete G[b.id]}}function U(){S(),o=!0,r!==s&&(r=s,c(r.object))}function S(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:U,resetDefaultState:S,dispose:B,releaseStatesOfGeometry:N,releaseStatesOfProgram:P,initAttributes:_,enableAttribute:m,disableUnusedAttributes:I}}function Zg(i,e,t){let n;function s(c){n=c}function r(c,d){i.drawArrays(n,c,d),t.update(d,n,1)}function o(c,d,h){h!==0&&(i.drawArraysInstanced(n,c,d,h),t.update(d,n,h))}function a(c,d,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,d,0,h);let v=0;for(let x=0;x<h;x++)v+=d[x];t.update(v,n,1)}function l(c,d,h,f){if(h===0)return;let v=e.get("WEBGL_multi_draw");if(v===null)for(let x=0;x<c.length;x++)o(c[x],d[x],f[x]);else{v.multiDrawArraysInstancedWEBGL(n,c,0,d,0,f,0,h);let x=0;for(let _=0;_<h;_++)x+=d[_]*f[_];t.update(x,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function Yg(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let P=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(P.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(P){return!(P!==Sn&&n.convert(P)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(P){let U=P===ps&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(P!==Dn&&n.convert(P)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&P!==ai&&!U)}function l(P){if(P==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";P="mediump"}return P==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",d=l(c);d!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);let h=t.logarithmicDepthBuffer===!0,f=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),v=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),I=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),R=i.getParameter(i.MAX_VARYING_VECTORS),A=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),B=x>0,N=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:h,reverseDepthBuffer:f,maxTextures:v,maxVertexTextures:x,maxTextureSize:_,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:I,maxVaryings:R,maxFragmentUniforms:A,vertexTextures:B,maxSamples:N}}function qg(i){let e=this,t=null,n=0,s=!1,r=!1,o=new Kn,a=new vt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){let v=h.length!==0||f||n!==0||s;return s=f,n=h.length,v},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,f){t=d(h,f,0)},this.setState=function(h,f,v){let x=h.clippingPlanes,_=h.clipIntersection,m=h.clipShadows,p=i.get(h);if(!s||x===null||x.length===0||r&&!m)r?d(null):c();else{let I=r?0:n,R=I*4,A=p.clippingState||null;l.value=A,A=d(x,f,R,v);for(let B=0;B!==R;++B)A[B]=t[B];p.clippingState=A,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=I}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function d(h,f,v,x){let _=h!==null?h.length:0,m=null;if(_!==0){if(m=l.value,x!==!0||m===null){let p=v+_*4,I=f.matrixWorldInverse;a.getNormalMatrix(I),(m===null||m.length<p)&&(m=new Float32Array(p));for(let R=0,A=v;R!==_;++R,A+=4)o.copy(h[R]).applyMatrix4(I,a),o.normal.toArray(m,A),m[A+3]=o.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,m}}function $g(i){let e=new WeakMap;function t(o,a){return a===dl?o.mapping=qs:a===hl&&(o.mapping=$s),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===dl||a===hl)if(e.has(o)){let l=e.get(o).texture;return t(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new Xl(l.height);return c.fromEquirectangularTexture(i,o),e.set(o,c),o.addEventListener("dispose",s),t(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=e.get(a);l!==void 0&&(e.delete(a),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var tr=class extends Va{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=d*this.view.offsetY,l=a-d*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Hs=4,Ju=[.125,.215,.35,.446,.526,.582],rs=20,$o=new tr,Qu=new Et,Ko=null,Jo=0,Qo=0,el=!1,ns=(1+Math.sqrt(5))/2,Os=1/ns,ed=[new ce(-ns,Os,0),new ce(ns,Os,0),new ce(-Os,0,ns),new ce(Os,0,ns),new ce(0,ns,-Os),new ce(0,ns,Os),new ce(-1,1,-1),new ce(1,1,-1),new ce(-1,1,1),new ce(1,1,1)],Wa=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100){Ko=this._renderer.getRenderTarget(),Jo=this._renderer.getActiveCubeFace(),Qo=this._renderer.getActiveMipmapLevel(),el=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,n,s,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=id(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=nd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Ko,Jo,Qo),this._renderer.xr.enabled=el,e.scissorTest=!1,Ma(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===qs||e.mapping===$s?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Ko=this._renderer.getRenderTarget(),Jo=this._renderer.getActiveCubeFace(),Qo=this._renderer.getActiveMipmapLevel(),el=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Ln,minFilter:Ln,generateMipmaps:!1,type:ps,format:Sn,colorSpace:rr,depthBuffer:!1},s=td(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=td(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Kg(r)),this._blurMaterial=Jg(r,e,t)}return s}_compileMaterial(e){let t=new an(this._lodPlanes[0],e);this._renderer.compile(t,$o)}_sceneToCubeUV(e,t,n,s){let a=new gn(90,1,t,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],d=this._renderer,h=d.autoClear,f=d.toneMapping;d.getClearColor(Qu),d.toneMapping=Ui,d.autoClear=!1;let v=new Fa({name:"PMREM.Background",side:En,depthWrite:!1,depthTest:!1}),x=new an(new us,v),_=!1,m=e.background;m?m.isColor&&(v.color.copy(m),e.background=null,_=!0):(v.color.copy(Qu),_=!0);for(let p=0;p<6;p++){let I=p%3;I===0?(a.up.set(0,l[p],0),a.lookAt(c[p],0,0)):I===1?(a.up.set(0,0,l[p]),a.lookAt(0,c[p],0)):(a.up.set(0,l[p],0),a.lookAt(0,0,c[p]));let R=this._cubeSize;Ma(s,I*R,p>2?R:0,R,R),d.setRenderTarget(s),_&&d.render(x,a),d.render(e,a)}x.geometry.dispose(),x.material.dispose(),d.toneMapping=f,d.autoClear=h,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===qs||e.mapping===$s;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=id()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=nd());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new an(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;let l=this._cubeSize;Ma(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(o,$o)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=ed[(s-r-1)%ed.length];this._blur(e,r-1,r,o,a)}t.autoClear=n}_blur(e,t,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,s,"latitudinal",r),this._halfBlur(o,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let d=3,h=new an(this._lodPlanes[s],c),f=c.uniforms,v=this._sizeLods[n]-1,x=isFinite(r)?Math.PI/(2*v):2*Math.PI/(2*rs-1),_=r/x,m=isFinite(r)?1+Math.floor(d*_):rs;m>rs&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${rs}`);let p=[],I=0;for(let P=0;P<rs;++P){let U=P/_,S=Math.exp(-U*U/2);p.push(S),P===0?I+=S:P<m&&(I+=2*S)}for(let P=0;P<p.length;P++)p[P]=p[P]/I;f.envMap.value=e.texture,f.samples.value=m,f.weights.value=p,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:R}=this;f.dTheta.value=x,f.mipInt.value=R-n;let A=this._sizeLods[s],B=3*A*(s>R-Hs?s-R+Hs:0),N=4*(this._cubeSize-A);Ma(t,B,N,3*A,2*A),l.setRenderTarget(t),l.render(h,$o)}};function Kg(i){let e=[],t=[],n=[],s=i,r=i-Hs+1+Ju.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);t.push(a);let l=1/a;o>i-Hs?l=Ju[o-i+Hs-1]:o===0&&(l=0),n.push(l);let c=1/(a-2),d=-c,h=1+c,f=[d,d,h,d,h,h,d,d,h,h,d,h],v=6,x=6,_=3,m=2,p=1,I=new Float32Array(_*x*v),R=new Float32Array(m*x*v),A=new Float32Array(p*x*v);for(let N=0;N<v;N++){let P=N%3*2/3-1,U=N>2?0:-1,S=[P,U,0,P+2/3,U,0,P+2/3,U+1,0,P,U,0,P+2/3,U+1,0,P,U+1,0];I.set(S,_*x*N),R.set(f,m*x*N);let b=[N,N,N,N,N,N];A.set(b,p*x*N)}let B=new Hn;B.setAttribute("position",new Gt(I,_)),B.setAttribute("uv",new Gt(R,m)),B.setAttribute("faceIndex",new Gt(A,p)),e.push(B),s>Hs&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function td(i,e,t){let n=new yn(i,e,t);return n.texture.mapping=Qa,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ma(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function Jg(i,e,t){let n=new Float32Array(rs),s=new ce(0,1,0);return new ln({name:"SphericalGaussianBlur",defines:{n:rs,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:kc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Di,depthTest:!1,depthWrite:!1})}function nd(){return new ln({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:kc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Di,depthTest:!1,depthWrite:!1})}function id(){return new ln({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:kc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Di,depthTest:!1,depthWrite:!1})}function kc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Qg(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){let l=a.mapping,c=l===dl||l===hl,d=l===qs||l===$s;if(c||d){let h=e.get(a),f=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return t===null&&(t=new Wa(i)),h=c?t.fromEquirectangular(a,h):t.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,e.set(a,h),h.texture;if(h!==void 0)return h.texture;{let v=a.image;return c&&v&&v.height>0||d&&v&&s(v)?(t===null&&(t=new Wa(i)),h=c?t.fromEquirectangular(a):t.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,e.set(a,h),a.addEventListener("dispose",r),h.texture):null}}}return a}function s(a){let l=0,c=6;for(let d=0;d<c;d++)a[d]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function e0(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Ar("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function t0(i,e,t,n){let s={},r=new WeakMap;function o(h){let f=h.target;f.index!==null&&e.remove(f.index);for(let x in f.attributes)e.remove(f.attributes[x]);for(let x in f.morphAttributes){let _=f.morphAttributes[x];for(let m=0,p=_.length;m<p;m++)e.remove(_[m])}f.removeEventListener("dispose",o),delete s[f.id];let v=r.get(f);v&&(e.remove(v),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function a(h,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,t.memory.geometries++),f}function l(h){let f=h.attributes;for(let x in f)e.update(f[x],i.ARRAY_BUFFER);let v=h.morphAttributes;for(let x in v){let _=v[x];for(let m=0,p=_.length;m<p;m++)e.update(_[m],i.ARRAY_BUFFER)}}function c(h){let f=[],v=h.index,x=h.attributes.position,_=0;if(v!==null){let I=v.array;_=v.version;for(let R=0,A=I.length;R<A;R+=3){let B=I[R+0],N=I[R+1],P=I[R+2];f.push(B,N,N,P,P,B)}}else if(x!==void 0){let I=x.array;_=x.version;for(let R=0,A=I.length/3-1;R<A;R+=3){let B=R+0,N=R+1,P=R+2;f.push(B,N,N,P,P,B)}}else return;let m=new(Hd(f)?Ba:Oa)(f,1);m.version=_;let p=r.get(h);p&&e.remove(p),r.set(h,m)}function d(h){let f=r.get(h);if(f){let v=h.index;v!==null&&f.version<v.version&&c(h)}else c(h);return r.get(h)}return{get:a,update:l,getWireframeAttribute:d}}function n0(i,e,t){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function l(f,v){i.drawElements(n,v,r,f*o),t.update(v,n,1)}function c(f,v,x){x!==0&&(i.drawElementsInstanced(n,v,r,f*o,x),t.update(v,n,x))}function d(f,v,x){if(x===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,v,0,r,f,0,x);let m=0;for(let p=0;p<x;p++)m+=v[p];t.update(m,n,1)}function h(f,v,x,_){if(x===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<f.length;p++)c(f[p]/o,v[p],_[p]);else{m.multiDrawElementsInstancedWEBGL(n,v,0,r,f,0,_,0,x);let p=0;for(let I=0;I<x;I++)p+=v[I]*_[I];t.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=d,this.renderMultiDrawInstances=h}function i0(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function s0(i,e,t){let n=new WeakMap,s=new Bt;function r(o,a,l){let c=o.morphTargetInfluences,d=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=d!==void 0?d.length:0,f=n.get(a);if(f===void 0||f.count!==h){let S=function(){P.dispose(),n.delete(a),a.removeEventListener("dispose",S)};f!==void 0&&f.texture.dispose();let v=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],I=a.morphAttributes.color||[],R=0;v===!0&&(R=1),x===!0&&(R=2),_===!0&&(R=3);let A=a.attributes.position.count*R,B=1;A>e.maxTextureSize&&(B=Math.ceil(A/e.maxTextureSize),A=e.maxTextureSize);let N=new Float32Array(A*B*4*h),P=new Na(N,A,B,h);P.type=ai,P.needsUpdate=!0;let U=R*4;for(let b=0;b<h;b++){let L=m[b],G=p[b],O=I[b],Q=A*B*4*b;for(let ae=0;ae<L.count;ae++){let q=ae*U;v===!0&&(s.fromBufferAttribute(L,ae),N[Q+q+0]=s.x,N[Q+q+1]=s.y,N[Q+q+2]=s.z,N[Q+q+3]=0),x===!0&&(s.fromBufferAttribute(G,ae),N[Q+q+4]=s.x,N[Q+q+5]=s.y,N[Q+q+6]=s.z,N[Q+q+7]=0),_===!0&&(s.fromBufferAttribute(O,ae),N[Q+q+8]=s.x,N[Q+q+9]=s.y,N[Q+q+10]=s.z,N[Q+q+11]=O.itemSize===4?s.w:1)}}f={count:h,texture:P,size:new kt(A,B)},n.set(a,f),a.addEventListener("dispose",S)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let v=0;for(let _=0;_<c.length;_++)v+=c[_];let x=a.morphTargetsRelative?1:1-v;l.getUniforms().setValue(i,"morphTargetBaseInfluence",x),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function r0(i,e,t,n){let s=new WeakMap;function r(l){let c=n.render.frame,d=l.geometry,h=e.get(l,d);if(s.get(h)!==c&&(e.update(h),s.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return h}function o(){s=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:o}}var ja=class extends Un{constructor(e,t,n,s,r,o,a,l,c,d=js){if(d!==js&&d!==Js)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&d===js&&(n=ls),n===void 0&&d===Js&&(n=Ks),super(null,s,r,o,a,l,d,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=a!==void 0?a:pn,this.minFilter=l!==void 0?l:pn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Xd=new Un,sd=new ja(1,1),Zd=new Na,Yd=new Wl,qd=new Ha,rd=[],ad=[],od=new Float32Array(16),ld=new Float32Array(9),cd=new Float32Array(4);function or(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=rd[s];if(r===void 0&&(r=new Float32Array(s),rd[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function nn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function sn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function to(i,e){let t=ad[e];t===void 0&&(t=new Int32Array(e),ad[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function a0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function o0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(nn(t,e))return;i.uniform2fv(this.addr,e),sn(t,e)}}function l0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(nn(t,e))return;i.uniform3fv(this.addr,e),sn(t,e)}}function c0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(nn(t,e))return;i.uniform4fv(this.addr,e),sn(t,e)}}function u0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(nn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),sn(t,e)}else{if(nn(t,n))return;cd.set(n),i.uniformMatrix2fv(this.addr,!1,cd),sn(t,n)}}function d0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(nn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),sn(t,e)}else{if(nn(t,n))return;ld.set(n),i.uniformMatrix3fv(this.addr,!1,ld),sn(t,n)}}function h0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(nn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),sn(t,e)}else{if(nn(t,n))return;od.set(n),i.uniformMatrix4fv(this.addr,!1,od),sn(t,n)}}function p0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function f0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(nn(t,e))return;i.uniform2iv(this.addr,e),sn(t,e)}}function m0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(nn(t,e))return;i.uniform3iv(this.addr,e),sn(t,e)}}function v0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(nn(t,e))return;i.uniform4iv(this.addr,e),sn(t,e)}}function g0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function y0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(nn(t,e))return;i.uniform2uiv(this.addr,e),sn(t,e)}}function x0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(nn(t,e))return;i.uniform3uiv(this.addr,e),sn(t,e)}}function _0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(nn(t,e))return;i.uniform4uiv(this.addr,e),sn(t,e)}}function M0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(sd.compareFunction=Bd,r=sd):r=Xd,t.setTexture2D(e||r,s)}function b0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Yd,s)}function S0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||qd,s)}function E0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Zd,s)}function w0(i){switch(i){case 5126:return a0;case 35664:return o0;case 35665:return l0;case 35666:return c0;case 35674:return u0;case 35675:return d0;case 35676:return h0;case 5124:case 35670:return p0;case 35667:case 35671:return f0;case 35668:case 35672:return m0;case 35669:case 35673:return v0;case 5125:return g0;case 36294:return y0;case 36295:return x0;case 36296:return _0;case 35678:case 36198:case 36298:case 36306:case 35682:return M0;case 35679:case 36299:case 36307:return b0;case 35680:case 36300:case 36308:case 36293:return S0;case 36289:case 36303:case 36311:case 36292:return E0}}function T0(i,e){i.uniform1fv(this.addr,e)}function A0(i,e){let t=or(e,this.size,2);i.uniform2fv(this.addr,t)}function k0(i,e){let t=or(e,this.size,3);i.uniform3fv(this.addr,t)}function z0(i,e){let t=or(e,this.size,4);i.uniform4fv(this.addr,t)}function C0(i,e){let t=or(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function R0(i,e){let t=or(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function P0(i,e){let t=or(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function I0(i,e){i.uniform1iv(this.addr,e)}function L0(i,e){i.uniform2iv(this.addr,e)}function D0(i,e){i.uniform3iv(this.addr,e)}function U0(i,e){i.uniform4iv(this.addr,e)}function N0(i,e){i.uniform1uiv(this.addr,e)}function F0(i,e){i.uniform2uiv(this.addr,e)}function O0(i,e){i.uniform3uiv(this.addr,e)}function B0(i,e){i.uniform4uiv(this.addr,e)}function V0(i,e,t){let n=this.cache,s=e.length,r=to(t,s);nn(n,r)||(i.uniform1iv(this.addr,r),sn(n,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||Xd,r[o])}function H0(i,e,t){let n=this.cache,s=e.length,r=to(t,s);nn(n,r)||(i.uniform1iv(this.addr,r),sn(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Yd,r[o])}function G0(i,e,t){let n=this.cache,s=e.length,r=to(t,s);nn(n,r)||(i.uniform1iv(this.addr,r),sn(n,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||qd,r[o])}function W0(i,e,t){let n=this.cache,s=e.length,r=to(t,s);nn(n,r)||(i.uniform1iv(this.addr,r),sn(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Zd,r[o])}function j0(i){switch(i){case 5126:return T0;case 35664:return A0;case 35665:return k0;case 35666:return z0;case 35674:return C0;case 35675:return R0;case 35676:return P0;case 5124:case 35670:return I0;case 35667:case 35671:return L0;case 35668:case 35672:return D0;case 35669:case 35673:return U0;case 5125:return N0;case 36294:return F0;case 36295:return O0;case 36296:return B0;case 35678:case 36198:case 36298:case 36306:case 35682:return V0;case 35679:case 36299:case 36307:return H0;case 35680:case 36300:case 36308:case 36293:return G0;case 36289:case 36303:case 36311:case 36292:return W0}}var Zl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=w0(t.type)}},Yl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=j0(t.type)}},ql=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},tl=/(\w+)(\])?(\[|\.)?/g;function ud(i,e){i.seq.push(e),i.map[e.id]=e}function X0(i,e,t){let n=i.name,s=n.length;for(tl.lastIndex=0;;){let r=tl.exec(n),o=tl.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){ud(t,c===void 0?new Zl(a,i,e):new Yl(a,i,e));break}else{let h=t.map[a];h===void 0&&(h=new ql(a),ud(t,h)),t=h}}}var Zs=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);X0(r,o,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function dd(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Z0=37297,Y0=0;function q0(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var hd=new vt;function $0(i){wt._getMatrix(hd,wt.workingColorSpace,i);let e=`mat3( ${hd.elements.map(t=>t.toFixed(4))} )`;switch(wt.getTransfer(i)){case eo:return[e,"LinearTransferOETF"];case Pt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function pd(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+q0(i.getShaderSource(e),o)}else return s}function K0(i,e){let t=$0(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function J0(i,e){let t;switch(e){case of:t="Linear";break;case lf:t="Reinhard";break;case cf:t="Cineon";break;case uf:t="ACESFilmic";break;case hf:t="AgX";break;case pf:t="Neutral";break;case df:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var ba=new ce;function Q0(){wt.getLuminanceCoefficients(ba);let i=ba.x.toFixed(4),e=ba.y.toFixed(4),t=ba.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function ey(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(kr).join(`
`)}function ty(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function ny(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function kr(i){return i!==""}function fd(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function md(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var iy=/^[ \t]*#include +<([\w\d./]+)>/gm;function $l(i){return i.replace(iy,ry)}var sy=new Map;function ry(i,e){let t=yt[e];if(t===void 0){let n=sy.get(e);if(n!==void 0)t=yt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return $l(t)}var ay=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function vd(i){return i.replace(ay,oy)}function oy(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function gd(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function ly(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===kd?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===Hp?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===gi&&(e="SHADOWMAP_TYPE_VSM"),e}function cy(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case qs:case $s:e="ENVMAP_TYPE_CUBE";break;case Qa:e="ENVMAP_TYPE_CUBE_UV";break}return e}function uy(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case $s:e="ENVMAP_MODE_REFRACTION";break}return e}function dy(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case zd:e="ENVMAP_BLENDING_MULTIPLY";break;case rf:e="ENVMAP_BLENDING_MIX";break;case af:e="ENVMAP_BLENDING_ADD";break}return e}function hy(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:n,maxMip:t}}function py(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=ly(t),c=cy(t),d=uy(t),h=dy(t),f=hy(t),v=ey(t),x=ty(r),_=s.createProgram(),m,p,I=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x].filter(kr).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x].filter(kr).join(`
`),p.length>0&&(p+=`
`)):(m=[gd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(kr).join(`
`),p=[gd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+d:"",t.envMap?"#define "+h:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ui?"#define TONE_MAPPING":"",t.toneMapping!==Ui?yt.tonemapping_pars_fragment:"",t.toneMapping!==Ui?J0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",yt.colorspace_pars_fragment,K0("linearToOutputTexel",t.outputColorSpace),Q0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(kr).join(`
`)),o=$l(o),o=fd(o,t),o=md(o,t),a=$l(a),a=fd(a,t),a=md(a,t),o=vd(o),a=vd(a),t.isRawShaderMaterial!==!0&&(I=`#version 300 es
`,m=[v,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",t.glslVersion===Cu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Cu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let R=I+m+o,A=I+p+a,B=dd(s,s.VERTEX_SHADER,R),N=dd(s,s.FRAGMENT_SHADER,A);s.attachShader(_,B),s.attachShader(_,N),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function P(L){if(i.debug.checkShaderErrors){let G=s.getProgramInfoLog(_).trim(),O=s.getShaderInfoLog(B).trim(),Q=s.getShaderInfoLog(N).trim(),ae=!0,q=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(ae=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,B,N);else{let K=pd(s,B,"vertex"),j=pd(s,N,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+G+`
`+K+`
`+j)}else G!==""?console.warn("THREE.WebGLProgram: Program Info Log:",G):(O===""||Q==="")&&(q=!1);q&&(L.diagnostics={runnable:ae,programLog:G,vertexShader:{log:O,prefix:m},fragmentShader:{log:Q,prefix:p}})}s.deleteShader(B),s.deleteShader(N),U=new Zs(s,_),S=ny(s,_)}let U;this.getUniforms=function(){return U===void 0&&P(this),U};let S;this.getAttributes=function(){return S===void 0&&P(this),S};let b=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(_,Z0)),b},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Y0++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=B,this.fragmentShader=N,this}var fy=0,Kl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Jl(e),t.set(e,n)),n}},Jl=class{constructor(e){this.id=fy++,this.code=e,this.usedTimes=0}};function my(i,e,t,n,s,r,o){let a=new Dr,l=new Kl,c=new Set,d=[],h=s.logarithmicDepthBuffer,f=s.vertexTextures,v=s.precision,x={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(S){return c.add(S),S===0?"uv":`uv${S}`}function m(S,b,L,G,O){let Q=G.fog,ae=O.geometry,q=S.isMeshStandardMaterial?G.environment:null,K=(S.isMeshStandardMaterial?t:e).get(S.envMap||q),j=K&&K.mapping===Qa?K.image.height:null,ze=x[S.type];S.precision!==null&&(v=s.getMaxPrecision(S.precision),v!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",v,"instead."));let se=ae.morphAttributes.position||ae.morphAttributes.normal||ae.morphAttributes.color,Te=se!==void 0?se.length:0,Ce=0;ae.morphAttributes.position!==void 0&&(Ce=1),ae.morphAttributes.normal!==void 0&&(Ce=2),ae.morphAttributes.color!==void 0&&(Ce=3);let et,re,me,Ee;if(ze){let ge=ri[ze];et=ge.vertexShader,re=ge.fragmentShader}else et=S.vertexShader,re=S.fragmentShader,l.update(S),me=l.getVertexShaderID(S),Ee=l.getFragmentShaderID(S);let Ae=i.getRenderTarget(),Oe=i.state.buffers.depth.getReversed(),$e=O.isInstancedMesh===!0,Ie=O.isBatchedMesh===!0,Je=!!S.map,Be=!!S.matcap,Ge=!!K,X=!!S.aoMap,Ke=!!S.lightMap,Re=!!S.bumpMap,he=!!S.normalMap,de=!!S.displacementMap,fe=!!S.emissiveMap,ve=!!S.metalnessMap,E=!!S.roughnessMap,y=S.anisotropy>0,D=S.clearcoat>0,ee=S.dispersion>0,oe=S.iridescence>0,le=S.sheen>0,H=S.transmission>0,$=y&&!!S.anisotropyMap,te=D&&!!S.clearcoatMap,pe=D&&!!S.clearcoatNormalMap,J=D&&!!S.clearcoatRoughnessMap,be=oe&&!!S.iridescenceMap,ye=oe&&!!S.iridescenceThicknessMap,Se=le&&!!S.sheenColorMap,Ue=le&&!!S.sheenRoughnessMap,We=!!S.specularMap,Le=!!S.specularColorMap,Fe=!!S.specularIntensityMap,Y=H&&!!S.transmissionMap,Pe=H&&!!S.thicknessMap,W=!!S.gradientMap,ie=!!S.alphaMap,ue=S.alphaTest>0,xe=!!S.alphaHash,De=!!S.extensions,Xe=Ui;S.toneMapped&&(Ae===null||Ae.isXRRenderTarget===!0)&&(Xe=i.toneMapping);let Z={shaderID:ze,shaderType:S.type,shaderName:S.name,vertexShader:et,fragmentShader:re,defines:S.defines,customVertexShaderID:me,customFragmentShaderID:Ee,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:v,batching:Ie,batchingColor:Ie&&O._colorsTexture!==null,instancing:$e,instancingColor:$e&&O.instanceColor!==null,instancingMorph:$e&&O.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:Ae===null?i.outputColorSpace:Ae.isXRRenderTarget===!0?Ae.texture.colorSpace:rr,alphaToCoverage:!!S.alphaToCoverage,map:Je,matcap:Be,envMap:Ge,envMapMode:Ge&&K.mapping,envMapCubeUVHeight:j,aoMap:X,lightMap:Ke,bumpMap:Re,normalMap:he,displacementMap:f&&de,emissiveMap:fe,normalMapObjectSpace:he&&S.normalMapType===yf,normalMapTangentSpace:he&&S.normalMapType===gf,metalnessMap:ve,roughnessMap:E,anisotropy:y,anisotropyMap:$,clearcoat:D,clearcoatMap:te,clearcoatNormalMap:pe,clearcoatRoughnessMap:J,dispersion:ee,iridescence:oe,iridescenceMap:be,iridescenceThicknessMap:ye,sheen:le,sheenColorMap:Se,sheenRoughnessMap:Ue,specularMap:We,specularColorMap:Le,specularIntensityMap:Fe,transmission:H,transmissionMap:Y,thicknessMap:Pe,gradientMap:W,opaque:S.transparent===!1&&S.blending===Ws&&S.alphaToCoverage===!1,alphaMap:ie,alphaTest:ue,alphaHash:xe,combine:S.combine,mapUv:Je&&_(S.map.channel),aoMapUv:X&&_(S.aoMap.channel),lightMapUv:Ke&&_(S.lightMap.channel),bumpMapUv:Re&&_(S.bumpMap.channel),normalMapUv:he&&_(S.normalMap.channel),displacementMapUv:de&&_(S.displacementMap.channel),emissiveMapUv:fe&&_(S.emissiveMap.channel),metalnessMapUv:ve&&_(S.metalnessMap.channel),roughnessMapUv:E&&_(S.roughnessMap.channel),anisotropyMapUv:$&&_(S.anisotropyMap.channel),clearcoatMapUv:te&&_(S.clearcoatMap.channel),clearcoatNormalMapUv:pe&&_(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:J&&_(S.clearcoatRoughnessMap.channel),iridescenceMapUv:be&&_(S.iridescenceMap.channel),iridescenceThicknessMapUv:ye&&_(S.iridescenceThicknessMap.channel),sheenColorMapUv:Se&&_(S.sheenColorMap.channel),sheenRoughnessMapUv:Ue&&_(S.sheenRoughnessMap.channel),specularMapUv:We&&_(S.specularMap.channel),specularColorMapUv:Le&&_(S.specularColorMap.channel),specularIntensityMapUv:Fe&&_(S.specularIntensityMap.channel),transmissionMapUv:Y&&_(S.transmissionMap.channel),thicknessMapUv:Pe&&_(S.thicknessMap.channel),alphaMapUv:ie&&_(S.alphaMap.channel),vertexTangents:!!ae.attributes.tangent&&(he||y),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!ae.attributes.color&&ae.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!ae.attributes.uv&&(Je||ie),fog:!!Q,useFog:S.fog===!0,fogExp2:!!Q&&Q.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:Oe,skinning:O.isSkinnedMesh===!0,morphTargets:ae.morphAttributes.position!==void 0,morphNormals:ae.morphAttributes.normal!==void 0,morphColors:ae.morphAttributes.color!==void 0,morphTargetsCount:Te,morphTextureStride:Ce,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:S.dithering,shadowMapEnabled:i.shadowMap.enabled&&L.length>0,shadowMapType:i.shadowMap.type,toneMapping:Xe,decodeVideoTexture:Je&&S.map.isVideoTexture===!0&&wt.getTransfer(S.map.colorSpace)===Pt,decodeVideoTextureEmissive:fe&&S.emissiveMap.isVideoTexture===!0&&wt.getTransfer(S.emissiveMap.colorSpace)===Pt,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===yi,flipSided:S.side===En,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:De&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(De&&S.extensions.multiDraw===!0||Ie)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return Z.vertexUv1s=c.has(1),Z.vertexUv2s=c.has(2),Z.vertexUv3s=c.has(3),c.clear(),Z}function p(S){let b=[];if(S.shaderID?b.push(S.shaderID):(b.push(S.customVertexShaderID),b.push(S.customFragmentShaderID)),S.defines!==void 0)for(let L in S.defines)b.push(L),b.push(S.defines[L]);return S.isRawShaderMaterial===!1&&(I(b,S),R(b,S),b.push(i.outputColorSpace)),b.push(S.customProgramCacheKey),b.join()}function I(S,b){S.push(b.precision),S.push(b.outputColorSpace),S.push(b.envMapMode),S.push(b.envMapCubeUVHeight),S.push(b.mapUv),S.push(b.alphaMapUv),S.push(b.lightMapUv),S.push(b.aoMapUv),S.push(b.bumpMapUv),S.push(b.normalMapUv),S.push(b.displacementMapUv),S.push(b.emissiveMapUv),S.push(b.metalnessMapUv),S.push(b.roughnessMapUv),S.push(b.anisotropyMapUv),S.push(b.clearcoatMapUv),S.push(b.clearcoatNormalMapUv),S.push(b.clearcoatRoughnessMapUv),S.push(b.iridescenceMapUv),S.push(b.iridescenceThicknessMapUv),S.push(b.sheenColorMapUv),S.push(b.sheenRoughnessMapUv),S.push(b.specularMapUv),S.push(b.specularColorMapUv),S.push(b.specularIntensityMapUv),S.push(b.transmissionMapUv),S.push(b.thicknessMapUv),S.push(b.combine),S.push(b.fogExp2),S.push(b.sizeAttenuation),S.push(b.morphTargetsCount),S.push(b.morphAttributeCount),S.push(b.numDirLights),S.push(b.numPointLights),S.push(b.numSpotLights),S.push(b.numSpotLightMaps),S.push(b.numHemiLights),S.push(b.numRectAreaLights),S.push(b.numDirLightShadows),S.push(b.numPointLightShadows),S.push(b.numSpotLightShadows),S.push(b.numSpotLightShadowsWithMaps),S.push(b.numLightProbes),S.push(b.shadowMapType),S.push(b.toneMapping),S.push(b.numClippingPlanes),S.push(b.numClipIntersection),S.push(b.depthPacking)}function R(S,b){a.disableAll(),b.supportsVertexTextures&&a.enable(0),b.instancing&&a.enable(1),b.instancingColor&&a.enable(2),b.instancingMorph&&a.enable(3),b.matcap&&a.enable(4),b.envMap&&a.enable(5),b.normalMapObjectSpace&&a.enable(6),b.normalMapTangentSpace&&a.enable(7),b.clearcoat&&a.enable(8),b.iridescence&&a.enable(9),b.alphaTest&&a.enable(10),b.vertexColors&&a.enable(11),b.vertexAlphas&&a.enable(12),b.vertexUv1s&&a.enable(13),b.vertexUv2s&&a.enable(14),b.vertexUv3s&&a.enable(15),b.vertexTangents&&a.enable(16),b.anisotropy&&a.enable(17),b.alphaHash&&a.enable(18),b.batching&&a.enable(19),b.dispersion&&a.enable(20),b.batchingColor&&a.enable(21),S.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reverseDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),S.push(a.mask)}function A(S){let b=x[S.type],L;if(b){let G=ri[b];L=rm.clone(G.uniforms)}else L=S.uniforms;return L}function B(S,b){let L;for(let G=0,O=d.length;G<O;G++){let Q=d[G];if(Q.cacheKey===b){L=Q,++L.usedTimes;break}}return L===void 0&&(L=new py(i,b,S,r),d.push(L)),L}function N(S){if(--S.usedTimes===0){let b=d.indexOf(S);d[b]=d[d.length-1],d.pop(),S.destroy()}}function P(S){l.remove(S)}function U(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:A,acquireProgram:B,releaseProgram:N,releaseShaderCache:P,programs:d,dispose:U}}function vy(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function gy(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function yd(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function xd(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(h,f,v,x,_,m){let p=i[e];return p===void 0?(p={id:h.id,object:h,geometry:f,material:v,groupOrder:x,renderOrder:h.renderOrder,z:_,group:m},i[e]=p):(p.id=h.id,p.object=h,p.geometry=f,p.material=v,p.groupOrder=x,p.renderOrder=h.renderOrder,p.z=_,p.group=m),e++,p}function a(h,f,v,x,_,m){let p=o(h,f,v,x,_,m);v.transmission>0?n.push(p):v.transparent===!0?s.push(p):t.push(p)}function l(h,f,v,x,_,m){let p=o(h,f,v,x,_,m);v.transmission>0?n.unshift(p):v.transparent===!0?s.unshift(p):t.unshift(p)}function c(h,f){t.length>1&&t.sort(h||gy),n.length>1&&n.sort(f||yd),s.length>1&&s.sort(f||yd)}function d(){for(let h=e,f=i.length;h<f;h++){let v=i[h];if(v.id===null)break;v.id=null,v.object=null,v.geometry=null,v.material=null,v.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:a,unshift:l,finish:d,sort:c}}function yy(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new xd,i.set(n,[o])):s>=r.length?(o=new xd,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function xy(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new ce,color:new Et};break;case"SpotLight":t={position:new ce,direction:new ce,color:new Et,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new ce,color:new Et,distance:0,decay:0};break;case"HemisphereLight":t={direction:new ce,skyColor:new Et,groundColor:new Et};break;case"RectAreaLight":t={color:new Et,position:new ce,halfWidth:new ce,halfHeight:new ce};break}return i[e.id]=t,t}}}function _y(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new kt};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new kt};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new kt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var My=0;function by(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Sy(i){let e=new xy,t=_y(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new ce);let s=new ce,r=new Ft,o=new Ft;function a(c){let d=0,h=0,f=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let v=0,x=0,_=0,m=0,p=0,I=0,R=0,A=0,B=0,N=0,P=0;c.sort(by);for(let S=0,b=c.length;S<b;S++){let L=c[S],G=L.color,O=L.intensity,Q=L.distance,ae=L.shadow&&L.shadow.map?L.shadow.map.texture:null;if(L.isAmbientLight)d+=G.r*O,h+=G.g*O,f+=G.b*O;else if(L.isLightProbe){for(let q=0;q<9;q++)n.probe[q].addScaledVector(L.sh.coefficients[q],O);P++}else if(L.isDirectionalLight){let q=e.get(L);if(q.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let K=L.shadow,j=t.get(L);j.shadowIntensity=K.intensity,j.shadowBias=K.bias,j.shadowNormalBias=K.normalBias,j.shadowRadius=K.radius,j.shadowMapSize=K.mapSize,n.directionalShadow[v]=j,n.directionalShadowMap[v]=ae,n.directionalShadowMatrix[v]=L.shadow.matrix,I++}n.directional[v]=q,v++}else if(L.isSpotLight){let q=e.get(L);q.position.setFromMatrixPosition(L.matrixWorld),q.color.copy(G).multiplyScalar(O),q.distance=Q,q.coneCos=Math.cos(L.angle),q.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),q.decay=L.decay,n.spot[_]=q;let K=L.shadow;if(L.map&&(n.spotLightMap[B]=L.map,B++,K.updateMatrices(L),L.castShadow&&N++),n.spotLightMatrix[_]=K.matrix,L.castShadow){let j=t.get(L);j.shadowIntensity=K.intensity,j.shadowBias=K.bias,j.shadowNormalBias=K.normalBias,j.shadowRadius=K.radius,j.shadowMapSize=K.mapSize,n.spotShadow[_]=j,n.spotShadowMap[_]=ae,A++}_++}else if(L.isRectAreaLight){let q=e.get(L);q.color.copy(G).multiplyScalar(O),q.halfWidth.set(L.width*.5,0,0),q.halfHeight.set(0,L.height*.5,0),n.rectArea[m]=q,m++}else if(L.isPointLight){let q=e.get(L);if(q.color.copy(L.color).multiplyScalar(L.intensity),q.distance=L.distance,q.decay=L.decay,L.castShadow){let K=L.shadow,j=t.get(L);j.shadowIntensity=K.intensity,j.shadowBias=K.bias,j.shadowNormalBias=K.normalBias,j.shadowRadius=K.radius,j.shadowMapSize=K.mapSize,j.shadowCameraNear=K.camera.near,j.shadowCameraFar=K.camera.far,n.pointShadow[x]=j,n.pointShadowMap[x]=ae,n.pointShadowMatrix[x]=L.shadow.matrix,R++}n.point[x]=q,x++}else if(L.isHemisphereLight){let q=e.get(L);q.skyColor.copy(L.color).multiplyScalar(O),q.groundColor.copy(L.groundColor).multiplyScalar(O),n.hemi[p]=q,p++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ye.LTC_FLOAT_1,n.rectAreaLTC2=Ye.LTC_FLOAT_2):(n.rectAreaLTC1=Ye.LTC_HALF_1,n.rectAreaLTC2=Ye.LTC_HALF_2)),n.ambient[0]=d,n.ambient[1]=h,n.ambient[2]=f;let U=n.hash;(U.directionalLength!==v||U.pointLength!==x||U.spotLength!==_||U.rectAreaLength!==m||U.hemiLength!==p||U.numDirectionalShadows!==I||U.numPointShadows!==R||U.numSpotShadows!==A||U.numSpotMaps!==B||U.numLightProbes!==P)&&(n.directional.length=v,n.spot.length=_,n.rectArea.length=m,n.point.length=x,n.hemi.length=p,n.directionalShadow.length=I,n.directionalShadowMap.length=I,n.pointShadow.length=R,n.pointShadowMap.length=R,n.spotShadow.length=A,n.spotShadowMap.length=A,n.directionalShadowMatrix.length=I,n.pointShadowMatrix.length=R,n.spotLightMatrix.length=A+B-N,n.spotLightMap.length=B,n.numSpotLightShadowsWithMaps=N,n.numLightProbes=P,U.directionalLength=v,U.pointLength=x,U.spotLength=_,U.rectAreaLength=m,U.hemiLength=p,U.numDirectionalShadows=I,U.numPointShadows=R,U.numSpotShadows=A,U.numSpotMaps=B,U.numLightProbes=P,n.version=My++)}function l(c,d){let h=0,f=0,v=0,x=0,_=0,m=d.matrixWorldInverse;for(let p=0,I=c.length;p<I;p++){let R=c[p];if(R.isDirectionalLight){let A=n.directional[h];A.direction.setFromMatrixPosition(R.matrixWorld),s.setFromMatrixPosition(R.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(m),h++}else if(R.isSpotLight){let A=n.spot[v];A.position.setFromMatrixPosition(R.matrixWorld),A.position.applyMatrix4(m),A.direction.setFromMatrixPosition(R.matrixWorld),s.setFromMatrixPosition(R.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(m),v++}else if(R.isRectAreaLight){let A=n.rectArea[x];A.position.setFromMatrixPosition(R.matrixWorld),A.position.applyMatrix4(m),o.identity(),r.copy(R.matrixWorld),r.premultiply(m),o.extractRotation(r),A.halfWidth.set(R.width*.5,0,0),A.halfHeight.set(0,R.height*.5,0),A.halfWidth.applyMatrix4(o),A.halfHeight.applyMatrix4(o),x++}else if(R.isPointLight){let A=n.point[f];A.position.setFromMatrixPosition(R.matrixWorld),A.position.applyMatrix4(m),f++}else if(R.isHemisphereLight){let A=n.hemi[_];A.direction.setFromMatrixPosition(R.matrixWorld),A.direction.transformDirection(m),_++}}}return{setup:a,setupView:l,state:n}}function _d(i){let e=new Sy(i),t=[],n=[];function s(d){c.camera=d,t.length=0,n.length=0}function r(d){t.push(d)}function o(d){n.push(d)}function a(){e.setup(t)}function l(d){e.setupView(t,d)}let c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function Ey(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new _d(i),e.set(s,[a])):r>=o.length?(a=new _d(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var Ql=class extends cs{static get type(){return"MeshDepthMaterial"}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=mf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ec=class extends cs{static get type(){return"MeshDistanceMaterial"}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},wy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ty=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Ay(i,e,t){let n=new Ga,s=new kt,r=new kt,o=new Bt,a=new Ql({depthPacking:vf}),l=new ec,c={},d=t.maxTextureSize,h={[Ni]:En,[En]:Ni,[yi]:yi},f=new ln({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new kt},radius:{value:4}},vertexShader:wy,fragmentShader:Ty}),v=f.clone();v.defines.HORIZONTAL_PASS=1;let x=new Hn;x.setAttribute("position",new Gt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new an(x,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=kd;let p=this.type;this.render=function(N,P,U){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||N.length===0)return;let S=i.getRenderTarget(),b=i.getActiveCubeFace(),L=i.getActiveMipmapLevel(),G=i.state;G.setBlending(Di),G.buffers.color.setClear(1,1,1,1),G.buffers.depth.setTest(!0),G.setScissorTest(!1);let O=p!==gi&&this.type===gi,Q=p===gi&&this.type!==gi;for(let ae=0,q=N.length;ae<q;ae++){let K=N[ae],j=K.shadow;if(j===void 0){console.warn("THREE.WebGLShadowMap:",K,"has no shadow.");continue}if(j.autoUpdate===!1&&j.needsUpdate===!1)continue;s.copy(j.mapSize);let ze=j.getFrameExtents();if(s.multiply(ze),r.copy(j.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/ze.x),s.x=r.x*ze.x,j.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/ze.y),s.y=r.y*ze.y,j.mapSize.y=r.y)),j.map===null||O===!0||Q===!0){let Te=this.type!==gi?{minFilter:pn,magFilter:pn}:{};j.map!==null&&j.map.dispose(),j.map=new yn(s.x,s.y,Te),j.map.texture.name=K.name+".shadowMap",j.camera.updateProjectionMatrix()}i.setRenderTarget(j.map),i.clear();let se=j.getViewportCount();for(let Te=0;Te<se;Te++){let Ce=j.getViewport(Te);o.set(r.x*Ce.x,r.y*Ce.y,r.x*Ce.z,r.y*Ce.w),G.viewport(o),j.updateMatrices(K,Te),n=j.getFrustum(),A(P,U,j.camera,K,this.type)}j.isPointLightShadow!==!0&&this.type===gi&&I(j,U),j.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(S,b,L)};function I(N,P){let U=e.update(_);f.defines.VSM_SAMPLES!==N.blurSamples&&(f.defines.VSM_SAMPLES=N.blurSamples,v.defines.VSM_SAMPLES=N.blurSamples,f.needsUpdate=!0,v.needsUpdate=!0),N.mapPass===null&&(N.mapPass=new yn(s.x,s.y)),f.uniforms.shadow_pass.value=N.map.texture,f.uniforms.resolution.value=N.mapSize,f.uniforms.radius.value=N.radius,i.setRenderTarget(N.mapPass),i.clear(),i.renderBufferDirect(P,null,U,f,_,null),v.uniforms.shadow_pass.value=N.mapPass.texture,v.uniforms.resolution.value=N.mapSize,v.uniforms.radius.value=N.radius,i.setRenderTarget(N.map),i.clear(),i.renderBufferDirect(P,null,U,v,_,null)}function R(N,P,U,S){let b=null,L=U.isPointLight===!0?N.customDistanceMaterial:N.customDepthMaterial;if(L!==void 0)b=L;else if(b=U.isPointLight===!0?l:a,i.localClippingEnabled&&P.clipShadows===!0&&Array.isArray(P.clippingPlanes)&&P.clippingPlanes.length!==0||P.displacementMap&&P.displacementScale!==0||P.alphaMap&&P.alphaTest>0||P.map&&P.alphaTest>0){let G=b.uuid,O=P.uuid,Q=c[G];Q===void 0&&(Q={},c[G]=Q);let ae=Q[O];ae===void 0&&(ae=b.clone(),Q[O]=ae,P.addEventListener("dispose",B)),b=ae}if(b.visible=P.visible,b.wireframe=P.wireframe,S===gi?b.side=P.shadowSide!==null?P.shadowSide:P.side:b.side=P.shadowSide!==null?P.shadowSide:h[P.side],b.alphaMap=P.alphaMap,b.alphaTest=P.alphaTest,b.map=P.map,b.clipShadows=P.clipShadows,b.clippingPlanes=P.clippingPlanes,b.clipIntersection=P.clipIntersection,b.displacementMap=P.displacementMap,b.displacementScale=P.displacementScale,b.displacementBias=P.displacementBias,b.wireframeLinewidth=P.wireframeLinewidth,b.linewidth=P.linewidth,U.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let G=i.properties.get(b);G.light=U}return b}function A(N,P,U,S,b){if(N.visible===!1)return;if(N.layers.test(P.layers)&&(N.isMesh||N.isLine||N.isPoints)&&(N.castShadow||N.receiveShadow&&b===gi)&&(!N.frustumCulled||n.intersectsObject(N))){N.modelViewMatrix.multiplyMatrices(U.matrixWorldInverse,N.matrixWorld);let O=e.update(N),Q=N.material;if(Array.isArray(Q)){let ae=O.groups;for(let q=0,K=ae.length;q<K;q++){let j=ae[q],ze=Q[j.materialIndex];if(ze&&ze.visible){let se=R(N,ze,S,b);N.onBeforeShadow(i,N,P,U,O,se,j),i.renderBufferDirect(U,null,O,se,N,j),N.onAfterShadow(i,N,P,U,O,se,j)}}}else if(Q.visible){let ae=R(N,Q,S,b);N.onBeforeShadow(i,N,P,U,O,ae,null),i.renderBufferDirect(U,null,O,ae,N,null),N.onAfterShadow(i,N,P,U,O,ae,null)}}let G=N.children;for(let O=0,Q=G.length;O<Q;O++)A(G[O],P,U,S,b)}function B(N){N.target.removeEventListener("dispose",B);for(let U in c){let S=c[U],b=N.target.uuid;b in S&&(S[b].dispose(),delete S[b])}}}var ky={[sl]:rl,[al]:cl,[ol]:ul,[Ys]:ll,[rl]:sl,[cl]:al,[ul]:ol,[ll]:Ys};function zy(i,e){function t(){let Y=!1,Pe=new Bt,W=null,ie=new Bt(0,0,0,0);return{setMask:function(ue){W!==ue&&!Y&&(i.colorMask(ue,ue,ue,ue),W=ue)},setLocked:function(ue){Y=ue},setClear:function(ue,xe,De,Xe,Z){Z===!0&&(ue*=Xe,xe*=Xe,De*=Xe),Pe.set(ue,xe,De,Xe),ie.equals(Pe)===!1&&(i.clearColor(ue,xe,De,Xe),ie.copy(Pe))},reset:function(){Y=!1,W=null,ie.set(-1,0,0,0)}}}function n(){let Y=!1,Pe=!1,W=null,ie=null,ue=null;return{setReversed:function(xe){if(Pe!==xe){let De=e.get("EXT_clip_control");Pe?De.clipControlEXT(De.LOWER_LEFT_EXT,De.ZERO_TO_ONE_EXT):De.clipControlEXT(De.LOWER_LEFT_EXT,De.NEGATIVE_ONE_TO_ONE_EXT);let Xe=ue;ue=null,this.setClear(Xe)}Pe=xe},getReversed:function(){return Pe},setTest:function(xe){xe?Ae(i.DEPTH_TEST):Oe(i.DEPTH_TEST)},setMask:function(xe){W!==xe&&!Y&&(i.depthMask(xe),W=xe)},setFunc:function(xe){if(Pe&&(xe=ky[xe]),ie!==xe){switch(xe){case sl:i.depthFunc(i.NEVER);break;case rl:i.depthFunc(i.ALWAYS);break;case al:i.depthFunc(i.LESS);break;case Ys:i.depthFunc(i.LEQUAL);break;case ol:i.depthFunc(i.EQUAL);break;case ll:i.depthFunc(i.GEQUAL);break;case cl:i.depthFunc(i.GREATER);break;case ul:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ie=xe}},setLocked:function(xe){Y=xe},setClear:function(xe){ue!==xe&&(Pe&&(xe=1-xe),i.clearDepth(xe),ue=xe)},reset:function(){Y=!1,W=null,ie=null,ue=null,Pe=!1}}}function s(){let Y=!1,Pe=null,W=null,ie=null,ue=null,xe=null,De=null,Xe=null,Z=null;return{setTest:function(ge){Y||(ge?Ae(i.STENCIL_TEST):Oe(i.STENCIL_TEST))},setMask:function(ge){Pe!==ge&&!Y&&(i.stencilMask(ge),Pe=ge)},setFunc:function(ge,Me,Ne){(W!==ge||ie!==Me||ue!==Ne)&&(i.stencilFunc(ge,Me,Ne),W=ge,ie=Me,ue=Ne)},setOp:function(ge,Me,Ne){(xe!==ge||De!==Me||Xe!==Ne)&&(i.stencilOp(ge,Me,Ne),xe=ge,De=Me,Xe=Ne)},setLocked:function(ge){Y=ge},setClear:function(ge){Z!==ge&&(i.clearStencil(ge),Z=ge)},reset:function(){Y=!1,Pe=null,W=null,ie=null,ue=null,xe=null,De=null,Xe=null,Z=null}}}let r=new t,o=new n,a=new s,l=new WeakMap,c=new WeakMap,d={},h={},f=new WeakMap,v=[],x=null,_=!1,m=null,p=null,I=null,R=null,A=null,B=null,N=null,P=new Et(0,0,0),U=0,S=!1,b=null,L=null,G=null,O=null,Q=null,ae=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),q=!1,K=0,j=i.getParameter(i.VERSION);j.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(j)[1]),q=K>=1):j.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),q=K>=2);let ze=null,se={},Te=i.getParameter(i.SCISSOR_BOX),Ce=i.getParameter(i.VIEWPORT),et=new Bt().fromArray(Te),re=new Bt().fromArray(Ce);function me(Y,Pe,W,ie){let ue=new Uint8Array(4),xe=i.createTexture();i.bindTexture(Y,xe),i.texParameteri(Y,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(Y,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let De=0;De<W;De++)Y===i.TEXTURE_3D||Y===i.TEXTURE_2D_ARRAY?i.texImage3D(Pe,0,i.RGBA,1,1,ie,0,i.RGBA,i.UNSIGNED_BYTE,ue):i.texImage2D(Pe+De,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ue);return xe}let Ee={};Ee[i.TEXTURE_2D]=me(i.TEXTURE_2D,i.TEXTURE_2D,1),Ee[i.TEXTURE_CUBE_MAP]=me(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ee[i.TEXTURE_2D_ARRAY]=me(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ee[i.TEXTURE_3D]=me(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),Ae(i.DEPTH_TEST),o.setFunc(Ys),Re(!1),he(bu),Ae(i.CULL_FACE),X(Di);function Ae(Y){d[Y]!==!0&&(i.enable(Y),d[Y]=!0)}function Oe(Y){d[Y]!==!1&&(i.disable(Y),d[Y]=!1)}function $e(Y,Pe){return h[Y]!==Pe?(i.bindFramebuffer(Y,Pe),h[Y]=Pe,Y===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=Pe),Y===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=Pe),!0):!1}function Ie(Y,Pe){let W=v,ie=!1;if(Y){W=f.get(Pe),W===void 0&&(W=[],f.set(Pe,W));let ue=Y.textures;if(W.length!==ue.length||W[0]!==i.COLOR_ATTACHMENT0){for(let xe=0,De=ue.length;xe<De;xe++)W[xe]=i.COLOR_ATTACHMENT0+xe;W.length=ue.length,ie=!0}}else W[0]!==i.BACK&&(W[0]=i.BACK,ie=!0);ie&&i.drawBuffers(W)}function Je(Y){return x!==Y?(i.useProgram(Y),x=Y,!0):!1}let Be={[is]:i.FUNC_ADD,[Gp]:i.FUNC_SUBTRACT,[Wp]:i.FUNC_REVERSE_SUBTRACT};Be[jp]=i.MIN,Be[xc]=i.MAX;let Ge={[Xp]:i.ZERO,[Ja]:i.ONE,[Zp]:i.SRC_COLOR,[nl]:i.SRC_ALPHA,[Qp]:i.SRC_ALPHA_SATURATE,[Kp]:i.DST_COLOR,[qp]:i.DST_ALPHA,[Yp]:i.ONE_MINUS_SRC_COLOR,[il]:i.ONE_MINUS_SRC_ALPHA,[Jp]:i.ONE_MINUS_DST_COLOR,[$p]:i.ONE_MINUS_DST_ALPHA,[ef]:i.CONSTANT_COLOR,[tf]:i.ONE_MINUS_CONSTANT_COLOR,[nf]:i.CONSTANT_ALPHA,[sf]:i.ONE_MINUS_CONSTANT_ALPHA};function X(Y,Pe,W,ie,ue,xe,De,Xe,Z,ge){if(Y===Di){_===!0&&(Oe(i.BLEND),_=!1);return}if(_===!1&&(Ae(i.BLEND),_=!0),Y!==yc){if(Y!==m||ge!==S){if((p!==is||A!==is)&&(i.blendEquation(i.FUNC_ADD),p=is,A=is),ge)switch(Y){case Ws:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Pa:i.blendFunc(i.ONE,i.ONE);break;case Su:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Eu:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",Y);break}else switch(Y){case Ws:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Pa:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Su:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Eu:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",Y);break}I=null,R=null,B=null,N=null,P.set(0,0,0),U=0,m=Y,S=ge}return}ue=ue||Pe,xe=xe||W,De=De||ie,(Pe!==p||ue!==A)&&(i.blendEquationSeparate(Be[Pe],Be[ue]),p=Pe,A=ue),(W!==I||ie!==R||xe!==B||De!==N)&&(i.blendFuncSeparate(Ge[W],Ge[ie],Ge[xe],Ge[De]),I=W,R=ie,B=xe,N=De),(Xe.equals(P)===!1||Z!==U)&&(i.blendColor(Xe.r,Xe.g,Xe.b,Z),P.copy(Xe),U=Z),m=Y,S=!1}function Ke(Y,Pe){Y.side===yi?Oe(i.CULL_FACE):Ae(i.CULL_FACE);let W=Y.side===En;Pe&&(W=!W),Re(W),Y.blending===Ws&&Y.transparent===!1?X(Di):X(Y.blending,Y.blendEquation,Y.blendSrc,Y.blendDst,Y.blendEquationAlpha,Y.blendSrcAlpha,Y.blendDstAlpha,Y.blendColor,Y.blendAlpha,Y.premultipliedAlpha),o.setFunc(Y.depthFunc),o.setTest(Y.depthTest),o.setMask(Y.depthWrite),r.setMask(Y.colorWrite);let ie=Y.stencilWrite;a.setTest(ie),ie&&(a.setMask(Y.stencilWriteMask),a.setFunc(Y.stencilFunc,Y.stencilRef,Y.stencilFuncMask),a.setOp(Y.stencilFail,Y.stencilZFail,Y.stencilZPass)),fe(Y.polygonOffset,Y.polygonOffsetFactor,Y.polygonOffsetUnits),Y.alphaToCoverage===!0?Ae(i.SAMPLE_ALPHA_TO_COVERAGE):Oe(i.SAMPLE_ALPHA_TO_COVERAGE)}function Re(Y){b!==Y&&(Y?i.frontFace(i.CW):i.frontFace(i.CCW),b=Y)}function he(Y){Y!==Bp?(Ae(i.CULL_FACE),Y!==L&&(Y===bu?i.cullFace(i.BACK):Y===Vp?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Oe(i.CULL_FACE),L=Y}function de(Y){Y!==G&&(q&&i.lineWidth(Y),G=Y)}function fe(Y,Pe,W){Y?(Ae(i.POLYGON_OFFSET_FILL),(O!==Pe||Q!==W)&&(i.polygonOffset(Pe,W),O=Pe,Q=W)):Oe(i.POLYGON_OFFSET_FILL)}function ve(Y){Y?Ae(i.SCISSOR_TEST):Oe(i.SCISSOR_TEST)}function E(Y){Y===void 0&&(Y=i.TEXTURE0+ae-1),ze!==Y&&(i.activeTexture(Y),ze=Y)}function y(Y,Pe,W){W===void 0&&(ze===null?W=i.TEXTURE0+ae-1:W=ze);let ie=se[W];ie===void 0&&(ie={type:void 0,texture:void 0},se[W]=ie),(ie.type!==Y||ie.texture!==Pe)&&(ze!==W&&(i.activeTexture(W),ze=W),i.bindTexture(Y,Pe||Ee[Y]),ie.type=Y,ie.texture=Pe)}function D(){let Y=se[ze];Y!==void 0&&Y.type!==void 0&&(i.bindTexture(Y.type,null),Y.type=void 0,Y.texture=void 0)}function ee(){try{i.compressedTexImage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function oe(){try{i.compressedTexImage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function le(){try{i.texSubImage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function H(){try{i.texSubImage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function $(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function te(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function pe(){try{i.texStorage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function J(){try{i.texStorage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function be(){try{i.texImage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function ye(){try{i.texImage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function Se(Y){et.equals(Y)===!1&&(i.scissor(Y.x,Y.y,Y.z,Y.w),et.copy(Y))}function Ue(Y){re.equals(Y)===!1&&(i.viewport(Y.x,Y.y,Y.z,Y.w),re.copy(Y))}function We(Y,Pe){let W=c.get(Pe);W===void 0&&(W=new WeakMap,c.set(Pe,W));let ie=W.get(Y);ie===void 0&&(ie=i.getUniformBlockIndex(Pe,Y.name),W.set(Y,ie))}function Le(Y,Pe){let ie=c.get(Pe).get(Y);l.get(Pe)!==ie&&(i.uniformBlockBinding(Pe,ie,Y.__bindingPointIndex),l.set(Pe,ie))}function Fe(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),d={},ze=null,se={},h={},f=new WeakMap,v=[],x=null,_=!1,m=null,p=null,I=null,R=null,A=null,B=null,N=null,P=new Et(0,0,0),U=0,S=!1,b=null,L=null,G=null,O=null,Q=null,et.set(0,0,i.canvas.width,i.canvas.height),re.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:Ae,disable:Oe,bindFramebuffer:$e,drawBuffers:Ie,useProgram:Je,setBlending:X,setMaterial:Ke,setFlipSided:Re,setCullFace:he,setLineWidth:de,setPolygonOffset:fe,setScissorTest:ve,activeTexture:E,bindTexture:y,unbindTexture:D,compressedTexImage2D:ee,compressedTexImage3D:oe,texImage2D:be,texImage3D:ye,updateUBOMapping:We,uniformBlockBinding:Le,texStorage2D:pe,texStorage3D:J,texSubImage2D:le,texSubImage3D:H,compressedTexSubImage2D:$,compressedTexSubImage3D:te,scissor:Se,viewport:Ue,reset:Fe}}function Md(i,e,t,n){let s=Cy(n);switch(t){case Ld:return i*e;case Ud:return i*e;case Nd:return i*e*2;case Sc:return i*e/s.components*s.byteLength;case Ec:return i*e/s.components*s.byteLength;case Fd:return i*e*2/s.components*s.byteLength;case wc:return i*e*2/s.components*s.byteLength;case Dd:return i*e*3/s.components*s.byteLength;case Sn:return i*e*4/s.components*s.byteLength;case Tc:return i*e*4/s.components*s.byteLength;case Aa:case ka:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case za:case Ca:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case vl:case yl:return Math.max(i,16)*Math.max(e,8)/4;case ml:case gl:return Math.max(i,8)*Math.max(e,8)/2;case xl:case _l:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ml:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case bl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Sl:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case El:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case wl:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Tl:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Al:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case kl:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case zl:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Cl:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Rl:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Pl:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Il:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Ll:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Dl:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Ra:case Ul:case Nl:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Od:case Fl:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Ol:case Bl:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Cy(i){switch(i){case Dn:case Rd:return{byteLength:1,components:1};case Pr:case Pd:case ps:return{byteLength:2,components:1};case Mc:case bc:return{byteLength:2,components:4};case ls:case _c:case ai:return{byteLength:4,components:1};case Id:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function Ry(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new kt,d=new WeakMap,h,f=new WeakMap,v=!1;try{v=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(E,y){return v?new OffscreenCanvas(E,y):Da("canvas")}function _(E,y,D){let ee=1,oe=ve(E);if((oe.width>D||oe.height>D)&&(ee=D/Math.max(oe.width,oe.height)),ee<1)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap||typeof VideoFrame<"u"&&E instanceof VideoFrame){let le=Math.floor(ee*oe.width),H=Math.floor(ee*oe.height);h===void 0&&(h=x(le,H));let $=y?x(le,H):h;return $.width=le,$.height=H,$.getContext("2d").drawImage(E,0,0,le,H),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+oe.width+"x"+oe.height+") to ("+le+"x"+H+")."),$}else return"data"in E&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+oe.width+"x"+oe.height+")."),E;return E}function m(E){return E.generateMipmaps}function p(E){i.generateMipmap(E)}function I(E){return E.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:E.isWebGL3DRenderTarget?i.TEXTURE_3D:E.isWebGLArrayRenderTarget||E.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function R(E,y,D,ee,oe=!1){if(E!==null){if(i[E]!==void 0)return i[E];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let le=y;if(y===i.RED&&(D===i.FLOAT&&(le=i.R32F),D===i.HALF_FLOAT&&(le=i.R16F),D===i.UNSIGNED_BYTE&&(le=i.R8)),y===i.RED_INTEGER&&(D===i.UNSIGNED_BYTE&&(le=i.R8UI),D===i.UNSIGNED_SHORT&&(le=i.R16UI),D===i.UNSIGNED_INT&&(le=i.R32UI),D===i.BYTE&&(le=i.R8I),D===i.SHORT&&(le=i.R16I),D===i.INT&&(le=i.R32I)),y===i.RG&&(D===i.FLOAT&&(le=i.RG32F),D===i.HALF_FLOAT&&(le=i.RG16F),D===i.UNSIGNED_BYTE&&(le=i.RG8)),y===i.RG_INTEGER&&(D===i.UNSIGNED_BYTE&&(le=i.RG8UI),D===i.UNSIGNED_SHORT&&(le=i.RG16UI),D===i.UNSIGNED_INT&&(le=i.RG32UI),D===i.BYTE&&(le=i.RG8I),D===i.SHORT&&(le=i.RG16I),D===i.INT&&(le=i.RG32I)),y===i.RGB_INTEGER&&(D===i.UNSIGNED_BYTE&&(le=i.RGB8UI),D===i.UNSIGNED_SHORT&&(le=i.RGB16UI),D===i.UNSIGNED_INT&&(le=i.RGB32UI),D===i.BYTE&&(le=i.RGB8I),D===i.SHORT&&(le=i.RGB16I),D===i.INT&&(le=i.RGB32I)),y===i.RGBA_INTEGER&&(D===i.UNSIGNED_BYTE&&(le=i.RGBA8UI),D===i.UNSIGNED_SHORT&&(le=i.RGBA16UI),D===i.UNSIGNED_INT&&(le=i.RGBA32UI),D===i.BYTE&&(le=i.RGBA8I),D===i.SHORT&&(le=i.RGBA16I),D===i.INT&&(le=i.RGBA32I)),y===i.RGB&&D===i.UNSIGNED_INT_5_9_9_9_REV&&(le=i.RGB9_E5),y===i.RGBA){let H=oe?eo:wt.getTransfer(ee);D===i.FLOAT&&(le=i.RGBA32F),D===i.HALF_FLOAT&&(le=i.RGBA16F),D===i.UNSIGNED_BYTE&&(le=H===Pt?i.SRGB8_ALPHA8:i.RGBA8),D===i.UNSIGNED_SHORT_4_4_4_4&&(le=i.RGBA4),D===i.UNSIGNED_SHORT_5_5_5_1&&(le=i.RGB5_A1)}return(le===i.R16F||le===i.R32F||le===i.RG16F||le===i.RG32F||le===i.RGBA16F||le===i.RGBA32F)&&e.get("EXT_color_buffer_float"),le}function A(E,y){let D;return E?y===null||y===ls||y===Ks?D=i.DEPTH24_STENCIL8:y===ai?D=i.DEPTH32F_STENCIL8:y===Pr&&(D=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===ls||y===Ks?D=i.DEPTH_COMPONENT24:y===ai?D=i.DEPTH_COMPONENT32F:y===Pr&&(D=i.DEPTH_COMPONENT16),D}function B(E,y){return m(E)===!0||E.isFramebufferTexture&&E.minFilter!==pn&&E.minFilter!==Ln?Math.log2(Math.max(y.width,y.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?y.mipmaps.length:1}function N(E){let y=E.target;y.removeEventListener("dispose",N),U(y),y.isVideoTexture&&d.delete(y)}function P(E){let y=E.target;y.removeEventListener("dispose",P),b(y)}function U(E){let y=n.get(E);if(y.__webglInit===void 0)return;let D=E.source,ee=f.get(D);if(ee){let oe=ee[y.__cacheKey];oe.usedTimes--,oe.usedTimes===0&&S(E),Object.keys(ee).length===0&&f.delete(D)}n.remove(E)}function S(E){let y=n.get(E);i.deleteTexture(y.__webglTexture);let D=E.source,ee=f.get(D);delete ee[y.__cacheKey],o.memory.textures--}function b(E){let y=n.get(E);if(E.depthTexture&&(E.depthTexture.dispose(),n.remove(E.depthTexture)),E.isWebGLCubeRenderTarget)for(let ee=0;ee<6;ee++){if(Array.isArray(y.__webglFramebuffer[ee]))for(let oe=0;oe<y.__webglFramebuffer[ee].length;oe++)i.deleteFramebuffer(y.__webglFramebuffer[ee][oe]);else i.deleteFramebuffer(y.__webglFramebuffer[ee]);y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer[ee])}else{if(Array.isArray(y.__webglFramebuffer))for(let ee=0;ee<y.__webglFramebuffer.length;ee++)i.deleteFramebuffer(y.__webglFramebuffer[ee]);else i.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&i.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let ee=0;ee<y.__webglColorRenderbuffer.length;ee++)y.__webglColorRenderbuffer[ee]&&i.deleteRenderbuffer(y.__webglColorRenderbuffer[ee]);y.__webglDepthRenderbuffer&&i.deleteRenderbuffer(y.__webglDepthRenderbuffer)}let D=E.textures;for(let ee=0,oe=D.length;ee<oe;ee++){let le=n.get(D[ee]);le.__webglTexture&&(i.deleteTexture(le.__webglTexture),o.memory.textures--),n.remove(D[ee])}n.remove(E)}let L=0;function G(){L=0}function O(){let E=L;return E>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+s.maxTextures),L+=1,E}function Q(E){let y=[];return y.push(E.wrapS),y.push(E.wrapT),y.push(E.wrapR||0),y.push(E.magFilter),y.push(E.minFilter),y.push(E.anisotropy),y.push(E.internalFormat),y.push(E.format),y.push(E.type),y.push(E.generateMipmaps),y.push(E.premultiplyAlpha),y.push(E.flipY),y.push(E.unpackAlignment),y.push(E.colorSpace),y.join()}function ae(E,y){let D=n.get(E);if(E.isVideoTexture&&de(E),E.isRenderTargetTexture===!1&&E.version>0&&D.__version!==E.version){let ee=E.image;if(ee===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ee.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{re(D,E,y);return}}t.bindTexture(i.TEXTURE_2D,D.__webglTexture,i.TEXTURE0+y)}function q(E,y){let D=n.get(E);if(E.version>0&&D.__version!==E.version){re(D,E,y);return}t.bindTexture(i.TEXTURE_2D_ARRAY,D.__webglTexture,i.TEXTURE0+y)}function K(E,y){let D=n.get(E);if(E.version>0&&D.__version!==E.version){re(D,E,y);return}t.bindTexture(i.TEXTURE_3D,D.__webglTexture,i.TEXTURE0+y)}function j(E,y){let D=n.get(E);if(E.version>0&&D.__version!==E.version){me(D,E,y);return}t.bindTexture(i.TEXTURE_CUBE_MAP,D.__webglTexture,i.TEXTURE0+y)}let ze={[pl]:i.REPEAT,[as]:i.CLAMP_TO_EDGE,[fl]:i.MIRRORED_REPEAT},se={[pn]:i.NEAREST,[ff]:i.NEAREST_MIPMAP_NEAREST,[na]:i.NEAREST_MIPMAP_LINEAR,[Ln]:i.LINEAR,[ko]:i.LINEAR_MIPMAP_NEAREST,[os]:i.LINEAR_MIPMAP_LINEAR},Te={[xf]:i.NEVER,[wf]:i.ALWAYS,[_f]:i.LESS,[Bd]:i.LEQUAL,[Mf]:i.EQUAL,[Ef]:i.GEQUAL,[bf]:i.GREATER,[Sf]:i.NOTEQUAL};function Ce(E,y){if(y.type===ai&&e.has("OES_texture_float_linear")===!1&&(y.magFilter===Ln||y.magFilter===ko||y.magFilter===na||y.magFilter===os||y.minFilter===Ln||y.minFilter===ko||y.minFilter===na||y.minFilter===os)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(E,i.TEXTURE_WRAP_S,ze[y.wrapS]),i.texParameteri(E,i.TEXTURE_WRAP_T,ze[y.wrapT]),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,ze[y.wrapR]),i.texParameteri(E,i.TEXTURE_MAG_FILTER,se[y.magFilter]),i.texParameteri(E,i.TEXTURE_MIN_FILTER,se[y.minFilter]),y.compareFunction&&(i.texParameteri(E,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(E,i.TEXTURE_COMPARE_FUNC,Te[y.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===pn||y.minFilter!==na&&y.minFilter!==os||y.type===ai&&e.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||n.get(y).__currentAnisotropy){let D=e.get("EXT_texture_filter_anisotropic");i.texParameterf(E,D.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,s.getMaxAnisotropy())),n.get(y).__currentAnisotropy=y.anisotropy}}}function et(E,y){let D=!1;E.__webglInit===void 0&&(E.__webglInit=!0,y.addEventListener("dispose",N));let ee=y.source,oe=f.get(ee);oe===void 0&&(oe={},f.set(ee,oe));let le=Q(y);if(le!==E.__cacheKey){oe[le]===void 0&&(oe[le]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,D=!0),oe[le].usedTimes++;let H=oe[E.__cacheKey];H!==void 0&&(oe[E.__cacheKey].usedTimes--,H.usedTimes===0&&S(y)),E.__cacheKey=le,E.__webglTexture=oe[le].texture}return D}function re(E,y,D){let ee=i.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(ee=i.TEXTURE_2D_ARRAY),y.isData3DTexture&&(ee=i.TEXTURE_3D);let oe=et(E,y),le=y.source;t.bindTexture(ee,E.__webglTexture,i.TEXTURE0+D);let H=n.get(le);if(le.version!==H.__version||oe===!0){t.activeTexture(i.TEXTURE0+D);let $=wt.getPrimaries(wt.workingColorSpace),te=y.colorSpace===Li?null:wt.getPrimaries(y.colorSpace),pe=y.colorSpace===Li||$===te?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,pe);let J=_(y.image,!1,s.maxTextureSize);J=fe(y,J);let be=r.convert(y.format,y.colorSpace),ye=r.convert(y.type),Se=R(y.internalFormat,be,ye,y.colorSpace,y.isVideoTexture);Ce(ee,y);let Ue,We=y.mipmaps,Le=y.isVideoTexture!==!0,Fe=H.__version===void 0||oe===!0,Y=le.dataReady,Pe=B(y,J);if(y.isDepthTexture)Se=A(y.format===Js,y.type),Fe&&(Le?t.texStorage2D(i.TEXTURE_2D,1,Se,J.width,J.height):t.texImage2D(i.TEXTURE_2D,0,Se,J.width,J.height,0,be,ye,null));else if(y.isDataTexture)if(We.length>0){Le&&Fe&&t.texStorage2D(i.TEXTURE_2D,Pe,Se,We[0].width,We[0].height);for(let W=0,ie=We.length;W<ie;W++)Ue=We[W],Le?Y&&t.texSubImage2D(i.TEXTURE_2D,W,0,0,Ue.width,Ue.height,be,ye,Ue.data):t.texImage2D(i.TEXTURE_2D,W,Se,Ue.width,Ue.height,0,be,ye,Ue.data);y.generateMipmaps=!1}else Le?(Fe&&t.texStorage2D(i.TEXTURE_2D,Pe,Se,J.width,J.height),Y&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,J.width,J.height,be,ye,J.data)):t.texImage2D(i.TEXTURE_2D,0,Se,J.width,J.height,0,be,ye,J.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){Le&&Fe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Pe,Se,We[0].width,We[0].height,J.depth);for(let W=0,ie=We.length;W<ie;W++)if(Ue=We[W],y.format!==Sn)if(be!==null)if(Le){if(Y)if(y.layerUpdates.size>0){let ue=Md(Ue.width,Ue.height,y.format,y.type);for(let xe of y.layerUpdates){let De=Ue.data.subarray(xe*ue/Ue.data.BYTES_PER_ELEMENT,(xe+1)*ue/Ue.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,W,0,0,xe,Ue.width,Ue.height,1,be,De)}y.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,W,0,0,0,Ue.width,Ue.height,J.depth,be,Ue.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,W,Se,Ue.width,Ue.height,J.depth,0,Ue.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Le?Y&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,W,0,0,0,Ue.width,Ue.height,J.depth,be,ye,Ue.data):t.texImage3D(i.TEXTURE_2D_ARRAY,W,Se,Ue.width,Ue.height,J.depth,0,be,ye,Ue.data)}else{Le&&Fe&&t.texStorage2D(i.TEXTURE_2D,Pe,Se,We[0].width,We[0].height);for(let W=0,ie=We.length;W<ie;W++)Ue=We[W],y.format!==Sn?be!==null?Le?Y&&t.compressedTexSubImage2D(i.TEXTURE_2D,W,0,0,Ue.width,Ue.height,be,Ue.data):t.compressedTexImage2D(i.TEXTURE_2D,W,Se,Ue.width,Ue.height,0,Ue.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Le?Y&&t.texSubImage2D(i.TEXTURE_2D,W,0,0,Ue.width,Ue.height,be,ye,Ue.data):t.texImage2D(i.TEXTURE_2D,W,Se,Ue.width,Ue.height,0,be,ye,Ue.data)}else if(y.isDataArrayTexture)if(Le){if(Fe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Pe,Se,J.width,J.height,J.depth),Y)if(y.layerUpdates.size>0){let W=Md(J.width,J.height,y.format,y.type);for(let ie of y.layerUpdates){let ue=J.data.subarray(ie*W/J.data.BYTES_PER_ELEMENT,(ie+1)*W/J.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ie,J.width,J.height,1,be,ye,ue)}y.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,J.width,J.height,J.depth,be,ye,J.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Se,J.width,J.height,J.depth,0,be,ye,J.data);else if(y.isData3DTexture)Le?(Fe&&t.texStorage3D(i.TEXTURE_3D,Pe,Se,J.width,J.height,J.depth),Y&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,J.width,J.height,J.depth,be,ye,J.data)):t.texImage3D(i.TEXTURE_3D,0,Se,J.width,J.height,J.depth,0,be,ye,J.data);else if(y.isFramebufferTexture){if(Fe)if(Le)t.texStorage2D(i.TEXTURE_2D,Pe,Se,J.width,J.height);else{let W=J.width,ie=J.height;for(let ue=0;ue<Pe;ue++)t.texImage2D(i.TEXTURE_2D,ue,Se,W,ie,0,be,ye,null),W>>=1,ie>>=1}}else if(We.length>0){if(Le&&Fe){let W=ve(We[0]);t.texStorage2D(i.TEXTURE_2D,Pe,Se,W.width,W.height)}for(let W=0,ie=We.length;W<ie;W++)Ue=We[W],Le?Y&&t.texSubImage2D(i.TEXTURE_2D,W,0,0,be,ye,Ue):t.texImage2D(i.TEXTURE_2D,W,Se,be,ye,Ue);y.generateMipmaps=!1}else if(Le){if(Fe){let W=ve(J);t.texStorage2D(i.TEXTURE_2D,Pe,Se,W.width,W.height)}Y&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,be,ye,J)}else t.texImage2D(i.TEXTURE_2D,0,Se,be,ye,J);m(y)&&p(ee),H.__version=le.version,y.onUpdate&&y.onUpdate(y)}E.__version=y.version}function me(E,y,D){if(y.image.length!==6)return;let ee=et(E,y),oe=y.source;t.bindTexture(i.TEXTURE_CUBE_MAP,E.__webglTexture,i.TEXTURE0+D);let le=n.get(oe);if(oe.version!==le.__version||ee===!0){t.activeTexture(i.TEXTURE0+D);let H=wt.getPrimaries(wt.workingColorSpace),$=y.colorSpace===Li?null:wt.getPrimaries(y.colorSpace),te=y.colorSpace===Li||H===$?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,te);let pe=y.isCompressedTexture||y.image[0].isCompressedTexture,J=y.image[0]&&y.image[0].isDataTexture,be=[];for(let ie=0;ie<6;ie++)!pe&&!J?be[ie]=_(y.image[ie],!0,s.maxCubemapSize):be[ie]=J?y.image[ie].image:y.image[ie],be[ie]=fe(y,be[ie]);let ye=be[0],Se=r.convert(y.format,y.colorSpace),Ue=r.convert(y.type),We=R(y.internalFormat,Se,Ue,y.colorSpace),Le=y.isVideoTexture!==!0,Fe=le.__version===void 0||ee===!0,Y=oe.dataReady,Pe=B(y,ye);Ce(i.TEXTURE_CUBE_MAP,y);let W;if(pe){Le&&Fe&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Pe,We,ye.width,ye.height);for(let ie=0;ie<6;ie++){W=be[ie].mipmaps;for(let ue=0;ue<W.length;ue++){let xe=W[ue];y.format!==Sn?Se!==null?Le?Y&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ue,0,0,xe.width,xe.height,Se,xe.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ue,We,xe.width,xe.height,0,xe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Le?Y&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ue,0,0,xe.width,xe.height,Se,Ue,xe.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ue,We,xe.width,xe.height,0,Se,Ue,xe.data)}}}else{if(W=y.mipmaps,Le&&Fe){W.length>0&&Pe++;let ie=ve(be[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Pe,We,ie.width,ie.height)}for(let ie=0;ie<6;ie++)if(J){Le?Y&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,0,0,be[ie].width,be[ie].height,Se,Ue,be[ie].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,We,be[ie].width,be[ie].height,0,Se,Ue,be[ie].data);for(let ue=0;ue<W.length;ue++){let De=W[ue].image[ie].image;Le?Y&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ue+1,0,0,De.width,De.height,Se,Ue,De.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ue+1,We,De.width,De.height,0,Se,Ue,De.data)}}else{Le?Y&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,0,0,Se,Ue,be[ie]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,We,Se,Ue,be[ie]);for(let ue=0;ue<W.length;ue++){let xe=W[ue];Le?Y&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ue+1,0,0,Se,Ue,xe.image[ie]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ue+1,We,Se,Ue,xe.image[ie])}}}m(y)&&p(i.TEXTURE_CUBE_MAP),le.__version=oe.version,y.onUpdate&&y.onUpdate(y)}E.__version=y.version}function Ee(E,y,D,ee,oe,le){let H=r.convert(D.format,D.colorSpace),$=r.convert(D.type),te=R(D.internalFormat,H,$,D.colorSpace),pe=n.get(y),J=n.get(D);if(J.__renderTarget=y,!pe.__hasExternalTextures){let be=Math.max(1,y.width>>le),ye=Math.max(1,y.height>>le);oe===i.TEXTURE_3D||oe===i.TEXTURE_2D_ARRAY?t.texImage3D(oe,le,te,be,ye,y.depth,0,H,$,null):t.texImage2D(oe,le,te,be,ye,0,H,$,null)}t.bindFramebuffer(i.FRAMEBUFFER,E),he(y)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ee,oe,J.__webglTexture,0,Re(y)):(oe===i.TEXTURE_2D||oe>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&oe<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ee,oe,J.__webglTexture,le),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ae(E,y,D){if(i.bindRenderbuffer(i.RENDERBUFFER,E),y.depthBuffer){let ee=y.depthTexture,oe=ee&&ee.isDepthTexture?ee.type:null,le=A(y.stencilBuffer,oe),H=y.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=Re(y);he(y)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,$,le,y.width,y.height):D?i.renderbufferStorageMultisample(i.RENDERBUFFER,$,le,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,le,y.width,y.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,H,i.RENDERBUFFER,E)}else{let ee=y.textures;for(let oe=0;oe<ee.length;oe++){let le=ee[oe],H=r.convert(le.format,le.colorSpace),$=r.convert(le.type),te=R(le.internalFormat,H,$,le.colorSpace),pe=Re(y);D&&he(y)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,pe,te,y.width,y.height):he(y)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,pe,te,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,te,y.width,y.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Oe(E,y){if(y&&y.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,E),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let ee=n.get(y.depthTexture);ee.__renderTarget=y,(!ee.__webglTexture||y.depthTexture.image.width!==y.width||y.depthTexture.image.height!==y.height)&&(y.depthTexture.image.width=y.width,y.depthTexture.image.height=y.height,y.depthTexture.needsUpdate=!0),ae(y.depthTexture,0);let oe=ee.__webglTexture,le=Re(y);if(y.depthTexture.format===js)he(y)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,oe,0,le):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,oe,0);else if(y.depthTexture.format===Js)he(y)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,oe,0,le):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,oe,0);else throw new Error("Unknown depthTexture format")}function $e(E){let y=n.get(E),D=E.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==E.depthTexture){let ee=E.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),ee){let oe=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,ee.removeEventListener("dispose",oe)};ee.addEventListener("dispose",oe),y.__depthDisposeCallback=oe}y.__boundDepthTexture=ee}if(E.depthTexture&&!y.__autoAllocateDepthBuffer){if(D)throw new Error("target.depthTexture not supported in Cube render targets");Oe(y.__webglFramebuffer,E)}else if(D){y.__webglDepthbuffer=[];for(let ee=0;ee<6;ee++)if(t.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[ee]),y.__webglDepthbuffer[ee]===void 0)y.__webglDepthbuffer[ee]=i.createRenderbuffer(),Ae(y.__webglDepthbuffer[ee],E,!1);else{let oe=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,le=y.__webglDepthbuffer[ee];i.bindRenderbuffer(i.RENDERBUFFER,le),i.framebufferRenderbuffer(i.FRAMEBUFFER,oe,i.RENDERBUFFER,le)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=i.createRenderbuffer(),Ae(y.__webglDepthbuffer,E,!1);else{let ee=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,oe=y.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,oe),i.framebufferRenderbuffer(i.FRAMEBUFFER,ee,i.RENDERBUFFER,oe)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ie(E,y,D){let ee=n.get(E);y!==void 0&&Ee(ee.__webglFramebuffer,E,E.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),D!==void 0&&$e(E)}function Je(E){let y=E.texture,D=n.get(E),ee=n.get(y);E.addEventListener("dispose",P);let oe=E.textures,le=E.isWebGLCubeRenderTarget===!0,H=oe.length>1;if(H||(ee.__webglTexture===void 0&&(ee.__webglTexture=i.createTexture()),ee.__version=y.version,o.memory.textures++),le){D.__webglFramebuffer=[];for(let $=0;$<6;$++)if(y.mipmaps&&y.mipmaps.length>0){D.__webglFramebuffer[$]=[];for(let te=0;te<y.mipmaps.length;te++)D.__webglFramebuffer[$][te]=i.createFramebuffer()}else D.__webglFramebuffer[$]=i.createFramebuffer()}else{if(y.mipmaps&&y.mipmaps.length>0){D.__webglFramebuffer=[];for(let $=0;$<y.mipmaps.length;$++)D.__webglFramebuffer[$]=i.createFramebuffer()}else D.__webglFramebuffer=i.createFramebuffer();if(H)for(let $=0,te=oe.length;$<te;$++){let pe=n.get(oe[$]);pe.__webglTexture===void 0&&(pe.__webglTexture=i.createTexture(),o.memory.textures++)}if(E.samples>0&&he(E)===!1){D.__webglMultisampledFramebuffer=i.createFramebuffer(),D.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,D.__webglMultisampledFramebuffer);for(let $=0;$<oe.length;$++){let te=oe[$];D.__webglColorRenderbuffer[$]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,D.__webglColorRenderbuffer[$]);let pe=r.convert(te.format,te.colorSpace),J=r.convert(te.type),be=R(te.internalFormat,pe,J,te.colorSpace,E.isXRRenderTarget===!0),ye=Re(E);i.renderbufferStorageMultisample(i.RENDERBUFFER,ye,be,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+$,i.RENDERBUFFER,D.__webglColorRenderbuffer[$])}i.bindRenderbuffer(i.RENDERBUFFER,null),E.depthBuffer&&(D.__webglDepthRenderbuffer=i.createRenderbuffer(),Ae(D.__webglDepthRenderbuffer,E,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(le){t.bindTexture(i.TEXTURE_CUBE_MAP,ee.__webglTexture),Ce(i.TEXTURE_CUBE_MAP,y);for(let $=0;$<6;$++)if(y.mipmaps&&y.mipmaps.length>0)for(let te=0;te<y.mipmaps.length;te++)Ee(D.__webglFramebuffer[$][te],E,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+$,te);else Ee(D.__webglFramebuffer[$],E,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+$,0);m(y)&&p(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(H){for(let $=0,te=oe.length;$<te;$++){let pe=oe[$],J=n.get(pe);t.bindTexture(i.TEXTURE_2D,J.__webglTexture),Ce(i.TEXTURE_2D,pe),Ee(D.__webglFramebuffer,E,pe,i.COLOR_ATTACHMENT0+$,i.TEXTURE_2D,0),m(pe)&&p(i.TEXTURE_2D)}t.unbindTexture()}else{let $=i.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&($=E.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture($,ee.__webglTexture),Ce($,y),y.mipmaps&&y.mipmaps.length>0)for(let te=0;te<y.mipmaps.length;te++)Ee(D.__webglFramebuffer[te],E,y,i.COLOR_ATTACHMENT0,$,te);else Ee(D.__webglFramebuffer,E,y,i.COLOR_ATTACHMENT0,$,0);m(y)&&p($),t.unbindTexture()}E.depthBuffer&&$e(E)}function Be(E){let y=E.textures;for(let D=0,ee=y.length;D<ee;D++){let oe=y[D];if(m(oe)){let le=I(E),H=n.get(oe).__webglTexture;t.bindTexture(le,H),p(le),t.unbindTexture()}}}let Ge=[],X=[];function Ke(E){if(E.samples>0){if(he(E)===!1){let y=E.textures,D=E.width,ee=E.height,oe=i.COLOR_BUFFER_BIT,le=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,H=n.get(E),$=y.length>1;if($)for(let te=0;te<y.length;te++)t.bindFramebuffer(i.FRAMEBUFFER,H.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+te,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,H.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+te,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,H.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,H.__webglFramebuffer);for(let te=0;te<y.length;te++){if(E.resolveDepthBuffer&&(E.depthBuffer&&(oe|=i.DEPTH_BUFFER_BIT),E.stencilBuffer&&E.resolveStencilBuffer&&(oe|=i.STENCIL_BUFFER_BIT)),$){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,H.__webglColorRenderbuffer[te]);let pe=n.get(y[te]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,pe,0)}i.blitFramebuffer(0,0,D,ee,0,0,D,ee,oe,i.NEAREST),l===!0&&(Ge.length=0,X.length=0,Ge.push(i.COLOR_ATTACHMENT0+te),E.depthBuffer&&E.resolveDepthBuffer===!1&&(Ge.push(le),X.push(le),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,X)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Ge))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),$)for(let te=0;te<y.length;te++){t.bindFramebuffer(i.FRAMEBUFFER,H.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+te,i.RENDERBUFFER,H.__webglColorRenderbuffer[te]);let pe=n.get(y[te]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,H.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+te,i.TEXTURE_2D,pe,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,H.__webglMultisampledFramebuffer)}else if(E.depthBuffer&&E.resolveDepthBuffer===!1&&l){let y=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[y])}}}function Re(E){return Math.min(s.maxSamples,E.samples)}function he(E){let y=n.get(E);return E.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function de(E){let y=o.render.frame;d.get(E)!==y&&(d.set(E,y),E.update())}function fe(E,y){let D=E.colorSpace,ee=E.format,oe=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||D!==rr&&D!==Li&&(wt.getTransfer(D)===Pt?(ee!==Sn||oe!==Dn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",D)),y}function ve(E){return typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement?(c.width=E.naturalWidth||E.width,c.height=E.naturalHeight||E.height):typeof VideoFrame<"u"&&E instanceof VideoFrame?(c.width=E.displayWidth,c.height=E.displayHeight):(c.width=E.width,c.height=E.height),c}this.allocateTextureUnit=O,this.resetTextureUnits=G,this.setTexture2D=ae,this.setTexture2DArray=q,this.setTexture3D=K,this.setTextureCube=j,this.rebindTextures=Ie,this.setupRenderTarget=Je,this.updateRenderTargetMipmap=Be,this.updateMultisampleRenderTarget=Ke,this.setupDepthRenderbuffer=$e,this.setupFrameBufferTexture=Ee,this.useMultisampledRTT=he}function Py(i,e){function t(n,s=Li){let r,o=wt.getTransfer(s);if(n===Dn)return i.UNSIGNED_BYTE;if(n===Mc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===bc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Id)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Rd)return i.BYTE;if(n===Pd)return i.SHORT;if(n===Pr)return i.UNSIGNED_SHORT;if(n===_c)return i.INT;if(n===ls)return i.UNSIGNED_INT;if(n===ai)return i.FLOAT;if(n===ps)return i.HALF_FLOAT;if(n===Ld)return i.ALPHA;if(n===Dd)return i.RGB;if(n===Sn)return i.RGBA;if(n===Ud)return i.LUMINANCE;if(n===Nd)return i.LUMINANCE_ALPHA;if(n===js)return i.DEPTH_COMPONENT;if(n===Js)return i.DEPTH_STENCIL;if(n===Sc)return i.RED;if(n===Ec)return i.RED_INTEGER;if(n===Fd)return i.RG;if(n===wc)return i.RG_INTEGER;if(n===Tc)return i.RGBA_INTEGER;if(n===Aa||n===ka||n===za||n===Ca)if(o===Pt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Aa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===ka)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===za)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ca)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Aa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===ka)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===za)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ca)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ml||n===vl||n===gl||n===yl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ml)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===vl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===gl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===yl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===xl||n===_l||n===Ml)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===xl||n===_l)return o===Pt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Ml)return o===Pt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===bl||n===Sl||n===El||n===wl||n===Tl||n===Al||n===kl||n===zl||n===Cl||n===Rl||n===Pl||n===Il||n===Ll||n===Dl)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===bl)return o===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Sl)return o===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===El)return o===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===wl)return o===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Tl)return o===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Al)return o===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===kl)return o===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===zl)return o===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Cl)return o===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Rl)return o===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Pl)return o===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Il)return o===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ll)return o===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Dl)return o===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ra||n===Ul||n===Nl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Ra)return o===Pt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ul)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Nl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Od||n===Fl||n===Ol||n===Bl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Ra)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Fl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ol)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Bl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ks?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var tc=class extends gn{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},Gs=class extends Vn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Iy={type:"move"},Rr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Gs,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Gs,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new ce,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new ce),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Gs,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new ce,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new ce),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let _ of e.hand.values()){let m=t.getJointPose(_,n),p=this._getHandJoint(c,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let d=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],f=d.position.distanceTo(h.position),v=.02,x=.005;c.inputState.pinching&&f>v+x?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=v-x&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Iy)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Gs;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Ly=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Dy=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,nc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){let s=new Un,r=e.properties.get(s);r.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ln({vertexShader:Ly,fragmentShader:Dy,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new an(new er(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ic=class extends Fi{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,d=null,h=null,f=null,v=null,x=null,_=new nc,m=t.getContextAttributes(),p=null,I=null,R=[],A=[],B=new kt,N=null,P=new gn;P.viewport=new Bt;let U=new gn;U.viewport=new Bt;let S=[P,U],b=new tc,L=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(re){let me=R[re];return me===void 0&&(me=new Rr,R[re]=me),me.getTargetRaySpace()},this.getControllerGrip=function(re){let me=R[re];return me===void 0&&(me=new Rr,R[re]=me),me.getGripSpace()},this.getHand=function(re){let me=R[re];return me===void 0&&(me=new Rr,R[re]=me),me.getHandSpace()};function O(re){let me=A.indexOf(re.inputSource);if(me===-1)return;let Ee=R[me];Ee!==void 0&&(Ee.update(re.inputSource,re.frame,c||o),Ee.dispatchEvent({type:re.type,data:re.inputSource}))}function Q(){s.removeEventListener("select",O),s.removeEventListener("selectstart",O),s.removeEventListener("selectend",O),s.removeEventListener("squeeze",O),s.removeEventListener("squeezestart",O),s.removeEventListener("squeezeend",O),s.removeEventListener("end",Q),s.removeEventListener("inputsourceschange",ae);for(let re=0;re<R.length;re++){let me=A[re];me!==null&&(A[re]=null,R[re].disconnect(me))}L=null,G=null,_.reset(),e.setRenderTarget(p),v=null,f=null,h=null,s=null,I=null,et.stop(),n.isPresenting=!1,e.setPixelRatio(N),e.setSize(B.width,B.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(re){r=re,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(re){a=re,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(re){c=re},this.getBaseLayer=function(){return f!==null?f:v},this.getBinding=function(){return h},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(re){if(s=re,s!==null){if(p=e.getRenderTarget(),s.addEventListener("select",O),s.addEventListener("selectstart",O),s.addEventListener("selectend",O),s.addEventListener("squeeze",O),s.addEventListener("squeezestart",O),s.addEventListener("squeezeend",O),s.addEventListener("end",Q),s.addEventListener("inputsourceschange",ae),m.xrCompatible!==!0&&await t.makeXRCompatible(),N=e.getPixelRatio(),e.getSize(B),s.renderState.layers===void 0){let me={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};v=new XRWebGLLayer(s,t,me),s.updateRenderState({baseLayer:v}),e.setPixelRatio(1),e.setSize(v.framebufferWidth,v.framebufferHeight,!1),I=new yn(v.framebufferWidth,v.framebufferHeight,{format:Sn,type:Dn,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil})}else{let me=null,Ee=null,Ae=null;m.depth&&(Ae=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,me=m.stencil?Js:js,Ee=m.stencil?Ks:ls);let Oe={colorFormat:t.RGBA8,depthFormat:Ae,scaleFactor:r};h=new XRWebGLBinding(s,t),f=h.createProjectionLayer(Oe),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),I=new yn(f.textureWidth,f.textureHeight,{format:Sn,type:Dn,depthTexture:new ja(f.textureWidth,f.textureHeight,Ee,void 0,void 0,void 0,void 0,void 0,void 0,me),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}I.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),et.setContext(s),et.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function ae(re){for(let me=0;me<re.removed.length;me++){let Ee=re.removed[me],Ae=A.indexOf(Ee);Ae>=0&&(A[Ae]=null,R[Ae].disconnect(Ee))}for(let me=0;me<re.added.length;me++){let Ee=re.added[me],Ae=A.indexOf(Ee);if(Ae===-1){for(let $e=0;$e<R.length;$e++)if($e>=A.length){A.push(Ee),Ae=$e;break}else if(A[$e]===null){A[$e]=Ee,Ae=$e;break}if(Ae===-1)break}let Oe=R[Ae];Oe&&Oe.connect(Ee)}}let q=new ce,K=new ce;function j(re,me,Ee){q.setFromMatrixPosition(me.matrixWorld),K.setFromMatrixPosition(Ee.matrixWorld);let Ae=q.distanceTo(K),Oe=me.projectionMatrix.elements,$e=Ee.projectionMatrix.elements,Ie=Oe[14]/(Oe[10]-1),Je=Oe[14]/(Oe[10]+1),Be=(Oe[9]+1)/Oe[5],Ge=(Oe[9]-1)/Oe[5],X=(Oe[8]-1)/Oe[0],Ke=($e[8]+1)/$e[0],Re=Ie*X,he=Ie*Ke,de=Ae/(-X+Ke),fe=de*-X;if(me.matrixWorld.decompose(re.position,re.quaternion,re.scale),re.translateX(fe),re.translateZ(de),re.matrixWorld.compose(re.position,re.quaternion,re.scale),re.matrixWorldInverse.copy(re.matrixWorld).invert(),Oe[10]===-1)re.projectionMatrix.copy(me.projectionMatrix),re.projectionMatrixInverse.copy(me.projectionMatrixInverse);else{let ve=Ie+de,E=Je+de,y=Re-fe,D=he+(Ae-fe),ee=Be*Je/E*ve,oe=Ge*Je/E*ve;re.projectionMatrix.makePerspective(y,D,ee,oe,ve,E),re.projectionMatrixInverse.copy(re.projectionMatrix).invert()}}function ze(re,me){me===null?re.matrixWorld.copy(re.matrix):re.matrixWorld.multiplyMatrices(me.matrixWorld,re.matrix),re.matrixWorldInverse.copy(re.matrixWorld).invert()}this.updateCamera=function(re){if(s===null)return;let me=re.near,Ee=re.far;_.texture!==null&&(_.depthNear>0&&(me=_.depthNear),_.depthFar>0&&(Ee=_.depthFar)),b.near=U.near=P.near=me,b.far=U.far=P.far=Ee,(L!==b.near||G!==b.far)&&(s.updateRenderState({depthNear:b.near,depthFar:b.far}),L=b.near,G=b.far),P.layers.mask=re.layers.mask|2,U.layers.mask=re.layers.mask|4,b.layers.mask=P.layers.mask|U.layers.mask;let Ae=re.parent,Oe=b.cameras;ze(b,Ae);for(let $e=0;$e<Oe.length;$e++)ze(Oe[$e],Ae);Oe.length===2?j(b,P,U):b.projectionMatrix.copy(P.projectionMatrix),se(re,b,Ae)};function se(re,me,Ee){Ee===null?re.matrix.copy(me.matrixWorld):(re.matrix.copy(Ee.matrixWorld),re.matrix.invert(),re.matrix.multiply(me.matrixWorld)),re.matrix.decompose(re.position,re.quaternion,re.scale),re.updateMatrixWorld(!0),re.projectionMatrix.copy(me.projectionMatrix),re.projectionMatrixInverse.copy(me.projectionMatrixInverse),re.isPerspectiveCamera&&(re.fov=Ir*2*Math.atan(1/re.projectionMatrix.elements[5]),re.zoom=1)}this.getCamera=function(){return b},this.getFoveation=function(){if(!(f===null&&v===null))return l},this.setFoveation=function(re){l=re,f!==null&&(f.fixedFoveation=re),v!==null&&v.fixedFoveation!==void 0&&(v.fixedFoveation=re)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(b)};let Te=null;function Ce(re,me){if(d=me.getViewerPose(c||o),x=me,d!==null){let Ee=d.views;v!==null&&(e.setRenderTargetFramebuffer(I,v.framebuffer),e.setRenderTarget(I));let Ae=!1;Ee.length!==b.cameras.length&&(b.cameras.length=0,Ae=!0);for(let $e=0;$e<Ee.length;$e++){let Ie=Ee[$e],Je=null;if(v!==null)Je=v.getViewport(Ie);else{let Ge=h.getViewSubImage(f,Ie);Je=Ge.viewport,$e===0&&(e.setRenderTargetTextures(I,Ge.colorTexture,f.ignoreDepthValues?void 0:Ge.depthStencilTexture),e.setRenderTarget(I))}let Be=S[$e];Be===void 0&&(Be=new gn,Be.layers.enable($e),Be.viewport=new Bt,S[$e]=Be),Be.matrix.fromArray(Ie.transform.matrix),Be.matrix.decompose(Be.position,Be.quaternion,Be.scale),Be.projectionMatrix.fromArray(Ie.projectionMatrix),Be.projectionMatrixInverse.copy(Be.projectionMatrix).invert(),Be.viewport.set(Je.x,Je.y,Je.width,Je.height),$e===0&&(b.matrix.copy(Be.matrix),b.matrix.decompose(b.position,b.quaternion,b.scale)),Ae===!0&&b.cameras.push(Be)}let Oe=s.enabledFeatures;if(Oe&&Oe.includes("depth-sensing")){let $e=h.getDepthInformation(Ee[0]);$e&&$e.isValid&&$e.texture&&_.init(e,$e,s.renderState)}}for(let Ee=0;Ee<R.length;Ee++){let Ae=A[Ee],Oe=R[Ee];Ae!==null&&Oe!==void 0&&Oe.update(Ae,me,c||o)}Te&&Te(re,me),me.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:me}),x=null}let et=new jd;et.setAnimationLoop(Ce),this.setAnimationLoop=function(re){Te=re},this.dispose=function(){}}},ts=new Si,Uy=new Ft;function Ny(i,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,Wd(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,I,R,A){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),h(m,p)):p.isMeshPhongMaterial?(r(m,p),d(m,p)):p.isMeshStandardMaterial?(r(m,p),f(m,p),p.isMeshPhysicalMaterial&&v(m,p,A)):p.isMeshMatcapMaterial?(r(m,p),x(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),_(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?l(m,p,I,R):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===En&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===En&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let I=e.get(p),R=I.envMap,A=I.envMapRotation;R&&(m.envMap.value=R,ts.copy(A),ts.x*=-1,ts.y*=-1,ts.z*=-1,R.isCubeTexture&&R.isRenderTargetTexture===!1&&(ts.y*=-1,ts.z*=-1),m.envMapRotation.value.setFromMatrix4(Uy.makeRotationFromEuler(ts)),m.flipEnvMap.value=R.isCubeTexture&&R.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,I,R){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*I,m.scale.value=R*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function d(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function h(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function f(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function v(m,p,I){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===En&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=I.texture,m.transmissionSamplerSize.value.set(I.width,I.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function x(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){let I=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(I.matrixWorld),m.nearDistance.value=I.shadow.camera.near,m.farDistance.value=I.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Fy(i,e,t,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(I,R){let A=R.program;n.uniformBlockBinding(I,A)}function c(I,R){let A=s[I.id];A===void 0&&(x(I),A=d(I),s[I.id]=A,I.addEventListener("dispose",m));let B=R.program;n.updateUBOMapping(I,B);let N=e.render.frame;r[I.id]!==N&&(f(I),r[I.id]=N)}function d(I){let R=h();I.__bindingPointIndex=R;let A=i.createBuffer(),B=I.__size,N=I.usage;return i.bindBuffer(i.UNIFORM_BUFFER,A),i.bufferData(i.UNIFORM_BUFFER,B,N),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,R,A),A}function h(){for(let I=0;I<a;I++)if(o.indexOf(I)===-1)return o.push(I),I;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(I){let R=s[I.id],A=I.uniforms,B=I.__cache;i.bindBuffer(i.UNIFORM_BUFFER,R);for(let N=0,P=A.length;N<P;N++){let U=Array.isArray(A[N])?A[N]:[A[N]];for(let S=0,b=U.length;S<b;S++){let L=U[S];if(v(L,N,S,B)===!0){let G=L.__offset,O=Array.isArray(L.value)?L.value:[L.value],Q=0;for(let ae=0;ae<O.length;ae++){let q=O[ae],K=_(q);typeof q=="number"||typeof q=="boolean"?(L.__data[0]=q,i.bufferSubData(i.UNIFORM_BUFFER,G+Q,L.__data)):q.isMatrix3?(L.__data[0]=q.elements[0],L.__data[1]=q.elements[1],L.__data[2]=q.elements[2],L.__data[3]=0,L.__data[4]=q.elements[3],L.__data[5]=q.elements[4],L.__data[6]=q.elements[5],L.__data[7]=0,L.__data[8]=q.elements[6],L.__data[9]=q.elements[7],L.__data[10]=q.elements[8],L.__data[11]=0):(q.toArray(L.__data,Q),Q+=K.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,G,L.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function v(I,R,A,B){let N=I.value,P=R+"_"+A;if(B[P]===void 0)return typeof N=="number"||typeof N=="boolean"?B[P]=N:B[P]=N.clone(),!0;{let U=B[P];if(typeof N=="number"||typeof N=="boolean"){if(U!==N)return B[P]=N,!0}else if(U.equals(N)===!1)return U.copy(N),!0}return!1}function x(I){let R=I.uniforms,A=0,B=16;for(let P=0,U=R.length;P<U;P++){let S=Array.isArray(R[P])?R[P]:[R[P]];for(let b=0,L=S.length;b<L;b++){let G=S[b],O=Array.isArray(G.value)?G.value:[G.value];for(let Q=0,ae=O.length;Q<ae;Q++){let q=O[Q],K=_(q),j=A%B,ze=j%K.boundary,se=j+ze;A+=ze,se!==0&&B-se<K.storage&&(A+=B-se),G.__data=new Float32Array(K.storage/Float32Array.BYTES_PER_ELEMENT),G.__offset=A,A+=K.storage}}}let N=A%B;return N>0&&(A+=B-N),I.__size=A,I.__cache={},this}function _(I){let R={boundary:0,storage:0};return typeof I=="number"||typeof I=="boolean"?(R.boundary=4,R.storage=4):I.isVector2?(R.boundary=8,R.storage=8):I.isVector3||I.isColor?(R.boundary=16,R.storage=12):I.isVector4?(R.boundary=16,R.storage=16):I.isMatrix3?(R.boundary=48,R.storage=48):I.isMatrix4?(R.boundary=64,R.storage=64):I.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",I),R}function m(I){let R=I.target;R.removeEventListener("dispose",m);let A=o.indexOf(R.__bindingPointIndex);o.splice(A,1),i.deleteBuffer(s[R.id]),delete s[R.id],delete r[R.id]}function p(){for(let I in s)i.deleteBuffer(s[I]);o=[],s={},r={}}return{bind:l,update:c,dispose:p}}var Xa=class{constructor(e={}){let{canvas:t=Hf(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1,reverseDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let v;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");v=n.getContextAttributes().alpha}else v=o;let x=new Uint32Array(4),_=new Int32Array(4),m=null,p=null,I=[],R=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=bn,this.toneMapping=Ui,this.toneMappingExposure=1;let A=this,B=!1,N=0,P=0,U=null,S=-1,b=null,L=new Bt,G=new Bt,O=null,Q=new Et(0),ae=0,q=t.width,K=t.height,j=1,ze=null,se=null,Te=new Bt(0,0,q,K),Ce=new Bt(0,0,q,K),et=!1,re=new Ga,me=!1,Ee=!1,Ae=new Ft,Oe=new Ft,$e=new ce,Ie=new Bt,Je={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Be=!1;function Ge(){return U===null?j:1}let X=n;function Ke(u,M){return t.getContext(u,M)}try{let u={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${gc}`),t.addEventListener("webglcontextlost",ie,!1),t.addEventListener("webglcontextrestored",ue,!1),t.addEventListener("webglcontextcreationerror",xe,!1),X===null){let M="webgl2";if(X=Ke(M,u),X===null)throw Ke(M)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(u){throw console.error("THREE.WebGLRenderer: "+u.message),u}let Re,he,de,fe,ve,E,y,D,ee,oe,le,H,$,te,pe,J,be,ye,Se,Ue,We,Le,Fe,Y;function Pe(){Re=new e0(X),Re.init(),Le=new Py(X,Re),he=new Yg(X,Re,e,Le),de=new zy(X,Re),he.reverseDepthBuffer&&f&&de.buffers.depth.setReversed(!0),fe=new i0(X),ve=new vy,E=new Ry(X,Re,de,ve,he,Le,fe),y=new $g(A),D=new Qg(A),ee=new um(X),Fe=new Xg(X,ee),oe=new t0(X,ee,fe,Fe),le=new r0(X,oe,ee,fe),Se=new s0(X,he,E),J=new qg(ve),H=new my(A,y,D,Re,he,Fe,J),$=new Ny(A,ve),te=new yy,pe=new Ey(Re),ye=new jg(A,y,D,de,le,v,l),be=new Ay(A,le,he),Y=new Fy(X,fe,he,de),Ue=new Zg(X,Re,fe),We=new n0(X,Re,fe),fe.programs=H.programs,A.capabilities=he,A.extensions=Re,A.properties=ve,A.renderLists=te,A.shadowMap=be,A.state=de,A.info=fe}Pe();let W=new ic(A,X);this.xr=W,this.getContext=function(){return X},this.getContextAttributes=function(){return X.getContextAttributes()},this.forceContextLoss=function(){let u=Re.get("WEBGL_lose_context");u&&u.loseContext()},this.forceContextRestore=function(){let u=Re.get("WEBGL_lose_context");u&&u.restoreContext()},this.getPixelRatio=function(){return j},this.setPixelRatio=function(u){u!==void 0&&(j=u,this.setSize(q,K,!1))},this.getSize=function(u){return u.set(q,K)},this.setSize=function(u,M,k=!0){if(W.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}q=u,K=M,t.width=Math.floor(u*j),t.height=Math.floor(M*j),k===!0&&(t.style.width=u+"px",t.style.height=M+"px"),this.setViewport(0,0,u,M)},this.getDrawingBufferSize=function(u){return u.set(q*j,K*j).floor()},this.setDrawingBufferSize=function(u,M,k){q=u,K=M,j=k,t.width=Math.floor(u*k),t.height=Math.floor(M*k),this.setViewport(0,0,u,M)},this.getCurrentViewport=function(u){return u.copy(L)},this.getViewport=function(u){return u.copy(Te)},this.setViewport=function(u,M,k,w){u.isVector4?Te.set(u.x,u.y,u.z,u.w):Te.set(u,M,k,w),de.viewport(L.copy(Te).multiplyScalar(j).round())},this.getScissor=function(u){return u.copy(Ce)},this.setScissor=function(u,M,k,w){u.isVector4?Ce.set(u.x,u.y,u.z,u.w):Ce.set(u,M,k,w),de.scissor(G.copy(Ce).multiplyScalar(j).round())},this.getScissorTest=function(){return et},this.setScissorTest=function(u){de.setScissorTest(et=u)},this.setOpaqueSort=function(u){ze=u},this.setTransparentSort=function(u){se=u},this.getClearColor=function(u){return u.copy(ye.getClearColor())},this.setClearColor=function(){ye.setClearColor.apply(ye,arguments)},this.getClearAlpha=function(){return ye.getClearAlpha()},this.setClearAlpha=function(){ye.setClearAlpha.apply(ye,arguments)},this.clear=function(u=!0,M=!0,k=!0){let w=0;if(u){let g=!1;if(U!==null){let z=U.texture.format;g=z===Tc||z===wc||z===Ec}if(g){let z=U.texture.type,T=z===Dn||z===ls||z===Pr||z===Ks||z===Mc||z===bc,C=ye.getClearColor(),F=ye.getClearAlpha(),ne=C.r,_e=C.g,we=C.b;T?(x[0]=ne,x[1]=_e,x[2]=we,x[3]=F,X.clearBufferuiv(X.COLOR,0,x)):(_[0]=ne,_[1]=_e,_[2]=we,_[3]=F,X.clearBufferiv(X.COLOR,0,_))}else w|=X.COLOR_BUFFER_BIT}M&&(w|=X.DEPTH_BUFFER_BIT),k&&(w|=X.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),X.clear(w)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ie,!1),t.removeEventListener("webglcontextrestored",ue,!1),t.removeEventListener("webglcontextcreationerror",xe,!1),te.dispose(),pe.dispose(),ve.dispose(),y.dispose(),D.dispose(),le.dispose(),Fe.dispose(),Y.dispose(),H.dispose(),W.dispose(),W.removeEventListener("sessionstart",ht),W.removeEventListener("sessionend",_t),tt.stop()};function ie(u){u.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),B=!0}function ue(){console.log("THREE.WebGLRenderer: Context Restored."),B=!1;let u=fe.autoReset,M=be.enabled,k=be.autoUpdate,w=be.needsUpdate,g=be.type;Pe(),fe.autoReset=u,be.enabled=M,be.autoUpdate=k,be.needsUpdate=w,be.type=g}function xe(u){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",u.statusMessage)}function De(u){let M=u.target;M.removeEventListener("dispose",De),Xe(M)}function Xe(u){Z(u),ve.remove(u)}function Z(u){let M=ve.get(u).programs;M!==void 0&&(M.forEach(function(k){H.releaseProgram(k)}),u.isShaderMaterial&&H.releaseShaderCache(u))}this.renderBufferDirect=function(u,M,k,w,g,z){M===null&&(M=Je);let T=g.isMesh&&g.matrixWorld.determinant()<0,C=ft(u,M,k,w,g);de.setMaterial(w,T);let F=k.index,ne=1;if(w.wireframe===!0){if(F=oe.getWireframeAttribute(k),F===void 0)return;ne=2}let _e=k.drawRange,we=k.attributes.position,Ve=_e.start*ne,Ze=(_e.start+_e.count)*ne;z!==null&&(Ve=Math.max(Ve,z.start*ne),Ze=Math.min(Ze,(z.start+z.count)*ne)),F!==null?(Ve=Math.max(Ve,0),Ze=Math.min(Ze,F.count)):we!=null&&(Ve=Math.max(Ve,0),Ze=Math.min(Ze,we.count));let Qe=Ze-Ve;if(Qe<0||Qe===1/0)return;Fe.setup(g,w,C,k,F);let mt,at=Ue;if(F!==null&&(mt=ee.get(F),at=We,at.setIndex(mt)),g.isMesh)w.wireframe===!0?(de.setLineWidth(w.wireframeLinewidth*Ge()),at.setMode(X.LINES)):at.setMode(X.TRIANGLES);else if(g.isLine){let je=w.linewidth;je===void 0&&(je=1),de.setLineWidth(je*Ge()),g.isLineSegments?at.setMode(X.LINES):g.isLineLoop?at.setMode(X.LINE_LOOP):at.setMode(X.LINE_STRIP)}else g.isPoints?at.setMode(X.POINTS):g.isSprite&&at.setMode(X.TRIANGLES);if(g.isBatchedMesh)if(g._multiDrawInstances!==null)at.renderMultiDrawInstances(g._multiDrawStarts,g._multiDrawCounts,g._multiDrawCount,g._multiDrawInstances);else if(Re.get("WEBGL_multi_draw"))at.renderMultiDraw(g._multiDrawStarts,g._multiDrawCounts,g._multiDrawCount);else{let je=g._multiDrawStarts,dt=g._multiDrawCounts,ot=g._multiDrawCount,At=F?ee.get(F).bytesPerElement:1,Lt=ve.get(w).currentProgram.getUniforms();for(let ct=0;ct<ot;ct++)Lt.setValue(X,"_gl_DrawID",ct),at.render(je[ct]/At,dt[ct])}else if(g.isInstancedMesh)at.renderInstances(Ve,Qe,g.count);else if(k.isInstancedBufferGeometry){let je=k._maxInstanceCount!==void 0?k._maxInstanceCount:1/0,dt=Math.min(k.instanceCount,je);at.renderInstances(Ve,Qe,dt)}else at.render(Ve,Qe)};function ge(u,M,k){u.transparent===!0&&u.side===yi&&u.forceSinglePass===!1?(u.side=En,u.needsUpdate=!0,it(u,M,k),u.side=Ni,u.needsUpdate=!0,it(u,M,k),u.side=yi):it(u,M,k)}this.compile=function(u,M,k=null){k===null&&(k=u),p=pe.get(k),p.init(M),R.push(p),k.traverseVisible(function(g){g.isLight&&g.layers.test(M.layers)&&(p.pushLight(g),g.castShadow&&p.pushShadow(g))}),u!==k&&u.traverseVisible(function(g){g.isLight&&g.layers.test(M.layers)&&(p.pushLight(g),g.castShadow&&p.pushShadow(g))}),p.setupLights();let w=new Set;return u.traverse(function(g){if(!(g.isMesh||g.isPoints||g.isLine||g.isSprite))return;let z=g.material;if(z)if(Array.isArray(z))for(let T=0;T<z.length;T++){let C=z[T];ge(C,k,g),w.add(C)}else ge(z,k,g),w.add(z)}),R.pop(),p=null,w},this.compileAsync=function(u,M,k=null){let w=this.compile(u,M,k);return new Promise(g=>{function z(){if(w.forEach(function(T){ve.get(T).currentProgram.isReady()&&w.delete(T)}),w.size===0){g(u);return}setTimeout(z,10)}Re.get("KHR_parallel_shader_compile")!==null?z():setTimeout(z,10)})};let Me=null;function Ne(u){Me&&Me(u)}function ht(){tt.stop()}function _t(){tt.start()}let tt=new jd;tt.setAnimationLoop(Ne),typeof self<"u"&&tt.setContext(self),this.setAnimationLoop=function(u){Me=u,W.setAnimationLoop(u),u===null?tt.stop():tt.start()},W.addEventListener("sessionstart",ht),W.addEventListener("sessionend",_t),this.render=function(u,M){if(M!==void 0&&M.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(B===!0)return;if(u.matrixWorldAutoUpdate===!0&&u.updateMatrixWorld(),M.parent===null&&M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),W.enabled===!0&&W.isPresenting===!0&&(W.cameraAutoUpdate===!0&&W.updateCamera(M),M=W.getCamera()),u.isScene===!0&&u.onBeforeRender(A,u,M,U),p=pe.get(u,R.length),p.init(M),R.push(p),Oe.multiplyMatrices(M.projectionMatrix,M.matrixWorldInverse),re.setFromProjectionMatrix(Oe),Ee=this.localClippingEnabled,me=J.init(this.clippingPlanes,Ee),m=te.get(u,I.length),m.init(),I.push(m),W.enabled===!0&&W.isPresenting===!0){let z=A.xr.getDepthSensingMesh();z!==null&&Mt(z,M,-1/0,A.sortObjects)}Mt(u,M,0,A.sortObjects),m.finish(),A.sortObjects===!0&&m.sort(ze,se),Be=W.enabled===!1||W.isPresenting===!1||W.hasDepthSensing()===!1,Be&&ye.addToRenderList(m,u),this.info.render.frame++,me===!0&&J.beginShadows();let k=p.state.shadowsArray;be.render(k,u,M),me===!0&&J.endShadows(),this.info.autoReset===!0&&this.info.reset();let w=m.opaque,g=m.transmissive;if(p.setupLights(),M.isArrayCamera){let z=M.cameras;if(g.length>0)for(let T=0,C=z.length;T<C;T++){let F=z[T];It(w,g,u,F)}Be&&ye.render(u);for(let T=0,C=z.length;T<C;T++){let F=z[T];Zt(m,u,F,F.viewport)}}else g.length>0&&It(w,g,u,M),Be&&ye.render(u),Zt(m,u,M);U!==null&&(E.updateMultisampleRenderTarget(U),E.updateRenderTargetMipmap(U)),u.isScene===!0&&u.onAfterRender(A,u,M),Fe.resetDefaultState(),S=-1,b=null,R.pop(),R.length>0?(p=R[R.length-1],me===!0&&J.setGlobalState(A.clippingPlanes,p.state.camera)):p=null,I.pop(),I.length>0?m=I[I.length-1]:m=null};function Mt(u,M,k,w){if(u.visible===!1)return;if(u.layers.test(M.layers)){if(u.isGroup)k=u.renderOrder;else if(u.isLOD)u.autoUpdate===!0&&u.update(M);else if(u.isLight)p.pushLight(u),u.castShadow&&p.pushShadow(u);else if(u.isSprite){if(!u.frustumCulled||re.intersectsSprite(u)){w&&Ie.setFromMatrixPosition(u.matrixWorld).applyMatrix4(Oe);let T=le.update(u),C=u.material;C.visible&&m.push(u,T,C,k,Ie.z,null)}}else if((u.isMesh||u.isLine||u.isPoints)&&(!u.frustumCulled||re.intersectsObject(u))){let T=le.update(u),C=u.material;if(w&&(u.boundingSphere!==void 0?(u.boundingSphere===null&&u.computeBoundingSphere(),Ie.copy(u.boundingSphere.center)):(T.boundingSphere===null&&T.computeBoundingSphere(),Ie.copy(T.boundingSphere.center)),Ie.applyMatrix4(u.matrixWorld).applyMatrix4(Oe)),Array.isArray(C)){let F=T.groups;for(let ne=0,_e=F.length;ne<_e;ne++){let we=F[ne],Ve=C[we.materialIndex];Ve&&Ve.visible&&m.push(u,T,Ve,k,Ie.z,we)}}else C.visible&&m.push(u,T,C,k,Ie.z,null)}}let z=u.children;for(let T=0,C=z.length;T<C;T++)Mt(z[T],M,k,w)}function Zt(u,M,k,w){let g=u.opaque,z=u.transmissive,T=u.transparent;p.setupLightsView(k),me===!0&&J.setGlobalState(A.clippingPlanes,k),w&&de.viewport(L.copy(w)),g.length>0&&Ct(g,M,k),z.length>0&&Ct(z,M,k),T.length>0&&Ct(T,M,k),de.buffers.depth.setTest(!0),de.buffers.depth.setMask(!0),de.buffers.color.setMask(!0),de.setPolygonOffset(!1)}function It(u,M,k,w){if((k.isScene===!0?k.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[w.id]===void 0&&(p.state.transmissionRenderTarget[w.id]=new yn(1,1,{generateMipmaps:!0,type:Re.has("EXT_color_buffer_half_float")||Re.has("EXT_color_buffer_float")?ps:Dn,minFilter:os,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:wt.workingColorSpace}));let z=p.state.transmissionRenderTarget[w.id],T=w.viewport||L;z.setSize(T.z,T.w);let C=A.getRenderTarget();A.setRenderTarget(z),A.getClearColor(Q),ae=A.getClearAlpha(),ae<1&&A.setClearColor(16777215,.5),A.clear(),Be&&ye.render(k);let F=A.toneMapping;A.toneMapping=Ui;let ne=w.viewport;if(w.viewport!==void 0&&(w.viewport=void 0),p.setupLightsView(w),me===!0&&J.setGlobalState(A.clippingPlanes,w),Ct(u,k,w),E.updateMultisampleRenderTarget(z),E.updateRenderTargetMipmap(z),Re.has("WEBGL_multisampled_render_to_texture")===!1){let _e=!1;for(let we=0,Ve=M.length;we<Ve;we++){let Ze=M[we],Qe=Ze.object,mt=Ze.geometry,at=Ze.material,je=Ze.group;if(at.side===yi&&Qe.layers.test(w.layers)){let dt=at.side;at.side=En,at.needsUpdate=!0,Kt(Qe,k,w,mt,at,je),at.side=dt,at.needsUpdate=!0,_e=!0}}_e===!0&&(E.updateMultisampleRenderTarget(z),E.updateRenderTargetMipmap(z))}A.setRenderTarget(C),A.setClearColor(Q,ae),ne!==void 0&&(w.viewport=ne),A.toneMapping=F}function Ct(u,M,k){let w=M.isScene===!0?M.overrideMaterial:null;for(let g=0,z=u.length;g<z;g++){let T=u[g],C=T.object,F=T.geometry,ne=w===null?T.material:w,_e=T.group;C.layers.test(k.layers)&&Kt(C,M,k,F,ne,_e)}}function Kt(u,M,k,w,g,z){u.onBeforeRender(A,M,k,w,g,z),u.modelViewMatrix.multiplyMatrices(k.matrixWorldInverse,u.matrixWorld),u.normalMatrix.getNormalMatrix(u.modelViewMatrix),g.onBeforeRender(A,M,k,w,u,z),g.transparent===!0&&g.side===yi&&g.forceSinglePass===!1?(g.side=En,g.needsUpdate=!0,A.renderBufferDirect(k,M,w,g,u,z),g.side=Ni,g.needsUpdate=!0,A.renderBufferDirect(k,M,w,g,u,z),g.side=yi):A.renderBufferDirect(k,M,w,g,u,z),u.onAfterRender(A,M,k,w,g,z)}function it(u,M,k){M.isScene!==!0&&(M=Je);let w=ve.get(u),g=p.state.lights,z=p.state.shadowsArray,T=g.state.version,C=H.getParameters(u,g.state,z,M,k),F=H.getProgramCacheKey(C),ne=w.programs;w.environment=u.isMeshStandardMaterial?M.environment:null,w.fog=M.fog,w.envMap=(u.isMeshStandardMaterial?D:y).get(u.envMap||w.environment),w.envMapRotation=w.environment!==null&&u.envMap===null?M.environmentRotation:u.envMapRotation,ne===void 0&&(u.addEventListener("dispose",De),ne=new Map,w.programs=ne);let _e=ne.get(F);if(_e!==void 0){if(w.currentProgram===_e&&w.lightsStateVersion===T)return xt(u,C),_e}else C.uniforms=H.getUniforms(u),u.onBeforeCompile(C,A),_e=H.acquireProgram(C,F),ne.set(F,_e),w.uniforms=C.uniforms;let we=w.uniforms;return(!u.isShaderMaterial&&!u.isRawShaderMaterial||u.clipping===!0)&&(we.clippingPlanes=J.uniform),xt(u,C),w.needsLights=ti(u),w.lightsStateVersion=T,w.needsLights&&(we.ambientLightColor.value=g.state.ambient,we.lightProbe.value=g.state.probe,we.directionalLights.value=g.state.directional,we.directionalLightShadows.value=g.state.directionalShadow,we.spotLights.value=g.state.spot,we.spotLightShadows.value=g.state.spotShadow,we.rectAreaLights.value=g.state.rectArea,we.ltc_1.value=g.state.rectAreaLTC1,we.ltc_2.value=g.state.rectAreaLTC2,we.pointLights.value=g.state.point,we.pointLightShadows.value=g.state.pointShadow,we.hemisphereLights.value=g.state.hemi,we.directionalShadowMap.value=g.state.directionalShadowMap,we.directionalShadowMatrix.value=g.state.directionalShadowMatrix,we.spotShadowMap.value=g.state.spotShadowMap,we.spotLightMatrix.value=g.state.spotLightMatrix,we.spotLightMap.value=g.state.spotLightMap,we.pointShadowMap.value=g.state.pointShadowMap,we.pointShadowMatrix.value=g.state.pointShadowMatrix),w.currentProgram=_e,w.uniformsList=null,_e}function bt(u){if(u.uniformsList===null){let M=u.currentProgram.getUniforms();u.uniformsList=Zs.seqWithValue(M.seq,u.uniforms)}return u.uniformsList}function xt(u,M){let k=ve.get(u);k.outputColorSpace=M.outputColorSpace,k.batching=M.batching,k.batchingColor=M.batchingColor,k.instancing=M.instancing,k.instancingColor=M.instancingColor,k.instancingMorph=M.instancingMorph,k.skinning=M.skinning,k.morphTargets=M.morphTargets,k.morphNormals=M.morphNormals,k.morphColors=M.morphColors,k.morphTargetsCount=M.morphTargetsCount,k.numClippingPlanes=M.numClippingPlanes,k.numIntersection=M.numClipIntersection,k.vertexAlphas=M.vertexAlphas,k.vertexTangents=M.vertexTangents,k.toneMapping=M.toneMapping}function ft(u,M,k,w,g){M.isScene!==!0&&(M=Je),E.resetTextureUnits();let z=M.fog,T=w.isMeshStandardMaterial?M.environment:null,C=U===null?A.outputColorSpace:U.isXRRenderTarget===!0?U.texture.colorSpace:rr,F=(w.isMeshStandardMaterial?D:y).get(w.envMap||T),ne=w.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,_e=!!k.attributes.tangent&&(!!w.normalMap||w.anisotropy>0),we=!!k.morphAttributes.position,Ve=!!k.morphAttributes.normal,Ze=!!k.morphAttributes.color,Qe=Ui;w.toneMapped&&(U===null||U.isXRRenderTarget===!0)&&(Qe=A.toneMapping);let mt=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,at=mt!==void 0?mt.length:0,je=ve.get(w),dt=p.state.lights;if(me===!0&&(Ee===!0||u!==b)){let qt=u===b&&w.id===S;J.setState(w,u,qt)}let ot=!1;w.version===je.__version?(je.needsLights&&je.lightsStateVersion!==dt.state.version||je.outputColorSpace!==C||g.isBatchedMesh&&je.batching===!1||!g.isBatchedMesh&&je.batching===!0||g.isBatchedMesh&&je.batchingColor===!0&&g.colorTexture===null||g.isBatchedMesh&&je.batchingColor===!1&&g.colorTexture!==null||g.isInstancedMesh&&je.instancing===!1||!g.isInstancedMesh&&je.instancing===!0||g.isSkinnedMesh&&je.skinning===!1||!g.isSkinnedMesh&&je.skinning===!0||g.isInstancedMesh&&je.instancingColor===!0&&g.instanceColor===null||g.isInstancedMesh&&je.instancingColor===!1&&g.instanceColor!==null||g.isInstancedMesh&&je.instancingMorph===!0&&g.morphTexture===null||g.isInstancedMesh&&je.instancingMorph===!1&&g.morphTexture!==null||je.envMap!==F||w.fog===!0&&je.fog!==z||je.numClippingPlanes!==void 0&&(je.numClippingPlanes!==J.numPlanes||je.numIntersection!==J.numIntersection)||je.vertexAlphas!==ne||je.vertexTangents!==_e||je.morphTargets!==we||je.morphNormals!==Ve||je.morphColors!==Ze||je.toneMapping!==Qe||je.morphTargetsCount!==at)&&(ot=!0):(ot=!0,je.__version=w.version);let At=je.currentProgram;ot===!0&&(At=it(w,M,g));let Lt=!1,ct=!1,Tt=!1,st=At.getUniforms(),Rt=je.uniforms;if(de.useProgram(At.program)&&(Lt=!0,ct=!0,Tt=!0),w.id!==S&&(S=w.id,ct=!0),Lt||b!==u){de.buffers.depth.getReversed()?(Ae.copy(u.projectionMatrix),Wf(Ae),jf(Ae),st.setValue(X,"projectionMatrix",Ae)):st.setValue(X,"projectionMatrix",u.projectionMatrix),st.setValue(X,"viewMatrix",u.matrixWorldInverse);let Mn=st.map.cameraPosition;Mn!==void 0&&Mn.setValue(X,$e.setFromMatrixPosition(u.matrixWorld)),he.logarithmicDepthBuffer&&st.setValue(X,"logDepthBufFC",2/(Math.log(u.far+1)/Math.LN2)),(w.isMeshPhongMaterial||w.isMeshToonMaterial||w.isMeshLambertMaterial||w.isMeshBasicMaterial||w.isMeshStandardMaterial||w.isShaderMaterial)&&st.setValue(X,"isOrthographic",u.isOrthographicCamera===!0),b!==u&&(b=u,ct=!0,Tt=!0)}if(g.isSkinnedMesh){st.setOptional(X,g,"bindMatrix"),st.setOptional(X,g,"bindMatrixInverse");let qt=g.skeleton;qt&&(qt.boneTexture===null&&qt.computeBoneTexture(),st.setValue(X,"boneTexture",qt.boneTexture,E))}g.isBatchedMesh&&(st.setOptional(X,g,"batchingTexture"),st.setValue(X,"batchingTexture",g._matricesTexture,E),st.setOptional(X,g,"batchingIdTexture"),st.setValue(X,"batchingIdTexture",g._indirectTexture,E),st.setOptional(X,g,"batchingColorTexture"),g._colorsTexture!==null&&st.setValue(X,"batchingColorTexture",g._colorsTexture,E));let Dt=k.morphAttributes;if((Dt.position!==void 0||Dt.normal!==void 0||Dt.color!==void 0)&&Se.update(g,k,At),(ct||je.receiveShadow!==g.receiveShadow)&&(je.receiveShadow=g.receiveShadow,st.setValue(X,"receiveShadow",g.receiveShadow)),w.isMeshGouraudMaterial&&w.envMap!==null&&(Rt.envMap.value=F,Rt.flipEnvMap.value=F.isCubeTexture&&F.isRenderTargetTexture===!1?-1:1),w.isMeshStandardMaterial&&w.envMap===null&&M.environment!==null&&(Rt.envMapIntensity.value=M.environmentIntensity),ct&&(st.setValue(X,"toneMappingExposure",A.toneMappingExposure),je.needsLights&&_n(Rt,Tt),z&&w.fog===!0&&$.refreshFogUniforms(Rt,z),$.refreshMaterialUniforms(Rt,w,j,K,p.state.transmissionRenderTarget[u.id]),Zs.upload(X,bt(je),Rt,E)),w.isShaderMaterial&&w.uniformsNeedUpdate===!0&&(Zs.upload(X,bt(je),Rt,E),w.uniformsNeedUpdate=!1),w.isSpriteMaterial&&st.setValue(X,"center",g.center),st.setValue(X,"modelViewMatrix",g.modelViewMatrix),st.setValue(X,"normalMatrix",g.normalMatrix),st.setValue(X,"modelMatrix",g.matrixWorld),w.isShaderMaterial||w.isRawShaderMaterial){let qt=w.uniformsGroups;for(let Mn=0,jn=qt.length;Mn<jn;Mn++){let Yr=qt[Mn];Y.update(Yr,At),Y.bind(Yr,At)}}return At}function _n(u,M){u.ambientLightColor.needsUpdate=M,u.lightProbe.needsUpdate=M,u.directionalLights.needsUpdate=M,u.directionalLightShadows.needsUpdate=M,u.pointLights.needsUpdate=M,u.pointLightShadows.needsUpdate=M,u.spotLights.needsUpdate=M,u.spotLightShadows.needsUpdate=M,u.rectAreaLights.needsUpdate=M,u.hemisphereLights.needsUpdate=M}function ti(u){return u.isMeshLambertMaterial||u.isMeshToonMaterial||u.isMeshPhongMaterial||u.isMeshStandardMaterial||u.isShadowMaterial||u.isShaderMaterial&&u.lights===!0}this.getActiveCubeFace=function(){return N},this.getActiveMipmapLevel=function(){return P},this.getRenderTarget=function(){return U},this.setRenderTargetTextures=function(u,M,k){ve.get(u.texture).__webglTexture=M,ve.get(u.depthTexture).__webglTexture=k;let w=ve.get(u);w.__hasExternalTextures=!0,w.__autoAllocateDepthBuffer=k===void 0,w.__autoAllocateDepthBuffer||Re.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),w.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(u,M){let k=ve.get(u);k.__webglFramebuffer=M,k.__useDefaultFramebuffer=M===void 0},this.setRenderTarget=function(u,M=0,k=0){U=u,N=M,P=k;let w=!0,g=null,z=!1,T=!1;if(u){let F=ve.get(u);if(F.__useDefaultFramebuffer!==void 0)de.bindFramebuffer(X.FRAMEBUFFER,null),w=!1;else if(F.__webglFramebuffer===void 0)E.setupRenderTarget(u);else if(F.__hasExternalTextures)E.rebindTextures(u,ve.get(u.texture).__webglTexture,ve.get(u.depthTexture).__webglTexture);else if(u.depthBuffer){let we=u.depthTexture;if(F.__boundDepthTexture!==we){if(we!==null&&ve.has(we)&&(u.width!==we.image.width||u.height!==we.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");E.setupDepthRenderbuffer(u)}}let ne=u.texture;(ne.isData3DTexture||ne.isDataArrayTexture||ne.isCompressedArrayTexture)&&(T=!0);let _e=ve.get(u).__webglFramebuffer;u.isWebGLCubeRenderTarget?(Array.isArray(_e[M])?g=_e[M][k]:g=_e[M],z=!0):u.samples>0&&E.useMultisampledRTT(u)===!1?g=ve.get(u).__webglMultisampledFramebuffer:Array.isArray(_e)?g=_e[k]:g=_e,L.copy(u.viewport),G.copy(u.scissor),O=u.scissorTest}else L.copy(Te).multiplyScalar(j).floor(),G.copy(Ce).multiplyScalar(j).floor(),O=et;if(de.bindFramebuffer(X.FRAMEBUFFER,g)&&w&&de.drawBuffers(u,g),de.viewport(L),de.scissor(G),de.setScissorTest(O),z){let F=ve.get(u.texture);X.framebufferTexture2D(X.FRAMEBUFFER,X.COLOR_ATTACHMENT0,X.TEXTURE_CUBE_MAP_POSITIVE_X+M,F.__webglTexture,k)}else if(T){let F=ve.get(u.texture),ne=M||0;X.framebufferTextureLayer(X.FRAMEBUFFER,X.COLOR_ATTACHMENT0,F.__webglTexture,k||0,ne)}S=-1},this.readRenderTargetPixels=function(u,M,k,w,g,z,T){if(!(u&&u.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let C=ve.get(u).__webglFramebuffer;if(u.isWebGLCubeRenderTarget&&T!==void 0&&(C=C[T]),C){de.bindFramebuffer(X.FRAMEBUFFER,C);try{let F=u.texture,ne=F.format,_e=F.type;if(!he.textureFormatReadable(ne)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!he.textureTypeReadable(_e)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}M>=0&&M<=u.width-w&&k>=0&&k<=u.height-g&&X.readPixels(M,k,w,g,Le.convert(ne),Le.convert(_e),z)}finally{let F=U!==null?ve.get(U).__webglFramebuffer:null;de.bindFramebuffer(X.FRAMEBUFFER,F)}}},this.readRenderTargetPixelsAsync=async function(u,M,k,w,g,z,T){if(!(u&&u.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let C=ve.get(u).__webglFramebuffer;if(u.isWebGLCubeRenderTarget&&T!==void 0&&(C=C[T]),C){let F=u.texture,ne=F.format,_e=F.type;if(!he.textureFormatReadable(ne))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!he.textureTypeReadable(_e))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(M>=0&&M<=u.width-w&&k>=0&&k<=u.height-g){de.bindFramebuffer(X.FRAMEBUFFER,C);let we=X.createBuffer();X.bindBuffer(X.PIXEL_PACK_BUFFER,we),X.bufferData(X.PIXEL_PACK_BUFFER,z.byteLength,X.STREAM_READ),X.readPixels(M,k,w,g,Le.convert(ne),Le.convert(_e),0);let Ve=U!==null?ve.get(U).__webglFramebuffer:null;de.bindFramebuffer(X.FRAMEBUFFER,Ve);let Ze=X.fenceSync(X.SYNC_GPU_COMMANDS_COMPLETE,0);return X.flush(),await Gf(X,Ze,4),X.bindBuffer(X.PIXEL_PACK_BUFFER,we),X.getBufferSubData(X.PIXEL_PACK_BUFFER,0,z),X.deleteBuffer(we),X.deleteSync(Ze),z}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(u,M=null,k=0){u.isTexture!==!0&&(Ar("WebGLRenderer: copyFramebufferToTexture function signature has changed."),M=arguments[0]||null,u=arguments[1]);let w=Math.pow(2,-k),g=Math.floor(u.image.width*w),z=Math.floor(u.image.height*w),T=M!==null?M.x:0,C=M!==null?M.y:0;E.setTexture2D(u,0),X.copyTexSubImage2D(X.TEXTURE_2D,k,0,0,T,C,g,z),de.unbindTexture()},this.copyTextureToTexture=function(u,M,k=null,w=null,g=0){u.isTexture!==!0&&(Ar("WebGLRenderer: copyTextureToTexture function signature has changed."),w=arguments[0]||null,u=arguments[1],M=arguments[2],g=arguments[3]||0,k=null);let z,T,C,F,ne,_e,we,Ve,Ze,Qe=u.isCompressedTexture?u.mipmaps[g]:u.image;k!==null?(z=k.max.x-k.min.x,T=k.max.y-k.min.y,C=k.isBox3?k.max.z-k.min.z:1,F=k.min.x,ne=k.min.y,_e=k.isBox3?k.min.z:0):(z=Qe.width,T=Qe.height,C=Qe.depth||1,F=0,ne=0,_e=0),w!==null?(we=w.x,Ve=w.y,Ze=w.z):(we=0,Ve=0,Ze=0);let mt=Le.convert(M.format),at=Le.convert(M.type),je;M.isData3DTexture?(E.setTexture3D(M,0),je=X.TEXTURE_3D):M.isDataArrayTexture||M.isCompressedArrayTexture?(E.setTexture2DArray(M,0),je=X.TEXTURE_2D_ARRAY):(E.setTexture2D(M,0),je=X.TEXTURE_2D),X.pixelStorei(X.UNPACK_FLIP_Y_WEBGL,M.flipY),X.pixelStorei(X.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),X.pixelStorei(X.UNPACK_ALIGNMENT,M.unpackAlignment);let dt=X.getParameter(X.UNPACK_ROW_LENGTH),ot=X.getParameter(X.UNPACK_IMAGE_HEIGHT),At=X.getParameter(X.UNPACK_SKIP_PIXELS),Lt=X.getParameter(X.UNPACK_SKIP_ROWS),ct=X.getParameter(X.UNPACK_SKIP_IMAGES);X.pixelStorei(X.UNPACK_ROW_LENGTH,Qe.width),X.pixelStorei(X.UNPACK_IMAGE_HEIGHT,Qe.height),X.pixelStorei(X.UNPACK_SKIP_PIXELS,F),X.pixelStorei(X.UNPACK_SKIP_ROWS,ne),X.pixelStorei(X.UNPACK_SKIP_IMAGES,_e);let Tt=u.isDataArrayTexture||u.isData3DTexture,st=M.isDataArrayTexture||M.isData3DTexture;if(u.isRenderTargetTexture||u.isDepthTexture){let Rt=ve.get(u),Dt=ve.get(M),qt=ve.get(Rt.__renderTarget),Mn=ve.get(Dt.__renderTarget);de.bindFramebuffer(X.READ_FRAMEBUFFER,qt.__webglFramebuffer),de.bindFramebuffer(X.DRAW_FRAMEBUFFER,Mn.__webglFramebuffer);for(let jn=0;jn<C;jn++)Tt&&X.framebufferTextureLayer(X.READ_FRAMEBUFFER,X.COLOR_ATTACHMENT0,ve.get(u).__webglTexture,g,_e+jn),u.isDepthTexture?(st&&X.framebufferTextureLayer(X.DRAW_FRAMEBUFFER,X.COLOR_ATTACHMENT0,ve.get(M).__webglTexture,g,Ze+jn),X.blitFramebuffer(F,ne,z,T,we,Ve,z,T,X.DEPTH_BUFFER_BIT,X.NEAREST)):st?X.copyTexSubImage3D(je,g,we,Ve,Ze+jn,F,ne,z,T):X.copyTexSubImage2D(je,g,we,Ve,Ze+jn,F,ne,z,T);de.bindFramebuffer(X.READ_FRAMEBUFFER,null),de.bindFramebuffer(X.DRAW_FRAMEBUFFER,null)}else st?u.isDataTexture||u.isData3DTexture?X.texSubImage3D(je,g,we,Ve,Ze,z,T,C,mt,at,Qe.data):M.isCompressedArrayTexture?X.compressedTexSubImage3D(je,g,we,Ve,Ze,z,T,C,mt,Qe.data):X.texSubImage3D(je,g,we,Ve,Ze,z,T,C,mt,at,Qe):u.isDataTexture?X.texSubImage2D(X.TEXTURE_2D,g,we,Ve,z,T,mt,at,Qe.data):u.isCompressedTexture?X.compressedTexSubImage2D(X.TEXTURE_2D,g,we,Ve,Qe.width,Qe.height,mt,Qe.data):X.texSubImage2D(X.TEXTURE_2D,g,we,Ve,z,T,mt,at,Qe);X.pixelStorei(X.UNPACK_ROW_LENGTH,dt),X.pixelStorei(X.UNPACK_IMAGE_HEIGHT,ot),X.pixelStorei(X.UNPACK_SKIP_PIXELS,At),X.pixelStorei(X.UNPACK_SKIP_ROWS,Lt),X.pixelStorei(X.UNPACK_SKIP_IMAGES,ct),g===0&&M.generateMipmaps&&X.generateMipmap(je),de.unbindTexture()},this.copyTextureToTexture3D=function(u,M,k=null,w=null,g=0){return u.isTexture!==!0&&(Ar("WebGLRenderer: copyTextureToTexture3D function signature has changed."),k=arguments[0]||null,w=arguments[1]||null,u=arguments[2],M=arguments[3],g=arguments[4]||0),Ar('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(u,M,k,w,g)},this.initRenderTarget=function(u){ve.get(u).__webglFramebuffer===void 0&&E.setupRenderTarget(u)},this.initTexture=function(u){u.isCubeTexture?E.setTextureCube(u,0):u.isData3DTexture?E.setTexture3D(u,0):u.isDataArrayTexture||u.isCompressedArrayTexture?E.setTexture2DArray(u,0):E.setTexture2D(u,0),de.unbindTexture()},this.resetState=function(){N=0,P=0,U=null,de.reset(),Fe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return xi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorspace=wt._getDrawingBufferColorSpace(e),t.unpackColorSpace=wt._getUnpackColorSpace()}};var nr=class extends Vn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Si,this.environmentIntensity=1,this.environmentRotation=new Si,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var ir=class extends Un{constructor(e=null,t=1,n=1,s,r,o,a,l,c=pn,d=pn,h,f){super(null,o,a,l,c,d,s,r,h,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Za=class extends Gt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Bs=new Ft,bd=new Ft,Sa=[],Sd=new bi,Oy=new Ft,wr=new an,Tr=new Oi,Ya=class extends an{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Za(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Oy)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new bi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Bs),Sd.copy(e.boundingBox).applyMatrix4(Bs),this.boundingBox.union(Sd)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Oi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Bs),Tr.copy(e.boundingSphere).applyMatrix4(Bs),this.boundingSphere.union(Tr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(wr.geometry=this.geometry,wr.material=this.material,wr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Tr.copy(this.boundingSphere),Tr.applyMatrix4(n),e.ray.intersectsSphere(Tr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Bs),bd.multiplyMatrices(n,Bs),wr.matrixWorld=bd,wr.raycast(e,Sa);for(let o=0,a=Sa.length;o<a;o++){let l=Sa[o];l.instanceId=r,l.object=this,t.push(l)}Sa.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Za(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ir(new Float32Array(s*this.count),s,this.count,Sc,ai));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*e;r[l]=a,r.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var sc=class extends cs{static get type(){return"PointsMaterial"}constructor(e){super(),this.isPointsMaterial=!0,this.color=new Et(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Ed=new Ft,rc=new Lr,Ea=new Oi,wa=new ce,qa=class extends Vn{constructor(e=new Hn,t=new sc){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ea.copy(n.boundingSphere),Ea.applyMatrix4(s),Ea.radius+=r,e.ray.intersectsSphere(Ea)===!1)return;Ed.copy(s).invert(),rc.copy(e.ray).applyMatrix4(Ed);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,h=n.attributes.position;if(c!==null){let f=Math.max(0,o.start),v=Math.min(c.count,o.start+o.count);for(let x=f,_=v;x<_;x++){let m=c.getX(x);wa.fromBufferAttribute(h,m),wd(wa,m,l,s,e,t,this)}}else{let f=Math.max(0,o.start),v=Math.min(h.count,o.start+o.count);for(let x=f,_=v;x<_;x++)wa.fromBufferAttribute(h,x),wd(wa,x,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function wd(i,e,t,n,s,r,o){let a=rc.distanceSqToPoint(i);if(a<t){let l=new ce;rc.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}function Ta(i,e,t){return!i||!t&&i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function By(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var sr=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ac=class extends sr{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:wu,endingEnd:wu}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Tu:r=e,a=2*t-n;break;case Au:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Tu:o=e,l=2*n-t;break;case Au:o=1,l=n+s[1]-s[0];break;default:o=e-1,l=t}let c=(n-t)*.5,d=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=r*d,this._offsetNext=o*d}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,d=this._offsetPrev,h=this._offsetNext,f=this._weightPrev,v=this._weightNext,x=(n-t)/(s-t),_=x*x,m=_*x,p=-f*m+2*f*_-f*x,I=(1+f)*m+(-1.5-2*f)*_+(-.5+f)*x+1,R=(-1-v)*m+(1.5+v)*_+.5*x,A=v*m-v*_;for(let B=0;B!==a;++B)r[B]=p*o[d+B]+I*o[c+B]+R*o[l+B]+A*o[h+B];return r}},oc=class extends sr{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,d=(n-t)/(s-t),h=1-d;for(let f=0;f!==a;++f)r[f]=o[c+f]*h+o[l+f]*d;return r}},lc=class extends sr{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Jn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ta(t,this.TimeBufferType),this.values=Ta(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ta(e.times,Array),values:Ta(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new lc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new oc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ac(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ia:t=this.InterpolantFactoryMethodDiscrete;break;case Vl:t=this.InterpolantFactoryMethodLinear;break;case zo:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ia;case this.InterpolantFactoryMethodLinear:return Vl;case this.InterpolantFactoryMethodSmooth:return zo}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&By(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===zo,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],d=e[a+1];if(c!==d&&(a!==1||c!==e[0]))if(s)l=!0;else{let h=a*n,f=h-n,v=h+n;for(let x=0;x!==n;++x){let _=t[h+x];if(_!==t[f+x]||_!==t[v+x]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let h=a*n,f=o*n;for(let v=0;v!==n;++v)t[f+v]=t[h+v]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};Jn.prototype.TimeBufferType=Float32Array;Jn.prototype.ValueBufferType=Float32Array;Jn.prototype.DefaultInterpolation=Vl;var ds=class extends Jn{constructor(e,t,n){super(e,t,n)}};ds.prototype.ValueTypeName="bool";ds.prototype.ValueBufferType=Array;ds.prototype.DefaultInterpolation=Ia;ds.prototype.InterpolantFactoryMethodLinear=void 0;ds.prototype.InterpolantFactoryMethodSmooth=void 0;var cc=class extends Jn{};cc.prototype.ValueTypeName="color";var uc=class extends Jn{};uc.prototype.ValueTypeName="number";var dc=class extends sr{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(s-t),c=e*a;for(let d=c+a;c!==d;c+=4)oi.slerpFlat(r,0,o,c-a,o,c,l);return r}},$a=class extends Jn{InterpolantFactoryMethodLinear(e){return new dc(this.times,this.values,this.getValueSize(),e)}};$a.prototype.ValueTypeName="quaternion";$a.prototype.InterpolantFactoryMethodSmooth=void 0;var hs=class extends Jn{constructor(e,t,n){super(e,t,n)}};hs.prototype.ValueTypeName="string";hs.prototype.ValueBufferType=Array;hs.prototype.DefaultInterpolation=Ia;hs.prototype.InterpolantFactoryMethodLinear=void 0;hs.prototype.InterpolantFactoryMethodSmooth=void 0;var hc=class extends Jn{};hc.prototype.ValueTypeName="vector";var pc=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(d){a++,r===!1&&s.onStart!==void 0&&s.onStart(d,o,a),r=!0},this.itemEnd=function(d){o++,s.onProgress!==void 0&&s.onProgress(d,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(d){s.onError!==void 0&&s.onError(d)},this.resolveURL=function(d){return l?l(d):d},this.setURLModifier=function(d){return l=d,this},this.addHandler=function(d,h){return c.push(d,h),this},this.removeHandler=function(d){let h=c.indexOf(d);return h!==-1&&c.splice(h,2),this},this.getHandler=function(d){for(let h=0,f=c.length;h<f;h+=2){let v=c[h],x=c[h+1];if(v.global&&(v.lastIndex=0),v.test(d))return x}return null}}},Vy=new pc,fc=class{constructor(e){this.manager=e!==void 0?e:Vy,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};fc.DEFAULT_MATERIAL_NAME="__DEFAULT";var zc="\\[\\]\\.:\\/",Hy=new RegExp("["+zc+"]","g"),Cc="[^"+zc+"]",Gy="[^"+zc.replace("\\.","")+"]",Wy=/((?:WC+[\/:])*)/.source.replace("WC",Cc),jy=/(WCOD+)?/.source.replace("WCOD",Gy),Xy=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Cc),Zy=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Cc),Yy=new RegExp("^"+Wy+jy+Xy+Zy+"$"),qy=["material","materials","bones","map"],mc=class{constructor(e,t,n){let s=n||Ht.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Ht=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Hy,"")}static parseTrackName(e){let t=Yy.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);qy.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=n(a.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===c){c=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ht.Composite=mc;Ht.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ht.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ht.prototype.GetterByBindingType=[Ht.prototype._getValue_direct,Ht.prototype._getValue_array,Ht.prototype._getValue_arrayElement,Ht.prototype._getValue_toArray];Ht.prototype.SetterByBindingTypeAndVersioning=[[Ht.prototype._setValue_direct,Ht.prototype._setValue_direct_setNeedsUpdate,Ht.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ht.prototype._setValue_array,Ht.prototype._setValue_array_setNeedsUpdate,Ht.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ht.prototype._setValue_arrayElement,Ht.prototype._setValue_arrayElement_setNeedsUpdate,Ht.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ht.prototype._setValue_fromArray,Ht.prototype._setValue_fromArray_setNeedsUpdate,Ht.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var R_=new Float32Array(1);var Td=new Ft,Ka=class{constructor(e,t,n=0,s=1/0){this.ray=new Lr(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new Dr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Td.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Td),this}intersectObject(e,t=!0,n=[]){return vc(e,this,n,t),n.sort(Ad),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)vc(e[s],this,n,t);return n.sort(Ad),n}};function Ad(i,e){return i.distance-e.distance}function vc(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)vc(r[o],e,t,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:gc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=gc);var Ur=14400,lr=[340,-1490],Ei=512,Nr=128,wn=i=>new ce(i[0]/255,i[1]/255,i[2]/255),$d=`
uniform sampler2D uRozpis, uRozpisB;   /* řádek = úsek, sloupec = hodina; R plán města, G podle provozu. B je předchozí stav (prolnutí) */
uniform float uN, uHodina, uPrechod, uMichani, uZapnuto, uJistota;
uniform vec4 uRezim;                   /* váhy režimů: naplno, plán města, podle provozu, rozdíl */
attribute vec4 aSmer;                  /* posun do strany (x, z), strana ±1 */
attribute float aSeg;
attribute vec4 aVlast;                 /* provoz 0–1 (šířka a síla čáry), ostrost (1 měřeno, 0 odhad), zdroj čísla 0–3, náhodné číslo úseku */
attribute float aDelka;
attribute float aUl;                   /* index ulice + 1 (0 = úsek bez jména) */

vec2 hodnoty(float h) {
  vec2 uv = vec2((mod(h, 24.0) + 0.5) / 24.0, (aSeg + 0.5) / uN);
  return mix(texture2D(uRozpis, uv).rg, texture2D(uRozpisB, uv).rg, uMichani);
}
/* výkon lamp 0,5–1 podle plánu (x) a podle provozu (y); přechod mezi hodinami končí přesně v celou */
vec2 vykony() {
  float h = uHodina + uPrechod, h0 = floor(h);
  return mix(hodnoty(h0 - 1.0), hodnoty(h0), smoothstep(0.0, uPrechod, h - h0));
}
float zaklad(float s) { return 0.5 + 0.5 * pow(s, 1.1); }
/* světlo úseku: síla a stupeň teplé složky, síla a stupeň studené složky; nesviti = síť, která je jen tušit */
vec4 svetlo(out float nesviti) {
  vec2 pv = vykony();
  float zap = smoothstep(aVlast.w * 0.7, aVlast.w * 0.7 + 0.3, uZapnuto);      /* lampy se rozsvěcejí postupně, ne všechny naráz */
  float d = pv.y - pv.x;                                                       /* > 0 svítíme víc než plán, < 0 ubíráme víc */
  float dT = smoothstep(0.03, 0.2, -d), dS = smoothstep(0.03, 0.2, d);
  float sT = uRezim.x + uRezim.z + uRezim.w * dT, sS = uRezim.y + uRezim.w * dS;
  float urT = (uRezim.x + uRezim.z * pv.y + uRezim.w * dT * (0.5 + min(0.5, -d))) / max(1e-3, sT);
  float urS = (uRezim.y * pv.x + uRezim.w * dS * (0.5 + min(0.5, d))) / max(1e-3, sS);
  float sila = zaklad(aVlast.x);
  float lampy = step(0.25, max(pv.x, pv.y));                                    /* rozpis 0 = lampy města tu nejsou (dálnice): jen tlumená linka */
  nesviti = mix(1.3, ((1.0 - zap) + zap * uRezim.w * (1.0 - dT - dS) * 1.7) * (1.0 - uJistota), lampy) * (0.45 + 0.55 * sila);
  /* vrstva jistoty: nejde o světlo, ale o zdroj čísla. Měřeno teple a jasně, sčítání studeně a jasně, směs teple tlumeně, odhad studeně tlumeně */
  float z = aVlast.z;
  float jT = (z > 0.5 && z < 2.5) ? 1.0 : 0.0;
  float jas = (abs(z - 1.0) < 0.5 || z > 2.5) ? 1.0 : 0.5;
  float silaJ = (abs(z - 1.0) < 0.5 || z > 2.5) ? max(sila, 0.8) : 0.62;
  return vec4(mix(sT * sila * zap, jT * silaJ, uJistota) * lampy, mix(urT, jas, uJistota), mix(sS * sila * zap, (1.0 - jT) * silaJ, uJistota) * lampy, mix(urS, jas, uJistota));
}
`,$y=$d+`
uniform float uMpp, uVyberSila;
uniform sampler2D uVyber;              /* 1 × N: vybrané úseky (celá ulice, nebo jeden úsek) */
uniform vec4 uNajeti;                  /* najetí myší: úsek (−1 = žádný), ulice + 1 (0 = žádná), síla 0–1 */
uniform vec4 uOhnisko;
varying float vPx, vJadroPx, vHaloPx, vOstrost, vFaze, vRoztec, vZvyr, vNesviti;
varying vec4 vSvetlo;
float zvyrazni(vec4 v) {
  float seg = 1.0 - step(0.5, abs(aSeg - v.x));
  float ul = (1.0 - step(0.5, abs(aUl - v.y))) * step(0.5, v.y);
  return max(seg, ul) * v.z;
}
void main() {
  float s = aVlast.x;
  float zv = max(texture2D(uVyber, vec2(0.5, (aSeg + 0.5) / uN)).r * uVyberSila, 0.55 * zvyrazni(uNajeti));
  float jadroW = 1.8 + 2.0 * s;                                    /* polovina šířky jádra v metrech: víc aut, širší čára */
  float minPx = 0.42 + 0.95 * pow(s, 1.3);                         /* a nejméně v pixelech, ať je síť vidět i z dálky */
  float mpp = uMpp * distance(cameraPosition, vec3(position.x, 0.0, position.z));
  float jadro = max(jadroW, minPx * mpp) * (1.0 + 0.3 * zv);
  float halo = max(jadro * 4.0, 7.0 * mpp);
  vec3 w = vec3(position.x + aSmer.x * halo, 0.6, position.z + aSmer.y * halo);
  vPx = aSmer.z * halo / mpp; vJadroPx = jadro / mpp; vHaloPx = halo / mpp;
  vFaze = aDelka / 34.0; vRoztec = 34.0 / mpp;                     /* kaluže světla po 34 m, vidět jen zblízka */
  vOstrost = aVlast.y;
  float vin = 1.0 - smoothstep(uOhnisko.z, uOhnisko.w, distance(position.xz, uOhnisko.xy));
  float nesviti;
  vSvetlo = svetlo(nesviti);
  vSvetlo.x *= vin; vSvetlo.z *= vin;
  vNesviti = nesviti * vin;
  vZvyr = zv * vin;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,Ky=`
uniform vec3 uT50, uT75, uT100, uS50, uS75, uS100, uTepla, uStudena, uBila, uSit, uZem;
uniform float uDpr, uNoc;
varying float vPx, vJadroPx, vHaloPx, vOstrost, vFaze, vRoztec, vZvyr, vNesviti;
varying vec4 vSvetlo;
/* tři stupně výkonu jako tři odstíny téhož světla: 50 % tlumené, 75 % plná barva, 100 % jádro */
vec3 rampa(float p, vec3 a, vec3 b, vec3 c) { return p < 0.75 ? mix(a, b, clamp((p - 0.5) * 4.0, 0.0, 1.0)) : mix(b, c, clamp((p - 0.75) * 4.0, 0.0, 1.0)); }
void main() {
  float d = abs(vPx), aa = max(0.7 / uDpr, vJadroPx * 0.22);        /* zblízka má pás světla měkký okraj */
  float ostra = 1.0 - smoothstep(vJadroPx - aa, vJadroPx + aa, d);
  float sg = vJadroPx * 1.7 + 1.4;
  float mekka = exp(-d * d / (sg * sg)) * 0.62;                    /* odhad: měkká čára, nejistota jako neostrost */
  float jadro = mix(mekka, ostra, vOstrost);
  float u = d / vHaloPx;
  float halo = exp(-3.4 * u) * (1.0 - smoothstep(0.6, 1.0, u)) * 0.2;
  float w = smoothstep(10.0, 28.0, vRoztec);
  float fz = fract(vFaze) - 0.5;
  float kaluz = exp(-fz * fz * 20.0);
  halo *= mix(1.0, 0.35 + 1.5 * kaluz, w);
  jadro *= mix(1.0, 0.84 + 0.22 * kaluz, w);
  float kT = clamp(vSvetlo.y * 2.0 - 1.0, 0.0, 1.0), kS = clamp(vSvetlo.w * 2.0 - 1.0, 0.0, 1.0);
  vec3 c = (rampa(vSvetlo.y, uT50, uT75, uT100) * jadro + uTepla * halo * (0.22 + 0.78 * kT * kT)) * vSvetlo.x
         + (rampa(vSvetlo.w, uS50, uS75, uS100) * jadro + uStudena * halo * (0.22 + 0.78 * kS * kS)) * vSvetlo.z;
  c += (uZem * uNoc * 1.1 + uSit) * vNesviti * jadro;                                     /* lampy nesvítí nebo se rozpis neliší: síť jen tušit */
  c += uBila * vZvyr * ((1.0 - smoothstep(0.8, 1.9, d)) * 0.85 + exp(-d * d / 26.0) * 0.16);   /* vybraná ulice: bílé jádro a měkký lem */
  gl_FragColor = vec4(c, 1.0);
}`,Jy=$d+`
varying float vU;
varying vec2 vJas;
void main() {
  float s = aVlast.x;
  float sir = 14.0 + 12.0 * s;
  vec3 w = vec3(position.x + aSmer.x * sir, 0.0, position.z + aSmer.y * sir);
  vU = aSmer.z;
  float nesviti;
  vec4 sv = svetlo(nesviti);
  float mistni = mix(0.5, 1.0, smoothstep(0.25, 0.6, s));         /* lampy v malých ulicích svítí slaběji */
  vJas = vec2(sv.x * sv.y * sv.y, sv.z * sv.w * sv.w) * mistni * (1.0 - 0.75 * uJistota);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,Qy=`
uniform float uLMk;
varying float vU;
varying vec2 vJas;
void main() { float a = 1.0 - abs(vU); gl_FragColor = vec4(vJas * a * a / uLMk, 0.0, 1.0); }`,ex=`
attribute float aZpozdeni;
uniform float uObjev, uVelikost, uSila, uSenzorVyber, uDpr;
uniform vec4 uOhnisko;
varying float vA, vZ;
void main() {
  float vyb = 1.0 - step(0.5, abs(float(gl_VertexID) - uSenzorVyber));
  float a = clamp((uObjev - aZpozdeni) / 0.6, 0.0, 1.0);
  float x = (uObjev - aZpozdeni - 0.3) / 0.4;
  float z = exp(-x * x) * step(-1.5, x);
  float vin = 1.0 - smoothstep(uOhnisko.z, uOhnisko.w, distance(position.xz, uOhnisko.xy));
  vA = a * uSila * vin * (1.0 + 0.6 * vyb); vZ = z * uSila * vin;
  gl_PointSize = uVelikost * uDpr * (1.0 + 0.7 * z) * (1.0 + 1.4 * vyb);
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}`,tx=`
uniform vec3 uTepla, uJadro;
varying float vA, vZ;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float jadro = 1.0 - smoothstep(0.13, 0.22, r);
  float zar = exp(-r * 4.5) * (1.0 - smoothstep(0.7, 1.0, r));
  float I = jadro * vA + zar * (0.5 * vA + 0.7 * vZ);
  gl_FragColor = vec4(mix(uTepla, uJadro, jadro * 0.8) * I, 1.0);
}`,nx=`
uniform vec3 uStudena;
varying float vA, vZ;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float krouzek = smoothstep(0.26, 0.34, r) * (1.0 - smoothstep(0.44, 0.52, r));
  gl_FragColor = vec4(uStudena * krouzek * (0.85 * vA + 0.5 * vZ), 1.0);
}`,ix=`
varying vec3 vW;
void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,Kd=`
uniform sampler2D uL1, uL2;
uniform float uLMs, uLMk;
uniform vec2 uLMc;
uniform vec3 uTepla, uStudena;
/* v mapě je jen jas (R teplé světlo, G studené), barva se nepřepálí do bílé */
vec3 svetloMapy(vec2 xz, float a, float b) {
  vec2 uv = vec2(xz.x - uLMc.x, uLMc.y - xz.y) / uLMs + 0.5;
  vec2 L = (texture2D(uL1, uv).rg * a + texture2D(uL2, uv).rg * b) * uLMk;
  return uTepla * (1.0 - exp(-L.r)) + uStudena * (1.0 - exp(-L.g)) * 0.85;
}
float sum(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453) - 0.5; }
`,sx=Kd+`
uniform vec3 uZem, uNocBarva;
uniform float uNoc;
uniform vec4 uOhnisko;
varying vec3 vW;
void main() {
  float vin = 1.0 - smoothstep(uOhnisko.z, uOhnisko.w * 1.3, distance(vW.xz, uOhnisko.xy));
  vec3 c = uZem * uNoc + svetloMapy(vW.xz, 0.8, 1.2) * 0.68;
  c = mix(uNocBarva, c, vin);
  gl_FragColor = vec4(c + sum(gl_FragCoord.xy) / 255.0, 1.0);    /* jemný šum proti pruhům v tmavém přechodu */
}`,rx=`
varying vec3 vW, vN;
varying float vRnd;
void main() {
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
  vRnd = fract(sin(float(gl_InstanceID) * 12.9898) * 43758.5453);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,ax=Kd+`
uniform vec3 uBudova, uNocBarva;
uniform float uNoc;
uniform vec4 uOhnisko;
varying vec3 vW, vN;
varying float vRnd;
void main() {
  vec3 n = normalize(vN);
  float strecha = step(0.6, n.y);
  vec3 L = svetloMapy(vW.xz + n.xz * 11.0, 1.0, 0.6);
  float mesic = 0.8 + 0.45 * max(0.0, dot(n, normalize(vec3(-0.45, 0.65, -0.6))));
  vec3 c = uBudova * uNoc * (0.8 + 0.4 * vRnd) * mix(mesic, 1.2, strecha);
  float u = clamp(vW.y / 4.0, 0.0, 1.0);
  c += L * mix((0.95 * exp(-vW.y / 14.0) + 0.06) * (0.55 + 0.45 * u), 0.10, strecha);
  float vin = 1.0 - smoothstep(uOhnisko.z, uOhnisko.w, distance(vW.xz, uOhnisko.xy));
  gl_FragColor = vec4(mix(uNocBarva, c, vin) + sum(gl_FragCoord.xy) / 255.0, 1.0);
}`,ox="varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }",lx=`
uniform sampler2D tMap; uniform vec2 uKrok;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tMap, vUv).rgb * 0.2270270270;
  c += (texture2D(tMap, vUv + uKrok * 1.3846153846).rgb + texture2D(tMap, vUv - uKrok * 1.3846153846).rgb) * 0.3162162162;
  c += (texture2D(tMap, vUv + uKrok * 3.2307692308).rgb + texture2D(tMap, vUv - uKrok * 3.2307692308).rgb) * 0.0702702703;
  gl_FragColor = vec4(c, 1.0);
}`,cx=i=>Math.max(0,Math.min(1,Math.log(Math.max(1,i)/400)/Math.log(50)));function Jd(i,e,t){return{ulice:dx(i,e),budovy:ux(t)}}function ux(i){let e=new Float32Array(i.length*16),t=new Ft,n=new oi,s=new ce,r=new ce,o=new ce(0,1,0);return i.forEach((a,l)=>{let c=Math.sqrt(Math.max(4,a[2]));n.setFromAxisAngle(o,-a[4]*Math.PI/180),t.compose(r.set(a[0],0,-a[1]),n,s.set(c,Math.max(2.5,a[3]),c)).toArray(e,l*16)}),e}function dx(i,e){let t=0,n=0;i.forEach(v=>{let x=v.body.length/2;t+=x,n+=x-1});let s=new Float32Array(t*2*3),r=new Float32Array(t*2*4),o=new Float32Array(t*2),a=new Float32Array(t*2*4),l=new Float32Array(t*2),c=new Float32Array(t*2),d=new Uint32Array(n*6),h=0,f=0;return i.forEach(v=>{let x=v.body,_=x.length/2,m=h,p=v.zdroj===1||v.zdroj===3?1:v.zdroj===2?.45:0,I=cx(v.aut),R=Math.sin(v.i*78.233)*43758.5453%1,A=R<0?R+1:R,B=e&&e[v.i]>=0?e[v.i]+1:0,N=0,P=0,U=0;for(let S=0;S<_;S++){let b=x[2*S],L=x[2*S+1],G=0,O=0,Q=0,ae=0;if(S>0){G=b-x[2*S-2],O=L-x[2*S-1];let Te=Math.hypot(G,O);Te>.001?(G/=Te,O/=Te,N+=Te):(G=P,O=U)}if(S<_-1){Q=x[2*S+2]-b,ae=x[2*S+3]-L;let Te=Math.hypot(Q,ae);Te>.001?(Q/=Te,ae/=Te):(Q=G,ae=O)}S===0&&(G=Q,O=ae),S===_-1&&(Q=G,ae=O),P=Q,U=ae;let q=-(O+ae),K=G+Q,j=Math.hypot(q,K);j<1e-4&&(q=-O,K=G,j=1),q/=j,K/=j;let ze=Math.max(.4,q*-O+K*G),se=Math.min(2.5,1/ze);for(let Te of[1,-1])s[h*3]=b,s[h*3+1]=0,s[h*3+2]=-L,r[h*4]=q*se*Te,r[h*4+1]=-K*se*Te,r[h*4+2]=Te,r[h*4+3]=0,o[h]=v.i,a[h*4]=I,a[h*4+1]=p,a[h*4+2]=v.zdroj,a[h*4+3]=A,l[h]=N,c[h]=B,h++}for(let S=0;S<_-1;S++){let b=m+2*S;d[f++]=b,d[f++]=b+1,d[f++]=b+2,d[f++]=b+1,d[f++]=b+3,d[f++]=b+2}}),{poz:s,smer:r,seg:o,vlast:a,delka:l,ul:c,idx:d}}function hx(i){let e=new Hn;return e.setAttribute("position",new Gt(i.poz,3)),e.setAttribute("aSmer",new Gt(i.smer,4)),e.setAttribute("aSeg",new Gt(i.seg,1)),e.setAttribute("aVlast",new Gt(i.vlast,4)),e.setAttribute("aDelka",new Gt(i.delka,1)),e.setAttribute("aUl",new Gt(i.ul,1)),e.setIndex(new Gt(i.idx,1)),e}function Qd(i){try{return i.getContext("webgl2",{alpha:!1,antialias:new URLSearchParams(location.search).get("aa")==="1",depth:!0,stencil:!1,premultipliedAlpha:!0,powerPreference:"high-performance",preserveDrawingBuffer:!1})}catch{return null}}function eh(i,e,t,n,s){let r=new Xa({canvas:i,context:e}),o=new Et().setRGB(s.noc[0]/255,s.noc[1]/255,s.noc[2]/255,bn);r.setClearColor(o,1);let a=new gn(30,16/9,5,6e4),l=new nr,c={uRozpis:{value:null},uRozpisB:{value:null},uMichani:{value:0},uN:{value:t.N},uHodina:{value:21.5},uPrechod:{value:.1},uZapnuto:{value:1},uJistota:{value:0},uRezim:{value:new Bt(0,0,1,0)},uMpp:{value:1},uDpr:{value:1},uVyber:{value:null},uVyberSila:{value:0},uNajeti:{value:new Bt(-1,0,0,0)},uOhnisko:{value:new Bt(0,0,5e3,9e3)},uT50:{value:wn(s.t50)},uT75:{value:wn(s.t75)},uT100:{value:wn(s.t100)},uS50:{value:wn(s.s50)},uS75:{value:wn(s.s75)},uS100:{value:wn(s.s100)},uTepla:{value:wn(s.tepla)},uStudena:{value:wn(s.studena)},uJadro:{value:wn(s.jadro)},uBila:{value:wn(s.bila)},uSit:{value:wn(s.sit)},uObjev:{value:99},uVelikost:{value:22},uSila:{value:0},uSenzorVyber:{value:-1},uL1:{value:null},uL2:{value:null},uLMs:{value:Ur},uLMc:{value:new kt(lr[0],-lr[1])},uLMk:{value:1},uZem:{value:wn(s.zem)},uNocBarva:{value:wn(s.noc)},uBudova:{value:wn(s.budova)},uNoc:{value:1}},d={...c,uObjev:{value:99},uVelikost:{value:20},uSila:{value:0},uSenzorVyber:{value:-1}},h=Be=>{let Ge=new ir(Be,24,t.N,Sn,Dn);return Ge.minFilter=Ge.magFilter=pn,Ge.generateMipmaps=!1,Ge.flipY=!1,Ge.needsUpdate=!0,Ge},f=h(new Uint8Array(t.rozpis)),v=h(new Uint8Array(t.rozpis));c.uRozpis.value=f,c.uRozpisB.value=v;function x(Be,Ge){v.image.data.set(f.image.data),v.needsUpdate=!0,f.image.data.set(Be),f.needsUpdate=!0,c.uMichani.value=Ge?1:0}let _=new ir(new Uint8Array(t.N*4),1,t.N,Sn,Dn);_.minFilter=_.magFilter=pn,_.generateMipmaps=!1,_.flipY=!1,_.needsUpdate=!0,c.uVyber.value=_;function m(Be){let Ge=_.image.data;Ge.fill(0),(Be||[]).forEach(X=>{X>=0&&X<t.N&&(Ge[X*4]=255)}),_.needsUpdate=!0}let p=!!(e.getExtension("EXT_color_buffer_half_float")||e.getExtension("EXT_color_buffer_float"));c.uLMk.value=p?1:4;let I={type:p?ps:Dn,minFilter:Ln,magFilter:Ln,depthBuffer:!1,generateMipmaps:!1},R=new yn(Ei,Ei,I),A=new yn(Ei,Ei,I),B=new yn(Ei,Ei,I),N=new yn(Nr,Nr,I),P=new yn(Nr,Nr,I);c.uL1.value=B.texture,c.uL2.value=P.texture;let U=new tr(-Ur/2,Ur/2,Ur/2,-Ur/2,1,1e3);U.up.set(0,0,-1),U.position.set(lr[0],500,-lr[1]),U.lookAt(lr[0],0,-lr[1]),U.updateMatrixWorld();let S=new nr,b=new nr,L=new tr(-1,1,1,-1,0,1),G=new Hn;G.setAttribute("position",new Gt(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let O=new ln({uniforms:{tMap:{value:null},uKrok:{value:new kt}},vertexShader:ox,fragmentShader:lx,depthTest:!1,depthWrite:!1}),Q=new an(G,O);Q.frustumCulled=!1,b.add(Q);let ae=new an(new er(6e4,6e4).rotateX(-Math.PI/2),new ln({uniforms:c,vertexShader:ix,fragmentShader:sx,depthWrite:!1}));ae.renderOrder=-1,ae.frustumCulled=!1,l.add(ae);let q=new us(1,1,1).translate(0,.5,0),K=new Ya(q,new ln({uniforms:c,vertexShader:rx,fragmentShader:ax}),t.budovy.length);K.instanceMatrix.array.set(n.budovy),K.instanceMatrix.needsUpdate=!0,K.frustumCulled=!1,l.add(K);let j={transparent:!0,depthWrite:!1,blending:yc,blendEquation:xc,blendSrc:Ja,blendDst:Ja},ze=hx(n.ulice),se=new an(ze,new ln({uniforms:c,vertexShader:$y,fragmentShader:Ky,...j}));se.frustumCulled=!1,se.renderOrder=1,l.add(se);let Te=new an(ze,new ln({uniforms:c,vertexShader:Jy,fragmentShader:Qy,depthTest:!1,depthWrite:!1,blending:Pa,transparent:!0}));Te.frustumCulled=!1,S.add(Te);let Ce=(Be,Ge,X,Ke)=>{let Re=new Hn,he=new Float32Array(Be.length*3),de=new Float32Array(Be.length);Be.forEach((ve,E)=>{he[E*3]=ve.x,he[E*3+1]=3,he[E*3+2]=-ve.y,de[E]=.05+Math.hypot(ve.x,ve.y)/3600+E%7*.03}),Re.setAttribute("position",new Gt(he,3)),Re.setAttribute("aZpozdeni",new Gt(de,1));let fe=new qa(Re,new ln({uniforms:Ge,vertexShader:ex,fragmentShader:X,...j}));return fe.frustumCulled=!1,fe.renderOrder=Ke,fe.visible=!1,l.add(fe),fe},et=Ce(t.senzory,c,tx,3),re=Ce(t.planovane,d,nx,2),me=(Be,Ge,X,Ke,Re)=>{O.uniforms.tMap.value=Be.texture,O.uniforms.uKrok.value.set(X/Re,Ke/Re),r.setRenderTarget(Ge),r.render(b,L)},Ee=new Et(0,0,0);function Ae(){r.setClearColor(Ee,1),r.setRenderTarget(R),r.clear(),r.render(S,U),me(R,A,.6,0,Ei),me(A,B,0,.6,Ei),me(B,N,2,0,Ei),me(N,P,0,.9,Nr),r.setRenderTarget(null),r.setClearColor(o,1)}let Oe=1080;function $e(Be,Ge,X){Oe=Ge,r.setPixelRatio(X),r.setSize(Be,Ge,!1),c.uDpr.value=X,c.uMpp.value=2*Math.tan(Vd.degToRad(a.fov/2))/Ge}function Ie(Be){Be&&Ae(),r.render(l,a)}return{renderer:r,kamera:a,scena:l,U:c,UP:d,kresli:Ie,velikost:$e,nastavRozpis:x,nastavVyber:m,mpp:Be=>c.uMpp.value*Be,budovy:K,ulice:se,senzory:et,planovane:re,get vyska(){return Oe}}}var th=["x","y","vzd","azim","sklon","posun","posunY"],px=i=>i<.5?4*i*i*i:1-Math.pow(-2*i+2,3)/2,nh=220,Fr=13e3,Pc=.36,Ic=1.45,fs=(i,e,t)=>Math.max(e,Math.min(t,i));function ih(i,e){let t={x:0,y:0,vzd:6e3,azim:0,sklon:1,posun:0,posunY:0},n={...t},s=null,r=1920,o=1080;function a(){let S=Math.cos(t.sklon),b=Math.sin(t.sklon);i.position.set(t.x+t.vzd*S*Math.sin(t.azim),t.vzd*b,-t.y+t.vzd*S*Math.cos(t.azim)),i.lookAt(t.x,0,-t.y),i.setViewOffset(r,o,t.posun,t.posunY,r,o),i.updateMatrixWorld()}function l(S,b){r=Math.max(1,S),o=Math.max(1,b),a()}function c(S,b){let L={...n,...S};L.vzd=fs(L.vzd,nh,Fr),L.sklon=fs(L.sklon,Pc,Ic);let G=L.azim-t.azim;if(G=Math.atan2(Math.sin(G),Math.cos(G)),L.azim=t.azim+G,e||!b){Object.assign(t,L),Object.assign(n,L),s=null,a();return}let O=Math.hypot(L.x-t.x,L.y-t.y),Q=Math.min(.7,Math.max(0,O/Math.max(t.vzd,L.vzd)-.25)*.55);s={od:{...t},k:L,t:0,T:b,oddal:Q},Object.assign(n,L)}function d(S){let b=!1;if(s){s.t+=S;let L=Math.min(1,s.t/s.T),G=px(L),{od:O,k:Q}=s;t.x=O.x+(Q.x-O.x)*G,t.y=O.y+(Q.y-O.y)*G,t.azim=O.azim+(Q.azim-O.azim)*G,t.sklon=O.sklon+(Q.sklon-O.sklon)*G,t.posun=O.posun+(Q.posun-O.posun)*G,t.posunY=O.posunY+(Q.posunY-O.posunY)*G,t.vzd=Math.exp(Math.log(O.vzd)+(Math.log(Q.vzd)-Math.log(O.vzd))*G)*(1+s.oddal*Math.sin(Math.PI*L)),L>=1&&(s=null),b=!0}else{let L=e?1:1-Math.exp(-9*S);if(Math.abs(n.x-t.x)+Math.abs(n.y-t.y)<t.vzd*2e-4&&Math.abs(Math.log(n.vzd/t.vzd))<2e-4&&Math.abs(n.azim-t.azim)<1e-4&&Math.abs(n.sklon-t.sklon)<1e-4&&Math.abs(n.posun-t.posun)+Math.abs(n.posunY-t.posunY)<.3){let O=th.every(Q=>t[Q]===n[Q]);Object.assign(t,n),b=!O}else th.forEach(O=>{t[O]+=(n[O]-t[O])*L}),b=!0}return a(),b}let h=new Ka,f=new Kn(new ce(0,1,0),0),v=new ce,x=new ce;function _(S,b){return h.setFromCamera({x:S/r*2-1,y:1-b/o*2},i),h.ray.intersectPlane(f,v)?{x:v.x,y:-v.z}:null}function m(S,b,L){return x.set(S,L||0,-b).project(i),{x:(x.x+1)*r/2,y:(1-x.y)*o/2,vid:x.z>-1&&x.z<1}}function p(){s&&(Object.assign(n,t),s=null)}function I(S){s&&s.T-s.t>S&&c(s.k,S)}function R(){n.x=fs(n.x,-7e3,7600),n.y=fs(n.y,-9e3,6200)}function A(S,b){p(),n.azim-=S*.0042,n.sklon=fs(n.sklon+b*.0032,Pc,Ic)}function B(S,b){if(p(),!S||!b)return;let L=b.x-S.x,G=b.y-S.y,O=Math.hypot(L,G),Q=n.vzd*.5;O>Q&&(L*=Q/O,G*=Q/O),n.x-=L,n.y-=G,R()}function N(S,b){p();let L=fs(n.vzd*S,nh,Fr),G=L/n.vzd;b&&(n.x=b.x+(n.x-b.x)*G,n.y=b.y+(n.y-b.y)*G),n.vzd=L,R()}function P(S){p(),n.sklon=fs(n.sklon+S*.004,Pc,Ic)}function U(S,b){if(p(),b){let L=Math.cos(S),G=Math.sin(S),O=n.x-b.x,Q=n.y-b.y;n.x=b.x+O*L-Q*G,n.y=b.y+O*G+Q*L}n.azim+=S,R()}return{ted:t,cil:n,letDo:c,krok:d,velikost:l,naZemi:_,naObrazovku:m,otoc:A,posun:B,priblizKBodu:N,otocKolem:U,naklon:P,zasah:p,dolet:I,leti:()=>!!s,get sirka(){return r},get vyska(){return o}}}var fx=[["Horní náměstí","Horní náměstí"],["Přírodovědecká fakulta UP","Přírodovědecká fakulta"],["Zimní stadion","Zimní stadion","hokej"],["Andrův stadion","Andrův stadion","fotbal"],["Výstaviště Flora","Výstaviště Flora"]],no={naplno:[1,0,0,0],plan:[0,1,0,0],provoz:[0,0,1,0],rozdil:[0,0,0,1]},tn=(i,e,t)=>{let n=document.createElement(i);return e&&(n.className=e),t!==void 0&&(n.textContent=t),n};function sh(i,e,{MAPA:t}){let{model:n,stav:s,nastav:r,pri:o}=e,a=matchMedia("(prefers-reduced-motion: reduce)").matches,l=new URLSearchParams(location.search),c=i.closest("#appka")||i,d=tn("canvas","ma-platno");d.setAttribute("role","img"),d.tabIndex=-1,d.setAttribute("aria-label","Noční mapa Olomouce. Každá ulice svítí podle výkonu lamp v nastavený čas; ulici najdete také hledáním nahoře.");let h=tn("div","ma-stitky"),f=tn("div","ap-bublina ma-bublina"),v=tn("div","ap-bublina ma-bublina ma-bublina-senzor");f.setAttribute("role","tooltip"),v.setAttribute("role","status"),i.append(d,h,f,v);let x=matchMedia("(pointer: coarse)").matches,_=Math.min(x?1.5:2,window.devicePixelRatio||1),m=l.has("bezwebgl")?null:Qd(d),p=()=>{},I=()=>(d.remove(),i.classList.add("ma-bez-webgl"),i.appendChild(tn("p","ma-bez-webgl-veta","Mapa potřebuje WebGL.")),{jeWebGL:!1,prelet:p,celeMesto:p,priblizit:p,vlozky:p,uvod:p,sahl:p,obnov:p,kVyberu:p,casPodle:p,vyber:()=>null});if(!m)return I();let R=getComputedStyle(document.documentElement),A=(g,z)=>{let T=/^#([0-9a-f]{6})$/i.exec(R.getPropertyValue(g).trim());return T?[0,2,4].map(C=>parseInt(T[1].slice(C,C+2),16)):z},B=(g,z)=>g.map(T=>T*z),N=(g,z,T)=>g.map((C,F)=>C+(z[F]-C)*T),P=A("--svetlo",[255,194,122]),U=A("--svetlo-jadro",[255,241,214]),S=A("--svetlo-tlumene",[160,122,76]),b=A("--plan",[198,205,217]),L=A("--plan-tlumena",[100,108,123]),G=A("--text",[245,245,247]),O={tepla:P,jadro:U,studena:b,bila:G,t100:U,t75:B(P,.94),t50:B(S,.96),s100:N(b,G,.8),s75:B(b,.84),s50:B(L,.95),noc:[4,7,13],zem:[7,11,20],budova:[11,15,25],sit:[20,24,32]},Q=s.den==="vikend"?"vikend":"pracovni",ae={N:n.useky.length,rozpis:n.textura(Q,$t(s)),budovy:t.budovy,senzory:t.senzory,planovane:t.planovane},q;try{q=eh(d,m,ae,Jd(n.useky,n.uliceUseku,t.budovy),O)}catch(g){return console.error(g),I()}let{U:K,UP:j,kamera:ze}=q,se=ih(ze,a),Te=ru(n.useky);try{delete window.__THREE__}catch{}let Ce={vlevo:0,vpravo:0,nahore:0,dole:0};function et(){let g=se.sirka/se.vyska;return{x:100,y:-120,vzd:Math.min(Fr,6200*Math.max(1,Math.pow(1.5/g,.62))),azim:g<.8?.12:.22,sklon:g<.8?1.02:.9}}let re=1,me=!1,Ee=!1,Ae=-1e9;function Oe(g=2){me=!1,se.letDo(et(),g),Ee=performance.now()-Ae>1200,De()}function $e(g){se.letDo({vzd:se.cil.vzd*g},.45),De()}let Ie=()=>({w:Math.max(160,se.sirka-Ce.vlevo-Ce.vpravo),h:Math.max(160,se.vyska-Ce.nahore-Ce.dole)}),Je=()=>ws(n,s);function Be(g,z={}){if(g==null)return;let T,C,F,ne=typeof g=="object"&&"x"in g&&"y"in g&&!("useky"in g),_e=se.cil.azim,we=me?se.cil.sklon:Math.min(se.cil.sklon,.78);if(ne)T=g.x,C=g.y,F=z.vzd||Math.min(se.cil.vzd,1500);else{let Qe=typeof g=="object"&&Array.isArray(g.useky)?g:n.najdiUlici(g);if(!Qe||!Qe.useky.length)return;let mt=Math.cos(_e),at=Math.sin(_e),je=1/0,dt=-1/0,ot=1/0,At=-1/0;Qe.useky.forEach(st=>{let Rt=n.useky[st].body;for(let Dt=0;Dt<Rt.length;Dt+=2){let qt=Rt[Dt]*mt+Rt[Dt+1]*at,Mn=-Rt[Dt]*at+Rt[Dt+1]*mt;je=Math.min(je,qt),dt=Math.max(dt,qt),ot=Math.min(ot,Mn),At=Math.max(At,Mn)}});let Lt=(je+dt)/2,ct=(ot+At)/2,Tt=Ie();T=Lt*mt-ct*at,C=Lt*at+ct*mt,F=Math.max((dt-je)/(.62*Tt.w*K.uMpp.value),(At-ot)*Math.sin(we)/(.62*Tt.h*K.uMpp.value),900),F=Math.min(F,7e3),z.vzd&&(F=z.vzd)}let Ve=Math.hypot(T-se.ted.x,C-se.ted.y),Ze=z.hned?0:z.trvani||Math.max(1.5,Math.min(3.2,1.3+Ve/2600+Math.abs(Math.log(F/se.ted.vzd))*.45));se.letDo({x:T,y:C,vzd:F,azim:_e,sklon:we},Ze),Ee=performance.now()-Ae>1200,De()}function Ge(g,z=Je()){z&&(z.jeUsek&&s.usek>=0?Be({useky:[s.usek]},{hned:g,vzd:1100}):Be(z,{hned:g}))}function X(g){Object.assign(Ce,g),se.cil.posun=(Ce.vpravo-Ce.vlevo)/2,se.cil.posunY=(Ce.dole-Ce.nahore)/2,De()}let Ke={rezim:no[s.rezim]||no.provoz,jistota:0,senzory:0,planovane:0,vyber:0,najeti:0},Re=s.cas,he=n.pravidlo&&n.pravidlo.sviti(s.cas)?1:0,de=-1,fe="",ve=g=>n.pravidlo?n.pravidlo.sviti(g):!0;K.uRezim.value.fromArray(Ke.rezim),K.uZapnuto.value=he,K.uHodina.value=Xn(Re),K.uNoc.value=he?1:1.9;function E(){let g=Je();return g&&g.useky&&g.useky.length?(q.nastavVyber(g.useky),Ke.vyber=1):Ke.vyber=0,g}function y(g){let z=s.vrstvy;q.budovy.visible=!!z.budovy,z.senzory&&Ke.senzory===0&&(q.senzory.visible=!0,K.uObjev.value=g||a?99:-.15),z.planovane&&Ke.planovane===0&&(q.planovane.visible=!0,j.uObjev.value=g||a?99:-.15),Ke.senzory=z.senzory?1:0,Ke.planovane=z.planovane?1:0,Ke.jistota=z.jistota?1:0,le(),g&&(K.uSila.value=Ke.senzory,j.uSila.value=Ke.planovane,K.uJistota.value=Ke.jistota)}function D(g){q.nastavRozpis(n.textura(s.den==="vikend"?"vikend":"pracovni",$t(s)),g&&!a),fe=""}let ee=fx.filter(([g])=>t.mista&&t.mista[g]).map(([g,z,T])=>{let C=tn("span","ma-stitek"),F=tn("small","");return C.append(tn("b","",z),F),h.appendChild(C),{e:C,pod:F,b:t.mista[g],sport:T,vid:null,dole:null,aktivni:!1,w:0,h:0}});function oe(){let g=$t(s),z=n.zapasInfo(s.sport,s.zacatek),T=(z.useky||[]).map(ne=>n.uliceUseku[ne]).find(ne=>ne>=0),C=T!==void 0?n.rozpisUlice(T,"pracovni",g).zapasText:null,F=C&&/\d{1,2}:\d{2}–\d{1,2}:\d{2}/.exec(C);return F?F[0]:z.oknoText}function le(){ee.forEach(g=>{let z=s.den==="zapas"&&g.sport===s.sport;g.aktivni=!!s.vrstvy.mista||z;let T=z&&n.zapasInfo?"večer zápasu · naplno "+oe():"";g.pod.textContent!==T&&(g.pod.textContent=T),g.w=g.e.offsetWidth,g.h=g.e.offsetHeight}),ee.sort((g,z)=>(z.pod.textContent?1:0)-(g.pod.textContent?1:0))}let H=new Map(t.senzory.map((g,z)=>[g.id,z]));function $(){let g=s.senzor;if(!g)return null;if(/^p\d+$/.test(g)){let T=t.planovane[+g.slice(1)];return T?{planovany:!0,i:+g.slice(1),x:T.x,y:T.y}:null}let z=H.get(g);return z===void 0?null:{planovany:!1,i:z,x:t.senzory[z].x,y:t.senzory[z].y}}function te(g,z,T){let C=g.offsetWidth*re/2+12,F=Math.max(C,Math.min(se.sirka-C,z.x));g.style.setProperty("--x",(F/re).toFixed(1)+"px"),g.style.setProperty("--y",(z.y/re).toFixed(1)+"px"),g.classList.toggle("ap-pod",!!T)}function pe(){let g=[],z=C=>!g.some(F=>C[0]<F[2]&&C[2]>F[0]&&C[1]<F[3]&&C[3]>F[1]);ee.forEach(C=>{let F=!1,ne=!1,_e=null;if(C.aktivni&&(_e=se.naObrazovku(C.b[0],C.b[1],14),F=_e.vid&&_e.x>Ce.vlevo+40&&_e.x<se.sirka-Ce.vpravo-40&&_e.y>Ce.nahore+28&&_e.y<se.vyska-Ce.dole-12,F)){let we=C.w*re,Ve=C.h*re,Ze=[_e.x-we/2-4,_e.y-Ve-8,_e.x+we/2+4,_e.y-4];z(Ze)||(Ze=[Ze[0],_e.y+8,Ze[2],_e.y+Ve+12],ne=!0,F=z(Ze)),F&&g.push(Ze)}F&&(C.e.style.transform=`translate(${(_e.x/re).toFixed(1)}px, ${(_e.y/re).toFixed(1)}px) translate(-50%, ${ne?"10px":"calc(-100% - 6px)"})`),F!==C.vid&&(C.vid=F,C.e.classList.toggle("je-videt",F))});let T=$();if(T){let C=se.naObrazovku(T.x,T.y,3);te(v,C,C.y<Ce.nahore+120)}}let J=(g,z,T)=>{let C=tn("div","ap-radek");return C.append(tn("span","",g),tn("span",T||"",z)),C};function be(){let g=$();if(K.uSenzorVyber.value=g&&!g.planovany?g.i:-1,j.uSenzorVyber.value=g&&g.planovany?g.i:-1,v.classList.toggle("je-videt",!!g),!!g)if(v.textContent="",g.planovany){let z=n.planovane()[g.i];v.append(tn("p","ap-bublina-nadpis",z.nazev),tn("div","","plánovaný senzor města"),tn("div","ap-tlumene",z.text))}else{let z=n.senzor(s.senzor);v.append(tn("p","ap-bublina-nadpis",z.nazev),tn("div","ap-teple","změřeno "+z.autText.replace(/^změřeno\s*/,"")),tn("div","ap-tlumene",(z.typ==="křižovatka"?"detektory u semaforu":"senzor města")+(z.novy?" · nový":"")))}}function ye(g){let z=n.rozpisUseku(g,s.den==="vikend"?"vikend":"pracovni",$t(s)),T=Math.floor(Xn(s.cas));if(z.dalnice)return["dálnice","spravuje ŘSD, bez rozpisu","ap-tlumene"];if(!ve(s.cas))return["lampy teď","nesvítí","ap-tlumene"];let C=Jt(z.plan[T]),F=Jt(z.provoz[T]);return s.rezim==="naplno"?["naplno teď",Jt(100),"ap-jadro"]:s.rezim==="plan"?["plán města teď",C,"ap-studene"]:s.rezim==="provoz"?["podle provozu teď",F,"ap-teple"]:["plán · podle provozu",C+" · "+F,z.provoz[T]>z.plan[T]?"ap-studene":z.provoz[T]<z.plan[T]?"ap-teple":"ap-tlumene"]}function Se(g,z){let T=g&&g.usek!==void 0?g.usek:-1;if(T!==de){if(de=T,T>=0){let C=n.uliceUseku[T];K.uNajeti.value.x=C>=0?-1:T,K.uNajeti.value.y=C>=0?C+1:0,Ke.najeti=1}else Ke.najeti=0;De()}if(i.classList.toggle("ma-nad-ulici",!!g),!g){f.classList.remove("je-videt");return}if(f.textContent="",g.senzor!==void 0){let C=g.planovany?t.planovane[g.senzor]:t.senzory[g.senzor];f.append(tn("p","ap-bublina-nadpis",g.planovany?C.nazev:Zn(C.nazev)),tn("div","ap-tlumene",g.planovany?"plánovaný senzor":"měřené místo"))}else{let C=n.uliceZUseku(T);f.append(tn("p","ap-bublina-nadpis",C.jmeno),J("aut za den · "+C.texty.zdrojKratce,C.texty.autKratce,C.odhad?"ap-odhad":""),J(...ye(T)))}te(f,z,z.y<Ce.nahore+110),f.classList.add("je-videt")}let Ue=()=>Se(null),We=0,Le=0,Fe=[],Y=0,Pe=!0,W=null,ie=0,ue=0,xe=6;function De(){Pe=!0,We||(We=requestAnimationFrame(ge))}let Xe=(g,z,T,C)=>a?z:z+(g-z)*Math.exp(-C*T),Z=(g,z)=>Math.abs(g-z)>.002;function ge(g){We=0;let z=g-Le<100,T=z?Math.min(.05,(g-Le)/1e3):1/60;if(z&&_>1){if(Fe.push(g-Le),Fe.length>=40){let ct=Fe.reduce((Tt,st)=>Tt+st,0)/Fe.length;Fe=[],ct>26&&++Y>=2?(Y=0,_=Math.max(1,_-.25),tt()):ct<=26&&(Y=0)}}else Fe=[];Le=g;let C=!1,F=W&&!a?W():null,ne=F!==null;ne?Re=F+.125:!a&&Math.abs(s.cas-Re)>.004?(Re+=(s.cas-Re)*(1-Math.exp(-13*T)),C=!0):Re=s.cas;let _e=s.hraje?.3:.1;K.uPrechod.value=Z(K.uPrechod.value,_e)?Xe(K.uPrechod.value,_e,T,6):_e,K.uHodina.value=Xn(Re);let we=ve(s.cas)?1:0;he!==we&&(he=a?we:Math.max(0,Math.min(1,he+(we?1:-1)*T/1.3)),C=!0),K.uZapnuto.value=he;let Ve=we?1:1.9;Z(K.uNoc.value,Ve)?(K.uNoc.value=Xe(K.uNoc.value,Ve,T,1.6),C=!0):K.uNoc.value=Ve;let Ze=K.uRezim.value,Qe=0;for(let ct=0;ct<4;ct++){let Tt=Ke.rezim[ct],st=Ze.getComponent(ct);Qe+=Math.abs(st-Tt),Ze.setComponent(ct,Z(st,Tt)?Xe(st,Tt,T,6):Tt)}Qe>.002&&(C=!0),Z(K.uJistota.value,Ke.jistota)?(K.uJistota.value=Xe(K.uJistota.value,Ke.jistota,T,6),C=!0):K.uJistota.value=Ke.jistota,K.uMichani.value>0&&(K.uMichani.value=Math.max(0,K.uMichani.value-T/.45),C=!0),[[K,Ke.senzory,q.senzory],[j,Ke.planovane,q.planovane]].forEach(([ct,Tt,st])=>{Z(ct.uSila.value,Tt)?(ct.uSila.value=Xe(ct.uSila.value,Tt,T,7),C=!0):(ct.uSila.value=Tt,Tt||(st.visible=!1)),st.visible&&ct.uObjev.value<4&&(ct.uObjev.value+=T,C=!0)}),Z(K.uVyberSila.value,Ke.vyber)?(K.uVyberSila.value=Xe(K.uVyberSila.value,Ke.vyber,T,9),C=!0):K.uVyberSila.value=Ke.vyber;let mt=K.uNajeti.value;Z(mt.z,Ke.najeti)?(mt.z=Xe(mt.z,Ke.najeti,T,16),C=!0):(mt.z=Ke.najeti,Ke.najeti||(mt.x=-1,mt.y=0)),C=se.krok(T)||C;let at=se.ted;K.uOhnisko.value.set(at.x,-at.y,at.vzd*.8+700,at.vzd*1.7+1800);let je=K.uHodina.value+K.uPrechod.value,dt=je-Math.floor(je)<K.uPrechod.value,ot=[Math.floor(je),dt?je.toFixed(4):"",Ze.x.toFixed(3),Ze.y.toFixed(3),Ze.z.toFixed(3),Ze.w.toFixed(3),he.toFixed(3),K.uJistota.value.toFixed(3),K.uMichani.value.toFixed(3)].join("|");ie++,xe>0&&(xe--,fe="",C=!0);let At=ot!==fe&&(!(C||ne)||ie-ue>=2||Pe||xe>0);At&&(fe=ot,ue=ie);let Lt=At||C||Pe;Lt&&(Pe=!1,q.kresli(At),pe()),_t(Lt),(C||ne||ot!==fe)&&!We&&(We=requestAnimationFrame(ge))}let Me=0,Ne=!1,ht=0;function _t(g){Me=g?Me+1:0,s.hraje||Me>=3?(clearTimeout(ht),ht=0,Ne||(Ne=!0,c.classList.add("ma-v-pohybu"))):Ne&&!ht&&(ht=setTimeout(()=>{ht=0,!s.hraje&&(Ne=!1,c.classList.remove("ma-v-pohybu"))},260))}function tt(){let g=Math.max(1,i.clientWidth),z=Math.max(1,i.clientHeight);re=+getComputedStyle(h).zoom||1,q.velikost(g,z,_),se.velikost(g,z),fe="",De()}let Mt=new ce,Zt=g=>{let z=d.getBoundingClientRect();return{x:g.clientX-z.left,y:g.clientY-z.top}};function It(g,z){let T=null,C=z?22:14,F=(we,Ve)=>we.forEach((Ze,Qe)=>{let mt=se.naObrazovku(Ze.x,Ze.y,3);if(!mt.vid)return;let at=Math.hypot(mt.x-g.x,mt.y-g.y);at<C&&(C=at,T={senzor:Qe,planovany:Ve})});if(s.vrstvy.senzory&&F(t.senzory,!1),s.vrstvy.planovane&&F(t.planovane,!0),T)return T;let ne=se.naZemi(g.x,g.y);if(!ne)return null;let _e=Te(ne.x,ne.y,Math.max(6,(z?22:11)*q.mpp(ze.position.distanceTo(Mt.set(ne.x,0,-ne.y)))));return _e>=0?{usek:_e,g:ne}:null}let Ct=!1;function Kt(g,z){let T=It(g,z);if(Ct=!0,!T)r({ulice:null,usek:-1,senzor:null});else if(T.senzor!==void 0)r({senzor:T.planovany?"p"+T.senzor:t.senzory[T.senzor].id});else{let C=n.uliceUseku[T.usek];r({ulice:C>=0?n.ulice[C].klic:null,usek:T.usek,senzor:null}),it(T.g)}Ct=!1}function it(g){requestAnimationFrame(()=>{let z=se.naObrazovku(g.x,g.y),T=se.cil.posun-se.ted.posun,C=se.cil.posunY-se.ted.posunY,F=z.x-T,ne=z.y-C,_e=70,we=F<Ce.vlevo+_e?Ce.vlevo+_e-F:F>se.sirka-Ce.vpravo-_e?se.sirka-Ce.vpravo-_e-F:0,Ve=ne<Ce.nahore+_e?Ce.nahore+_e-ne:ne>se.vyska-Ce.dole-_e?se.vyska-Ce.dole-_e-ne:0;if(!we&&!Ve)return;let Ze=se.naZemi(z.x,z.y),Qe=se.naZemi(z.x+we,z.y+Ve);Ze&&Qe&&(se.letDo({x:se.cil.x-(Qe.x-Ze.x),y:se.cil.y-(Qe.y-Ze.y)},.9),De())})}let bt=new Map,xt=null,ft=null,_n={t:0,x:0,y:0},ti=0,u=null;d.addEventListener("contextmenu",g=>g.preventDefault()),d.addEventListener("pointerdown",g=>{if(g.pointerType==="mouse"&&g.button===1)return;let z=Zt(g);try{d.setPointerCapture(g.pointerId)}catch{}bt.set(g.pointerId,z),se.zasah(),Ee=!1,Ae=performance.now(),bt.size===1?xt={ujeto:0,t:performance.now(),otoc:g.pointerType==="mouse"&&(g.button===2||g.shiftKey),prah:g.pointerType==="mouse"?4:10,prave:g.button===2,bylDva:!1,prst:g.pointerType!=="mouse"}:(ft=null,xt&&(xt.bylDva=!0,xt.tDva=performance.now(),xt.ujetoDva=0)),i.classList.add("ma-tahne"),Ue()}),d.addEventListener("pointermove",g=>{let z=Zt(g);if(bt.has(g.pointerId)){let T=bt.get(g.pointerId);if(bt.set(g.pointerId,z),bt.size>=2){let[C,F]=[...bt.values()],ne={x:(C.x+F.x)/2,y:(C.y+F.y)/2},_e=Math.hypot(F.x-C.x,F.y-C.y),we=Math.atan2(F.y-C.y,F.x-C.x);if(xt&&(xt.ujetoDva=(xt.ujetoDva||0)+Math.abs(z.x-T.x)+Math.abs(z.y-T.y)),!ft)ft={stred:ne,vzdal:_e,uhel:we,vzdal0:_e,uhel0:we,stred0:ne,otoceno:0,toci:!1,druh:""};else{if(!ft.druh){let Ve=Math.hypot(ne.x-ft.stred0.x,ne.y-ft.stred0.y),Ze=Math.abs(_e-ft.vzdal0),Qe=we-ft.uhel0;Qe=Math.abs(Math.atan2(Math.sin(Qe),Math.cos(Qe))),Ze>14||Qe>.12?ft.druh="stah":Ve>12&&(ft.druh=Math.abs(ne.y-ft.stred0.y)>2.2*Math.abs(ne.x-ft.stred0.x)&&Math.abs(Math.sin(we))<.75?"naklon":"stah")}if(ft.druh==="naklon")me=!0,se.naklon(ne.y-ft.stred.y);else if(ft.druh==="stah"){let Ve=se.naZemi(ne.x,ne.y);se.posun(se.naZemi(ft.stred.x,ft.stred.y),Ve),_e>12&&ft.vzdal>12&&se.priblizKBodu(ft.vzdal/_e,Ve);let Ze=we-ft.uhel;Ze=Math.atan2(Math.sin(Ze),Math.cos(Ze)),ft.otoceno+=Ze,(Math.abs(ft.otoceno)>.14||ft.toci)&&(ft.toci=!0,me=!0,se.otocKolem(Ze,Ve))}ft.stred=ne,ft.vzdal=_e,ft.uhel=we}De()}else if(xt){let C=z.x-T.x,F=z.y-T.y;xt.ujeto+=Math.abs(C)+Math.abs(F),xt.ujeto>xt.prah&&(xt.otoc?(me=!0,se.otoc(C,F)):se.posun(se.naZemi(T.x,T.y),se.naZemi(z.x,z.y)),De())}return}g.pointerType==="mouse"&&(u=z,ti||(ti=requestAnimationFrame(()=>{ti=0,u&&!bt.size&&Se(It(u),u)})))});let M=g=>{if(!bt.has(g.pointerId))return;let z=bt.get(g.pointerId);if(bt.delete(g.pointerId),ft=null,bt.size)return;i.classList.remove("ma-tahne");let T=xt,C=performance.now();if(xt=null,!(!T||g.type!=="pointerup")){if(T.bylDva){C-T.tDva<320&&(T.ujetoDva||0)<24&&T.ujeto<=T.prah&&$e(1/.5);return}if(!(T.ujeto>T.prah||T.prave||C-T.t>700)){if(C-_n.t<340&&Math.hypot(z.x-_n.x,z.y-_n.y)<30){let F=se.naZemi(z.x,z.y),ne=.45;F&&(se.letDo({x:F.x+(se.cil.x-F.x)*ne,y:F.y+(se.cil.y-F.y)*ne,vzd:se.cil.vzd*ne},.55),De()),_n.t=0;return}_n={t:C,x:z.x,y:z.y},Kt(z,T.prst)}}};d.addEventListener("pointerup",M),d.addEventListener("pointercancel",M),d.addEventListener("pointerleave",()=>{u=null,bt.size||Ue()}),d.addEventListener("wheel",g=>{g.preventDefault();let z=Zt(g),T=g.deltaMode===1?g.deltaY*16:g.deltaY;se.priblizKBodu(Math.exp(T*(g.ctrlKey?.01:.0015)),se.naZemi(z.x,z.y)),Ue(),De()},{passive:!1}),o((g,z)=>{if(z.has("rezim")&&(Ke.rezim=no[g.rezim]||no.provoz),(z.has("den")||z.has("sport")||z.has("zacatek"))&&(D(!0),le()),z.has("vrstvy")&&y(!1),z.has("ulice")||z.has("usek")){let T=E();!Ct&&T&&(z.has("ulice")||!g.ulice)&&Ge(!1,T)}if(z.has("senzor")&&(be(),!Ct)){let T=$();T&&Be({x:T.x,y:T.y},{vzd:Math.min(se.cil.vzd,2200)})}de>=0&&(z.has("cas")||z.has("rezim")||z.has("den"))&&Ue(),z.has("hraje")&&_t(!1),De()}),new ResizeObserver(tt).observe(i),tt(),se.letDo(et(),0),y(!0),be(),K.uVyberSila.value=E()?1:0,d.addEventListener("webglcontextlost",g=>g.preventDefault()),d.addEventListener("webglcontextrestored",()=>{fe="",De()}),requestAnimationFrame(()=>i.classList.add("ma-hotovo"));function k(){if(a)return;let g=et();se.letDo({...g,vzd:Math.min(Fr,g.vzd*1.55),sklon:Math.min(1.3,g.sklon+.28),azim:g.azim-.2},0),se.letDo(g,7.5),Ee=!0,De()}function w(){Ae=performance.now(),se.leti()&&(Ee?se.zasah():se.dolet(.35),Ee=!1,De())}return{jeWebGL:!0,prelet:Be,celeMesto:Oe,priblizit:$e,vlozky:X,uvod:k,sahl:w,vyber:Je,kVyberu:Ge,casPodle:g=>{W=g},obnov:()=>{D(!0),E(),De()},ladeni:{rig:se,S:q,zadej:De,get pomer(){return _}}}}var Tn=i=>`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${i}</svg>`,Ut={lupa:Tn('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/>'),krizek:Tn('<path d="M6 6l12 12M18 6 6 18"/>'),hraj:Tn('<path class="ap-plna" d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2z"/>'),stuj:Tn('<rect class="ap-plna" x="6.5" y="5" width="4" height="14" rx="1.2"/><rect class="ap-plna" x="13.5" y="5" width="4" height="14" rx="1.2"/>'),plus:Tn('<path d="M12 5.5v13M5.5 12h13"/>'),minus:Tn('<path d="M5.5 12h13"/>'),mesto:Tn('<path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"/>'),vrstvy:Tn('<path d="M12 3.5 3 8.5l9 5 9-5-9-5z"/><path d="m3 12.5 9 5 9-5"/><path d="m3 16.5 9 5 9-5" opacity=".55"/>'),sipka:Tn('<path d="m7 10 5 5 5-5"/>'),mapa:Tn('<path d="M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5l-6-2z"/><path d="M9 4.5v13M15 6.5v13"/>'),rozpis:Tn('<path d="M4.5 6.5h15M4.5 12h15M4.5 17.5h15"/>'),model:Tn('<path d="M4 19.5V5M4 19.5h16"/><circle class="ap-plna" cx="8.5" cy="14.5" r="1.3"/><circle class="ap-plna" cx="12" cy="11" r="1.3"/><circle class="ap-plna" cx="16.5" cy="7.5" r="1.3"/>'),mestoPohled:Tn('<path d="M4 20V9.5l5-2.5v13M9 20V4.5l6 3V20M15 20v-8.5l5 2V20M3 20h18"/>'),sever:Tn('<path class="ap-plna" d="M12 3.5 16 12H8l4-8.5z"/><path d="M8 12l4 8.5 4-8.5"/>')};function V(i,e,...t){let n=document.createElement(i);for(let[s,r]of Object.entries(e||{}))r==null||r===!1||(s==="html"?n.innerHTML=r:s==="text"?n.textContent=r:s.startsWith("on")?n.addEventListener(s.slice(2),r):n.setAttribute(s,r===!0?"":r));return t.forEach(s=>{s!=null&&s!==!1&&n.append(s)}),n}function rh(i,e,{MAPA:t}){let{model:n,stav:s,nastav:r,pri:o}=i,a={senzory:["Senzory",qe(t.senzory.length)],planovane:["Plánované senzory",qe(t.planovane.length)],jistota:["Odkud číslo je",""],budovy:["Budovy",""],mista:["Místa",""]},l=V("div",{class:"ap-panel ma-vrstvy-panel",id:"ma-vrstvy-panel",hidden:!0,role:"group","aria-label":"Vrstvy mapy"}),c={};ys.forEach(A=>{c[A]=V("input",{type:"checkbox","data-vrstva":A}),l.append(V("label",{class:"ap-zaskrtni"},c[A],V("span",{text:a[A][0]}),a[A][1]?V("small",{text:a[A][1]}):null))}),l.addEventListener("change",A=>{let B=A.target.dataset.vrstva;B&&r({vrstvy:{[B]:A.target.checked}})});let d=V("button",{class:"ap-tlacitko ap-plovouci ma-vrstvy-tlacitko",type:"button","aria-expanded":"false","aria-controls":"ma-vrstvy-panel",html:Ut.vrstvy});d.append(V("span",{text:"Vrstvy"}));function h(A){l.hidden=!A,d.setAttribute("aria-expanded",A?"true":"false")}d.addEventListener("click",()=>h(l.hidden)),addEventListener("pointerdown",A=>{!l.hidden&&A.target instanceof Element&&!l.contains(A.target)&&!A.target.closest('[aria-controls="ma-vrstvy-panel"]')&&h(!1)},!0),l.addEventListener("keydown",A=>{A.key==="Escape"&&(A.stopPropagation(),h(!1),d.focus())});let f=(A,B,N)=>V("button",{class:"ap-ikona",type:"button","aria-label":A,title:A,html:B,onclick:N}),v=V("div",{class:"ap-sloupek ma-sloupek",role:"group","aria-label":"Ovládání mapy"},f("Přiblížit",Ut.plus,()=>e.priblizit(.6)),f("Oddálit",Ut.minus,()=>e.priblizit(1/.6)),f("Celé město",Ut.mesto,()=>e.celeMesto()),f("Vrstvy",Ut.vrstvy,()=>h(l.hidden)));v.lastChild.classList.add("ma-jen-telefon"),v.lastChild.setAttribute("aria-controls","ma-vrstvy-panel");let x=V("p",{class:"ma-legenda","aria-label":"Legenda mapy"}),_=(A,B)=>V("span",{class:"ma-leg"},V("i",{class:"ma-leg-cara "+A}),B),m="";function p(){let A=s.vrstvy.jistota,B=s.rezim,N=A?"jistota":B==="rozdil"?"rozdil":B==="plan"?"plan":"teple";if(N!==m)if(m=N,x.textContent="",A)x.append(_("ma-t100","měřeno senzorem"),_("ma-s100","sčítání ŘSD"),_("ma-t50","měření a odhad"),_("ma-s50 ma-mekka","odhad modelu"));else if(B==="rozdil")x.append(_("ma-t75","ubíráme víc než plán"),_("ma-s75","svítíme víc než plán"));else{let P=B==="plan"?"s":"t";x.append(V("span",{class:"ma-leg ma-leg-nadpis",text:"výkon lamp"}),_(`ma-${P}100`,Jt(100)),_(`ma-${P}75`,Jt(75)),_(`ma-${P}50`,Jt(50)),V("span",{class:"ma-leg-mezera"}),_(`ma-${P}75`,"měřeno"),_(`ma-${P}75 ma-mekka`,"odhad"))}}let I=V("p",{class:"ma-zdroj",text:"mapa © přispěvatelé OpenStreetMap"});function R(){ys.forEach(A=>{c[A].checked=!!s.vrstvy[A]}),p()}return o(R),R(),{tlacitko:d,panel:l,legenda:x,sloupek:v,zdroj:I,otevri:h,obnov:()=>{m="",p()}}}var cr=["mala","stredni","velka"];function ah(i){let e=V("button",{class:"ap-uchop",type:"button","aria-label":"Zvětšit nebo zmenšit list"}),t=V("section",{class:"ap-list je-otevreny ma-list","data-zarazka":"mala","aria-label":"Čas, hledání a podrobnosti"},e),n=()=>parseFloat(getComputedStyle(t).paddingBottom)||0,s=_=>_==="mala"?(parseFloat(getComputedStyle(t).getPropertyValue("--ap-list-mala"))||148)+n():_==="stredni"?.52*innerHeight:t.offsetHeight||innerHeight,r=()=>t.dataset.zarazka||"mala";function o(_){!cr.includes(_)||_===r()||(t.dataset.zarazka=_,_!=="velka"&&t.querySelectorAll(".ap-panel-telo").forEach(m=>{m.scrollTop=0}),i&&i(_))}let a=null,l=!1;function c(_){a={y0:_,y:_,t:performance.now(),v:0,zaklad:s(r()),posun:0},t.classList.add("je-tazeny")}function d(_){let m=performance.now(),p=Math.max(1,m-a.t);a.v=.7*a.v+.3*(_-a.y)/p,a.y=_,a.t=m;let I=Math.max(s("mala")-24,Math.min(s("velka"),a.zaklad-(_-a.y0)));a.posun=a.zaklad-I,t.style.setProperty("--tah",a.posun.toFixed(1)+"px"),Math.abs(_-a.y0)>6&&(l=!0)}function h(){if(!a)return;let _=a.zaklad-a.posun,m=a.v,p=cr.indexOf(r()),I=cr.reduce((R,A)=>Math.abs(s(A)-_)<Math.abs(s(R)-_)?A:R);Math.abs(m)>.5&&l&&(I=cr[Math.max(0,Math.min(2,p+(m<0?1:-1)))]),a=null,t.classList.remove("je-tazeny"),t.style.setProperty("--tah","0px"),o(I)}let f=_=>_.target===e||_.target.closest&&_.target.closest(".ca-hodiny");t.addEventListener("pointerdown",_=>{if(_.pointerType==="touch"||_.button||!f(_))return;l=!1,c(_.clientY);let m=I=>d(I.clientY),p=()=>{removeEventListener("pointermove",m),removeEventListener("pointerup",p),removeEventListener("pointercancel",p),h()};addEventListener("pointermove",m),addEventListener("pointerup",p),addEventListener("pointercancel",p)});let v=null;t.addEventListener("touchstart",_=>{if(_.touches.length!==1){v=null;return}let m=_.target,p=m.closest&&m.closest(".ap-panel-telo");if(m.closest&&m.closest('[role="slider"], input, .ap-prepinac, .ap-seznam')){v=null;return}v={y:_.touches[0].clientY,x:_.touches[0].clientX,telo:p,hned:!!f(_),rozhodnuto:!1},l=!1},{passive:!0}),t.addEventListener("touchmove",_=>{if(!v)return;let m=_.touches[0].clientY,p=m-v.y,I=_.touches[0].clientX-v.x;if(!v.rozhodnuto){if(Math.abs(p)<6&&Math.abs(I)<6)return;let R=r();if(!(Math.abs(p)>Math.abs(I)&&(v.hned||R!=="velka"||p>0&&(!v.telo||v.telo.scrollTop<=0)))){v=null;return}v.rozhodnuto=!0,c(v.y)}_.cancelable&&_.preventDefault(),d(m)},{passive:!1});let x=()=>{v&&v.rozhodnuto&&h(),v=null};return t.addEventListener("touchend",x),t.addEventListener("touchcancel",x),e.addEventListener("click",()=>{if(l){l=!1;return}o(cr[(cr.indexOf(r())+1)%3])}),{el:t,uchop:e,zarazka:r,nastav:o,vyska:s}}var mx=[["naplno","Naplno","Naplno",null,"Všechno na 100 %: tak se svítí bez regulace"],["plan","Plán města","Plán","studene","Plán města: tlumí podle hodin (Plán rozvoje veřejného osvětlení města Olomouce, 11/2021)"],["provoz","Podle provozu","Provoz","teple","Podle provozu: tlumí, kdy to letošní provoz na ulici dovolí"],["rozdil","Rozdíl","Rozdíl",null,"Rozdíl: jen ulice, kde se rozpis podle provozu v nastavenou hodinu liší od plánu města"]],vx=[["mapa","Mapa",Ut.mapa],["rozpis","Rozpis",Ut.rozpis],["model","Model",Ut.model],["mesto","Město",Ut.mestoPohled]];function oh(i){let{model:e,stav:t,nastav:n,pri:s}=i,r=V("h1",{class:"ma-znacka",text:"Světlo na míru"}),o=V("div",{class:"ap-prepinac ap-plovouci ma-rezimy",role:"group","aria-label":"Režim mapy"});mx.forEach(([h,f,v,x,_],m)=>o.append(V("button",{type:"button","aria-pressed":"false","data-rezim":h,"data-svetlo":x,"aria-label":f,title:`${_} (klávesa ${m+1})`},V("span",{class:"ma-dlouhy",text:f}),V("span",{class:"ma-kratky",text:v})))),o.addEventListener("click",h=>{let f=h.target.closest("button");f&&n({rezim:f.dataset.rezim})});let a=V("p",{class:"ap-popisek ma-rozdil","aria-live":"polite",hidden:!0}),l=V("nav",{class:"ap-prepinac ap-plovouci ma-pohledy","aria-label":"Pohledy"});vx.forEach(([h,f,v])=>{let x=V("button",{type:"button","aria-pressed":"false","data-pohled":h,html:v});x.append(V("span",{text:f})),l.append(x)}),l.addEventListener("click",h=>{let f=h.target.closest("button");f&&n({pohled:f.dataset.pohled})});let c="";function d(h){(!h||h.has("rezim"))&&[...o.children].forEach(_=>_.setAttribute("aria-pressed",_.dataset.rezim===t.rezim?"true":"false")),(!h||h.has("pohled"))&&[...l.children].forEach(_=>_.setAttribute("aria-pressed",_.dataset.pohled===t.pohled?"true":"false"));let f=t.rezim==="rozdil";if(a.hidden=!f,!f){c="";return}let v=[t.cas,t.den,t.sport,t.zacatek,e.verze].join("|");if(v===c)return;c=v;let x=e.rozdil(t.cas,t.den,$t(t));a.textContent=x.textObe||x.text}return s((h,f)=>d(f)),d(),{znacka:r,rezimy:o,rozdil:a,pohledy:l,obnov:()=>{c="",d()}}}function gx(i,e){let t=[...i],n=[],s="";t.forEach((l,c)=>{for(let d of on(l))s+=d,n.push(c)});let r=e?s.indexOf(e):-1;if(r<0)return[i,"",""];let o=n[r],a=n[r+e.length-1]+1;return[t.slice(0,o).join(""),t.slice(o,a).join(""),t.slice(a).join("")]}function lh(i,e){let{model:t,nastav:n,akce:s}=e,r=V("input",{class:"ap-pole",type:"search",placeholder:"Hledat ulici","aria-label":"Hledat ulici",autocomplete:"off",autocapitalize:"off",spellcheck:"false",enterkeyhint:"search",role:"combobox","aria-expanded":"false","aria-controls":"ma-vysledky","aria-autocomplete":"list"}),o=V("button",{class:"ap-ikona ma-hledani-smazat",type:"button","aria-label":"Vymazat hledání",html:Ut.krizek,hidden:!0}),a=V("div",{class:"ap-hledani ap-plovouci"});a.insertAdjacentHTML("afterbegin",Ut.lupa),a.append(r,V("kbd",{class:"ap-klavesa",text:"/","aria-hidden":"true"}),o);let l=V("ul",{class:"ap-seznam",role:"listbox",id:"ma-vysledky","aria-label":"Nalezené ulice"}),c=V("div",{class:"ap-panel ma-vysledky",hidden:!0},l);i.append(a,c);let d=[],h=-1;function f(m){c.hidden=!m,r.setAttribute("aria-expanded",m?"true":"false"),m||r.removeAttribute("aria-activedescendant")}function v(m){h=m,[...l.children].forEach((I,R)=>{I.getAttribute("role")==="option"&&I.setAttribute("aria-selected",R===m?"true":"false")});let p=l.children[m];p&&m>=0?(r.setAttribute("aria-activedescendant",p.id),p.scrollIntoView({block:"nearest"})):r.removeAttribute("aria-activedescendant")}function x(){let m=r.value.trim(),p=on(m);if(o.hidden=!r.value,a.classList.toggle("ma-ma-text",!!r.value),l.textContent="",!p){d=[],f(!1);return}d=t.hledejVse?t.hledejVse(m,8):t.hledej(m,8).map(I=>({typ:"ulice",jmeno:I.jmeno,ulice:I,vedlejsi:I.nazevDruhu})),d.forEach((I,R)=>{let[A,B,N]=gx(I.jmeno,p),P=V("span",{});P.append(A),B&&P.append(V("mark",{text:B})),P.append(N),l.append(V("li",{role:"option",id:"ma-vysledek-"+R,"aria-selected":"false","data-i":R},P,V("span",{class:"ap-seznam-vedlejsi",text:String(I.vedlejsi||"").split(" · ")[0]})))}),d.length||l.append(V("li",{class:"ap-seznam-prazdny",text:`Žádná ulice se nejmenuje „${m}“.`})),f(!0),v(d.length?0:-1)}function _(m){if(!m)return;if(r.value="",x(),r.blur(),!m.ulice){n({vrstvy:{mista:!0}}),s.prelet({x:m.x,y:m.y},{vzd:1600});return}n({ulice:m.ulice.klic,usek:-1,senzor:null}).has("ulice")||s.prelet(m.ulice)}return r.addEventListener("input",x),r.addEventListener("focus",()=>{r.value.trim()&&x()}),r.addEventListener("keydown",m=>{if(m.key==="ArrowDown"||m.key==="ArrowUp"){if(!d.length)return;m.preventDefault(),v((h+(m.key==="ArrowDown"?1:d.length-1))%d.length)}else m.key==="Enter"?(m.preventDefault(),_(d[Math.max(0,h)])):m.key==="Escape"&&(m.stopPropagation(),c.hidden?r.value?(r.value="",x()):r.blur():f(!1))}),l.addEventListener("pointerdown",m=>m.preventDefault()),l.addEventListener("click",m=>{let p=m.target.closest("li[data-i]");p&&_(d[+p.dataset.i])}),l.addEventListener("pointermove",m=>{let p=m.target.closest("li[data-i]");p&&+p.dataset.i!==h&&v(+p.dataset.i)}),o.addEventListener("click",()=>{r.value="",x(),r.focus()}),r.addEventListener("blur",()=>setTimeout(()=>{document.activeElement!==r&&f(!1)},120)),{zamer:()=>{r.focus(),r.select()},pole:r}}var yx=18/20,Bi=i=>Math.round(i*4)/4,xx={2026:["01-01","04-03","04-06","05-01","05-08","07-05","07-06","09-28","10-28","11-17","12-24","12-25","12-26"],2027:["01-01","03-26","03-29","05-01","05-08","07-05","07-06","09-28","10-28","11-17","12-24","12-25","12-26"]},ch=["neděle","pondělí","úterý","středa","čtvrtek","pátek","sobota"],_x=[["pracovni","Pracovní den","Pracovní"],["vikend","Víkend a svátek","Víkend"],["zapas","Večer zápasu","Zápas"]],Mx=[["hokej","Hokej"],["fotbal","Fotbal"]];function uh(i,{MAPA:e}){let{model:t,stav:n,nastav:s,pri:r,akce:o}=i,a=matchMedia("(prefers-reduced-motion: reduce)").matches,l=t.pravidlo.ZAPAD,c=t.pravidlo.VYCHOD+24,d=y=>t.pravidlo.sviti(y),h=y=>(y-15)/18,f=V("button",{class:"ap-ikona ap-velka ca-hraj",type:"button","aria-label":"Přehrát noc",title:"Přehrát noc (mezerník)",html:Ut.hraj}),v=V("output",{class:"ap-cislo ap-stredni ca-cas","aria-label":"Nastavený čas"}),x=V("span",{class:"ap-popisek ca-sviti"}),_=V("div",{class:"ca-osa",role:"slider",tabindex:"0","aria-label":"Čas noci","aria-valuemin":15,"aria-valuemax":33,"aria-orientation":"horizontal"}),m=V("div",{class:"ca-kolej"},V("i",{class:"ca-svit"})),p=V("i",{class:"ca-jezdec"}),I=V("i",{class:"ca-nahled"},V("b",{})),R=V("div",{class:"ca-znacky","aria-hidden":"true"});for(let y=15;y<=33;y+=3)R.append(V("i",{class:"ca-znacka"+(y===24?" ca-pulnoc":""),style:`left:${(h(y)*100).toFixed(3)}%`},V("span",{text:St(y)})));_.append(V("div",{class:"ca-draha"},m,R,I,p)),_.style.setProperty("--od",(h(l)*100).toFixed(3)+"%"),_.style.setProperty("--do",(h(c)*100).toFixed(3)+"%");let A=V("div",{class:"ca-rada"},f,V("div",{class:"ca-hodiny"},v,x),_),B=(y,D,ee)=>{let oe=V("div",{class:"ap-prepinac "+y,role:"group","aria-label":D});return ee.forEach(([le,H,$,te])=>oe.append(V("button",{type:"button","aria-pressed":"false","data-hodnota":le,title:te||null,"aria-label":$?H:null},$?V("span",{class:"ca-dlouhy",text:H}):H,$?V("span",{class:"ca-kratky",text:$}):null))),oe},N=B("ap-maly ca-den","Druh dne",_x),P=B("ap-maly ca-rychlost","Rychlost přehrávání",[[1,"1×",null,"Noc za 20 vteřin"],[2,"2×",null,"Noc za 10 vteřin"],[4,"4×",null,"Noc za 5 vteřin"]]),U=V("button",{class:"ap-tlacitko ap-male ca-dnes",type:"button",text:"Dnes večer",title:"Nastaví dnešní druh dne a čas"}),S=V("button",{class:"ap-tlacitko ap-male ca-rychlost-jedna",type:"button",title:"Rychlost přehrávání"}),b=B("ap-maly ca-sport","Zápas",Mx),L=V("output",{class:"ca-zacatek-cas"}),G=V("button",{class:"ap-ikona ap-male",type:"button","aria-label":"Začátek o půl hodiny dřív",html:Ut.minus}),O=V("button",{class:"ap-ikona ap-male",type:"button","aria-label":"Začátek o půl hodiny později",html:Ut.plus}),Q=V("div",{class:"ca-zapas ap-plovouci",hidden:!0,role:"group","aria-label":"Večer zápasu"},b,V("div",{class:"ca-zacatek"},V("span",{class:"ap-popisek",text:"začátek"}),G,L,O)),ae=V("div",{class:"ca-volby"},V("div",{class:"ca-den-obal"},N,Q),P,S,U),q=V("button",{class:"ca-ted ap-plovouci",type:"button",hidden:!0,title:"Přeletět k senzoru"}),K=V("p",{class:"ap-ctecka","aria-live":"polite"});A.append(K);let j=n.cas,ze=0,se=0,Te=null,Ce=!1,et=0,re=!1,me=!1;function Ee(y,D){me=!0,s({cas:Bi(y),...D}),me=!1}function Ae(){_.style.setProperty("--p",(Math.max(0,Math.min(1,h(j)))*100).toFixed(3)+"%")}function Oe(){!ze&&(n.hraje||Te)&&(se=performance.now(),ze=requestAnimationFrame($e))}function $e(y){ze=0;let D=Math.min(.1,(y-se)/1e3);if(se=y,Te){Te.t+=D;let ee=Math.min(1,Te.t/Te.T),oe=1-Math.pow(1-ee,3);j=Te.od+(Te.k-Te.od)*oe,Ee(j),ee>=1&&(j=Te.k,Te=null)}else if(n.hraje){j+=D*yx*(Ce?.5:n.rychlost);let ee=Ce?c+.5:33;j>=ee?(j=ee,Ee(j,{hraje:!1}),Ce&&(et=setTimeout(()=>{et=0,Ce=!1,Ie(cn.cas,2.6)},1300))):Ee(j)}Ae(),Oe()}function Ie(y,D=.35){if(y=Math.max(15,Math.min(33,Bi(y))),a||!D){j=y,Te=null,Ee(y),Ae();return}Te={od:j,k:y,t:0,T:D},Oe()}function Je(){if(n.hraje){s({hraje:!1});return}Te=null,j>=33-.01&&(j=15,Ee(j)),s({hraje:!0})}function Be(y){Te=null,j=Math.max(15,Math.min(33,Bi(j)+y)),Ee(j,{hraje:!1}),Ae()}function Ge(){a||(Ce=!0,j=l,Ee(j,{hraje:!0}),Ae())}function X(y){return!Ce&&!et?!1:(clearTimeout(et),et=0,Ce=!1,!y&&n.hraje&&s({hraje:!1}),!0)}let Ke=y=>{let D=m.getBoundingClientRect();return 15+Math.max(0,Math.min(1,(y.clientX-D.left)/D.width))*18};_.addEventListener("pointerdown",y=>{if(!y.button){y.preventDefault(),_.focus({preventScroll:!0});try{_.setPointerCapture(y.pointerId)}catch{}re=!0,_.classList.add("je-tazena"),Te=null,j=Ke(y),Ee(j,{hraje:!1}),Ae()}}),_.addEventListener("pointermove",y=>{if(re){j=Ke(y),Ee(j),Ae();return}if(y.pointerType!=="mouse")return;let D=Bi(Ke(y));I.style.left=(h(D)*100).toFixed(3)+"%",I.firstChild.textContent=St(D),_.classList.add("je-nahled")});let Re=()=>{re&&(re=!1,_.classList.remove("je-tazena"),j=Bi(j),Ae())};_.addEventListener("pointerup",Re),_.addEventListener("pointercancel",Re),_.addEventListener("pointerleave",()=>_.classList.remove("je-nahled")),_.addEventListener("keydown",y=>{y.key==="Home"?(y.preventDefault(),Ie(15,0),s({hraje:!1})):y.key==="End"?(y.preventDefault(),Ie(33,0),s({hraje:!1})):(y.key==="PageUp"||y.key==="PageDown")&&(y.preventDefault(),Be(y.key==="PageUp"?1:-1))}),f.addEventListener("click",Je),N.addEventListener("click",y=>{let D=y.target.closest("button");D&&s({den:D.dataset.hodnota})}),b.addEventListener("click",y=>{let D=y.target.closest("button");D&&s({sport:D.dataset.hodnota})}),P.addEventListener("click",y=>{let D=y.target.closest("button");D&&s({rychlost:+D.dataset.hodnota})}),S.addEventListener("click",()=>s({rychlost:n.rychlost===1?2:n.rychlost===2?4:1})),G.addEventListener("click",()=>s({zacatek:n.zacatek-.5})),O.addEventListener("click",()=>s({zacatek:n.zacatek+.5})),U.addEventListener("click",()=>{let y=new Date,D=y.getHours()+y.getMinutes()/60,ee=String(y.getMonth()+1).padStart(2,"0")+"-"+String(y.getDate()).padStart(2,"0"),oe=(xx[y.getFullYear()]||[]).includes(ee),le=y.getDay()===0||y.getDay()===6,H=d(D)?Math.floor(D*4)/4:19;H<15&&(H+=24),s({den:le||oe?"vikend":"pracovni",hraje:!1}),Ie(H,.6),K.textContent=`Dnes je ${ch[y.getDay()]} ${bs(y)}${oe?", státní svátek":le?", víkend":", pracovní den"}. Čas ${St(H)}.`,U.title=`${ch[y.getDay()]} ${bs(y)}${oe?" · státní svátek":""}`,ve()});let he=(y,D)=>[...y.children].forEach(ee=>ee.setAttribute("aria-pressed",String(ee.dataset.hodnota)===String(D)?"true":"false"));function de(y){if(!y||y.has("cas")){let D=n.cas,ee=d(D);v.textContent=St(D),x.textContent=ee?"lampy svítí"+ut+Xi(l,c):D<l?"lampy se rozsvítí"+ut+si(l):"lampy zhasly"+ut+si(c),A.classList.toggle("ca-den-je",!ee),_.setAttribute("aria-valuenow",D),_.setAttribute("aria-valuetext",St(D)+(ee?", lampy svítí":", lampy nesvítí"))}(!y||y.has("hraje"))&&(f.innerHTML=n.hraje?Ut.stuj:Ut.hraj,f.setAttribute("aria-label",n.hraje?"Zastavit":"Přehrát noc"),f.title=(n.hraje?"Zastavit":"Přehrát noc")+" (mezerník)",A.classList.toggle("ca-hraje",n.hraje)),(!y||y.has("den"))&&(he(N,n.den),Q.hidden=n.den!=="zapas"),(!y||y.has("sport"))&&he(b,n.sport),(!y||y.has("zacatek"))&&(L.textContent=St(n.zacatek),G.disabled=n.zacatek<=12,O.disabled=n.zacatek>=22),(!y||y.has("rychlost"))&&(he(P,n.rychlost),S.textContent=n.rychlost+"×",S.setAttribute("aria-label","Rychlost přehrávání "+n.rychlost+"×, změnit")),(!y||y.has("rezim"))&&(_.dataset.rezim=n.rezim)}r((y,D)=>{!me&&(Ce||et)&&["cas","den","rezim","ulice","usek","pohled"].some(ee=>D.has(ee))&&(clearTimeout(et),et=0,Ce=!1),D.has("cas")&&!me&&!re&&(j=y.cas,Te=null,Ae()),D.has("hraje")&&(y.hraje?Oe():!Te&&!re&&(j=Bi(j),Ae())),de(D)}),de(),Ae();let fe=0;function ve(){!/^https?:$/.test(location.protocol)||Date.now()-fe<5*60*1e3||(fe=Date.now(),fetch("/api/ted").then(y=>y.ok?y.json():null).then(y=>{let D=y&&y.konec_utc?(Date.now()-Date.parse(y.konec_utc))/6e4:1/0;if(!y||!isFinite(y.aut)||y.aut<0||!(D>=0&&D<90)){q.hidden=!0;return}q.textContent=`17. listopadu u fakulty · posledních ${y.okno_min||15}${ut}minut: ${qe(Math.round(y.aut))}${ut}aut`,q.hidden=!1}).catch(()=>{q.hidden=!0}))}return q.addEventListener("click",()=>{let y=e.mista&&e.mista["Senzor 17. listopadu"];y&&o.prelet({x:y[0],y:y[1]},{vzd:1300})}),ve(),{rada:A,volby:ae,ted:q,osa:_,hraj:f,prepni:Je,posun:Be,naCas:Ie,uvod:Ge,ukonciUvod:X,tok:()=>n.hraje||re||Te?j:null}}var Or=344,Br=112,Lc=12,dh=Array.from({length:24},(i,e)=>(e+Lc)%24),bx="http://www.w3.org/2000/svg",ur=(i,e)=>{let t=document.createElementNS(bx,i);return Object.entries(e||{}).forEach(([n,s])=>t.setAttribute(n,s)),t};function hh(i){let e=`M${i[0][0].toFixed(1)},${i[0][1].toFixed(1)}`;for(let t=0;t<i.length-1;t++){let n=i[Math.max(0,t-1)],s=i[t],r=i[t+1],o=i[Math.min(i.length-1,t+2)];e+=`C${(s[0]+(r[0]-n[0])/6).toFixed(1)},${(s[1]+(r[1]-n[1])/6).toFixed(1)} ${(r[0]-(o[0]-s[0])/6).toFixed(1)},${(r[1]-(o[1]-s[1])/6).toFixed(1)} ${r[0].toFixed(1)},${r[1].toFixed(1)}`}return e}function ph(i,e){let{model:t,stav:n,nastav:s,pri:r}=e,o=x=>t.pravidlo.sviti(x),a=null,l="",c=null;function d(x,_){let m=V("div",{class:"ap-rozpis-pruh"+(_?" ap-studene":"")});return dh.forEach(p=>m.append(V("i",{style:`--v:${o(p)||o(p+.99)?x[p]/100:0}`}))),m}function h(x,_){let m=Math.max(1,...x.hod,...x.hodPracovni||[])*1.08,p=N=>Br-4-N/m*(Br-12),I=N=>dh.map((P,U)=>[(U+.5)*Or/24,p(N[P])]),R=ur("svg",{viewBox:`0 0 ${Or} ${Br}`,class:"ma-dj-graf",role:"img","aria-label":"Auta za hodinu během dne"}),A=t.hranice(a);[[A.vysoka,"vysoká"],[A.nizka,"nízká"]].forEach(([N,P])=>{if(N>m)return;R.append(ur("line",{class:"ma-dj-hranice",x1:0,x2:Or,y1:p(N).toFixed(1),y2:p(N).toFixed(1)}));let U=ur("text",{class:"ma-dj-osa",x:Or,y:(p(N)-4).toFixed(1),"text-anchor":"end"});U.textContent=P+" intenzita",R.append(U)}),n.den==="vikend"&&x.hodPracovni&&R.append(ur("path",{class:"ma-dj-pracovni",d:hh(I(x.hodPracovni))}));let B=hh(I(x.hod));return R.append(ur("path",{class:"ma-dj-plocha",d:B+`L${Or},${Br}L0,${Br}Z`}),ur("path",{class:"ma-dj-krivka"+(_?" ma-dj-odhad":""),d:B})),R}function f(){let x=ws(t,n);if(a=x&&x.ulice,i.textContent="",c=null,!a)return;let _=t.rozpisUlice(a,n.den,$t(n)),m=a.texty,p=V("button",{class:"ap-ikona ap-kulata",type:"button","aria-label":"Zavřít detail ulice",title:"Zavřít (Esc)",html:Ut.krizek,onclick:()=>s({ulice:null,usek:-1})}),I=V("div",{class:"ap-panel-hlava"},V("div",{},V("h2",{class:"ap-nadpis ap-velky",tabindex:"-1",text:x.nadpis||a.jmeno}),V("p",{class:"ap-podnadpis",text:x.popis||m.popis})),p),[R,A]=m.aut.split(", "),B=V("div",{class:"ap-sekce"},V("p",{class:"ap-cislo"+(a.odhad?" ap-odhad":""),text:R}),A?V("p",{class:"ma-dj-pasmo",text:A}):null,V("p",{class:"ma-dj-jednotka",text:"aut za pracovní den"}),V("p",{class:"ap-popisek ma-dj-zdroj"},V("i",{class:"ap-cara"+(a.odhad?" ap-prerusovana":"")})," "+m.zdroj+(m.podleUseku?" · "+m.podleUseku:"")));c=V("i",{class:"ma-dj-cas"});let N=V("div",{class:"ma-dj-osy","aria-hidden":"true"},...[12,18,0,6].map(S=>V("span",{text:St(S),style:`left:${(S-Lc+24)%24/24*100}%`}))),P=V("div",{class:"ma-dj-grafy"},h(_,a.odhad),V("p",{class:"ap-popisek ap-studene",text:"plán města"}),d(_.plan,!0),V("p",{class:"ap-popisek ap-teple",text:"podle provozu"}),d(_.provoz,!1),N,c),U=t.veta(a,n.den,$t(n));i.append(I,V("div",{class:"ap-panel-telo"},B,V("div",{class:"ap-sekce"},V("h3",{class:"ap-sekce-nadpis",text:n.den==="vikend"?"Víkend po hodinách":"Den po hodinách"}),P,U?V("p",{class:"ma-dj-veta",text:U}):null,_.vikendText?V("p",{class:"ap-popisek",text:_.vikendText}):null,_.zapasText?V("p",{class:"ap-popisek",text:_.zapasText}):null))),v()}function v(){c&&(c.style.left=((Xn(n.cas)-Lc+24)%24/24*100).toFixed(2)+"%")}return r((x,_)=>{let m=[x.ulice,x.usek,x.den,x.sport,x.zacatek,t.verze].join("|");m!==l?(l=m,f()):_.has("cas")&&v()}),l=[n.ulice,n.usek,n.den,n.sport,n.zacatek,t.verze].join("|"),f(),{obnov:f}}var dr=i=>`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${i}</svg>`,ms={krizek:dr('<path d="M7 7l10 10M17 7L7 17"/>'),odkaz:dr('<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>'),fajfka:dr('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),tisk:dr('<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>'),stahnout:dr('<path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/>'),spendlik:dr('<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>')},Sx=Array.from({length:24},(i,e)=>(e+12)%24),Ex=[0,.25,.5,.75,1].map(i=>[i,St(12+24*i)]),wx=[0,.25,.5,.75].map(i=>[i,St(24*i)]),Tx={pracovni:"pracovní den",vikend:"víkend a svátek",zapas:"večer zápasu"},Dc=(i,e,t)=>Math.max(e,Math.min(t,i));function ke(i,e,...t){let n=document.createElement(i);for(let[s,r]of Object.entries(e||{}))r==null||r===!1||(s==="text"?n.textContent=r:s==="html"?n.innerHTML=r:s.startsWith("on")?n.addEventListener(s.slice(2),r):n.setAttribute(s,r===!0?"":r));for(let s of t)s!=null&&s!==!1&&n.append(s);return n}function hr(i,e){let t=String(i).trim().replace("#",""),n=parseInt(t.length===3?t.split("").map(s=>s+s).join(""):t,16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${e})`}function fh(i,e){let{model:t,stav:n,nastav:s,pri:r,akce:o}=e,a=matchMedia("(prefers-reduced-motion: reduce)"),l=ke("h2",{class:"ap-nadpis ap-velky de-nadpis",tabindex:"-1"}),c=ke("p",{class:"ap-podnadpis de-popis"}),d=ke("div",{class:"de-hlava-text"},l,c),h=ke("button",{class:"ap-ikona ap-kulata",type:"button","aria-label":"Zavřít detail",title:"Zavřít (Esc)",html:ms.krizek,onclick:()=>s({ulice:null,usek:-1})}),f=ke("div",{class:"ap-panel-hlava de-hlava"},d,h),v=ke("div",{class:"de-obsah"}),x=ke("div",{class:"ap-panel-telo de-telo"},v),_=ke("span",{text:"Odkaz"}),m=ke("button",{class:"ap-tlacitko ap-tiche de-odkaz",type:"button",html:ms.odkaz,title:"Zkopírovat odkaz na tuhle ulici",onclick:E},_),p=ke("button",{class:"ap-ikona de-tisk",type:"button","aria-label":"Vytisknout",title:"Vytisknout na A4",html:ms.tisk,onclick:()=>window.print()}),I=ke("button",{class:"ap-tlacitko de-csv",type:"button",html:ms.stahnout,title:"Stáhnout rozpis téhle ulice (CSV pro Excel)",onclick:y},ke("span",{text:"Rozpis CSV"})),R=ke("p",{class:"ap-ctecka",role:"status"}),A=ke("div",{class:"ap-panel-pata de-pata"},m,ke("span",{class:"de-mezera"}),p,I,R);i.classList.add("de-detail");let B=!1;x.addEventListener("scroll",()=>{let H=x.scrollTop>2;H!==B&&(B=H,f.classList.toggle("je-odrolovano",H))},{passive:!0}),i.replaceChildren(f,x,A);let N=null,P=null,U=null,S=null,b=null,L=null,G=!1,O=!0,Q=!1,ae=null,q=null,K=null,j={};function ze(H,$,te){P=H,U=H.ulice;let pe=n.den,J=$t(n);l.textContent=H.nadpis,l.title=H.nadpis,l.classList.toggle("de-velke",!!U.bezJmena),c.textContent=H.popis;for(let ye of Object.keys(j))delete j[ye];L=null,b=null,ae=null,q=null,K=null,d.querySelector(".de-tisk-hlava")?.remove(),d.prepend(se(H,pe));let be=[];H.dalnice?(S=null,be.push(ke("section",{class:"ap-sekce de-hlavni"},ke("p",{class:"de-veta de-dalnice",text:H.dalnice})))):(S=t.rozpisUlice(U,pe,J),be.push(Ce(H,pe,J),Ee(pe),Ke(),Re(pe,J),he(),de())),be.push(Te()),v.replaceChildren(...be),p.hidden=!!H.dalnice,I.hidden=!!H.dalnice,A.hidden=!1,te&&(x.scrollTop=0),$&&!a.matches&&[v,d].forEach(ye=>ye.animate([{opacity:0},{opacity:1}],{duration:150,easing:"ease-out"})),L&&Je()}function se(H,$){return ke("p",{class:"de-jen-tisk de-tisk-hlava"},ke("span",{text:"Světlo na míru · rozpis lamp"}),ke("span",{text:H.dalnice?"":"rozpis pro: "+Tx[$]+($==="zapas"?" ("+(n.sport==="fotbal"?"fotbal":"hokej")+", začátek "+St(n.zacatek)+")":"")}))}function Te(){return ke("div",{class:"de-jen-tisk de-tisk-pata"},ke("p",{text:"Návrh pro město, lampy neřídí. Rozpis spočítaný z provozu je podklad pro rozhodnutí, ne řízení osvětlení."}),ke("p",{text:"Světlo na míru, Hackathon Olomouckého kraje 2026 · vytištěno "+bs(new Date)}),ke("p",{class:"de-tisk-adresa",text:location.href.split("#")[0]+Gi()}))}function Ce(H,$,te){let pe=U.texty,J,be;if(U.odhad){let[Z,ge]=pe.aut.split(", "),Me=Z.indexOf(ut);J=ke("p",{class:"ap-cislo ap-odhad de-cislo"},ke("span",{class:"de-asi",text:Z.slice(0,Me)+ut}),Z.slice(Me+1)),be=[ge?ke("span",{class:"ap-bez-zalomeni",text:ge}):null,(ge?" ":"")+"aut za pracovní den"]}else J=ke("p",{class:"ap-cislo de-cislo",text:pe.cislo}),be=["aut za pracovní den"];let ye=[pe.smer,pe.podleUseku].filter(Boolean),Se=ke("p",{class:"de-jednotka"},...be,ye.length?ke("span",{class:"de-upresneni",text:ye.join(" · ")}):null),Ue=ke("p",{class:"ap-popisek de-zdroj"},ke("span",{class:"ap-cara ap-teple"+(U.odhad?" ap-prerusovana":""),"aria-hidden":"true"}),ke("span",{text:et()})),We=H.poznamka?ke("p",{class:"de-poznamka",text:H.poznamka}):null,Le=ke("div",{class:"de-pas"}),Fe=ke("div",{class:"de-ryska"}),Y=(Z,ge,Me,Ne)=>ke("div",{class:"de-pruh-radek"},ke("span",{class:"de-pruh-nazev "+ge,text:Z}),re(Me,Ne)),Pe=ke("div",{class:"de-osa","aria-hidden":"true"},...Ex.map(([Z,ge])=>ke("span",{style:"--x:"+Z,text:ge}))),W=ke("div",{class:"de-rozpis",role:"slider",tabindex:"0","aria-label":"Rozpis lamp přes noc; posunem měníte čas","aria-valuemin":15,"aria-valuemax":33,"aria-orientation":"horizontal"},Y("plán města","ap-studene",S.plan,!0),Y("podle provozu","ap-jadro",S.provoz,!1),Pe,ke("div",{class:"de-ryska-pas","aria-hidden":"true"},Fe));Le.append(W),me(W),j.ryska=Fe,j.rozpis=W;let ie=ke("p",{class:"de-veta",text:t.veta(U,$,te)}),ue=[$==="vikend"?"víkend a svátek":null,S.vikendText].filter(Boolean).join(" · "),xe=S.zapas&&te?t.zapasInfo(te.sport,te.zacatek):null,De=ue?ke("p",{class:"ap-popisek de-den",text:ue}):xe?ke("div",{class:"de-den de-zapas"},xe.zmereno?ke("p",{text:xe.zmereno}):null,ke("p",{text:xe.navrh})):null;j.procNadpis=ke("h3",{class:"ap-sekce-nadpis de-proc-nadpis"}),j.procNadpisTisk=ke("h3",{class:"ap-sekce-nadpis de-jen-tisk"}),j.procText=ke("p",{class:"de-proc-text"}),j.procKapacita=ke("p",{class:"ap-popisek de-proc-kapacita"});let Xe=ke("div",{class:"de-proc"},j.procNadpis,j.procNadpisTisk,j.procText,j.procKapacita);return ke("section",{class:"ap-sekce de-hlavni"},ke("div",{class:"de-cislo-radek"},J,Se),Ue,We,Le,ie,De,Xe)}function et(){let H=U.texty;if(U.zdroj!==1)return H.zdroj;let $=t.nejblizsiSenzory(t.uliceZUseku(U.hlavni),10).find(pe=>pe.typ==="senzor"&&Ot(pe.aut)===Ot(U.aut));if(!$)return H.zdroj;let te=$.text.vzdalenost==="přímo u ulice"?"přímo u ulice":$.text.vzdalenost+ut+"odsud";return"měří městský senzor "+$.text.nazev+", "+te}function re(H,$){let te=t.pravidlo,pe=te.ZAPAD,J=te.VYCHOD,be=ke("div",{class:"ap-rozpis-pruh de-pruh"+($?" ap-studene":""),"aria-hidden":"true"});for(let ye of Sx){let Se=ye===Math.floor(pe)?pe-ye:0,Ue=ye===Math.floor(J)?J-ye:1,We=te.sviti(ye+Se+.001)||te.sviti(ye+Ue-.001),Le=ke("i");We&&(Le.style.setProperty("--v",H[ye]/100),Le.dataset.v=H[ye],Se>0&&Le.style.setProperty("--od",Se),Ue<1&&Le.style.setProperty("--do",Ue)),be.append(Le)}return be}function me(H){let $=null,te=J=>{let be=H.querySelector(".de-pruh").getBoundingClientRect(),ye=(J.clientX-be.left)/(be.width||1);return Dc(Math.round((12+24*ye)*4)/4,15,33)};H.addEventListener("pointerdown",J=>{if(!J.button){$=J.pointerId;try{H.setPointerCapture(J.pointerId)}catch{}H.classList.add("je-tazeny"),s({cas:te(J),hraje:!1})}}),H.addEventListener("pointermove",J=>{$===J.pointerId&&s({cas:te(J)})});let pe=J=>{$===J.pointerId&&($=null,H.classList.remove("je-tazeny"))};H.addEventListener("pointerup",pe),H.addEventListener("pointercancel",pe),H.addEventListener("keydown",J=>{if(J.ctrlKey||J.metaKey||J.altKey)return;let be={ArrowLeft:-.25,ArrowDown:-.25,ArrowRight:.25,ArrowUp:.25,PageDown:-1,PageUp:1}[J.key],ye=null;be!==void 0?ye=n.cas+(J.shiftKey&&Math.abs(be)<1?be*4:be):J.key==="Home"?ye=15:J.key==="End"&&(ye=33),ye!==null&&(J.preventDefault(),s({cas:Dc(Math.round(ye*4)/4,15,33),hraje:!1}))})}function Ee(H){b={hod:S.hod,pracovni:H==="vikend"?S.hodPracovni:null,pasmo:t.hodinyPasmo(U,H),hranice:t.hranice(U)};let $=ke("canvas",{class:"de-platno","aria-hidden":"true"}),te=ke("div",{class:"de-graf-ted","aria-hidden":"true"}),pe=ke("div",{class:"de-graf-bod","aria-hidden":"true"}),J=ke("div",{class:"de-graf-najeti","aria-hidden":"true"}),be=ke("div",{class:"de-graf-popisky","aria-hidden":"true"}),ye=ke("div",{class:"de-graf",tabindex:"0",role:"group","aria-roledescription":"graf","aria-label":"Auta za hodinu během "+(H==="vikend"?"víkendu":"pracovního dne")+". Šipkami vlevo a vpravo projdete hodiny."},$,be,te,pe,J),Se=ke("p",{class:"de-cteni"}),Ue=ke("div",{class:"de-graf-osa","aria-hidden":"true"},...wx.map(([Le,Fe])=>ke("span",{style:"--x:"+Le,text:Fe}))),We=[U.odhad?"přerušovaně odhad, plocha kolem pásmo 25–75 %":null,H==="vikend"?"slabá čára: pracovní den":null,"čárkovaně hranice intenzity ("+Ae()+")"].filter(Boolean).join(" · ");return L={platno:$,plocha:ye,ted:te,bod:pe,najeti:J,cteni:Se,popisky:be,W:0,H:0,ymax:1},Be(ye),ke("section",{class:"ap-sekce de-graf-sekce"},ke("div",{class:"de-graf-hlava"},ke("h3",{class:"ap-sekce-nadpis",text:"Auta po hodinách"}),Se),ye,Ue,ke("p",{class:"ap-popisek de-legenda",text:We}))}let Ae=()=>{let H=t.pravidlo,$=t.useky[U.hlavni];return(H.norma&&$.vice?"35 a 65":"15 a 45")+ut+"% kapacity"},Oe=(H,$)=>H[($%24+24)%24];function $e(H,$){let te=Math.floor($),pe=$-te,J=(Oe(H,te-1)+Oe(H,te))/2,be=(Oe(H,te)+Oe(H,te+1))/2;return(1-pe)*(1-pe)*J+2*pe*(1-pe)*Oe(H,te)+pe*pe*be}function Ie(H,$,te,pe,J){let be=Se=>[te(Se+.5),pe(Oe($,Se))],ye=Se=>{let[Ue,We]=be(Se-1),[Le,Fe]=be(Se);return[(Ue+Le)/2,(We+Fe)/2]};if(J){let[Se,Ue]=ye(24);H.lineTo(Se,Ue);for(let We=23;We>=0;We--){let[Le,Fe]=be(We),[Y,Pe]=ye(We);H.quadraticCurveTo(Le,Fe,Y,Pe)}}else{let[Se,Ue]=ye(0);H.moveTo(Se,Ue);for(let We=0;We<24;We++){let[Le,Fe]=be(We),[Y,Pe]=ye(We+1);H.quadraticCurveTo(Le,Fe,Y,Pe)}}}function Je(){if(!L||!b)return;let{platno:H,plocha:$,popisky:te}=L,pe=$.offsetWidth,J=$.offsetHeight;if(!pe||!J)return;let be=$.getBoundingClientRect(),ye=be.width/pe*Math.min(2,devicePixelRatio||1);H.width=Math.round(pe*ye),H.height=Math.round(J*ye);let Se=H.getContext("2d");Se.setTransform(ye,0,0,ye,0,0),Se.clearRect(0,0,pe,J);let Ue=getComputedStyle(i),We=It=>Ue.getPropertyValue(It).trim(),Le=We("--svetlo"),Fe=We("--svetlo-jadro"),Y=We("--plan"),Pe=We("--plan-tlumena"),{hod:W,pracovni:ie,pasmo:ue,hranice:xe}=b,De=Math.max(...W,...ue?ue.do:[],...ie||[],xe.nizka)*1.15||1,Xe=4,Z=1,ge=It=>It/24*pe,Me=It=>J-Z-It/De*(J-Xe-Z);L.W=pe,L.H=J,L.Y=Me,Se.save(),Se.strokeStyle=Pe,Se.lineWidth=1,Se.setLineDash([3,3]),[["nizka",xe.nizka],["vysoka",xe.vysoka]].filter(([,It])=>It<De).forEach(([,It])=>{let Ct=Math.round(Me(It))+.5;Se.beginPath(),Se.moveTo(0,Ct),Se.lineTo(pe,Ct),Se.stroke()}),Se.restore();let ht=Me(xe.nizka),_t=xe.vysoka<De?Me(xe.vysoka):null,tt=[];_t!==null&&_t>13&&tt.push(["vysoká",_t,"de-nad"]),ht>13&&(_t===null||ht-_t>15)&&tt.push(["střední",ht,"de-nad"]),J-ht>14&&tt.push(["nízká",ht,"de-pod"]),te.replaceChildren(...tt.map(([It,Ct,Kt])=>ke("span",{class:Kt,style:"top:"+Ct.toFixed(1)+"px",text:It}))),ue&&(Se.beginPath(),Ie(Se,ue.do,ge,Me,!1),Ie(Se,ue.od,ge,Me,!0),Se.closePath(),Se.fillStyle=hr(Le,.13),Se.fill()),ie&&(Se.save(),Se.beginPath(),Ie(Se,ie,ge,Me,!1),Se.strokeStyle=hr(Y,.35),Se.lineWidth=1,Se.stroke(),Se.restore());let Mt=Math.max(...W),Zt=Se.createLinearGradient(0,Me(Mt),0,J);Zt.addColorStop(0,hr(Le,.42)),Zt.addColorStop(.55,hr(Le,.12)),Zt.addColorStop(1,hr(Le,.02)),Se.beginPath(),Ie(Se,W,ge,Me,!1),Se.lineTo(pe,J),Se.lineTo(0,J),Se.closePath(),Se.fillStyle=Zt,Se.fill(),Se.save(),Se.beginPath(),Ie(Se,W,ge,Me,!1),Se.strokeStyle=Fe,Se.lineWidth=1.5,Se.lineJoin="round",Se.shadowColor=hr(Le,.85),Se.shadowBlur=8,U.odhad&&Se.setLineDash([5,4]),Se.stroke(),Se.restore(),L.ymax=De,fe()}function Be(H){let $=null,te=J=>{let be=H.getBoundingClientRect();return Dc(Math.floor((J.clientX-be.left)/(be.width||1)*24),0,23)};H.addEventListener("pointermove",J=>{(J.pointerType==="mouse"||$===J.pointerId)&&Ge(te(J))}),H.addEventListener("pointerdown",J=>{J.pointerType!=="mouse"&&($=J.pointerId,Ge(te(J)))});let pe=J=>{$===J.pointerId&&($=null,Ge(null))};H.addEventListener("pointerup",pe),H.addEventListener("pointercancel",pe),H.addEventListener("pointerleave",J=>{J.pointerType==="mouse"&&Ge(null)}),H.addEventListener("keydown",J=>{if(J.ctrlKey||J.metaKey||J.altKey)return;let be=K===null?Math.floor((n.cas%24+24)%24):K,ye={ArrowLeft:be-1,ArrowRight:be+1,Home:0,End:23}[J.key];ye!==void 0&&(J.preventDefault(),Ge((ye%24+24)%24))}),H.addEventListener("focus",()=>L&&L.cteni.setAttribute("aria-live","polite")),H.addEventListener("blur",()=>{L&&L.cteni.removeAttribute("aria-live"),Ge(null)})}function Ge(H){L&&(K=H,L.najeti.classList.toggle("je-videt",H!==null),H!==null&&(L.najeti.style.transform="translateX("+((H+.5)/24*L.W).toFixed(1)+"px)"),L.cteni.textContent=X(H===null?Math.floor((n.cas%24+24)%24):H))}function X(H){if(!b)return"";let $=b.hod[H],te=b.pasmo;return St(H)+" · "+(te?"asi"+ut+Ot($)+ut+"aut ("+ii(te.od[H],te.do[H])+")":Ot($)+ut+"aut")}function Ke(){let $=t.prepnuti(S.provoz).map(te=>{let pe=St(te.cas),J=te.text.startsWith(pe)?te.text.slice(pe.length).trim():te.text;return{li:ke("li",{class:"ap-radek"},ke("span",{class:"de-prepnuti-cas",text:pe}),ke("span",{text:J})),cas:te.cas}});return j.prepnuti=$,ke("section",{class:"ap-sekce"},ke("h3",{class:"ap-sekce-nadpis",text:"Časy přepnutí"}),ke("ul",{class:"ap-skupina de-prepnuti","aria-label":"Časy přepnutí podle provozu",style:"--radku:"+Math.ceil($.length/2)},...$.map(te=>te.li)),ke("p",{class:"ap-popisek de-pod-skupinou",text:"podle provozu, tak jak by se nahrály do lampy"}))}function Re(H,$){let te=t.energieRoku(U),pe=[ke("h3",{class:"ap-sekce-nadpis",text:"Energie za rok"})];if(te.plan<.05&&te.provoz<.05?pe.push(ke("p",{class:"de-energie-veta",text:te.text})):pe.push(ke("div",{class:"de-dve"},ke("div",{},ke("p",{class:"ap-cislo ap-maly ap-studene",text:Qt(te.plan,1)}),ke("p",{class:"ap-popisek",text:"plán města"})),ke("div",{},ke("p",{class:"ap-cislo ap-maly ap-jadro",text:Qt(te.provoz,1)}),ke("p",{class:"ap-popisek",text:"podle provozu"})))),pe.push(ke("p",{class:"ap-popisek de-pod-energii",text:"proti svícení naplno · "+So(te.hodin)+" svícení za rok, pracovní dny i víkendy"})),H==="vikend"||H==="zapas"&&S.zapas){let J=t.energieNoci(U,H,$);pe.push(ke("p",{class:"de-noc"},ke("span",{class:"de-noc-nazev",text:H==="vikend"?"Jedna víkendová noc: ":"Večer zápasu: "}),J.text+(H==="zapas"?". Večery zápasů v ročním součtu nejsou.":".")))}return ke("section",{class:"ap-sekce de-energie"},...pe)}function he(){let H=t.jistotaText(U),$=t.nejblizsiSenzory(U,3),te=[];return H&&te.push(ke("h3",{class:"ap-sekce-nadpis",text:"Jak jisté to je"}),ke("p",{class:"de-jistota",text:H.charAt(0).toUpperCase()+H.slice(1)+"."})),te.push(ke("h3",{class:"ap-sekce-nadpis de-senzory-nadpis"+(H?" de-druhy-nadpis":""),text:"Nejbližší měření"}),ke("ul",{class:"ap-skupina de-senzory"},...$.map(pe=>ke("li",{},ke("button",{class:"de-senzor",type:"button",title:"Ukázat na mapě",html:ms.spendlik,onclick:()=>{o.prelet({x:pe.x,y:pe.y}),s({senzor:pe.id})}},ke("span",{class:"de-senzor-nazev",text:pe.text.nazev}),ke("span",{class:"de-senzor-udaj",text:pe.text.vzdalenost+" · "+pe.text.aut})))))),ke("section",{class:"ap-sekce de-jistota-sekce"},...te)}function de(){let H=t.texty,$=(te,...pe)=>ke("details",{class:"ap-rozklik"},ke("summary",{text:te}),...pe);return ke("section",{class:"ap-sekce de-rozkliky"},$("Co pravidlo nebere v úvahu",ke("ul",{class:"de-nebere"},...H.nebere.map(te=>ke("li",{text:te})))),U.texty.siroke?$("Širší pásmo odhadu",ke("p",{text:"Pásmo 10–90"+ut+"%: "+U.texty.siroke+ut+"aut za pracovní den. Užší pásmo 25–75"+ut+"% je u čísla nahoře."})):null,$("Kolik je tu lamp",ke("p",{text:H.pasport})),H.plan?$("Odkud je plán města",ke("p",{text:H.plan})):null)}function fe(){if(!P||P.dalnice||!j.ryska)return;let H=n.cas,$=(H%24+24)%24,te=Math.floor($);if(j.ryska.style.transform="translateX("+((H-12)/24*100).toFixed(3)+"%)",L&&L.W){let Se=$/24*L.W,Ue=L.Y($e(b.hod,$-.5<0?$-.5+24:$-.5));L.ted.style.transform="translateX("+Se.toFixed(1)+"px)",L.bod.style.transform="translate("+Se.toFixed(1)+"px,"+Ue.toFixed(1)+"px)"}let pe=t.pravidlo.sviti($),J=Math.round(H*4);J!==q&&(q=J,j.rozpis.setAttribute("aria-valuenow",J/4),j.rozpis.setAttribute("aria-valuetext",St(J/4)+(pe?", plán města "+Jt(S.plan[te])+", podle provozu "+Jt(S.provoz[te]):", lampy nesvítí")));let be=pe?"h"+te:"q"+J;if(be===ae)return;ae=be;let ye=t.proc(U,H,n.den,$t(n));if(j.procNadpis.textContent=pe?"Proč teď "+Jt(ye.vykon):"Proč teď nesvítí",j.procNadpisTisk.textContent=pe?"Výkon "+si(te)+": "+Jt(ye.vykon):"Výkon "+si($)+": lampy nesvítí",j.procText.textContent=ye.text,j.procKapacita.textContent=ye.kapacita||"",L&&K===null&&(L.cteni.textContent=X(te)),j.prepnuti){let Se=Le=>((Le-12)%24+24)%24,Ue=Se($),We=null;pe&&j.prepnuti.forEach(Le=>{Se(Le.cas)<=Ue&&(We=Le)}),j.prepnuti.forEach(Le=>Le.li.toggleAttribute("aria-current",Le===We))}}let ve=0;async function E(){let H=location.href.split("#")[0]+Gi(),$=!1;try{await navigator.clipboard.writeText(H),$=!0}catch{let pe=ke("textarea",{readonly:!0,"aria-hidden":"true",style:"position:fixed;opacity:0;pointer-events:none"});pe.value=H,document.body.append(pe),pe.select();try{$=document.execCommand("copy")}catch{$=!1}pe.remove()}$&&(m.querySelector("svg").outerHTML=ms.fajfka,_.textContent="Zkopírováno",R.textContent="Odkaz zkopírován",clearTimeout(ve),ve=setTimeout(()=>{m.querySelector("svg").outerHTML=ms.odkaz,_.textContent="Odkaz",R.textContent=""},1500))}function y(){!U||P&&P.dalnice||o.stahni(t.jmenoSouboru("csv",U),t.csvUlice(U),Yi)}function D(){P=null,U=null,S=null,L=null,b=null,l.textContent="Ulice není v mapě",l.title="",l.classList.remove("de-velke"),c.textContent="",v.replaceChildren(ke("div",{class:"ap-prazdne"},ke("strong",{text:"Odkaz míří na ulici, kterou mapa nezná."}),ke("span",{text:"Najděte ji v hledání, nebo klepněte na ulici v mapě."}))),d.querySelector(".de-tisk-hlava")?.remove(),A.hidden=!0}function ee(H){if(H&&N&&G){O?fe():Q=!0;return}let $=t.vyber(n);if(!$){(n.ulice||n.usek>=0)&&O?(N!=="neznama"&&D(),N="neznama",G=!1):(N=null,G=!1);return}if(!O){Q=!0;return}Q=!1;let te=n.den==="zapas"?n.sport+"@"+n.zacatek:"",pe=[n.ulice||"",n.usek,n.den,te,t.verze].join("|");if(pe!==N){let J=!N||N.split("|").slice(0,2).join("|")!==pe.split("|").slice(0,2).join("|");ze($,G,J),N=pe,G=!0}fe()}let oe=new Set(["cas","hraje","rychlost","rezim","pohled","vrstvy","senzor"]);r((H,$)=>{if([...$].every(te=>oe.has(te))){$.has("cas")&&ee(!0);return}ee(!1)}),typeof IntersectionObserver<"u"&&new IntersectionObserver(H=>{O=H[H.length-1].isIntersecting,O&&Q&&ee(!1)}).observe(i);let le=0;return typeof ResizeObserver<"u"&&new ResizeObserver(()=>{let H=L&&L.plocha.offsetWidth;L&&H&&H!==le&&(le=H,Je())}).observe(i),addEventListener("beforeprint",()=>{let H=v.querySelector(".de-tisk-adresa");H&&(H.textContent=location.href.split("#")[0]+Gi())}),ee(!1),{obnov:()=>ee(!1)}}var pr={lupa:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',krizek:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',smazat:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8l8 8M16 8l-8 8"/></svg>',stahnout:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>',spendlik:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>'},Uc=[{klic:"mereno",nazev:"Měřeno",skupina:"zdroj",popis:"jen ulice, které měří městský senzor",test:i=>i.zdroj===1},{klic:"odhad",nazev:"Odhad",skupina:"zdroj",popis:"jen ulice s odhadem modelu",test:i=>i.odhad},{klic:"lisi",nazev:"Liší se od plánu",popis:"jen ulice, kde se rozpis podle provozu liší od plánu města",test:i=>i.lisiSe},{klic:"netlumi",nazev:"Netlumí se",popis:"jen ulice, které svítí celou noc naplno",test:i=>!i.tlumi},{klic:"nejiste",nazev:"Závisí na přesném čísle",popis:"jen ulice, kde rozpis závisí na přesném počtu aut a pomohlo by měření",test:i=>i.jistota==="nejisty"}],mh={mereno:!0,lisi:!0},Ax="Kde začít: měřeno a liší se od plánu. Pilot tam, kde město už měří vlastními senzory.",kx=[0,3,1,2],zx=i=>i.tlumiOd===null?99:i.tlumiOd<12?i.tlumiOd+24:i.tlumiOd,fr=[{klic:"jmeno",nazev:"Ulice",sirka:null,typ:"text",hodnota:i=>i.i},{klic:"druh",nazev:"Druh",sirka:78,od:900,typ:"cislo",hodnota:i=>i.druh},{klic:"aut",nazev:"Aut za den",sirka:124,c:!0,typ:"cislo",hodnota:i=>i.aut},{klic:"zdroj",nazev:"Zdroj",sirka:92,od:740,typ:"cislo",hodnota:i=>kx[i.zdroj]},{klic:"intenzita",nazev:"Intenzita",sirka:82,od:900,typ:"cislo",hodnota:i=>i.trida},{klic:"rozpis",nazev:"Rozpis noci",sirka:144},{klic:"tlumi",nazev:"Tlumí od",sirka:98,c:!0,typ:"text",hodnota:zx},{klic:"uspora",nazev:"Úspora za rok",sirka:140,c:!0,typ:"cislo",hodnota:i=>i.rozdil,popis:"Úspora energie za rok proti svícení naplno: podle provozu (teple) a podle plánu města (studeně). Řadí se podle rozdílu proti plánu."}],Nc={sloupec:"uspora",smer:"desc"},Cx=560,Rx=64,vh=10,Px=Array.from({length:24},(i,e)=>(e+12)%24),gh={pracovni:"pracovní den",vikend:"víkend a svátek",zapas:"večer zápasu"},gt=(i,e={},...t)=>{let n=document.createElement(i);for(let[s,r]of Object.entries(e))r==null||r===!1||(s==="class"?n.className=r:s==="text"?n.textContent=r:s==="html"?n.innerHTML=r:s.startsWith("on")?n.addEventListener(s.slice(2),r):n.setAttribute(s,r===!0?"":r));return n.append(...t.filter(Boolean)),n},An=Eo;function yh(i,e){let{model:t,stav:n,nastav:s,pri:r,akce:o}=e,a=matchMedia("(prefers-reduced-motion: reduce)"),l=new Set,c="",d={...Nc},h=null,f=0,v=!1,x=[],_=null,m=null,p="",I=[],R=new Map,A=!0,B=0,N=0,P=0,U=0,S=new WeakMap,b=gt("h2",{class:"ap-nadpis",id:"ro-nadpis",tabindex:"-1",text:"Rozpis pro lampy"}),L=gt("p",{class:"ap-podnadpis ro-podnadpis"}),G=gt("button",{class:"ap-ikona ap-kulata",type:"button","aria-label":"Zavřít rozpis",title:"Zavřít (Esc)",html:pr.krizek,onclick:()=>s({pohled:"mapa"})}),O=gt("button",{class:"ap-tlacitko ap-hlavni ap-male ro-csv",type:"button",html:pr.stahnout+"<span>Stáhnout CSV</span>",onclick:()=>o.stahni(t.jmenoSouboru("csv"),t.csv(),Yi)}),Q=gt("button",{class:"ap-tlacitko ap-tiche ap-male ro-json",type:"button",text:"JSON",onclick:()=>o.stahni(t.jmenoSouboru("json"),t.json(),uu)}),ae=gt("div",{class:"ro-akce"},Q,O),q=gt("div",{class:"ap-prepinac ap-maly ro-den",role:"group","aria-label":"Rozpis pro druh dne"},...[["pracovni","Pracovní"],["vikend","Víkend"]].map(([Z,ge])=>gt("button",{type:"button","data-den":Z,"aria-pressed":"false",text:ge,onclick:()=>s({den:Z})}))),K=gt("input",{class:"ap-pole ap-male",type:"search",placeholder:"Hledat ulici","aria-label":"Hledat ulici v rozpisu",autocomplete:"off",spellcheck:"false",enterkeyhint:"search"}),j=gt("button",{class:"ap-ikona ap-male ro-smazat",type:"button","aria-label":"Smazat hledání",html:pr.smazat,hidden:!0,onclick:()=>{K.value="",De(),K.focus()}}),ze=gt("label",{class:"ap-hledani ro-hledani",html:pr.lupa});ze.append(K,j);let se=gt("button",{class:"ap-tlacitko ap-male ap-tiche ro-pilot",type:"button","aria-pressed":"false",html:pr.spendlik+"<span>Kde začít</span>",title:Ax,"aria-description":"měřeno a liší se od plánu: pilot tam, kde město už měří vlastními senzory",onclick:ie}),Te=Uc.map(Z=>gt("button",{class:"ap-tlacitko ap-male ap-tiche",type:"button","aria-pressed":"false","data-filtr":Z.klic,text:Z.nazev,title:Z.popis,onclick:()=>{l.has(Z.klic)?l.delete(Z.klic):l.add(Z.klic),W()}})),Ce=gt("div",{class:"ro-filtry",role:"group","aria-label":"Filtry"},se,gt("span",{class:"ro-oddel","aria-hidden":"true"}),...Te),et=gt("div",{class:"ro-titul"},b,L),re=gt("div",{class:"ro-nastroje"}),me=gt("div",{class:"ap-panel-hlava ro-hlava"}),Ee=gt("div",{class:"ap-panel-telo ro-telo"}),Ae=gt("p",{class:"ap-popisek ro-pocet","aria-live":"polite"}),Oe=gt("p",{class:"ap-popisek ro-pasport"}),$e=gt("div",{class:"ap-panel-pata ro-pata"},Ae,Oe);i.replaceChildren(me,Ee,$e);let Ie=null,Je=null,Be=null,Ge=null,X=null;function Ke(){let Z=$t(n),ge=t.verze+"|"+n.den+"|"+(Z?Z.sport+Z.zacatek:"");return ge===p&&m?!1:(p=ge,m=t.radkyTabulky(n.den,Z),!0)}function Re(){let Z=c?new Set(t.hledej(c,1/0).map(tt=>tt.klic)):null,ge=Uc.filter(tt=>tt.skupina==="zdroj"&&l.has(tt.klic)),Me=Uc.filter(tt=>!tt.skupina&&l.has(tt.klic)),Ne=m.filter(tt=>(!Z||Z.has(tt.klic))&&(!ge.length||ge.some(Mt=>Mt.test(tt)))&&Me.every(Mt=>Mt.test(tt))),ht=fr.find(tt=>tt.klic===d.sloupec)||fr.find(tt=>tt.klic===Nc.sloupec),_t=d.smer==="asc"?1:-1;Ne=Ne.slice().sort((tt,Mt)=>(ht.hodnota(tt)-ht.hodnota(Mt))*_t||tt.i-Mt.i),I=Ne,R=new Map(Ne.map((tt,Mt)=>[tt.klic,Mt]))}let he=(Z,ge="")=>{let Me='<span class="ap-rozpis-pruh '+ge+'" aria-hidden="true">';for(let Ne of Px)Me+='<i style="--v:'+(t.pravidlo.sviti(Ne+.5)?Z[Ne]/100:0)+'"></i>';return Me+"</span>"};function de(Z){let ge="";for(let Me of x)if(Me.klic==="jmeno")ge+='<td class="ro-jmeno">'+An(Z.jmeno)+"</td>";else if(Me.klic==="druh")ge+="<td>"+An(Z.nazevDruhu)+"</td>";else if(Me.klic==="aut")ge+='<td class="ap-c '+(Z.odhad?"ap-odhad":"ro-mereno")+'">'+An(Z.autText)+"</td>";else if(Me.klic==="zdroj")ge+='<td class="ro-zdroj"><span class="ap-cara'+(Z.odhad?" ap-prerusovana":"")+'" aria-hidden="true"></span>'+An(Z.zdrojText)+"</td>";else if(Me.klic==="intenzita")ge+="<td>"+An(Z.nazevIntenzity)+"</td>";else if(Me.klic==="rozpis"){let Ne=An(t.prepnutiText(Z.provoz));ge+='<td class="ro-rozpis" title="'+Ne+'"><span class="ap-ctecka">'+Ne+"</span>"+he(Z.provoz,"ro-pruh")+"</td>"}else if(Me.klic==="tlumi")ge+='<td class="ap-c'+(Z.tlumi?"":" ro-netlumi")+'">'+An(Z.tlumiOdText)+"</td>";else if(Me.klic==="uspora"){let Ne=(ht,_t)=>ht.startsWith(ji)?_t:"ap-tlumene";ge+='<td class="ap-c ro-uspora"><span class="'+Ne(Z.energieText,"ap-jadro")+'"><span class="ap-ctecka">podle provozu </span>'+An(Z.energieText)+'</span><span class="'+Ne(Z.energiePlanText,"ap-studene")+'"><span class="ap-ctecka">, plán města </span>'+An(Z.energiePlanText)+"</span></td>"}return ge}function fe(Z){return'<span class="ro-p-jmeno">'+An(Z.jmeno)+'</span><span class="ro-p-aut '+(Z.odhad?"ap-odhad":"ro-mereno")+'">'+An(Z.autText)+'</span><span class="ro-p-pod">'+(Z.tlumi?"od "+An(Z.tlumiOdText)+" · "+An(Z.energieText):An(Z.tlumiOdText))+"</span>"+he(Z.provoz,"ro-p-pruh")}function ve(Z,ge){let Me=S.get(Z),Ne=v?"u":"t"+x.length;(!Me||Me.k!==Ne)&&(Me={k:Ne,s:v?fe(Z):de(Z)},S.set(Z,Me));let ht=Z.klic===h?"true":"false";return v?'<li class="ro-polozka" role="option" id="ro-r-'+Z.klic+'" data-i="'+ge+'" aria-selected="'+ht+'" aria-posinset="'+(ge+1)+'" aria-setsize="'+I.length+'">'+Me.s+"</li>":'<tr id="ro-r-'+Z.klic+'" data-i="'+ge+'" aria-rowindex="'+(ge+2)+'" aria-selected="'+ht+'">'+Me.s+"</tr>"}function E(){if(me.replaceChildren(et,...v?[]:[ae],G,re),[me,Ee,$e].forEach(Z=>Z.classList.toggle("ro-uzky",v)),K.classList.toggle("ap-male",!v),q.classList.toggle("ap-maly",!v),O.classList.toggle("ap-male",!v),v?re.replaceChildren(ze,Ce,gt("div",{class:"ro-radek-den"},q,ae)):re.replaceChildren(ze,q,Ce),Q.hidden=v,ae.classList.toggle("ro-akce-uzke",v),Ge=gt("div",{class:"ap-prazdne ro-prazdne",hidden:!0}),X=f<740?gt("p",{class:"ap-popisek ro-konec"}):null,v)Ie=gt("ul",{class:"ro-seznam",role:"listbox",tabindex:"0","aria-label":"Ulice"}),Je=Ie,Be=gt("div",{class:"ro-seznam-hlava","aria-hidden":"true"},gt("span",{text:"Ulice"}),gt("span",{text:"Aut za den"})),Ee.replaceChildren(Be,Ie,Ge,X);else{x=fr.filter(Me=>!Me.od||f>=Me.od),x.some(Me=>Me.klic===d.sloupec)||(d={...Nc});let Z=gt("colgroup",{},...x.map(Me=>gt("col",{class:"ro-s-"+Me.klic,style:Me.sirka?"width:"+(Me.klic==="rozpis"&&f<740?120:Me.sirka)+"px":null}))),ge=gt("tr",{},...x.map(Me=>{let Ne=gt("th",{scope:"col",class:Me.c?"ap-c":null,"data-sloupec":Me.klic});return Me.typ?Ne.append(gt("button",{type:"button",text:Me.nazev,title:Me.popis||null,"aria-description":Me.popis||null,onclick:()=>Pe(Me.klic)})):Ne.textContent=Me.nazev,Ne}));Be=gt("thead",{},ge),Je=gt("tbody"),Ie=gt("table",{class:"ap-tabulka ro-tabulka",role:"grid",tabindex:"0","aria-label":"Rozpis pro lampy po ulicích","aria-readonly":"true"},Z,Be,Je),Ee.replaceChildren(Ie,Ge,X||"")}Ie.addEventListener("click",Fe),Ie.addEventListener("keydown",Y),Ie.addEventListener("focus",()=>{!h&&I.length&&Ie.matches(":focus-visible")&&(h=I[Math.min(I.length-1,oe())].klic,ye())}),B=N=0}let y=()=>v?Rx:parseFloat(getComputedStyle(Ie).getPropertyValue("--ap-radek-vyska"))||36,D=null;function ee(){let Z=Ee.getBoundingClientRect(),ge=Ee.clientHeight?Z.height/Ee.clientHeight:1,Me=y(),Ne=Je.querySelector("[data-i]"),ht=Ne?Ne.getBoundingClientRect().height/ge:Me,_t=Ee.scrollTop+(Je.getBoundingClientRect().top-Z.top)/ge;return D={css:Me,radek:ht||Me,zacatek:_t,hlavicka:v?0:Be.getBoundingClientRect().height/ge,okno:Ee.clientHeight},D}function oe(){let Z=D||ee();return Math.max(0,Math.floor((Ee.scrollTop+Z.hlavicka-Z.zacatek)/Z.radek))}function le(Z){let ge=D||ee(),Me=I.length,Ne=Math.min(Math.max(0,Me-1),oe()),ht=Math.ceil(ge.okno/ge.radek)+1,_t=Math.max(0,Ne-vh),tt=Math.min(Me,Ne+ht+vh),Mt=Ne-B>=3||B===0,Zt=N-(Ne+ht)>=3||N===Me;if(!Z&&Me&&Ne>=B&&Ne+ht<=N&&Mt&&Zt)return;B=_t,N=tt;let It="";for(let it=_t;it<tt;it++)It+=ve(I[it],it);let Ct=_t*ge.css,Kt=(Me-tt)*ge.css;if(v)Je.innerHTML='<li class="ro-mezera" aria-hidden="true" style="height:'+Ct+'px"></li>'+It+'<li class="ro-mezera" aria-hidden="true" style="height:'+Kt+'px"></li>';else{let it=x.length;Je.innerHTML='<tr class="ro-mezera" aria-hidden="true"><td colspan="'+it+'" style="height:'+Ct+'px"></td></tr>'+It+'<tr class="ro-mezera" aria-hidden="true"><td colspan="'+it+'" style="height:'+Kt+'px"></td></tr>'}v||Ie.setAttribute("aria-rowcount",Me+1),Se()}function H(){a.matches||!Je.animate||Je.animate([{opacity:.25},{opacity:1}],{duration:180,easing:"ease-out"})}function $(){let Z=I.length,ge=gh[n.den]||gh.pracovni,Me=n.den==="zapas"?t.zapasInfo(n.sport,n.zacatek):null;L.textContent=t.pocty.texty.ulic+" · "+(Me?ge+", "+Me.misto+" "+Me.oknoText:ge),Ae.textContent="zobrazeno "+qe(Z)+" z "+qe(t.pocty.ulic)+" ulic",Oe.textContent=t.texty.pasport,Oe.hidden=!!X,X&&(X.textContent=t.texty.pasport,X.hidden=!Z),q.querySelectorAll("button").forEach(Ne=>Ne.setAttribute("aria-pressed",String(Ne.dataset.den===n.den))),Te.forEach(Ne=>Ne.setAttribute("aria-pressed",String(l.has(Ne.dataset.filtr)))),se.setAttribute("aria-pressed",String(te())),j.hidden=!K.value,O.title="Rozpis všech ulic, pracovní den i víkend ("+t.jmenoSouboru("csv")+")",Q.title="Totéž jako JSON ("+t.jmenoSouboru("json")+")",!v&&Be&&Be.querySelectorAll("th[data-sloupec]").forEach(Ne=>{let ht=fr.find(_t=>_t.klic===Ne.dataset.sloupec);ht.typ&&Ne.setAttribute("aria-sort",ht.klic===d.sloupec?d.smer==="asc"?"ascending":"descending":"none")}),Ge.hidden=Z>0,Z||Ge.replaceChildren(gt("span",{html:pr.lupa}).firstChild,gt("strong",{text:"Žádná ulice neodpovídá filtrům"}),gt("span",{text:c?"Hledáno „"+K.value.trim()+"“"+(l.size?" s filtry":"")+".":"Zkuste méně filtrů."}),gt("button",{class:"ap-tlacitko",type:"button",text:"Zrušit filtry",onclick:ue})),Ie.hidden=!Z&&v,Be.hidden=!Z&&v}let te=()=>l.size===2&&Object.keys(mh).every(Z=>l.has(Z));function pe(){return n.pohled==="rozpis"&&i.isConnected&&!i.hidden&&i.getClientRects().length>0}function J({prolnout:Z=!1,ukazVyber:ge=!1}={}){if(!pe()){A=!0;return}let Me=i.offsetWidth,Ne=Me>0&&Me<Cx,ht=Ne?0:fr.filter(Mt=>!Mt.od||Me>=Mt.od).length+(Me<740?"m":""),_t=!Ie||Ne!==v||!Ne&&ht!==_;f=Me,v=Ne,_t&&(_=ht,E());let tt=Ke();Re(),(!h||!R.has(h))&&(h=be()),$(),D=null,le(!0),D=null,ee(),le(!0),(tt||Z)&&!_t&&H(),(ge||_t)&&Ue("stred"),A=!1}function be(){let Z=t.vyber(n);return Z&&Z.celaUlice?Z.celaUlice.klic:null}function ye(){Je.querySelectorAll('[aria-selected="true"]').forEach(ge=>ge.setAttribute("aria-selected","false"));let Z=h?document.getElementById("ro-r-"+h):null;Z&&Je.contains(Z)&&Z.setAttribute("aria-selected","true"),Se()}function Se(){let Z=h?document.getElementById("ro-r-"+h):null;Z&&Je.contains(Z)?Ie.setAttribute("aria-activedescendant",Z.id):Ie.removeAttribute("aria-activedescendant")}function Ue(Z){let ge=h?R.get(h):void 0;if(ge===void 0)return;let Me=ee(),Ne=Me.zacatek+ge*Me.radek,ht=Ee.scrollTop+Me.hlavicka,_t=Ee.scrollTop+Me.okno,tt=Ee.scrollTop;if(Z==="stred")tt=Ne-Me.hlavicka-(Me.okno-Me.hlavicka-Me.radek)/2;else if(Ne<ht)tt=Ne-Me.hlavicka;else if(Ne+Me.radek>_t)tt=Ne+Me.radek-Me.okno;else return;Ee.scrollTop=Math.max(0,tt),le(!0)}function We(Z){if(!I.length)return;let ge=h&&R.has(h)?R.get(h):oe()-(Z>0?1:0);h=I[Math.max(0,Math.min(I.length-1,ge+Z))].klic,Ue(),ye()}function Le(Z){Z&&(h=Z,ye(),s({ulice:Z,usek:-1}))}function Fe(Z){let ge=Z.target.closest("[data-i]");if(!ge||!Je.contains(ge))return;let Me=I[+ge.dataset.i];Me&&Le(Me.klic)}function Y(Z){if(Z.altKey||Z.ctrlKey||Z.metaKey)return;let ge=Math.max(1,Math.floor((D&&D.okno||400)/(D&&D.radek||36))-2),Me={ArrowDown:1,ArrowUp:-1,PageDown:ge,PageUp:-ge,Home:-1e6,End:1e6}[Z.key];Me?(Z.preventDefault(),We(Me)):Z.key==="Enter"&&h&&R.has(h)&&(Z.preventDefault(),Le(h))}function Pe(Z){let ge=fr.find(Me=>Me.klic===Z);d.sloupec===Z?d={sloupec:Z,smer:d.smer==="asc"?"desc":"asc"}:d={sloupec:Z,smer:ge.typ==="cislo"?"desc":"asc"},Ee.scrollTop=0,J({prolnout:!0})}function W(){Ee.scrollTop=0,J({prolnout:!0})}function ie(){te()?l.clear():(l.clear(),Object.keys(mh).forEach(Z=>l.add(Z))),W()}function ue(){l.clear(),K.value="",c="",W(),(v?Ie:K).focus({preventScroll:!0})}let xe=0;function De(){clearTimeout(xe),xe=setTimeout(()=>{K.value.trim()!==c?(c=K.value.trim(),W()):$()},60),j.hidden=!K.value}K.addEventListener("input",De),K.addEventListener("keydown",Z=>{Z.key==="Escape"&&K.value?(Z.preventDefault(),K.value="",De()):Z.key==="ArrowDown"&&I.length?(Z.preventDefault(),h=I[0].klic,Ie.focus({preventScroll:!0}),Ee.scrollTop=0,le(!0),ye()):Z.key==="Enter"&&I.length&&(Z.preventDefault(),clearTimeout(xe),c=K.value.trim(),J(),I.length&&Le(I[0].klic))}),Ee.addEventListener("scroll",()=>{U=Ee.scrollTop,!(P||A)&&(P=requestAnimationFrame(()=>{P=0,!A&&pe()&&le(!1)}))},{passive:!0}),r((Z,ge)=>{if(ge.has("pohled")){Z.pohled==="rozpis"&&(h=be()||h,J({ukazVyber:!0}));return}if(Z.pohled!=="rozpis"){["den","sport","zacatek","kapacita","rezerva","norma"].some(Me=>ge.has(Me))&&(A=!0);return}(ge.has("den")||ge.has("kapacita")||ge.has("rezerva")||ge.has("norma")||Z.den==="zapas"&&(ge.has("sport")||ge.has("zacatek")))&&J(),(ge.has("ulice")||ge.has("usek"))&&(h=be(),!A&&pe()&&Ie&&(ye(),Ue()))});let Xe=-1;new ResizeObserver(()=>{let Z=i.offsetWidth;if(Z===Xe){D=null;return}let ge=Xe===0;if(Xe=Z,!Z||!pe())return;let Me=U;J({ukazVyber:A&&!ge}),ge&&(Ee.scrollTop=Me,le(!0))}).observe(i),h=be(),J({ukazVyber:!0})}var Fc={krizek:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',stahnout:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>',spendlik:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>'},xh=6,Ix=3,Lx=i=>Math.max(.12,Math.min(1,(Math.log10(Math.max(100,i))-2)/(Math.log10(18e3)-2))),_h=()=>typeof matchMedia<"u"&&matchMedia("(prefers-reduced-motion: reduce)").matches;function He(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.textContent=t),n}function mr(i,e,t){let n=He("button",i);return n.type="button",t&&(n.innerHTML=t),e&&n.append(e),n}function Vr(i,e){let t=He("section","ap-sekce");t.setAttribute("aria-labelledby",i);let n=He("h3","ap-sekce-nadpis",e);return n.id=i,t.appendChild(n),t}function Dx(i){!_h()&&i.animate&&i.animate([{opacity:0},{opacity:1}],{duration:150,easing:"ease"})}function Mh(i,e){let{model:t,stav:n,nastav:s,pri:r,akce:o}=e,a=He("header","ap-panel-hlava"),l=He("div"),c=He("h2","ap-nadpis","Model provozu");c.id="mo-nadpis",c.tabIndex=-1;let d=He("p","mo-uvod","Kde senzor je, měříme. Kde není, dopočítá to model.");l.append(c,d);let h=mr("ap-ikona ap-kulata","",Fc.krizek);h.setAttribute("aria-label","Zavřít pohled Model"),h.addEventListener("click",()=>s({pohled:"mapa"})),a.append(l,h);let f=He("div","ap-panel-telo mo-telo");i.replaceChildren(a,f),f.addEventListener("scroll",()=>a.classList.toggle("mo-pod-hlavou",f.scrollTop>2),{passive:!0});let v=!1,x=-1,_,m,p,I=[],R,A,B=-1,N=-1,P,U,S=!1,b,L;function G(){let he=t.pocty,de=Vr("mo-kroky-nadpis","Jak model odhaduje provoz"),fe=He("ol","mo-kroky");return[[qe(he.useku),"úseků ulic v mapě","U každého víme, kam vede, kolik má pruhů a co je kolem."],[qe(he.senzoru),"měřených míst","Na nich se model naučil, kolik aut kde jezdí."],[qe(he.ulic),"ulic s rozpisem",["Auta za den →","po hodinách →","rozpis pro lampy."].map(ve=>ve.replaceAll(" ",ut)).join(" ")]].forEach(([ve,E,y])=>{let D=He("li","mo-krok"),ee=He("div","mo-krok-cislo");ee.append(He("span","ap-cislo ap-stredni",ve),He("span","ap-popisek",E)),D.append(ee,He("p","mo-krok-veta",y)),fe.appendChild(D)}),de.appendChild(fe),de}function O(he){return he.nazev+", "+he.druh+". "+he.text.zmereno+", "+he.text.odhad+" aut za den. "+(he.trefa?"Model zařadil správně.":"Model se spletl.")}function Q(){p=t.naslepo();let he=Vr("mo-naslepo-nadpis","Zkouška naslepo");he.classList.add("mo-naslepo");let de=He("div","mo-vysledek"),fe=He("p","ap-cislo mo-skore");fe.append(He("span","ap-jadro",qe(p.tref)),He("span","mo-z",ut+"z"+ut+qe(p.celkem)));let ve=He("p","mo-vysledek-veta");return ve.append(He("strong","","ulic zařadil model správně jako rušnou, nebo klidnou")," (od"+ut+qe(p.hranice)+ut+"aut za den), aniž místo nebo cokoli do 300"+ut+"m kolem předtím viděl."),de.append(fe,ve),R=He("div","mo-svetla"),R.setAttribute("role","listbox"),R.tabIndex=0,R.setAttribute("aria-label","Zkouška naslepo: "+qe(p.celkem)+" měřených míst od nejrušnějšího. Šipkami vyberte místo, Enter ho ukáže na mapě."),I=p.mista.map((E,y)=>{let D=He("div","mo-svetlo");return D.id="mo-svetlo-"+y,D.dataset.i=y,D.setAttribute("role","option"),D.setAttribute("aria-selected","false"),D.setAttribute("aria-label",O(E)),D.style.setProperty("--v",Lx(E.zmereno).toFixed(3)),D.style.setProperty("--i",y),E.trefa&&(D.dataset.trefa=""),D}),R.append(...I),A=He("div","mo-cteni"),he.append(de,R,A),et(),Ee(),re(),he}let ae,q,K,j,ze,se,Te,Ce;function et(){ae=He("div","mo-legenda");let he=He("p","mo-legenda-radek");he.append(He("i","mo-znacka"),"model zařadil správně",He("i","mo-znacka mo-netrefa"),"spletl se"),ae.append(he,He("p","ap-popisek","Každé světlo je jedno měřené místo, od nejrušnějšího; větší světlo, víc aut.")),q=He("div","mo-misto");let de=He("div","mo-cteni-hlava"),fe=He("p","mo-cteni-nazev");K=He("strong"),j=He("span","mo-tlumene"),fe.append(K,j),ze=mr("ap-tlacitko ap-male mo-na-mape","Na mapě",Fc.spendlik),ze.addEventListener("click",()=>{B>=0&&me(B)}),de.append(fe,ze);let ve=He("p","mo-cteni-cisla");se=He("span"),Te=He("span","ap-odhad"),Ce=He("span"),ve.append(He("i","ap-cara"),se,He("span","mo-tlumene"," · "),He("i","ap-cara ap-prerusovana"),Te,He("span","mo-tlumene mo-oddel"," · "),Ce),q.append(de,ve),A.append(ae,q)}function re(){let he=N>=0?N:B;if(I.forEach((ve,E)=>{ve.classList.toggle("je-aktivni",E===he),ve.setAttribute("aria-selected",E===B?"true":"false")}),B>=0?R.setAttribute("aria-activedescendant",I[B].id):R.removeAttribute("aria-activedescendant"),ae.hidden=he>=0,q.hidden=he<0,he<0)return;let de=p.mista[he];K.textContent=de.nazev,j.textContent=" · "+de.druh,se.textContent=ut+de.text.zmereno,Te.textContent=ut+de.text.odhad+ut+"aut za den",Ce.textContent=de.trefa?"zařadil správně":"spletl se",Ce.className="mo-verdikt "+(de.trefa?"mo-trefa":"mo-tlumene");let fe=he===B&&N<0&&(de.x!==null||!!de.klic);ze.classList.toggle("je-skryte",!fe),ze.disabled=!fe,ze.setAttribute("aria-label","Ukázat "+de.nazev+" na mapě")}function me(he){let de=p.mista[he];de.klic&&s({ulice:de.klic,usek:-1}),de.x!==null&&de.y!==null&&o.prelet({x:de.x,y:de.y})}function Ee(){let he=fe=>{let ve=document.elementFromPoint(fe.clientX,fe.clientY),E=ve&&ve.closest?ve.closest(".mo-svetlo"):null;return E&&R.contains(E)?+E.dataset.i:-1};R.addEventListener("pointermove",fe=>{if(fe.pointerType==="mouse"){let E=he(fe);E!==N&&(N=E,re());return}if(!de||de.id!==fe.pointerId)return;Math.abs(fe.clientX-de.x)+Math.abs(fe.clientY-de.y)>10&&(de.posun=!0);let ve=he(fe);ve>=0&&ve!==B&&(B=ve,re())}),R.addEventListener("pointerleave",fe=>{fe.pointerType==="mouse"&&N>=0&&(N=-1,re())}),R.addEventListener("click",fe=>{if(fe.pointerType&&fe.pointerType!=="mouse")return;let ve=he(fe);ve<0||(B=ve,N=ve,re(),me(ve))});let de=null;R.addEventListener("pointerdown",fe=>{if(fe.pointerType==="mouse")return;let ve=he(fe);de={id:fe.pointerId,x:fe.clientX,y:fe.clientY,posun:!1,bylo:B},ve>=0&&ve!==B&&(B=ve,re())}),R.addEventListener("pointerup",fe=>{if(!de||de.id!==fe.pointerId)return;let ve=he(fe),E=de;de=null,!E.posun&&ve>=0&&ve===E.bylo&&me(ve)}),R.addEventListener("pointercancel",()=>{de=null}),R.addEventListener("keydown",fe=>{let ve=I.length,E=Math.max(1,parseInt(getComputedStyle(R).getPropertyValue("--sloupcu"),10)||14),y=B<0?0:B;if(fe.key==="Enter"||fe.key===" "){fe.preventDefault(),fe.stopPropagation(),B>=0&&me(B);return}if(fe.key==="ArrowRight")y=Math.min(ve-1,y+1);else if(fe.key==="ArrowLeft")y=Math.max(0,y-1);else if(fe.key==="ArrowDown")y=Math.min(ve-1,y+E);else if(fe.key==="ArrowUp")y=Math.max(0,y-E);else if(fe.key==="Home")y=0;else if(fe.key==="End")y=ve-1;else return;fe.preventDefault(),fe.stopPropagation(),N=-1,B=y,re()}),R.addEventListener("focus",()=>{B<0&&R.matches(":focus-visible")&&(B=0,re())})}function Ae(){let he=Vr("mo-presnost-nadpis","Jak přesné to je"),de=He("table","ap-tabulka mo-tabulka");de.setAttribute("aria-labelledby","mo-presnost-nadpis");let fe=He("thead"),ve=He("tr"),E=He("th","","Kde"),y=He("th","ap-c","Typická chyba");E.scope="col",y.scope="col",ve.append(E,y),fe.appendChild(ve);let D=He("tbody");return t.presnost().forEach(ee=>{let oe=He("tr"),le=He("td"),H=He("td","ap-c",ee.chyba),$=/^se senzorem/.test(ee.kde),te=He("span","mo-kde");te.append(He("i",$?"ap-cara":"ap-cara ap-prerusovana"),He("span","",ee.kde)),le.appendChild(te),ee.pozn&&le.appendChild(He("span","mo-pozn",ee.pozn)),oe.append(le,H),D.appendChild(oe)}),de.append(fe,D),he.appendChild(de),he}function Oe(){let he=Vr("mo-pomuze-nadpis","Kde by senzor nejvíc pomohl");return he.appendChild(He("p","mo-veta","Ulice, kde rozpis závisí na přesném čísle, od nejdelší.")),P=He("ul","ap-skupina mo-seznam"),P.setAttribute("aria-labelledby","mo-pomuze-nadpis"),U=mr("ap-tlacitko ap-tiche mo-rozbalit",""),U.addEventListener("click",()=>{S=!S,$e(!1),S||U.focus()}),he.append(P,U),he}function $e(he){let de=t.kdePomuzeSenzor(),fe=S?de:de.slice(0,xh);P.replaceChildren(...fe.map(ve=>{let E=He("li"),y=mr("mo-radek mo-dal","");y.dataset.klic=ve.ulice.klic;let D=He("span","mo-radek-jmeno",ve.ulice.jmeno),ee=He("span","mo-radek-hodnota",ve.delkaText),oe=He("span","mo-radek-pod");return oe.append(He("span","mo-bez-zalomeni",ve.ulice.texty.aut+ut+"aut za den")),ve.planovany&&oe.append(He("span","mo-tlumene mo-oddel"," · "),He("span","mo-radek-plan","město tu senzor už plánuje")),y.append(D,ee,oe),y.addEventListener("click",()=>s({ulice:ve.ulice.klic,usek:-1})),E.appendChild(y),E})),de.length||P.replaceChildren(He("li","mo-prazdno","S tímhle pravidlem nezávisí rozpis nikde na přesném čísle.")),U.hidden=de.length<=xh,U.textContent=S?"Ukázat méně":"Ukázat všech "+qe(de.length),U.setAttribute("aria-expanded",S?"true":"false"),Ie(),he&&Dx(P)}function Ie(){P&&P.querySelectorAll(".mo-radek").forEach(he=>{he.dataset.klic&&he.dataset.klic===n.ulice?he.setAttribute("aria-current","true"):he.removeAttribute("aria-current")})}function Je(){let he=t.pocty.planovanych,de=Vr("mo-predpoved-nadpis","Zveřejněná předpověď"),fe=He("div","mo-predpoved-hlava");fe.append(He("span","ap-cislo ap-stredni",qe(he)),He("span","ap-popisek","míst, kde město senzor teprve plánuje"));let ve=He("p","mo-veta","Pro každé jsme předem zveřejnili odhad s pásmem. Až tu senzor začne měřit, porovnejte.");L=He("ul","ap-skupina mo-seznam mo-priklady"),L.setAttribute("aria-label","Příklady předpovědi");let E=He("div","mo-predpoved-akce"),y=mr("ap-tlacitko ap-hlavni","Stáhnout všech "+qe(he)+" (CSV)",Fc.stahnout);y.addEventListener("click",()=>o.stahni(t.jmenoSouboru("planovane"),t.csvPlanovane(),Yi));let D=He("label","ap-zaskrtni mo-vrstva");return b=He("input","ap-spinac"),b.type="checkbox",b.setAttribute("role","switch"),b.checked=!!n.vrstvy.planovane,b.addEventListener("change",()=>s({vrstvy:{planovane:b.checked}})),D.append(b,He("span","","Plánované senzory na mapě")),E.append(y,D),de.append(fe,ve,L,E),de}function Be(){t.planovane().slice(0,Ix).forEach(he=>{let de=He("li"),fe=mr("mo-radek mo-dal","");fe.append(He("span","mo-radek-jmeno",he.nazev),He("span","mo-radek-pod",he.text)),fe.setAttribute("aria-label",he.nazev+": "+he.text+". Ukázat na mapě."),fe.addEventListener("click",()=>{s({vrstvy:{planovane:!0}}),o.prelet({x:he.x,y:he.y})}),de.appendChild(fe),L.appendChild(de)})}function Ge(he,de){let fe=He("details","ap-rozklik");return fe.appendChild(He("summary","",he)),de.forEach(ve=>fe.appendChild(He("p","",ve))),fe}function X(){let he=He("section","ap-sekce mo-meze");return he.setAttribute("aria-label","Podrobnosti o modelu"),he.append(Ge("Co model neumí a kde se plete",["Na malých ulicích se plete o desítky procent. Proto tam nerozhoduje číslo, ale zařazení: pod 3"+ut+"000 aut za den se netlumí vůbec.","Největší silnice model podhodnocuje, tam bereme sčítání ŘSD."]),Ge("Jak model počítá",["Průměr pěti různých modelů (lasso, Huberova regrese, náhodný les, extra trees, gradient boosting), asi 50 vstupů. Neuronová síť to není, na 120 měřených míst by se přeučila.","Zkouška: vynecháme místo a všechno do 300"+ut+"m a necháme ho odhadnout."]),Ge("Z čeho model vychází",["Senzorická síť města, detektory u semaforů, celostátní sčítání ŘSD 2025, OpenStreetMap (síť, budovy, obchody, parkoviště, MHD), mikrozóny (obyvatelé), kalendář akcí a počasí, data mobilního operátora o dojížďce (licencovaná, v aplikaci nejsou, jen výsledek)."])),he}function Ke(){f.replaceChildren(G(),Q(),Ae(),Oe(),Je(),X()),v=!0,_h()||(R.classList.add("mo-nabeh"),setTimeout(()=>R.classList.remove("mo-nabeh"),1200)),requestAnimationFrame(()=>setTimeout(Be,0))}function Re(){if(n.pohled==="model"){if(v||Ke(),t.verze!==x){let he=x<0;x=t.verze,$e(!he)}n.ulice!==_&&(_=n.ulice,Ie()),n.vrstvy.planovane!==m&&(m=n.vrstvy.planovane,b.checked=!!m)}}r((he,de)=>{de.size===1&&(de.has("cas")||de.has("hraje"))||Re()}),Re()}var Hr=ut,jt={nadpis:"Celé město",uvod:"Kde v noci opadne provoz, dovolují data ubrat dřív; na klidných ulicích se nic nemění.",zKm:"ulic s rozpisem",netlumi:"netlumí se nikdy: i ve špičce nízká intenzita",tlumi:"podle provozu se aspoň hodinu ubírá",lisi:"rozpis se liší od plánu města",noc:"Noc ve městě",nocZaver:"Letošní provoz dovoluje ubrat dřív než plán města",graf:"Průměrný výkon lamp po hodinách, vážený délkou ulic. Šipkami vlevo a vpravo po hodinách.",nesviti:"lampy nesvítí",auta:"provoz",energie:"Energie proti svícení naplno",zaRok:"za rok",noci:{pracovni:"jedna noc, pracovní den",vikend:"jedna noc, víkend",zapas:"jedna noc, večer zápasu"},penize:"Úspora v korunách",olomouc:"Olomouc v číslech",silnice:"Silnice v mapě",kmSRozpisem:"s rozpisem",odkud:"Odkud jsou čísla o provozu"},Oc="plán města",Bc="podle provozu",Ux=[{i:1,jas:1},{i:3,jas:.72},{i:2,jas:.48,odhad:!0},{i:0,jas:.34,odhad:!0}],Nx="http://www.w3.org/2000/svg",Fx=["svitidel","rozvadecu","hodin","modernizace"];function Yt(i,e){let t=document.createElementNS(Nx,i);for(let[n,s]of Object.entries(e||{}))t.setAttribute(n,s);return t}function Ox(i){let e=document.createDocumentFragment(),t=/\d[\d\u00a0,]*\d|\d/.exec(i);return t?(e.append(i.slice(0,t.index),V("strong",{text:t[0]}),i.slice(t.index+t[0].length)),e):(e.append(i),e)}function bh(i,e,t){let n=e.lastIndexOf(Hr),s=(n<0?"":e.slice(n+1))+(t?" "+t:"");i.replaceChildren(n<0?e:e.slice(0,n),...s?[V("span",{class:"ap-jednotka",text:s})]:[])}function Sh(i,e){let{model:t,stav:n,nastav:s,pri:r}=e,o=matchMedia("(prefers-reduced-motion: reduce)"),a=t.pravidlo.ZAPAD,l=t.pravidlo.VYCHOD+24,c=T=>T+1>a||T<t.pravidlo.VYCHOD,d="me"+Math.random().toString(36).slice(2,7),h=V("button",{class:"ap-ikona ap-kulata",type:"button","aria-label":"Zavřít",title:"Zavřít (Esc)",html:Ut.krizek,onclick:()=>s({pohled:"mapa"})}),f=V("div",{class:"ap-panel-hlava me-hlava"},V("h2",{class:"ap-nadpis",id:d+"-nadpis",text:jt.nadpis}),h),v=(T,C="")=>{let F=V("p",{class:"ap-cislo ap-stredni "+C});return{cislo:F,obal:V("div",{class:"me-udaj"},F,V("p",{class:"ap-popisek",text:T}))}},x=v(jt.netlumi),_=v(jt.tlumi,"ap-jadro"),m=v(jt.lisi),p=V("h3",{class:"ap-sekce-nadpis",id:d+"-cisla"}),I=V("section",{class:"ap-sekce me-cisla","aria-labelledby":d+"-cisla"},p,V("div",{class:"me-trojice"},x.obal,_.obal,m.obal)),R=V("span",{class:"me-odecet-cas"}),A=V("b",{}),B=V("b",{}),N=V("span",{class:"me-odecet-hodnoty"},V("span",{},V("i",{class:"ap-cara ap-studene","aria-hidden":"true"}),Oc+Hr,A),V("span",{},V("i",{class:"ap-cara ap-teple","aria-hidden":"true"}),Bc+Hr,B)),P=V("span",{class:"me-odecet-nesviti",text:jt.nesviti}),U=V("p",{class:"me-odecet",id:d+"-odecet"},R,N,P),S=Yt("svg",{class:"me-svg me-hned","aria-hidden":"true",focusable:"false"}),b=Yt("defs"),L=Yt("linearGradient",{id:d+"-teplo",x1:0,y1:0,x2:0,y2:1});[[0,.26],[.4,.05],[1,0]].forEach(([T,C])=>L.appendChild(Yt("stop",{offset:T,class:"me-stop","stop-opacity":C})));let G=Yt("linearGradient",{id:d+"-auta",x1:0,y1:0,x2:0,y2:1});[[0,.22],[1,.03]].forEach(([T,C])=>G.appendChild(Yt("stop",{offset:T,class:"me-stop","stop-opacity":C})));let O=Yt("filter",{id:d+"-zare",filterUnits:"userSpaceOnUse"});O.appendChild(Yt("feGaussianBlur",{stdDeviation:2.6})),b.append(L,G,O);let Q=Yt("g",{class:"me-mrizka"}),ae=Yt("g",{class:"me-osa"}),q=Yt("path",{class:"me-auta-plocha",fill:`url(#${d}-auta)`}),K=Yt("path",{class:"me-auta-cara"}),j=Yt("text",{class:"me-auta-popis"});j.textContent=jt.auta;let ze=Yt("path",{class:"me-plocha",fill:`url(#${d}-teplo)`}),se=Yt("path",{class:"me-rozdil"}),Te=Yt("path",{class:"me-cara me-plan me-zare",filter:`url(#${d}-zare)`}),Ce=Yt("path",{class:"me-cara me-plan"}),et=Yt("path",{class:"me-cara me-provoz me-zare",filter:`url(#${d}-zare)`}),re=Yt("path",{class:"me-cara me-provoz"});S.append(b,Q,q,K,j,ze,se,Te,et,Ce,re,ae);let me=V("i",{class:"me-tecka"}),Ee=V("div",{class:"me-ryska"},me),Ae=V("i",{class:"me-tecka me-zkoum-plan"}),Oe=V("i",{class:"me-tecka me-zkoum-provoz"}),$e=V("div",{class:"me-zkoum"},Ae,Oe),Ie=V("div",{class:"me-graf",tabindex:"0",role:"group","aria-roledescription":"graf","aria-label":jt.noc+". "+jt.graf,"aria-describedby":d+"-odecet"},S,V("div",{class:"me-vrstva","aria-hidden":"true"},$e,Ee)),Je=V("table",{class:"ap-ctecka"}),Be=V("section",{class:"ap-sekce me-noc","aria-labelledby":d+"-noc"},V("h3",{class:"ap-sekce-nadpis",id:d+"-noc",text:jt.noc}),V("p",{class:"me-zaver",text:jt.nocZaver}),U,Ie,Je),Ge=V("span",{class:"ap-cislo ap-stredni ap-studene"}),X=V("span",{class:"ap-cislo ap-stredni ap-jadro"}),Ke=V("span",{class:"ap-cislo ap-maly ap-studene"}),Re=V("span",{class:"ap-cislo ap-maly ap-jadro"}),he=V("th",{scope:"row"}),de=V("caption",{class:"ap-ctecka"}),fe=V("p",{class:"ap-popisek me-pozn"}),ve=(T,C)=>V("th",{scope:"col"},V("i",{class:"ap-cara "+C,"aria-hidden":"true"}),T),E=V("section",{class:"ap-sekce me-energie","aria-labelledby":d+"-energie"},V("h3",{class:"ap-sekce-nadpis",id:d+"-energie",text:jt.energie}),V("table",{class:"me-tabulka"},de,V("thead",{},V("tr",{},V("td",{}),ve(Oc,"ap-studene"),ve(Bc,"ap-teple"))),V("tbody",{},V("tr",{},V("th",{scope:"row",text:jt.zaRok}),V("td",{},Ge),V("td",{},X)),V("tr",{},he,V("td",{},Ke),V("td",{},Re)))),fe),y=V("p",{class:"ap-cislo ap-jadro me-penize-cislo"}),D=V("p",{class:"ap-popisek"}),ee=V("section",{class:"ap-sekce me-penize","aria-labelledby":d+"-penize"},V("h3",{class:"ap-sekce-nadpis",id:d+"-penize",text:jt.penize}),y,D),oe=V("ul",{class:"ap-skupina me-fakty"}),le=V("p",{class:"ap-popisek me-pozn"}),H=V("section",{class:"ap-sekce me-olomouc","aria-labelledby":d+"-olomouc"},V("h3",{class:"ap-sekce-nadpis",id:d+"-olomouc",text:jt.olomouc}),oe,le),$=V("p",{class:"ap-cislo ap-maly me-km"}),te=V("p",{class:"ap-popisek me-km-popis"}),pe=V("div",{class:"me-pruh","aria-hidden":"true"}),J=Ux.map(T=>{let C=V("span",{}),F=V("li",{class:"ap-radek"},V("span",{},V("i",{class:"ap-cara"+(T.odhad?" ap-prerusovana":""),style:"--me-jas:"+T.jas,"aria-hidden":"true"}),Ms[T.i]),C),ne=V("i",{class:"me-dil"+(T.odhad?" me-odhad":""),style:"--me-jas:"+T.jas});return pe.appendChild(ne),{...T,hodnota:C,radek:F,dil:ne}}),be=V("p",{class:"ap-popisek me-pozn"}),ye=V("section",{class:"ap-sekce me-silnice","aria-labelledby":d+"-silnice"},V("h3",{class:"ap-sekce-nadpis",id:d+"-silnice",text:jt.silnice}),$,te,V("p",{class:"ap-popisek me-odkud",text:jt.odkud}),pe,V("ul",{class:"me-zdroje"},...J.map(T=>T.radek)),be),Se=V("div",{class:"ap-panel-telo me-telo"},V("div",{class:"me-obsah"},V("p",{class:"me-uvod",text:jt.uvod}),I,Be,E,ee,H,ye));i.append(f,Se),Se.addEventListener("scroll",()=>{let T=Se.scrollTop>2;f.classList.contains("je-odrolovano")!==T&&f.classList.toggle("je-odrolovano",T)},{passive:!0});let Ue=!0;function We(T){Ue||o.matches||!T.animate||T.animate([{opacity:.25},{opacity:1}],{duration:240,easing:"ease-out"})}function Le(T,C){T.textContent!==C&&(T.textContent=C,We(T))}let Fe=null,Y="",Pe=0,W=null,ie=-1,ue={nahore:10,graf:132,mezera:16,auta:32,osa:22,vpravo:38},xe=50,De=()=>ue.nahore+ue.graf+ue.mezera+ue.auta+ue.osa,Xe=T=>(T-15)/18*(Pe-ue.vpravo),Z=T=>ue.nahore+(100-T)/(100-xe)*ue.graf,ge=()=>ue.nahore+ue.graf+ue.mezera,Me=()=>ge()+ue.auta,Ne=T=>Math.round(T*10)/10,ht=([T,C])=>Ne(T)+","+Ne(C);function _t(T){let C=[];for(let F=Math.floor(a);F<l;F++){let ne=Z(T[F%24]);C.push([Xe(Math.max(F,a)),ne],[Xe(Math.min(F+1,l)),ne])}return C}let tt=T=>"M"+T.map(ht).join("L");function Mt(T,C){T.setAttribute("d",C),T.style.d='path("'+C+'")'}function Zt(){if(!Fe||!Pe)return;S.setAttribute("viewBox","0 0 "+Pe+" "+De()),S.setAttribute("height",De()),[["x",-20],["y",-20],["width",Pe+40],["height",De()+40]].forEach(([dt,ot])=>O.setAttribute(dt,ot));let T=Fe.noc;Q.replaceChildren(...[100,75,50].flatMap(dt=>{let ot=Yt("text",{x:Pe,y:Z(dt)+3.5,"text-anchor":"end"});return ot.textContent=Jt(dt),[Yt("line",{x1:0,x2:Ne(Xe(33)),y1:Z(dt),y2:Z(dt),class:dt===xe?"me-zaklad":""}),ot]}));let C=Pe<440?[18,21,24,27,30]:[15,18,21,24,27,30,33];ae.replaceChildren(...C.map(dt=>{let ot=Yt("text",{x:Ne(Xe(dt)),y:Me()+15,"text-anchor":dt===15?"start":dt===33?"end":"middle"});return ot.textContent=St(dt),ot}));let F=_t(T.plan),ne=_t(T.provoz),_e=tt(F),we=tt(ne);Mt(Ce,_e),Mt(Te,_e),Mt(re,we),Mt(et,we),Mt(se,_e+"L"+[...ne].reverse().map(ht).join("L")+"Z"),Mt(ze,we+"L"+Ne(Xe(l))+","+Ne(Z(xe))+"L"+Ne(Xe(a))+","+Ne(Z(xe))+"Z");let Ve=[];for(let dt=15;dt<33;dt++)Ve.push([dt+.5,T.provoz_aut[dt%24]]);let Ze=Math.max(...Ve.map(dt=>dt[1]))||1,Qe=dt=>Me()-dt/Ze*(ue.auta-4),mt="M0,"+Ne(Qe(Ve[0][1])),at=0,je=Qe(Ve[0][1]);Ve.forEach(([dt,ot])=>{let At=Xe(dt),Lt=Qe(ot),ct=(at+At)/2;mt+="C"+Ne(ct)+","+Ne(je)+" "+Ne(ct)+","+Ne(Lt)+" "+Ne(At)+","+Ne(Lt),at=At,je=Lt}),mt+="L"+Ne(Xe(33))+","+Ne(je),Mt(K,mt),Mt(q,mt+"L"+Ne(Xe(33))+","+Me()+"L0,"+Me()+"Z"),j.setAttribute("x",Ne(Xe(24))),j.setAttribute("y",ge()+9),j.setAttribute("text-anchor","middle"),[Ee,$e].forEach(dt=>{dt.style.top=ue.nahore-6+"px",dt.style.height=Me()-ue.nahore+6+"px"}),ie=-1}function It(){let T=[];for(let C=Math.floor(a);C<l;C++){let F=C%24;T.push(V("tr",{},V("th",{scope:"row",text:St(F)}),V("td",{text:Jt(Fe.noc.plan[F])}),V("td",{text:Jt(Fe.noc.provoz[F])})))}Je.replaceChildren(V("caption",{text:jt.noc+": průměrný výkon lamp po hodinách"}),V("thead",{},V("tr",{},V("th",{scope:"col",text:"hodina"}),V("th",{scope:"col",text:Oc}),V("th",{scope:"col",text:Bc}))),V("tbody",{},...T))}function Ct(){if(!Fe)return;let T=W!==null?W:n.cas,C=Math.floor(Xn(T)),F=W!==null?c(C):t.pravidlo.sviti(Xn(T));Kt(R,St(W!==null?C:n.cas)),U.classList.contains("je-tma")===F&&U.classList.toggle("je-tma",!F),F&&(Kt(A,Jt(Fe.noc.plan[C])),Kt(B,Jt(Fe.noc.provoz[C])))}function Kt(T,C){T.textContent!==C&&(T.textContent=C)}function it(){if(!Fe||!Pe)return;let T=n.cas,C=Xn(T),F=Math.floor(C),ne=t.pravidlo.sviti(C);Ee.style.transform="translateX("+Ne(Xe(T))+"px)",(F!==ie||Ee.classList.contains("je-tma")===ne)&&(ie=F,Ee.classList.toggle("je-tma",!ne),me.style.top=Ne(Z(Fe.noc.provoz[F])-ue.nahore+6)+"px"),W===null&&Ct()}function bt(){if($e.classList.toggle("je-videt",W!==null),Ie.classList.toggle("je-zkoumany",W!==null),W!==null){let T=Math.floor(Xn(W)),C=c(T);$e.style.transform="translateX("+Ne(Xe(W))+"px)",Ae.style.display=Oe.style.display=C?"":"none",C&&(Ae.style.top=Ne(Z(Fe.noc.plan[T])-ue.nahore+6)+"px",Oe.style.top=Ne(Z(Fe.noc.provoz[T])-ue.nahore+6)+"px")}Ct()}let xt=T=>{W=T===null?null:Math.max(15,Math.min(33-.01,T)),bt()},ft=T=>{let C=S.getBoundingClientRect();return 15+(T.clientX-C.left)/(C.width||1)*Pe/(Pe-ue.vpravo)*18},_n=!1;Ie.addEventListener("pointermove",T=>{(T.pointerType==="mouse"||_n)&&xt(ft(T))}),Ie.addEventListener("pointerleave",T=>{T.pointerType==="mouse"&&xt(null)}),Ie.addEventListener("pointerdown",T=>{T.pointerType!=="mouse"&&(_n=!0,xt(ft(T)))});let ti=()=>{_n=!1};Ie.addEventListener("pointerup",ti),Ie.addEventListener("pointercancel",ti),document.addEventListener("pointerdown",T=>{W!==null&&T.pointerType!=="mouse"&&!Ie.contains(T.target)&&xt(null)},!0),Ie.addEventListener("keydown",T=>{let C=Math.floor(W!==null?W:n.cas),F=null;if(T.key==="ArrowRight"||T.key==="ArrowLeft")F=Math.max(Math.floor(a),Math.min(Math.floor(l),C+(T.key==="ArrowRight"?1:-1)))+.5;else if(T.key==="Home")F=Math.floor(a)+.5;else if(T.key==="End")F=Math.floor(l)+.125;else if(T.key==="Escape"&&W!==null){T.preventDefault(),T.stopPropagation(),xt(null);return}else return;T.preventDefault(),xt(F)}),Ie.addEventListener("focus",()=>U.setAttribute("aria-live","polite")),Ie.addEventListener("blur",()=>{U.removeAttribute("aria-live"),_n||xt(null)});function u(){let T=$t(n);Fe=t.mesto(n.den,T);let C=t.pocty;Le(p,"Z"+Hr+Fe.kmSRozpisemText+" "+jt.zKm);let F=Xt(Fe.intenzitaKm[0]);if([[x.cislo,F],[_.cislo,Fe.kmTlumiText],[m.cislo,Fe.kmLisiText]].forEach(([ne,_e])=>{ne.dataset.text!==_e&&(ne.dataset.text=_e,bh(ne,_e),We(ne))}),Le(Ge,Qt(Fe.energie.plan)),Le(X,Qt(Fe.energie.provoz)),Le(Ke,Qt(Fe.energieNoc.plan)),Le(Re,Qt(Fe.energieNoc.provoz)),Le(he,jt.noci[n.den]||jt.noci.pracovni),de.textContent=Fe.energie.text+" "+(jt.noci[n.den]||jt.noci.pracovni)+": "+Fe.energieNoc.text,Le(fe,"na "+Xt(Fe.energie.km)+" ulic, kde se tlumí · "+Fe.energie.pozn),ee.hidden=!Fe.penize,Fe.penize){let ne=Fe.penize.text,_e=ne.indexOf(Hr);y.replaceChildren(_e<0?ne:ne.slice(0,_e),..._e<0?[]:[V("span",{class:"ap-jednotka",text:ne.slice(_e+1)})]),D.textContent=Fe.penize.pod}H.hidden=!Fe.olomouc,Fe.olomouc&&!oe.childElementCount&&(oe.replaceChildren(...Fx.filter(ne=>Fe.olomouc.texty[ne]).map(ne=>V("li",{},Ox(Fe.olomouc.texty[ne])))),le.textContent=Fe.olomouc.texty.zdroj),bh($,Fe.kmSRozpisemText,jt.kmSRozpisem),Le(te,C.texty.km+" · "+C.texty.ulic),J.forEach(ne=>{Le(ne.hodnota,Xt(Fe.zdrojKm[ne.i])),ne.dil.style.flexGrow=Fe.zdrojKm[ne.i]}),Le(be,C.texty.dalnice),Zt(),It()}let M=()=>n.pohled==="mesto"&&!i.closest("[hidden]")&&i.getClientRects().length>0,k=()=>[n.den,n.den==="zapas"?n.sport+n.zacatek:"",t.verze].join("|"),w=0;function g(){if(w=0,!M())return;let T=Math.round(Ie.clientWidth),C=k(),F=T&&T!==Pe;F&&(S.classList.add("me-hned"),Pe=T),C!==Y?(Y=C,u()):F&&Zt(),it(),W!==null&&bt(),(Ue||F)&&requestAnimationFrame(()=>requestAnimationFrame(()=>S.classList.remove("me-hned"))),Ue=!1}let z=()=>{w||(w=requestAnimationFrame(g))};r((T,C)=>{(C.has("cas")||C.has("pohled")||C.has("den")||C.has("sport")||C.has("zacatek")||C.has("ulice")||C.has("usek")||C.has("kapacita")||C.has("rezerva")||C.has("norma"))&&z()}),new ResizeObserver(z).observe(Ie),z()}var Bx="http://www.w3.org/2000/svg",Gr=ut,Vx='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',Eh={hokej:"Večer hokeje",fotbal:"Večer fotbalu"},Hx=6,Gx=0,Wx=()=>typeof matchMedia<"u"&&matchMedia("(prefers-reduced-motion: reduce)").matches;function zt(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.textContent=t),n}function Nt(i,e){let t=document.createElementNS(Bx,i);for(let n in e)t.setAttribute(n,e[n]);return t}function jx(...i){Wx()||i.forEach(e=>{e&&e.animate&&e.animate([{opacity:0},{opacity:1}],{duration:150,easing:"ease"})})}function Xx(i){let e=/^([^:]{2,20}:)\s(.*)$/s.exec(i||"");return e?[e[1],e[2]]:["",i||""]}function wh(i){return i===-1?"hodina před začátkem":i===0?"první hodina od začátku":i<0?-i-1+"–"+-i+Gr+"h před začátkem":i+"–"+(i+1)+Gr+"h po začátku"}var Th=i=>i===0?"začátek":(i<0?ji:"+")+qe(Math.abs(i),Number.isInteger(i)?0:1)+Gr+"h";function Zx(i){let e=i/3,t=Math.pow(10,Math.floor(Math.log10(e)));return[1,2,2.5,5,10].map(n=>n*t).find(n=>n>=e)||10*t}function Yx(i,e){let t=i.length,n=[],s=new Array(t).fill(0);for(let r=0;r<t-1;r++)n.push((e[r+1]-e[r])/(i[r+1]-i[r]));for(let r=1;r<t-1;r++)s[r]=n[r-1]*n[r]<=0?0:(n[r-1]+n[r])/2;for(let r=0;r<t-1;r++){if(n[r]===0){s[r]=0,s[r+1]=0;continue}let o=s[r]/n[r],a=s[r+1]/n[r],l=o*o+a*a;if(l>9){let c=3/Math.sqrt(l);s[r]=c*o*n[r],s[r+1]=c*a*n[r]}}return s}function Ah(i,e){let t=i.length>1?Yx(i,e):[0];return{cesta(n,s,r,o){let a="M"+n(r).toFixed(1)+","+s(e[0]).toFixed(1)+"L"+n(i[0]).toFixed(1)+","+s(e[0]).toFixed(1);for(let l=0;l<i.length-1;l++){let c=i[l+1]-i[l];a+="C"+n(i[l]+c/3).toFixed(1)+","+s(e[l]+t[l]*c/3).toFixed(1)+" "+n(i[l+1]-c/3).toFixed(1)+","+s(e[l+1]-t[l+1]*c/3).toFixed(1)+" "+n(i[l+1]).toFixed(1)+","+s(e[l+1]).toFixed(1)}return a+"L"+n(o).toFixed(1)+","+s(e[e.length-1]).toFixed(1)},v(n){let s=i.length;if(n<=i[0])return e[0];if(n>=i[s-1])return e[s-1];let r=0;for(;n>i[r+1];)r++;let o=i[r+1]-i[r],a=(n-i[r])/o,l=a*a,c=l*a;return(2*c-3*l+1)*e[r]+(c-2*l+a)*o*t[r]+(-2*c+3*l)*e[r+1]+(c-l)*o*t[r+1]}}}function kh(i,e){let{model:t,stav:n,pri:s,akce:r}=e,o="za"+ ++Gx,a=zt("div","ap-panel-hlava za-hlava"),l=zt("h2","ap-nadpis",Eh.hokej);l.id=o+"-nadpis",l.tabIndex=-1;let c=zt("button","ap-tlacitko ap-tiche za-ke");c.type="button",c.innerHTML=Vx,c.append("Ke stadionu");let d=zt("p","ap-podnadpis za-podnadpis");a.append(l,c,d);let h=zt("div","ap-panel-telo za-telo"),f=zt("div","za-obsah"),v=zt("div","za-cislo-radek"),x=zt("p","ap-cislo ap-jadro za-cislo"),_=zt("p","za-veta");v.append(x,_);let m=zt("figure","za-graf"),p=zt("div","za-odecet");p.setAttribute("aria-hidden","true");let I=zt("span","za-kdy","aut za hodinu"),R=zt("span","za-rada"),A=zt("span","za-rada"),B=zt("span","za-hodnota","den zápasu"),N=zt("span","za-hodnota","běžný den");R.append(zt("i","ap-cara za-znacka-zapas"),B),A.append(zt("i","ap-cara za-znacka-bezne"),N),p.append(I,R,A);let P=zt("div","za-plocha");P.tabIndex=0,P.setAttribute("role","slider"),P.setAttribute("aria-label","Auta za hodinu na vjezdu parkoviště podle hodiny vůči začátku zápasu, v den zápasu a běžně"),P.setAttribute("aria-orientation","horizontal");let U=Nt("svg",{class:"za-svg","aria-hidden":"true",focusable:"false"}),S=Nt("defs",{}),b=Nt("linearGradient",{id:o+"-prechod",gradientUnits:"userSpaceOnUse",x1:0,x2:0});b.append(Nt("stop",{offset:0,class:"za-stop","stop-opacity":.5}),Nt("stop",{offset:.55,class:"za-stop","stop-opacity":.14}),Nt("stop",{offset:1,class:"za-stop","stop-opacity":0}));let L=Nt("filter",{id:o+"-zare",x:"-10%",y:"-40%",width:"120%",height:"180%"});L.appendChild(Nt("feGaussianBlur",{stdDeviation:2.6})),S.append(b,L);let G=Nt("rect",{class:"za-pasmo",y:0}),O=Nt("line",{class:"za-pasmo-hrana",y1:0}),Q=Nt("line",{class:"za-pasmo-hrana",y1:0}),ae=Nt("g",{class:"za-mrizka"}),q=Nt("line",{class:"za-zakladna",x1:0}),K=Nt("line",{class:"za-zacatek",y1:0}),j=Nt("path",{class:"za-bezne"}),ze=Nt("path",{class:"za-svetlo",fill:"url(#"+o+"-prechod)"}),se=Nt("path",{class:"za-zare",filter:"url(#"+o+"-zare)"}),Te=Nt("path",{class:"za-cara"}),Ce=Nt("g",{class:"za-najeti"}),et=Nt("g",{class:"za-najeti"}),re=Nt("rect",{y:0,class:"za-sloupec"}),me=Nt("circle",{r:2.75,class:"za-bod-bezne"}),Ee=Nt("circle",{r:3.5,class:"za-bod"});Ce.append(re),et.append(me,Ee);let Ae=Nt("g",{class:"za-ryska"}),Oe=Nt("path",{}),$e=Nt("circle",{cx:0,r:3});Ae.append(Oe,$e),U.append(S,G,Ce,ae,q,O,Q,K,j,ze,se,Te,Ae,et);let Ie=zt("div","za-popisky");Ie.setAttribute("aria-hidden","true");let Je=zt("span","za-pasmo-popisek","lampy naplno");P.append(U,Ie,Je);let Be=zt("div","za-osa");Be.setAttribute("aria-hidden","true"),m.append(p,P,Be);let Ge=zt("div","za-dvoji"),X=zt("p","za-druh za-zmereno"),Ke=zt("p","za-druh za-navrh");Ge.append(X,Ke),f.append(v,m,Ge),h.appendChild(f),i.replaceChildren(a,h);let Re=null,he="",de=-1,fe=-1,ve=null,E=!0,y=!0,D={w:0,h:0},ee=null,oe=null,le=null,H=[],$=[],te=[];c.addEventListener("click",()=>{Re&&r.prelet({x:Re.x,y:Re.y})});function pe(W,ie,ue){let[xe,De]=Xx(ie),Xe=zt("i","ap-cara"+(ue?" ap-prerusovana":""));Xe.setAttribute("aria-hidden","true");let Z=zt("span","za-druh-text");xe?Z.append(zt("strong",null,xe)," "+De):Z.textContent=De,W.replaceChildren(Xe,Z)}function J(){l.textContent=Eh[Re.sport]||"Večer zápasu";let W=null;for(let De of Re.useky){let Xe=t.uliceUseku[De];if(Xe<0)continue;let Z=t.rozpisUlice(Xe,"pracovni",{sport:Re.sport,zacatek:n.zacatek}).zapasText,ge=Z&&/\d{1,2}:\d{2}–\d{1,2}:\d{2}/.exec(Z);W=ge?ge[0]:Z?Re.oknoText:null;break}let ie=Re.sviti!==void 0?!!Re.sviti:!!W;d.textContent=ie?Re.misto+" · "+Xt(Re.km)+" ulic naplno "+(Re.svitiText||W||Re.oknoText):Re.misto+" · okno "+Re.oknoText+" končí před rozsvícením";let ue=Re.graf,xe=Re.predZacatkem;if(v.hidden=!xe,m.hidden=!ue,xe&&(x.textContent=xe.nasobek+"×",_.textContent="víc aut na vjezdu parkoviště hodinu před začátkem než v běžný den"),X.hidden=!Re.zmereno,Re.zmereno&&pe(X,Re.zmereno,!1),pe(Ke,Re.navrh,!0),c.setAttribute("aria-label","Ke stadionu: "+Re.misto+" na mapě"),ue){$=ue.hodina_vuci_zacatku.slice(),H=$.map(Z=>Z+.5);let De=Z=>ue.vjezd_v_den_zapasu[Z]!=null,Xe=$.map((Z,ge)=>ge).filter(De);le=Xe.length>1?Ah(Xe.map(Z=>H[Z]),Xe.map(Z=>ue.vjezd_v_den_zapasu[Z])):null,le||(m.hidden=!0),(fe<0||fe>=$.length)&&(fe=Math.max(0,$.indexOf(-1)))}}function be(){let W=Re&&Re.graf;if(!W||!le)return;let ie=P.clientWidth,ue=P.clientHeight;if(!ie||!ue)return;D={w:ie,h:ue},U.setAttribute("width",ie),U.setAttribute("height",ue),U.setAttribute("viewBox","0 0 "+ie+" "+ue);let xe=$[0],De=$[$.length-1]+1,Xe=[...W.vjezd_v_den_zapasu,...W.vjezd_bezne].filter(it=>it!=null),Z=Math.max(1,...Xe)*1.06;ee=it=>(it-xe)/(De-xe)*ie,oe=it=>ue-it/Z*(ue-Hx),b.setAttribute("y1",oe(Z)),b.setAttribute("y2",ue);let ge=Re.od-n.zacatek,Me=Re.do-n.zacatek,Ne=ee(Math.max(xe,ge)),ht=ee(Math.min(De,Me));G.setAttribute("x",Ne),G.setAttribute("width",Math.max(0,ht-Ne)),G.setAttribute("height",ue),[[O,ge],[Q,Me]].forEach(([it,bt])=>{let xt=Math.round(ee(bt))+.5,ft=bt>xe&&bt<De;it.setAttribute("x1",xt),it.setAttribute("x2",xt),it.setAttribute("y2",ue),it.style.display=ft?"":"none"}),Je.style.left=ht+"px";let _t=Math.round(ee(0))+.5;K.setAttribute("x1",_t),K.setAttribute("x2",_t),K.setAttribute("y2",ue),q.setAttribute("x2",ie),q.setAttribute("y1",ue-.5),q.setAttribute("y2",ue-.5);let tt=Zx(Z);ae.replaceChildren(),Ie.replaceChildren();for(let it=tt;it<Z-tt*.15;it+=tt){let bt=Math.round(oe(it))+.5;ae.appendChild(Nt("line",{x1:0,x2:ie,y1:bt,y2:bt}));let xt=zt("span","za-mrizka-popisek",qe(it));xt.style.top=bt+"px",Ie.appendChild(xt)}let Mt=$.map((it,bt)=>bt).filter(it=>W.vjezd_bezne[it]!=null);j.setAttribute("d",Mt.length?Ah(Mt.map(it=>H[it]),Mt.map(it=>W.vjezd_bezne[it])).cesta(ee,oe,xe,De):"");let Zt=le.cesta(ee,oe,xe,De);Te.setAttribute("d",Zt),se.setAttribute("d",Zt),ze.setAttribute("d",Zt+"L"+ie+","+ue+"L0,"+ue+"Z"),Be.replaceChildren(),[[ge,Th(ge)],[0,"začátek"],[Me,Th(Me)]].filter(([it])=>it>=xe&&it<=De).forEach(([it,bt])=>{let xt=zt("span",null,bt),ft=(it-xe)/(De-xe);xt.style.left=ft*100+"%",xt.style.transform=ft<.06?"none":ft>.94?"translateX(-100%)":"translateX(-50%)",Be.appendChild(xt)}),re.setAttribute("height",ue);let Ct=P.getBoundingClientRect(),Kt=Ct.width/ie||1;te=[Je,...Ie.children].map(it=>it.getBoundingClientRect()).filter(it=>it.width>0).map(it=>({l:(it.left-Ct.left)/Kt-3,r:(it.right-Ct.left)/Kt+3,t:Math.max(0,(it.top-Ct.top)/Kt-2),b:(it.bottom-Ct.top)/Kt+2})).sort((it,bt)=>it.t-bt.t),We(),ye()}function ye(){if(!Re||!Re.graf||!ee||!le)return;let W=n.cas-n.zacatek,ie=$[0],ue=$[$.length-1]+1;if(W<ie||W>ue){Ae.style.display="none";return}Ae.style.display="";let xe=Math.round(ee(W))+.5;Ae.setAttribute("transform","translate("+xe+",0)");let De="M0,0",Xe=0;for(let Z of te)xe>=Z.l&&xe<=Z.r&&Z.b>Xe&&(Z.t>Xe&&(De+="V"+Z.t.toFixed(1)),Xe=Z.b,De+="M0,"+Xe.toFixed(1));Oe.setAttribute("d",De+"V"+D.h),$e.setAttribute("cy",oe(le.v(W)).toFixed(1))}function Se(W){let ie=Re.graf;return{o:$[W],zapas:ie.vjezd_v_den_zapasu[W],bezne:ie.vjezd_bezne[W]}}function Ue(W){let{o:ie,zapas:ue,bezne:xe}=Se(W);return wh(ie)+": v den zápasu "+(ue==null?"bez dat":qe(ue)+Gr+"aut")+", běžně "+(xe==null?"bez dat":qe(xe)+Gr+"aut")+" za hodinu"}function We(){if(!Re||!Re.graf)return;let W=P.classList.contains("je-vybrano");if(P.setAttribute("aria-valuemin",0),P.setAttribute("aria-valuemax",$.length-1),P.setAttribute("aria-valuenow",fe),P.setAttribute("aria-valuetext",Ue(fe)),!W){I.textContent="aut za hodinu",B.textContent="den zápasu",N.textContent="běžný den",p.classList.remove("je-odecet");return}let{o:ie,zapas:ue,bezne:xe}=Se(fe);if(p.classList.add("je-odecet"),I.textContent=wh(ie),B.textContent=ue==null?"–":qe(ue),N.textContent=xe==null?"–":qe(xe),!ee)return;let De=ee(H[fe]),Xe=Math.round(ee(ie)),Z=Math.round(ee(ie+1));re.setAttribute("x",Xe),re.setAttribute("width",Z-Xe),Ee.setAttribute("cx",De.toFixed(1)),me.setAttribute("cx",De.toFixed(1)),Ee.style.display=ue==null?"none":"",me.style.display=xe==null?"none":"",ue!=null&&Ee.setAttribute("cy",oe(ue).toFixed(1)),xe!=null&&me.setAttribute("cy",oe(xe).toFixed(1))}function Le(W){if(!(!Re||!Re.graf)){if(W===null){P.classList.remove("je-vybrano"),We();return}fe=Math.max(0,Math.min($.length-1,W)),P.classList.add("je-vybrano"),We()}}function Fe(W){let ie=P.getBoundingClientRect();if(!ie.width)return fe;let ue=$[0],xe=$[$.length-1]+1,De=ue+(W.clientX-ie.left)/ie.width*(xe-ue),Xe=$.findIndex(Z=>De<Z+1);return Xe<0?$.length-1:Xe}P.addEventListener("pointermove",W=>{(W.pointerType==="mouse"||ve&&ve===W.pointerId)&&Le(Fe(W))}),P.addEventListener("pointerleave",W=>{W.pointerType==="mouse"&&document.activeElement!==P&&Le(null)}),P.addEventListener("pointerdown",W=>{W.pointerType!=="mouse"&&(ve=W.pointerId,Le(Fe(W)))});let Y=()=>{ve=null};P.addEventListener("pointerup",Y),P.addEventListener("pointercancel",Y),P.addEventListener("focus",()=>{Le(fe)}),P.addEventListener("blur",()=>{Le(null)}),P.addEventListener("keydown",W=>{let ie={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[W.key];if(ie){Le(fe+ie),W.preventDefault();return}if(W.key==="Home"){Le(0),W.preventDefault();return}W.key==="End"&&(Le($.length-1),W.preventDefault())});function Pe(W){if(n.den!=="zapas"){y=!0;return}if(!E){y=!0;return}let ie=n.sport+"|"+n.zacatek+"|"+t.verze;if(ie!==he||y){let ue=t.zapasInfo(n.sport,n.zacatek);if(!ue)return;let xe=!Re||Re.sport!==ue.sport;Re=ue,he=ie,de=t.verze,J(),be(),W&&xe&&jx(a,f)}else ye();y=!1}s((W,ie)=>{if(W.den!=="zapas"){y=y||ie.has("sport")||ie.has("zacatek");return}if(ie.has("den")||ie.has("sport")||ie.has("zacatek")||t.verze!==de){Pe(!ie.has("den"));return}ie.has("cas")&&(E&&!y?ye():y=!0)}),typeof ResizeObserver<"u"&&new ResizeObserver(()=>{Re&&n.den==="zapas"&&E&&be()}).observe(P),typeof IntersectionObserver<"u"&&new IntersectionObserver(W=>{let ie=E;E=W[W.length-1].isIntersecting,E&&!ie&&y&&Pe(!1)}).observe(i),document.fonts&&document.fonts.ready&&document.fonts.ready.then(()=>{Re&&n.den==="zapas"&&be()}),Pe(!1)}var Gn=ut,qx={min:600,max:1800,krok:50},$x={min:0,max:40,krok:1},Ch={kapacita:cn.kapacita,rezerva:cn.rezerva,norma:cn.norma},Vc={krizek:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',pozor:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 8v5M12 16.2v.1"/></svg>',sipka:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 7l5 5-5 5"/></svg>'},Kx=new Set(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown"]),Hc=()=>typeof matchMedia<"u"&&matchMedia("(prefers-reduced-motion: reduce)").matches;function nt(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.textContent=t),n}function io(i,e,t){let n=nt("button",i);return n.type="button",t&&(n.innerHTML=t),e&&n.append(e),n}function Jx(i){!Hc()&&i.animate&&i.animate([{opacity:.15},{opacity:1}],{duration:150,easing:"ease"})}function wi(i,e,t){i.textContent!==e&&(i.textContent=e,t&&Jx(i))}function Qx(i,e){let t=null,n=0,s=0,r=0,o=0;function a(l){let c=Math.min(1,(l-r)/400),d=1-Math.pow(1-c,3);t=c>=1?s:n+(s-n)*d,i.textContent=e(t),o=c<1?requestAnimationFrame(a):0}return(l,c)=>{if(s=l,t===null||c||Hc()){o&&cancelAnimationFrame(o),o=0,t=l,i.textContent=e(l);return}l===t&&!o||(n=t,r=performance.now(),o||(o=requestAnimationFrame(a)))}}var e_=i=>qe(i,Math.abs(i*10-Math.round(i*10))<1e-9?1:2),zh=i=>i==null?"netlumí se":"od"+Gn+St(i);function Rh(i,e){let{model:t,stav:n,nastav:s,pri:r}=e,o=null,a=()=>o||(o=_r(window.MAPA,window.DATA)),l=0;function c(){if(o||l)return;let E=()=>{l=0,n.pohled==="pravidlo"&&a()};l=typeof requestIdleCallback=="function"?requestIdleCallback(E,{timeout:1500}):setTimeout(E,400)}let d=nt("header","ap-panel-hlava"),h=nt("div"),f=nt("h2","ap-nadpis","Pravidlo");f.id="pr-nadpis",f.tabIndex=-1;let v=nt("p","pr-uvod","Evropský návod říká „maximální kapacita“ bez čísla, "+qe(cn.kapacita)+Gn+"aut na pruh je náš předpoklad.");h.append(f,v);let x=io("ap-ikona ap-kulata","",Vc.krizek);x.setAttribute("aria-label","Zavřít pohled Pravidlo"),x.addEventListener("click",()=>s({pohled:"mapa"})),d.append(h,x);let _=nt("div","ap-panel-telo pr-telo");i.replaceChildren(d,_);function m(E){let y=nt("div","pr-posuvnik"),D=nt("div","pr-posuvnik-hlava"),ee=nt("label","pr-posuvnik-nazev",E.nazev);ee.htmlFor=E.id;let oe=nt("output","pr-posuvnik-hodnota");oe.setAttribute("for",E.id),oe.setAttribute("aria-hidden","true"),D.append(ee,oe);let le=nt("div","pr-draha");le.style.setProperty("--vychozi",((E.vychozi-E.min)/(E.max-E.min)).toFixed(4));let H=nt("input","ap-posuvnik");Object.assign(H,{type:"range",id:E.id,min:E.min,max:E.max,step:E.krok});let $=nt("div","pr-osa");if($.setAttribute("aria-hidden","true"),$.append(nt("span","pr-osa-od",E.osa(E.min)),nt("span","pr-osa-vychozi","výchozí "+E.osa(E.vychozi)),nt("span","pr-osa-do",E.osa(E.max))),le.append(H,$),y.append(D,le),E.popis){let ye=nt("p","ap-popisek pr-posuvnik-popis");ye.id=E.id+"-popis",H.setAttribute("aria-describedby",ye.id),y.appendChild(ye),E.popisEl=ye}let te=null,pe=0;function J(ye){H.value=ye,H.style.setProperty("--hodnota",(100*(ye-E.min)/(E.max-E.min)).toFixed(2)+"%"),wi(oe,E.text(ye)),H.setAttribute("aria-valuetext",E.ctecka(ye))}let be=()=>{if(pe=0,te!==null){let ye=te;te=null,s({[E.klic]:ye})}};return H.addEventListener("input",()=>{let ye=+H.value;J(ye),te=ye,pe||(pe=requestAnimationFrame(be))}),H.addEventListener("change",()=>{pe&&cancelAnimationFrame(pe),be()}),H.addEventListener("keydown",ye=>{Kx.has(ye.key)&&ye.stopPropagation()}),{el:y,vstup:H,obnov(){(te===null&&+H.value!==n[E.klic]||te===null&&!oe.textContent)&&J(n[E.klic])},popis:E.popisEl||null}}let p=nt("section","ap-sekce pr-nastaveni");p.setAttribute("aria-labelledby","pr-nastaveni-nadpis");let I=nt("div","pr-sekce-hlava"),R=nt("h3","ap-sekce-nadpis","Nastavení");R.id="pr-nastaveni-nadpis";let A=io("ap-tlacitko ap-tiche ap-male pr-vratit","Vrátit výchozí");A.addEventListener("click",()=>{s(Ch),B.vstup.focus({preventScroll:!0})}),I.append(R,A);let B=m({id:"pr-kapacita",klic:"kapacita",nazev:"Kapacita na pruh",...qx,vychozi:cn.kapacita,text:E=>qe(E)+Gn+"aut/h",osa:E=>qe(E),ctecka:E=>qe(E)+" aut za hodinu na pruh"}),N=m({id:"pr-rezerva",klic:"rezerva",nazev:"Rezerva",...$x,vychozi:cn.rezerva,popis:!0,text:E=>qe(E)+Gn+"%",osa:E=>qe(E)+Gn+"%",ctecka:E=>qe(E)+" procent"}),P=nt("label","ap-zaskrtni pr-norma"),U=nt("span","pr-norma-text");U.append(nt("span","pr-norma-nazev","Vícepruhové silnice podle normy"),nt("span","pr-norma-pod","hranice 65 a 35"+Gn+"% místo 45 a 15"+Gn+"%"));let S=nt("input","ap-spinac");S.type="checkbox",S.setAttribute("role","switch"),S.addEventListener("change",()=>s({norma:S.checked})),P.append(U,S),p.append(I,B.el,N.el,P);let b=nt("section","ap-sekce pr-pevne");b.setAttribute("aria-labelledby","pr-pevne-nadpis");let L=nt("h3","ap-sekce-nadpis","Pevně dané");L.id="pr-pevne-nadpis",b.append(L);let G=nt("ul","ap-skupina pr-pevne-skupina"),O=t.pravidlo,Q=(E,y)=>{let D=nt("li","ap-radek");return D.append(nt("span","",E),nt("span","pr-pevne-hodnota",y)),D};G.append(Q("Hranice vysoké a nízké intenzity",qe(O.VYSOKA*100)+" a "+qe(O.NIZKA*100)+Gn+"%"),Q("Výkon lamp",O.UROVNE.join(" / ")+Gn+"%")),b.append(G);let ae=nt("section","ap-sekce pr-ucinek");ae.setAttribute("aria-labelledby","pr-ucinek-nadpis");let q=nt("h3","ap-sekce-nadpis","Co to udělá");q.id="pr-ucinek-nadpis";function K(E,y){let D=nt("div","pr-ucinek-radek"),ee=nt("div","pr-ucinek-horni"),oe=nt("span","pr-ucinek-vychozi");ee.append(nt("span","pr-ucinek-nazev",E),oe);let le=nt("div","pr-ucinek-dolni"),H=nt("span","ap-cislo ap-maly pr-ucinek-cislo"),$=nt("div","pr-svetlo");$.setAttribute("aria-hidden","true"),$.append(nt("i","pr-svetlo-plocha"),nt("b","pr-svetlo-vychozi")),le.append(H,$),D.append(ee,le);let te=Qx(H,y);return{el:D,nastav(pe,J,be,ye){te(pe,ye),wi(oe,"výchozí "+y(J)),$.style.setProperty("--podil",Math.max(0,Math.min(1,pe/be)).toFixed(4)),$.style.setProperty("--vychozi",Math.max(0,Math.min(1,J/be)).toFixed(4)),D.classList.toggle("pr-jine",y(pe)!==y(J))}}}let j=K("Podle provozu se tlumí na",Xt),ze=K("Rozpis se liší od plánu města na",Xt),se=K("Úspora na ulicích, kde se tlumí",E=>Qt(E)),Te=nt("p","ap-popisek pr-ucinek-pozn"),Ce=nt("div","pr-ulice");Ce.hidden=!0;let et=nt("p","pr-ulice-jmeno"),re=nt("p","pr-ulice-veta"),me=nt("div","ap-radek pr-ulice-radek"),Ee=nt("span","pr-ulice-od"),Ae=nt("span","pr-ulice-vychozi"),Oe=nt("span");Oe.append(Ee,Ae),me.append(nt("span","","Podle provozu tlumí"),Oe),Ce.append(et,re,me);let $e=nt("p","ap-ctecka");$e.setAttribute("aria-live","polite"),ae.append(q,j.el,ze.el,se.el,Te,Ce,$e);let Ie=nt("section","ap-sekce pr-odkud");Ie.setAttribute("aria-labelledby","pr-odkud-nadpis");let Je=nt("h3","ap-sekce-nadpis","Odkud pravidlo je");Je.id="pr-odkud-nadpis";let Be=(E,y)=>{let D=nt("p","pr-odkud-veta");return D.append(nt("strong","",E),y),D};Ie.append(Je,Be("Z evropského návodu CEN/TR"+Gn+"13201-1"," jsou hranice 45 a 15"+Gn+"%, špičková hodina a „stupeň intenzity = třída osvětlení“."),Be("Z plánu města"," jsou úrovně 100, 75 a 50"+Gn+"% a rozpisy podle hodin."),Be("Naše"," jsou kapacita, rezerva a počítání po hodinách ze změřeného provozu.")),_.append(p,ae,b,Ie);let Ge="",X="",Ke=!0,Re=0;function he(){B.obnov(),N.obnov(),S.checked!==n.norma&&(S.checked=n.norma);let E=xs();A.classList.toggle("pr-skryte",!E),A.setAttribute("aria-hidden",String(!E)),A.tabIndex=E?0:-1;let y=t.pravidlo.REZERVA;N.popis&&wi(N.popis,n.rezerva?"Auta za hodinu × "+e_(y)+" před porovnáním s hranicemi":"Auta za hodinu se porovnávají s hranicemi bez rezervy")}function de(){let E=$t(n),y=xs(),D=t.mesto(n.den,E),ee=y?a().mesto(n.den,E):D,oe=Ke;j.nastav(D.kmTlumi,ee.kmTlumi,D.kmSRozpisem,oe),ze.nastav(D.kmLisi,ee.kmLisi,D.kmSRozpisem,oe),se.nastav(D.energie.provoz,ee.energie.provoz,100,oe),wi(Te,"Délky z "+D.kmSRozpisemText+" ulic s rozpisem. Úspora za rok podle provozu proti svícení naplno, "+D.energie.pozn+"."),fe(E,y),clearTimeout(Re),oe||(Re=setTimeout(()=>{$e.textContent="Podle provozu se tlumí na "+D.kmTlumiText+", výchozí "+ee.kmTlumiText+". Rozpis se liší od plánu na "+D.kmLisiText+", výchozí "+ee.kmLisiText+". Úspora "+Qt(D.energie.provoz)+", výchozí "+Qt(ee.energie.provoz)+"."},700))}function fe(E,y){let D=t.vyber(n),ee=D?[n.ulice,n.usek,n.den,n.sport,n.zacatek,t.verze].join("|"):"";if(ee===X)return;let oe=!D||X.split("|").slice(0,2).join("|")!==[n.ulice,n.usek].join("|");if(X=ee,Ce.hidden=!D,!D)return;if(wi(et,D.nadpis),D.dalnice){wi(re,D.dalnice,!oe),me.hidden=!0;return}me.hidden=!1,wi(re,t.veta(D.ulice,n.den,E),!oe);let le=t.tlumiOd(t.rozpisUlice(D.ulice,n.den,E).provoz),H=le;if(y){let $=a(),te=$.vyber(n);H=te&&!te.dalnice?$.tlumiOd($.rozpisUlice(te.ulice,n.den,E).provoz):null}wi(Ee,zh(le),!oe),wi(Ae,"výchozí "+zh(H)),me.classList.toggle("pr-jine",le!==H)}function ve(E){if(n.pohled!=="pravidlo")return;(!E||E.has("kapacita")||E.has("rezerva")||E.has("norma")||E.has("pohled"))&&he(),E&&E.has("pohled")&&(Ke=!0);let y=[t.verze,n.den,n.sport,n.zacatek].join("|");y!==Ge?(Ge=y,de()):(!E||E.has("ulice")||E.has("usek")||E.has("pohled"))&&fe($t(n),xs()),Ke=!1,xs()||c()}r((E,y)=>{y.size<=2&&[...y].every(D=>D==="cas"||D==="hraje")||ve(y)}),ve()}function Ph(i,e){let{nastav:t,pri:n}=e,s=null,r=null;function o(){let l=nt("div","ap-prouzek pr-prouzek");l.setAttribute("role","status");let c=io("pr-prouzek-text","");c.append(nt("span","","Vlastní nastavení pravidla, čísla se liší od prezentace")),c.insertAdjacentHTML("beforeend",Vc.sipka),c.setAttribute("aria-label","Vlastní nastavení pravidla, čísla se liší od prezentace. Otevřít nastavení pravidla."),c.addEventListener("click",()=>t({pohled:"pravidlo"}));let d=io("ap-tlacitko ap-male ap-tiche pr-prouzek-vratit","Vrátit");return d.setAttribute("aria-label","Vrátit výchozí pravidlo"),d.addEventListener("click",()=>{let h=l.contains(document.activeElement);t(Ch);let f=document.getElementById("pr-kapacita");h&&f&&f.getClientRects().length&&f.focus({preventScroll:!0})}),l.innerHTML=Vc.pozor,l.append(c,d),l}function a(){let l=xs();if(l&&!s)r&&(r.cancel(),r=null),s=o(),i.replaceChildren(s);else if(!l&&s){let c=s;if(s=null,Hc()||!c.animate){i.replaceChildren();return}r=c.animate([{opacity:1},{opacity:0}],{duration:160,easing:"ease"}),r.onfinish=()=>{r=null,s||i.replaceChildren()}}}n((l,c)=>{(c.has("kapacita")||c.has("rezerva")||c.has("norma"))&&a()}),a()}var gs=ut,t_="../",n_="https://github.com/ondrej-cloud/hackathon-upol-2026",Ih="svetlo-na-miru.vercel.app/appka",Lh={krizek:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',ven:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8.5 7H17v8.5"/></svg>'},i_=()=>typeof matchMedia<"u"&&matchMedia("(prefers-reduced-motion: reduce)").matches;function pt(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.textContent=t),n}function vs(i,e,t){let n=pt("section","ap-sekce"+(t?" "+t:""));if(e){let s=pt("h3","ap-sekce-nadpis",e);s.id=i,n.setAttribute("aria-labelledby",i),n.appendChild(s)}return n}function Qn(i){let e;do e=i,i=i.replace(/(^|[\s(„])([ksvzouaiKSVZOUAI]) /g,"$1$2"+gs);while(i!==e);return i}function Dh(i,e){let t=pt(e,"op-text"),n=i.indexOf(": ");return n>0&&!i.slice(0,n).includes(". ")?t.append(pt("strong","op-hlava",Qn(i.slice(0,n+1)))," "+Qn(i.slice(n+2))):t.textContent=Qn(i),t}function Uh(i){!i_()&&i.animate&&i.animate([{opacity:0},{opacity:1}],{duration:150,easing:"ease"})}function Nh(i,e,t={}){let{model:n,stav:s,nastav:r,pri:o}=e,a=pt("header","ap-panel-hlava op-hlavicka"),l=pt("div"),c=pt("h2","ap-nadpis","O projektu");c.id="op-nadpis",c.tabIndex=-1;let d=pt("p","ap-podnadpis");d.append(pt("span","","Světlo na"+gs+"míru"),pt("span","op-tecka"," · "),pt("span","op-akce","Hackathon Olomouckého kraje"+gs+"2026")),l.append(c,d);let h=pt("button","ap-ikona ap-kulata");h.type="button",h.innerHTML=Lh.krizek,h.setAttribute("aria-label","Zavřít O projektu"),h.addEventListener("click",()=>r({pohled:"mapa"})),a.append(l,h);let f=pt("div","ap-panel-telo op-telo");f.tabIndex=0,f.setAttribute("role","region"),f.setAttribute("aria-labelledby","op-nadpis"),i.replaceChildren(a,f);let v=!1;f.addEventListener("scroll",()=>{let G=f.scrollTop>2;G!==v&&(v=G,a.classList.toggle("je-odrolovano",G))},{passive:!0});let x=!1,_=-1,m=null,p=null;function I(){let G=vs(null,null,"op-co");return G.setAttribute("aria-label","Co to je"),G.appendChild(pt("p","op-uvod",Qn("Světlo na míru je rozpis stmívání veřejného osvětlení pro každou ulici Olomouce, spočítaný podle skutečného provozu. Kde senzor je, provoz měříme; kde není, dopočítá ho model. Výsledek je návrh pro město: na které ulici a od kolika hodin dovoluje provoz lampy ztlumit."))),G}function R(){let G=vs("op-verit-nadpis","Čemu věřit");G.appendChild(pt("p","op-klicova",Qn("Odhady v mapě jsou výstup modelu, ne měření. U každé ulice je napsáno, odkud číslo je.")));let O=pt("ul","op-legenda");return[["ap-cara ap-teple","změřeno senzorem města nebo sčítáním ŘSD"],["ap-cara ap-teple ap-prerusovana","odhad modelu: vždy „asi“ a"+gs+"pásmo, nikdy holé číslo"]].forEach(([Q,ae])=>{let q=pt("li"),K=pt("i",Q);K.setAttribute("aria-hidden","true"),q.append(K,pt("span","",ae)),O.appendChild(q)}),G.appendChild(O),G.appendChild(pt("p","op-text",Qn("Aplikace lampy neřídí a provoz nepředpovídá v reálném čase. Rozpis je spočítaný na typický pracovní den, víkend a večer zápasu a je to návrh pro město."))),m=pt("div","op-model"),G.appendChild(m),G}function A(){let G=vs("op-nebere-nadpis","Co pravidlo nebere v"+gs+"úvahu");return p=pt("ul","op-vety"),G.appendChild(p),G}function B(G){let O=n.texty;m.replaceChildren(...[O.plan?Dh(O.plan,"p"):null,O.pasport?pt("p","op-text",Qn(O.pasport)):null].filter(Boolean)),p.replaceChildren(...(O.nebere||[]).map(Q=>Dh(Q,"li"))),G&&(Uh(m),Uh(p))}function N(){let G=vs("op-zdroje-nadpis","Zdroje dat"),O=pt("ul","ap-skupina op-zdroje"),Q=n.pocty&&n.pocty.senzoru?qe(n.pocty.senzoru)+gs+"měřených míst":null;return[["Senzorická síť města Olomouce a detektory u semaforů","otevřená data"+(Q?" · "+Q:"")],["Sčítání ŘSD"+gs+"2025","celostátní sčítání dopravy"],["© přispěvatelé OpenStreetMap","síť ulic, počty pruhů, budovy"],["Plán rozvoje veřejného osvětlení města Olomouce (11/2021)","časy regulace, svítidla a rozvaděče"],["Nehody Policie ČR","2023–2025, křižovatky se semafory"],["Rozpis zápasů hc-olomouc.cz","termíny pro večer zápasu"]].forEach(([ae,q])=>{let K=pt("li","op-zdroj");K.append(pt("span","op-zdroj-jmeno",Qn(ae)),pt("span","op-zdroj-co",q)),O.appendChild(K)}),G.append(O,pt("p","op-pozn",Qn("Model vychází i z licencovaných dat mobilního operátora o dojížďce. Ta v aplikaci nejsou, je tu jen výsledek modelu."))),G}function P(){let G=vs("op-odkazy-nadpis","Odkazy"),O=pt("ul","ap-skupina op-odkazy");return[["Prezentace",t_],["Zdrojový kód na GitHubu",n_]].forEach(([Q,ae])=>{let q=pt("a","op-odkaz");q.href=ae,q.target="_blank",q.rel="noopener",q.append(pt("span","op-odkaz-text",Q),pt("span","ap-ctecka"," (otevře se v nové záložce)")),q.insertAdjacentHTML("beforeend",Lh.ven);let K=pt("li");K.appendChild(q),O.appendChild(K)}),G.appendChild(O),G}function U(){let G=vs("op-telefon-nadpis","Otevřít v telefonu","op-telefon"),O=pt("div","op-qr");if(t.qr){let ae=pt("img","op-qr-obrazek");ae.width=132,ae.height=132,ae.decoding="async",ae.alt="QR kód aplikace: "+Ih,ae.addEventListener("error",()=>{ae.hidden=!0}),ae.src=t.qr,O.appendChild(ae)}let Q=pt("div","op-qr-text");return Q.append(pt("p","op-text",Qn(t.qr?"Namiřte na kód fotoaparát telefonu nebo zadejte adresu:":"V telefonu otevřete adresu:")),pt("p","op-adresa",Ih)),O.appendChild(Q),G.appendChild(O),G}function S(){let G=vs("op-klavesy-nadpis","Klávesy","op-klavesy"),O=pt("dl","op-klavesy-seznam"),Q=ae=>pt("kbd","ap-klavesa",ae);return[[[Q("mezerník")],"Přehrát a zastavit noc"],[[Q("←"),Q("→")],"Posunout čas o čtvrt hodiny, se Shiftem o hodinu"],[[Q("1"),pt("span","op-pomlcka","–"),Q("4")],"Naplno, Plán města, Podle provozu, Rozdíl"],[[Q("/")],"Hledat ulici"],[[Q("Esc")],"Zavřít panel"]].forEach(([ae,q])=>{let K=pt("dt");K.append(...ae),O.append(K,pt("dd","",Qn(q)))}),G.appendChild(O),G}function b(){f.replaceChildren(I(),R(),A(),N(),P(),U(),S()),x=!0}function L(){if(s.pohled!=="oprojektu")return;let G=!x;G&&b(),n.verze!==_&&(_=n.verze,B(!G))}o((G,O)=>{(O.has("pohled")||O.has("kapacita")||O.has("rezerva")||O.has("norma"))&&L()}),L()}var s_=ut,Fh=i=>`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${i}</svg>`,Oh={hraj:Fh('<path class="ap-plna" d="M8 5.6v12.8a.9.9 0 0 0 1.37.77l10.2-6.4a.9.9 0 0 0 0-1.54L9.37 4.83A.9.9 0 0 0 8 5.6z"/>'),stuj:Fh('<rect class="ap-plna" x="6" y="6" width="12" height="12" rx="2.4"/>')},r_=()=>typeof matchMedia<"u"&&matchMedia("(prefers-reduced-motion: reduce)").matches,Gc=Object.freeze({ulice:null,pohled:"mapa",rezim:"provoz",senzor:null,hraje:!1}),jh=Object.freeze([{id:"listopadu",nazev:"17."+s_+"listopadu",usek:3292,stav:Object.freeze({...Gc,usek:3292,cas:19,den:"pracovni"}),plati:i=>i.ulice===null&&i.usek===3292&&i.den==="pracovni"},{id:"bez-senzoru",nazev:"Ulice bez senzoru",usek:3680,stav:Object.freeze({...Gc,usek:3680,cas:21.5,den:"pracovni"}),plati:i=>i.ulice===null&&i.usek===3680&&i.den==="pracovni"},{id:"hokej",nazev:"Večer hokeje",zapas:Object.freeze({sport:"hokej",zacatek:18}),stav:Object.freeze({...Gc,usek:-1,cas:20,den:"zapas",sport:"hokej",zacatek:18}),plati:i=>i.den==="zapas"&&i.sport==="hokej"&&i.zacatek===18}]);function ao(i,e){if(!i.zapas)return null;try{let t=e.zapasInfo(i.zapas.sport,i.zapas.zacatek);return t&&isFinite(t.x)&&isFinite(t.y)?t:null}catch{return null}}var Wc=(i,e)=>i.usek>=0?e.vyber({...i.stav}):null,a_=(i,e)=>i.zapas?!!ao(i,e):!!Wc(i,e);function Xh(i,e){let{model:t,stav:n,nastav:s,akce:r}=e,o=s(i.stav);if(i.zapas){let a=ao(i,t);a&&r&&r.prelet&&r.prelet({x:a.x,y:a.y},{vzd:Math.max(1500,(a.polomer||520)*4.6)});return}if(!o.has("usek")&&!o.has("ulice")&&r&&r.prelet){let a=t.vyber(n);a&&r.prelet(a)}}var ro=40,Bh=i=>{i&&typeof i.celeMesto=="function"&&i.celeMesto()},Vh=i=>jh.find(e=>e.id===i);function o_(i){let{model:e}=i,t=Vh("listopadu"),n=Vh("hokej"),s=Wc(t,e),r=ao(n,e),o=21.5;return[{od:0,text:"Naplno · tak se svítí bez regulace",proved:()=>{i.nastav({pohled:"mapa",ulice:null,usek:-1,senzor:null,den:"pracovni",rezim:"naplno",cas:23,hraje:!1}),Bh(i.akce)}},{od:5,text:"Plán města · tlumí podle hodin",proved:()=>i.nastav({rezim:"plan",cas:23,hraje:!1})},{od:11,text:"Podle provozu · tlumí, kdy to provoz dovolí",proved:()=>i.nastav({rezim:"provoz",cas:17,rychlost:1,hraje:!0})},s&&{od:21,text:s.nadpis+" · rozpis pro lampy",proved:()=>i.nastav({...t.stav})},r&&{od:29,text:"Večer hokeje · "+r.misto,proved:()=>Xh(n,i)},{od:36,text:"Celé město · podle provozu",proved:()=>{i.nastav({pohled:"mapa",ulice:null,usek:-1,senzor:null,den:"pracovni",rezim:"provoz",cas:o,hraje:!1}),Bh(i.akce)}}].filter(Boolean)}var ei=null,Zh=new Set,jc=(i,e)=>Zh.forEach(t=>{try{t(i,e)}catch(n){console.error(n)}}),Hh=["pointerdown","touchstart","wheel","keydown"];function Gh(i){i.type==="keydown"&&(i.key===" "||i.key==="Escape")&&i.preventDefault(),Wr(i)}var so=i=>Wr(i);function Wh(){let i=ei;if(!i)return;let e=(performance.now()-i.zacatek)/1e3;if(e>=ro){c_();return}let t=i.kroky.length-1;for(;t>0&&i.kroky[t].od>e;)t--;if(t!==i.krok){i.krok=t;try{i.kroky[t].proved()}catch(n){console.error(n)}ei===i&&jc("krok")}}function l_(i){ei&&Wr();let e=o_(i),t=ei={app:i,kroky:e,krok:-1,zacatek:performance.now(),casovac:0,puvodniRychlost:i.stav.rychlost,redukce:r_(),odeber:null};return Hh.forEach(n=>addEventListener(n,Gh,{capture:!0,passive:n!=="keydown"})),addEventListener("hashchange",so),addEventListener("popstate",so),t.odeber=()=>{Hh.forEach(n=>removeEventListener(n,Gh,{capture:!0})),removeEventListener("hashchange",so),removeEventListener("popstate",so)},jc("start"),Wh(),ei===t&&(t.casovac=setInterval(Wh,100)),!0}function Wr(i){let e=ei;return e?(ei=null,clearInterval(e.casovac),e.odeber(),e.app.nastav({hraje:!1}),jc("stop",i&&typeof Node<"u"&&i.target instanceof Node?i:null),!0):!1}function c_(){let i=ei;Wr(),i&&i.app.stav.rychlost!==i.puvodniRychlost&&i.app.nastav({rychlost:i.puvodniRychlost})}function Nn(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.textContent=t),n}function Yh(i,e){let{model:t,stav:n,pri:s}=e,r=Nn("div","pv-radek"),o=Nn("div","pv-volby");o.append(Nn("span","ap-popisek pv-zkuste","Zkuste"));let a=[];jh.forEach(P=>{if(!a_(P,t))return;let U=Nn("button","ap-tlacitko ap-male pv-kapsle",P.nazev);if(U.type="button",U.setAttribute("aria-pressed","false"),P.zapas){let S=ao(P,t);U.title=S.misto+" · začátek "+si(P.zapas.zacatek)}else{let S=Wc(P,t);U.title=S.nadpis+" "+si(P.stav.cas)+" · "+S.popis}U.addEventListener("click",()=>Xh(P,e)),o.append(U),a.push([P,U])});let l=Nn("div","pv-prubeh"),c=Nn("p","pv-text");c.setAttribute("aria-live","polite");let d=Nn("div","pv-linka"),h=Nn("i");d.setAttribute("aria-hidden","true"),d.append(h),l.append(c,d);let f=Nn("div","pv-misto");f.append(o,l);let v=Nn("button","ap-tlacitko ap-male pv-kapsle pv-ukazka");v.type="button",v.innerHTML=Oh.hraj.replace("<svg ",'<svg class="pv-ikona-hraj" ')+Oh.stuj.replace("<svg ",'<svg class="pv-ikona-stuj" ');let x=Nn("span","pv-stitky");x.append(Nn("span","pv-spustit","Ukázka"),Nn("span","pv-zastavit","Zastavit")),v.append(x),v.title="Čtyřicet vteřin, které se odehrají samy. Ukázku zastaví jakýkoli klik nebo klávesa.",r.append(f,v),i.replaceChildren(r);let _=matchMedia("(max-width: 640px)"),m=()=>[...a.map(P=>P[1]),v,l].forEach(P=>P.classList.toggle("ap-plovouci",!_.matches));_.addEventListener("change",m),m();let p=["ulice","usek","den","sport","zacatek","pohled"];function I(){a.forEach(([P,U])=>U.setAttribute("aria-pressed",P.plati(n)?"true":"false")),r.classList.toggle("pv-skryto",n.pohled!=="mapa")}s((P,U)=>{p.some(S=>U.has(S))&&I()}),I();let R=null,A=P=>{P!==R&&(R=null)};v.addEventListener("pointerdown",A),v.addEventListener("keydown",A),v.addEventListener("click",()=>{if(R){R=null;return}ei?Wr():l_(e)});function B(P){let U=Math.min(1,(performance.now()-P.zacatek)/1e3/ro);if(h.style.transition="none",P.redukce){h.style.transform=`scaleX(${(P.kroky[Math.max(0,P.krok)].od/ro).toFixed(4)})`;return}h.style.transform=`scaleX(${U.toFixed(4)})`,h.getBoundingClientRect(),h.style.transition=`transform ${(ro*(1-U)).toFixed(2)}s linear`,h.style.transform="scaleX(1)"}function N(P,U){let S=ei;if(r.classList.toggle("pv-bezi",!!S),!S){U&&v.contains(U.target)&&(R=U),h.style.transition="none",h.style.transform="scaleX(0)";return}let b=S.kroky[Math.max(0,S.krok)];b&&c.textContent!==b.text&&(c.textContent=b.text,P==="krok"&&!S.redukce&&c.animate&&c.animate([{opacity:0},{opacity:1}],{duration:240,easing:"ease-out"})),(P==="start"||S.redukce)&&B(S)}return Zh.add(N),N(ei?"start":"stop"),{radek:r,obnov:I}}var qh={detail:fh,rozpis:yh,model:Mh,mesto:Sh,pravidlo:Rh,prouzek:Ph,oprojektu:Nh,zapas:kh,predvolby:Yh},oo="ap-panel ap-vyjizdi-vlevo ok-pohled",ho={rozpis:{nazev:"Rozpis pro lampy",tridy:"ap-panel ap-plny ap-vyjizdi-vlevo ok-pohled"},model:{nazev:"Model",tridy:oo},mesto:{nazev:"Město",tridy:oo},pravidlo:{nazev:"Pravidlo",tridy:oo,odkazem:!0},oprojektu:{nazev:"O projektu",tridy:oo,odkazem:!0}},u_=location.hash.replace(/^#/,"")==="";xo();var po=window.MAPA,d_=window.DATA,Ai=document.getElementById("appka"),gr=_r(po,d_);gr.nastav({kapacita:lt.kapacita,rezerva:lt.rezerva,norma:lt.norma});Rn({cas:Bi(lt.cas),hraje:!1});lt.ulice&&!gr.najdiUlici(lt.ulice)&&Rn({ulice:null});lt.usek>=gr.useky.length&&Rn({usek:-1});var Jc={prelet(){},celeMesto(){},stahni:hu},Hi={model:gr,stav:lt,nastav:Rn,pri:yr,akce:Jc},xn=null,Ti=null,Fn=null,kn=null,co=!1;yr((i,e)=>{(e.has("kapacita")||e.has("rezerva")||e.has("norma"))&&(gr.nastav({kapacita:i.kapacita,rezerva:i.rezerva,norma:i.norma}),xn&&xn.obnov(),Ti&&Ti.obnov(),Fn&&Fn.obnov())});var vr=()=>ws(gr,lt);function Zr(i,e){if(!qh[i])return!1;try{return qh[i](e,Hi),!0}catch(t){return console.error("část "+i+" se nepřipojila",t),e.textContent="",!1}}var Qc=V("div",{class:"ma-mapa"}),Xr=V("div",{class:"ok-vrstva ma-rozhrani"});Ai.append(Qc,V("div",{class:"ma-zastin","aria-hidden":"true"}),Xr);xn=sh(Qc,Hi,{MAPA:po});Jc.prelet=xn.prelet;Jc.celeMesto=()=>xn.celeMesto();Ti=oh(Hi);var lo=V("div",{class:"ma-hledani",role:"search"}),eu=lh(lo,Hi),Wn=uh(Hi,{MAPA:po});Fn=rh(Hi,xn,{MAPA:po});xn.casPodle(Wn.tok);var zn=V("aside",{id:"ap-detail","aria-label":"Detail ulice"});Zr("detail",zn)||ph(zn,Hi);var li={},uo={};Object.entries(ho).forEach(([i,e])=>{let t=li[i]=V("section",{id:"ap-pohled-"+i,"aria-label":e.nazev});if(uo[i]=Zr(i,t),uo[i])return;let n=V("button",{class:"ap-ikona ap-kulata",type:"button","aria-label":"Zavřít",title:"Zavřít (Esc)",html:Ut.krizek,onclick:()=>Rn({pohled:"mapa"})});t.append(V("div",{class:"ap-panel-hlava"},V("h2",{class:"ap-nadpis",text:e.nazev}),n),V("div",{class:"ap-panel-telo"},V("p",{class:"ma-zastupka",text:"Tahle část se sem teprve připojí."})))});var Vi=V("section",{id:"ap-zapas","aria-label":"Večer zápasu"}),h_=Zr("zapas",Vi),Xc=V("nav",{id:"ap-predvolby","aria-label":"Zkuste"});Zr("predvolby",Xc);var Zc=V("div",{id:"ap-prouzek"});Zr("prouzek",Zc);var Yc=Object.entries(ho).filter(([i,e])=>e.odkazem&&uo[i]),np=V("nav",{class:"ma-odkazy-pata","aria-label":"Další"},...Yc.map(([i,e])=>V("button",{type:"button",text:e.nazev,onclick:()=>Rn({pohled:lt.pohled===i?"mapa":i})}))),$h=V("div",{class:"ma-vlevo-nahore"}),jr=V("div",{class:"ma-vpravo-nahore"}),qc=V("div",{class:"ma-vrstvy"}),Kh=V("div",{class:"ma-vlevo-dole"},qc),Jh=V("div",{class:"ma-pata"}),Qh=V("div",{class:"ma-vpravo-dole"}),$c=V("footer",{class:"ap-panel ca-lista","aria-label":"Čas noci"}),Cn=ah(()=>{tu(),fo()}),ip=V("ul",{class:"ap-seznam ma-odkazy","aria-label":"Pohledy"});Object.entries(ho).filter(([i,e])=>!e.odkazem||uo[i]).forEach(([i,e])=>{let t=V("button",{type:"button",onclick:()=>Rn({pohled:i})},V("span",{text:e.nazev}));t.insertAdjacentHTML("beforeend",Ut.sipka),ip.append(V("li",{},t))});var ep=V("section",{class:"ap-sekce ma-noc"},V("h3",{class:"ap-sekce-nadpis",text:"Noc"})),tp=V("section",{class:"ap-sekce"},V("h3",{class:"ap-sekce-nadpis",text:"Co znamená světlo"})),sp=V("div",{class:"ap-panel-telo"}),rp=V("div",{class:"ok-obsah ma-domov"},sp),Kc=matchMedia("(max-width: 640px)");function ap(){kn!==Kc.matches&&(kn=Kc.matches,Ai.classList.toggle("ma-telefon",kn),[zn,Vi,...Object.values(li)].forEach(i=>{i.hidden=!1}),kn?(zn.className="ok-obsah",Object.values(li).forEach(i=>{i.className="ok-obsah"}),Vi.className="ok-karta",jr.replaceChildren(Ti.rezimy),ep.append(Wn.volby),tp.append(Fn.legenda),sp.replaceChildren(Xc,Ti.rozdil,Wn.ted,ip,Vi,ep,tp),Cn.el.replaceChildren(Cn.uchop,Wn.rada,lo,zn,...Object.values(li),rp,Fn.zdroj),Xr.replaceChildren(jr,Zc,Fn.sloupek,Fn.panel,Cn.el)):(zn.className="ap-panel ap-vyjizdi-vpravo",Object.entries(ho).forEach(([i,e])=>{li[i].className=e.tridy}),Vi.className="ap-panel ap-vyjizdi-dole ok-karta",$h.replaceChildren(Ti.znacka,lo),jr.replaceChildren(Ti.rezimy,Ti.rozdil),$c.replaceChildren(Wn.rada,Wn.volby),qc.replaceChildren(Fn.panel,Fn.tlacitko),Kh.replaceChildren(qc,Wn.ted),Jh.replaceChildren(Fn.legenda,np,Fn.zdroj),Qh.replaceChildren(...xn.jeWebGL?[Fn.sloupek]:[],Jh),Xr.replaceChildren($h,Ti.pohledy,Xc,Zc,jr,Vi,...Object.values(li),zn,Kh,Qh,$c)),lo.firstChild.classList.toggle("ap-plovouci",!kn),Fn.otevri(!1),op())}function op(i){if(kn===null)return;let e=!!vr(),t=h_&&lt.den==="zapas";if(Ai.classList.toggle("ma-s-detailem",e),Ai.dataset.pohled=lt.pohled,Ai.dataset.rezim=lt.rezim,Ai.dataset.den=lt.den,kn?(zn.hidden=!e,rp.hidden=e||lt.pohled!=="mapa",Vi.hidden=!t,Object.entries(li).forEach(([n,s])=>{s.hidden=e||lt.pohled!==n}),i&&(i.has("ulice")||i.has("usek")||i.has("pohled"))&&Cn.nastav(e?"stredni":lt.pohled!=="mapa"?"velka":"mala")):(zn.classList.toggle("je-otevreny",e),Vi.classList.toggle("je-otevreny",t),Object.entries(li).forEach(([n,s])=>s.classList.toggle("je-otevreny",lt.pohled===n))),np.querySelectorAll("button").forEach((n,s)=>n.setAttribute("aria-pressed",Yc[s]&&Yc[s][0]===lt.pohled?"true":"false")),i&&(i.has("ulice")||i.has("usek"))){let n=e&&zn.querySelector(".ap-nadpis");if(n&&!zn.contains(document.activeElement))n.hasAttribute("tabindex")||n.setAttribute("tabindex","-1"),n.focus({preventScroll:!0});else if(!e&&(zn.contains(document.activeElement)||document.activeElement===document.body)){let s=Qc.querySelector("canvas");s&&s.focus({preventScroll:!0})}}tu()}function tu(){if(kn===null)return;let i=Ai.clientWidth,e=a=>a.getBoundingClientRect().width;if(kn){let a=jr.getBoundingClientRect().bottom+8;xn.vlozky({vlevo:0,vpravo:0,nahore:a,dole:Math.min(Cn.vyska(Cn.zarazka()),Cn.vyska("stredni"))});return}let t=e(Xr)/(Xr.offsetWidth||1)||1,n=zn.classList.contains("je-otevreny"),s=lt.pohled!=="mapa"&&li[lt.pohled]?e(li[lt.pohled])+32*t:0,r=n?e(zn)+32*t:0,o=Ai.clientHeight-$c.getBoundingClientRect().top+12*t;xn.vlozky({vlevo:Math.min(s,Math.max(0,i-r-240)),vpravo:r,nahore:72*t,dole:o})}yr((i,e)=>{(e.has("ulice")||e.has("usek")||e.has("pohled")||e.has("rezim")||e.has("den"))&&op(e)});Kc.addEventListener("change",ap);new ResizeObserver(tu).observe(Ai);ap();eu.pole.addEventListener("focus",()=>{kn&&Cn.nastav("velka")});eu.pole.addEventListener("blur",()=>{kn&&!vr()&&lt.pohled==="mapa"&&Cn.nastav("mala")});kn&&(vr()||lt.pohled!=="mapa")&&Cn.nastav(vr()?"stredni":"velka");xn.kVyberu(!0);var p_=i=>i instanceof HTMLElement&&(i.isContentEditable||i.tagName==="TEXTAREA"||i.tagName==="SELECT"||i.tagName==="INPUT"&&!/^(checkbox|radio|range|button)$/.test(i.type)),f_=i=>i instanceof HTMLElement&&!!i.closest('button, a[href], input, summary, [role="button"], [role="option"]');function lp(){if(lt.senzor)Rn({senzor:null});else if(vr())Rn({ulice:null,usek:-1});else if(lt.pohled!=="mapa")Rn({pohled:"mapa"});else if(kn&&Cn.zarazka()!=="mala")Cn.nastav("mala");else return!1;return!0}function m_(){return!!(lt.senzor||vr()||lt.pohled!=="mapa"||kn&&Cn.zarazka()!=="mala")}addEventListener("keydown",i=>{if(i.defaultPrevented||i.ctrlKey||i.metaKey||i.altKey)return;let e=i.target;if(i.key==="Escape"){lp()&&i.preventDefault();return}if(!p_(e))if(i.key===" "){if(f_(e)&&e.matches(":focus-visible"))return;i.preventDefault(),Wn.prepni()}else i.key==="ArrowLeft"||i.key==="ArrowRight"?(i.preventDefault(),Wn.posun((i.key==="ArrowRight"?1:-1)*(i.shiftKey?1:.25))):/^[1-4]$/.test(i.key)?Rn({rezim:yo[+i.key-1]}):i.key==="/"&&(i.preventDefault(),eu.zamer())});function fo(){if(!(!m_()||co))try{history.replaceState({ma:"zaklad"},""),history.pushState({ma:"karta"},""),co=!0}catch{}}addEventListener("popstate",i=>{if(!(!co||!(i.state&&i.state.ma==="zaklad"))){co=!1,lp();try{history.replaceState(null,"",Gi()||location.pathname+location.search)}catch{}fo()}});yr(fo);fo();u_&&xn.jeWebGL&&(xn.uvod(),Wn.uvod());var v_=i=>{if(i.type==="keydown"&&/^(Tab|Shift|Control|Alt|Meta|CapsLock)$/.test(i.key))return;let e=i.target instanceof Element?i.target:null;Wn.ukonciUvod(i.type==="keydown"&&i.key===" "||i.type!=="keydown"&&!!e&&!!e.closest(".ca-hraj")),e&&e.closest(".ma-platno")||xn.sahl()};["pointerdown","touchstart","wheel","keydown"].forEach(i=>addEventListener(i,v_,{capture:!0,passive:!0}));document.documentElement.dataset.pripraveno="1";window.__appka={app:Hi,mapa:xn,cas:Wn,list:Cn};})();
