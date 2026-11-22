(()=>{var Lp=Object.defineProperty;var Dp=(i,e)=>{for(var t in e)Lp(i,t,{get:e[t],enumerable:!0})};(function(){if(!(typeof document>"u")){var i=document.documentElement,e=/[?&]pismo=inter\b/.test(location.search),t='"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif';if(e){i.style.setProperty("--pismo",t),i.style.setProperty("--pismo-velke",t),i.dataset.pismo="inter";return}var n=!1;try{var s=document.createElement("canvas").getContext("2d"),a="Světlo na míru 13 362 gqfi";s.font="72px monospace";var o=s.measureText(a).width;s.font='72px -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", monospace',n=Math.abs(s.measureText(a).width-o)>1}catch{}var r=/Mac|iPhone|iPad|iPod/.test(navigator.platform||"")||/Macintosh|iPhone|iPad/.test(navigator.userAgent||"");i.dataset.pismo=n?r?"sf":"sf-mistni":"inter"}})();var Lo=["naplno","plan","provoz","rozdil"],Up=["pracovni","vikend","zapas"],Fp=["mapa","rozpis","model","mesto","pravidlo","oprojektu"],Np=["hokej","fotbal"],Ds=["senzory","planovane","jistota","budovy","mista"],_n=Object.freeze({cas:21.5,hraje:!1,rychlost:1,den:"pracovni",sport:"hokej",zacatek:18,rezim:"provoz",pohled:"mapa",ulice:null,usek:-1,senzor:null,vrstvy:Object.freeze({senzory:!1,planovane:!1,jistota:!1,budovy:!0,mista:!1}),kapacita:900,rezerva:20,norma:!1}),ft={..._n,vrstvy:{..._n.vrstvy}},Po=new Set,or=(i,e,t)=>Math.max(e,Math.min(t,i)),fi=(i=ft.cas)=>(i%24+24)%24,Us=()=>ft.kapacita!==_n.kapacita||ft.rezerva!==_n.rezerva||ft.norma!==_n.norma;function Op(i,e){switch(i){case"cas":return isFinite(e)?or(+e,15,33):ft.cas;case"rychlost":return[1,2,4].includes(+e)?+e:1;case"den":return Up.includes(e)?e:ft.den;case"sport":return Np.includes(e)?e:ft.sport;case"zacatek":return isFinite(e)?or(Math.round(+e*2)/2,12,22):ft.zacatek;case"rezim":return Lo.includes(e)?e:ft.rezim;case"pohled":return Fp.includes(e)?e:ft.pohled;case"ulice":case"senzor":return e?String(e):null;case"usek":return Number.isInteger(+e)?+e:-1;case"kapacita":return isFinite(e)?or(Math.round(+e/50)*50,600,1800):ft.kapacita;case"rezerva":return isFinite(e)?or(Math.round(+e),0,40):ft.rezerva;case"hraje":case"norma":return!!e;case"vrstvy":{let t={...ft.vrstvy};return Ds.forEach(n=>{e&&n in e&&(t[n]=!!e[n])}),t}default:return}}function Mn(i){let e=new Set;for(let t of Object.keys(i||{})){let n=Op(t,i[t]);if(n===void 0)continue;(t==="vrstvy"?Ds.every(a=>n[a]===ft.vrstvy[a]):n===ft[t])||(ft[t]=n,e.add(t))}return e.size&&(Po.forEach(t=>{try{t(ft,e)}catch(n){console.error(n)}}),Vp()),e}function ns(i){return Po.add(i),()=>Po.delete(i)}var Bp=["ulice","usek","senzor","cas","rezim","den","sport","zacatek","pohled","kapacita","rezerva","norma"],xu=0,Io=!1;function is(){let i=[];Bp.forEach(t=>{let n=ft[t];n===_n[t]||n===null||t==="usek"&&(n<0||ft.ulice)||(t==="sport"||t==="zacatek")&&ft.den!=="zapas"||i.push(t+"="+encodeURIComponent(t==="cas"?Math.round(n*100)/100:t==="norma"?1:n))});let e=Ds.filter(t=>ft.vrstvy[t]!==_n.vrstvy[t]).map(t=>(ft.vrstvy[t]?"":"-")+t);return e.length&&i.push("vrstvy="+e.join(",")),i.length?"#"+i.join("&"):""}function Vp(){typeof history>"u"||(clearTimeout(xu),xu=setTimeout(()=>{let i=is();i!==location.hash&&(Io=!0,history.replaceState(null,"",i||location.pathname+location.search),Io=!1)},ft.hraje?600:180))}function Do(){if(typeof location>"u")return;let i={};new URLSearchParams(location.hash.replace(/^#/,"")).forEach((e,t)=>{if(t==="vrstvy"){let n={};e.split(",").forEach(s=>{s&&(n[s.replace(/^-/,"")]=!s.startsWith("-"))}),i.vrstvy=n}else t==="norma"?i.norma=e==="1"||e==="true":["cas","usek","zacatek","kapacita","rezerva"].includes(t)?i[t]=parseFloat(e):i[t]=e}),Mn(i)}typeof addEventListener<"u"&&addEventListener("hashchange",()=>{Io||Do()});var Hp=i=>i<=2?0:i===3?1:2,_u=i=>(i||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");function Gp(i,e,t){let n=1/0;for(let s=0;s<i.length;s+=2)n=Math.min(n,Math.hypot(i[s]-e,i[s+1]-t));return n}function Mu(i,e,t){let n=e&&e.ulice||[],s=[];i.senzory.forEach(l=>{if(l.profil_id==null)return;let c=n.find(p=>p.profil_id===l.profil_id);if(!c)return;let d=c.aut_za_hodinu.reduce((p,f)=>p+f,0);d>0&&s.push({x:l.x,y:l.y,klic:_u(c.ulice),tvar:c.aut_za_hodinu.map(p=>p/d),ulice:c})});let a=i.useky.map((l,c)=>{let[d,p,f,v,y,_,m]=l,h=Hp(d),k=i.jmena[v]||"",z=0;for(let C=2;C<m.length;C+=2)z+=Math.hypot(m[C]-m[C-2],m[C+1]-m[C-1]);let w=m[0],H=m[1],D=0;for(let C=2;C<m.length;C+=2){let B=Math.hypot(m[C]-m[C-2],m[C+1]-m[C-1]);if(D+B>=z/2&&B>0){let N=(z/2-D)/B;w=m[C-2]+N*(m[C]-m[C-2]),H=m[C-1]+N*(m[C+1]-m[C-1]);break}D+=B}let P=i.prubeh_dne[h],I=null;if(_===1&&k){let C=_u(k),B=700;s.forEach(N=>{if(N.klic!==C)return;let J=Gp(m,N.x,N.y);J<B&&(B=J,I=N)}),I&&(P=I.tvar)}let b=p||2,M=P.map(C=>y*C);return{i:c,t:d,druh:h,pruhy:b,jedn:f,jm:v,jmeno:k,aut:y,zdroj:_,body:m,delka:z,cx:w,cy:H,tvar:P,profil:I,hod:M,plan:t.rozpisPlan(M,b),prov:t.rozpisProvoz(M,b),intenzita:t.trida(M,b)}}),o=a.length,r=new Uint8Array(24*o*4);return a.forEach((l,c)=>{for(let d=0;d<24;d++){let p=(c*24+d)*4;r[p]=Math.round(l.plan[d]*2.55),r[p+1]=Math.round(l.prov[d]*2.55),r[p+2]=0,r[p+3]=255}}),{useky:a,rozpis:r,profily:s,N:o}}function bu(i,e=60){let t=new Map,n=(s,a,o)=>{let r=s+","+a,l=t.get(r);l||t.set(r,l=[]),l.push(o)};return i.forEach(s=>{let a=s.body;for(let o=2;o<a.length;o+=2){let r=a[o-2],l=a[o-1],c=a[o],d=a[o+1],p=Math.floor(Math.min(r,c)/e),f=Math.floor(Math.max(r,c)/e),v=Math.floor(Math.min(l,d)/e),y=Math.floor(Math.max(l,d)/e);for(let _=p;_<=f;_++)for(let m=v;m<=y;m++)n(_,m,[s.i,r,l,c,d])}}),function(a,o,r,l){let c=Math.floor((a-r)/e),d=Math.floor((a+r)/e),p=Math.floor((o-r)/e),f=Math.floor((o+r)/e),v=-1,y=r;for(let _=c;_<=d;_++)for(let m=p;m<=f;m++){let h=t.get(_+","+m);if(h)for(let[k,z,w,H,D]of h){if(l&&!l(k))continue;let P=H-z,I=D-w,b=P*P+I*I,M=b>0?Math.max(0,Math.min(1,((a-z)*P+(o-w)*I)/b)):0,C=Math.hypot(a-z-M*P,o-w-M*I);C<y&&(y=C,v=k)}}return v}}var Si=Object.freeze({kapacita:900,rezerva:20,norma:!1}),Su=[100,75,50],mi=16.25,ss=7.25,lr=i=>(i=(i%24+24)%24,i>=mi||i<ss),jp=i=>i>=5&&i<22?100:i===22||i===23||i===4?75:50,Wp=i=>i>=5&&i<23?100:75,wu=(i,e)=>i>0&&(e?i>=2:i>=4),Eu=(i,e,t)=>Math.max(e,Math.min(t,i));function Uo(i={}){let e={...Si};return isFinite(i.kapacita)&&i.kapacita!==null&&i.kapacita!==""&&(e.kapacita=Eu(Math.round(+i.kapacita/50)*50,600,1800)),isFinite(i.rezerva)&&i.rezerva!==null&&i.rezerva!==""&&(e.rezerva=Eu(Math.round(+i.rezerva),0,40)),i.norma!==void 0&&(e.norma=!!i.norma),e}function Fo(i){let{kapacita:e,rezerva:t,norma:n}=Uo(i),s=e,a=1+t/100,o=.45,r=.15,l=f=>n&&f?[.65,.35]:[o,r],c=f=>s*Math.max(2,f||2),d=(f,v,y)=>{let _=f/c(v),m=n&&y;return _>(m?.65:o)?2:_>(m?.35:r)?1:0},p=(f,v,y)=>d(Math.max.apply(null,f),v,y);return{kapacita:e,rezerva:t,norma:n,KAP:s,REZERVA:a,VYSOKA:o,NIZKA:r,ZAPAD:mi,VYCHOD:ss,UROVNE:Su,vychozi:e===Si.kapacita&&t===Si.rezerva&&n===Si.norma,stupen:d,trida:p,kapacitaUlice:c,sviti:lr,nazevTridy:f=>["nízká","střední","vysoká"][f],hranice:(f,v)=>{let[y,_]=l(v);return{vysoka:y*c(f),nizka:_*c(f)}},rozpisPlan:(f,v,y,_)=>(y=y??p(f,v,_),f.map((m,h)=>y===2?jp(h):y===1?Wp(h):100)),rozpisProvoz:(f,v,y,_)=>(y=y??p(f,v,_),f.map(m=>Su[Math.max(0,Math.min(2,y-d(m*a,v,_)))]))}}var bn={};Dp(bn,{DRUH:()=>Fs,INTENZITA:()=>Ei,JISTOTA:()=>cr,MINUS:()=>as,NBSP:()=>Et,ZDROJ:()=>wi,ZDROJ_KRATCE:()=>No,auta:()=>Ut,cas:()=>zt,cislo:()=>Ke,datum:()=>Ns,delka:()=>ai,esc:()=>Bo,hodin:()=>Oo,klic:()=>ln,km:()=>Bt,mnozne:()=>os,nazevMista:()=>ri,procenta:()=>qt,rozsah:()=>ii,rozsahCasu:()=>rs,uspora:()=>hn,vCas:()=>si,zaokrouhli:()=>Kn});var Kn=i=>i>=1e3?Math.round(i/100)*100:i>=100?Math.round(i/10)*10:Math.round(i);var Q_=Array.from({length:24},(i,e)=>(e+12)%24);var Et=" ",as="−",Fs=["místní","sběrná","hlavní"],Ei=["nízká","střední","vysoká"],wi=["odhad modelu","měřeno městským senzorem","měření a odhad","sčítání ŘSD 2025"],No=["odhad","měřeno","směs","ŘSD"],cr={spolehlivy:"stejný v celém pásmu",nejisty:"závisí na přesném čísle"};function Ke(i,e=0){if(i==null||!isFinite(i))return"–";let t=Math.abs(i).toFixed(e),n=i<0&&+t!=0,[s,a]=t.split(".");return(n?as:"")+s.replace(/\B(?=(\d{3})+(?!\d))/g,Et)+(a?","+a:"")}var Ut=i=>Ke(Kn(i)),ii=(i,e)=>Ut(i)+"–"+Ut(e),qt=(i,e=0)=>Ke(i,e)+Et+"%";function hn(i,e=0){let t=Number(Math.abs(i).toFixed(e));return(t===0?"":i>0?as:"+")+Ke(t,e)+Et+"%"}function zt(i){let e=Math.round((i%24+24)%24*60)%1440;return Math.floor(e/60)+":"+String(e%60).padStart(2,"0")}function si(i){let e=Math.round((i%24+24)%24*60)%1440,t=Math.floor(e/60);return e===0?"o půlnoci":([2,3,4,12,13,14,20,21,22,23].includes(t)?"ve":"v")+Et+zt(i)}var rs=(i,e)=>zt(i)+"–"+zt(e);function ai(i){return i<1e3?Ke(Math.max(10,Math.round(i/10)*10))+Et+"m":Bt(i/1e3)}var Bt=i=>(Math.abs(i)<10?Ke(i,1):Ke(i))+Et+"km",Oo=i=>Ke(Math.round(i))+Et+"h",ln=i=>(i||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");function os(i,e,t,n){let s=Math.abs(i);return s===1?e:s>=2&&s<=4?t:n}function ri(i){let e=String(i||"").split(",")[0].replace(/_/g," ").trim();return e=e.replace(/^[CK]\d+\s+(ELTODO\s+)?/,"").replace(/^\d+\s+/,"").replace(/^\d+\./,""),e=e.replace(/\.(IN|OUT)$/,"").replace(/\s*\([^)]*$/,""),e=e.replace(/([^\s.]+)\.(?=\S)/g,(t,n)=>/^\d+$/.test(n)||n.length<=3?n+". ":n+" "),e=e.replace(/(\p{L})\d+(?=\s|$)/gu,"$1").replace(/\s+x\s+/g," × ").replace(/\s+-\s+/g," – "),e.replace(/\s+\)/g,")").replace(/\s+/g," ").trim()}var Ns=i=>i.getDate()+"."+Et+(i.getMonth()+1)+"."+Et+i.getFullYear(),Bo=i=>String(i).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);var ls="text/csv;charset=utf-8",Au="application/json;charset=utf-8",Tu=["ulice","den","druh","pruhy","aut_za_den","aut_pasmo_od","aut_pasmo_do","zdroj","intenzita","jistota"],Xp=Array.from({length:24},(i,e)=>"h"+String(e).padStart(2,"0")),Zp={ulice:"jméno ulice",den:"pracovní / víkend (víkend a svátek)",druh:"místní / sběrná / hlavní",pruhy:"pruhy nejrušnějšího úseku (v mapě neuvedeno = počítáme 2)",aut_za_den:"aut za pracovní den na nejrušnějším úseku, zaokrouhleno",aut_pasmo_od:"u odhadu: dolní okraj pásma 25–75 %",aut_pasmo_do:"u odhadu: horní okraj pásma 25–75 %",zdroj:"odkud je počet aut",intenzita:"třída ulice podle špičky pracovního dne",jistota:"u odhadu: rozpis stejný v celém pásmu odhadu / závisí na přesném čísle",vykon:"výkon lamp v % po hodinách 0–23 (h00 = 0:00–1:00)"},Yp=i=>{let e=i==null?"":String(i);return/[;"\r\n]/.test(e)?'"'+e.replace(/"/g,'""')+'"':e};function Vo(i){return"\uFEFF"+[Tu.concat(Xp).join(";")].concat(i.map(t=>Tu.map(n=>Yp(t[n])).concat(t.vykon).join(";"))).join(`\r
`)+`\r
`}function ku(i,e){return JSON.stringify({popis:"Světlo na míru, Hackathon Olomouckého kraje 2026. Rozpis výkonu lamp podle provozu pro každou ulici Olomouce, pracovní den a víkend. Je to návrh pro město, ne řízení lamp. Ulice = všechny úseky stejného jména, rozpis podle nejrušnějšího úseku.",pravidlo:e,vytvoreno:new Date().toISOString().slice(0,10),sloupce:Zp,radky:i})}function zu(i,e,t=ls){if(typeof document>"u"||typeof Blob>"u")return!1;let n=URL.createObjectURL(new Blob([e],{type:t})),s=document.createElement("a");return s.href=n,s.download=i,s.style.display="none",document.body.appendChild(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(n),1e3),!0}var{NBSP:ht}=bn,Ho=520,ur={hokej:"Zimní stadion",fotbal:"Andrův stadion"},qp=150,$p=60,Cu=30,Os=3e3,dr=Math.floor(mi),Go=24+ss,Kp=[["pracovni","pracovní"],["vikend","víkend"]],Jp="22."+ht+"11."+ht+"2026",Qp="2026-11-22",Ia="Dálnici spravuje ŘSD, ne město. Rozpis pro ni nedáváme.",hr=Object.freeze(new Array(24).fill(0)),Ti=i=>i==="vikend",Bs=i=>i.reduce((e,t)=>e+t,0),Ru=i=>(i%24+24)%24,Pu=i=>(i-12+24)%24,Fu=/^d\d+(\s+d\d+)*$/i,Nu=/^\d+[a-z]?(\s+\d+[a-z]?)*$/i,Iu=/(^|\s)(tř|nám)\./i,ef=i=>ln(String(i).replace(/(^|\s)tř\.\s*/gi,"$1třída ").replace(/(^|\s)nám\.\s*/gi,"$1náměstí ")),tf=i=>Fu.test(i)?i.toUpperCase():Nu.test(i)?"silnice "+i:i.replace(/(^|\s)tř\.\s*/g,"$1třída ").replace(/(^|\s)nám\.(\s|$)/g,"$1náměstí$2").trim(),nf=i=>({2:"dva",3:"tři",4:"čtyři"})[i]||String(i),Lu=i=>i.length<=1?i.join(""):i.slice(0,-1).join(", ")+" a "+i[i.length-1],Du=i=>Ke(i,Math.abs(i*10-Math.round(i*10))<1e-9?1:2),Uu=(i,e)=>i===e||String(i).split(",")[0]===String(e).split(",")[0];function sn(i){return i&&i.den==="zapas"?{sport:i.sport==="fotbal"?"fotbal":"hokej",zacatek:isFinite(i.zacatek)?+i.zacatek:18}:null}function cs(i,e,t){if(i.length<4)return Math.hypot(i[0]-e,i[1]-t);let n=1/0;for(let s=2;s<i.length;s+=2){let a=i[s-2],o=i[s-1],r=i[s]-a,l=i[s+1]-o,c=r*r+l*l,d=c>0?Math.max(0,Math.min(1,((e-a)*r+(t-o)*l)/c)):0;n=Math.min(n,Math.hypot(e-a-d*r,t-o-d*l))}return n}function sf(i){let e=i.filter(n=>n.jedn),t=n=>Math.atan2(n[n.length-1]-n[1],n[n.length-2]-n[0]);for(let n of e)for(let s of e){if(n===s)continue;let a=Math.atan2(Math.sin(t(n.body)-t(s.body)),Math.cos(t(n.body)-t(s.body)));if(Math.abs(Math.abs(a)-Math.PI)<.5&&cs(s.body,n.cx,n.cy)<60)return!0}return!1}function af(i,e){let t=new Array(24).fill(0);for(let n=Math.floor(i);n<24;n++)t[n]+=n+1-Math.max(n,i);for(let n=0;n<e;n++)t[n]+=Math.min(n+1,e)-n;return t}function La(i,e){let t={...Si},n=Fo(t),s=1,o=Mu(i,e,n).useky,r=o.length,l=new Map,c=new Map,d=(u,x,E=l)=>(E.has(u)||E.set(u,x()),E.get(u)),p=e.fakta&&e.fakta.plan||null,f=(e.ulice||[]).filter(u=>u.aut_za_hodinu&&u.aut_za_hodinu_vikend),v=new Array(24).fill(0),y=new Array(24).fill(0);f.forEach(u=>{for(let x=0;x<24;x++)v[x]+=u.aut_za_hodinu[x],y[x]+=u.aut_za_hodinu_vikend[x]});let _=v.map((u,x)=>u>0?y[x]/u:1),m="víkend dopočítán podle "+f.length+" měřených ulic",h=e.rok,k=[new Array(24).fill(0),new Array(24).fill(0)],z=0;if(h&&h.zap)for(let u=0;u<h.zap.length;u++){let x=h.typ[u]?1:0,E=(u+1<h.zap.length?h.typ[u+1]:h.typ[u])?1:0;for(let S=Math.floor(h.zap[u]);S<24;S++)k[x][S]+=S+1-Math.max(S,h.zap[u]);for(let S=0;S<h.vyp[u];S++)k[E][S]+=Math.min(S+1,h.vyp[u])-S;z+=24-h.zap[u]+h.vyp[u]}let w=af(mi,ss),H=Bs(w),D=(u,x,E)=>{let S=0,T=0;for(let U=0;U<24;U++)S+=(k[0][U]+k[1][U])*u[U],T+=k[0][U]*x[U]+k[1][U]*E[U];return{plan:100-S/z,provoz:100-T/z}},P=u=>{let x=0;for(let E=0;E<24;E++)x+=w[E]*u[E];return 100-x/H},I=i.mista||{},b={};Object.keys(ur).forEach(u=>{let x=I[ur[u]];x&&(b[u]={x:x[0],y:x[1]})});let M=u=>i.pasmo&&(i.pasmo[u]||i.pasmo[String(u)])||null;o.forEach(u=>{if(u.pruhyMapa=i.useky[u.i][1]||0,u.vice=wu(u.pruhyMapa,u.jedn),u.dalnice=u.t>=6||Fu.test(u.jmeno),u.profil&&u.profil.ulice&&u.profil.ulice.aut_za_hodinu_vikend){let x=u.profil.ulice,E=Bs(x.aut_za_hodinu);u.vikend=x.aut_za_hodinu_vikend.map(S=>u.aut*S/E),u.vikendDopocitan=!1}else u.vikend=u.hod.map((x,E)=>x*_[E]),u.vikendDopocitan=!0;u.stadion={},Object.keys(ur).forEach(x=>{u.stadion[x]=b[x]?cs(u.body,b[x].x,b[x].y):1/0}),u.ulice=-1});let C=u=>Math.max(2,u.pruhy||2),B=(u,x)=>x.aut-u.aut||C(u)-C(x)||x.t-u.t||u.jedn-x.jedn||x.pruhyMapa-u.pruhyMapa||x.delka-u.delka||u.i-x.i,N=u=>u>0?u+ht+os(u,"pruh","pruhy","pruhů"):"počítáme 2"+ht+"pruhy";function J(u,x,E,S){let T=x.map(ut=>o[ut]),U=T.filter(ut=>!ut.dalnice),oe=!U.length,ee=oe?T:U,ce=ee.slice().sort(B)[0],Oe=Bs(ee.map(ut=>ut.delka)),qe=!oe&&(ce.zdroj===0||ce.zdroj===2),Ge=qe?M(ce.druh):null,at=Ge?{od:ce.aut*Ge[1],do:ce.aut*Ge[2],odSiroke:ce.aut*Ge[0],doSiroke:ce.aut*Ge[3]}:null;S===void 0&&(S=!oe&&ee.every(ut=>ut.jedn)&&Math.max(...ee.map(ut=>ut.druh))<2&&!sf(ee));let gt=ee.some(ut=>ut.aut!==ce.aut);return{i:-1,klic:null,klice:[],jmeno:u,bezJmena:!!E,dalnice:oe,silnice:!E&&Nu.test(String(u).replace(/^silnice /,"")),druh:ce.druh,nazevDruhu:Fs[ce.druh],pruhy:ce.pruhy,pruhyZnamy:ce.pruhyMapa>0,delka:Oe,jednosmerna:S,useky:x,hlavni:ce.i,aut:ce.aut,zdroj:ce.zdroj,odhad:qe,ruznyProvoz:gt,pasmo:at,pasmoKoef:Ge,texty:{aut:at?"asi"+ht+Ut(ce.aut)+", nejspíš "+ii(at.od,at.do):Ut(ce.aut),autKratce:at?ii(at.od,at.do):Ut(ce.aut),cislo:at?ii(at.od,at.do):Ut(ce.aut),siroke:at?ii(at.odSiroke,at.doSiroke):null,zdroj:wi[ce.zdroj],zdrojKratce:No[ce.zdroj],podleUseku:gt?"podle nejrušnějšího úseku":null,smer:ce.jedn&&ce.zdroj===3?"v jednom směru":null,popis:oe?"dálnice · spravuje ŘSD · "+ai(Oe):[Fs[ce.druh],N(ce.pruhyMapa),ai(Oe)].concat(S?["jednosměrná"]:[]).join(" · ")},trida:0,nazevIntenzity:"",jistota:null,_v:-1,_c:{},_senzory:null}}let ue=new Map;o.forEach(u=>{if(!u.jmeno)return;let x=ef(u.jmeno),E=ue.get(x);E||ue.set(x,E={idx:[],jmena:new Map}),E.idx.push(u.i),E.jmena.set(u.jmeno,(E.jmena.get(u.jmeno)||0)+u.delka)});let G=[...ue.entries()].map(([u,x])=>{let E=[...x.jmena.entries()].sort((T,U)=>Iu.test(T[0])-Iu.test(U[0])||U[1]-T[1])[0][0],S=J(tf(E),x.idx,!1);return S.klic=u,S.klice=[...new Set([u,...[...x.jmena.keys()].map(ln)])],S.nazvy=[...x.jmena.keys()],S});G.sort((u,x)=>u.jmeno.localeCompare(x.jmeno,"cs")||u.useky[0]-x.useky[0]);let q=new Map,O=new Int32Array(r).fill(-1);G.forEach((u,x)=>{u.i=x,u.klic||(u.klic="ulice"+x),u.useky.forEach(E=>{O[E]=x,o[E].ulice=x})}),G.forEach(u=>u.klice.forEach(x=>{x&&!q.has(x)&&q.set(x,u)})),G.forEach(u=>q.set(u.klic,u));let Ue=new Map;function ae(u){let x=o[u];if(!x)return null;if(!Ue.has(u)){let E=x.ulice>=0?G[x.ulice]:null;Ue.set(u,J(E?E.jmeno:"ulice bez jména",[u],!x.jmeno,E?E.jednosmerna:!1))}return Ae(Ue.get(u))}function Ce(u){return u==null?null:typeof u=="number"?G[u]||null:typeof u=="string"?q.get(u)||null:u&&u.useky&&u.hlavni!==void 0?u:null}let Be=u=>{let x=Ce(u);if(!x)throw new Error("model: neznámá ulice "+u);return Ae(x)},it=u=>typeof u=="number"?o[u]:u,he=()=>G.filter(u=>!u.dalnice);function Ae(u){if(u._v===s)return u;u._v=s,u._c={};let x=o[u.hlavni];if(u.trida=x.trida,u.nazevIntenzity=u.dalnice?"":Ei[u.trida],u.pasmoKoef){let E=u.pasmoKoef,S=Math.max(...x.hod),T=n.stupen(S*E[1],x.pruhy,x.vice),U=n.stupen(S*E[2],x.pruhy,x.vice);u.jistota=T===u.trida&&U===u.trida?"spolehlivy":"nejisty"}else u.jistota=null;return u}function Ee(){for(let u of o){let x=n.trida(u.hod,u.pruhy,u.vice);u.trida=u.intenzita=x,u.plan=n.rozpisPlan(u.hod,u.pruhy,x,u.vice),u.prov=n.rozpisProvoz(u.hod,u.pruhy,x,u.vice),u.provVikend=n.rozpisProvoz(u.vikend,u.pruhy,x,u.vice)}l.clear(),G.forEach(Ae)}Ee();function De(u){let x=Uo({...t,...u||{}});return x.kapacita===t.kapacita&&x.rezerva===t.rezerva&&x.norma===t.norma?!1:(t=x,n=Fo(x),s++,Ee(),!0)}function je(u){if(!u||!b[u.sport]||!isFinite(u.zacatek))return null;let x=+u.zacatek-2,E=+u.zacatek+3,S=new Array(24).fill(!1);for(let ee=0;ee<24;ee++)(ee<E&&ee+1>x||ee+24<E&&ee+25>x)&&(S[ee]=!0);let T=!1;for(let ee=dr;ee<Go;ee++)S[ee%24]&&(T=!0);let U=Math.floor(x),oe=Math.ceil(E);return{sport:u.sport,zacatek:+u.zacatek,od:x,do:E,hodiny:S,sviti:T,text:rs(Math.max(U,mi),oe%24)}}let Je=(u,x)=>!u.dalnice&&u.stadion[x]<=Ho,He=(u,x)=>u.map((E,S)=>x.hodiny[S]?100:E),st=(u,x)=>{let E=it(u);return Ti(x)?E.vikend:E.hod};function We(u,x,E){let S=it(u),T=Ti(x),U=je(E);if(S.dalnice)return{plan:hr,provoz:hr,trida:S.trida,hod:T?S.vikend:S.hod,zapas:!1,dalnice:!0};let oe=T?S.provVikend:S.prov,ee=!1;return U&&U.sviti&&Je(S,U.sport)&&(oe=He(oe,U),ee=!0),{plan:S.plan,provoz:oe,trida:S.trida,hod:T?S.vikend:S.hod,zapas:ee,dalnice:!1}}function $e(u,x,E){let S=Be(u),T=o[S.hlavni],U=Ti(x),oe=je(E),ee={trida:T.trida,hod:U?T.vikend:T.hod,hodPracovni:T.hod,usek:T.i};if(S.dalnice)return{...ee,plan:hr,provoz:hr,vikendDopocitan:!1,vikendText:null,zapas:!1,zapasText:null,dalnice:!0};let ce=U?T.provVikend:T.prov,Oe=!1;return oe&&oe.sviti&&S.useky.some(qe=>Je(o[qe],oe.sport))&&(ce=He(ce,oe),Oe=!0),{...ee,plan:T.plan,provoz:ce,vikendDopocitan:U&&T.vikendDopocitan,vikendText:U&&T.vikendDopocitan?m:null,zapas:Oe,zapasText:Oe?"večer zápasu svítí naplno "+oe.text:null,dalnice:!1}}function W(u,x){let E=Be(u),S=E.pasmoKoef;if(!S)return null;let T=st(E.hlavni,x);return{od:T.map(U=>U*S[1]),do:T.map(U=>U*S[2]),odSiroke:T.map(U=>U*S[0]),doSiroke:T.map(U=>U*S[3])}}function _t(u){let x=o[Be(u).hlavni];return n.hranice(x.pruhy,x.vice)}function ie(u,x){let E=Be(u),S=E.pasmoKoef;if(!S)return null;let T=o[E.hlavni],U=st(T,x),oe=Ti(x)?T.provVikend:T.prov,ee=qe=>n.rozpisProvoz(U.map(Ge=>Ge*qe),T.pruhy,n.trida(T.hod.map(Ge=>Ge*qe),T.pruhy,T.vice),T.vice),ce=ee(S[1]),Oe=ee(S[2]);return oe.map((qe,Ge)=>qe!==ce[Ge]||qe!==Oe[Ge])}function Se(u){for(let x=dr;x<Go;x++)if(u[x%24]<100)return x===dr?mi:x%24;return null}let ze=u=>u===mi?"hned od rozsvícení":"od"+ht+zt(u);function Me(u,x){let E=je(x);return d("tex|"+(Ti(u)?"v":"p")+"|"+(E?E.sport+E.od:""),()=>{let S=new Uint8Array(24*r*4);for(let T=0;T<r;T++){let U=We(T,u,x);for(let oe=0;oe<24;oe++){let ee=(T*24+oe)*4;S[ee]=Math.round(U.plan[oe]*2.55),S[ee+1]=Math.round(U.provoz[oe]*2.55),S[ee+2]=0,S[ee+3]=255}}return S})}function pe(u,x=mi,E=ss){let S=Math.floor(x),T=u[S%24],U=[{cas:x,vykon:T,text:zt(x)+ht+"rozsvítit"+ht+T+ht+"%"}];for(let oe=S+1;oe<E+24;oe++){let ee=oe%24;u[ee]!==T&&(T=u[ee],U.push({cas:ee,vykon:T,text:zt(ee)+ht+"→"+ht+T+ht+"%"}))}return U.push({cas:E,vykon:0,text:zt(E)+ht+"zhasnout"}),U}let A=(u,x,E)=>pe(u,x,E).map(S=>S.text).join(" · ");function g(u,x,E){let S=$e(u,x,E);if(S.dalnice)return Ia;if(S.trida===0)return"Tady se nic nemění: i ve špičce tu jezdí málo aut, lampy svítí celou noc naplno.";if(S.zapas)return"Večer zápasu tu lampy svítí naplno "+je(E).text+", dokud lidé neodjedou.";let T=Se(S.plan),U=Se(S.provoz);if(U===null)return"Provoz tu ani v noci neklesne o stupeň, proto podle provozu svítí celou noc naplno. Plán města ubírá "+ze(T)+".";if(T===null)return"Letošní provoz dovoluje ubrat "+ze(U)+".";let oe=Pu(Math.floor(U)),ee=Pu(Math.floor(T));if(oe<ee)return"Letošní provoz dovoluje ubrat "+ze(U)+", plán města ubírá "+ze(T)+".";if(oe>ee)return"Plán města ubírá "+ze(T)+", letošní provoz dovoluje ubrat "+ze(U)+".";let ce=P(S.plan),Oe=P(S.provoz);return Math.abs(ce-Oe)<1e-9?"Letošní provoz vychází stejně jako plán města: ubírá "+ze(U)+".":"Plán města i letošní provoz ubírají "+ze(U)+"; podle provozu se v noci ubere "+(Oe>ce?"víc":"méně")+"."}function L(u,x,E,S){let T=Be(u),U=Ru(x),oe=Math.floor(U);if(T.dalnice)return{hodina:oe,vykon:0,text:Ia,kapacita:null};let ee=$e(T,E,S),ce=o[T.hlavni],Oe=ee.provoz[oe],qe=n.norma&&ce.vice,Ge=qe?65:45,at=qe?35:15,gt=n.hranice(ce.pruhy,ce.vice),ut=n.kapacitaUlice(ce.pruhy),V=Math.max(2,ce.pruhy||2),ne="Kapacita "+Ke(ut)+ht+"aut za hodinu = "+Ke(n.KAP)+" na pruh × "+V+ht+os(V,"pruh","pruhy","pruhů")+". "+(n.KAP===Si.kapacita?Ke(n.KAP)+" je náš předpoklad":Ke(n.KAP)+" je vaše nastavení (náš předpoklad je "+Ke(Si.kapacita)+")")+", "+(ce.pruhyMapa>=2?"pruhy jsou z OpenStreetMap":ce.pruhyMapa===1?"OpenStreetMap uvádí 1 pruh, počítáme nejméně 2":"OpenStreetMap počet pruhů neuvádí, počítáme 2")+". "+(n.rezerva?"Rezerva "+n.rezerva+ht+"% (× "+Du(n.REZERVA)+") je "+(n.rezerva===Si.rezerva?"taky náš předpoklad":"vaše nastavení")+".":"Rezervu máte vypnutou.")+(qe?" Vícepruhová silnice: hranice 65 a 35 % kapacity (přepínač normy).":""),se=zt(oe)+" · ";if(!lr(U))return{hodina:oe,vykon:0,text:zt(U)+" · lampy nesvítí, svítí se "+rs(mi,ss)+".",kapacita:ne};let ke=je(S);if(ee.zapas&&ke.hodiny[oe])return{hodina:oe,vykon:Oe,kapacita:ne,text:se+"večer zápasu: do "+Ho+ht+"m od stadionu se svítí naplno od 2 hodin před začátkem do 3 hodin po něm ("+ke.text+") → "+Oe+ht+"%."};let Le=T.odhad,ct=ee.hod[oe],rt=ct*n.REZERVA,pt=Le?"asi ":"",St=Ti(E)?"ve špičce pracovního dne":"ve špičce";if(ee.trida===0){let Mt=Math.max(...ce.hod),dn=Math.round(Mt)<Math.round(gt.nizka)?Ke(Math.round(Mt)):Ke(Mt,1);return{hodina:oe,vykon:Oe,kapacita:ne,text:se+"ulice má "+St+" nejvýš "+pt+dn+ht+"aut za hodinu, to je pod "+Ke(Math.round(gt.nizka))+" ("+at+ht+"% kapacity) → nízká intenzita → netlumí se → "+Oe+ht+"%."}}let $=n.stupen(rt,ce.pruhy,ce.vice),Te=ee.trida-$,Ye=Math.round(ct),vt=Math.round(Ye*n.REZERVA),xt=Math.round(gt.nizka),kt=Math.round(gt.vysoka),gn=$===0?vt<xt:$===1?vt>xt&&vt<=kt:vt>kt,[Yn,qn]=gn?[Ke(Ye),Ke(vt)]:[Ke(ct,1),Ke(rt,1)],$n=pt+Yn+ht+"aut"+(n.rezerva?" × "+Du(n.REZERVA)+" = "+pt+qn:""),Qt=$===0?"pod "+Ke(Math.round(gt.nizka))+" ("+at+ht+"% kapacity) → nízká intenzita":$===1?"mezi "+Ke(Math.round(gt.nizka))+" a "+Ke(Math.round(gt.vysoka))+" ("+at+"–"+Ge+ht+"% kapacity) → střední intenzita":"nad "+Ke(Math.round(gt.vysoka))+" ("+Ge+ht+"% kapacity) → vysoká intenzita",on=Te>=2?"o dva stupně níž":Te===1?"o stupeň níž":"naplno";return{hodina:oe,vykon:Oe,kapacita:ne,text:se+$n+", to je "+Qt+". Ulice má "+St+" "+["nízkou","střední","vysokou"][ee.trida]+" → "+on+" → "+Oe+ht+"%."}}function te(u){let x=Be(u);if(x.dalnice)return null;if(!x._c.rok){let E=o[x.hlavni],S=D(E.plan,E.prov,E.provVikend);x._c.rok={hodin:z,plan:S.plan,provoz:S.provoz,text:ve(S,0),textPresne:ve(S,1)}}return x._c.rok}let ve=(u,x)=>u.plan<1e-9&&u.provoz<1e-9?"svítí celou noc naplno, bez úspory":"plán města "+hn(u.plan,x)+", podle provozu "+hn(u.provoz,x)+" proti svícení naplno";function fe(u,x,E){let S=$e(u,x,E);if(S.dalnice)return null;let T={plan:P(S.plan),provoz:P(S.provoz)};return{hodin:H,plan:T.plan,provoz:T.provoz,text:ve(T,0)}}let X=u=>Be(u).jistota,R=u=>{let x=X(u);return x==="spolehlivy"?"rozpis vychází stejně v celém pásmu odhadu":x==="nejisty"?"rozpis tu závisí na přesném čísle: pomohlo by dočasné měření":null},K=(u,x,E)=>Math.min(...u.useky.map(S=>cs(o[S].body,x,E))),re=u=>u<25?"přímo u ulice":ai(u),Z=u=>Ut(u.aut_den)+ht+"aut za den"+(u.typ==="křižovatka"?", celá křižovatka":"");function ye(u,x=3){let E=Be(u);return E._senzory||(E._senzory=(i.senzory||[]).map(S=>({s:S,d:K(E,S.x,S.y)})).sort((S,T)=>S.d-T.d).slice(0,10).map(({s:S,d:T})=>({id:S.id,nazev:ri(S.nazev),typ:S.typ,x:S.x,y:S.y,vzdalenost:T,aut:S.aut_den,text:{nazev:ri(S.nazev),vzdalenost:re(T),aut:Z(S)}}))),E._senzory.slice(0,x)}function be(u){if(u._merici===void 0){let x=u.klice.length?u.klice:[ln(u.jmeno)];u._merici=(i.senzory||[]).filter(E=>E.typ==="senzor"&&K(u,E.x,E.y)<=$p&&ri(E.nazev).split(/\s+/).map(ln).some(S=>S.length>=4&&x.some(T=>T.includes(S)))).sort((E,S)=>E.aut_den-S.aut_den)}return u._merici}function de(u,x){let E=o[u];return E.dalnice?"úsek dálnice · spravuje ŘSD":[(x?be(x).find(U=>cs(E.body,U.x,U.y)<=Cu):null)?"úsek u senzoru":["úsek bez měření","měřený úsek","úsek s měřením a odhadem","úsek se sčítáním ŘSD"][E.zdroj],Fs[E.druh],N(E.pruhyMapa),x?"celá ulice "+ai(x.delka):"úsek "+ai(E.delka)].join(" · ")}function Ie(u,x){let E=be(u);if(E.length<2)return null;let S=E[E.length-1],T=o[u.hlavni],U=x?E.find(ce=>cs(x.body,ce.x,ce.y)<=Cu):null,oe="Ulici měří "+nf(E.length)+" "+os(E.length,"senzor","senzory","senzorů")+": ",ee=Kn(T.aut)===Kn(S.aut_den);if(U){let ce=E.filter(Oe=>Oe!==U).map(Oe=>"o"+ht+ai(Math.hypot(Oe.x-U.x,Oe.y-U.y))+" dál "+Ut(Oe.aut_den));return oe+Lu(["tady "+Ut(U.aut_den)].concat(ce))+ht+"aut za den. "+(U===S&&ee?"Rozpis celé ulice je podle tohoto, rušnějšího úseku.":"Tady ukazujeme tento úsek, rozpis celé ulice je podle "+(ee?E.length===2?"rušnějšího.":"nejrušnějšího.":"nejrušnějšího úseku."))}return oe+Lu(E.map(ce=>Ut(ce.aut_den)))+ht+"aut za den. Rozpis celé ulice je podle "+(ee?E.length===2?"rušnějšího.":"nejrušnějšího.":"nejrušnějšího úseku ("+u.texty.cislo+ht+"aut, "+u.texty.zdrojKratce+").")}function Ve(u,x){if(!(x.zdroj===0||x.zdroj===2))return null;let E=u.useky.map(U=>o[U]).filter(U=>!U.dalnice&&(U.zdroj===1||U.zdroj===3));if(!E.length)return null;let S=o[u.hlavni],T=S.zdroj===1||S.zdroj===3?S:E.slice().sort(B)[0];return"Na tomhle úseku senzor ani sčítání není, číslo je odhad modelu. Jinde na ulici "+(T.zdroj===3?"je sčítání ŘSD 2025":"měří senzor")+": až "+Ut(T.aut)+ht+"aut za den"+(T.jedn&&T.zdroj===3?" v jednom směru":"")+(T===S?"; podle toho má rozpis celá ulice.":".")}function Fe(u){if(!u)return null;let x=u.usek===null||u.usek===void 0||u.usek===""?-1:+u.usek,E=Number.isInteger(x)&&x>=0&&x<r;if(u.ulice){let ee=Ce(String(u.ulice));if(!ee)return null;Ae(ee);let ce=E&&O[x]===ee.i?o[x]:null,Oe=null;if(!ee.dalnice&&ce&&!ce.dalnice&&ce.aut!==ee.aut){let qe=ae(x);Oe="Vybraný úsek má "+qe.texty.aut+ht+"aut za den ("+qe.texty.zdrojKratce+"); rozpis celé ulice je podle nejrušnějšího úseku."}else ee.dalnice||(Oe=Ie(ee,null));return{ulice:ee,jeUsek:!1,celaUlice:ee,useky:ee.useky,nadpis:ee.jmeno,popis:ee.texty.popis,poznamka:Oe,dalnice:ee.dalnice?Ia:null}}if(!E)return null;let S=ae(x),T=o[x],U=T.ulice>=0?Ae(G[T.ulice]):null,oe=null;return!T.dalnice&&U&&(oe=Ve(U,T)||Ie(U,T)||(T.aut!==U.aut?"Celá ulice má rozpis podle nejrušnějšího úseku: "+U.texty.aut+ht+"aut za den ("+U.texty.zdrojKratce+").":null)),{ulice:S,jeUsek:!0,celaUlice:U,useky:U?U.useky:[x],nadpis:S.jmeno,popis:de(x,U),poznamka:oe,dalnice:T.dalnice?Ia:null}}function lt(u,x){let E=je(x);return d("rozdil|"+(Ti(u)?"v":"p")+"|"+(E?E.sport+E.od:""),()=>{let S=new Array(24).fill(0),T=new Array(24).fill(0);for(let U=0;U<r;U++){if(o[U].dalnice)continue;let oe=We(U,u,x),ee=o[U].delka/1e3;for(let ce=0;ce<24;ce++)oe.provoz[ce]<oe.plan[ce]?S[ce]+=ee:oe.provoz[ce]>oe.plan[ce]&&(T[ce]+=ee)}return{ubira:S,pridava:T}})}function j(u,x,E){let S=Ru(u),T=Math.floor(S);if(!lr(S))return{sviti:!1,km:0,kmUbira:0,kmPridava:0,text:"lampy teď nesvítí",textObe:"lampy teď nesvítí",textUbira:null,textPridava:null};let U=lt(x,E),oe=U.ubira[T],ee=U.pridava[T],ce=oe+ee,Oe=gt=>gt<.05,qe=Oe(oe)?null:"letošní provoz dovoluje ubrat víc na "+Bt(oe),Ge=Oe(ee)?null:"svítit víc než plán je potřeba na "+Bt(ee),at=Oe(ce)?"teď se od plánu neliší":qe&&Ge?qe+" · "+Ge:qe?qe+" · nikde není potřeba svítit víc než plán":Ge+" · ubrat víc teď provoz nedovoluje nikde";return{sviti:!0,km:ce,kmUbira:oe,kmPridava:ee,text:Oe(ce)?"teď se od plánu neliší":"teď se liší "+Bt(ce)+" ulic",textObe:at,textUbira:qe,textPridava:Ge}}let Ne=(u,x)=>{for(let E=dr;E<Go;E++)if(u[E%24]!==x[E%24])return!0;return!1};function Y(u,x){let E=je(x);return d("mesto|"+(Ti(u)?"v":"p")+"|"+(E?E.sport+E.od:""),()=>{let S=0,T=0,U=0,oe=0,ee=0,ce=0,Oe=0,qe=0,Ge=0,at=new Array(24).fill(0),gt=new Array(24).fill(0),ut=new Array(24).fill(0),V=[0,0,0],ne=[0,0,0,0];for(let pt=0;pt<r;pt++){let St=o[pt],$=St.delka/1e3;if(S+=$,St.dalnice)continue;let Te=We(pt,u,x);T+=$,V[St.trida]+=$,ne[St.zdroj]+=$,Se(Te.provoz)!==null&&(U+=$),Ne(Te.provoz,Te.plan)&&(oe+=$);for(let Ye=0;Ye<24;Ye++)at[Ye]+=$*Te.plan[Ye],gt[Ye]+=$*Te.provoz[Ye],ut[Ye]+=$*Te.hod[Ye];if(St.trida>=1){let Ye=D(St.plan,St.prov,St.provVikend);ee+=$,ce+=$*Ye.plan,Oe+=$*Ye.provoz,qe+=$*P(Te.plan),Ge+=$*P(Te.provoz)}}let se={plan:ee?ce/ee:0,provoz:ee?Oe/ee:0},ke={plan:ee?qe/ee:0,provoz:ee?Ge/ee:0},Le=pt=>"Na ulicích, kde se tlumí: plán města "+hn(pt.plan)+", podle provozu "+hn(pt.provoz)+".",ct=e.fakta&&e.fakta.uspora,rt=ct?ct.rocne_mil_kc_overeno:null;return{km:S,kmText:Bt(S),kmSRozpisem:T,kmSRozpisemText:Bt(T),kmTlumi:U,kmTlumiText:Bt(U),kmLisi:oe,kmLisiText:Bt(oe),noc:{plan:at.map(pt=>pt/T),provoz:gt.map(pt=>pt/T),provoz_aut:ut},energie:{...se,km:ee,text:Le(se),pozn:"váženo délkou ulic, počty lamp po ulicích neznáme"},energieNoc:{...ke,km:ee,text:Le(ke)},intenzitaKm:V,zdrojKm:ne,penize:rt==null?null:{milKc:rt,text:(Number.isInteger(rt)?Ke(rt)+ht+os(rt,"milion","miliony","milionů"):Ke(rt,1)+ht+"milionu")+" korun ročně",pod:"odhad úspory na elektřině za osvětlení, ověřeno konzultací na hackathonu 21."+ht+"11."+ht+"2026"},olomouc:p?{svitidel:p.svitidel,rozvadecu:p.rozvadecu,rozvadecuSRegulaci:p.rozvadecu_s_regulaci,rokRegulace:p.rok,hodinSviceni:p.hodin_sviceni_rocne,modernizaceMilKc:p.modernizace_mil_kc,modernizaceRoky:p.modernizace_roky,zdroj:p.zdroj,texty:{svitidel:Ke(p.svitidel)+ht+"svítidel",rozvadecu:Ke(p.rozvadecu)+ht+"rozvaděčů (v roce "+p.rok+" jich "+p.rozvadecu_s_regulaci+" umělo regulovat)",hodin:Ke(p.hodin_sviceni_rocne)+ht+"hodin svícení ročně",modernizace:"modernizace za "+Ke(p.modernizace_mil_kc,1)+ht+"milionu korun v letech "+p.modernizace_roky,zdroj:"Zdroj: "+p.zdroj}}:null}})}function le(){return d("pocty",()=>{let u=G.filter(T=>T.dalnice),x=G.length-u.length,E=Bs(o.map(T=>T.delka))/1e3,S=Bs(o.filter(T=>T.dalnice).map(T=>T.delka))/1e3;return{jmen:i.jmena.length,ulic:x,vsechUlic:G.length,dalnic:u.length,useku:r,usekuDalnic:o.filter(T=>T.dalnice).length,km:E,kmDalnic:S,kmSRozpisem:E-S,senzoru:(i.senzory||[]).length,planovanych:(i.planovane||[]).length,texty:{ulic:Ke(x)+ht+os(x,"ulice","ulice","ulic")+" s rozpisem",km:"v mapě "+Bt(E)+" silnic, z toho "+Bt(S)+" dálnic bez rozpisu",dalnice:"Dálnice ("+u.map(T=>T.jmeno).join(", ")+") spravuje ŘSD, ne město; rozpis pro ně nedáváme."}}},c)}function _e(){return d("texty",()=>{let u=0,x=0;o.forEach(S=>{S.dalnice||S.druh!==0||(u+=S.delka/1e3,Se(S.prov)!==null&&(x+=S.delka/1e3))});let E=e.nehody&&Array.isArray(e.nehody.krizovatky)?e.nehody.krizovatky.length:null;return{plan:p?"Plán města: časy regulace jsou z Plánu rozvoje veřejného osvětlení města Olomouce (11/"+p.rok+"). Kterou regulaci má která ulice, v otevřených datech není, proto ji zařazujeme podle letošního provozu. V roce "+p.rok+" umělo tlumit "+p.rozvadecu_s_regulaci+" z "+p.rozvadecu+" rozvaděčů.":null,nebere:["Chodci a cyklisté: pravidlo počítá jen auta. Z "+Bt(u)+" místních ulic se podle provozu ubírá jen na "+Bt(x)+", ostatní svítí celou noc naplno.","Přechody pro chodce"+(p&&p.prechodu?" (podle plánu města "+Ke(p.prechodu)+")":"")+": pravidlo je nerozlišuje, rozpis platí pro ulici. Přisvětlení přechodů rozpis nemění.","Rychlost: pravidlo bere jen to, kolik aut za hodinu projede, ne jak rychle.","Nehody: do pravidla nevstupují."+(E?" Nehody na jedno auto známe pro "+E+" křižovatek se semafory (Policie ČR 2023–2025).":"")],pasport:"Rozpis je po ulicích. Kolik lamp stojí na které ulici, nevíme: je to v pasportu osvětlení města, který není veřejný. Lampy z pasportu si město k úsekům přiřadí v GIS. Které lampy umí tlumit, vědí Technické služby.",dalnice:Ia,mistniKm:u,mistniTlumiKm:x}})}function me(u,x){let E=je(x);return d("radky|"+(Ti(u)?"v":"p")+"|"+(E?E.sport+E.od:""),()=>he().map(S=>{Ae(S);let T=$e(S,u,x),U=te(S),oe=S.trida===0?null:Se(T.provoz);return{ulice:S,i:S.i,klic:S.klic,jmeno:S.jmeno,druh:S.druh,nazevDruhu:S.nazevDruhu,aut:S.aut,autText:S.texty.autKratce,zdroj:S.zdroj,zdrojText:S.texty.zdrojKratce,odhad:S.odhad,trida:S.trida,nazevIntenzity:S.nazevIntenzity,plan:T.plan,provoz:T.provoz,tlumiOd:oe,tlumiOdText:oe===null?"netlumí se":zt(oe),tlumi:oe!==null,lisiSe:Ne(T.provoz,T.plan),energie:U.provoz,energiePlan:U.plan,energieText:hn(U.provoz),energiePlanText:hn(U.plan),rozdil:U.provoz-U.plan,jistota:S.jistota,jistotaText:S.jistota?cr[S.jistota]:""}}))}function Xe(u){let x=[];return u.forEach(E=>{let S=Be(E);S.dalnice||Kp.forEach(([T,U])=>{let oe=$e(S,T,null);x.push({ulice:S.jmeno,den:U,druh:S.nazevDruhu,pruhy:S.pruhy,aut_za_den:Kn(S.aut),aut_pasmo_od:S.pasmo?Kn(S.pasmo.od):null,aut_pasmo_do:S.pasmo?Kn(S.pasmo.do):null,zdroj:wi[S.zdroj]+(S.texty.smer?", "+S.texty.smer:""),intenzita:Ei[S.trida],jistota:S.jistota?cr[S.jistota]:null,vykon:oe.provoz.slice()})})}),x}let nt=()=>Vo(Xe(G)),Q=u=>Vo(Xe([u])),we=()=>ku(Xe(G),{...t,vychozi:n.vychozi}),xe=(u,x)=>u==="planovane"?"svetlo-na-miru-odhad-planovane-senzory.csv":"svetlo-na-miru-"+(x?Be(x).klic||"usek":"rozpis")+"."+(u||"csv");function Pe(u){if(u._planovany===void 0){let x=null;(i.planovane||[]).forEach(E=>{let S=K(u,E.x,E.y);S<=qp&&(!x||S<x.vzdalenost)&&(x={nazev:ri(E.nazev),vzdalenost:S,odhad:E.odhad})}),u._planovany=x}return u._planovany}function dt(){return d("pomuze",()=>he().filter(u=>Ae(u).jistota==="nejisty").sort((u,x)=>x.delka-u.delka).map(u=>({ulice:u,delka:u.delka,delkaText:ai(u.delka),planovany:Pe(u)})))}function mt(u,x,E){let S=[u,String(u).replace(/^tř\.\s*/i,"třída "),String(u).replace(/^třída\s+/i,"tř. ")].map(ln).filter(Boolean);for(let oe of S)if(q.has(oe))return q.get(oe).klic;for(let oe of S){let ee=null;if(q.forEach((ce,Oe)=>{Oe.length>=5&&oe.startsWith(Oe)&&(!ee||Oe.length>ee[0].length)&&(ee=[Oe,ce])}),ee)return ee[1].klic}let T=String(u).split(/\s+/).map(ln).filter(oe=>oe.length>=4);if(x==null||!T.length)return null;let U=yt(x,E,40);return U&&T.some(oe=>G[U.ulice].klice.some(ee=>ee.includes(oe)))?G[U.ulice].klic:null}let tt=u=>u.zmereno>=Os==u.odhad>=Os;function Lt(){return d("naslepo",()=>{let u=(e.test||[]).filter(x=>x.druh!=="křižovatka").sort((x,E)=>E.zmereno-x.zmereno).map(x=>{let E=(i.senzory||[]).find(T=>Uu(T.nazev,x.nazev)),S=ri(x.nazev);return{nazev:S,druh:x.druh,zmereno:x.zmereno,odhad:x.odhad,trefa:tt(x),klic:mt(S,E?E.x:null,E?E.y:null),x:E?E.x:null,y:E?E.y:null,text:{zmereno:"změřeno "+Ut(x.zmereno),odhad:"odhad "+Ut(x.odhad)}}});return{tref:u.filter(x=>x.trefa).length,celkem:u.length,hranice:Os,mista:u}},c)}function Jt(){let u=e.fakta&&e.fakta.model;if(!u)return[];let x=S=>{let T=Object.values(S);return Math.min(...T)+"–"+Math.max(...T)+ht+"%"},E=S=>S+ht+"%";return[{kde:"se senzorem, celý den",chyba:x(u.chyba_se_senzorem_den),pozn:null},{kde:"se senzorem, jedna hodina",chyba:x(u.chyba_se_senzorem_hodina),pozn:null},{kde:"bez senzoru, hlavní silnice",chyba:E(u.chyba_bez_senzoru.hlavni),pozn:u.kontrola_rsd?"proti nezávislému sčítání ŘSD 2025 na "+u.kontrola_rsd.useku+" úsecích: "+E(u.kontrola_rsd.chyba):null},{kde:"bez senzoru, sběrné ulice",chyba:E(u.chyba_bez_senzoru.sberne),pozn:null},{kde:"bez senzoru, místní ulice",chyba:E(u.chyba_bez_senzoru.mistni),pozn:u.mistni?"s "+u.mistni.nejistych+" nejistými senzory "+E(u.mistni.chyba_vsechny):null},{kde:"bez senzoru, křižovatky",chyba:E(u.chyba_bez_senzoru.krizovatky),pozn:null}]}function yt(u,x,E){let S=null,T=E;return o.forEach(U=>{if(U.ulice<0)return;let oe=cs(U.body,u,x);oe<T&&(T=oe,S=U)}),S}let Ot={"místní ulice":0,"sběrná ulice":1,"hlavní silnice":2};function tn(u){let x=(e.test||[]).find(U=>Uu(U.nazev,u.nazev));if(!x)return{veta:null,trefa:null};let E=M(Ot[x.druh]);if(x.druh==="křižovatka"||!E)return{veta:"Kdyby tu detektory nebyly, model by odhadl asi "+Ut(x.odhad)+ht+"aut za den (změřeno "+Ut(x.zmereno)+").",trefa:null};let S=tt(x),T=Ke(Os);return{veta:"Kdyby tu senzor nebyl, model by odhadl asi "+Ut(x.odhad)+", nejspíš "+ii(x.odhad*E[1],x.odhad*E[2])+ht+"aut za den. "+(S?"Zařazení pod nebo nad "+T+ht+"aut za den by vyšlo stejně.":"Zařazení by vyšlo jinak: model by ulici měl za "+(x.odhad>=Os?"rušnou":"klidnou")+", změřeno je "+(x.zmereno>=Os?"nad":"pod")+" "+T+ht+"aut za den."),trefa:S}}function ot(u){let x=(i.senzory||[]).find(U=>U.id===u);if(!x)return null;let E=x.profil_id!==null&&x.profil_id!==void 0?(e.ulice||[]).find(U=>U.profil_id===x.profil_id):null,S=yt(x.x,x.y,40),T=tn(x);return{id:x.id,nazev:ri(x.nazev),typ:x.typ,novy:!!x.novy,x:x.x,y:x.y,aut:x.aut_den,autText:Z(x),hod:E?E.aut_za_hodinu:null,vikend:E?E.aut_za_hodinu_vikend:null,klic:S?G[S.ulice].klic:null,naslepo:T.veta,naslepoTrefa:T.trefa}}function Pt(){return d("planovane",()=>(i.planovane||[]).map((u,x)=>{let E=null,S=1/0;o.forEach(ce=>{if(ce.dalnice)return;let Oe=cs(ce.body,u.x,u.y);Oe<S&&(S=Oe,E=ce)});let T=E?M(E.druh):null,U=T?u.odhad*T[1]:null,oe=T?u.odhad*T[2]:null,ee=T?", nejspíš "+ii(U,oe):"";return{i:x,nazev:ri(u.nazev),x:u.x,y:u.y,odhad:u.odhad,druh:E?E.druh:null,od:U,do:oe,text:"náš odhad asi"+ht+Ut(u.odhad)+ee+ht+"aut za den",veta:"Náš odhad zveřejněný "+Jp+": asi "+Ut(u.odhad)+ee+ht+"aut za den. Až tu senzor začne měřit, porovnejte."}}),c)}function Ht(){let u=Pt().map(E=>[E.nazev,E.x,E.y,E.druh===null?"":Fs[E.druh],Kn(E.odhad),E.od===null?"":Kn(E.od),E.do===null?"":Kn(E.do),Qp]),x=E=>{let S=String(E);return/[;"\r\n]/.test(S)?'"'+S.replace(/"/g,'""')+'"':S};return"\uFEFF"+[["misto","x_m","y_m","druh_ulice","odhad_aut_za_den","pasmo_od","pasmo_do","zverejneno"].join(";")].concat(u.map(E=>E.map(x).join(";"))).join(`\r
`)+`\r
`}function In(u,x=18){let E=je({sport:u,zacatek:x});if(!E)return null;let S=b[u],T=e.stadion&&e.stadion[u],U=o.filter(ce=>Je(ce,u)).map(ce=>ce.i),oe=null;if(T){let ce=T.hodina_vuci_zacatku.indexOf(-1);ce>=0&&(oe={v_den_zapasu:T.vjezd_v_den_zapasu[ce],bezne:T.vjezd_bezne[ce],nasobek:Math.round(T.vjezd_v_den_zapasu[ce]/T.vjezd_bezne[ce])})}let ee=u==="hokej"?"hokejem":"fotbalem";return{sport:u,misto:ur[u],x:S.x,y:S.y,polomer:Ho,od:E.od,do:E.do,oknoText:rs(E.od,E.do),useky:U,km:Bs(U.map(ce=>o[ce].delka))/1e3,graf:T||null,predZacatkem:oe,zapasu:T?T.zapasu:null,zmereno:oe?"Změřeno: hodinu před "+ee+" "+oe.v_den_zapasu+ht+"aut na vjezdu parkoviště místo "+oe.bezne+", tedy "+oe.nasobek+"×"+ht+"víc (průměr "+T.zapasu+ht+"zápasů, podzim 2026).":null,navrh:"Návrh: večer zápasu netlumíme, dokud lidé neodjedou."}}function Vn(u,x=8){let E=ln(u);return E?G.filter(S=>S.klice.some(T=>T.includes(E))).sort((S,T)=>T.klice.some(U=>U.startsWith(E))-S.klice.some(U=>U.startsWith(E))||T.aut-S.aut).slice(0,x):[]}function Dt(u,x=8){let E=String(u||"").trim();if(!ln(E))return[];let S=[...new Set([E,E.replace(/^tr\.?\s+/i,"třída ").replace(/^tř\.?\s+/i,"třída "),E.replace(/(^|\s)nam\.?(\s|$)/i,"$1náměstí$2").replace(/(^|\s)nám\.?(\s|$)/i,"$1náměstí$2")].map(ln).filter(Boolean))],T=(ee,ce)=>String(ee).split(/\s+/).some(Oe=>{let qe=ln(Oe);return qe&&qe.startsWith(ce)}),U=[];G.forEach(ee=>{if(!S.some(Ge=>ee.klice.some(at=>at.includes(Ge))))return;let Oe=S.some(Ge=>ee.klice.some(at=>at.startsWith(Ge))||T(ee.jmeno,Ge)),qe=o[ee.hlavni];U.push({typ:"ulice",jmeno:ee.jmeno,ulice:ee,x:qe.cx,y:qe.cy,vedlejsi:ee.dalnice?"dálnice · spravuje ŘSD":ee.nazevDruhu+" · "+ee.texty.autKratce+ht+"aut za den"+(ee.odhad?" · odhad":""),_poradi:ee.silnice||ee.dalnice?2:0,_zacatek:Oe?0:1,_aut:ee.aut})}),Object.keys(I).forEach(ee=>{let ce=ln(ee);S.some(Oe=>ce.includes(Oe))&&U.push({typ:"misto",jmeno:ee,ulice:null,x:I[ee][0],y:I[ee][1],vedlejsi:"místo na mapě",_poradi:1,_zacatek:S.some(Oe=>ce.startsWith(Oe)||T(ee,Oe))?0:1,_aut:0})}),U.sort((ee,ce)=>ee._poradi-ce._poradi||ee._zacatek-ce._zacatek||ce._aut-ee._aut||ee.jmeno.localeCompare(ce.jmeno,"cs"));let oe=U.findIndex(ee=>ee.typ==="misto"&&S.includes(ln(ee.jmeno)));return oe>0&&U.unshift(U.splice(oe,1)[0]),U.slice(0,x).map(({_poradi:ee,_zacatek:ce,_aut:Oe,...qe})=>qe)}return{get verze(){return s},get nastaveni(){return{...t}},get vychozi(){return n.vychozi},get pravidlo(){return n},get pocty(){return le()},get texty(){return _e()},N:r,useky:o,ulice:G,ulicePodleKlice:q,uliceUseku:O,pomerVikend:_,nastav:De,hodiny:st,rozpisUseku:We,rozpisUlice:$e,hodinyPasmo:W,hranice:_t,nejisteHodiny:ie,tlumiOd:Se,textura:Me,prepnuti:pe,prepnutiText:A,veta:g,proc:L,energieRoku:te,energieNoci:fe,jistota:X,jistotaText:R,nejblizsiSenzory:ye,vyber:Fe,rozdil:j,mesto:Y,radkyTabulky:me,csv:nt,json:we,csvUlice:Q,jmenoSouboru:xe,kdePomuzeSenzor:dt,naslepo:Lt,presnost:Jt,senzor:ot,planovane:Pt,csvPlanovane:Ht,zapasInfo:In,uliceZUseku:ae,najdiUlici:Ce,hledej:Vn,hledejVse:Dt}}function Vs(i,e){if(typeof i.vyber=="function")return i.vyber(e);let t=e.ulice?i.najdiUlici(e.ulice):null;if(t)return{ulice:t,jeUsek:!1,celaUlice:t,useky:t.useky,nadpis:t.jmeno,popis:t.texty.popis,poznamka:null,dalnice:null};if(!(e.usek>=0)||!i.useky[e.usek])return null;let n=i.uliceZUseku(e.usek);return{ulice:n,jeUsek:!0,celaUlice:null,useky:[e.usek],nadpis:n.jmeno,popis:n.texty.popis,poznamka:null,dalnice:null}}var Ic="170";var rf=0,Ou=1,of=2;var Wd=1,lf=2,Pi=3,$i=0,Un=1,Ii=2,Yi=0,ra=1,Gr=2,Bu=3,Vu=4,Lc=5,gs=100,cf=101,uf=102,df=103,Dc=104,hf=200,co=201,pf=202,ff=203,yl=204,xl=205,mf=206,vf=207,gf=208,yf=209,xf=210,_f=211,Mf=212,bf=213,Sf=214,_l=0,Ml=1,bl=2,ua=3,Sl=4,El=5,wl=6,Tl=7,Xd=0,Ef=1,wf=2,qi=0,Tf=1,Af=2,kf=3,zf=4,Cf=5,Rf=6,Pf=7;var Zd=300,da=301,ha=302,Al=303,kl=304,uo=306,zl=1e3,_s=1001,Cl=1002,wn=1003,If=1004;var pr=1005;var jn=1006,jo=1007;var Ms=1008;var Wn=1009,Yd=1010,qd=1011,Xa=1012,Uc=1013,bs=1014,gi=1015,As=1016,Fc=1017,Nc=1018,pa=1020,$d=35902,Kd=1021,Jd=1022,Dn=1023,Qd=1024,eh=1025,oa=1026,fa=1027,Oc=1028,Bc=1029,th=1030,Vc=1031;var Hc=1033,Nr=33776,Or=33777,Br=33778,Vr=33779,Rl=35840,Pl=35841,Il=35842,Ll=35843,Dl=36196,Ul=37492,Fl=37496,Nl=37808,Ol=37809,Bl=37810,Vl=37811,Hl=37812,Gl=37813,jl=37814,Wl=37815,Xl=37816,Zl=37817,Yl=37818,ql=37819,$l=37820,Kl=37821,Hr=36492,Jl=36494,Ql=36495,nh=36283,ec=36284,tc=36285,nc=36286;var jr=2300,ic=2301,Wo=2302,Hu=2400,Gu=2401,ju=2402;var Lf=3200,Df=3201;var Uf=0,Ff=1,Zi="",Ln="srgb",Ma="srgb-linear",ho="linear",Vt="srgb";var Hs=7680;var Wu=519,Nf=512,Of=513,Bf=514,ih=515,Vf=516,Hf=517,Gf=518,jf=519,Xu=35044;var Zu="300 es",Li=2e3,Wr=2001,Ki=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let s=this._listeners[e];if(s!==void 0){let a=s.indexOf(t);a!==-1&&s.splice(a,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let n=this._listeners[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let a=0,o=s.length;a<o;a++)s[a].call(this,e);e.target=null}}},Sn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Yu=1234567,Ga=Math.PI/180,Za=180/Math.PI;function ba(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Sn[i&255]+Sn[i>>8&255]+Sn[i>>16&255]+Sn[i>>24&255]+"-"+Sn[e&255]+Sn[e>>8&255]+"-"+Sn[e>>16&15|64]+Sn[e>>24&255]+"-"+Sn[t&63|128]+Sn[t>>8&255]+"-"+Sn[t>>16&255]+Sn[t>>24&255]+Sn[n&255]+Sn[n>>8&255]+Sn[n>>16&255]+Sn[n>>24&255]).toLowerCase()}function kn(i,e,t){return Math.max(e,Math.min(t,i))}function Gc(i,e){return(i%e+e)%e}function Wf(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function Xf(i,e,t){return i!==e?(t-i)/(e-i):0}function ja(i,e,t){return(1-t)*i+t*e}function Zf(i,e,t,n){return ja(i,e,1-Math.exp(-t*n))}function Yf(i,e=1){return e-Math.abs(Gc(i,e*2)-e)}function qf(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function $f(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Kf(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Jf(i,e){return i+Math.random()*(e-i)}function Qf(i){return i*(.5-Math.random())}function em(i){i!==void 0&&(Yu=i);let e=Yu+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function tm(i){return i*Ga}function nm(i){return i*Za}function im(i){return(i&i-1)===0&&i!==0}function sm(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function am(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function rm(i,e,t,n,s){let a=Math.cos,o=Math.sin,r=a(t/2),l=o(t/2),c=a((e+n)/2),d=o((e+n)/2),p=a((e-n)/2),f=o((e-n)/2),v=a((n-e)/2),y=o((n-e)/2);switch(s){case"XYX":i.set(r*d,l*p,l*f,r*c);break;case"YZY":i.set(l*f,r*d,l*p,r*c);break;case"ZXZ":i.set(l*p,l*f,r*d,r*c);break;case"XZX":i.set(r*d,l*y,l*v,r*c);break;case"YXY":i.set(l*v,r*d,l*y,r*c);break;case"ZYZ":i.set(l*y,l*v,r*d,r*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function ia(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Tn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var sh={DEG2RAD:Ga,RAD2DEG:Za,generateUUID:ba,clamp:kn,euclideanModulo:Gc,mapLinear:Wf,inverseLerp:Xf,lerp:ja,damp:Zf,pingpong:Yf,smoothstep:qf,smootherstep:$f,randInt:Kf,randFloat:Jf,randFloatSpread:Qf,seededRandom:em,degToRad:tm,radToDeg:nm,isPowerOfTwo:im,ceilPowerOfTwo:sm,floorPowerOfTwo:am,setQuaternionFromProperEuler:rm,normalize:Tn,denormalize:ia},Ft=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(kn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),a=this.x-e.x,o=this.y-e.y;return this.x=a*n-o*s+e.x,this.y=a*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},wt=class i{constructor(e,t,n,s,a,o,r,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,a,o,r,l,c)}set(e,t,n,s,a,o,r,l,c){let d=this.elements;return d[0]=e,d[1]=s,d[2]=r,d[3]=t,d[4]=a,d[5]=l,d[6]=n,d[7]=o,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,a=this.elements,o=n[0],r=n[3],l=n[6],c=n[1],d=n[4],p=n[7],f=n[2],v=n[5],y=n[8],_=s[0],m=s[3],h=s[6],k=s[1],z=s[4],w=s[7],H=s[2],D=s[5],P=s[8];return a[0]=o*_+r*k+l*H,a[3]=o*m+r*z+l*D,a[6]=o*h+r*w+l*P,a[1]=c*_+d*k+p*H,a[4]=c*m+d*z+p*D,a[7]=c*h+d*w+p*P,a[2]=f*_+v*k+y*H,a[5]=f*m+v*z+y*D,a[8]=f*h+v*w+y*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],a=e[3],o=e[4],r=e[5],l=e[6],c=e[7],d=e[8];return t*o*d-t*r*c-n*a*d+n*r*l+s*a*c-s*o*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],a=e[3],o=e[4],r=e[5],l=e[6],c=e[7],d=e[8],p=d*o-r*c,f=r*l-d*a,v=c*a-o*l,y=t*p+n*f+s*v;if(y===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/y;return e[0]=p*_,e[1]=(s*c-d*n)*_,e[2]=(r*n-s*o)*_,e[3]=f*_,e[4]=(d*t-s*l)*_,e[5]=(s*a-r*t)*_,e[6]=v*_,e[7]=(n*l-c*t)*_,e[8]=(o*t-n*a)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,a,o,r){let l=Math.cos(a),c=Math.sin(a);return this.set(n*l,n*c,-n*(l*o+c*r)+o+e,-s*c,s*l,-s*(-c*o+l*r)+r+t,0,0,1),this}scale(e,t){return this.premultiply(Xo.makeScale(e,t)),this}rotate(e){return this.premultiply(Xo.makeRotation(-e)),this}translate(e,t){return this.premultiply(Xo.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Xo=new wt;function ah(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Xr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function om(){let i=Xr("canvas");return i.style.display="block",i}var qu={};function Va(i){i in qu||(qu[i]=!0,console.warn(i))}function lm(i,e,t){return new Promise(function(n,s){function a(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(a,t);break;default:n()}}setTimeout(a,t)})}function cm(i){let e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function um(i){let e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}var It={enabled:!0,workingColorSpace:Ma,spaces:{},convert:function(i,e,t){return this.enabled===!1||e===t||!e||!t||(this.spaces[e].transfer===Vt&&(i.r=Di(i.r),i.g=Di(i.g),i.b=Di(i.b)),this.spaces[e].primaries!==this.spaces[t].primaries&&(i.applyMatrix3(this.spaces[e].toXYZ),i.applyMatrix3(this.spaces[t].fromXYZ)),this.spaces[t].transfer===Vt&&(i.r=la(i.r),i.g=la(i.g),i.b=la(i.b))),i},fromWorkingColorSpace:function(i,e){return this.convert(i,this.workingColorSpace,e)},toWorkingColorSpace:function(i,e){return this.convert(i,e,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Zi?ho:this.spaces[i].transfer},getLuminanceCoefficients:function(i,e=this.workingColorSpace){return i.fromArray(this.spaces[e].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,e,t){return i.copy(this.spaces[e].toXYZ).multiply(this.spaces[t].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function Di(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function la(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var $u=[.64,.33,.3,.6,.15,.06],Ku=[.2126,.7152,.0722],Ju=[.3127,.329],Qu=new wt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ed=new wt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);It.define({[Ma]:{primaries:$u,whitePoint:Ju,transfer:ho,toXYZ:Qu,fromXYZ:ed,luminanceCoefficients:Ku,workingColorSpaceConfig:{unpackColorSpace:Ln},outputColorSpaceConfig:{drawingBufferColorSpace:Ln}},[Ln]:{primaries:$u,whitePoint:Ju,transfer:Vt,toXYZ:Qu,fromXYZ:ed,luminanceCoefficients:Ku,outputColorSpaceConfig:{drawingBufferColorSpace:Ln}}});var Gs,sc=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Gs===void 0&&(Gs=Xr("canvas")),Gs.width=e.width,Gs.height=e.height;let n=Gs.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Gs}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Xr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),a=s.data;for(let o=0;o<a.length;o++)a[o]=Di(a[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Di(t[n]/255)*255):t[n]=Di(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},dm=0,Zr=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:dm++}),this.uuid=ba(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let a;if(Array.isArray(s)){a=[];for(let o=0,r=s.length;o<r;o++)s[o].isDataTexture?a.push(Zo(s[o].image)):a.push(Zo(s[o]))}else a=Zo(s);n.url=a}return t||(e.images[this.uuid]=n),n}};function Zo(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?sc.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var hm=0,Xn=class i extends Ki{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=_s,s=_s,a=jn,o=Ms,r=Dn,l=Wn,c=i.DEFAULT_ANISOTROPY,d=Zi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:hm++}),this.uuid=ba(),this.name="",this.source=new Zr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=a,this.minFilter=o,this.anisotropy=c,this.format=r,this.internalFormat=null,this.type=l,this.offset=new Ft(0,0),this.repeat=new Ft(1,1),this.center=new Ft(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new wt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Zd)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case zl:e.x=e.x-Math.floor(e.x);break;case _s:e.x=e.x<0?0:1;break;case Cl:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case zl:e.y=e.y-Math.floor(e.y);break;case _s:e.y=e.y<0?0:1;break;case Cl:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Xn.DEFAULT_IMAGE=null;Xn.DEFAULT_MAPPING=Zd;Xn.DEFAULT_ANISOTROPY=1;var Yt=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,a=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*a,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*a,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*a,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*a,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,a,l=e.elements,c=l[0],d=l[4],p=l[8],f=l[1],v=l[5],y=l[9],_=l[2],m=l[6],h=l[10];if(Math.abs(d-f)<.01&&Math.abs(p-_)<.01&&Math.abs(y-m)<.01){if(Math.abs(d+f)<.1&&Math.abs(p+_)<.1&&Math.abs(y+m)<.1&&Math.abs(c+v+h-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let z=(c+1)/2,w=(v+1)/2,H=(h+1)/2,D=(d+f)/4,P=(p+_)/4,I=(y+m)/4;return z>w&&z>H?z<.01?(n=0,s=.707106781,a=.707106781):(n=Math.sqrt(z),s=D/n,a=P/n):w>H?w<.01?(n=.707106781,s=0,a=.707106781):(s=Math.sqrt(w),n=D/s,a=I/s):H<.01?(n=.707106781,s=.707106781,a=0):(a=Math.sqrt(H),n=P/a,s=I/a),this.set(n,s,a,t),this}let k=Math.sqrt((m-y)*(m-y)+(p-_)*(p-_)+(f-d)*(f-d));return Math.abs(k)<.001&&(k=1),this.x=(m-y)/k,this.y=(p-_)/k,this.z=(f-d)/k,this.w=Math.acos((c+v+h-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ac=class extends Ki{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new Yt(0,0,e,t),this.scissorTest=!1,this.viewport=new Yt(0,0,e,t);let s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:jn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let a=new Xn(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);a.flipY=!1,a.generateMipmaps=n.generateMipmaps,a.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let r=0;r<o;r++)this.textures[r]=a.clone(),this.textures[r].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,a=this.textures.length;s<a;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,s=e.textures.length;n<s;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new Zr(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Cn=class extends ac{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Yr=class extends Xn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=wn,this.minFilter=wn,this.wrapR=_s,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var rc=class extends Xn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=wn,this.minFilter=wn,this.wrapR=_s,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var yi=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,a,o,r){let l=n[s+0],c=n[s+1],d=n[s+2],p=n[s+3],f=a[o+0],v=a[o+1],y=a[o+2],_=a[o+3];if(r===0){e[t+0]=l,e[t+1]=c,e[t+2]=d,e[t+3]=p;return}if(r===1){e[t+0]=f,e[t+1]=v,e[t+2]=y,e[t+3]=_;return}if(p!==_||l!==f||c!==v||d!==y){let m=1-r,h=l*f+c*v+d*y+p*_,k=h>=0?1:-1,z=1-h*h;if(z>Number.EPSILON){let H=Math.sqrt(z),D=Math.atan2(H,h*k);m=Math.sin(m*D)/H,r=Math.sin(r*D)/H}let w=r*k;if(l=l*m+f*w,c=c*m+v*w,d=d*m+y*w,p=p*m+_*w,m===1-r){let H=1/Math.sqrt(l*l+c*c+d*d+p*p);l*=H,c*=H,d*=H,p*=H}}e[t]=l,e[t+1]=c,e[t+2]=d,e[t+3]=p}static multiplyQuaternionsFlat(e,t,n,s,a,o){let r=n[s],l=n[s+1],c=n[s+2],d=n[s+3],p=a[o],f=a[o+1],v=a[o+2],y=a[o+3];return e[t]=r*y+d*p+l*v-c*f,e[t+1]=l*y+d*f+c*p-r*v,e[t+2]=c*y+d*v+r*f-l*p,e[t+3]=d*y-r*p-l*f-c*v,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,a=e._z,o=e._order,r=Math.cos,l=Math.sin,c=r(n/2),d=r(s/2),p=r(a/2),f=l(n/2),v=l(s/2),y=l(a/2);switch(o){case"XYZ":this._x=f*d*p+c*v*y,this._y=c*v*p-f*d*y,this._z=c*d*y+f*v*p,this._w=c*d*p-f*v*y;break;case"YXZ":this._x=f*d*p+c*v*y,this._y=c*v*p-f*d*y,this._z=c*d*y-f*v*p,this._w=c*d*p+f*v*y;break;case"ZXY":this._x=f*d*p-c*v*y,this._y=c*v*p+f*d*y,this._z=c*d*y+f*v*p,this._w=c*d*p-f*v*y;break;case"ZYX":this._x=f*d*p-c*v*y,this._y=c*v*p+f*d*y,this._z=c*d*y-f*v*p,this._w=c*d*p+f*v*y;break;case"YZX":this._x=f*d*p+c*v*y,this._y=c*v*p+f*d*y,this._z=c*d*y-f*v*p,this._w=c*d*p-f*v*y;break;case"XZY":this._x=f*d*p-c*v*y,this._y=c*v*p-f*d*y,this._z=c*d*y+f*v*p,this._w=c*d*p+f*v*y;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],a=t[8],o=t[1],r=t[5],l=t[9],c=t[2],d=t[6],p=t[10],f=n+r+p;if(f>0){let v=.5/Math.sqrt(f+1);this._w=.25/v,this._x=(d-l)*v,this._y=(a-c)*v,this._z=(o-s)*v}else if(n>r&&n>p){let v=2*Math.sqrt(1+n-r-p);this._w=(d-l)/v,this._x=.25*v,this._y=(s+o)/v,this._z=(a+c)/v}else if(r>p){let v=2*Math.sqrt(1+r-n-p);this._w=(a-c)/v,this._x=(s+o)/v,this._y=.25*v,this._z=(l+d)/v}else{let v=2*Math.sqrt(1+p-n-r);this._w=(o-s)/v,this._x=(a+c)/v,this._y=(l+d)/v,this._z=.25*v}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(kn(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,a=e._z,o=e._w,r=t._x,l=t._y,c=t._z,d=t._w;return this._x=n*d+o*r+s*c-a*l,this._y=s*d+o*l+a*r-n*c,this._z=a*d+o*c+n*l-s*r,this._w=o*d-n*r-s*l-a*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,a=this._z,o=this._w,r=o*e._w+n*e._x+s*e._y+a*e._z;if(r<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,r=-r):this.copy(e),r>=1)return this._w=o,this._x=n,this._y=s,this._z=a,this;let l=1-r*r;if(l<=Number.EPSILON){let v=1-t;return this._w=v*o+t*this._w,this._x=v*n+t*this._x,this._y=v*s+t*this._y,this._z=v*a+t*this._z,this.normalize(),this}let c=Math.sqrt(l),d=Math.atan2(c,r),p=Math.sin((1-t)*d)/c,f=Math.sin(t*d)/c;return this._w=o*p+this._w*f,this._x=n*p+this._x*f,this._y=s*p+this._y*f,this._z=a*p+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),a=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),a*Math.sin(t),a*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},ge=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(td.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(td.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,a=e.elements;return this.x=a[0]*t+a[3]*n+a[6]*s,this.y=a[1]*t+a[4]*n+a[7]*s,this.z=a[2]*t+a[5]*n+a[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,a=e.elements,o=1/(a[3]*t+a[7]*n+a[11]*s+a[15]);return this.x=(a[0]*t+a[4]*n+a[8]*s+a[12])*o,this.y=(a[1]*t+a[5]*n+a[9]*s+a[13])*o,this.z=(a[2]*t+a[6]*n+a[10]*s+a[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,a=e.x,o=e.y,r=e.z,l=e.w,c=2*(o*s-r*n),d=2*(r*t-a*s),p=2*(a*n-o*t);return this.x=t+l*c+o*p-r*d,this.y=n+l*d+r*c-a*p,this.z=s+l*p+a*d-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s,this.y=a[1]*t+a[5]*n+a[9]*s,this.z=a[2]*t+a[6]*n+a[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,a=e.z,o=t.x,r=t.y,l=t.z;return this.x=s*l-a*r,this.y=a*o-n*l,this.z=n*r-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Yo.copy(this).projectOnVector(e),this.sub(Yo)}reflect(e){return this.sub(Yo.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(kn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Yo=new ge,td=new yi,Fi=class{constructor(e=new ge(1/0,1/0,1/0),t=new ge(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(oi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(oi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=oi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let a=n.getAttribute("position");if(t===!0&&a!==void 0&&e.isInstancedMesh!==!0)for(let o=0,r=a.count;o<r;o++)e.isMesh===!0?e.getVertexPosition(o,oi):oi.fromBufferAttribute(a,o),oi.applyMatrix4(e.matrixWorld),this.expandByPoint(oi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),fr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),fr.copy(n.boundingBox)),fr.applyMatrix4(e.matrixWorld),this.union(fr)}let s=e.children;for(let a=0,o=s.length;a<o;a++)this.expandByObject(s[a],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,oi),oi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Da),mr.subVectors(this.max,Da),js.subVectors(e.a,Da),Ws.subVectors(e.b,Da),Xs.subVectors(e.c,Da),Vi.subVectors(Ws,js),Hi.subVectors(Xs,Ws),us.subVectors(js,Xs);let t=[0,-Vi.z,Vi.y,0,-Hi.z,Hi.y,0,-us.z,us.y,Vi.z,0,-Vi.x,Hi.z,0,-Hi.x,us.z,0,-us.x,-Vi.y,Vi.x,0,-Hi.y,Hi.x,0,-us.y,us.x,0];return!qo(t,js,Ws,Xs,mr)||(t=[1,0,0,0,1,0,0,0,1],!qo(t,js,Ws,Xs,mr))?!1:(vr.crossVectors(Vi,Hi),t=[vr.x,vr.y,vr.z],qo(t,js,Ws,Xs,mr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,oi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(oi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ai[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ai[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ai[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ai[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ai[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ai[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ai[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ai[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ai),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Ai=[new ge,new ge,new ge,new ge,new ge,new ge,new ge,new ge],oi=new ge,fr=new Fi,js=new ge,Ws=new ge,Xs=new ge,Vi=new ge,Hi=new ge,us=new ge,Da=new ge,mr=new ge,vr=new ge,ds=new ge;function qo(i,e,t,n,s){for(let a=0,o=i.length-3;a<=o;a+=3){ds.fromArray(i,a);let r=s.x*Math.abs(ds.x)+s.y*Math.abs(ds.y)+s.z*Math.abs(ds.z),l=e.dot(ds),c=t.dot(ds),d=n.dot(ds);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>r)return!1}return!0}var pm=new Fi,Ua=new ge,$o=new ge,Ji=class{constructor(e=new ge,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):pm.setFromPoints(e).getCenter(n);let s=0;for(let a=0,o=e.length;a<o;a++)s=Math.max(s,n.distanceToSquared(e[a]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ua.subVectors(e,this.center);let t=Ua.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Ua,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):($o.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ua.copy(e.center).add($o)),this.expandByPoint(Ua.copy(e.center).sub($o))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},ki=new ge,Ko=new ge,gr=new ge,Gi=new ge,Jo=new ge,yr=new ge,Qo=new ge,Ya=class{constructor(e=new ge,t=new ge(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ki)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ki.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ki.copy(this.origin).addScaledVector(this.direction,t),ki.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Ko.copy(e).add(t).multiplyScalar(.5),gr.copy(t).sub(e).normalize(),Gi.copy(this.origin).sub(Ko);let a=e.distanceTo(t)*.5,o=-this.direction.dot(gr),r=Gi.dot(this.direction),l=-Gi.dot(gr),c=Gi.lengthSq(),d=Math.abs(1-o*o),p,f,v,y;if(d>0)if(p=o*l-r,f=o*r-l,y=a*d,p>=0)if(f>=-y)if(f<=y){let _=1/d;p*=_,f*=_,v=p*(p+o*f+2*r)+f*(o*p+f+2*l)+c}else f=a,p=Math.max(0,-(o*f+r)),v=-p*p+f*(f+2*l)+c;else f=-a,p=Math.max(0,-(o*f+r)),v=-p*p+f*(f+2*l)+c;else f<=-y?(p=Math.max(0,-(-o*a+r)),f=p>0?-a:Math.min(Math.max(-a,-l),a),v=-p*p+f*(f+2*l)+c):f<=y?(p=0,f=Math.min(Math.max(-a,-l),a),v=f*(f+2*l)+c):(p=Math.max(0,-(o*a+r)),f=p>0?a:Math.min(Math.max(-a,-l),a),v=-p*p+f*(f+2*l)+c);else f=o>0?-a:a,p=Math.max(0,-(o*f+r)),v=-p*p+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,p),s&&s.copy(Ko).addScaledVector(gr,f),v}intersectSphere(e,t){ki.subVectors(e.center,this.origin);let n=ki.dot(this.direction),s=ki.dot(ki)-n*n,a=e.radius*e.radius;if(s>a)return null;let o=Math.sqrt(a-s),r=n-o,l=n+o;return l<0?null:r<0?this.at(l,t):this.at(r,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,a,o,r,l,c=1/this.direction.x,d=1/this.direction.y,p=1/this.direction.z,f=this.origin;return c>=0?(n=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(n=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),d>=0?(a=(e.min.y-f.y)*d,o=(e.max.y-f.y)*d):(a=(e.max.y-f.y)*d,o=(e.min.y-f.y)*d),n>o||a>s||((a>n||isNaN(n))&&(n=a),(o<s||isNaN(s))&&(s=o),p>=0?(r=(e.min.z-f.z)*p,l=(e.max.z-f.z)*p):(r=(e.max.z-f.z)*p,l=(e.min.z-f.z)*p),n>l||r>s)||((r>n||n!==n)&&(n=r),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,ki)!==null}intersectTriangle(e,t,n,s,a){Jo.subVectors(t,e),yr.subVectors(n,e),Qo.crossVectors(Jo,yr);let o=this.direction.dot(Qo),r;if(o>0){if(s)return null;r=1}else if(o<0)r=-1,o=-o;else return null;Gi.subVectors(this.origin,e);let l=r*this.direction.dot(yr.crossVectors(Gi,yr));if(l<0)return null;let c=r*this.direction.dot(Jo.cross(Gi));if(c<0||l+c>o)return null;let d=-r*Gi.dot(Qo);return d<0?null:this.at(d/o,a)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Xt=class i{constructor(e,t,n,s,a,o,r,l,c,d,p,f,v,y,_,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,a,o,r,l,c,d,p,f,v,y,_,m)}set(e,t,n,s,a,o,r,l,c,d,p,f,v,y,_,m){let h=this.elements;return h[0]=e,h[4]=t,h[8]=n,h[12]=s,h[1]=a,h[5]=o,h[9]=r,h[13]=l,h[2]=c,h[6]=d,h[10]=p,h[14]=f,h[3]=v,h[7]=y,h[11]=_,h[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/Zs.setFromMatrixColumn(e,0).length(),a=1/Zs.setFromMatrixColumn(e,1).length(),o=1/Zs.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*a,t[5]=n[5]*a,t[6]=n[6]*a,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,a=e.z,o=Math.cos(n),r=Math.sin(n),l=Math.cos(s),c=Math.sin(s),d=Math.cos(a),p=Math.sin(a);if(e.order==="XYZ"){let f=o*d,v=o*p,y=r*d,_=r*p;t[0]=l*d,t[4]=-l*p,t[8]=c,t[1]=v+y*c,t[5]=f-_*c,t[9]=-r*l,t[2]=_-f*c,t[6]=y+v*c,t[10]=o*l}else if(e.order==="YXZ"){let f=l*d,v=l*p,y=c*d,_=c*p;t[0]=f+_*r,t[4]=y*r-v,t[8]=o*c,t[1]=o*p,t[5]=o*d,t[9]=-r,t[2]=v*r-y,t[6]=_+f*r,t[10]=o*l}else if(e.order==="ZXY"){let f=l*d,v=l*p,y=c*d,_=c*p;t[0]=f-_*r,t[4]=-o*p,t[8]=y+v*r,t[1]=v+y*r,t[5]=o*d,t[9]=_-f*r,t[2]=-o*c,t[6]=r,t[10]=o*l}else if(e.order==="ZYX"){let f=o*d,v=o*p,y=r*d,_=r*p;t[0]=l*d,t[4]=y*c-v,t[8]=f*c+_,t[1]=l*p,t[5]=_*c+f,t[9]=v*c-y,t[2]=-c,t[6]=r*l,t[10]=o*l}else if(e.order==="YZX"){let f=o*l,v=o*c,y=r*l,_=r*c;t[0]=l*d,t[4]=_-f*p,t[8]=y*p+v,t[1]=p,t[5]=o*d,t[9]=-r*d,t[2]=-c*d,t[6]=v*p+y,t[10]=f-_*p}else if(e.order==="XZY"){let f=o*l,v=o*c,y=r*l,_=r*c;t[0]=l*d,t[4]=-p,t[8]=c*d,t[1]=f*p+_,t[5]=o*d,t[9]=v*p-y,t[2]=y*p-v,t[6]=r*d,t[10]=_*p+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(fm,e,mm)}lookAt(e,t,n){let s=this.elements;return Hn.subVectors(e,t),Hn.lengthSq()===0&&(Hn.z=1),Hn.normalize(),ji.crossVectors(n,Hn),ji.lengthSq()===0&&(Math.abs(n.z)===1?Hn.x+=1e-4:Hn.z+=1e-4,Hn.normalize(),ji.crossVectors(n,Hn)),ji.normalize(),xr.crossVectors(Hn,ji),s[0]=ji.x,s[4]=xr.x,s[8]=Hn.x,s[1]=ji.y,s[5]=xr.y,s[9]=Hn.y,s[2]=ji.z,s[6]=xr.z,s[10]=Hn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,a=this.elements,o=n[0],r=n[4],l=n[8],c=n[12],d=n[1],p=n[5],f=n[9],v=n[13],y=n[2],_=n[6],m=n[10],h=n[14],k=n[3],z=n[7],w=n[11],H=n[15],D=s[0],P=s[4],I=s[8],b=s[12],M=s[1],C=s[5],B=s[9],N=s[13],J=s[2],ue=s[6],G=s[10],q=s[14],O=s[3],Ue=s[7],ae=s[11],Ce=s[15];return a[0]=o*D+r*M+l*J+c*O,a[4]=o*P+r*C+l*ue+c*Ue,a[8]=o*I+r*B+l*G+c*ae,a[12]=o*b+r*N+l*q+c*Ce,a[1]=d*D+p*M+f*J+v*O,a[5]=d*P+p*C+f*ue+v*Ue,a[9]=d*I+p*B+f*G+v*ae,a[13]=d*b+p*N+f*q+v*Ce,a[2]=y*D+_*M+m*J+h*O,a[6]=y*P+_*C+m*ue+h*Ue,a[10]=y*I+_*B+m*G+h*ae,a[14]=y*b+_*N+m*q+h*Ce,a[3]=k*D+z*M+w*J+H*O,a[7]=k*P+z*C+w*ue+H*Ue,a[11]=k*I+z*B+w*G+H*ae,a[15]=k*b+z*N+w*q+H*Ce,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],a=e[12],o=e[1],r=e[5],l=e[9],c=e[13],d=e[2],p=e[6],f=e[10],v=e[14],y=e[3],_=e[7],m=e[11],h=e[15];return y*(+a*l*p-s*c*p-a*r*f+n*c*f+s*r*v-n*l*v)+_*(+t*l*v-t*c*f+a*o*f-s*o*v+s*c*d-a*l*d)+m*(+t*c*p-t*r*v-a*o*p+n*o*v+a*r*d-n*c*d)+h*(-s*r*d-t*l*p+t*r*f+s*o*p-n*o*f+n*l*d)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],a=e[3],o=e[4],r=e[5],l=e[6],c=e[7],d=e[8],p=e[9],f=e[10],v=e[11],y=e[12],_=e[13],m=e[14],h=e[15],k=p*m*c-_*f*c+_*l*v-r*m*v-p*l*h+r*f*h,z=y*f*c-d*m*c-y*l*v+o*m*v+d*l*h-o*f*h,w=d*_*c-y*p*c+y*r*v-o*_*v-d*r*h+o*p*h,H=y*p*l-d*_*l-y*r*f+o*_*f+d*r*m-o*p*m,D=t*k+n*z+s*w+a*H;if(D===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let P=1/D;return e[0]=k*P,e[1]=(_*f*a-p*m*a-_*s*v+n*m*v+p*s*h-n*f*h)*P,e[2]=(r*m*a-_*l*a+_*s*c-n*m*c-r*s*h+n*l*h)*P,e[3]=(p*l*a-r*f*a-p*s*c+n*f*c+r*s*v-n*l*v)*P,e[4]=z*P,e[5]=(d*m*a-y*f*a+y*s*v-t*m*v-d*s*h+t*f*h)*P,e[6]=(y*l*a-o*m*a-y*s*c+t*m*c+o*s*h-t*l*h)*P,e[7]=(o*f*a-d*l*a+d*s*c-t*f*c-o*s*v+t*l*v)*P,e[8]=w*P,e[9]=(y*p*a-d*_*a-y*n*v+t*_*v+d*n*h-t*p*h)*P,e[10]=(o*_*a-y*r*a+y*n*c-t*_*c-o*n*h+t*r*h)*P,e[11]=(d*r*a-o*p*a-d*n*c+t*p*c+o*n*v-t*r*v)*P,e[12]=H*P,e[13]=(d*_*s-y*p*s+y*n*f-t*_*f-d*n*m+t*p*m)*P,e[14]=(y*r*s-o*_*s-y*n*l+t*_*l+o*n*m-t*r*m)*P,e[15]=(o*p*s-d*r*s+d*n*l-t*p*l-o*n*f+t*r*f)*P,this}scale(e){let t=this.elements,n=e.x,s=e.y,a=e.z;return t[0]*=n,t[4]*=s,t[8]*=a,t[1]*=n,t[5]*=s,t[9]*=a,t[2]*=n,t[6]*=s,t[10]*=a,t[3]*=n,t[7]*=s,t[11]*=a,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),a=1-n,o=e.x,r=e.y,l=e.z,c=a*o,d=a*r;return this.set(c*o+n,c*r-s*l,c*l+s*r,0,c*r+s*l,d*r+n,d*l-s*o,0,c*l-s*r,d*l+s*o,a*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,a,o){return this.set(1,n,a,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,a=t._x,o=t._y,r=t._z,l=t._w,c=a+a,d=o+o,p=r+r,f=a*c,v=a*d,y=a*p,_=o*d,m=o*p,h=r*p,k=l*c,z=l*d,w=l*p,H=n.x,D=n.y,P=n.z;return s[0]=(1-(_+h))*H,s[1]=(v+w)*H,s[2]=(y-z)*H,s[3]=0,s[4]=(v-w)*D,s[5]=(1-(f+h))*D,s[6]=(m+k)*D,s[7]=0,s[8]=(y+z)*P,s[9]=(m-k)*P,s[10]=(1-(f+_))*P,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,a=Zs.set(s[0],s[1],s[2]).length(),o=Zs.set(s[4],s[5],s[6]).length(),r=Zs.set(s[8],s[9],s[10]).length();this.determinant()<0&&(a=-a),e.x=s[12],e.y=s[13],e.z=s[14],li.copy(this);let c=1/a,d=1/o,p=1/r;return li.elements[0]*=c,li.elements[1]*=c,li.elements[2]*=c,li.elements[4]*=d,li.elements[5]*=d,li.elements[6]*=d,li.elements[8]*=p,li.elements[9]*=p,li.elements[10]*=p,t.setFromRotationMatrix(li),n.x=a,n.y=o,n.z=r,this}makePerspective(e,t,n,s,a,o,r=Li){let l=this.elements,c=2*a/(t-e),d=2*a/(n-s),p=(t+e)/(t-e),f=(n+s)/(n-s),v,y;if(r===Li)v=-(o+a)/(o-a),y=-2*o*a/(o-a);else if(r===Wr)v=-o/(o-a),y=-o*a/(o-a);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+r);return l[0]=c,l[4]=0,l[8]=p,l[12]=0,l[1]=0,l[5]=d,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=v,l[14]=y,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,a,o,r=Li){let l=this.elements,c=1/(t-e),d=1/(n-s),p=1/(o-a),f=(t+e)*c,v=(n+s)*d,y,_;if(r===Li)y=(o+a)*p,_=-2*p;else if(r===Wr)y=a*p,_=-1*p;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+r);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*d,l[9]=0,l[13]=-v,l[2]=0,l[6]=0,l[10]=_,l[14]=-y,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Zs=new ge,li=new Xt,fm=new ge(0,0,0),mm=new ge(1,1,1),ji=new ge,xr=new ge,Hn=new ge,nd=new Xt,id=new yi,Ni=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,a=s[0],o=s[4],r=s[8],l=s[1],c=s[5],d=s[9],p=s[2],f=s[6],v=s[10];switch(t){case"XYZ":this._y=Math.asin(kn(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(-d,v),this._z=Math.atan2(-o,a)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-kn(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(r,v),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-p,a),this._z=0);break;case"ZXY":this._x=Math.asin(kn(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-p,v),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,a));break;case"ZYX":this._y=Math.asin(-kn(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(f,v),this._z=Math.atan2(l,a)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(kn(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-p,a)):(this._x=0,this._y=Math.atan2(r,v));break;case"XZY":this._z=Math.asin(-kn(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(r,a)):(this._x=Math.atan2(-d,v),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return nd.makeRotationFromQuaternion(e),this.setFromRotationMatrix(nd,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return id.setFromEuler(this),this.setFromQuaternion(id,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ni.DEFAULT_ORDER="XYZ";var qa=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},vm=0,sd=new ge,Ys=new yi,zi=new Xt,_r=new ge,Fa=new ge,gm=new ge,ym=new yi,ad=new ge(1,0,0),rd=new ge(0,1,0),od=new ge(0,0,1),ld={type:"added"},xm={type:"removed"},qs={type:"childadded",child:null},el={type:"childremoved",child:null},Qn=class i extends Ki{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:vm++}),this.uuid=ba(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new ge,t=new Ni,n=new yi,s=new ge(1,1,1);function a(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(a),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Xt},normalMatrix:{value:new wt}}),this.matrix=new Xt,this.matrixWorld=new Xt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new qa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ys.setFromAxisAngle(e,t),this.quaternion.multiply(Ys),this}rotateOnWorldAxis(e,t){return Ys.setFromAxisAngle(e,t),this.quaternion.premultiply(Ys),this}rotateX(e){return this.rotateOnAxis(ad,e)}rotateY(e){return this.rotateOnAxis(rd,e)}rotateZ(e){return this.rotateOnAxis(od,e)}translateOnAxis(e,t){return sd.copy(e).applyQuaternion(this.quaternion),this.position.add(sd.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ad,e)}translateY(e){return this.translateOnAxis(rd,e)}translateZ(e){return this.translateOnAxis(od,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(zi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?_r.copy(e):_r.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Fa.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?zi.lookAt(Fa,_r,this.up):zi.lookAt(_r,Fa,this.up),this.quaternion.setFromRotationMatrix(zi),s&&(zi.extractRotation(s.matrixWorld),Ys.setFromRotationMatrix(zi),this.quaternion.premultiply(Ys.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ld),qs.child=e,this.dispatchEvent(qs),qs.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(xm),el.child=e,this.dispatchEvent(el),el.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),zi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),zi.multiply(e.parent.matrixWorld)),e.applyMatrix4(zi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ld),qs.child=e,this.dispatchEvent(qs),qs.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let a=0,o=s.length;a<o;a++)s[a].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fa,e,gm),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fa,ym,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let a=0,o=s.length;a<o;a++)s[a].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(r=>({boxInitialized:r.boxInitialized,boxMin:r.box.min.toArray(),boxMax:r.box.max.toArray(),sphereInitialized:r.sphereInitialized,sphereRadius:r.sphere.radius,sphereCenter:r.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function a(r,l){return r[l.uuid]===void 0&&(r[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=a(e.geometries,this.geometry);let r=this.geometry.parameters;if(r!==void 0&&r.shapes!==void 0){let l=r.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){let p=l[c];a(e.shapes,p)}else a(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(a(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let r=[];for(let l=0,c=this.material.length;l<c;l++)r.push(a(e.materials,this.material[l]));s.material=r}else s.material=a(e.materials,this.material);if(this.children.length>0){s.children=[];for(let r=0;r<this.children.length;r++)s.children.push(this.children[r].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let r=0;r<this.animations.length;r++){let l=this.animations[r];s.animations.push(a(e.animations,l))}}if(t){let r=o(e.geometries),l=o(e.materials),c=o(e.textures),d=o(e.images),p=o(e.shapes),f=o(e.skeletons),v=o(e.animations),y=o(e.nodes);r.length>0&&(n.geometries=r),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),d.length>0&&(n.images=d),p.length>0&&(n.shapes=p),f.length>0&&(n.skeletons=f),v.length>0&&(n.animations=v),y.length>0&&(n.nodes=y)}return n.object=s,n;function o(r){let l=[];for(let c in r){let d=r[c];delete d.metadata,l.push(d)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};Qn.DEFAULT_UP=new ge(0,1,0);Qn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Qn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ci=new ge,Ci=new ge,tl=new ge,Ri=new ge,$s=new ge,Ks=new ge,cd=new ge,nl=new ge,il=new ge,sl=new ge,al=new Yt,rl=new Yt,ol=new Yt,ys=class i{constructor(e=new ge,t=new ge,n=new ge){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),ci.subVectors(e,t),s.cross(ci);let a=s.lengthSq();return a>0?s.multiplyScalar(1/Math.sqrt(a)):s.set(0,0,0)}static getBarycoord(e,t,n,s,a){ci.subVectors(s,t),Ci.subVectors(n,t),tl.subVectors(e,t);let o=ci.dot(ci),r=ci.dot(Ci),l=ci.dot(tl),c=Ci.dot(Ci),d=Ci.dot(tl),p=o*c-r*r;if(p===0)return a.set(0,0,0),null;let f=1/p,v=(c*l-r*d)*f,y=(o*d-r*l)*f;return a.set(1-v-y,y,v)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Ri)===null?!1:Ri.x>=0&&Ri.y>=0&&Ri.x+Ri.y<=1}static getInterpolation(e,t,n,s,a,o,r,l){return this.getBarycoord(e,t,n,s,Ri)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(a,Ri.x),l.addScaledVector(o,Ri.y),l.addScaledVector(r,Ri.z),l)}static getInterpolatedAttribute(e,t,n,s,a,o){return al.setScalar(0),rl.setScalar(0),ol.setScalar(0),al.fromBufferAttribute(e,t),rl.fromBufferAttribute(e,n),ol.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(al,a.x),o.addScaledVector(rl,a.y),o.addScaledVector(ol,a.z),o}static isFrontFacing(e,t,n,s){return ci.subVectors(n,t),Ci.subVectors(e,t),ci.cross(Ci).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ci.subVectors(this.c,this.b),Ci.subVectors(this.a,this.b),ci.cross(Ci).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,a){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,a)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,a=this.c,o,r;$s.subVectors(s,n),Ks.subVectors(a,n),nl.subVectors(e,n);let l=$s.dot(nl),c=Ks.dot(nl);if(l<=0&&c<=0)return t.copy(n);il.subVectors(e,s);let d=$s.dot(il),p=Ks.dot(il);if(d>=0&&p<=d)return t.copy(s);let f=l*p-d*c;if(f<=0&&l>=0&&d<=0)return o=l/(l-d),t.copy(n).addScaledVector($s,o);sl.subVectors(e,a);let v=$s.dot(sl),y=Ks.dot(sl);if(y>=0&&v<=y)return t.copy(a);let _=v*c-l*y;if(_<=0&&c>=0&&y<=0)return r=c/(c-y),t.copy(n).addScaledVector(Ks,r);let m=d*y-v*p;if(m<=0&&p-d>=0&&v-y>=0)return cd.subVectors(a,s),r=(p-d)/(p-d+(v-y)),t.copy(s).addScaledVector(cd,r);let h=1/(m+_+f);return o=_*h,r=f*h,t.copy(n).addScaledVector($s,o).addScaledVector(Ks,r)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},rh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Wi={h:0,s:0,l:0},Mr={h:0,s:0,l:0};function ll(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Ct=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ln){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,It.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=It.workingColorSpace){return this.r=e,this.g=t,this.b=n,It.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=It.workingColorSpace){if(e=Gc(e,1),t=kn(t,0,1),n=kn(n,0,1),t===0)this.r=this.g=this.b=n;else{let a=n<=.5?n*(1+t):n+t-n*t,o=2*n-a;this.r=ll(o,a,e+1/3),this.g=ll(o,a,e),this.b=ll(o,a,e-1/3)}return It.toWorkingColorSpace(this,s),this}setStyle(e,t=Ln){function n(a){a!==void 0&&parseFloat(a)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let a,o=s[1],r=s[2];switch(o){case"rgb":case"rgba":if(a=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(r))return n(a[4]),this.setRGB(Math.min(255,parseInt(a[1],10))/255,Math.min(255,parseInt(a[2],10))/255,Math.min(255,parseInt(a[3],10))/255,t);if(a=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(r))return n(a[4]),this.setRGB(Math.min(100,parseInt(a[1],10))/100,Math.min(100,parseInt(a[2],10))/100,Math.min(100,parseInt(a[3],10))/100,t);break;case"hsl":case"hsla":if(a=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(r))return n(a[4]),this.setHSL(parseFloat(a[1])/360,parseFloat(a[2])/100,parseFloat(a[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let a=s[1],o=a.length;if(o===3)return this.setRGB(parseInt(a.charAt(0),16)/15,parseInt(a.charAt(1),16)/15,parseInt(a.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(a,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ln){let n=rh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Di(e.r),this.g=Di(e.g),this.b=Di(e.b),this}copyLinearToSRGB(e){return this.r=la(e.r),this.g=la(e.g),this.b=la(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ln){return It.fromWorkingColorSpace(En.copy(this),e),Math.round(kn(En.r*255,0,255))*65536+Math.round(kn(En.g*255,0,255))*256+Math.round(kn(En.b*255,0,255))}getHexString(e=Ln){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=It.workingColorSpace){It.fromWorkingColorSpace(En.copy(this),t);let n=En.r,s=En.g,a=En.b,o=Math.max(n,s,a),r=Math.min(n,s,a),l,c,d=(r+o)/2;if(r===o)l=0,c=0;else{let p=o-r;switch(c=d<=.5?p/(o+r):p/(2-o-r),o){case n:l=(s-a)/p+(s<a?6:0);break;case s:l=(a-n)/p+2;break;case a:l=(n-s)/p+4;break}l/=6}return e.h=l,e.s=c,e.l=d,e}getRGB(e,t=It.workingColorSpace){return It.fromWorkingColorSpace(En.copy(this),t),e.r=En.r,e.g=En.g,e.b=En.b,e}getStyle(e=Ln){It.fromWorkingColorSpace(En.copy(this),e);let t=En.r,n=En.g,s=En.b;return e!==Ln?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Wi),this.setHSL(Wi.h+e,Wi.s+t,Wi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Wi),e.getHSL(Mr);let n=ja(Wi.h,Mr.h,t),s=ja(Wi.s,Mr.s,t),a=ja(Wi.l,Mr.l,t);return this.setHSL(n,s,a),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,a=e.elements;return this.r=a[0]*t+a[3]*n+a[6]*s,this.g=a[1]*t+a[4]*n+a[7]*s,this.b=a[2]*t+a[5]*n+a[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},En=new Ct;Ct.NAMES=rh;var _m=0,Ss=class extends Ki{static get type(){return"Material"}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:_m++}),this.uuid=ba(),this.name="",this.blending=ra,this.side=$i,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=yl,this.blendDst=xl,this.blendEquation=gs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ct(0,0,0),this.blendAlpha=0,this.depthFunc=ua,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Wu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Hs,this.stencilZFail=Hs,this.stencilZPass=Hs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ra&&(n.blending=this.blending),this.side!==$i&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==yl&&(n.blendSrc=this.blendSrc),this.blendDst!==xl&&(n.blendDst=this.blendDst),this.blendEquation!==gs&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ua&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Wu&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Hs&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Hs&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Hs&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(a){let o=[];for(let r in a){let l=a[r];delete l.metadata,o.push(l)}return o}if(t){let a=s(e.textures),o=s(e.images);a.length>0&&(n.textures=a),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let a=0;a!==s;++a)n[a]=t[a].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},qr=class extends Ss{static get type(){return"MeshBasicMaterial"}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new Ct(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ni,this.combine=Xd,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var an=new ge,br=new Ft,Kt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Xu,this.updateRanges=[],this.gpuType=gi,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,a=this.itemSize;s<a;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)br.fromBufferAttribute(this,t),br.applyMatrix3(e),this.setXY(t,br.x,br.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)an.fromBufferAttribute(this,t),an.applyMatrix3(e),this.setXYZ(t,an.x,an.y,an.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)an.fromBufferAttribute(this,t),an.applyMatrix4(e),this.setXYZ(t,an.x,an.y,an.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)an.fromBufferAttribute(this,t),an.applyNormalMatrix(e),this.setXYZ(t,an.x,an.y,an.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)an.fromBufferAttribute(this,t),an.transformDirection(e),this.setXYZ(t,an.x,an.y,an.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=ia(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Tn(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ia(t,this.array)),t}setX(e,t){return this.normalized&&(t=Tn(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ia(t,this.array)),t}setY(e,t){return this.normalized&&(t=Tn(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ia(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Tn(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ia(t,this.array)),t}setW(e,t){return this.normalized&&(t=Tn(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Tn(t,this.array),n=Tn(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=Tn(t,this.array),n=Tn(n,this.array),s=Tn(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,a){return e*=this.itemSize,this.normalized&&(t=Tn(t,this.array),n=Tn(n,this.array),s=Tn(s,this.array),a=Tn(a,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=a,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Xu&&(e.usage=this.usage),e}};var $r=class extends Kt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Kr=class extends Kt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Ui=class extends Kt{constructor(e,t,n){super(new Float32Array(e),t,n)}},Mm=0,Jn=new Xt,cl=new Qn,Js=new ge,Gn=new Fi,Na=new Fi,pn=new ge,ei=class i extends Ki{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Mm++}),this.uuid=ba(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(ah(e)?Kr:$r)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let a=new wt().getNormalMatrix(e);n.applyNormalMatrix(a),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Jn.makeRotationFromQuaternion(e),this.applyMatrix4(Jn),this}rotateX(e){return Jn.makeRotationX(e),this.applyMatrix4(Jn),this}rotateY(e){return Jn.makeRotationY(e),this.applyMatrix4(Jn),this}rotateZ(e){return Jn.makeRotationZ(e),this.applyMatrix4(Jn),this}translate(e,t,n){return Jn.makeTranslation(e,t,n),this.applyMatrix4(Jn),this}scale(e,t,n){return Jn.makeScale(e,t,n),this.applyMatrix4(Jn),this}lookAt(e){return cl.lookAt(e),cl.updateMatrix(),this.applyMatrix4(cl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Js).negate(),this.translate(Js.x,Js.y,Js.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,a=e.length;s<a;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Ui(n,3))}else{for(let n=0,s=t.count;n<s;n++){let a=e[n];t.setXYZ(n,a.x,a.y,a.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Fi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new ge(-1/0,-1/0,-1/0),new ge(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let a=t[n];Gn.setFromBufferAttribute(a),this.morphTargetsRelative?(pn.addVectors(this.boundingBox.min,Gn.min),this.boundingBox.expandByPoint(pn),pn.addVectors(this.boundingBox.max,Gn.max),this.boundingBox.expandByPoint(pn)):(this.boundingBox.expandByPoint(Gn.min),this.boundingBox.expandByPoint(Gn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ji);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new ge,1/0);return}if(e){let n=this.boundingSphere.center;if(Gn.setFromBufferAttribute(e),t)for(let a=0,o=t.length;a<o;a++){let r=t[a];Na.setFromBufferAttribute(r),this.morphTargetsRelative?(pn.addVectors(Gn.min,Na.min),Gn.expandByPoint(pn),pn.addVectors(Gn.max,Na.max),Gn.expandByPoint(pn)):(Gn.expandByPoint(Na.min),Gn.expandByPoint(Na.max))}Gn.getCenter(n);let s=0;for(let a=0,o=e.count;a<o;a++)pn.fromBufferAttribute(e,a),s=Math.max(s,n.distanceToSquared(pn));if(t)for(let a=0,o=t.length;a<o;a++){let r=t[a],l=this.morphTargetsRelative;for(let c=0,d=r.count;c<d;c++)pn.fromBufferAttribute(r,c),l&&(Js.fromBufferAttribute(e,c),pn.add(Js)),s=Math.max(s,n.distanceToSquared(pn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,a=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Kt(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),r=[],l=[];for(let I=0;I<n.count;I++)r[I]=new ge,l[I]=new ge;let c=new ge,d=new ge,p=new ge,f=new Ft,v=new Ft,y=new Ft,_=new ge,m=new ge;function h(I,b,M){c.fromBufferAttribute(n,I),d.fromBufferAttribute(n,b),p.fromBufferAttribute(n,M),f.fromBufferAttribute(a,I),v.fromBufferAttribute(a,b),y.fromBufferAttribute(a,M),d.sub(c),p.sub(c),v.sub(f),y.sub(f);let C=1/(v.x*y.y-y.x*v.y);isFinite(C)&&(_.copy(d).multiplyScalar(y.y).addScaledVector(p,-v.y).multiplyScalar(C),m.copy(p).multiplyScalar(v.x).addScaledVector(d,-y.x).multiplyScalar(C),r[I].add(_),r[b].add(_),r[M].add(_),l[I].add(m),l[b].add(m),l[M].add(m))}let k=this.groups;k.length===0&&(k=[{start:0,count:e.count}]);for(let I=0,b=k.length;I<b;++I){let M=k[I],C=M.start,B=M.count;for(let N=C,J=C+B;N<J;N+=3)h(e.getX(N+0),e.getX(N+1),e.getX(N+2))}let z=new ge,w=new ge,H=new ge,D=new ge;function P(I){H.fromBufferAttribute(s,I),D.copy(H);let b=r[I];z.copy(b),z.sub(H.multiplyScalar(H.dot(b))).normalize(),w.crossVectors(D,b);let C=w.dot(l[I])<0?-1:1;o.setXYZW(I,z.x,z.y,z.z,C)}for(let I=0,b=k.length;I<b;++I){let M=k[I],C=M.start,B=M.count;for(let N=C,J=C+B;N<J;N+=3)P(e.getX(N+0)),P(e.getX(N+1)),P(e.getX(N+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Kt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,v=n.count;f<v;f++)n.setXYZ(f,0,0,0);let s=new ge,a=new ge,o=new ge,r=new ge,l=new ge,c=new ge,d=new ge,p=new ge;if(e)for(let f=0,v=e.count;f<v;f+=3){let y=e.getX(f+0),_=e.getX(f+1),m=e.getX(f+2);s.fromBufferAttribute(t,y),a.fromBufferAttribute(t,_),o.fromBufferAttribute(t,m),d.subVectors(o,a),p.subVectors(s,a),d.cross(p),r.fromBufferAttribute(n,y),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,m),r.add(d),l.add(d),c.add(d),n.setXYZ(y,r.x,r.y,r.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,v=t.count;f<v;f+=3)s.fromBufferAttribute(t,f+0),a.fromBufferAttribute(t,f+1),o.fromBufferAttribute(t,f+2),d.subVectors(o,a),p.subVectors(s,a),d.cross(p),n.setXYZ(f+0,d.x,d.y,d.z),n.setXYZ(f+1,d.x,d.y,d.z),n.setXYZ(f+2,d.x,d.y,d.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)pn.fromBufferAttribute(e,t),pn.normalize(),e.setXYZ(t,pn.x,pn.y,pn.z)}toNonIndexed(){function e(r,l){let c=r.array,d=r.itemSize,p=r.normalized,f=new c.constructor(l.length*d),v=0,y=0;for(let _=0,m=l.length;_<m;_++){r.isInterleavedBufferAttribute?v=l[_]*r.data.stride+r.offset:v=l[_]*d;for(let h=0;h<d;h++)f[y++]=c[v++]}return new Kt(f,d,p)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let r in s){let l=s[r],c=e(l,n);t.setAttribute(r,c)}let a=this.morphAttributes;for(let r in a){let l=[],c=a[r];for(let d=0,p=c.length;d<p;d++){let f=c[d],v=e(f,n);l.push(v)}t.morphAttributes[r]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let r=0,l=o.length;r<l;r++){let c=o[r];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},a=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],d=[];for(let p=0,f=c.length;p<f;p++){let v=c[p];d.push(v.toJSON(e.data))}d.length>0&&(s[l]=d,a=!0)}a&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let r=this.boundingSphere;return r!==null&&(e.data.boundingSphere={center:r.center.toArray(),radius:r.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let s=e.attributes;for(let c in s){let d=s[c];this.setAttribute(c,d.clone(t))}let a=e.morphAttributes;for(let c in a){let d=[],p=a[c];for(let f=0,v=p.length;f<v;f++)d.push(p[f].clone(t));this.morphAttributes[c]=d}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,d=o.length;c<d;c++){let p=o[c];this.addGroup(p.start,p.count,p.materialIndex)}let r=e.boundingBox;r!==null&&(this.boundingBox=r.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},ud=new Xt,hs=new Ya,Sr=new Ji,dd=new ge,Er=new ge,wr=new ge,Tr=new ge,ul=new ge,Ar=new ge,hd=new ge,kr=new ge,fn=class extends Qn{constructor(e=new ei,t=new qr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let a=0,o=s.length;a<o;a++){let r=s[a].name||String(a);this.morphTargetInfluences.push(0),this.morphTargetDictionary[r]=a}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,a=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let r=this.morphTargetInfluences;if(a&&r){Ar.set(0,0,0);for(let l=0,c=a.length;l<c;l++){let d=r[l],p=a[l];d!==0&&(ul.fromBufferAttribute(p,e),o?Ar.addScaledVector(ul,d):Ar.addScaledVector(ul.sub(t),d))}t.add(Ar)}return t}raycast(e,t){let n=this.geometry,s=this.material,a=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Sr.copy(n.boundingSphere),Sr.applyMatrix4(a),hs.copy(e.ray).recast(e.near),!(Sr.containsPoint(hs.origin)===!1&&(hs.intersectSphere(Sr,dd)===null||hs.origin.distanceToSquared(dd)>(e.far-e.near)**2))&&(ud.copy(a).invert(),hs.copy(e.ray).applyMatrix4(ud),!(n.boundingBox!==null&&hs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,hs)))}_computeIntersections(e,t,n){let s,a=this.geometry,o=this.material,r=a.index,l=a.attributes.position,c=a.attributes.uv,d=a.attributes.uv1,p=a.attributes.normal,f=a.groups,v=a.drawRange;if(r!==null)if(Array.isArray(o))for(let y=0,_=f.length;y<_;y++){let m=f[y],h=o[m.materialIndex],k=Math.max(m.start,v.start),z=Math.min(r.count,Math.min(m.start+m.count,v.start+v.count));for(let w=k,H=z;w<H;w+=3){let D=r.getX(w),P=r.getX(w+1),I=r.getX(w+2);s=zr(this,h,e,n,c,d,p,D,P,I),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let y=Math.max(0,v.start),_=Math.min(r.count,v.start+v.count);for(let m=y,h=_;m<h;m+=3){let k=r.getX(m),z=r.getX(m+1),w=r.getX(m+2);s=zr(this,o,e,n,c,d,p,k,z,w),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let y=0,_=f.length;y<_;y++){let m=f[y],h=o[m.materialIndex],k=Math.max(m.start,v.start),z=Math.min(l.count,Math.min(m.start+m.count,v.start+v.count));for(let w=k,H=z;w<H;w+=3){let D=w,P=w+1,I=w+2;s=zr(this,h,e,n,c,d,p,D,P,I),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let y=Math.max(0,v.start),_=Math.min(l.count,v.start+v.count);for(let m=y,h=_;m<h;m+=3){let k=m,z=m+1,w=m+2;s=zr(this,o,e,n,c,d,p,k,z,w),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function bm(i,e,t,n,s,a,o,r){let l;if(e.side===Un?l=n.intersectTriangle(o,a,s,!0,r):l=n.intersectTriangle(s,a,o,e.side===$i,r),l===null)return null;kr.copy(r),kr.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(kr);return c<t.near||c>t.far?null:{distance:c,point:kr.clone(),object:i}}function zr(i,e,t,n,s,a,o,r,l,c){i.getVertexPosition(r,Er),i.getVertexPosition(l,wr),i.getVertexPosition(c,Tr);let d=bm(i,e,t,n,Er,wr,Tr,hd);if(d){let p=new ge;ys.getBarycoord(hd,Er,wr,Tr,p),s&&(d.uv=ys.getInterpolatedAttribute(s,r,l,c,p,new Ft)),a&&(d.uv1=ys.getInterpolatedAttribute(a,r,l,c,p,new Ft)),o&&(d.normal=ys.getInterpolatedAttribute(o,r,l,c,p,new ge),d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1));let f={a:r,b:l,c,normal:new ge,materialIndex:0};ys.getNormal(Er,wr,Tr,f.normal),d.face=f,d.barycoord=p}return d}var Es=class i extends ei{constructor(e=1,t=1,n=1,s=1,a=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:a,depthSegments:o};let r=this;s=Math.floor(s),a=Math.floor(a),o=Math.floor(o);let l=[],c=[],d=[],p=[],f=0,v=0;y("z","y","x",-1,-1,n,t,e,o,a,0),y("z","y","x",1,-1,n,t,-e,o,a,1),y("x","z","y",1,1,e,n,t,s,o,2),y("x","z","y",1,-1,e,n,-t,s,o,3),y("x","y","z",1,-1,e,t,n,s,a,4),y("x","y","z",-1,-1,e,t,-n,s,a,5),this.setIndex(l),this.setAttribute("position",new Ui(c,3)),this.setAttribute("normal",new Ui(d,3)),this.setAttribute("uv",new Ui(p,2));function y(_,m,h,k,z,w,H,D,P,I,b){let M=w/P,C=H/I,B=w/2,N=H/2,J=D/2,ue=P+1,G=I+1,q=0,O=0,Ue=new ge;for(let ae=0;ae<G;ae++){let Ce=ae*C-N;for(let Be=0;Be<ue;Be++){let it=Be*M-B;Ue[_]=it*k,Ue[m]=Ce*z,Ue[h]=J,c.push(Ue.x,Ue.y,Ue.z),Ue[_]=0,Ue[m]=0,Ue[h]=D>0?1:-1,d.push(Ue.x,Ue.y,Ue.z),p.push(Be/P),p.push(1-ae/I),q+=1}}for(let ae=0;ae<I;ae++)for(let Ce=0;Ce<P;Ce++){let Be=f+Ce+ue*ae,it=f+Ce+ue*(ae+1),he=f+(Ce+1)+ue*(ae+1),Ae=f+(Ce+1)+ue*ae;l.push(Be,it,Ae),l.push(it,he,Ae),O+=6}r.addGroup(v,O,b),v+=O,f+=q}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function ma(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function An(i){let e={};for(let t=0;t<i.length;t++){let n=ma(i[t]);for(let s in n)e[s]=n[s]}return e}function Sm(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function oh(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:It.workingColorSpace}var Em={clone:ma,merge:An},wm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Tm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,yn=class extends Ss{static get type(){return"ShaderMaterial"}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=wm,this.fragmentShader=Tm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ma(e.uniforms),this.uniformsGroups=Sm(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Jr=class extends Qn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Xt,this.projectionMatrix=new Xt,this.projectionMatrixInverse=new Xt,this.coordinateSystem=Li}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Xi=new ge,pd=new Ft,fd=new Ft,zn=class extends Jr{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Za*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Ga*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Za*2*Math.atan(Math.tan(Ga*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Xi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Xi.x,Xi.y).multiplyScalar(-e/Xi.z),Xi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Xi.x,Xi.y).multiplyScalar(-e/Xi.z)}getViewSize(e,t){return this.getViewBounds(e,pd,fd),t.subVectors(fd,pd)}setViewOffset(e,t,n,s,a,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=a,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Ga*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,a=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;a+=o.offsetX*s/l,t-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let r=this.filmOffset;r!==0&&(a+=e*r/this.getFilmWidth()),this.projectionMatrix.makePerspective(a,a+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Qs=-90,ea=1,oc=class extends Qn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new zn(Qs,ea,e,t);s.layers=this.layers,this.add(s);let a=new zn(Qs,ea,e,t);a.layers=this.layers,this.add(a);let o=new zn(Qs,ea,e,t);o.layers=this.layers,this.add(o);let r=new zn(Qs,ea,e,t);r.layers=this.layers,this.add(r);let l=new zn(Qs,ea,e,t);l.layers=this.layers,this.add(l);let c=new zn(Qs,ea,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,a,o,r,l]=t;for(let c of t)this.remove(c);if(e===Li)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),a.up.set(0,0,-1),a.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),r.up.set(0,1,0),r.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Wr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),a.up.set(0,0,1),a.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),r.up.set(0,-1,0),r.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[a,o,r,l,c,d]=this.children,p=e.getRenderTarget(),f=e.getActiveCubeFace(),v=e.getActiveMipmapLevel(),y=e.xr.enabled;e.xr.enabled=!1;let _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,a),e.setRenderTarget(n,1,s),e.render(t,o),e.setRenderTarget(n,2,s),e.render(t,r),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=_,e.setRenderTarget(n,5,s),e.render(t,d),e.setRenderTarget(p,f,v),e.xr.enabled=y,n.texture.needsPMREMUpdate=!0}},Qr=class extends Xn{constructor(e,t,n,s,a,o,r,l,c,d){e=e!==void 0?e:[],t=t!==void 0?t:da,super(e,t,n,s,a,o,r,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},lc=class extends Cn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Qr(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:jn}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Es(5,5,5),a=new yn({name:"CubemapFromEquirect",uniforms:ma(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Un,blending:Yi});a.uniforms.tEquirect.value=t;let o=new fn(s,a),r=t.minFilter;return t.minFilter===Ms&&(t.minFilter=jn),new oc(1,10,this).update(e,o),t.minFilter=r,o.geometry.dispose(),o.material.dispose(),this}clear(e,t,n,s){let a=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(a)}},dl=new ge,Am=new ge,km=new wt,ui=class{constructor(e=new ge(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=dl.subVectors(n,t).cross(Am.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(dl),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/s;return a<0||a>1?null:t.copy(e.start).addScaledVector(n,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||km.getNormalMatrix(e),s=this.coplanarPoint(dl).applyMatrix4(e),a=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(a),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},ps=new Ji,Cr=new ge,eo=class{constructor(e=new ui,t=new ui,n=new ui,s=new ui,a=new ui,o=new ui){this.planes=[e,t,n,s,a,o]}set(e,t,n,s,a,o){let r=this.planes;return r[0].copy(e),r[1].copy(t),r[2].copy(n),r[3].copy(s),r[4].copy(a),r[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Li){let n=this.planes,s=e.elements,a=s[0],o=s[1],r=s[2],l=s[3],c=s[4],d=s[5],p=s[6],f=s[7],v=s[8],y=s[9],_=s[10],m=s[11],h=s[12],k=s[13],z=s[14],w=s[15];if(n[0].setComponents(l-a,f-c,m-v,w-h).normalize(),n[1].setComponents(l+a,f+c,m+v,w+h).normalize(),n[2].setComponents(l+o,f+d,m+y,w+k).normalize(),n[3].setComponents(l-o,f-d,m-y,w-k).normalize(),n[4].setComponents(l-r,f-p,m-_,w-z).normalize(),t===Li)n[5].setComponents(l+r,f+p,m+_,w+z).normalize();else if(t===Wr)n[5].setComponents(r,p,_,z).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ps.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ps.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ps)}intersectsSprite(e){return ps.center.set(0,0,0),ps.radius=.7071067811865476,ps.applyMatrix4(e.matrixWorld),this.intersectsSphere(ps)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let a=0;a<6;a++)if(t[a].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Cr.x=s.normal.x>0?e.max.x:e.min.x,Cr.y=s.normal.y>0?e.max.y:e.min.y,Cr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Cr)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function lh(){let i=null,e=!1,t=null,n=null;function s(a,o){t(a,o),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(a){t=a},setContext:function(a){i=a}}}function zm(i){let e=new WeakMap;function t(r,l){let c=r.array,d=r.usage,p=c.byteLength,f=i.createBuffer();i.bindBuffer(l,f),i.bufferData(l,c,d),r.onUploadCallback();let v;if(c instanceof Float32Array)v=i.FLOAT;else if(c instanceof Uint16Array)r.isFloat16BufferAttribute?v=i.HALF_FLOAT:v=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)v=i.SHORT;else if(c instanceof Uint32Array)v=i.UNSIGNED_INT;else if(c instanceof Int32Array)v=i.INT;else if(c instanceof Int8Array)v=i.BYTE;else if(c instanceof Uint8Array)v=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)v=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:v,bytesPerElement:c.BYTES_PER_ELEMENT,version:r.version,size:p}}function n(r,l,c){let d=l.array,p=l.updateRanges;if(i.bindBuffer(c,r),p.length===0)i.bufferSubData(c,0,d);else{p.sort((v,y)=>v.start-y.start);let f=0;for(let v=1;v<p.length;v++){let y=p[f],_=p[v];_.start<=y.start+y.count+1?y.count=Math.max(y.count,_.start+_.count-y.start):(++f,p[f]=_)}p.length=f+1;for(let v=0,y=p.length;v<y;v++){let _=p[v];i.bufferSubData(c,_.start*d.BYTES_PER_ELEMENT,d,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(r){return r.isInterleavedBufferAttribute&&(r=r.data),e.get(r)}function a(r){r.isInterleavedBufferAttribute&&(r=r.data);let l=e.get(r);l&&(i.deleteBuffer(l.buffer),e.delete(r))}function o(r,l){if(r.isInterleavedBufferAttribute&&(r=r.data),r.isGLBufferAttribute){let d=e.get(r);(!d||d.version<r.version)&&e.set(r,{buffer:r.buffer,type:r.type,bytesPerElement:r.elementSize,version:r.version});return}let c=e.get(r);if(c===void 0)e.set(r,t(r,l));else if(c.version<r.version){if(c.size!==r.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,r,l),c.version=r.version}}return{get:s,remove:a,update:o}}var va=class i extends ei{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let a=e/2,o=t/2,r=Math.floor(n),l=Math.floor(s),c=r+1,d=l+1,p=e/r,f=t/l,v=[],y=[],_=[],m=[];for(let h=0;h<d;h++){let k=h*f-o;for(let z=0;z<c;z++){let w=z*p-a;y.push(w,-k,0),_.push(0,0,1),m.push(z/r),m.push(1-h/l)}}for(let h=0;h<l;h++)for(let k=0;k<r;k++){let z=k+c*h,w=k+c*(h+1),H=k+1+c*(h+1),D=k+1+c*h;v.push(z,w,D),v.push(w,H,D)}this.setIndex(v),this.setAttribute("position",new Ui(y,3)),this.setAttribute("normal",new Ui(_,3)),this.setAttribute("uv",new Ui(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},Cm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Rm=`#ifdef USE_ALPHAHASH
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
#endif`,Pm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Im=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Lm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Dm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Um=`#ifdef USE_AOMAP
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
#endif`,Fm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Nm=`#ifdef USE_BATCHING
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
#endif`,Om=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Bm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Vm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Hm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Gm=`#ifdef USE_IRIDESCENCE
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
#endif`,jm=`#ifdef USE_BUMPMAP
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
#endif`,Wm=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Xm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Zm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ym=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,qm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,$m=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Km=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Jm=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Qm=`#define PI 3.141592653589793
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
} // validated`,ev=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,tv=`vec3 transformedNormal = objectNormal;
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
#endif`,nv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,iv=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,sv=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,av=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,rv="gl_FragColor = linearToOutputTexel( gl_FragColor );",ov=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,lv=`#ifdef USE_ENVMAP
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
#endif`,cv=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,uv=`#ifdef USE_ENVMAP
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
#endif`,dv=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,hv=`#ifdef USE_ENVMAP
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
#endif`,pv=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fv=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,mv=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,vv=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gv=`#ifdef USE_GRADIENTMAP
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
}`,yv=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,xv=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,_v=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Mv=`uniform bool receiveShadow;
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
#endif`,bv=`#ifdef USE_ENVMAP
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
#endif`,Sv=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ev=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,wv=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Tv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Av=`PhysicalMaterial material;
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
#endif`,kv=`struct PhysicalMaterial {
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
}`,zv=`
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
#endif`,Cv=`#if defined( RE_IndirectDiffuse )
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
#endif`,Rv=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Pv=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Iv=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Lv=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Dv=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Uv=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Fv=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Nv=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Ov=`#if defined( USE_POINTS_UV )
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
#endif`,Bv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Vv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Hv=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Gv=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,jv=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Wv=`#ifdef USE_MORPHTARGETS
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
#endif`,Xv=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Zv=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Yv=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,qv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,$v=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Kv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Jv=`#ifdef USE_NORMALMAP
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
#endif`,Qv=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,eg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,tg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ng=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,ig=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,sg=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,ag=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,rg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,og=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,lg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,cg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ug=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,dg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,hg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,pg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,fg=`float getShadowMask() {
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
}`,mg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,vg=`#ifdef USE_SKINNING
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
#endif`,gg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,yg=`#ifdef USE_SKINNING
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
#endif`,xg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,_g=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Mg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,bg=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Sg=`#ifdef USE_TRANSMISSION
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
#endif`,Eg=`#ifdef USE_TRANSMISSION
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
#endif`,wg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Tg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ag=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,kg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,zg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Cg=`uniform sampler2D t2D;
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
}`,Rg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Pg=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Ig=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Lg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Dg=`#include <common>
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
}`,Ug=`#if DEPTH_PACKING == 3200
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
}`,Fg=`#define DISTANCE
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
}`,Ng=`#define DISTANCE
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
}`,Og=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Bg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Vg=`uniform float scale;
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
}`,Hg=`uniform vec3 diffuse;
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
}`,Gg=`#include <common>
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
}`,jg=`uniform vec3 diffuse;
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
}`,Wg=`#define LAMBERT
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
}`,Xg=`#define LAMBERT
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
}`,Zg=`#define MATCAP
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
}`,Yg=`#define MATCAP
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
}`,qg=`#define NORMAL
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
}`,$g=`#define NORMAL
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
}`,Kg=`#define PHONG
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
}`,Jg=`#define PHONG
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
}`,Qg=`#define STANDARD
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
}`,e0=`#define STANDARD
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
}`,t0=`#define TOON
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
}`,n0=`#define TOON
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
}`,i0=`uniform float size;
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
}`,s0=`uniform vec3 diffuse;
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
}`,a0=`#include <common>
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
}`,r0=`uniform vec3 color;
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
}`,o0=`uniform float rotation;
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
}`,l0=`uniform vec3 diffuse;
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
}`,At={alphahash_fragment:Cm,alphahash_pars_fragment:Rm,alphamap_fragment:Pm,alphamap_pars_fragment:Im,alphatest_fragment:Lm,alphatest_pars_fragment:Dm,aomap_fragment:Um,aomap_pars_fragment:Fm,batching_pars_vertex:Nm,batching_vertex:Om,begin_vertex:Bm,beginnormal_vertex:Vm,bsdfs:Hm,iridescence_fragment:Gm,bumpmap_pars_fragment:jm,clipping_planes_fragment:Wm,clipping_planes_pars_fragment:Xm,clipping_planes_pars_vertex:Zm,clipping_planes_vertex:Ym,color_fragment:qm,color_pars_fragment:$m,color_pars_vertex:Km,color_vertex:Jm,common:Qm,cube_uv_reflection_fragment:ev,defaultnormal_vertex:tv,displacementmap_pars_vertex:nv,displacementmap_vertex:iv,emissivemap_fragment:sv,emissivemap_pars_fragment:av,colorspace_fragment:rv,colorspace_pars_fragment:ov,envmap_fragment:lv,envmap_common_pars_fragment:cv,envmap_pars_fragment:uv,envmap_pars_vertex:dv,envmap_physical_pars_fragment:bv,envmap_vertex:hv,fog_vertex:pv,fog_pars_vertex:fv,fog_fragment:mv,fog_pars_fragment:vv,gradientmap_pars_fragment:gv,lightmap_pars_fragment:yv,lights_lambert_fragment:xv,lights_lambert_pars_fragment:_v,lights_pars_begin:Mv,lights_toon_fragment:Sv,lights_toon_pars_fragment:Ev,lights_phong_fragment:wv,lights_phong_pars_fragment:Tv,lights_physical_fragment:Av,lights_physical_pars_fragment:kv,lights_fragment_begin:zv,lights_fragment_maps:Cv,lights_fragment_end:Rv,logdepthbuf_fragment:Pv,logdepthbuf_pars_fragment:Iv,logdepthbuf_pars_vertex:Lv,logdepthbuf_vertex:Dv,map_fragment:Uv,map_pars_fragment:Fv,map_particle_fragment:Nv,map_particle_pars_fragment:Ov,metalnessmap_fragment:Bv,metalnessmap_pars_fragment:Vv,morphinstance_vertex:Hv,morphcolor_vertex:Gv,morphnormal_vertex:jv,morphtarget_pars_vertex:Wv,morphtarget_vertex:Xv,normal_fragment_begin:Zv,normal_fragment_maps:Yv,normal_pars_fragment:qv,normal_pars_vertex:$v,normal_vertex:Kv,normalmap_pars_fragment:Jv,clearcoat_normal_fragment_begin:Qv,clearcoat_normal_fragment_maps:eg,clearcoat_pars_fragment:tg,iridescence_pars_fragment:ng,opaque_fragment:ig,packing:sg,premultiplied_alpha_fragment:ag,project_vertex:rg,dithering_fragment:og,dithering_pars_fragment:lg,roughnessmap_fragment:cg,roughnessmap_pars_fragment:ug,shadowmap_pars_fragment:dg,shadowmap_pars_vertex:hg,shadowmap_vertex:pg,shadowmask_pars_fragment:fg,skinbase_vertex:mg,skinning_pars_vertex:vg,skinning_vertex:gg,skinnormal_vertex:yg,specularmap_fragment:xg,specularmap_pars_fragment:_g,tonemapping_fragment:Mg,tonemapping_pars_fragment:bg,transmission_fragment:Sg,transmission_pars_fragment:Eg,uv_pars_fragment:wg,uv_pars_vertex:Tg,uv_vertex:Ag,worldpos_vertex:kg,background_vert:zg,background_frag:Cg,backgroundCube_vert:Rg,backgroundCube_frag:Pg,cube_vert:Ig,cube_frag:Lg,depth_vert:Dg,depth_frag:Ug,distanceRGBA_vert:Fg,distanceRGBA_frag:Ng,equirect_vert:Og,equirect_frag:Bg,linedashed_vert:Vg,linedashed_frag:Hg,meshbasic_vert:Gg,meshbasic_frag:jg,meshlambert_vert:Wg,meshlambert_frag:Xg,meshmatcap_vert:Zg,meshmatcap_frag:Yg,meshnormal_vert:qg,meshnormal_frag:$g,meshphong_vert:Kg,meshphong_frag:Jg,meshphysical_vert:Qg,meshphysical_frag:e0,meshtoon_vert:t0,meshtoon_frag:n0,points_vert:i0,points_frag:s0,shadow_vert:a0,shadow_frag:r0,sprite_vert:o0,sprite_frag:l0},Qe={common:{diffuse:{value:new Ct(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new wt},alphaMap:{value:null},alphaMapTransform:{value:new wt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new wt}},envmap:{envMap:{value:null},envMapRotation:{value:new wt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new wt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new wt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new wt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new wt},normalScale:{value:new Ft(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new wt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new wt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new wt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new wt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ct(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ct(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new wt},alphaTest:{value:0},uvTransform:{value:new wt}},sprite:{diffuse:{value:new Ct(16777215)},opacity:{value:1},center:{value:new Ft(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new wt},alphaMap:{value:null},alphaMapTransform:{value:new wt},alphaTest:{value:0}}},vi={basic:{uniforms:An([Qe.common,Qe.specularmap,Qe.envmap,Qe.aomap,Qe.lightmap,Qe.fog]),vertexShader:At.meshbasic_vert,fragmentShader:At.meshbasic_frag},lambert:{uniforms:An([Qe.common,Qe.specularmap,Qe.envmap,Qe.aomap,Qe.lightmap,Qe.emissivemap,Qe.bumpmap,Qe.normalmap,Qe.displacementmap,Qe.fog,Qe.lights,{emissive:{value:new Ct(0)}}]),vertexShader:At.meshlambert_vert,fragmentShader:At.meshlambert_frag},phong:{uniforms:An([Qe.common,Qe.specularmap,Qe.envmap,Qe.aomap,Qe.lightmap,Qe.emissivemap,Qe.bumpmap,Qe.normalmap,Qe.displacementmap,Qe.fog,Qe.lights,{emissive:{value:new Ct(0)},specular:{value:new Ct(1118481)},shininess:{value:30}}]),vertexShader:At.meshphong_vert,fragmentShader:At.meshphong_frag},standard:{uniforms:An([Qe.common,Qe.envmap,Qe.aomap,Qe.lightmap,Qe.emissivemap,Qe.bumpmap,Qe.normalmap,Qe.displacementmap,Qe.roughnessmap,Qe.metalnessmap,Qe.fog,Qe.lights,{emissive:{value:new Ct(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:At.meshphysical_vert,fragmentShader:At.meshphysical_frag},toon:{uniforms:An([Qe.common,Qe.aomap,Qe.lightmap,Qe.emissivemap,Qe.bumpmap,Qe.normalmap,Qe.displacementmap,Qe.gradientmap,Qe.fog,Qe.lights,{emissive:{value:new Ct(0)}}]),vertexShader:At.meshtoon_vert,fragmentShader:At.meshtoon_frag},matcap:{uniforms:An([Qe.common,Qe.bumpmap,Qe.normalmap,Qe.displacementmap,Qe.fog,{matcap:{value:null}}]),vertexShader:At.meshmatcap_vert,fragmentShader:At.meshmatcap_frag},points:{uniforms:An([Qe.points,Qe.fog]),vertexShader:At.points_vert,fragmentShader:At.points_frag},dashed:{uniforms:An([Qe.common,Qe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:At.linedashed_vert,fragmentShader:At.linedashed_frag},depth:{uniforms:An([Qe.common,Qe.displacementmap]),vertexShader:At.depth_vert,fragmentShader:At.depth_frag},normal:{uniforms:An([Qe.common,Qe.bumpmap,Qe.normalmap,Qe.displacementmap,{opacity:{value:1}}]),vertexShader:At.meshnormal_vert,fragmentShader:At.meshnormal_frag},sprite:{uniforms:An([Qe.sprite,Qe.fog]),vertexShader:At.sprite_vert,fragmentShader:At.sprite_frag},background:{uniforms:{uvTransform:{value:new wt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:At.background_vert,fragmentShader:At.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new wt}},vertexShader:At.backgroundCube_vert,fragmentShader:At.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:At.cube_vert,fragmentShader:At.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:At.equirect_vert,fragmentShader:At.equirect_frag},distanceRGBA:{uniforms:An([Qe.common,Qe.displacementmap,{referencePosition:{value:new ge},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:At.distanceRGBA_vert,fragmentShader:At.distanceRGBA_frag},shadow:{uniforms:An([Qe.lights,Qe.fog,{color:{value:new Ct(0)},opacity:{value:1}}]),vertexShader:At.shadow_vert,fragmentShader:At.shadow_frag}};vi.physical={uniforms:An([vi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new wt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new wt},clearcoatNormalScale:{value:new Ft(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new wt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new wt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new wt},sheen:{value:0},sheenColor:{value:new Ct(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new wt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new wt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new wt},transmissionSamplerSize:{value:new Ft},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new wt},attenuationDistance:{value:0},attenuationColor:{value:new Ct(0)},specularColor:{value:new Ct(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new wt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new wt},anisotropyVector:{value:new Ft},anisotropyMap:{value:null},anisotropyMapTransform:{value:new wt}}]),vertexShader:At.meshphysical_vert,fragmentShader:At.meshphysical_frag};var Rr={r:0,b:0,g:0},fs=new Ni,c0=new Xt;function u0(i,e,t,n,s,a,o){let r=new Ct(0),l=a===!0?0:1,c,d,p=null,f=0,v=null;function y(k){let z=k.isScene===!0?k.background:null;return z&&z.isTexture&&(z=(k.backgroundBlurriness>0?t:e).get(z)),z}function _(k){let z=!1,w=y(k);w===null?h(r,l):w&&w.isColor&&(h(w,1),z=!0);let H=i.xr.getEnvironmentBlendMode();H==="additive"?n.buffers.color.setClear(0,0,0,1,o):H==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||z)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(k,z){let w=y(z);w&&(w.isCubeTexture||w.mapping===uo)?(d===void 0&&(d=new fn(new Es(1,1,1),new yn({name:"BackgroundCubeMaterial",uniforms:ma(vi.backgroundCube.uniforms),vertexShader:vi.backgroundCube.vertexShader,fragmentShader:vi.backgroundCube.fragmentShader,side:Un,depthTest:!1,depthWrite:!1,fog:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(H,D,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),fs.copy(z.backgroundRotation),fs.x*=-1,fs.y*=-1,fs.z*=-1,w.isCubeTexture&&w.isRenderTargetTexture===!1&&(fs.y*=-1,fs.z*=-1),d.material.uniforms.envMap.value=w,d.material.uniforms.flipEnvMap.value=w.isCubeTexture&&w.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=z.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=z.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(c0.makeRotationFromEuler(fs)),d.material.toneMapped=It.getTransfer(w.colorSpace)!==Vt,(p!==w||f!==w.version||v!==i.toneMapping)&&(d.material.needsUpdate=!0,p=w,f=w.version,v=i.toneMapping),d.layers.enableAll(),k.unshift(d,d.geometry,d.material,0,0,null)):w&&w.isTexture&&(c===void 0&&(c=new fn(new va(2,2),new yn({name:"BackgroundMaterial",uniforms:ma(vi.background.uniforms),vertexShader:vi.background.vertexShader,fragmentShader:vi.background.fragmentShader,side:$i,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=w,c.material.uniforms.backgroundIntensity.value=z.backgroundIntensity,c.material.toneMapped=It.getTransfer(w.colorSpace)!==Vt,w.matrixAutoUpdate===!0&&w.updateMatrix(),c.material.uniforms.uvTransform.value.copy(w.matrix),(p!==w||f!==w.version||v!==i.toneMapping)&&(c.material.needsUpdate=!0,p=w,f=w.version,v=i.toneMapping),c.layers.enableAll(),k.unshift(c,c.geometry,c.material,0,0,null))}function h(k,z){k.getRGB(Rr,oh(i)),n.buffers.color.setClear(Rr.r,Rr.g,Rr.b,z,o)}return{getClearColor:function(){return r},setClearColor:function(k,z=1){r.set(k),l=z,h(r,l)},getClearAlpha:function(){return l},setClearAlpha:function(k){l=k,h(r,l)},render:_,addToRenderList:m}}function d0(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),a=s,o=!1;function r(M,C,B,N,J){let ue=!1,G=p(N,B,C);a!==G&&(a=G,c(a.object)),ue=v(M,N,B,J),ue&&y(M,N,B,J),J!==null&&e.update(J,i.ELEMENT_ARRAY_BUFFER),(ue||o)&&(o=!1,w(M,C,B,N),J!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(J).buffer))}function l(){return i.createVertexArray()}function c(M){return i.bindVertexArray(M)}function d(M){return i.deleteVertexArray(M)}function p(M,C,B){let N=B.wireframe===!0,J=n[M.id];J===void 0&&(J={},n[M.id]=J);let ue=J[C.id];ue===void 0&&(ue={},J[C.id]=ue);let G=ue[N];return G===void 0&&(G=f(l()),ue[N]=G),G}function f(M){let C=[],B=[],N=[];for(let J=0;J<t;J++)C[J]=0,B[J]=0,N[J]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:B,attributeDivisors:N,object:M,attributes:{},index:null}}function v(M,C,B,N){let J=a.attributes,ue=C.attributes,G=0,q=B.getAttributes();for(let O in q)if(q[O].location>=0){let ae=J[O],Ce=ue[O];if(Ce===void 0&&(O==="instanceMatrix"&&M.instanceMatrix&&(Ce=M.instanceMatrix),O==="instanceColor"&&M.instanceColor&&(Ce=M.instanceColor)),ae===void 0||ae.attribute!==Ce||Ce&&ae.data!==Ce.data)return!0;G++}return a.attributesNum!==G||a.index!==N}function y(M,C,B,N){let J={},ue=C.attributes,G=0,q=B.getAttributes();for(let O in q)if(q[O].location>=0){let ae=ue[O];ae===void 0&&(O==="instanceMatrix"&&M.instanceMatrix&&(ae=M.instanceMatrix),O==="instanceColor"&&M.instanceColor&&(ae=M.instanceColor));let Ce={};Ce.attribute=ae,ae&&ae.data&&(Ce.data=ae.data),J[O]=Ce,G++}a.attributes=J,a.attributesNum=G,a.index=N}function _(){let M=a.newAttributes;for(let C=0,B=M.length;C<B;C++)M[C]=0}function m(M){h(M,0)}function h(M,C){let B=a.newAttributes,N=a.enabledAttributes,J=a.attributeDivisors;B[M]=1,N[M]===0&&(i.enableVertexAttribArray(M),N[M]=1),J[M]!==C&&(i.vertexAttribDivisor(M,C),J[M]=C)}function k(){let M=a.newAttributes,C=a.enabledAttributes;for(let B=0,N=C.length;B<N;B++)C[B]!==M[B]&&(i.disableVertexAttribArray(B),C[B]=0)}function z(M,C,B,N,J,ue,G){G===!0?i.vertexAttribIPointer(M,C,B,J,ue):i.vertexAttribPointer(M,C,B,N,J,ue)}function w(M,C,B,N){_();let J=N.attributes,ue=B.getAttributes(),G=C.defaultAttributeValues;for(let q in ue){let O=ue[q];if(O.location>=0){let Ue=J[q];if(Ue===void 0&&(q==="instanceMatrix"&&M.instanceMatrix&&(Ue=M.instanceMatrix),q==="instanceColor"&&M.instanceColor&&(Ue=M.instanceColor)),Ue!==void 0){let ae=Ue.normalized,Ce=Ue.itemSize,Be=e.get(Ue);if(Be===void 0)continue;let it=Be.buffer,he=Be.type,Ae=Be.bytesPerElement,Ee=he===i.INT||he===i.UNSIGNED_INT||Ue.gpuType===Uc;if(Ue.isInterleavedBufferAttribute){let De=Ue.data,je=De.stride,Je=Ue.offset;if(De.isInstancedInterleavedBuffer){for(let He=0;He<O.locationSize;He++)h(O.location+He,De.meshPerAttribute);M.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=De.meshPerAttribute*De.count)}else for(let He=0;He<O.locationSize;He++)m(O.location+He);i.bindBuffer(i.ARRAY_BUFFER,it);for(let He=0;He<O.locationSize;He++)z(O.location+He,Ce/O.locationSize,he,ae,je*Ae,(Je+Ce/O.locationSize*He)*Ae,Ee)}else{if(Ue.isInstancedBufferAttribute){for(let De=0;De<O.locationSize;De++)h(O.location+De,Ue.meshPerAttribute);M.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=Ue.meshPerAttribute*Ue.count)}else for(let De=0;De<O.locationSize;De++)m(O.location+De);i.bindBuffer(i.ARRAY_BUFFER,it);for(let De=0;De<O.locationSize;De++)z(O.location+De,Ce/O.locationSize,he,ae,Ce*Ae,Ce/O.locationSize*De*Ae,Ee)}}else if(G!==void 0){let ae=G[q];if(ae!==void 0)switch(ae.length){case 2:i.vertexAttrib2fv(O.location,ae);break;case 3:i.vertexAttrib3fv(O.location,ae);break;case 4:i.vertexAttrib4fv(O.location,ae);break;default:i.vertexAttrib1fv(O.location,ae)}}}}k()}function H(){I();for(let M in n){let C=n[M];for(let B in C){let N=C[B];for(let J in N)d(N[J].object),delete N[J];delete C[B]}delete n[M]}}function D(M){if(n[M.id]===void 0)return;let C=n[M.id];for(let B in C){let N=C[B];for(let J in N)d(N[J].object),delete N[J];delete C[B]}delete n[M.id]}function P(M){for(let C in n){let B=n[C];if(B[M.id]===void 0)continue;let N=B[M.id];for(let J in N)d(N[J].object),delete N[J];delete B[M.id]}}function I(){b(),o=!0,a!==s&&(a=s,c(a.object))}function b(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:r,reset:I,resetDefaultState:b,dispose:H,releaseStatesOfGeometry:D,releaseStatesOfProgram:P,initAttributes:_,enableAttribute:m,disableUnusedAttributes:k}}function h0(i,e,t){let n;function s(c){n=c}function a(c,d){i.drawArrays(n,c,d),t.update(d,n,1)}function o(c,d,p){p!==0&&(i.drawArraysInstanced(n,c,d,p),t.update(d,n,p))}function r(c,d,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,d,0,p);let v=0;for(let y=0;y<p;y++)v+=d[y];t.update(v,n,1)}function l(c,d,p,f){if(p===0)return;let v=e.get("WEBGL_multi_draw");if(v===null)for(let y=0;y<c.length;y++)o(c[y],d[y],f[y]);else{v.multiDrawArraysInstancedWEBGL(n,c,0,d,0,f,0,p);let y=0;for(let _=0;_<p;_++)y+=d[_]*f[_];t.update(y,n,1)}}this.setMode=s,this.render=a,this.renderInstances=o,this.renderMultiDraw=r,this.renderMultiDrawInstances=l}function p0(i,e,t,n){let s;function a(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let P=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(P.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(P){return!(P!==Dn&&n.convert(P)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function r(P){let I=P===As&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(P!==Wn&&n.convert(P)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&P!==gi&&!I)}function l(P){if(P==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";P="mediump"}return P==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",d=l(c);d!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);let p=t.logarithmicDepthBuffer===!0,f=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),v=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),h=i.getParameter(i.MAX_VERTEX_ATTRIBS),k=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),z=i.getParameter(i.MAX_VARYING_VECTORS),w=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),H=y>0,D=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:r,precision:c,logarithmicDepthBuffer:p,reverseDepthBuffer:f,maxTextures:v,maxVertexTextures:y,maxTextureSize:_,maxCubemapSize:m,maxAttributes:h,maxVertexUniforms:k,maxVaryings:z,maxFragmentUniforms:w,vertexTextures:H,maxSamples:D}}function f0(i){let e=this,t=null,n=0,s=!1,a=!1,o=new ui,r=new wt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(p,f){let v=p.length!==0||f||n!==0||s;return s=f,n=p.length,v},this.beginShadows=function(){a=!0,d(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(p,f){t=d(p,f,0)},this.setState=function(p,f,v){let y=p.clippingPlanes,_=p.clipIntersection,m=p.clipShadows,h=i.get(p);if(!s||y===null||y.length===0||a&&!m)a?d(null):c();else{let k=a?0:n,z=k*4,w=h.clippingState||null;l.value=w,w=d(y,f,z,v);for(let H=0;H!==z;++H)w[H]=t[H];h.clippingState=w,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=k}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function d(p,f,v,y){let _=p!==null?p.length:0,m=null;if(_!==0){if(m=l.value,y!==!0||m===null){let h=v+_*4,k=f.matrixWorldInverse;r.getNormalMatrix(k),(m===null||m.length<h)&&(m=new Float32Array(h));for(let z=0,w=v;z!==_;++z,w+=4)o.copy(p[z]).applyMatrix4(k,r),o.normal.toArray(m,w),m[w+3]=o.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,m}}function m0(i){let e=new WeakMap;function t(o,r){return r===Al?o.mapping=da:r===kl&&(o.mapping=ha),o}function n(o){if(o&&o.isTexture){let r=o.mapping;if(r===Al||r===kl)if(e.has(o)){let l=e.get(o).texture;return t(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new lc(l.height);return c.fromEquirectangularTexture(i,o),e.set(o,c),o.addEventListener("dispose",s),t(c.texture,o.mapping)}else return null}}return o}function s(o){let r=o.target;r.removeEventListener("dispose",s);let l=e.get(r);l!==void 0&&(e.delete(r),l.dispose())}function a(){e=new WeakMap}return{get:n,dispose:a}}var ga=class extends Jr{constructor(e=-1,t=1,n=1,s=-1,a=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=a,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,a,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=a,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,a=n-e,o=n+e,r=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;a+=c*this.view.offsetX,o=a+c*this.view.width,r-=d*this.view.offsetY,l=r-d*this.view.height}this.projectionMatrix.makeOrthographic(a,o,r,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},sa=4,md=[.125,.215,.35,.446,.526,.582],xs=20,hl=new ga,vd=new Ct,pl=null,fl=0,ml=0,vl=!1,vs=(1+Math.sqrt(5))/2,ta=1/vs,gd=[new ge(-vs,ta,0),new ge(vs,ta,0),new ge(-ta,0,vs),new ge(ta,0,vs),new ge(0,vs,-ta),new ge(0,vs,ta),new ge(-1,1,-1),new ge(1,1,-1),new ge(-1,1,1),new ge(1,1,1)],to=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100){pl=this._renderer.getRenderTarget(),fl=this._renderer.getActiveCubeFace(),ml=this._renderer.getActiveMipmapLevel(),vl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let a=this._allocateTargets();return a.depthBuffer=!0,this._sceneToCubeUV(e,n,s,a),t>0&&this._blur(a,0,0,t),this._applyPMREM(a),this._cleanup(a),a}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=_d(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=xd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(pl,fl,ml),this._renderer.xr.enabled=vl,e.scissorTest=!1,Pr(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===da||e.mapping===ha?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),pl=this._renderer.getRenderTarget(),fl=this._renderer.getActiveCubeFace(),ml=this._renderer.getActiveMipmapLevel(),vl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:jn,minFilter:jn,generateMipmaps:!1,type:As,format:Dn,colorSpace:Ma,depthBuffer:!1},s=yd(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=yd(e,t,n);let{_lodMax:a}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=v0(a)),this._blurMaterial=g0(a,e,t)}return s}_compileMaterial(e){let t=new fn(this._lodPlanes[0],e);this._renderer.compile(t,hl)}_sceneToCubeUV(e,t,n,s){let r=new zn(90,1,t,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],d=this._renderer,p=d.autoClear,f=d.toneMapping;d.getClearColor(vd),d.toneMapping=qi,d.autoClear=!1;let v=new qr({name:"PMREM.Background",side:Un,depthWrite:!1,depthTest:!1}),y=new fn(new Es,v),_=!1,m=e.background;m?m.isColor&&(v.color.copy(m),e.background=null,_=!0):(v.color.copy(vd),_=!0);for(let h=0;h<6;h++){let k=h%3;k===0?(r.up.set(0,l[h],0),r.lookAt(c[h],0,0)):k===1?(r.up.set(0,0,l[h]),r.lookAt(0,c[h],0)):(r.up.set(0,l[h],0),r.lookAt(0,0,c[h]));let z=this._cubeSize;Pr(s,k*z,h>2?z:0,z,z),d.setRenderTarget(s),_&&d.render(y,r),d.render(e,r)}y.geometry.dispose(),y.material.dispose(),d.toneMapping=f,d.autoClear=p,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===da||e.mapping===ha;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=_d()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=xd());let a=s?this._cubemapMaterial:this._equirectMaterial,o=new fn(this._lodPlanes[0],a),r=a.uniforms;r.envMap.value=e;let l=this._cubeSize;Pr(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(o,hl)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let a=1;a<s;a++){let o=Math.sqrt(this._sigmas[a]*this._sigmas[a]-this._sigmas[a-1]*this._sigmas[a-1]),r=gd[(s-a-1)%gd.length];this._blur(e,a-1,a,o,r)}t.autoClear=n}_blur(e,t,n,s,a){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,s,"latitudinal",a),this._halfBlur(o,e,n,n,s,"longitudinal",a)}_halfBlur(e,t,n,s,a,o,r){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let d=3,p=new fn(this._lodPlanes[s],c),f=c.uniforms,v=this._sizeLods[n]-1,y=isFinite(a)?Math.PI/(2*v):2*Math.PI/(2*xs-1),_=a/y,m=isFinite(a)?1+Math.floor(d*_):xs;m>xs&&console.warn(`sigmaRadians, ${a}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${xs}`);let h=[],k=0;for(let P=0;P<xs;++P){let I=P/_,b=Math.exp(-I*I/2);h.push(b),P===0?k+=b:P<m&&(k+=2*b)}for(let P=0;P<h.length;P++)h[P]=h[P]/k;f.envMap.value=e.texture,f.samples.value=m,f.weights.value=h,f.latitudinal.value=o==="latitudinal",r&&(f.poleAxis.value=r);let{_lodMax:z}=this;f.dTheta.value=y,f.mipInt.value=z-n;let w=this._sizeLods[s],H=3*w*(s>z-sa?s-z+sa:0),D=4*(this._cubeSize-w);Pr(t,H,D,3*w,2*w),l.setRenderTarget(t),l.render(p,hl)}};function v0(i){let e=[],t=[],n=[],s=i,a=i-sa+1+md.length;for(let o=0;o<a;o++){let r=Math.pow(2,s);t.push(r);let l=1/r;o>i-sa?l=md[o-i+sa-1]:o===0&&(l=0),n.push(l);let c=1/(r-2),d=-c,p=1+c,f=[d,d,p,d,p,p,d,d,p,p,d,p],v=6,y=6,_=3,m=2,h=1,k=new Float32Array(_*y*v),z=new Float32Array(m*y*v),w=new Float32Array(h*y*v);for(let D=0;D<v;D++){let P=D%3*2/3-1,I=D>2?0:-1,b=[P,I,0,P+2/3,I,0,P+2/3,I+1,0,P,I,0,P+2/3,I+1,0,P,I+1,0];k.set(b,_*y*D),z.set(f,m*y*D);let M=[D,D,D,D,D,D];w.set(M,h*y*D)}let H=new ei;H.setAttribute("position",new Kt(k,_)),H.setAttribute("uv",new Kt(z,m)),H.setAttribute("faceIndex",new Kt(w,h)),e.push(H),s>sa&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function yd(i,e,t){let n=new Cn(i,e,t);return n.texture.mapping=uo,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Pr(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function g0(i,e,t){let n=new Float32Array(xs),s=new ge(0,1,0);return new yn({name:"SphericalGaussianBlur",defines:{n:xs,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:jc(),fragmentShader:`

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
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function xd(){return new yn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:jc(),fragmentShader:`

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
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function _d(){return new yn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:jc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function jc(){return`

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
	`}function y0(i){let e=new WeakMap,t=null;function n(r){if(r&&r.isTexture){let l=r.mapping,c=l===Al||l===kl,d=l===da||l===ha;if(c||d){let p=e.get(r),f=p!==void 0?p.texture.pmremVersion:0;if(r.isRenderTargetTexture&&r.pmremVersion!==f)return t===null&&(t=new to(i)),p=c?t.fromEquirectangular(r,p):t.fromCubemap(r,p),p.texture.pmremVersion=r.pmremVersion,e.set(r,p),p.texture;if(p!==void 0)return p.texture;{let v=r.image;return c&&v&&v.height>0||d&&v&&s(v)?(t===null&&(t=new to(i)),p=c?t.fromEquirectangular(r):t.fromCubemap(r),p.texture.pmremVersion=r.pmremVersion,e.set(r,p),r.addEventListener("dispose",a),p.texture):null}}}return r}function s(r){let l=0,c=6;for(let d=0;d<c;d++)r[d]!==void 0&&l++;return l===c}function a(r){let l=r.target;l.removeEventListener("dispose",a);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function x0(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Va("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function _0(i,e,t,n){let s={},a=new WeakMap;function o(p){let f=p.target;f.index!==null&&e.remove(f.index);for(let y in f.attributes)e.remove(f.attributes[y]);for(let y in f.morphAttributes){let _=f.morphAttributes[y];for(let m=0,h=_.length;m<h;m++)e.remove(_[m])}f.removeEventListener("dispose",o),delete s[f.id];let v=a.get(f);v&&(e.remove(v),a.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function r(p,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,t.memory.geometries++),f}function l(p){let f=p.attributes;for(let y in f)e.update(f[y],i.ARRAY_BUFFER);let v=p.morphAttributes;for(let y in v){let _=v[y];for(let m=0,h=_.length;m<h;m++)e.update(_[m],i.ARRAY_BUFFER)}}function c(p){let f=[],v=p.index,y=p.attributes.position,_=0;if(v!==null){let k=v.array;_=v.version;for(let z=0,w=k.length;z<w;z+=3){let H=k[z+0],D=k[z+1],P=k[z+2];f.push(H,D,D,P,P,H)}}else if(y!==void 0){let k=y.array;_=y.version;for(let z=0,w=k.length/3-1;z<w;z+=3){let H=z+0,D=z+1,P=z+2;f.push(H,D,D,P,P,H)}}else return;let m=new(ah(f)?Kr:$r)(f,1);m.version=_;let h=a.get(p);h&&e.remove(h),a.set(p,m)}function d(p){let f=a.get(p);if(f){let v=p.index;v!==null&&f.version<v.version&&c(p)}else c(p);return a.get(p)}return{get:r,update:l,getWireframeAttribute:d}}function M0(i,e,t){let n;function s(f){n=f}let a,o;function r(f){a=f.type,o=f.bytesPerElement}function l(f,v){i.drawElements(n,v,a,f*o),t.update(v,n,1)}function c(f,v,y){y!==0&&(i.drawElementsInstanced(n,v,a,f*o,y),t.update(v,n,y))}function d(f,v,y){if(y===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,v,0,a,f,0,y);let m=0;for(let h=0;h<y;h++)m+=v[h];t.update(m,n,1)}function p(f,v,y,_){if(y===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let h=0;h<f.length;h++)c(f[h]/o,v[h],_[h]);else{m.multiDrawElementsInstancedWEBGL(n,v,0,a,f,0,_,0,y);let h=0;for(let k=0;k<y;k++)h+=v[k]*_[k];t.update(h,n,1)}}this.setMode=s,this.setIndex=r,this.render=l,this.renderInstances=c,this.renderMultiDraw=d,this.renderMultiDrawInstances=p}function b0(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(a,o,r){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=r*(a/3);break;case i.LINES:t.lines+=r*(a/2);break;case i.LINE_STRIP:t.lines+=r*(a-1);break;case i.LINE_LOOP:t.lines+=r*a;break;case i.POINTS:t.points+=r*a;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function S0(i,e,t){let n=new WeakMap,s=new Yt;function a(o,r,l){let c=o.morphTargetInfluences,d=r.morphAttributes.position||r.morphAttributes.normal||r.morphAttributes.color,p=d!==void 0?d.length:0,f=n.get(r);if(f===void 0||f.count!==p){let b=function(){P.dispose(),n.delete(r),r.removeEventListener("dispose",b)};f!==void 0&&f.texture.dispose();let v=r.morphAttributes.position!==void 0,y=r.morphAttributes.normal!==void 0,_=r.morphAttributes.color!==void 0,m=r.morphAttributes.position||[],h=r.morphAttributes.normal||[],k=r.morphAttributes.color||[],z=0;v===!0&&(z=1),y===!0&&(z=2),_===!0&&(z=3);let w=r.attributes.position.count*z,H=1;w>e.maxTextureSize&&(H=Math.ceil(w/e.maxTextureSize),w=e.maxTextureSize);let D=new Float32Array(w*H*4*p),P=new Yr(D,w,H,p);P.type=gi,P.needsUpdate=!0;let I=z*4;for(let M=0;M<p;M++){let C=m[M],B=h[M],N=k[M],J=w*H*4*M;for(let ue=0;ue<C.count;ue++){let G=ue*I;v===!0&&(s.fromBufferAttribute(C,ue),D[J+G+0]=s.x,D[J+G+1]=s.y,D[J+G+2]=s.z,D[J+G+3]=0),y===!0&&(s.fromBufferAttribute(B,ue),D[J+G+4]=s.x,D[J+G+5]=s.y,D[J+G+6]=s.z,D[J+G+7]=0),_===!0&&(s.fromBufferAttribute(N,ue),D[J+G+8]=s.x,D[J+G+9]=s.y,D[J+G+10]=s.z,D[J+G+11]=N.itemSize===4?s.w:1)}}f={count:p,texture:P,size:new Ft(w,H)},n.set(r,f),r.addEventListener("dispose",b)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let v=0;for(let _=0;_<c.length;_++)v+=c[_];let y=r.morphTargetsRelative?1:1-v;l.getUniforms().setValue(i,"morphTargetBaseInfluence",y),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:a}}function E0(i,e,t,n){let s=new WeakMap;function a(l){let c=n.render.frame,d=l.geometry,p=e.get(l,d);if(s.get(p)!==c&&(e.update(p),s.set(p,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",r)===!1&&l.addEventListener("dispose",r),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return p}function o(){s=new WeakMap}function r(l){let c=l.target;c.removeEventListener("dispose",r),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:a,dispose:o}}var no=class extends Xn{constructor(e,t,n,s,a,o,r,l,c,d=oa){if(d!==oa&&d!==fa)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&d===oa&&(n=bs),n===void 0&&d===fa&&(n=pa),super(null,s,a,o,r,l,d,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=r!==void 0?r:wn,this.minFilter=l!==void 0?l:wn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},ch=new Xn,Md=new no(1,1),uh=new Yr,dh=new rc,hh=new Qr,bd=[],Sd=[],Ed=new Float32Array(16),wd=new Float32Array(9),Td=new Float32Array(4);function Sa(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,a=bd[s];if(a===void 0&&(a=new Float32Array(s),bd[s]=a),e!==0){n.toArray(a,0);for(let o=1,r=0;o!==e;++o)r+=t,i[o].toArray(a,r)}return a}function cn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function un(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function po(i,e){let t=Sd[e];t===void 0&&(t=new Int32Array(e),Sd[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function w0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function T0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(cn(t,e))return;i.uniform2fv(this.addr,e),un(t,e)}}function A0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(cn(t,e))return;i.uniform3fv(this.addr,e),un(t,e)}}function k0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(cn(t,e))return;i.uniform4fv(this.addr,e),un(t,e)}}function z0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(cn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),un(t,e)}else{if(cn(t,n))return;Td.set(n),i.uniformMatrix2fv(this.addr,!1,Td),un(t,n)}}function C0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(cn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),un(t,e)}else{if(cn(t,n))return;wd.set(n),i.uniformMatrix3fv(this.addr,!1,wd),un(t,n)}}function R0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(cn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),un(t,e)}else{if(cn(t,n))return;Ed.set(n),i.uniformMatrix4fv(this.addr,!1,Ed),un(t,n)}}function P0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function I0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(cn(t,e))return;i.uniform2iv(this.addr,e),un(t,e)}}function L0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(cn(t,e))return;i.uniform3iv(this.addr,e),un(t,e)}}function D0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(cn(t,e))return;i.uniform4iv(this.addr,e),un(t,e)}}function U0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function F0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(cn(t,e))return;i.uniform2uiv(this.addr,e),un(t,e)}}function N0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(cn(t,e))return;i.uniform3uiv(this.addr,e),un(t,e)}}function O0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(cn(t,e))return;i.uniform4uiv(this.addr,e),un(t,e)}}function B0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let a;this.type===i.SAMPLER_2D_SHADOW?(Md.compareFunction=ih,a=Md):a=ch,t.setTexture2D(e||a,s)}function V0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||dh,s)}function H0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||hh,s)}function G0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||uh,s)}function j0(i){switch(i){case 5126:return w0;case 35664:return T0;case 35665:return A0;case 35666:return k0;case 35674:return z0;case 35675:return C0;case 35676:return R0;case 5124:case 35670:return P0;case 35667:case 35671:return I0;case 35668:case 35672:return L0;case 35669:case 35673:return D0;case 5125:return U0;case 36294:return F0;case 36295:return N0;case 36296:return O0;case 35678:case 36198:case 36298:case 36306:case 35682:return B0;case 35679:case 36299:case 36307:return V0;case 35680:case 36300:case 36308:case 36293:return H0;case 36289:case 36303:case 36311:case 36292:return G0}}function W0(i,e){i.uniform1fv(this.addr,e)}function X0(i,e){let t=Sa(e,this.size,2);i.uniform2fv(this.addr,t)}function Z0(i,e){let t=Sa(e,this.size,3);i.uniform3fv(this.addr,t)}function Y0(i,e){let t=Sa(e,this.size,4);i.uniform4fv(this.addr,t)}function q0(i,e){let t=Sa(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function $0(i,e){let t=Sa(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function K0(i,e){let t=Sa(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function J0(i,e){i.uniform1iv(this.addr,e)}function Q0(i,e){i.uniform2iv(this.addr,e)}function ey(i,e){i.uniform3iv(this.addr,e)}function ty(i,e){i.uniform4iv(this.addr,e)}function ny(i,e){i.uniform1uiv(this.addr,e)}function iy(i,e){i.uniform2uiv(this.addr,e)}function sy(i,e){i.uniform3uiv(this.addr,e)}function ay(i,e){i.uniform4uiv(this.addr,e)}function ry(i,e,t){let n=this.cache,s=e.length,a=po(t,s);cn(n,a)||(i.uniform1iv(this.addr,a),un(n,a));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||ch,a[o])}function oy(i,e,t){let n=this.cache,s=e.length,a=po(t,s);cn(n,a)||(i.uniform1iv(this.addr,a),un(n,a));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||dh,a[o])}function ly(i,e,t){let n=this.cache,s=e.length,a=po(t,s);cn(n,a)||(i.uniform1iv(this.addr,a),un(n,a));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||hh,a[o])}function cy(i,e,t){let n=this.cache,s=e.length,a=po(t,s);cn(n,a)||(i.uniform1iv(this.addr,a),un(n,a));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||uh,a[o])}function uy(i){switch(i){case 5126:return W0;case 35664:return X0;case 35665:return Z0;case 35666:return Y0;case 35674:return q0;case 35675:return $0;case 35676:return K0;case 5124:case 35670:return J0;case 35667:case 35671:return Q0;case 35668:case 35672:return ey;case 35669:case 35673:return ty;case 5125:return ny;case 36294:return iy;case 36295:return sy;case 36296:return ay;case 35678:case 36198:case 36298:case 36306:case 35682:return ry;case 35679:case 36299:case 36307:return oy;case 35680:case 36300:case 36308:case 36293:return ly;case 36289:case 36303:case 36311:case 36292:return cy}}var cc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=j0(t.type)}},uc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=uy(t.type)}},dc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let a=0,o=s.length;a!==o;++a){let r=s[a];r.setValue(e,t[r.id],n)}}},gl=/(\w+)(\])?(\[|\.)?/g;function Ad(i,e){i.seq.push(e),i.map[e.id]=e}function dy(i,e,t){let n=i.name,s=n.length;for(gl.lastIndex=0;;){let a=gl.exec(n),o=gl.lastIndex,r=a[1],l=a[2]==="]",c=a[3];if(l&&(r=r|0),c===void 0||c==="["&&o+2===s){Ad(t,c===void 0?new cc(r,i,e):new uc(r,i,e));break}else{let p=t.map[r];p===void 0&&(p=new dc(r),Ad(t,p)),t=p}}}var ca=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let a=e.getActiveUniform(t,s),o=e.getUniformLocation(t,a.name);dy(a,o,this)}}setValue(e,t,n,s){let a=this.map[t];a!==void 0&&a.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let a=0,o=t.length;a!==o;++a){let r=t[a],l=n[r.id];l.needsUpdate!==!1&&r.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,a=e.length;s!==a;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function kd(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var hy=37297,py=0;function fy(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),a=Math.min(e+6,t.length);for(let o=s;o<a;o++){let r=o+1;n.push(`${r===e?">":" "} ${r}: ${t[o]}`)}return n.join(`
`)}var zd=new wt;function my(i){It._getMatrix(zd,It.workingColorSpace,i);let e=`mat3( ${zd.elements.map(t=>t.toFixed(4))} )`;switch(It.getTransfer(i)){case ho:return[e,"LinearTransferOETF"];case Vt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Cd(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";let a=/ERROR: 0:(\d+)/.exec(s);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+s+`

`+fy(i.getShaderSource(e),o)}else return s}function vy(i,e){let t=my(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function gy(i,e){let t;switch(e){case Tf:t="Linear";break;case Af:t="Reinhard";break;case kf:t="Cineon";break;case zf:t="ACESFilmic";break;case Rf:t="AgX";break;case Pf:t="Neutral";break;case Cf:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Ir=new ge;function yy(){It.getLuminanceCoefficients(Ir);let i=Ir.x.toFixed(4),e=Ir.y.toFixed(4),t=Ir.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function xy(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ha).join(`
`)}function _y(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function My(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let a=i.getActiveAttrib(e,s),o=a.name,r=1;a.type===i.FLOAT_MAT2&&(r=2),a.type===i.FLOAT_MAT3&&(r=3),a.type===i.FLOAT_MAT4&&(r=4),t[o]={type:a.type,location:i.getAttribLocation(e,o),locationSize:r}}return t}function Ha(i){return i!==""}function Rd(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Pd(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var by=/^[ \t]*#include +<([\w\d./]+)>/gm;function hc(i){return i.replace(by,Ey)}var Sy=new Map;function Ey(i,e){let t=At[e];if(t===void 0){let n=Sy.get(e);if(n!==void 0)t=At[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return hc(t)}var wy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Id(i){return i.replace(wy,Ty)}function Ty(i,e,t,n){let s="";for(let a=parseInt(e);a<parseInt(t);a++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+a+" ]").replace(/UNROLLED_LOOP_INDEX/g,a);return s}function Ld(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}function Ay(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Wd?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===lf?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Pi&&(e="SHADOWMAP_TYPE_VSM"),e}function ky(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case da:case ha:e="ENVMAP_TYPE_CUBE";break;case uo:e="ENVMAP_TYPE_CUBE_UV";break}return e}function zy(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case ha:e="ENVMAP_MODE_REFRACTION";break}return e}function Cy(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Xd:e="ENVMAP_BLENDING_MULTIPLY";break;case Ef:e="ENVMAP_BLENDING_MIX";break;case wf:e="ENVMAP_BLENDING_ADD";break}return e}function Ry(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:n,maxMip:t}}function Py(i,e,t,n){let s=i.getContext(),a=t.defines,o=t.vertexShader,r=t.fragmentShader,l=Ay(t),c=ky(t),d=zy(t),p=Cy(t),f=Ry(t),v=xy(t),y=_y(a),_=s.createProgram(),m,h,k=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter(Ha).join(`
`),m.length>0&&(m+=`
`),h=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter(Ha).join(`
`),h.length>0&&(h+=`
`)):(m=[Ld(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ha).join(`
`),h=[Ld(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+d:"",t.envMap?"#define "+p:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==qi?"#define TONE_MAPPING":"",t.toneMapping!==qi?At.tonemapping_pars_fragment:"",t.toneMapping!==qi?gy("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",At.colorspace_pars_fragment,vy("linearToOutputTexel",t.outputColorSpace),yy(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ha).join(`
`)),o=hc(o),o=Rd(o,t),o=Pd(o,t),r=hc(r),r=Rd(r,t),r=Pd(r,t),o=Id(o),r=Id(r),t.isRawShaderMaterial!==!0&&(k=`#version 300 es
`,m=[v,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,h=["#define varying in",t.glslVersion===Zu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Zu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+h);let z=k+m+o,w=k+h+r,H=kd(s,s.VERTEX_SHADER,z),D=kd(s,s.FRAGMENT_SHADER,w);s.attachShader(_,H),s.attachShader(_,D),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function P(C){if(i.debug.checkShaderErrors){let B=s.getProgramInfoLog(_).trim(),N=s.getShaderInfoLog(H).trim(),J=s.getShaderInfoLog(D).trim(),ue=!0,G=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(ue=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,H,D);else{let q=Cd(s,H,"vertex"),O=Cd(s,D,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+B+`
`+q+`
`+O)}else B!==""?console.warn("THREE.WebGLProgram: Program Info Log:",B):(N===""||J==="")&&(G=!1);G&&(C.diagnostics={runnable:ue,programLog:B,vertexShader:{log:N,prefix:m},fragmentShader:{log:J,prefix:h}})}s.deleteShader(H),s.deleteShader(D),I=new ca(s,_),b=My(s,_)}let I;this.getUniforms=function(){return I===void 0&&P(this),I};let b;this.getAttributes=function(){return b===void 0&&P(this),b};let M=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(_,hy)),M},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=py++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=H,this.fragmentShader=D,this}var Iy=0,pc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),a=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(a)===!1&&(o.add(a),a.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new fc(e),t.set(e,n)),n}},fc=class{constructor(e){this.id=Iy++,this.code=e,this.usedTimes=0}};function Ly(i,e,t,n,s,a,o){let r=new qa,l=new pc,c=new Set,d=[],p=s.logarithmicDepthBuffer,f=s.vertexTextures,v=s.precision,y={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(b){return c.add(b),b===0?"uv":`uv${b}`}function m(b,M,C,B,N){let J=B.fog,ue=N.geometry,G=b.isMeshStandardMaterial?B.environment:null,q=(b.isMeshStandardMaterial?t:e).get(b.envMap||G),O=q&&q.mapping===uo?q.image.height:null,Ue=y[b.type];b.precision!==null&&(v=s.getMaxPrecision(b.precision),v!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",v,"instead."));let ae=ue.morphAttributes.position||ue.morphAttributes.normal||ue.morphAttributes.color,Ce=ae!==void 0?ae.length:0,Be=0;ue.morphAttributes.position!==void 0&&(Be=1),ue.morphAttributes.normal!==void 0&&(Be=2),ue.morphAttributes.color!==void 0&&(Be=3);let it,he,Ae,Ee;if(Ue){let we=vi[Ue];it=we.vertexShader,he=we.fragmentShader}else it=b.vertexShader,he=b.fragmentShader,l.update(b),Ae=l.getVertexShaderID(b),Ee=l.getFragmentShaderID(b);let De=i.getRenderTarget(),je=i.state.buffers.depth.getReversed(),Je=N.isInstancedMesh===!0,He=N.isBatchedMesh===!0,st=!!b.map,We=!!b.matcap,$e=!!q,W=!!b.aoMap,_t=!!b.lightMap,ie=!!b.bumpMap,Se=!!b.normalMap,ze=!!b.displacementMap,Me=!!b.emissiveMap,pe=!!b.metalnessMap,A=!!b.roughnessMap,g=b.anisotropy>0,L=b.clearcoat>0,te=b.dispersion>0,ve=b.iridescence>0,fe=b.sheen>0,X=b.transmission>0,R=g&&!!b.anisotropyMap,K=L&&!!b.clearcoatMap,re=L&&!!b.clearcoatNormalMap,Z=L&&!!b.clearcoatRoughnessMap,ye=ve&&!!b.iridescenceMap,be=ve&&!!b.iridescenceThicknessMap,de=fe&&!!b.sheenColorMap,Ie=fe&&!!b.sheenRoughnessMap,Ve=!!b.specularMap,Fe=!!b.specularColorMap,lt=!!b.specularIntensityMap,j=X&&!!b.transmissionMap,Ne=X&&!!b.thicknessMap,Y=!!b.gradientMap,le=!!b.alphaMap,_e=b.alphaTest>0,me=!!b.alphaHash,Xe=!!b.extensions,nt=qi;b.toneMapped&&(De===null||De.isXRRenderTarget===!0)&&(nt=i.toneMapping);let Q={shaderID:Ue,shaderType:b.type,shaderName:b.name,vertexShader:it,fragmentShader:he,defines:b.defines,customVertexShaderID:Ae,customFragmentShaderID:Ee,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:v,batching:He,batchingColor:He&&N._colorsTexture!==null,instancing:Je,instancingColor:Je&&N.instanceColor!==null,instancingMorph:Je&&N.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:De===null?i.outputColorSpace:De.isXRRenderTarget===!0?De.texture.colorSpace:Ma,alphaToCoverage:!!b.alphaToCoverage,map:st,matcap:We,envMap:$e,envMapMode:$e&&q.mapping,envMapCubeUVHeight:O,aoMap:W,lightMap:_t,bumpMap:ie,normalMap:Se,displacementMap:f&&ze,emissiveMap:Me,normalMapObjectSpace:Se&&b.normalMapType===Ff,normalMapTangentSpace:Se&&b.normalMapType===Uf,metalnessMap:pe,roughnessMap:A,anisotropy:g,anisotropyMap:R,clearcoat:L,clearcoatMap:K,clearcoatNormalMap:re,clearcoatRoughnessMap:Z,dispersion:te,iridescence:ve,iridescenceMap:ye,iridescenceThicknessMap:be,sheen:fe,sheenColorMap:de,sheenRoughnessMap:Ie,specularMap:Ve,specularColorMap:Fe,specularIntensityMap:lt,transmission:X,transmissionMap:j,thicknessMap:Ne,gradientMap:Y,opaque:b.transparent===!1&&b.blending===ra&&b.alphaToCoverage===!1,alphaMap:le,alphaTest:_e,alphaHash:me,combine:b.combine,mapUv:st&&_(b.map.channel),aoMapUv:W&&_(b.aoMap.channel),lightMapUv:_t&&_(b.lightMap.channel),bumpMapUv:ie&&_(b.bumpMap.channel),normalMapUv:Se&&_(b.normalMap.channel),displacementMapUv:ze&&_(b.displacementMap.channel),emissiveMapUv:Me&&_(b.emissiveMap.channel),metalnessMapUv:pe&&_(b.metalnessMap.channel),roughnessMapUv:A&&_(b.roughnessMap.channel),anisotropyMapUv:R&&_(b.anisotropyMap.channel),clearcoatMapUv:K&&_(b.clearcoatMap.channel),clearcoatNormalMapUv:re&&_(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Z&&_(b.clearcoatRoughnessMap.channel),iridescenceMapUv:ye&&_(b.iridescenceMap.channel),iridescenceThicknessMapUv:be&&_(b.iridescenceThicknessMap.channel),sheenColorMapUv:de&&_(b.sheenColorMap.channel),sheenRoughnessMapUv:Ie&&_(b.sheenRoughnessMap.channel),specularMapUv:Ve&&_(b.specularMap.channel),specularColorMapUv:Fe&&_(b.specularColorMap.channel),specularIntensityMapUv:lt&&_(b.specularIntensityMap.channel),transmissionMapUv:j&&_(b.transmissionMap.channel),thicknessMapUv:Ne&&_(b.thicknessMap.channel),alphaMapUv:le&&_(b.alphaMap.channel),vertexTangents:!!ue.attributes.tangent&&(Se||g),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!ue.attributes.color&&ue.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!ue.attributes.uv&&(st||le),fog:!!J,useFog:b.fog===!0,fogExp2:!!J&&J.isFogExp2,flatShading:b.flatShading===!0,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:p,reverseDepthBuffer:je,skinning:N.isSkinnedMesh===!0,morphTargets:ue.morphAttributes.position!==void 0,morphNormals:ue.morphAttributes.normal!==void 0,morphColors:ue.morphAttributes.color!==void 0,morphTargetsCount:Ce,morphTextureStride:Be,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:b.dithering,shadowMapEnabled:i.shadowMap.enabled&&C.length>0,shadowMapType:i.shadowMap.type,toneMapping:nt,decodeVideoTexture:st&&b.map.isVideoTexture===!0&&It.getTransfer(b.map.colorSpace)===Vt,decodeVideoTextureEmissive:Me&&b.emissiveMap.isVideoTexture===!0&&It.getTransfer(b.emissiveMap.colorSpace)===Vt,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===Ii,flipSided:b.side===Un,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Xe&&b.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Xe&&b.extensions.multiDraw===!0||He)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return Q.vertexUv1s=c.has(1),Q.vertexUv2s=c.has(2),Q.vertexUv3s=c.has(3),c.clear(),Q}function h(b){let M=[];if(b.shaderID?M.push(b.shaderID):(M.push(b.customVertexShaderID),M.push(b.customFragmentShaderID)),b.defines!==void 0)for(let C in b.defines)M.push(C),M.push(b.defines[C]);return b.isRawShaderMaterial===!1&&(k(M,b),z(M,b),M.push(i.outputColorSpace)),M.push(b.customProgramCacheKey),M.join()}function k(b,M){b.push(M.precision),b.push(M.outputColorSpace),b.push(M.envMapMode),b.push(M.envMapCubeUVHeight),b.push(M.mapUv),b.push(M.alphaMapUv),b.push(M.lightMapUv),b.push(M.aoMapUv),b.push(M.bumpMapUv),b.push(M.normalMapUv),b.push(M.displacementMapUv),b.push(M.emissiveMapUv),b.push(M.metalnessMapUv),b.push(M.roughnessMapUv),b.push(M.anisotropyMapUv),b.push(M.clearcoatMapUv),b.push(M.clearcoatNormalMapUv),b.push(M.clearcoatRoughnessMapUv),b.push(M.iridescenceMapUv),b.push(M.iridescenceThicknessMapUv),b.push(M.sheenColorMapUv),b.push(M.sheenRoughnessMapUv),b.push(M.specularMapUv),b.push(M.specularColorMapUv),b.push(M.specularIntensityMapUv),b.push(M.transmissionMapUv),b.push(M.thicknessMapUv),b.push(M.combine),b.push(M.fogExp2),b.push(M.sizeAttenuation),b.push(M.morphTargetsCount),b.push(M.morphAttributeCount),b.push(M.numDirLights),b.push(M.numPointLights),b.push(M.numSpotLights),b.push(M.numSpotLightMaps),b.push(M.numHemiLights),b.push(M.numRectAreaLights),b.push(M.numDirLightShadows),b.push(M.numPointLightShadows),b.push(M.numSpotLightShadows),b.push(M.numSpotLightShadowsWithMaps),b.push(M.numLightProbes),b.push(M.shadowMapType),b.push(M.toneMapping),b.push(M.numClippingPlanes),b.push(M.numClipIntersection),b.push(M.depthPacking)}function z(b,M){r.disableAll(),M.supportsVertexTextures&&r.enable(0),M.instancing&&r.enable(1),M.instancingColor&&r.enable(2),M.instancingMorph&&r.enable(3),M.matcap&&r.enable(4),M.envMap&&r.enable(5),M.normalMapObjectSpace&&r.enable(6),M.normalMapTangentSpace&&r.enable(7),M.clearcoat&&r.enable(8),M.iridescence&&r.enable(9),M.alphaTest&&r.enable(10),M.vertexColors&&r.enable(11),M.vertexAlphas&&r.enable(12),M.vertexUv1s&&r.enable(13),M.vertexUv2s&&r.enable(14),M.vertexUv3s&&r.enable(15),M.vertexTangents&&r.enable(16),M.anisotropy&&r.enable(17),M.alphaHash&&r.enable(18),M.batching&&r.enable(19),M.dispersion&&r.enable(20),M.batchingColor&&r.enable(21),b.push(r.mask),r.disableAll(),M.fog&&r.enable(0),M.useFog&&r.enable(1),M.flatShading&&r.enable(2),M.logarithmicDepthBuffer&&r.enable(3),M.reverseDepthBuffer&&r.enable(4),M.skinning&&r.enable(5),M.morphTargets&&r.enable(6),M.morphNormals&&r.enable(7),M.morphColors&&r.enable(8),M.premultipliedAlpha&&r.enable(9),M.shadowMapEnabled&&r.enable(10),M.doubleSided&&r.enable(11),M.flipSided&&r.enable(12),M.useDepthPacking&&r.enable(13),M.dithering&&r.enable(14),M.transmission&&r.enable(15),M.sheen&&r.enable(16),M.opaque&&r.enable(17),M.pointsUvs&&r.enable(18),M.decodeVideoTexture&&r.enable(19),M.decodeVideoTextureEmissive&&r.enable(20),M.alphaToCoverage&&r.enable(21),b.push(r.mask)}function w(b){let M=y[b.type],C;if(M){let B=vi[M];C=Em.clone(B.uniforms)}else C=b.uniforms;return C}function H(b,M){let C;for(let B=0,N=d.length;B<N;B++){let J=d[B];if(J.cacheKey===M){C=J,++C.usedTimes;break}}return C===void 0&&(C=new Py(i,M,b,a),d.push(C)),C}function D(b){if(--b.usedTimes===0){let M=d.indexOf(b);d[M]=d[d.length-1],d.pop(),b.destroy()}}function P(b){l.remove(b)}function I(){l.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:w,acquireProgram:H,releaseProgram:D,releaseShaderCache:P,programs:d,dispose:I}}function Dy(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let r=i.get(o);return r===void 0&&(r={},i.set(o,r)),r}function n(o){i.delete(o)}function s(o,r,l){i.get(o)[r]=l}function a(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:a}}function Uy(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Dd(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Ud(){let i=[],e=0,t=[],n=[],s=[];function a(){e=0,t.length=0,n.length=0,s.length=0}function o(p,f,v,y,_,m){let h=i[e];return h===void 0?(h={id:p.id,object:p,geometry:f,material:v,groupOrder:y,renderOrder:p.renderOrder,z:_,group:m},i[e]=h):(h.id=p.id,h.object=p,h.geometry=f,h.material=v,h.groupOrder=y,h.renderOrder=p.renderOrder,h.z=_,h.group=m),e++,h}function r(p,f,v,y,_,m){let h=o(p,f,v,y,_,m);v.transmission>0?n.push(h):v.transparent===!0?s.push(h):t.push(h)}function l(p,f,v,y,_,m){let h=o(p,f,v,y,_,m);v.transmission>0?n.unshift(h):v.transparent===!0?s.unshift(h):t.unshift(h)}function c(p,f){t.length>1&&t.sort(p||Uy),n.length>1&&n.sort(f||Dd),s.length>1&&s.sort(f||Dd)}function d(){for(let p=e,f=i.length;p<f;p++){let v=i[p];if(v.id===null)break;v.id=null,v.object=null,v.geometry=null,v.material=null,v.group=null}}return{opaque:t,transmissive:n,transparent:s,init:a,push:r,unshift:l,finish:d,sort:c}}function Fy(){let i=new WeakMap;function e(n,s){let a=i.get(n),o;return a===void 0?(o=new Ud,i.set(n,[o])):s>=a.length?(o=new Ud,a.push(o)):o=a[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function Ny(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new ge,color:new Ct};break;case"SpotLight":t={position:new ge,direction:new ge,color:new Ct,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new ge,color:new Ct,distance:0,decay:0};break;case"HemisphereLight":t={direction:new ge,skyColor:new Ct,groundColor:new Ct};break;case"RectAreaLight":t={color:new Ct,position:new ge,halfWidth:new ge,halfHeight:new ge};break}return i[e.id]=t,t}}}function Oy(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ft};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ft};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ft,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var By=0;function Vy(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Hy(i){let e=new Ny,t=Oy(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new ge);let s=new ge,a=new Xt,o=new Xt;function r(c){let d=0,p=0,f=0;for(let b=0;b<9;b++)n.probe[b].set(0,0,0);let v=0,y=0,_=0,m=0,h=0,k=0,z=0,w=0,H=0,D=0,P=0;c.sort(Vy);for(let b=0,M=c.length;b<M;b++){let C=c[b],B=C.color,N=C.intensity,J=C.distance,ue=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)d+=B.r*N,p+=B.g*N,f+=B.b*N;else if(C.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(C.sh.coefficients[G],N);P++}else if(C.isDirectionalLight){let G=e.get(C);if(G.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let q=C.shadow,O=t.get(C);O.shadowIntensity=q.intensity,O.shadowBias=q.bias,O.shadowNormalBias=q.normalBias,O.shadowRadius=q.radius,O.shadowMapSize=q.mapSize,n.directionalShadow[v]=O,n.directionalShadowMap[v]=ue,n.directionalShadowMatrix[v]=C.shadow.matrix,k++}n.directional[v]=G,v++}else if(C.isSpotLight){let G=e.get(C);G.position.setFromMatrixPosition(C.matrixWorld),G.color.copy(B).multiplyScalar(N),G.distance=J,G.coneCos=Math.cos(C.angle),G.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),G.decay=C.decay,n.spot[_]=G;let q=C.shadow;if(C.map&&(n.spotLightMap[H]=C.map,H++,q.updateMatrices(C),C.castShadow&&D++),n.spotLightMatrix[_]=q.matrix,C.castShadow){let O=t.get(C);O.shadowIntensity=q.intensity,O.shadowBias=q.bias,O.shadowNormalBias=q.normalBias,O.shadowRadius=q.radius,O.shadowMapSize=q.mapSize,n.spotShadow[_]=O,n.spotShadowMap[_]=ue,w++}_++}else if(C.isRectAreaLight){let G=e.get(C);G.color.copy(B).multiplyScalar(N),G.halfWidth.set(C.width*.5,0,0),G.halfHeight.set(0,C.height*.5,0),n.rectArea[m]=G,m++}else if(C.isPointLight){let G=e.get(C);if(G.color.copy(C.color).multiplyScalar(C.intensity),G.distance=C.distance,G.decay=C.decay,C.castShadow){let q=C.shadow,O=t.get(C);O.shadowIntensity=q.intensity,O.shadowBias=q.bias,O.shadowNormalBias=q.normalBias,O.shadowRadius=q.radius,O.shadowMapSize=q.mapSize,O.shadowCameraNear=q.camera.near,O.shadowCameraFar=q.camera.far,n.pointShadow[y]=O,n.pointShadowMap[y]=ue,n.pointShadowMatrix[y]=C.shadow.matrix,z++}n.point[y]=G,y++}else if(C.isHemisphereLight){let G=e.get(C);G.skyColor.copy(C.color).multiplyScalar(N),G.groundColor.copy(C.groundColor).multiplyScalar(N),n.hemi[h]=G,h++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Qe.LTC_FLOAT_1,n.rectAreaLTC2=Qe.LTC_FLOAT_2):(n.rectAreaLTC1=Qe.LTC_HALF_1,n.rectAreaLTC2=Qe.LTC_HALF_2)),n.ambient[0]=d,n.ambient[1]=p,n.ambient[2]=f;let I=n.hash;(I.directionalLength!==v||I.pointLength!==y||I.spotLength!==_||I.rectAreaLength!==m||I.hemiLength!==h||I.numDirectionalShadows!==k||I.numPointShadows!==z||I.numSpotShadows!==w||I.numSpotMaps!==H||I.numLightProbes!==P)&&(n.directional.length=v,n.spot.length=_,n.rectArea.length=m,n.point.length=y,n.hemi.length=h,n.directionalShadow.length=k,n.directionalShadowMap.length=k,n.pointShadow.length=z,n.pointShadowMap.length=z,n.spotShadow.length=w,n.spotShadowMap.length=w,n.directionalShadowMatrix.length=k,n.pointShadowMatrix.length=z,n.spotLightMatrix.length=w+H-D,n.spotLightMap.length=H,n.numSpotLightShadowsWithMaps=D,n.numLightProbes=P,I.directionalLength=v,I.pointLength=y,I.spotLength=_,I.rectAreaLength=m,I.hemiLength=h,I.numDirectionalShadows=k,I.numPointShadows=z,I.numSpotShadows=w,I.numSpotMaps=H,I.numLightProbes=P,n.version=By++)}function l(c,d){let p=0,f=0,v=0,y=0,_=0,m=d.matrixWorldInverse;for(let h=0,k=c.length;h<k;h++){let z=c[h];if(z.isDirectionalLight){let w=n.directional[p];w.direction.setFromMatrixPosition(z.matrixWorld),s.setFromMatrixPosition(z.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(m),p++}else if(z.isSpotLight){let w=n.spot[v];w.position.setFromMatrixPosition(z.matrixWorld),w.position.applyMatrix4(m),w.direction.setFromMatrixPosition(z.matrixWorld),s.setFromMatrixPosition(z.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(m),v++}else if(z.isRectAreaLight){let w=n.rectArea[y];w.position.setFromMatrixPosition(z.matrixWorld),w.position.applyMatrix4(m),o.identity(),a.copy(z.matrixWorld),a.premultiply(m),o.extractRotation(a),w.halfWidth.set(z.width*.5,0,0),w.halfHeight.set(0,z.height*.5,0),w.halfWidth.applyMatrix4(o),w.halfHeight.applyMatrix4(o),y++}else if(z.isPointLight){let w=n.point[f];w.position.setFromMatrixPosition(z.matrixWorld),w.position.applyMatrix4(m),f++}else if(z.isHemisphereLight){let w=n.hemi[_];w.direction.setFromMatrixPosition(z.matrixWorld),w.direction.transformDirection(m),_++}}}return{setup:r,setupView:l,state:n}}function Fd(i){let e=new Hy(i),t=[],n=[];function s(d){c.camera=d,t.length=0,n.length=0}function a(d){t.push(d)}function o(d){n.push(d)}function r(){e.setup(t)}function l(d){e.setupView(t,d)}let c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:r,setupLightsView:l,pushLight:a,pushShadow:o}}function Gy(i){let e=new WeakMap;function t(s,a=0){let o=e.get(s),r;return o===void 0?(r=new Fd(i),e.set(s,[r])):a>=o.length?(r=new Fd(i),o.push(r)):r=o[a],r}function n(){e=new WeakMap}return{get:t,dispose:n}}var mc=class extends Ss{static get type(){return"MeshDepthMaterial"}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Lf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},vc=class extends Ss{static get type(){return"MeshDistanceMaterial"}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},jy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Wy=`uniform sampler2D shadow_pass;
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
}`;function Xy(i,e,t){let n=new eo,s=new Ft,a=new Ft,o=new Yt,r=new mc({depthPacking:Df}),l=new vc,c={},d=t.maxTextureSize,p={[$i]:Un,[Un]:$i,[Ii]:Ii},f=new yn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ft},radius:{value:4}},vertexShader:jy,fragmentShader:Wy}),v=f.clone();v.defines.HORIZONTAL_PASS=1;let y=new ei;y.setAttribute("position",new Kt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new fn(y,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Wd;let h=this.type;this.render=function(D,P,I){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||D.length===0)return;let b=i.getRenderTarget(),M=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),B=i.state;B.setBlending(Yi),B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let N=h!==Pi&&this.type===Pi,J=h===Pi&&this.type!==Pi;for(let ue=0,G=D.length;ue<G;ue++){let q=D[ue],O=q.shadow;if(O===void 0){console.warn("THREE.WebGLShadowMap:",q,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);let Ue=O.getFrameExtents();if(s.multiply(Ue),a.copy(O.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(a.x=Math.floor(d/Ue.x),s.x=a.x*Ue.x,O.mapSize.x=a.x),s.y>d&&(a.y=Math.floor(d/Ue.y),s.y=a.y*Ue.y,O.mapSize.y=a.y)),O.map===null||N===!0||J===!0){let Ce=this.type!==Pi?{minFilter:wn,magFilter:wn}:{};O.map!==null&&O.map.dispose(),O.map=new Cn(s.x,s.y,Ce),O.map.texture.name=q.name+".shadowMap",O.camera.updateProjectionMatrix()}i.setRenderTarget(O.map),i.clear();let ae=O.getViewportCount();for(let Ce=0;Ce<ae;Ce++){let Be=O.getViewport(Ce);o.set(a.x*Be.x,a.y*Be.y,a.x*Be.z,a.y*Be.w),B.viewport(o),O.updateMatrices(q,Ce),n=O.getFrustum(),w(P,I,O.camera,q,this.type)}O.isPointLightShadow!==!0&&this.type===Pi&&k(O,I),O.needsUpdate=!1}h=this.type,m.needsUpdate=!1,i.setRenderTarget(b,M,C)};function k(D,P){let I=e.update(_);f.defines.VSM_SAMPLES!==D.blurSamples&&(f.defines.VSM_SAMPLES=D.blurSamples,v.defines.VSM_SAMPLES=D.blurSamples,f.needsUpdate=!0,v.needsUpdate=!0),D.mapPass===null&&(D.mapPass=new Cn(s.x,s.y)),f.uniforms.shadow_pass.value=D.map.texture,f.uniforms.resolution.value=D.mapSize,f.uniforms.radius.value=D.radius,i.setRenderTarget(D.mapPass),i.clear(),i.renderBufferDirect(P,null,I,f,_,null),v.uniforms.shadow_pass.value=D.mapPass.texture,v.uniforms.resolution.value=D.mapSize,v.uniforms.radius.value=D.radius,i.setRenderTarget(D.map),i.clear(),i.renderBufferDirect(P,null,I,v,_,null)}function z(D,P,I,b){let M=null,C=I.isPointLight===!0?D.customDistanceMaterial:D.customDepthMaterial;if(C!==void 0)M=C;else if(M=I.isPointLight===!0?l:r,i.localClippingEnabled&&P.clipShadows===!0&&Array.isArray(P.clippingPlanes)&&P.clippingPlanes.length!==0||P.displacementMap&&P.displacementScale!==0||P.alphaMap&&P.alphaTest>0||P.map&&P.alphaTest>0){let B=M.uuid,N=P.uuid,J=c[B];J===void 0&&(J={},c[B]=J);let ue=J[N];ue===void 0&&(ue=M.clone(),J[N]=ue,P.addEventListener("dispose",H)),M=ue}if(M.visible=P.visible,M.wireframe=P.wireframe,b===Pi?M.side=P.shadowSide!==null?P.shadowSide:P.side:M.side=P.shadowSide!==null?P.shadowSide:p[P.side],M.alphaMap=P.alphaMap,M.alphaTest=P.alphaTest,M.map=P.map,M.clipShadows=P.clipShadows,M.clippingPlanes=P.clippingPlanes,M.clipIntersection=P.clipIntersection,M.displacementMap=P.displacementMap,M.displacementScale=P.displacementScale,M.displacementBias=P.displacementBias,M.wireframeLinewidth=P.wireframeLinewidth,M.linewidth=P.linewidth,I.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let B=i.properties.get(M);B.light=I}return M}function w(D,P,I,b,M){if(D.visible===!1)return;if(D.layers.test(P.layers)&&(D.isMesh||D.isLine||D.isPoints)&&(D.castShadow||D.receiveShadow&&M===Pi)&&(!D.frustumCulled||n.intersectsObject(D))){D.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,D.matrixWorld);let N=e.update(D),J=D.material;if(Array.isArray(J)){let ue=N.groups;for(let G=0,q=ue.length;G<q;G++){let O=ue[G],Ue=J[O.materialIndex];if(Ue&&Ue.visible){let ae=z(D,Ue,b,M);D.onBeforeShadow(i,D,P,I,N,ae,O),i.renderBufferDirect(I,null,N,ae,D,O),D.onAfterShadow(i,D,P,I,N,ae,O)}}}else if(J.visible){let ue=z(D,J,b,M);D.onBeforeShadow(i,D,P,I,N,ue,null),i.renderBufferDirect(I,null,N,ue,D,null),D.onAfterShadow(i,D,P,I,N,ue,null)}}let B=D.children;for(let N=0,J=B.length;N<J;N++)w(B[N],P,I,b,M)}function H(D){D.target.removeEventListener("dispose",H);for(let I in c){let b=c[I],M=D.target.uuid;M in b&&(b[M].dispose(),delete b[M])}}}var Zy={[_l]:Ml,[bl]:wl,[Sl]:Tl,[ua]:El,[Ml]:_l,[wl]:bl,[Tl]:Sl,[El]:ua};function Yy(i,e){function t(){let j=!1,Ne=new Yt,Y=null,le=new Yt(0,0,0,0);return{setMask:function(_e){Y!==_e&&!j&&(i.colorMask(_e,_e,_e,_e),Y=_e)},setLocked:function(_e){j=_e},setClear:function(_e,me,Xe,nt,Q){Q===!0&&(_e*=nt,me*=nt,Xe*=nt),Ne.set(_e,me,Xe,nt),le.equals(Ne)===!1&&(i.clearColor(_e,me,Xe,nt),le.copy(Ne))},reset:function(){j=!1,Y=null,le.set(-1,0,0,0)}}}function n(){let j=!1,Ne=!1,Y=null,le=null,_e=null;return{setReversed:function(me){if(Ne!==me){let Xe=e.get("EXT_clip_control");Ne?Xe.clipControlEXT(Xe.LOWER_LEFT_EXT,Xe.ZERO_TO_ONE_EXT):Xe.clipControlEXT(Xe.LOWER_LEFT_EXT,Xe.NEGATIVE_ONE_TO_ONE_EXT);let nt=_e;_e=null,this.setClear(nt)}Ne=me},getReversed:function(){return Ne},setTest:function(me){me?De(i.DEPTH_TEST):je(i.DEPTH_TEST)},setMask:function(me){Y!==me&&!j&&(i.depthMask(me),Y=me)},setFunc:function(me){if(Ne&&(me=Zy[me]),le!==me){switch(me){case _l:i.depthFunc(i.NEVER);break;case Ml:i.depthFunc(i.ALWAYS);break;case bl:i.depthFunc(i.LESS);break;case ua:i.depthFunc(i.LEQUAL);break;case Sl:i.depthFunc(i.EQUAL);break;case El:i.depthFunc(i.GEQUAL);break;case wl:i.depthFunc(i.GREATER);break;case Tl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}le=me}},setLocked:function(me){j=me},setClear:function(me){_e!==me&&(Ne&&(me=1-me),i.clearDepth(me),_e=me)},reset:function(){j=!1,Y=null,le=null,_e=null,Ne=!1}}}function s(){let j=!1,Ne=null,Y=null,le=null,_e=null,me=null,Xe=null,nt=null,Q=null;return{setTest:function(we){j||(we?De(i.STENCIL_TEST):je(i.STENCIL_TEST))},setMask:function(we){Ne!==we&&!j&&(i.stencilMask(we),Ne=we)},setFunc:function(we,xe,Pe){(Y!==we||le!==xe||_e!==Pe)&&(i.stencilFunc(we,xe,Pe),Y=we,le=xe,_e=Pe)},setOp:function(we,xe,Pe){(me!==we||Xe!==xe||nt!==Pe)&&(i.stencilOp(we,xe,Pe),me=we,Xe=xe,nt=Pe)},setLocked:function(we){j=we},setClear:function(we){Q!==we&&(i.clearStencil(we),Q=we)},reset:function(){j=!1,Ne=null,Y=null,le=null,_e=null,me=null,Xe=null,nt=null,Q=null}}}let a=new t,o=new n,r=new s,l=new WeakMap,c=new WeakMap,d={},p={},f=new WeakMap,v=[],y=null,_=!1,m=null,h=null,k=null,z=null,w=null,H=null,D=null,P=new Ct(0,0,0),I=0,b=!1,M=null,C=null,B=null,N=null,J=null,ue=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),G=!1,q=0,O=i.getParameter(i.VERSION);O.indexOf("WebGL")!==-1?(q=parseFloat(/^WebGL (\d)/.exec(O)[1]),G=q>=1):O.indexOf("OpenGL ES")!==-1&&(q=parseFloat(/^OpenGL ES (\d)/.exec(O)[1]),G=q>=2);let Ue=null,ae={},Ce=i.getParameter(i.SCISSOR_BOX),Be=i.getParameter(i.VIEWPORT),it=new Yt().fromArray(Ce),he=new Yt().fromArray(Be);function Ae(j,Ne,Y,le){let _e=new Uint8Array(4),me=i.createTexture();i.bindTexture(j,me),i.texParameteri(j,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(j,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Xe=0;Xe<Y;Xe++)j===i.TEXTURE_3D||j===i.TEXTURE_2D_ARRAY?i.texImage3D(Ne,0,i.RGBA,1,1,le,0,i.RGBA,i.UNSIGNED_BYTE,_e):i.texImage2D(Ne+Xe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,_e);return me}let Ee={};Ee[i.TEXTURE_2D]=Ae(i.TEXTURE_2D,i.TEXTURE_2D,1),Ee[i.TEXTURE_CUBE_MAP]=Ae(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ee[i.TEXTURE_2D_ARRAY]=Ae(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ee[i.TEXTURE_3D]=Ae(i.TEXTURE_3D,i.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),r.setClear(0),De(i.DEPTH_TEST),o.setFunc(ua),ie(!1),Se(Ou),De(i.CULL_FACE),W(Yi);function De(j){d[j]!==!0&&(i.enable(j),d[j]=!0)}function je(j){d[j]!==!1&&(i.disable(j),d[j]=!1)}function Je(j,Ne){return p[j]!==Ne?(i.bindFramebuffer(j,Ne),p[j]=Ne,j===i.DRAW_FRAMEBUFFER&&(p[i.FRAMEBUFFER]=Ne),j===i.FRAMEBUFFER&&(p[i.DRAW_FRAMEBUFFER]=Ne),!0):!1}function He(j,Ne){let Y=v,le=!1;if(j){Y=f.get(Ne),Y===void 0&&(Y=[],f.set(Ne,Y));let _e=j.textures;if(Y.length!==_e.length||Y[0]!==i.COLOR_ATTACHMENT0){for(let me=0,Xe=_e.length;me<Xe;me++)Y[me]=i.COLOR_ATTACHMENT0+me;Y.length=_e.length,le=!0}}else Y[0]!==i.BACK&&(Y[0]=i.BACK,le=!0);le&&i.drawBuffers(Y)}function st(j){return y!==j?(i.useProgram(j),y=j,!0):!1}let We={[gs]:i.FUNC_ADD,[cf]:i.FUNC_SUBTRACT,[uf]:i.FUNC_REVERSE_SUBTRACT};We[df]=i.MIN,We[Dc]=i.MAX;let $e={[hf]:i.ZERO,[co]:i.ONE,[pf]:i.SRC_COLOR,[yl]:i.SRC_ALPHA,[xf]:i.SRC_ALPHA_SATURATE,[gf]:i.DST_COLOR,[mf]:i.DST_ALPHA,[ff]:i.ONE_MINUS_SRC_COLOR,[xl]:i.ONE_MINUS_SRC_ALPHA,[yf]:i.ONE_MINUS_DST_COLOR,[vf]:i.ONE_MINUS_DST_ALPHA,[_f]:i.CONSTANT_COLOR,[Mf]:i.ONE_MINUS_CONSTANT_COLOR,[bf]:i.CONSTANT_ALPHA,[Sf]:i.ONE_MINUS_CONSTANT_ALPHA};function W(j,Ne,Y,le,_e,me,Xe,nt,Q,we){if(j===Yi){_===!0&&(je(i.BLEND),_=!1);return}if(_===!1&&(De(i.BLEND),_=!0),j!==Lc){if(j!==m||we!==b){if((h!==gs||w!==gs)&&(i.blendEquation(i.FUNC_ADD),h=gs,w=gs),we)switch(j){case ra:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Gr:i.blendFunc(i.ONE,i.ONE);break;case Bu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Vu:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",j);break}else switch(j){case ra:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Gr:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Bu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Vu:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",j);break}k=null,z=null,H=null,D=null,P.set(0,0,0),I=0,m=j,b=we}return}_e=_e||Ne,me=me||Y,Xe=Xe||le,(Ne!==h||_e!==w)&&(i.blendEquationSeparate(We[Ne],We[_e]),h=Ne,w=_e),(Y!==k||le!==z||me!==H||Xe!==D)&&(i.blendFuncSeparate($e[Y],$e[le],$e[me],$e[Xe]),k=Y,z=le,H=me,D=Xe),(nt.equals(P)===!1||Q!==I)&&(i.blendColor(nt.r,nt.g,nt.b,Q),P.copy(nt),I=Q),m=j,b=!1}function _t(j,Ne){j.side===Ii?je(i.CULL_FACE):De(i.CULL_FACE);let Y=j.side===Un;Ne&&(Y=!Y),ie(Y),j.blending===ra&&j.transparent===!1?W(Yi):W(j.blending,j.blendEquation,j.blendSrc,j.blendDst,j.blendEquationAlpha,j.blendSrcAlpha,j.blendDstAlpha,j.blendColor,j.blendAlpha,j.premultipliedAlpha),o.setFunc(j.depthFunc),o.setTest(j.depthTest),o.setMask(j.depthWrite),a.setMask(j.colorWrite);let le=j.stencilWrite;r.setTest(le),le&&(r.setMask(j.stencilWriteMask),r.setFunc(j.stencilFunc,j.stencilRef,j.stencilFuncMask),r.setOp(j.stencilFail,j.stencilZFail,j.stencilZPass)),Me(j.polygonOffset,j.polygonOffsetFactor,j.polygonOffsetUnits),j.alphaToCoverage===!0?De(i.SAMPLE_ALPHA_TO_COVERAGE):je(i.SAMPLE_ALPHA_TO_COVERAGE)}function ie(j){M!==j&&(j?i.frontFace(i.CW):i.frontFace(i.CCW),M=j)}function Se(j){j!==rf?(De(i.CULL_FACE),j!==C&&(j===Ou?i.cullFace(i.BACK):j===of?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):je(i.CULL_FACE),C=j}function ze(j){j!==B&&(G&&i.lineWidth(j),B=j)}function Me(j,Ne,Y){j?(De(i.POLYGON_OFFSET_FILL),(N!==Ne||J!==Y)&&(i.polygonOffset(Ne,Y),N=Ne,J=Y)):je(i.POLYGON_OFFSET_FILL)}function pe(j){j?De(i.SCISSOR_TEST):je(i.SCISSOR_TEST)}function A(j){j===void 0&&(j=i.TEXTURE0+ue-1),Ue!==j&&(i.activeTexture(j),Ue=j)}function g(j,Ne,Y){Y===void 0&&(Ue===null?Y=i.TEXTURE0+ue-1:Y=Ue);let le=ae[Y];le===void 0&&(le={type:void 0,texture:void 0},ae[Y]=le),(le.type!==j||le.texture!==Ne)&&(Ue!==Y&&(i.activeTexture(Y),Ue=Y),i.bindTexture(j,Ne||Ee[j]),le.type=j,le.texture=Ne)}function L(){let j=ae[Ue];j!==void 0&&j.type!==void 0&&(i.bindTexture(j.type,null),j.type=void 0,j.texture=void 0)}function te(){try{i.compressedTexImage2D.apply(i,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function ve(){try{i.compressedTexImage3D.apply(i,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function fe(){try{i.texSubImage2D.apply(i,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function X(){try{i.texSubImage3D.apply(i,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function R(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function K(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function re(){try{i.texStorage2D.apply(i,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function Z(){try{i.texStorage3D.apply(i,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function ye(){try{i.texImage2D.apply(i,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function be(){try{i.texImage3D.apply(i,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function de(j){it.equals(j)===!1&&(i.scissor(j.x,j.y,j.z,j.w),it.copy(j))}function Ie(j){he.equals(j)===!1&&(i.viewport(j.x,j.y,j.z,j.w),he.copy(j))}function Ve(j,Ne){let Y=c.get(Ne);Y===void 0&&(Y=new WeakMap,c.set(Ne,Y));let le=Y.get(j);le===void 0&&(le=i.getUniformBlockIndex(Ne,j.name),Y.set(j,le))}function Fe(j,Ne){let le=c.get(Ne).get(j);l.get(Ne)!==le&&(i.uniformBlockBinding(Ne,le,j.__bindingPointIndex),l.set(Ne,le))}function lt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),d={},Ue=null,ae={},p={},f=new WeakMap,v=[],y=null,_=!1,m=null,h=null,k=null,z=null,w=null,H=null,D=null,P=new Ct(0,0,0),I=0,b=!1,M=null,C=null,B=null,N=null,J=null,it.set(0,0,i.canvas.width,i.canvas.height),he.set(0,0,i.canvas.width,i.canvas.height),a.reset(),o.reset(),r.reset()}return{buffers:{color:a,depth:o,stencil:r},enable:De,disable:je,bindFramebuffer:Je,drawBuffers:He,useProgram:st,setBlending:W,setMaterial:_t,setFlipSided:ie,setCullFace:Se,setLineWidth:ze,setPolygonOffset:Me,setScissorTest:pe,activeTexture:A,bindTexture:g,unbindTexture:L,compressedTexImage2D:te,compressedTexImage3D:ve,texImage2D:ye,texImage3D:be,updateUBOMapping:Ve,uniformBlockBinding:Fe,texStorage2D:re,texStorage3D:Z,texSubImage2D:fe,texSubImage3D:X,compressedTexSubImage2D:R,compressedTexSubImage3D:K,scissor:de,viewport:Ie,reset:lt}}function Nd(i,e,t,n){let s=qy(n);switch(t){case Kd:return i*e;case Qd:return i*e;case eh:return i*e*2;case Oc:return i*e/s.components*s.byteLength;case Bc:return i*e/s.components*s.byteLength;case th:return i*e*2/s.components*s.byteLength;case Vc:return i*e*2/s.components*s.byteLength;case Jd:return i*e*3/s.components*s.byteLength;case Dn:return i*e*4/s.components*s.byteLength;case Hc:return i*e*4/s.components*s.byteLength;case Nr:case Or:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Br:case Vr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Pl:case Ll:return Math.max(i,16)*Math.max(e,8)/4;case Rl:case Il:return Math.max(i,8)*Math.max(e,8)/2;case Dl:case Ul:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Fl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Nl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ol:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Bl:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Vl:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Hl:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Gl:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case jl:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Wl:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Xl:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Zl:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Yl:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case ql:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case $l:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Kl:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Hr:case Jl:case Ql:return Math.ceil(i/4)*Math.ceil(e/4)*16;case nh:case ec:return Math.ceil(i/4)*Math.ceil(e/4)*8;case tc:case nc:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function qy(i){switch(i){case Wn:case Yd:return{byteLength:1,components:1};case Xa:case qd:case As:return{byteLength:2,components:1};case Fc:case Nc:return{byteLength:2,components:4};case bs:case Uc:case gi:return{byteLength:4,components:1};case $d:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function $y(i,e,t,n,s,a,o){let r=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ft,d=new WeakMap,p,f=new WeakMap,v=!1;try{v=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(A,g){return v?new OffscreenCanvas(A,g):Xr("canvas")}function _(A,g,L){let te=1,ve=pe(A);if((ve.width>L||ve.height>L)&&(te=L/Math.max(ve.width,ve.height)),te<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let fe=Math.floor(te*ve.width),X=Math.floor(te*ve.height);p===void 0&&(p=y(fe,X));let R=g?y(fe,X):p;return R.width=fe,R.height=X,R.getContext("2d").drawImage(A,0,0,fe,X),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ve.width+"x"+ve.height+") to ("+fe+"x"+X+")."),R}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ve.width+"x"+ve.height+")."),A;return A}function m(A){return A.generateMipmaps}function h(A){i.generateMipmap(A)}function k(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function z(A,g,L,te,ve=!1){if(A!==null){if(i[A]!==void 0)return i[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let fe=g;if(g===i.RED&&(L===i.FLOAT&&(fe=i.R32F),L===i.HALF_FLOAT&&(fe=i.R16F),L===i.UNSIGNED_BYTE&&(fe=i.R8)),g===i.RED_INTEGER&&(L===i.UNSIGNED_BYTE&&(fe=i.R8UI),L===i.UNSIGNED_SHORT&&(fe=i.R16UI),L===i.UNSIGNED_INT&&(fe=i.R32UI),L===i.BYTE&&(fe=i.R8I),L===i.SHORT&&(fe=i.R16I),L===i.INT&&(fe=i.R32I)),g===i.RG&&(L===i.FLOAT&&(fe=i.RG32F),L===i.HALF_FLOAT&&(fe=i.RG16F),L===i.UNSIGNED_BYTE&&(fe=i.RG8)),g===i.RG_INTEGER&&(L===i.UNSIGNED_BYTE&&(fe=i.RG8UI),L===i.UNSIGNED_SHORT&&(fe=i.RG16UI),L===i.UNSIGNED_INT&&(fe=i.RG32UI),L===i.BYTE&&(fe=i.RG8I),L===i.SHORT&&(fe=i.RG16I),L===i.INT&&(fe=i.RG32I)),g===i.RGB_INTEGER&&(L===i.UNSIGNED_BYTE&&(fe=i.RGB8UI),L===i.UNSIGNED_SHORT&&(fe=i.RGB16UI),L===i.UNSIGNED_INT&&(fe=i.RGB32UI),L===i.BYTE&&(fe=i.RGB8I),L===i.SHORT&&(fe=i.RGB16I),L===i.INT&&(fe=i.RGB32I)),g===i.RGBA_INTEGER&&(L===i.UNSIGNED_BYTE&&(fe=i.RGBA8UI),L===i.UNSIGNED_SHORT&&(fe=i.RGBA16UI),L===i.UNSIGNED_INT&&(fe=i.RGBA32UI),L===i.BYTE&&(fe=i.RGBA8I),L===i.SHORT&&(fe=i.RGBA16I),L===i.INT&&(fe=i.RGBA32I)),g===i.RGB&&L===i.UNSIGNED_INT_5_9_9_9_REV&&(fe=i.RGB9_E5),g===i.RGBA){let X=ve?ho:It.getTransfer(te);L===i.FLOAT&&(fe=i.RGBA32F),L===i.HALF_FLOAT&&(fe=i.RGBA16F),L===i.UNSIGNED_BYTE&&(fe=X===Vt?i.SRGB8_ALPHA8:i.RGBA8),L===i.UNSIGNED_SHORT_4_4_4_4&&(fe=i.RGBA4),L===i.UNSIGNED_SHORT_5_5_5_1&&(fe=i.RGB5_A1)}return(fe===i.R16F||fe===i.R32F||fe===i.RG16F||fe===i.RG32F||fe===i.RGBA16F||fe===i.RGBA32F)&&e.get("EXT_color_buffer_float"),fe}function w(A,g){let L;return A?g===null||g===bs||g===pa?L=i.DEPTH24_STENCIL8:g===gi?L=i.DEPTH32F_STENCIL8:g===Xa&&(L=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):g===null||g===bs||g===pa?L=i.DEPTH_COMPONENT24:g===gi?L=i.DEPTH_COMPONENT32F:g===Xa&&(L=i.DEPTH_COMPONENT16),L}function H(A,g){return m(A)===!0||A.isFramebufferTexture&&A.minFilter!==wn&&A.minFilter!==jn?Math.log2(Math.max(g.width,g.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?g.mipmaps.length:1}function D(A){let g=A.target;g.removeEventListener("dispose",D),I(g),g.isVideoTexture&&d.delete(g)}function P(A){let g=A.target;g.removeEventListener("dispose",P),M(g)}function I(A){let g=n.get(A);if(g.__webglInit===void 0)return;let L=A.source,te=f.get(L);if(te){let ve=te[g.__cacheKey];ve.usedTimes--,ve.usedTimes===0&&b(A),Object.keys(te).length===0&&f.delete(L)}n.remove(A)}function b(A){let g=n.get(A);i.deleteTexture(g.__webglTexture);let L=A.source,te=f.get(L);delete te[g.__cacheKey],o.memory.textures--}function M(A){let g=n.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),n.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(g.__webglFramebuffer[te]))for(let ve=0;ve<g.__webglFramebuffer[te].length;ve++)i.deleteFramebuffer(g.__webglFramebuffer[te][ve]);else i.deleteFramebuffer(g.__webglFramebuffer[te]);g.__webglDepthbuffer&&i.deleteRenderbuffer(g.__webglDepthbuffer[te])}else{if(Array.isArray(g.__webglFramebuffer))for(let te=0;te<g.__webglFramebuffer.length;te++)i.deleteFramebuffer(g.__webglFramebuffer[te]);else i.deleteFramebuffer(g.__webglFramebuffer);if(g.__webglDepthbuffer&&i.deleteRenderbuffer(g.__webglDepthbuffer),g.__webglMultisampledFramebuffer&&i.deleteFramebuffer(g.__webglMultisampledFramebuffer),g.__webglColorRenderbuffer)for(let te=0;te<g.__webglColorRenderbuffer.length;te++)g.__webglColorRenderbuffer[te]&&i.deleteRenderbuffer(g.__webglColorRenderbuffer[te]);g.__webglDepthRenderbuffer&&i.deleteRenderbuffer(g.__webglDepthRenderbuffer)}let L=A.textures;for(let te=0,ve=L.length;te<ve;te++){let fe=n.get(L[te]);fe.__webglTexture&&(i.deleteTexture(fe.__webglTexture),o.memory.textures--),n.remove(L[te])}n.remove(A)}let C=0;function B(){C=0}function N(){let A=C;return A>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+s.maxTextures),C+=1,A}function J(A){let g=[];return g.push(A.wrapS),g.push(A.wrapT),g.push(A.wrapR||0),g.push(A.magFilter),g.push(A.minFilter),g.push(A.anisotropy),g.push(A.internalFormat),g.push(A.format),g.push(A.type),g.push(A.generateMipmaps),g.push(A.premultiplyAlpha),g.push(A.flipY),g.push(A.unpackAlignment),g.push(A.colorSpace),g.join()}function ue(A,g){let L=n.get(A);if(A.isVideoTexture&&ze(A),A.isRenderTargetTexture===!1&&A.version>0&&L.__version!==A.version){let te=A.image;if(te===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(te.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{he(L,A,g);return}}t.bindTexture(i.TEXTURE_2D,L.__webglTexture,i.TEXTURE0+g)}function G(A,g){let L=n.get(A);if(A.version>0&&L.__version!==A.version){he(L,A,g);return}t.bindTexture(i.TEXTURE_2D_ARRAY,L.__webglTexture,i.TEXTURE0+g)}function q(A,g){let L=n.get(A);if(A.version>0&&L.__version!==A.version){he(L,A,g);return}t.bindTexture(i.TEXTURE_3D,L.__webglTexture,i.TEXTURE0+g)}function O(A,g){let L=n.get(A);if(A.version>0&&L.__version!==A.version){Ae(L,A,g);return}t.bindTexture(i.TEXTURE_CUBE_MAP,L.__webglTexture,i.TEXTURE0+g)}let Ue={[zl]:i.REPEAT,[_s]:i.CLAMP_TO_EDGE,[Cl]:i.MIRRORED_REPEAT},ae={[wn]:i.NEAREST,[If]:i.NEAREST_MIPMAP_NEAREST,[pr]:i.NEAREST_MIPMAP_LINEAR,[jn]:i.LINEAR,[jo]:i.LINEAR_MIPMAP_NEAREST,[Ms]:i.LINEAR_MIPMAP_LINEAR},Ce={[Nf]:i.NEVER,[jf]:i.ALWAYS,[Of]:i.LESS,[ih]:i.LEQUAL,[Bf]:i.EQUAL,[Gf]:i.GEQUAL,[Vf]:i.GREATER,[Hf]:i.NOTEQUAL};function Be(A,g){if(g.type===gi&&e.has("OES_texture_float_linear")===!1&&(g.magFilter===jn||g.magFilter===jo||g.magFilter===pr||g.magFilter===Ms||g.minFilter===jn||g.minFilter===jo||g.minFilter===pr||g.minFilter===Ms)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(A,i.TEXTURE_WRAP_S,Ue[g.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,Ue[g.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,Ue[g.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,ae[g.magFilter]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,ae[g.minFilter]),g.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,Ce[g.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(g.magFilter===wn||g.minFilter!==pr&&g.minFilter!==Ms||g.type===gi&&e.has("OES_texture_float_linear")===!1)return;if(g.anisotropy>1||n.get(g).__currentAnisotropy){let L=e.get("EXT_texture_filter_anisotropic");i.texParameterf(A,L.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(g.anisotropy,s.getMaxAnisotropy())),n.get(g).__currentAnisotropy=g.anisotropy}}}function it(A,g){let L=!1;A.__webglInit===void 0&&(A.__webglInit=!0,g.addEventListener("dispose",D));let te=g.source,ve=f.get(te);ve===void 0&&(ve={},f.set(te,ve));let fe=J(g);if(fe!==A.__cacheKey){ve[fe]===void 0&&(ve[fe]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,L=!0),ve[fe].usedTimes++;let X=ve[A.__cacheKey];X!==void 0&&(ve[A.__cacheKey].usedTimes--,X.usedTimes===0&&b(g)),A.__cacheKey=fe,A.__webglTexture=ve[fe].texture}return L}function he(A,g,L){let te=i.TEXTURE_2D;(g.isDataArrayTexture||g.isCompressedArrayTexture)&&(te=i.TEXTURE_2D_ARRAY),g.isData3DTexture&&(te=i.TEXTURE_3D);let ve=it(A,g),fe=g.source;t.bindTexture(te,A.__webglTexture,i.TEXTURE0+L);let X=n.get(fe);if(fe.version!==X.__version||ve===!0){t.activeTexture(i.TEXTURE0+L);let R=It.getPrimaries(It.workingColorSpace),K=g.colorSpace===Zi?null:It.getPrimaries(g.colorSpace),re=g.colorSpace===Zi||R===K?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,g.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,g.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,g.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,re);let Z=_(g.image,!1,s.maxTextureSize);Z=Me(g,Z);let ye=a.convert(g.format,g.colorSpace),be=a.convert(g.type),de=z(g.internalFormat,ye,be,g.colorSpace,g.isVideoTexture);Be(te,g);let Ie,Ve=g.mipmaps,Fe=g.isVideoTexture!==!0,lt=X.__version===void 0||ve===!0,j=fe.dataReady,Ne=H(g,Z);if(g.isDepthTexture)de=w(g.format===fa,g.type),lt&&(Fe?t.texStorage2D(i.TEXTURE_2D,1,de,Z.width,Z.height):t.texImage2D(i.TEXTURE_2D,0,de,Z.width,Z.height,0,ye,be,null));else if(g.isDataTexture)if(Ve.length>0){Fe&&lt&&t.texStorage2D(i.TEXTURE_2D,Ne,de,Ve[0].width,Ve[0].height);for(let Y=0,le=Ve.length;Y<le;Y++)Ie=Ve[Y],Fe?j&&t.texSubImage2D(i.TEXTURE_2D,Y,0,0,Ie.width,Ie.height,ye,be,Ie.data):t.texImage2D(i.TEXTURE_2D,Y,de,Ie.width,Ie.height,0,ye,be,Ie.data);g.generateMipmaps=!1}else Fe?(lt&&t.texStorage2D(i.TEXTURE_2D,Ne,de,Z.width,Z.height),j&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Z.width,Z.height,ye,be,Z.data)):t.texImage2D(i.TEXTURE_2D,0,de,Z.width,Z.height,0,ye,be,Z.data);else if(g.isCompressedTexture)if(g.isCompressedArrayTexture){Fe&&lt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ne,de,Ve[0].width,Ve[0].height,Z.depth);for(let Y=0,le=Ve.length;Y<le;Y++)if(Ie=Ve[Y],g.format!==Dn)if(ye!==null)if(Fe){if(j)if(g.layerUpdates.size>0){let _e=Nd(Ie.width,Ie.height,g.format,g.type);for(let me of g.layerUpdates){let Xe=Ie.data.subarray(me*_e/Ie.data.BYTES_PER_ELEMENT,(me+1)*_e/Ie.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Y,0,0,me,Ie.width,Ie.height,1,ye,Xe)}g.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Y,0,0,0,Ie.width,Ie.height,Z.depth,ye,Ie.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,Y,de,Ie.width,Ie.height,Z.depth,0,Ie.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Fe?j&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,Y,0,0,0,Ie.width,Ie.height,Z.depth,ye,be,Ie.data):t.texImage3D(i.TEXTURE_2D_ARRAY,Y,de,Ie.width,Ie.height,Z.depth,0,ye,be,Ie.data)}else{Fe&&lt&&t.texStorage2D(i.TEXTURE_2D,Ne,de,Ve[0].width,Ve[0].height);for(let Y=0,le=Ve.length;Y<le;Y++)Ie=Ve[Y],g.format!==Dn?ye!==null?Fe?j&&t.compressedTexSubImage2D(i.TEXTURE_2D,Y,0,0,Ie.width,Ie.height,ye,Ie.data):t.compressedTexImage2D(i.TEXTURE_2D,Y,de,Ie.width,Ie.height,0,Ie.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Fe?j&&t.texSubImage2D(i.TEXTURE_2D,Y,0,0,Ie.width,Ie.height,ye,be,Ie.data):t.texImage2D(i.TEXTURE_2D,Y,de,Ie.width,Ie.height,0,ye,be,Ie.data)}else if(g.isDataArrayTexture)if(Fe){if(lt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ne,de,Z.width,Z.height,Z.depth),j)if(g.layerUpdates.size>0){let Y=Nd(Z.width,Z.height,g.format,g.type);for(let le of g.layerUpdates){let _e=Z.data.subarray(le*Y/Z.data.BYTES_PER_ELEMENT,(le+1)*Y/Z.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,le,Z.width,Z.height,1,ye,be,_e)}g.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,ye,be,Z.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,de,Z.width,Z.height,Z.depth,0,ye,be,Z.data);else if(g.isData3DTexture)Fe?(lt&&t.texStorage3D(i.TEXTURE_3D,Ne,de,Z.width,Z.height,Z.depth),j&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,ye,be,Z.data)):t.texImage3D(i.TEXTURE_3D,0,de,Z.width,Z.height,Z.depth,0,ye,be,Z.data);else if(g.isFramebufferTexture){if(lt)if(Fe)t.texStorage2D(i.TEXTURE_2D,Ne,de,Z.width,Z.height);else{let Y=Z.width,le=Z.height;for(let _e=0;_e<Ne;_e++)t.texImage2D(i.TEXTURE_2D,_e,de,Y,le,0,ye,be,null),Y>>=1,le>>=1}}else if(Ve.length>0){if(Fe&&lt){let Y=pe(Ve[0]);t.texStorage2D(i.TEXTURE_2D,Ne,de,Y.width,Y.height)}for(let Y=0,le=Ve.length;Y<le;Y++)Ie=Ve[Y],Fe?j&&t.texSubImage2D(i.TEXTURE_2D,Y,0,0,ye,be,Ie):t.texImage2D(i.TEXTURE_2D,Y,de,ye,be,Ie);g.generateMipmaps=!1}else if(Fe){if(lt){let Y=pe(Z);t.texStorage2D(i.TEXTURE_2D,Ne,de,Y.width,Y.height)}j&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ye,be,Z)}else t.texImage2D(i.TEXTURE_2D,0,de,ye,be,Z);m(g)&&h(te),X.__version=fe.version,g.onUpdate&&g.onUpdate(g)}A.__version=g.version}function Ae(A,g,L){if(g.image.length!==6)return;let te=it(A,g),ve=g.source;t.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+L);let fe=n.get(ve);if(ve.version!==fe.__version||te===!0){t.activeTexture(i.TEXTURE0+L);let X=It.getPrimaries(It.workingColorSpace),R=g.colorSpace===Zi?null:It.getPrimaries(g.colorSpace),K=g.colorSpace===Zi||X===R?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,g.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,g.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,g.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,K);let re=g.isCompressedTexture||g.image[0].isCompressedTexture,Z=g.image[0]&&g.image[0].isDataTexture,ye=[];for(let le=0;le<6;le++)!re&&!Z?ye[le]=_(g.image[le],!0,s.maxCubemapSize):ye[le]=Z?g.image[le].image:g.image[le],ye[le]=Me(g,ye[le]);let be=ye[0],de=a.convert(g.format,g.colorSpace),Ie=a.convert(g.type),Ve=z(g.internalFormat,de,Ie,g.colorSpace),Fe=g.isVideoTexture!==!0,lt=fe.__version===void 0||te===!0,j=ve.dataReady,Ne=H(g,be);Be(i.TEXTURE_CUBE_MAP,g);let Y;if(re){Fe&&lt&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ne,Ve,be.width,be.height);for(let le=0;le<6;le++){Y=ye[le].mipmaps;for(let _e=0;_e<Y.length;_e++){let me=Y[_e];g.format!==Dn?de!==null?Fe?j&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,_e,0,0,me.width,me.height,de,me.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,_e,Ve,me.width,me.height,0,me.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Fe?j&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,_e,0,0,me.width,me.height,de,Ie,me.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,_e,Ve,me.width,me.height,0,de,Ie,me.data)}}}else{if(Y=g.mipmaps,Fe&&lt){Y.length>0&&Ne++;let le=pe(ye[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ne,Ve,le.width,le.height)}for(let le=0;le<6;le++)if(Z){Fe?j&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,0,0,ye[le].width,ye[le].height,de,Ie,ye[le].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,Ve,ye[le].width,ye[le].height,0,de,Ie,ye[le].data);for(let _e=0;_e<Y.length;_e++){let Xe=Y[_e].image[le].image;Fe?j&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,_e+1,0,0,Xe.width,Xe.height,de,Ie,Xe.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,_e+1,Ve,Xe.width,Xe.height,0,de,Ie,Xe.data)}}else{Fe?j&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,0,0,de,Ie,ye[le]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,Ve,de,Ie,ye[le]);for(let _e=0;_e<Y.length;_e++){let me=Y[_e];Fe?j&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,_e+1,0,0,de,Ie,me.image[le]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,_e+1,Ve,de,Ie,me.image[le])}}}m(g)&&h(i.TEXTURE_CUBE_MAP),fe.__version=ve.version,g.onUpdate&&g.onUpdate(g)}A.__version=g.version}function Ee(A,g,L,te,ve,fe){let X=a.convert(L.format,L.colorSpace),R=a.convert(L.type),K=z(L.internalFormat,X,R,L.colorSpace),re=n.get(g),Z=n.get(L);if(Z.__renderTarget=g,!re.__hasExternalTextures){let ye=Math.max(1,g.width>>fe),be=Math.max(1,g.height>>fe);ve===i.TEXTURE_3D||ve===i.TEXTURE_2D_ARRAY?t.texImage3D(ve,fe,K,ye,be,g.depth,0,X,R,null):t.texImage2D(ve,fe,K,ye,be,0,X,R,null)}t.bindFramebuffer(i.FRAMEBUFFER,A),Se(g)?r.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,te,ve,Z.__webglTexture,0,ie(g)):(ve===i.TEXTURE_2D||ve>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ve<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,te,ve,Z.__webglTexture,fe),t.bindFramebuffer(i.FRAMEBUFFER,null)}function De(A,g,L){if(i.bindRenderbuffer(i.RENDERBUFFER,A),g.depthBuffer){let te=g.depthTexture,ve=te&&te.isDepthTexture?te.type:null,fe=w(g.stencilBuffer,ve),X=g.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,R=ie(g);Se(g)?r.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,R,fe,g.width,g.height):L?i.renderbufferStorageMultisample(i.RENDERBUFFER,R,fe,g.width,g.height):i.renderbufferStorage(i.RENDERBUFFER,fe,g.width,g.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,X,i.RENDERBUFFER,A)}else{let te=g.textures;for(let ve=0;ve<te.length;ve++){let fe=te[ve],X=a.convert(fe.format,fe.colorSpace),R=a.convert(fe.type),K=z(fe.internalFormat,X,R,fe.colorSpace),re=ie(g);L&&Se(g)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,re,K,g.width,g.height):Se(g)?r.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,re,K,g.width,g.height):i.renderbufferStorage(i.RENDERBUFFER,K,g.width,g.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function je(A,g){if(g&&g.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,A),!(g.depthTexture&&g.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let te=n.get(g.depthTexture);te.__renderTarget=g,(!te.__webglTexture||g.depthTexture.image.width!==g.width||g.depthTexture.image.height!==g.height)&&(g.depthTexture.image.width=g.width,g.depthTexture.image.height=g.height,g.depthTexture.needsUpdate=!0),ue(g.depthTexture,0);let ve=te.__webglTexture,fe=ie(g);if(g.depthTexture.format===oa)Se(g)?r.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ve,0,fe):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ve,0);else if(g.depthTexture.format===fa)Se(g)?r.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ve,0,fe):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ve,0);else throw new Error("Unknown depthTexture format")}function Je(A){let g=n.get(A),L=A.isWebGLCubeRenderTarget===!0;if(g.__boundDepthTexture!==A.depthTexture){let te=A.depthTexture;if(g.__depthDisposeCallback&&g.__depthDisposeCallback(),te){let ve=()=>{delete g.__boundDepthTexture,delete g.__depthDisposeCallback,te.removeEventListener("dispose",ve)};te.addEventListener("dispose",ve),g.__depthDisposeCallback=ve}g.__boundDepthTexture=te}if(A.depthTexture&&!g.__autoAllocateDepthBuffer){if(L)throw new Error("target.depthTexture not supported in Cube render targets");je(g.__webglFramebuffer,A)}else if(L){g.__webglDepthbuffer=[];for(let te=0;te<6;te++)if(t.bindFramebuffer(i.FRAMEBUFFER,g.__webglFramebuffer[te]),g.__webglDepthbuffer[te]===void 0)g.__webglDepthbuffer[te]=i.createRenderbuffer(),De(g.__webglDepthbuffer[te],A,!1);else{let ve=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,fe=g.__webglDepthbuffer[te];i.bindRenderbuffer(i.RENDERBUFFER,fe),i.framebufferRenderbuffer(i.FRAMEBUFFER,ve,i.RENDERBUFFER,fe)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,g.__webglFramebuffer),g.__webglDepthbuffer===void 0)g.__webglDepthbuffer=i.createRenderbuffer(),De(g.__webglDepthbuffer,A,!1);else{let te=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ve=g.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ve),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,ve)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function He(A,g,L){let te=n.get(A);g!==void 0&&Ee(te.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),L!==void 0&&Je(A)}function st(A){let g=A.texture,L=n.get(A),te=n.get(g);A.addEventListener("dispose",P);let ve=A.textures,fe=A.isWebGLCubeRenderTarget===!0,X=ve.length>1;if(X||(te.__webglTexture===void 0&&(te.__webglTexture=i.createTexture()),te.__version=g.version,o.memory.textures++),fe){L.__webglFramebuffer=[];for(let R=0;R<6;R++)if(g.mipmaps&&g.mipmaps.length>0){L.__webglFramebuffer[R]=[];for(let K=0;K<g.mipmaps.length;K++)L.__webglFramebuffer[R][K]=i.createFramebuffer()}else L.__webglFramebuffer[R]=i.createFramebuffer()}else{if(g.mipmaps&&g.mipmaps.length>0){L.__webglFramebuffer=[];for(let R=0;R<g.mipmaps.length;R++)L.__webglFramebuffer[R]=i.createFramebuffer()}else L.__webglFramebuffer=i.createFramebuffer();if(X)for(let R=0,K=ve.length;R<K;R++){let re=n.get(ve[R]);re.__webglTexture===void 0&&(re.__webglTexture=i.createTexture(),o.memory.textures++)}if(A.samples>0&&Se(A)===!1){L.__webglMultisampledFramebuffer=i.createFramebuffer(),L.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,L.__webglMultisampledFramebuffer);for(let R=0;R<ve.length;R++){let K=ve[R];L.__webglColorRenderbuffer[R]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,L.__webglColorRenderbuffer[R]);let re=a.convert(K.format,K.colorSpace),Z=a.convert(K.type),ye=z(K.internalFormat,re,Z,K.colorSpace,A.isXRRenderTarget===!0),be=ie(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,be,ye,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+R,i.RENDERBUFFER,L.__webglColorRenderbuffer[R])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(L.__webglDepthRenderbuffer=i.createRenderbuffer(),De(L.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(fe){t.bindTexture(i.TEXTURE_CUBE_MAP,te.__webglTexture),Be(i.TEXTURE_CUBE_MAP,g);for(let R=0;R<6;R++)if(g.mipmaps&&g.mipmaps.length>0)for(let K=0;K<g.mipmaps.length;K++)Ee(L.__webglFramebuffer[R][K],A,g,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+R,K);else Ee(L.__webglFramebuffer[R],A,g,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+R,0);m(g)&&h(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(X){for(let R=0,K=ve.length;R<K;R++){let re=ve[R],Z=n.get(re);t.bindTexture(i.TEXTURE_2D,Z.__webglTexture),Be(i.TEXTURE_2D,re),Ee(L.__webglFramebuffer,A,re,i.COLOR_ATTACHMENT0+R,i.TEXTURE_2D,0),m(re)&&h(i.TEXTURE_2D)}t.unbindTexture()}else{let R=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(R=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(R,te.__webglTexture),Be(R,g),g.mipmaps&&g.mipmaps.length>0)for(let K=0;K<g.mipmaps.length;K++)Ee(L.__webglFramebuffer[K],A,g,i.COLOR_ATTACHMENT0,R,K);else Ee(L.__webglFramebuffer,A,g,i.COLOR_ATTACHMENT0,R,0);m(g)&&h(R),t.unbindTexture()}A.depthBuffer&&Je(A)}function We(A){let g=A.textures;for(let L=0,te=g.length;L<te;L++){let ve=g[L];if(m(ve)){let fe=k(A),X=n.get(ve).__webglTexture;t.bindTexture(fe,X),h(fe),t.unbindTexture()}}}let $e=[],W=[];function _t(A){if(A.samples>0){if(Se(A)===!1){let g=A.textures,L=A.width,te=A.height,ve=i.COLOR_BUFFER_BIT,fe=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,X=n.get(A),R=g.length>1;if(R)for(let K=0;K<g.length;K++)t.bindFramebuffer(i.FRAMEBUFFER,X.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+K,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,X.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+K,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,X.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,X.__webglFramebuffer);for(let K=0;K<g.length;K++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(ve|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(ve|=i.STENCIL_BUFFER_BIT)),R){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,X.__webglColorRenderbuffer[K]);let re=n.get(g[K]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,re,0)}i.blitFramebuffer(0,0,L,te,0,0,L,te,ve,i.NEAREST),l===!0&&($e.length=0,W.length=0,$e.push(i.COLOR_ATTACHMENT0+K),A.depthBuffer&&A.resolveDepthBuffer===!1&&($e.push(fe),W.push(fe),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,W)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,$e))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),R)for(let K=0;K<g.length;K++){t.bindFramebuffer(i.FRAMEBUFFER,X.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+K,i.RENDERBUFFER,X.__webglColorRenderbuffer[K]);let re=n.get(g[K]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,X.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+K,i.TEXTURE_2D,re,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,X.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&l){let g=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[g])}}}function ie(A){return Math.min(s.maxSamples,A.samples)}function Se(A){let g=n.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&g.__useRenderToTexture!==!1}function ze(A){let g=o.render.frame;d.get(A)!==g&&(d.set(A,g),A.update())}function Me(A,g){let L=A.colorSpace,te=A.format,ve=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||L!==Ma&&L!==Zi&&(It.getTransfer(L)===Vt?(te!==Dn||ve!==Wn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",L)),g}function pe(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=N,this.resetTextureUnits=B,this.setTexture2D=ue,this.setTexture2DArray=G,this.setTexture3D=q,this.setTextureCube=O,this.rebindTextures=He,this.setupRenderTarget=st,this.updateRenderTargetMipmap=We,this.updateMultisampleRenderTarget=_t,this.setupDepthRenderbuffer=Je,this.setupFrameBufferTexture=Ee,this.useMultisampledRTT=Se}function Ky(i,e){function t(n,s=Zi){let a,o=It.getTransfer(s);if(n===Wn)return i.UNSIGNED_BYTE;if(n===Fc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Nc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===$d)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Yd)return i.BYTE;if(n===qd)return i.SHORT;if(n===Xa)return i.UNSIGNED_SHORT;if(n===Uc)return i.INT;if(n===bs)return i.UNSIGNED_INT;if(n===gi)return i.FLOAT;if(n===As)return i.HALF_FLOAT;if(n===Kd)return i.ALPHA;if(n===Jd)return i.RGB;if(n===Dn)return i.RGBA;if(n===Qd)return i.LUMINANCE;if(n===eh)return i.LUMINANCE_ALPHA;if(n===oa)return i.DEPTH_COMPONENT;if(n===fa)return i.DEPTH_STENCIL;if(n===Oc)return i.RED;if(n===Bc)return i.RED_INTEGER;if(n===th)return i.RG;if(n===Vc)return i.RG_INTEGER;if(n===Hc)return i.RGBA_INTEGER;if(n===Nr||n===Or||n===Br||n===Vr)if(o===Vt)if(a=e.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(n===Nr)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Or)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Br)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Vr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=e.get("WEBGL_compressed_texture_s3tc"),a!==null){if(n===Nr)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Or)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Br)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Vr)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Rl||n===Pl||n===Il||n===Ll)if(a=e.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(n===Rl)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Pl)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Il)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ll)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Dl||n===Ul||n===Fl)if(a=e.get("WEBGL_compressed_texture_etc"),a!==null){if(n===Dl||n===Ul)return o===Vt?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(n===Fl)return o===Vt?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Nl||n===Ol||n===Bl||n===Vl||n===Hl||n===Gl||n===jl||n===Wl||n===Xl||n===Zl||n===Yl||n===ql||n===$l||n===Kl)if(a=e.get("WEBGL_compressed_texture_astc"),a!==null){if(n===Nl)return o===Vt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Ol)return o===Vt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Bl)return o===Vt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Vl)return o===Vt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Hl)return o===Vt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Gl)return o===Vt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===jl)return o===Vt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Wl)return o===Vt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Xl)return o===Vt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Zl)return o===Vt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Yl)return o===Vt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ql)return o===Vt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===$l)return o===Vt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Kl)return o===Vt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Hr||n===Jl||n===Ql)if(a=e.get("EXT_texture_compression_bptc"),a!==null){if(n===Hr)return o===Vt?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Jl)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ql)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===nh||n===ec||n===tc||n===nc)if(a=e.get("EXT_texture_compression_rgtc"),a!==null){if(n===Hr)return a.COMPRESSED_RED_RGTC1_EXT;if(n===ec)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===tc)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===nc)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===pa?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var gc=class extends zn{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},aa=class extends Qn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Jy={type:"move"},Wa=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new aa,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new aa,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new ge,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new ge),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new aa,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new ge,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new ge),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,a=null,o=null,r=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let _ of e.hand.values()){let m=t.getJointPose(_,n),h=this._getHandJoint(c,_);m!==null&&(h.matrix.fromArray(m.transform.matrix),h.matrix.decompose(h.position,h.rotation,h.scale),h.matrixWorldNeedsUpdate=!0,h.jointRadius=m.radius),h.visible=m!==null}let d=c.joints["index-finger-tip"],p=c.joints["thumb-tip"],f=d.position.distanceTo(p.position),v=.02,y=.005;c.inputState.pinching&&f>v+y?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=v-y&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(a=t.getPose(e.gripSpace,n),a!==null&&(l.matrix.fromArray(a.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,a.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(a.linearVelocity)):l.hasLinearVelocity=!1,a.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(a.angularVelocity)):l.hasAngularVelocity=!1));r!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&a!==null&&(s=a),s!==null&&(r.matrix.fromArray(s.transform.matrix),r.matrix.decompose(r.position,r.rotation,r.scale),r.matrixWorldNeedsUpdate=!0,s.linearVelocity?(r.hasLinearVelocity=!0,r.linearVelocity.copy(s.linearVelocity)):r.hasLinearVelocity=!1,s.angularVelocity?(r.hasAngularVelocity=!0,r.angularVelocity.copy(s.angularVelocity)):r.hasAngularVelocity=!1,this.dispatchEvent(Jy)))}return r!==null&&(r.visible=s!==null),l!==null&&(l.visible=a!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new aa;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Qy=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,ex=`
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

}`,yc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){let s=new Xn,a=e.properties.get(s);a.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new yn({vertexShader:Qy,fragmentShader:ex,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new fn(new va(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},xc=class extends Ki{constructor(e,t){super();let n=this,s=null,a=1,o=null,r="local-floor",l=1,c=null,d=null,p=null,f=null,v=null,y=null,_=new yc,m=t.getContextAttributes(),h=null,k=null,z=[],w=[],H=new Ft,D=null,P=new zn;P.viewport=new Yt;let I=new zn;I.viewport=new Yt;let b=[P,I],M=new gc,C=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(he){let Ae=z[he];return Ae===void 0&&(Ae=new Wa,z[he]=Ae),Ae.getTargetRaySpace()},this.getControllerGrip=function(he){let Ae=z[he];return Ae===void 0&&(Ae=new Wa,z[he]=Ae),Ae.getGripSpace()},this.getHand=function(he){let Ae=z[he];return Ae===void 0&&(Ae=new Wa,z[he]=Ae),Ae.getHandSpace()};function N(he){let Ae=w.indexOf(he.inputSource);if(Ae===-1)return;let Ee=z[Ae];Ee!==void 0&&(Ee.update(he.inputSource,he.frame,c||o),Ee.dispatchEvent({type:he.type,data:he.inputSource}))}function J(){s.removeEventListener("select",N),s.removeEventListener("selectstart",N),s.removeEventListener("selectend",N),s.removeEventListener("squeeze",N),s.removeEventListener("squeezestart",N),s.removeEventListener("squeezeend",N),s.removeEventListener("end",J),s.removeEventListener("inputsourceschange",ue);for(let he=0;he<z.length;he++){let Ae=w[he];Ae!==null&&(w[he]=null,z[he].disconnect(Ae))}C=null,B=null,_.reset(),e.setRenderTarget(h),v=null,f=null,p=null,s=null,k=null,it.stop(),n.isPresenting=!1,e.setPixelRatio(D),e.setSize(H.width,H.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(he){a=he,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(he){r=he,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(he){c=he},this.getBaseLayer=function(){return f!==null?f:v},this.getBinding=function(){return p},this.getFrame=function(){return y},this.getSession=function(){return s},this.setSession=async function(he){if(s=he,s!==null){if(h=e.getRenderTarget(),s.addEventListener("select",N),s.addEventListener("selectstart",N),s.addEventListener("selectend",N),s.addEventListener("squeeze",N),s.addEventListener("squeezestart",N),s.addEventListener("squeezeend",N),s.addEventListener("end",J),s.addEventListener("inputsourceschange",ue),m.xrCompatible!==!0&&await t.makeXRCompatible(),D=e.getPixelRatio(),e.getSize(H),s.renderState.layers===void 0){let Ae={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:a};v=new XRWebGLLayer(s,t,Ae),s.updateRenderState({baseLayer:v}),e.setPixelRatio(1),e.setSize(v.framebufferWidth,v.framebufferHeight,!1),k=new Cn(v.framebufferWidth,v.framebufferHeight,{format:Dn,type:Wn,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil})}else{let Ae=null,Ee=null,De=null;m.depth&&(De=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ae=m.stencil?fa:oa,Ee=m.stencil?pa:bs);let je={colorFormat:t.RGBA8,depthFormat:De,scaleFactor:a};p=new XRWebGLBinding(s,t),f=p.createProjectionLayer(je),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),k=new Cn(f.textureWidth,f.textureHeight,{format:Dn,type:Wn,depthTexture:new no(f.textureWidth,f.textureHeight,Ee,void 0,void 0,void 0,void 0,void 0,void 0,Ae),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}k.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(r),it.setContext(s),it.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function ue(he){for(let Ae=0;Ae<he.removed.length;Ae++){let Ee=he.removed[Ae],De=w.indexOf(Ee);De>=0&&(w[De]=null,z[De].disconnect(Ee))}for(let Ae=0;Ae<he.added.length;Ae++){let Ee=he.added[Ae],De=w.indexOf(Ee);if(De===-1){for(let Je=0;Je<z.length;Je++)if(Je>=w.length){w.push(Ee),De=Je;break}else if(w[Je]===null){w[Je]=Ee,De=Je;break}if(De===-1)break}let je=z[De];je&&je.connect(Ee)}}let G=new ge,q=new ge;function O(he,Ae,Ee){G.setFromMatrixPosition(Ae.matrixWorld),q.setFromMatrixPosition(Ee.matrixWorld);let De=G.distanceTo(q),je=Ae.projectionMatrix.elements,Je=Ee.projectionMatrix.elements,He=je[14]/(je[10]-1),st=je[14]/(je[10]+1),We=(je[9]+1)/je[5],$e=(je[9]-1)/je[5],W=(je[8]-1)/je[0],_t=(Je[8]+1)/Je[0],ie=He*W,Se=He*_t,ze=De/(-W+_t),Me=ze*-W;if(Ae.matrixWorld.decompose(he.position,he.quaternion,he.scale),he.translateX(Me),he.translateZ(ze),he.matrixWorld.compose(he.position,he.quaternion,he.scale),he.matrixWorldInverse.copy(he.matrixWorld).invert(),je[10]===-1)he.projectionMatrix.copy(Ae.projectionMatrix),he.projectionMatrixInverse.copy(Ae.projectionMatrixInverse);else{let pe=He+ze,A=st+ze,g=ie-Me,L=Se+(De-Me),te=We*st/A*pe,ve=$e*st/A*pe;he.projectionMatrix.makePerspective(g,L,te,ve,pe,A),he.projectionMatrixInverse.copy(he.projectionMatrix).invert()}}function Ue(he,Ae){Ae===null?he.matrixWorld.copy(he.matrix):he.matrixWorld.multiplyMatrices(Ae.matrixWorld,he.matrix),he.matrixWorldInverse.copy(he.matrixWorld).invert()}this.updateCamera=function(he){if(s===null)return;let Ae=he.near,Ee=he.far;_.texture!==null&&(_.depthNear>0&&(Ae=_.depthNear),_.depthFar>0&&(Ee=_.depthFar)),M.near=I.near=P.near=Ae,M.far=I.far=P.far=Ee,(C!==M.near||B!==M.far)&&(s.updateRenderState({depthNear:M.near,depthFar:M.far}),C=M.near,B=M.far),P.layers.mask=he.layers.mask|2,I.layers.mask=he.layers.mask|4,M.layers.mask=P.layers.mask|I.layers.mask;let De=he.parent,je=M.cameras;Ue(M,De);for(let Je=0;Je<je.length;Je++)Ue(je[Je],De);je.length===2?O(M,P,I):M.projectionMatrix.copy(P.projectionMatrix),ae(he,M,De)};function ae(he,Ae,Ee){Ee===null?he.matrix.copy(Ae.matrixWorld):(he.matrix.copy(Ee.matrixWorld),he.matrix.invert(),he.matrix.multiply(Ae.matrixWorld)),he.matrix.decompose(he.position,he.quaternion,he.scale),he.updateMatrixWorld(!0),he.projectionMatrix.copy(Ae.projectionMatrix),he.projectionMatrixInverse.copy(Ae.projectionMatrixInverse),he.isPerspectiveCamera&&(he.fov=Za*2*Math.atan(1/he.projectionMatrix.elements[5]),he.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(f===null&&v===null))return l},this.setFoveation=function(he){l=he,f!==null&&(f.fixedFoveation=he),v!==null&&v.fixedFoveation!==void 0&&(v.fixedFoveation=he)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(M)};let Ce=null;function Be(he,Ae){if(d=Ae.getViewerPose(c||o),y=Ae,d!==null){let Ee=d.views;v!==null&&(e.setRenderTargetFramebuffer(k,v.framebuffer),e.setRenderTarget(k));let De=!1;Ee.length!==M.cameras.length&&(M.cameras.length=0,De=!0);for(let Je=0;Je<Ee.length;Je++){let He=Ee[Je],st=null;if(v!==null)st=v.getViewport(He);else{let $e=p.getViewSubImage(f,He);st=$e.viewport,Je===0&&(e.setRenderTargetTextures(k,$e.colorTexture,f.ignoreDepthValues?void 0:$e.depthStencilTexture),e.setRenderTarget(k))}let We=b[Je];We===void 0&&(We=new zn,We.layers.enable(Je),We.viewport=new Yt,b[Je]=We),We.matrix.fromArray(He.transform.matrix),We.matrix.decompose(We.position,We.quaternion,We.scale),We.projectionMatrix.fromArray(He.projectionMatrix),We.projectionMatrixInverse.copy(We.projectionMatrix).invert(),We.viewport.set(st.x,st.y,st.width,st.height),Je===0&&(M.matrix.copy(We.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),De===!0&&M.cameras.push(We)}let je=s.enabledFeatures;if(je&&je.includes("depth-sensing")){let Je=p.getDepthInformation(Ee[0]);Je&&Je.isValid&&Je.texture&&_.init(e,Je,s.renderState)}}for(let Ee=0;Ee<z.length;Ee++){let De=w[Ee],je=z[Ee];De!==null&&je!==void 0&&je.update(De,Ae,c||o)}Ce&&Ce(he,Ae),Ae.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Ae}),y=null}let it=new lh;it.setAnimationLoop(Be),this.setAnimationLoop=function(he){Ce=he},this.dispose=function(){}}},ms=new Ni,tx=new Xt;function nx(i,e){function t(m,h){m.matrixAutoUpdate===!0&&m.updateMatrix(),h.value.copy(m.matrix)}function n(m,h){h.color.getRGB(m.fogColor.value,oh(i)),h.isFog?(m.fogNear.value=h.near,m.fogFar.value=h.far):h.isFogExp2&&(m.fogDensity.value=h.density)}function s(m,h,k,z,w){h.isMeshBasicMaterial||h.isMeshLambertMaterial?a(m,h):h.isMeshToonMaterial?(a(m,h),p(m,h)):h.isMeshPhongMaterial?(a(m,h),d(m,h)):h.isMeshStandardMaterial?(a(m,h),f(m,h),h.isMeshPhysicalMaterial&&v(m,h,w)):h.isMeshMatcapMaterial?(a(m,h),y(m,h)):h.isMeshDepthMaterial?a(m,h):h.isMeshDistanceMaterial?(a(m,h),_(m,h)):h.isMeshNormalMaterial?a(m,h):h.isLineBasicMaterial?(o(m,h),h.isLineDashedMaterial&&r(m,h)):h.isPointsMaterial?l(m,h,k,z):h.isSpriteMaterial?c(m,h):h.isShadowMaterial?(m.color.value.copy(h.color),m.opacity.value=h.opacity):h.isShaderMaterial&&(h.uniformsNeedUpdate=!1)}function a(m,h){m.opacity.value=h.opacity,h.color&&m.diffuse.value.copy(h.color),h.emissive&&m.emissive.value.copy(h.emissive).multiplyScalar(h.emissiveIntensity),h.map&&(m.map.value=h.map,t(h.map,m.mapTransform)),h.alphaMap&&(m.alphaMap.value=h.alphaMap,t(h.alphaMap,m.alphaMapTransform)),h.bumpMap&&(m.bumpMap.value=h.bumpMap,t(h.bumpMap,m.bumpMapTransform),m.bumpScale.value=h.bumpScale,h.side===Un&&(m.bumpScale.value*=-1)),h.normalMap&&(m.normalMap.value=h.normalMap,t(h.normalMap,m.normalMapTransform),m.normalScale.value.copy(h.normalScale),h.side===Un&&m.normalScale.value.negate()),h.displacementMap&&(m.displacementMap.value=h.displacementMap,t(h.displacementMap,m.displacementMapTransform),m.displacementScale.value=h.displacementScale,m.displacementBias.value=h.displacementBias),h.emissiveMap&&(m.emissiveMap.value=h.emissiveMap,t(h.emissiveMap,m.emissiveMapTransform)),h.specularMap&&(m.specularMap.value=h.specularMap,t(h.specularMap,m.specularMapTransform)),h.alphaTest>0&&(m.alphaTest.value=h.alphaTest);let k=e.get(h),z=k.envMap,w=k.envMapRotation;z&&(m.envMap.value=z,ms.copy(w),ms.x*=-1,ms.y*=-1,ms.z*=-1,z.isCubeTexture&&z.isRenderTargetTexture===!1&&(ms.y*=-1,ms.z*=-1),m.envMapRotation.value.setFromMatrix4(tx.makeRotationFromEuler(ms)),m.flipEnvMap.value=z.isCubeTexture&&z.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=h.reflectivity,m.ior.value=h.ior,m.refractionRatio.value=h.refractionRatio),h.lightMap&&(m.lightMap.value=h.lightMap,m.lightMapIntensity.value=h.lightMapIntensity,t(h.lightMap,m.lightMapTransform)),h.aoMap&&(m.aoMap.value=h.aoMap,m.aoMapIntensity.value=h.aoMapIntensity,t(h.aoMap,m.aoMapTransform))}function o(m,h){m.diffuse.value.copy(h.color),m.opacity.value=h.opacity,h.map&&(m.map.value=h.map,t(h.map,m.mapTransform))}function r(m,h){m.dashSize.value=h.dashSize,m.totalSize.value=h.dashSize+h.gapSize,m.scale.value=h.scale}function l(m,h,k,z){m.diffuse.value.copy(h.color),m.opacity.value=h.opacity,m.size.value=h.size*k,m.scale.value=z*.5,h.map&&(m.map.value=h.map,t(h.map,m.uvTransform)),h.alphaMap&&(m.alphaMap.value=h.alphaMap,t(h.alphaMap,m.alphaMapTransform)),h.alphaTest>0&&(m.alphaTest.value=h.alphaTest)}function c(m,h){m.diffuse.value.copy(h.color),m.opacity.value=h.opacity,m.rotation.value=h.rotation,h.map&&(m.map.value=h.map,t(h.map,m.mapTransform)),h.alphaMap&&(m.alphaMap.value=h.alphaMap,t(h.alphaMap,m.alphaMapTransform)),h.alphaTest>0&&(m.alphaTest.value=h.alphaTest)}function d(m,h){m.specular.value.copy(h.specular),m.shininess.value=Math.max(h.shininess,1e-4)}function p(m,h){h.gradientMap&&(m.gradientMap.value=h.gradientMap)}function f(m,h){m.metalness.value=h.metalness,h.metalnessMap&&(m.metalnessMap.value=h.metalnessMap,t(h.metalnessMap,m.metalnessMapTransform)),m.roughness.value=h.roughness,h.roughnessMap&&(m.roughnessMap.value=h.roughnessMap,t(h.roughnessMap,m.roughnessMapTransform)),h.envMap&&(m.envMapIntensity.value=h.envMapIntensity)}function v(m,h,k){m.ior.value=h.ior,h.sheen>0&&(m.sheenColor.value.copy(h.sheenColor).multiplyScalar(h.sheen),m.sheenRoughness.value=h.sheenRoughness,h.sheenColorMap&&(m.sheenColorMap.value=h.sheenColorMap,t(h.sheenColorMap,m.sheenColorMapTransform)),h.sheenRoughnessMap&&(m.sheenRoughnessMap.value=h.sheenRoughnessMap,t(h.sheenRoughnessMap,m.sheenRoughnessMapTransform))),h.clearcoat>0&&(m.clearcoat.value=h.clearcoat,m.clearcoatRoughness.value=h.clearcoatRoughness,h.clearcoatMap&&(m.clearcoatMap.value=h.clearcoatMap,t(h.clearcoatMap,m.clearcoatMapTransform)),h.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=h.clearcoatRoughnessMap,t(h.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),h.clearcoatNormalMap&&(m.clearcoatNormalMap.value=h.clearcoatNormalMap,t(h.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(h.clearcoatNormalScale),h.side===Un&&m.clearcoatNormalScale.value.negate())),h.dispersion>0&&(m.dispersion.value=h.dispersion),h.iridescence>0&&(m.iridescence.value=h.iridescence,m.iridescenceIOR.value=h.iridescenceIOR,m.iridescenceThicknessMinimum.value=h.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=h.iridescenceThicknessRange[1],h.iridescenceMap&&(m.iridescenceMap.value=h.iridescenceMap,t(h.iridescenceMap,m.iridescenceMapTransform)),h.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=h.iridescenceThicknessMap,t(h.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),h.transmission>0&&(m.transmission.value=h.transmission,m.transmissionSamplerMap.value=k.texture,m.transmissionSamplerSize.value.set(k.width,k.height),h.transmissionMap&&(m.transmissionMap.value=h.transmissionMap,t(h.transmissionMap,m.transmissionMapTransform)),m.thickness.value=h.thickness,h.thicknessMap&&(m.thicknessMap.value=h.thicknessMap,t(h.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=h.attenuationDistance,m.attenuationColor.value.copy(h.attenuationColor)),h.anisotropy>0&&(m.anisotropyVector.value.set(h.anisotropy*Math.cos(h.anisotropyRotation),h.anisotropy*Math.sin(h.anisotropyRotation)),h.anisotropyMap&&(m.anisotropyMap.value=h.anisotropyMap,t(h.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=h.specularIntensity,m.specularColor.value.copy(h.specularColor),h.specularColorMap&&(m.specularColorMap.value=h.specularColorMap,t(h.specularColorMap,m.specularColorMapTransform)),h.specularIntensityMap&&(m.specularIntensityMap.value=h.specularIntensityMap,t(h.specularIntensityMap,m.specularIntensityMapTransform))}function y(m,h){h.matcap&&(m.matcap.value=h.matcap)}function _(m,h){let k=e.get(h).light;m.referencePosition.value.setFromMatrixPosition(k.matrixWorld),m.nearDistance.value=k.shadow.camera.near,m.farDistance.value=k.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function ix(i,e,t,n){let s={},a={},o=[],r=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(k,z){let w=z.program;n.uniformBlockBinding(k,w)}function c(k,z){let w=s[k.id];w===void 0&&(y(k),w=d(k),s[k.id]=w,k.addEventListener("dispose",m));let H=z.program;n.updateUBOMapping(k,H);let D=e.render.frame;a[k.id]!==D&&(f(k),a[k.id]=D)}function d(k){let z=p();k.__bindingPointIndex=z;let w=i.createBuffer(),H=k.__size,D=k.usage;return i.bindBuffer(i.UNIFORM_BUFFER,w),i.bufferData(i.UNIFORM_BUFFER,H,D),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,z,w),w}function p(){for(let k=0;k<r;k++)if(o.indexOf(k)===-1)return o.push(k),k;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(k){let z=s[k.id],w=k.uniforms,H=k.__cache;i.bindBuffer(i.UNIFORM_BUFFER,z);for(let D=0,P=w.length;D<P;D++){let I=Array.isArray(w[D])?w[D]:[w[D]];for(let b=0,M=I.length;b<M;b++){let C=I[b];if(v(C,D,b,H)===!0){let B=C.__offset,N=Array.isArray(C.value)?C.value:[C.value],J=0;for(let ue=0;ue<N.length;ue++){let G=N[ue],q=_(G);typeof G=="number"||typeof G=="boolean"?(C.__data[0]=G,i.bufferSubData(i.UNIFORM_BUFFER,B+J,C.__data)):G.isMatrix3?(C.__data[0]=G.elements[0],C.__data[1]=G.elements[1],C.__data[2]=G.elements[2],C.__data[3]=0,C.__data[4]=G.elements[3],C.__data[5]=G.elements[4],C.__data[6]=G.elements[5],C.__data[7]=0,C.__data[8]=G.elements[6],C.__data[9]=G.elements[7],C.__data[10]=G.elements[8],C.__data[11]=0):(G.toArray(C.__data,J),J+=q.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,B,C.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function v(k,z,w,H){let D=k.value,P=z+"_"+w;if(H[P]===void 0)return typeof D=="number"||typeof D=="boolean"?H[P]=D:H[P]=D.clone(),!0;{let I=H[P];if(typeof D=="number"||typeof D=="boolean"){if(I!==D)return H[P]=D,!0}else if(I.equals(D)===!1)return I.copy(D),!0}return!1}function y(k){let z=k.uniforms,w=0,H=16;for(let P=0,I=z.length;P<I;P++){let b=Array.isArray(z[P])?z[P]:[z[P]];for(let M=0,C=b.length;M<C;M++){let B=b[M],N=Array.isArray(B.value)?B.value:[B.value];for(let J=0,ue=N.length;J<ue;J++){let G=N[J],q=_(G),O=w%H,Ue=O%q.boundary,ae=O+Ue;w+=Ue,ae!==0&&H-ae<q.storage&&(w+=H-ae),B.__data=new Float32Array(q.storage/Float32Array.BYTES_PER_ELEMENT),B.__offset=w,w+=q.storage}}}let D=w%H;return D>0&&(w+=H-D),k.__size=w,k.__cache={},this}function _(k){let z={boundary:0,storage:0};return typeof k=="number"||typeof k=="boolean"?(z.boundary=4,z.storage=4):k.isVector2?(z.boundary=8,z.storage=8):k.isVector3||k.isColor?(z.boundary=16,z.storage=12):k.isVector4?(z.boundary=16,z.storage=16):k.isMatrix3?(z.boundary=48,z.storage=48):k.isMatrix4?(z.boundary=64,z.storage=64):k.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",k),z}function m(k){let z=k.target;z.removeEventListener("dispose",m);let w=o.indexOf(z.__bindingPointIndex);o.splice(w,1),i.deleteBuffer(s[z.id]),delete s[z.id],delete a[z.id]}function h(){for(let k in s)i.deleteBuffer(s[k]);o=[],s={},a={}}return{bind:l,update:c,dispose:h}}var io=class{constructor(e={}){let{canvas:t=om(),context:n=null,depth:s=!0,stencil:a=!1,alpha:o=!1,antialias:r=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:p=!1,reverseDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let v;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");v=n.getContextAttributes().alpha}else v=o;let y=new Uint32Array(4),_=new Int32Array(4),m=null,h=null,k=[],z=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ln,this.toneMapping=qi,this.toneMappingExposure=1;let w=this,H=!1,D=0,P=0,I=null,b=-1,M=null,C=new Yt,B=new Yt,N=null,J=new Ct(0),ue=0,G=t.width,q=t.height,O=1,Ue=null,ae=null,Ce=new Yt(0,0,G,q),Be=new Yt(0,0,G,q),it=!1,he=new eo,Ae=!1,Ee=!1,De=new Xt,je=new Xt,Je=new ge,He=new Yt,st={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},We=!1;function $e(){return I===null?O:1}let W=n;function _t(u,x){return t.getContext(u,x)}try{let u={alpha:!0,depth:s,stencil:a,antialias:r,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:p};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Ic}`),t.addEventListener("webglcontextlost",le,!1),t.addEventListener("webglcontextrestored",_e,!1),t.addEventListener("webglcontextcreationerror",me,!1),W===null){let x="webgl2";if(W=_t(x,u),W===null)throw _t(x)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(u){throw console.error("THREE.WebGLRenderer: "+u.message),u}let ie,Se,ze,Me,pe,A,g,L,te,ve,fe,X,R,K,re,Z,ye,be,de,Ie,Ve,Fe,lt,j;function Ne(){ie=new x0(W),ie.init(),Fe=new Ky(W,ie),Se=new p0(W,ie,e,Fe),ze=new Yy(W,ie),Se.reverseDepthBuffer&&f&&ze.buffers.depth.setReversed(!0),Me=new b0(W),pe=new Dy,A=new $y(W,ie,ze,pe,Se,Fe,Me),g=new m0(w),L=new y0(w),te=new zm(W),lt=new d0(W,te),ve=new _0(W,te,Me,lt),fe=new E0(W,ve,te,Me),de=new S0(W,Se,A),Z=new f0(pe),X=new Ly(w,g,L,ie,Se,lt,Z),R=new nx(w,pe),K=new Fy,re=new Gy(ie),be=new u0(w,g,L,ze,fe,v,l),ye=new Xy(w,fe,Se),j=new ix(W,Me,Se,ze),Ie=new h0(W,ie,Me),Ve=new M0(W,ie,Me),Me.programs=X.programs,w.capabilities=Se,w.extensions=ie,w.properties=pe,w.renderLists=K,w.shadowMap=ye,w.state=ze,w.info=Me}Ne();let Y=new xc(w,W);this.xr=Y,this.getContext=function(){return W},this.getContextAttributes=function(){return W.getContextAttributes()},this.forceContextLoss=function(){let u=ie.get("WEBGL_lose_context");u&&u.loseContext()},this.forceContextRestore=function(){let u=ie.get("WEBGL_lose_context");u&&u.restoreContext()},this.getPixelRatio=function(){return O},this.setPixelRatio=function(u){u!==void 0&&(O=u,this.setSize(G,q,!1))},this.getSize=function(u){return u.set(G,q)},this.setSize=function(u,x,E=!0){if(Y.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}G=u,q=x,t.width=Math.floor(u*O),t.height=Math.floor(x*O),E===!0&&(t.style.width=u+"px",t.style.height=x+"px"),this.setViewport(0,0,u,x)},this.getDrawingBufferSize=function(u){return u.set(G*O,q*O).floor()},this.setDrawingBufferSize=function(u,x,E){G=u,q=x,O=E,t.width=Math.floor(u*E),t.height=Math.floor(x*E),this.setViewport(0,0,u,x)},this.getCurrentViewport=function(u){return u.copy(C)},this.getViewport=function(u){return u.copy(Ce)},this.setViewport=function(u,x,E,S){u.isVector4?Ce.set(u.x,u.y,u.z,u.w):Ce.set(u,x,E,S),ze.viewport(C.copy(Ce).multiplyScalar(O).round())},this.getScissor=function(u){return u.copy(Be)},this.setScissor=function(u,x,E,S){u.isVector4?Be.set(u.x,u.y,u.z,u.w):Be.set(u,x,E,S),ze.scissor(B.copy(Be).multiplyScalar(O).round())},this.getScissorTest=function(){return it},this.setScissorTest=function(u){ze.setScissorTest(it=u)},this.setOpaqueSort=function(u){Ue=u},this.setTransparentSort=function(u){ae=u},this.getClearColor=function(u){return u.copy(be.getClearColor())},this.setClearColor=function(){be.setClearColor.apply(be,arguments)},this.getClearAlpha=function(){return be.getClearAlpha()},this.setClearAlpha=function(){be.setClearAlpha.apply(be,arguments)},this.clear=function(u=!0,x=!0,E=!0){let S=0;if(u){let T=!1;if(I!==null){let U=I.texture.format;T=U===Hc||U===Vc||U===Bc}if(T){let U=I.texture.type,oe=U===Wn||U===bs||U===Xa||U===pa||U===Fc||U===Nc,ee=be.getClearColor(),ce=be.getClearAlpha(),Oe=ee.r,qe=ee.g,Ge=ee.b;oe?(y[0]=Oe,y[1]=qe,y[2]=Ge,y[3]=ce,W.clearBufferuiv(W.COLOR,0,y)):(_[0]=Oe,_[1]=qe,_[2]=Ge,_[3]=ce,W.clearBufferiv(W.COLOR,0,_))}else S|=W.COLOR_BUFFER_BIT}x&&(S|=W.DEPTH_BUFFER_BIT),E&&(S|=W.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),W.clear(S)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",le,!1),t.removeEventListener("webglcontextrestored",_e,!1),t.removeEventListener("webglcontextcreationerror",me,!1),K.dispose(),re.dispose(),pe.dispose(),g.dispose(),L.dispose(),fe.dispose(),lt.dispose(),j.dispose(),X.dispose(),Y.dispose(),Y.removeEventListener("sessionstart",dt),Y.removeEventListener("sessionend",mt),tt.stop()};function le(u){u.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),H=!0}function _e(){console.log("THREE.WebGLRenderer: Context Restored."),H=!1;let u=Me.autoReset,x=ye.enabled,E=ye.autoUpdate,S=ye.needsUpdate,T=ye.type;Ne(),Me.autoReset=u,ye.enabled=x,ye.autoUpdate=E,ye.needsUpdate=S,ye.type=T}function me(u){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",u.statusMessage)}function Xe(u){let x=u.target;x.removeEventListener("dispose",Xe),nt(x)}function nt(u){Q(u),pe.remove(u)}function Q(u){let x=pe.get(u).programs;x!==void 0&&(x.forEach(function(E){X.releaseProgram(E)}),u.isShaderMaterial&&X.releaseShaderCache(u))}this.renderBufferDirect=function(u,x,E,S,T,U){x===null&&(x=st);let oe=T.isMesh&&T.matrixWorld.determinant()<0,ee=In(u,x,E,S,T);ze.setMaterial(S,oe);let ce=E.index,Oe=1;if(S.wireframe===!0){if(ce=ve.getWireframeAttribute(E),ce===void 0)return;Oe=2}let qe=E.drawRange,Ge=E.attributes.position,at=qe.start*Oe,gt=(qe.start+qe.count)*Oe;U!==null&&(at=Math.max(at,U.start*Oe),gt=Math.min(gt,(U.start+U.count)*Oe)),ce!==null?(at=Math.max(at,0),gt=Math.min(gt,ce.count)):Ge!=null&&(at=Math.max(at,0),gt=Math.min(gt,Ge.count));let ut=gt-at;if(ut<0||ut===1/0)return;lt.setup(T,S,ee,E,ce);let V,ne=Ie;if(ce!==null&&(V=te.get(ce),ne=Ve,ne.setIndex(V)),T.isMesh)S.wireframe===!0?(ze.setLineWidth(S.wireframeLinewidth*$e()),ne.setMode(W.LINES)):ne.setMode(W.TRIANGLES);else if(T.isLine){let se=S.linewidth;se===void 0&&(se=1),ze.setLineWidth(se*$e()),T.isLineSegments?ne.setMode(W.LINES):T.isLineLoop?ne.setMode(W.LINE_LOOP):ne.setMode(W.LINE_STRIP)}else T.isPoints?ne.setMode(W.POINTS):T.isSprite&&ne.setMode(W.TRIANGLES);if(T.isBatchedMesh)if(T._multiDrawInstances!==null)ne.renderMultiDrawInstances(T._multiDrawStarts,T._multiDrawCounts,T._multiDrawCount,T._multiDrawInstances);else if(ie.get("WEBGL_multi_draw"))ne.renderMultiDraw(T._multiDrawStarts,T._multiDrawCounts,T._multiDrawCount);else{let se=T._multiDrawStarts,ke=T._multiDrawCounts,Le=T._multiDrawCount,ct=ce?te.get(ce).bytesPerElement:1,rt=pe.get(S).currentProgram.getUniforms();for(let pt=0;pt<Le;pt++)rt.setValue(W,"_gl_DrawID",pt),ne.render(se[pt]/ct,ke[pt])}else if(T.isInstancedMesh)ne.renderInstances(at,ut,T.count);else if(E.isInstancedBufferGeometry){let se=E._maxInstanceCount!==void 0?E._maxInstanceCount:1/0,ke=Math.min(E.instanceCount,se);ne.renderInstances(at,ut,ke)}else ne.render(at,ut)};function we(u,x,E){u.transparent===!0&&u.side===Ii&&u.forceSinglePass===!1?(u.side=Un,u.needsUpdate=!0,ot(u,x,E),u.side=$i,u.needsUpdate=!0,ot(u,x,E),u.side=Ii):ot(u,x,E)}this.compile=function(u,x,E=null){E===null&&(E=u),h=re.get(E),h.init(x),z.push(h),E.traverseVisible(function(T){T.isLight&&T.layers.test(x.layers)&&(h.pushLight(T),T.castShadow&&h.pushShadow(T))}),u!==E&&u.traverseVisible(function(T){T.isLight&&T.layers.test(x.layers)&&(h.pushLight(T),T.castShadow&&h.pushShadow(T))}),h.setupLights();let S=new Set;return u.traverse(function(T){if(!(T.isMesh||T.isPoints||T.isLine||T.isSprite))return;let U=T.material;if(U)if(Array.isArray(U))for(let oe=0;oe<U.length;oe++){let ee=U[oe];we(ee,E,T),S.add(ee)}else we(U,E,T),S.add(U)}),z.pop(),h=null,S},this.compileAsync=function(u,x,E=null){let S=this.compile(u,x,E);return new Promise(T=>{function U(){if(S.forEach(function(oe){pe.get(oe).currentProgram.isReady()&&S.delete(oe)}),S.size===0){T(u);return}setTimeout(U,10)}ie.get("KHR_parallel_shader_compile")!==null?U():setTimeout(U,10)})};let xe=null;function Pe(u){xe&&xe(u)}function dt(){tt.stop()}function mt(){tt.start()}let tt=new lh;tt.setAnimationLoop(Pe),typeof self<"u"&&tt.setContext(self),this.setAnimationLoop=function(u){xe=u,Y.setAnimationLoop(u),u===null?tt.stop():tt.start()},Y.addEventListener("sessionstart",dt),Y.addEventListener("sessionend",mt),this.render=function(u,x){if(x!==void 0&&x.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(H===!0)return;if(u.matrixWorldAutoUpdate===!0&&u.updateMatrixWorld(),x.parent===null&&x.matrixWorldAutoUpdate===!0&&x.updateMatrixWorld(),Y.enabled===!0&&Y.isPresenting===!0&&(Y.cameraAutoUpdate===!0&&Y.updateCamera(x),x=Y.getCamera()),u.isScene===!0&&u.onBeforeRender(w,u,x,I),h=re.get(u,z.length),h.init(x),z.push(h),je.multiplyMatrices(x.projectionMatrix,x.matrixWorldInverse),he.setFromProjectionMatrix(je),Ee=this.localClippingEnabled,Ae=Z.init(this.clippingPlanes,Ee),m=K.get(u,k.length),m.init(),k.push(m),Y.enabled===!0&&Y.isPresenting===!0){let U=w.xr.getDepthSensingMesh();U!==null&&Lt(U,x,-1/0,w.sortObjects)}Lt(u,x,0,w.sortObjects),m.finish(),w.sortObjects===!0&&m.sort(Ue,ae),We=Y.enabled===!1||Y.isPresenting===!1||Y.hasDepthSensing()===!1,We&&be.addToRenderList(m,u),this.info.render.frame++,Ae===!0&&Z.beginShadows();let E=h.state.shadowsArray;ye.render(E,u,x),Ae===!0&&Z.endShadows(),this.info.autoReset===!0&&this.info.reset();let S=m.opaque,T=m.transmissive;if(h.setupLights(),x.isArrayCamera){let U=x.cameras;if(T.length>0)for(let oe=0,ee=U.length;oe<ee;oe++){let ce=U[oe];yt(S,T,u,ce)}We&&be.render(u);for(let oe=0,ee=U.length;oe<ee;oe++){let ce=U[oe];Jt(m,u,ce,ce.viewport)}}else T.length>0&&yt(S,T,u,x),We&&be.render(u),Jt(m,u,x);I!==null&&(A.updateMultisampleRenderTarget(I),A.updateRenderTargetMipmap(I)),u.isScene===!0&&u.onAfterRender(w,u,x),lt.resetDefaultState(),b=-1,M=null,z.pop(),z.length>0?(h=z[z.length-1],Ae===!0&&Z.setGlobalState(w.clippingPlanes,h.state.camera)):h=null,k.pop(),k.length>0?m=k[k.length-1]:m=null};function Lt(u,x,E,S){if(u.visible===!1)return;if(u.layers.test(x.layers)){if(u.isGroup)E=u.renderOrder;else if(u.isLOD)u.autoUpdate===!0&&u.update(x);else if(u.isLight)h.pushLight(u),u.castShadow&&h.pushShadow(u);else if(u.isSprite){if(!u.frustumCulled||he.intersectsSprite(u)){S&&He.setFromMatrixPosition(u.matrixWorld).applyMatrix4(je);let oe=fe.update(u),ee=u.material;ee.visible&&m.push(u,oe,ee,E,He.z,null)}}else if((u.isMesh||u.isLine||u.isPoints)&&(!u.frustumCulled||he.intersectsObject(u))){let oe=fe.update(u),ee=u.material;if(S&&(u.boundingSphere!==void 0?(u.boundingSphere===null&&u.computeBoundingSphere(),He.copy(u.boundingSphere.center)):(oe.boundingSphere===null&&oe.computeBoundingSphere(),He.copy(oe.boundingSphere.center)),He.applyMatrix4(u.matrixWorld).applyMatrix4(je)),Array.isArray(ee)){let ce=oe.groups;for(let Oe=0,qe=ce.length;Oe<qe;Oe++){let Ge=ce[Oe],at=ee[Ge.materialIndex];at&&at.visible&&m.push(u,oe,at,E,He.z,Ge)}}else ee.visible&&m.push(u,oe,ee,E,He.z,null)}}let U=u.children;for(let oe=0,ee=U.length;oe<ee;oe++)Lt(U[oe],x,E,S)}function Jt(u,x,E,S){let T=u.opaque,U=u.transmissive,oe=u.transparent;h.setupLightsView(E),Ae===!0&&Z.setGlobalState(w.clippingPlanes,E),S&&ze.viewport(C.copy(S)),T.length>0&&Ot(T,x,E),U.length>0&&Ot(U,x,E),oe.length>0&&Ot(oe,x,E),ze.buffers.depth.setTest(!0),ze.buffers.depth.setMask(!0),ze.buffers.color.setMask(!0),ze.setPolygonOffset(!1)}function yt(u,x,E,S){if((E.isScene===!0?E.overrideMaterial:null)!==null)return;h.state.transmissionRenderTarget[S.id]===void 0&&(h.state.transmissionRenderTarget[S.id]=new Cn(1,1,{generateMipmaps:!0,type:ie.has("EXT_color_buffer_half_float")||ie.has("EXT_color_buffer_float")?As:Wn,minFilter:Ms,samples:4,stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:It.workingColorSpace}));let U=h.state.transmissionRenderTarget[S.id],oe=S.viewport||C;U.setSize(oe.z,oe.w);let ee=w.getRenderTarget();w.setRenderTarget(U),w.getClearColor(J),ue=w.getClearAlpha(),ue<1&&w.setClearColor(16777215,.5),w.clear(),We&&be.render(E);let ce=w.toneMapping;w.toneMapping=qi;let Oe=S.viewport;if(S.viewport!==void 0&&(S.viewport=void 0),h.setupLightsView(S),Ae===!0&&Z.setGlobalState(w.clippingPlanes,S),Ot(u,E,S),A.updateMultisampleRenderTarget(U),A.updateRenderTargetMipmap(U),ie.has("WEBGL_multisampled_render_to_texture")===!1){let qe=!1;for(let Ge=0,at=x.length;Ge<at;Ge++){let gt=x[Ge],ut=gt.object,V=gt.geometry,ne=gt.material,se=gt.group;if(ne.side===Ii&&ut.layers.test(S.layers)){let ke=ne.side;ne.side=Un,ne.needsUpdate=!0,tn(ut,E,S,V,ne,se),ne.side=ke,ne.needsUpdate=!0,qe=!0}}qe===!0&&(A.updateMultisampleRenderTarget(U),A.updateRenderTargetMipmap(U))}w.setRenderTarget(ee),w.setClearColor(J,ue),Oe!==void 0&&(S.viewport=Oe),w.toneMapping=ce}function Ot(u,x,E){let S=x.isScene===!0?x.overrideMaterial:null;for(let T=0,U=u.length;T<U;T++){let oe=u[T],ee=oe.object,ce=oe.geometry,Oe=S===null?oe.material:S,qe=oe.group;ee.layers.test(E.layers)&&tn(ee,x,E,ce,Oe,qe)}}function tn(u,x,E,S,T,U){u.onBeforeRender(w,x,E,S,T,U),u.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,u.matrixWorld),u.normalMatrix.getNormalMatrix(u.modelViewMatrix),T.onBeforeRender(w,x,E,S,u,U),T.transparent===!0&&T.side===Ii&&T.forceSinglePass===!1?(T.side=Un,T.needsUpdate=!0,w.renderBufferDirect(E,x,S,T,u,U),T.side=$i,T.needsUpdate=!0,w.renderBufferDirect(E,x,S,T,u,U),T.side=Ii):w.renderBufferDirect(E,x,S,T,u,U),u.onAfterRender(w,x,E,S,T,U)}function ot(u,x,E){x.isScene!==!0&&(x=st);let S=pe.get(u),T=h.state.lights,U=h.state.shadowsArray,oe=T.state.version,ee=X.getParameters(u,T.state,U,x,E),ce=X.getProgramCacheKey(ee),Oe=S.programs;S.environment=u.isMeshStandardMaterial?x.environment:null,S.fog=x.fog,S.envMap=(u.isMeshStandardMaterial?L:g).get(u.envMap||S.environment),S.envMapRotation=S.environment!==null&&u.envMap===null?x.environmentRotation:u.envMapRotation,Oe===void 0&&(u.addEventListener("dispose",Xe),Oe=new Map,S.programs=Oe);let qe=Oe.get(ce);if(qe!==void 0){if(S.currentProgram===qe&&S.lightsStateVersion===oe)return Ht(u,ee),qe}else ee.uniforms=X.getUniforms(u),u.onBeforeCompile(ee,w),qe=X.acquireProgram(ee,ce),Oe.set(ce,qe),S.uniforms=ee.uniforms;let Ge=S.uniforms;return(!u.isShaderMaterial&&!u.isRawShaderMaterial||u.clipping===!0)&&(Ge.clippingPlanes=Z.uniform),Ht(u,ee),S.needsLights=Dt(u),S.lightsStateVersion=oe,S.needsLights&&(Ge.ambientLightColor.value=T.state.ambient,Ge.lightProbe.value=T.state.probe,Ge.directionalLights.value=T.state.directional,Ge.directionalLightShadows.value=T.state.directionalShadow,Ge.spotLights.value=T.state.spot,Ge.spotLightShadows.value=T.state.spotShadow,Ge.rectAreaLights.value=T.state.rectArea,Ge.ltc_1.value=T.state.rectAreaLTC1,Ge.ltc_2.value=T.state.rectAreaLTC2,Ge.pointLights.value=T.state.point,Ge.pointLightShadows.value=T.state.pointShadow,Ge.hemisphereLights.value=T.state.hemi,Ge.directionalShadowMap.value=T.state.directionalShadowMap,Ge.directionalShadowMatrix.value=T.state.directionalShadowMatrix,Ge.spotShadowMap.value=T.state.spotShadowMap,Ge.spotLightMatrix.value=T.state.spotLightMatrix,Ge.spotLightMap.value=T.state.spotLightMap,Ge.pointShadowMap.value=T.state.pointShadowMap,Ge.pointShadowMatrix.value=T.state.pointShadowMatrix),S.currentProgram=qe,S.uniformsList=null,qe}function Pt(u){if(u.uniformsList===null){let x=u.currentProgram.getUniforms();u.uniformsList=ca.seqWithValue(x.seq,u.uniforms)}return u.uniformsList}function Ht(u,x){let E=pe.get(u);E.outputColorSpace=x.outputColorSpace,E.batching=x.batching,E.batchingColor=x.batchingColor,E.instancing=x.instancing,E.instancingColor=x.instancingColor,E.instancingMorph=x.instancingMorph,E.skinning=x.skinning,E.morphTargets=x.morphTargets,E.morphNormals=x.morphNormals,E.morphColors=x.morphColors,E.morphTargetsCount=x.morphTargetsCount,E.numClippingPlanes=x.numClippingPlanes,E.numIntersection=x.numClipIntersection,E.vertexAlphas=x.vertexAlphas,E.vertexTangents=x.vertexTangents,E.toneMapping=x.toneMapping}function In(u,x,E,S,T){x.isScene!==!0&&(x=st),A.resetTextureUnits();let U=x.fog,oe=S.isMeshStandardMaterial?x.environment:null,ee=I===null?w.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:Ma,ce=(S.isMeshStandardMaterial?L:g).get(S.envMap||oe),Oe=S.vertexColors===!0&&!!E.attributes.color&&E.attributes.color.itemSize===4,qe=!!E.attributes.tangent&&(!!S.normalMap||S.anisotropy>0),Ge=!!E.morphAttributes.position,at=!!E.morphAttributes.normal,gt=!!E.morphAttributes.color,ut=qi;S.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(ut=w.toneMapping);let V=E.morphAttributes.position||E.morphAttributes.normal||E.morphAttributes.color,ne=V!==void 0?V.length:0,se=pe.get(S),ke=h.state.lights;if(Ae===!0&&(Ee===!0||u!==M)){let vt=u===M&&S.id===b;Z.setState(S,u,vt)}let Le=!1;S.version===se.__version?(se.needsLights&&se.lightsStateVersion!==ke.state.version||se.outputColorSpace!==ee||T.isBatchedMesh&&se.batching===!1||!T.isBatchedMesh&&se.batching===!0||T.isBatchedMesh&&se.batchingColor===!0&&T.colorTexture===null||T.isBatchedMesh&&se.batchingColor===!1&&T.colorTexture!==null||T.isInstancedMesh&&se.instancing===!1||!T.isInstancedMesh&&se.instancing===!0||T.isSkinnedMesh&&se.skinning===!1||!T.isSkinnedMesh&&se.skinning===!0||T.isInstancedMesh&&se.instancingColor===!0&&T.instanceColor===null||T.isInstancedMesh&&se.instancingColor===!1&&T.instanceColor!==null||T.isInstancedMesh&&se.instancingMorph===!0&&T.morphTexture===null||T.isInstancedMesh&&se.instancingMorph===!1&&T.morphTexture!==null||se.envMap!==ce||S.fog===!0&&se.fog!==U||se.numClippingPlanes!==void 0&&(se.numClippingPlanes!==Z.numPlanes||se.numIntersection!==Z.numIntersection)||se.vertexAlphas!==Oe||se.vertexTangents!==qe||se.morphTargets!==Ge||se.morphNormals!==at||se.morphColors!==gt||se.toneMapping!==ut||se.morphTargetsCount!==ne)&&(Le=!0):(Le=!0,se.__version=S.version);let ct=se.currentProgram;Le===!0&&(ct=ot(S,x,T));let rt=!1,pt=!1,St=!1,$=ct.getUniforms(),Te=se.uniforms;if(ze.useProgram(ct.program)&&(rt=!0,pt=!0,St=!0),S.id!==b&&(b=S.id,pt=!0),rt||M!==u){ze.buffers.depth.getReversed()?(De.copy(u.projectionMatrix),cm(De),um(De),$.setValue(W,"projectionMatrix",De)):$.setValue(W,"projectionMatrix",u.projectionMatrix),$.setValue(W,"viewMatrix",u.matrixWorldInverse);let xt=$.map.cameraPosition;xt!==void 0&&xt.setValue(W,Je.setFromMatrixPosition(u.matrixWorld)),Se.logarithmicDepthBuffer&&$.setValue(W,"logDepthBufFC",2/(Math.log(u.far+1)/Math.LN2)),(S.isMeshPhongMaterial||S.isMeshToonMaterial||S.isMeshLambertMaterial||S.isMeshBasicMaterial||S.isMeshStandardMaterial||S.isShaderMaterial)&&$.setValue(W,"isOrthographic",u.isOrthographicCamera===!0),M!==u&&(M=u,pt=!0,St=!0)}if(T.isSkinnedMesh){$.setOptional(W,T,"bindMatrix"),$.setOptional(W,T,"bindMatrixInverse");let vt=T.skeleton;vt&&(vt.boneTexture===null&&vt.computeBoneTexture(),$.setValue(W,"boneTexture",vt.boneTexture,A))}T.isBatchedMesh&&($.setOptional(W,T,"batchingTexture"),$.setValue(W,"batchingTexture",T._matricesTexture,A),$.setOptional(W,T,"batchingIdTexture"),$.setValue(W,"batchingIdTexture",T._indirectTexture,A),$.setOptional(W,T,"batchingColorTexture"),T._colorsTexture!==null&&$.setValue(W,"batchingColorTexture",T._colorsTexture,A));let Ye=E.morphAttributes;if((Ye.position!==void 0||Ye.normal!==void 0||Ye.color!==void 0)&&de.update(T,E,ct),(pt||se.receiveShadow!==T.receiveShadow)&&(se.receiveShadow=T.receiveShadow,$.setValue(W,"receiveShadow",T.receiveShadow)),S.isMeshGouraudMaterial&&S.envMap!==null&&(Te.envMap.value=ce,Te.flipEnvMap.value=ce.isCubeTexture&&ce.isRenderTargetTexture===!1?-1:1),S.isMeshStandardMaterial&&S.envMap===null&&x.environment!==null&&(Te.envMapIntensity.value=x.environmentIntensity),pt&&($.setValue(W,"toneMappingExposure",w.toneMappingExposure),se.needsLights&&Vn(Te,St),U&&S.fog===!0&&R.refreshFogUniforms(Te,U),R.refreshMaterialUniforms(Te,S,O,q,h.state.transmissionRenderTarget[u.id]),ca.upload(W,Pt(se),Te,A)),S.isShaderMaterial&&S.uniformsNeedUpdate===!0&&(ca.upload(W,Pt(se),Te,A),S.uniformsNeedUpdate=!1),S.isSpriteMaterial&&$.setValue(W,"center",T.center),$.setValue(W,"modelViewMatrix",T.modelViewMatrix),$.setValue(W,"normalMatrix",T.normalMatrix),$.setValue(W,"modelMatrix",T.matrixWorld),S.isShaderMaterial||S.isRawShaderMaterial){let vt=S.uniformsGroups;for(let xt=0,kt=vt.length;xt<kt;xt++){let gn=vt[xt];j.update(gn,ct),j.bind(gn,ct)}}return ct}function Vn(u,x){u.ambientLightColor.needsUpdate=x,u.lightProbe.needsUpdate=x,u.directionalLights.needsUpdate=x,u.directionalLightShadows.needsUpdate=x,u.pointLights.needsUpdate=x,u.pointLightShadows.needsUpdate=x,u.spotLights.needsUpdate=x,u.spotLightShadows.needsUpdate=x,u.rectAreaLights.needsUpdate=x,u.hemisphereLights.needsUpdate=x}function Dt(u){return u.isMeshLambertMaterial||u.isMeshToonMaterial||u.isMeshPhongMaterial||u.isMeshStandardMaterial||u.isShadowMaterial||u.isShaderMaterial&&u.lights===!0}this.getActiveCubeFace=function(){return D},this.getActiveMipmapLevel=function(){return P},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(u,x,E){pe.get(u.texture).__webglTexture=x,pe.get(u.depthTexture).__webglTexture=E;let S=pe.get(u);S.__hasExternalTextures=!0,S.__autoAllocateDepthBuffer=E===void 0,S.__autoAllocateDepthBuffer||ie.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),S.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(u,x){let E=pe.get(u);E.__webglFramebuffer=x,E.__useDefaultFramebuffer=x===void 0},this.setRenderTarget=function(u,x=0,E=0){I=u,D=x,P=E;let S=!0,T=null,U=!1,oe=!1;if(u){let ce=pe.get(u);if(ce.__useDefaultFramebuffer!==void 0)ze.bindFramebuffer(W.FRAMEBUFFER,null),S=!1;else if(ce.__webglFramebuffer===void 0)A.setupRenderTarget(u);else if(ce.__hasExternalTextures)A.rebindTextures(u,pe.get(u.texture).__webglTexture,pe.get(u.depthTexture).__webglTexture);else if(u.depthBuffer){let Ge=u.depthTexture;if(ce.__boundDepthTexture!==Ge){if(Ge!==null&&pe.has(Ge)&&(u.width!==Ge.image.width||u.height!==Ge.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");A.setupDepthRenderbuffer(u)}}let Oe=u.texture;(Oe.isData3DTexture||Oe.isDataArrayTexture||Oe.isCompressedArrayTexture)&&(oe=!0);let qe=pe.get(u).__webglFramebuffer;u.isWebGLCubeRenderTarget?(Array.isArray(qe[x])?T=qe[x][E]:T=qe[x],U=!0):u.samples>0&&A.useMultisampledRTT(u)===!1?T=pe.get(u).__webglMultisampledFramebuffer:Array.isArray(qe)?T=qe[E]:T=qe,C.copy(u.viewport),B.copy(u.scissor),N=u.scissorTest}else C.copy(Ce).multiplyScalar(O).floor(),B.copy(Be).multiplyScalar(O).floor(),N=it;if(ze.bindFramebuffer(W.FRAMEBUFFER,T)&&S&&ze.drawBuffers(u,T),ze.viewport(C),ze.scissor(B),ze.setScissorTest(N),U){let ce=pe.get(u.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_CUBE_MAP_POSITIVE_X+x,ce.__webglTexture,E)}else if(oe){let ce=pe.get(u.texture),Oe=x||0;W.framebufferTextureLayer(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,ce.__webglTexture,E||0,Oe)}b=-1},this.readRenderTargetPixels=function(u,x,E,S,T,U,oe){if(!(u&&u.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ee=pe.get(u).__webglFramebuffer;if(u.isWebGLCubeRenderTarget&&oe!==void 0&&(ee=ee[oe]),ee){ze.bindFramebuffer(W.FRAMEBUFFER,ee);try{let ce=u.texture,Oe=ce.format,qe=ce.type;if(!Se.textureFormatReadable(Oe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Se.textureTypeReadable(qe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}x>=0&&x<=u.width-S&&E>=0&&E<=u.height-T&&W.readPixels(x,E,S,T,Fe.convert(Oe),Fe.convert(qe),U)}finally{let ce=I!==null?pe.get(I).__webglFramebuffer:null;ze.bindFramebuffer(W.FRAMEBUFFER,ce)}}},this.readRenderTargetPixelsAsync=async function(u,x,E,S,T,U,oe){if(!(u&&u.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ee=pe.get(u).__webglFramebuffer;if(u.isWebGLCubeRenderTarget&&oe!==void 0&&(ee=ee[oe]),ee){let ce=u.texture,Oe=ce.format,qe=ce.type;if(!Se.textureFormatReadable(Oe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Se.textureTypeReadable(qe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(x>=0&&x<=u.width-S&&E>=0&&E<=u.height-T){ze.bindFramebuffer(W.FRAMEBUFFER,ee);let Ge=W.createBuffer();W.bindBuffer(W.PIXEL_PACK_BUFFER,Ge),W.bufferData(W.PIXEL_PACK_BUFFER,U.byteLength,W.STREAM_READ),W.readPixels(x,E,S,T,Fe.convert(Oe),Fe.convert(qe),0);let at=I!==null?pe.get(I).__webglFramebuffer:null;ze.bindFramebuffer(W.FRAMEBUFFER,at);let gt=W.fenceSync(W.SYNC_GPU_COMMANDS_COMPLETE,0);return W.flush(),await lm(W,gt,4),W.bindBuffer(W.PIXEL_PACK_BUFFER,Ge),W.getBufferSubData(W.PIXEL_PACK_BUFFER,0,U),W.deleteBuffer(Ge),W.deleteSync(gt),U}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(u,x=null,E=0){u.isTexture!==!0&&(Va("WebGLRenderer: copyFramebufferToTexture function signature has changed."),x=arguments[0]||null,u=arguments[1]);let S=Math.pow(2,-E),T=Math.floor(u.image.width*S),U=Math.floor(u.image.height*S),oe=x!==null?x.x:0,ee=x!==null?x.y:0;A.setTexture2D(u,0),W.copyTexSubImage2D(W.TEXTURE_2D,E,0,0,oe,ee,T,U),ze.unbindTexture()},this.copyTextureToTexture=function(u,x,E=null,S=null,T=0){u.isTexture!==!0&&(Va("WebGLRenderer: copyTextureToTexture function signature has changed."),S=arguments[0]||null,u=arguments[1],x=arguments[2],T=arguments[3]||0,E=null);let U,oe,ee,ce,Oe,qe,Ge,at,gt,ut=u.isCompressedTexture?u.mipmaps[T]:u.image;E!==null?(U=E.max.x-E.min.x,oe=E.max.y-E.min.y,ee=E.isBox3?E.max.z-E.min.z:1,ce=E.min.x,Oe=E.min.y,qe=E.isBox3?E.min.z:0):(U=ut.width,oe=ut.height,ee=ut.depth||1,ce=0,Oe=0,qe=0),S!==null?(Ge=S.x,at=S.y,gt=S.z):(Ge=0,at=0,gt=0);let V=Fe.convert(x.format),ne=Fe.convert(x.type),se;x.isData3DTexture?(A.setTexture3D(x,0),se=W.TEXTURE_3D):x.isDataArrayTexture||x.isCompressedArrayTexture?(A.setTexture2DArray(x,0),se=W.TEXTURE_2D_ARRAY):(A.setTexture2D(x,0),se=W.TEXTURE_2D),W.pixelStorei(W.UNPACK_FLIP_Y_WEBGL,x.flipY),W.pixelStorei(W.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),W.pixelStorei(W.UNPACK_ALIGNMENT,x.unpackAlignment);let ke=W.getParameter(W.UNPACK_ROW_LENGTH),Le=W.getParameter(W.UNPACK_IMAGE_HEIGHT),ct=W.getParameter(W.UNPACK_SKIP_PIXELS),rt=W.getParameter(W.UNPACK_SKIP_ROWS),pt=W.getParameter(W.UNPACK_SKIP_IMAGES);W.pixelStorei(W.UNPACK_ROW_LENGTH,ut.width),W.pixelStorei(W.UNPACK_IMAGE_HEIGHT,ut.height),W.pixelStorei(W.UNPACK_SKIP_PIXELS,ce),W.pixelStorei(W.UNPACK_SKIP_ROWS,Oe),W.pixelStorei(W.UNPACK_SKIP_IMAGES,qe);let St=u.isDataArrayTexture||u.isData3DTexture,$=x.isDataArrayTexture||x.isData3DTexture;if(u.isRenderTargetTexture||u.isDepthTexture){let Te=pe.get(u),Ye=pe.get(x),vt=pe.get(Te.__renderTarget),xt=pe.get(Ye.__renderTarget);ze.bindFramebuffer(W.READ_FRAMEBUFFER,vt.__webglFramebuffer),ze.bindFramebuffer(W.DRAW_FRAMEBUFFER,xt.__webglFramebuffer);for(let kt=0;kt<ee;kt++)St&&W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,pe.get(u).__webglTexture,T,qe+kt),u.isDepthTexture?($&&W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,pe.get(x).__webglTexture,T,gt+kt),W.blitFramebuffer(ce,Oe,U,oe,Ge,at,U,oe,W.DEPTH_BUFFER_BIT,W.NEAREST)):$?W.copyTexSubImage3D(se,T,Ge,at,gt+kt,ce,Oe,U,oe):W.copyTexSubImage2D(se,T,Ge,at,gt+kt,ce,Oe,U,oe);ze.bindFramebuffer(W.READ_FRAMEBUFFER,null),ze.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else $?u.isDataTexture||u.isData3DTexture?W.texSubImage3D(se,T,Ge,at,gt,U,oe,ee,V,ne,ut.data):x.isCompressedArrayTexture?W.compressedTexSubImage3D(se,T,Ge,at,gt,U,oe,ee,V,ut.data):W.texSubImage3D(se,T,Ge,at,gt,U,oe,ee,V,ne,ut):u.isDataTexture?W.texSubImage2D(W.TEXTURE_2D,T,Ge,at,U,oe,V,ne,ut.data):u.isCompressedTexture?W.compressedTexSubImage2D(W.TEXTURE_2D,T,Ge,at,ut.width,ut.height,V,ut.data):W.texSubImage2D(W.TEXTURE_2D,T,Ge,at,U,oe,V,ne,ut);W.pixelStorei(W.UNPACK_ROW_LENGTH,ke),W.pixelStorei(W.UNPACK_IMAGE_HEIGHT,Le),W.pixelStorei(W.UNPACK_SKIP_PIXELS,ct),W.pixelStorei(W.UNPACK_SKIP_ROWS,rt),W.pixelStorei(W.UNPACK_SKIP_IMAGES,pt),T===0&&x.generateMipmaps&&W.generateMipmap(se),ze.unbindTexture()},this.copyTextureToTexture3D=function(u,x,E=null,S=null,T=0){return u.isTexture!==!0&&(Va("WebGLRenderer: copyTextureToTexture3D function signature has changed."),E=arguments[0]||null,S=arguments[1]||null,u=arguments[2],x=arguments[3],T=arguments[4]||0),Va('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(u,x,E,S,T)},this.initRenderTarget=function(u){pe.get(u).__webglFramebuffer===void 0&&A.setupRenderTarget(u)},this.initTexture=function(u){u.isCubeTexture?A.setTextureCube(u,0):u.isData3DTexture?A.setTexture3D(u,0):u.isDataArrayTexture||u.isCompressedArrayTexture?A.setTexture2DArray(u,0):A.setTexture2D(u,0),ze.unbindTexture()},this.resetState=function(){D=0,P=0,I=null,ze.reset(),lt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Li}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorspace=It._getDrawingBufferColorSpace(e),t.unpackColorSpace=It._getUnpackColorSpace()}};var ya=class extends Qn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ni,this.environmentIntensity=1,this.environmentRotation=new Ni,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var xa=class extends Xn{constructor(e=null,t=1,n=1,s,a,o,r,l,c=wn,d=wn,p,f){super(null,o,r,l,c,d,s,a,p,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var so=class extends Kt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},na=new Xt,Od=new Xt,Lr=[],Bd=new Fi,sx=new Xt,Oa=new fn,Ba=new Ji,ao=class extends fn{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new so(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,sx)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Fi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,na),Bd.copy(e.boundingBox).applyMatrix4(na),this.boundingBox.union(Bd)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ji),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,na),Ba.copy(e.boundingSphere).applyMatrix4(na),this.boundingSphere.union(Ba)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,a=n.length+1,o=e*a+1;for(let r=0;r<n.length;r++)n[r]=s[o+r]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Oa.geometry=this.geometry,Oa.material=this.material,Oa.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ba.copy(this.boundingSphere),Ba.applyMatrix4(n),e.ray.intersectsSphere(Ba)!==!1))for(let a=0;a<s;a++){this.getMatrixAt(a,na),Od.multiplyMatrices(n,na),Oa.matrixWorld=Od,Oa.raycast(e,Lr);for(let o=0,r=Lr.length;o<r;o++){let l=Lr[o];l.instanceId=a,l.object=this,t.push(l)}Lr.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new so(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new xa(new Float32Array(s*this.count),s,this.count,Oc,gi));let a=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let r=this.geometry.morphTargetsRelative?1:1-o,l=s*e;a[l]=r,a.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var _c=class extends Ss{static get type(){return"PointsMaterial"}constructor(e){super(),this.isPointsMaterial=!0,this.color=new Ct(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Vd=new Xt,Mc=new Ya,Dr=new Ji,Ur=new ge,ro=class extends Qn{constructor(e=new ei,t=new _c){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,a=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Dr.copy(n.boundingSphere),Dr.applyMatrix4(s),Dr.radius+=a,e.ray.intersectsSphere(Dr)===!1)return;Vd.copy(s).invert(),Mc.copy(e.ray).applyMatrix4(Vd);let r=a/((this.scale.x+this.scale.y+this.scale.z)/3),l=r*r,c=n.index,p=n.attributes.position;if(c!==null){let f=Math.max(0,o.start),v=Math.min(c.count,o.start+o.count);for(let y=f,_=v;y<_;y++){let m=c.getX(y);Ur.fromBufferAttribute(p,m),Hd(Ur,m,l,s,e,t,this)}}else{let f=Math.max(0,o.start),v=Math.min(p.count,o.start+o.count);for(let y=f,_=v;y<_;y++)Ur.fromBufferAttribute(p,y),Hd(Ur,y,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let a=0,o=s.length;a<o;a++){let r=s[a].name||String(a);this.morphTargetInfluences.push(0),this.morphTargetDictionary[r]=a}}}}};function Hd(i,e,t,n,s,a,o){let r=Mc.distanceSqToPoint(i);if(r<t){let l=new ge;Mc.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;a.push({distance:c,distanceToRay:Math.sqrt(r),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}function Fr(i,e,t){return!i||!t&&i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function ax(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var _a=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],a=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let r=n+2;;){if(s===void 0){if(e<a)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===r)break;if(a=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=a)){let r=t[1];e<r&&(n=2,a=r);for(let l=n-2;;){if(a===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=a,a=t[--n-1],e>=a)break e}o=n,n=0;break t}break n}for(;n<o;){let r=n+o>>>1;e<t[r]?o=r:n=r+1}if(s=t[n],a=t[n-1],a===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,a,s)}return this.interpolate_(n,a,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,a=e*s;for(let o=0;o!==s;++o)t[o]=n[a+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},bc=class extends _a{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Hu,endingEnd:Hu}}intervalChanged_(e,t,n){let s=this.parameterPositions,a=e-2,o=e+1,r=s[a],l=s[o];if(r===void 0)switch(this.getSettings_().endingStart){case Gu:a=e,r=2*t-n;break;case ju:a=s.length-2,r=t+s[a]-s[a+1];break;default:a=e,r=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Gu:o=e,l=2*n-t;break;case ju:o=1,l=n+s[1]-s[0];break;default:o=e-1,l=t}let c=(n-t)*.5,d=this.valueSize;this._weightPrev=c/(t-r),this._weightNext=c/(l-n),this._offsetPrev=a*d,this._offsetNext=o*d}interpolate_(e,t,n,s){let a=this.resultBuffer,o=this.sampleValues,r=this.valueSize,l=e*r,c=l-r,d=this._offsetPrev,p=this._offsetNext,f=this._weightPrev,v=this._weightNext,y=(n-t)/(s-t),_=y*y,m=_*y,h=-f*m+2*f*_-f*y,k=(1+f)*m+(-1.5-2*f)*_+(-.5+f)*y+1,z=(-1-v)*m+(1.5+v)*_+.5*y,w=v*m-v*_;for(let H=0;H!==r;++H)a[H]=h*o[d+H]+k*o[c+H]+z*o[l+H]+w*o[p+H];return a}},Sc=class extends _a{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let a=this.resultBuffer,o=this.sampleValues,r=this.valueSize,l=e*r,c=l-r,d=(n-t)/(s-t),p=1-d;for(let f=0;f!==r;++f)a[f]=o[c+f]*p+o[l+f]*d;return a}},Ec=class extends _a{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},di=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Fr(t,this.TimeBufferType),this.values=Fr(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Fr(e.times,Array),values:Fr(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Ec(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Sc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new bc(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case jr:t=this.InterpolantFactoryMethodDiscrete;break;case ic:t=this.InterpolantFactoryMethodLinear;break;case Wo:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return jr;case this.InterpolantFactoryMethodLinear:return ic;case this.InterpolantFactoryMethodSmooth:return Wo}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,a=0,o=s-1;for(;a!==s&&n[a]<e;)++a;for(;o!==-1&&n[o]>t;)--o;if(++o,a!==0||o!==s){a>=o&&(o=Math.max(o,1),a=o-1);let r=this.getValueSize();this.times=n.slice(a,o),this.values=this.values.slice(a*r,o*r)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,a=n.length;a===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let r=0;r!==a;r++){let l=n[r];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,r,l),e=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,r,l,o),e=!1;break}o=l}if(s!==void 0&&ax(s))for(let r=0,l=s.length;r!==l;++r){let c=s[r];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,r,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Wo,a=e.length-1,o=1;for(let r=1;r<a;++r){let l=!1,c=e[r],d=e[r+1];if(c!==d&&(r!==1||c!==e[0]))if(s)l=!0;else{let p=r*n,f=p-n,v=p+n;for(let y=0;y!==n;++y){let _=t[p+y];if(_!==t[f+y]||_!==t[v+y]){l=!0;break}}}if(l){if(r!==o){e[o]=e[r];let p=r*n,f=o*n;for(let v=0;v!==n;++v)t[f+v]=t[p+v]}++o}}if(a>0){e[o]=e[a];for(let r=a*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[r+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};di.prototype.TimeBufferType=Float32Array;di.prototype.ValueBufferType=Float32Array;di.prototype.DefaultInterpolation=ic;var ws=class extends di{constructor(e,t,n){super(e,t,n)}};ws.prototype.ValueTypeName="bool";ws.prototype.ValueBufferType=Array;ws.prototype.DefaultInterpolation=jr;ws.prototype.InterpolantFactoryMethodLinear=void 0;ws.prototype.InterpolantFactoryMethodSmooth=void 0;var wc=class extends di{};wc.prototype.ValueTypeName="color";var Tc=class extends di{};Tc.prototype.ValueTypeName="number";var Ac=class extends _a{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let a=this.resultBuffer,o=this.sampleValues,r=this.valueSize,l=(n-t)/(s-t),c=e*r;for(let d=c+r;c!==d;c+=4)yi.slerpFlat(a,0,o,c-r,o,c,l);return a}},oo=class extends di{InterpolantFactoryMethodLinear(e){return new Ac(this.times,this.values,this.getValueSize(),e)}};oo.prototype.ValueTypeName="quaternion";oo.prototype.InterpolantFactoryMethodSmooth=void 0;var Ts=class extends di{constructor(e,t,n){super(e,t,n)}};Ts.prototype.ValueTypeName="string";Ts.prototype.ValueBufferType=Array;Ts.prototype.DefaultInterpolation=jr;Ts.prototype.InterpolantFactoryMethodLinear=void 0;Ts.prototype.InterpolantFactoryMethodSmooth=void 0;var kc=class extends di{};kc.prototype.ValueTypeName="vector";var zc=class{constructor(e,t,n){let s=this,a=!1,o=0,r=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(d){r++,a===!1&&s.onStart!==void 0&&s.onStart(d,o,r),a=!0},this.itemEnd=function(d){o++,s.onProgress!==void 0&&s.onProgress(d,o,r),o===r&&(a=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(d){s.onError!==void 0&&s.onError(d)},this.resolveURL=function(d){return l?l(d):d},this.setURLModifier=function(d){return l=d,this},this.addHandler=function(d,p){return c.push(d,p),this},this.removeHandler=function(d){let p=c.indexOf(d);return p!==-1&&c.splice(p,2),this},this.getHandler=function(d){for(let p=0,f=c.length;p<f;p+=2){let v=c[p],y=c[p+1];if(v.global&&(v.lastIndex=0),v.test(d))return y}return null}}},rx=new zc,Cc=class{constructor(e){this.manager=e!==void 0?e:rx,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,a){n.load(e,s,t,a)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};Cc.DEFAULT_MATERIAL_NAME="__DEFAULT";var Wc="\\[\\]\\.:\\/",ox=new RegExp("["+Wc+"]","g"),Xc="[^"+Wc+"]",lx="[^"+Wc.replace("\\.","")+"]",cx=/((?:WC+[\/:])*)/.source.replace("WC",Xc),ux=/(WCOD+)?/.source.replace("WCOD",lx),dx=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Xc),hx=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Xc),px=new RegExp("^"+cx+ux+dx+hx+"$"),fx=["material","materials","bones","map"],Rc=class{constructor(e,t,n){let s=n||$t.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,a=n.length;s!==a;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},$t=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(ox,"")}static parseTrackName(e){let t=px.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let a=n.nodeName.substring(s+1);fx.indexOf(a)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=a)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(a){for(let o=0;o<a.length;o++){let r=a[o];if(r.name===t||r.uuid===t)return r;let l=n(r.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,a=n.length;s!==a;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,a=n.length;s!==a;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,a=n.length;s!==a;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,a=n.length;s!==a;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,a=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===c){c=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let r=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?r=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(r=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(a!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[a]!==void 0&&(a=e.morphTargetDictionary[a])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][r]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};$t.Composite=Rc;$t.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};$t.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};$t.prototype.GetterByBindingType=[$t.prototype._getValue_direct,$t.prototype._getValue_array,$t.prototype._getValue_arrayElement,$t.prototype._getValue_toArray];$t.prototype.SetterByBindingTypeAndVersioning=[[$t.prototype._setValue_direct,$t.prototype._setValue_direct_setNeedsUpdate,$t.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[$t.prototype._setValue_array,$t.prototype._setValue_array_setNeedsUpdate,$t.prototype._setValue_array_setMatrixWorldNeedsUpdate],[$t.prototype._setValue_arrayElement,$t.prototype._setValue_arrayElement_setNeedsUpdate,$t.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[$t.prototype._setValue_fromArray,$t.prototype._setValue_fromArray_setNeedsUpdate,$t.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var fM=new Float32Array(1);var Gd=new Xt,lo=class{constructor(e,t,n=0,s=1/0){this.ray=new Ya(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new qa,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Gd.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Gd),this}intersectObject(e,t=!0,n=[]){return Pc(e,this,n,t),n.sort(jd),n}intersectObjects(e,t=!0,n=[]){for(let s=0,a=e.length;s<a;s++)Pc(e[s],this,n,t);return n.sort(jd),n}};function jd(i,e){return i.distance-e.distance}function Pc(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let a=i.children;for(let o=0,r=a.length;o<r;o++)Pc(a[o],e,t,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ic}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ic);var $a=14400,Ea=[340,-1490],Oi=512,Ka=128,Fn=i=>new ge(i[0]/255,i[1]/255,i[2]/255),ph=`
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
`,mx=ph+`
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
}`,vx=`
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
}`,gx=ph+`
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
}`,yx=`
uniform float uLMk;
varying float vU;
varying vec2 vJas;
void main() { float a = 1.0 - abs(vU); gl_FragColor = vec4(vJas * a * a / uLMk, 0.0, 1.0); }`,xx=`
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
}`,_x=`
uniform vec3 uTepla, uJadro;
varying float vA, vZ;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float jadro = 1.0 - smoothstep(0.13, 0.22, r);
  float zar = exp(-r * 4.5) * (1.0 - smoothstep(0.7, 1.0, r));
  float I = jadro * vA + zar * (0.5 * vA + 0.7 * vZ);
  gl_FragColor = vec4(mix(uTepla, uJadro, jadro * 0.8) * I, 1.0);
}`,Mx=`
uniform vec3 uStudena;
varying float vA, vZ;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float krouzek = smoothstep(0.26, 0.34, r) * (1.0 - smoothstep(0.44, 0.52, r));
  gl_FragColor = vec4(uStudena * krouzek * (0.85 * vA + 0.5 * vZ), 1.0);
}`,bx=`
varying vec3 vW;
void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,fh=`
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
`,Sx=fh+`
uniform vec3 uZem, uNocBarva;
uniform float uNoc;
uniform vec4 uOhnisko;
varying vec3 vW;
void main() {
  float vin = 1.0 - smoothstep(uOhnisko.z, uOhnisko.w * 1.3, distance(vW.xz, uOhnisko.xy));
  vec3 c = uZem * uNoc + svetloMapy(vW.xz, 0.8, 1.2) * 0.68;
  c = mix(uNocBarva, c, vin);
  gl_FragColor = vec4(c + sum(gl_FragCoord.xy) / 255.0, 1.0);    /* jemný šum proti pruhům v tmavém přechodu */
}`,Ex=`
varying vec3 vW, vN;
varying float vRnd;
void main() {
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
  vRnd = fract(sin(float(gl_InstanceID) * 12.9898) * 43758.5453);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,wx=fh+`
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
}`,Tx="varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }",Ax=`
uniform sampler2D tMap; uniform vec2 uKrok;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tMap, vUv).rgb * 0.2270270270;
  c += (texture2D(tMap, vUv + uKrok * 1.3846153846).rgb + texture2D(tMap, vUv - uKrok * 1.3846153846).rgb) * 0.3162162162;
  c += (texture2D(tMap, vUv + uKrok * 3.2307692308).rgb + texture2D(tMap, vUv - uKrok * 3.2307692308).rgb) * 0.0702702703;
  gl_FragColor = vec4(c, 1.0);
}`,kx=i=>Math.max(0,Math.min(1,Math.log(Math.max(1,i)/400)/Math.log(50)));function mh(i,e,t){return{ulice:Cx(i,e),budovy:zx(t)}}function zx(i){let e=new Float32Array(i.length*16),t=new Xt,n=new yi,s=new ge,a=new ge,o=new ge(0,1,0);return i.forEach((r,l)=>{let c=Math.sqrt(Math.max(4,r[2]));n.setFromAxisAngle(o,-r[4]*Math.PI/180),t.compose(a.set(r[0],0,-r[1]),n,s.set(c,Math.max(2.5,r[3]),c)).toArray(e,l*16)}),e}function Cx(i,e){let t=0,n=0;i.forEach(v=>{let y=v.body.length/2;t+=y,n+=y-1});let s=new Float32Array(t*2*3),a=new Float32Array(t*2*4),o=new Float32Array(t*2),r=new Float32Array(t*2*4),l=new Float32Array(t*2),c=new Float32Array(t*2),d=new Uint32Array(n*6),p=0,f=0;return i.forEach(v=>{let y=v.body,_=y.length/2,m=p,h=v.zdroj===1||v.zdroj===3?1:v.zdroj===2?.45:0,k=kx(v.aut),z=Math.sin(v.i*78.233)*43758.5453%1,w=z<0?z+1:z,H=e&&e[v.i]>=0?e[v.i]+1:0,D=0,P=0,I=0;for(let b=0;b<_;b++){let M=y[2*b],C=y[2*b+1],B=0,N=0,J=0,ue=0;if(b>0){B=M-y[2*b-2],N=C-y[2*b-1];let Ce=Math.hypot(B,N);Ce>.001?(B/=Ce,N/=Ce,D+=Ce):(B=P,N=I)}if(b<_-1){J=y[2*b+2]-M,ue=y[2*b+3]-C;let Ce=Math.hypot(J,ue);Ce>.001?(J/=Ce,ue/=Ce):(J=B,ue=N)}b===0&&(B=J,N=ue),b===_-1&&(J=B,ue=N),P=J,I=ue;let G=-(N+ue),q=B+J,O=Math.hypot(G,q);O<1e-4&&(G=-N,q=B,O=1),G/=O,q/=O;let Ue=Math.max(.4,G*-N+q*B),ae=Math.min(2.5,1/Ue);for(let Ce of[1,-1])s[p*3]=M,s[p*3+1]=0,s[p*3+2]=-C,a[p*4]=G*ae*Ce,a[p*4+1]=-q*ae*Ce,a[p*4+2]=Ce,a[p*4+3]=0,o[p]=v.i,r[p*4]=k,r[p*4+1]=h,r[p*4+2]=v.zdroj,r[p*4+3]=w,l[p]=D,c[p]=H,p++}for(let b=0;b<_-1;b++){let M=m+2*b;d[f++]=M,d[f++]=M+1,d[f++]=M+2,d[f++]=M+1,d[f++]=M+3,d[f++]=M+2}}),{poz:s,smer:a,seg:o,vlast:r,delka:l,ul:c,idx:d}}function Rx(i){let e=new ei;return e.setAttribute("position",new Kt(i.poz,3)),e.setAttribute("aSmer",new Kt(i.smer,4)),e.setAttribute("aSeg",new Kt(i.seg,1)),e.setAttribute("aVlast",new Kt(i.vlast,4)),e.setAttribute("aDelka",new Kt(i.delka,1)),e.setAttribute("aUl",new Kt(i.ul,1)),e.setIndex(new Kt(i.idx,1)),e}function vh(i){try{return i.getContext("webgl2",{alpha:!1,antialias:new URLSearchParams(location.search).get("aa")==="1",depth:!0,stencil:!1,premultipliedAlpha:!0,powerPreference:"high-performance",preserveDrawingBuffer:!1})}catch{return null}}function gh(i,e,t,n,s){let a=new io({canvas:i,context:e}),o=new Ct().setRGB(s.noc[0]/255,s.noc[1]/255,s.noc[2]/255,Ln);a.setClearColor(o,1);let r=new zn(30,16/9,5,6e4),l=new ya,c={uRozpis:{value:null},uRozpisB:{value:null},uMichani:{value:0},uN:{value:t.N},uHodina:{value:21.5},uPrechod:{value:.1},uZapnuto:{value:1},uJistota:{value:0},uRezim:{value:new Yt(0,0,1,0)},uMpp:{value:1},uDpr:{value:1},uVyber:{value:null},uVyberSila:{value:0},uNajeti:{value:new Yt(-1,0,0,0)},uOhnisko:{value:new Yt(0,0,5e3,9e3)},uT50:{value:Fn(s.t50)},uT75:{value:Fn(s.t75)},uT100:{value:Fn(s.t100)},uS50:{value:Fn(s.s50)},uS75:{value:Fn(s.s75)},uS100:{value:Fn(s.s100)},uTepla:{value:Fn(s.tepla)},uStudena:{value:Fn(s.studena)},uJadro:{value:Fn(s.jadro)},uBila:{value:Fn(s.bila)},uSit:{value:Fn(s.sit)},uObjev:{value:99},uVelikost:{value:22},uSila:{value:0},uSenzorVyber:{value:-1},uL1:{value:null},uL2:{value:null},uLMs:{value:$a},uLMc:{value:new Ft(Ea[0],-Ea[1])},uLMk:{value:1},uZem:{value:Fn(s.zem)},uNocBarva:{value:Fn(s.noc)},uBudova:{value:Fn(s.budova)},uNoc:{value:1}},d={...c,uObjev:{value:99},uVelikost:{value:20},uSila:{value:0},uSenzorVyber:{value:-1}},p=We=>{let $e=new xa(We,24,t.N,Dn,Wn);return $e.minFilter=$e.magFilter=wn,$e.generateMipmaps=!1,$e.flipY=!1,$e.needsUpdate=!0,$e},f=p(new Uint8Array(t.rozpis)),v=p(new Uint8Array(t.rozpis));c.uRozpis.value=f,c.uRozpisB.value=v;function y(We,$e){v.image.data.set(f.image.data),v.needsUpdate=!0,f.image.data.set(We),f.needsUpdate=!0,c.uMichani.value=$e?1:0}let _=new xa(new Uint8Array(t.N*4),1,t.N,Dn,Wn);_.minFilter=_.magFilter=wn,_.generateMipmaps=!1,_.flipY=!1,_.needsUpdate=!0,c.uVyber.value=_;function m(We){let $e=_.image.data;$e.fill(0),(We||[]).forEach(W=>{W>=0&&W<t.N&&($e[W*4]=255)}),_.needsUpdate=!0}let h=!!(e.getExtension("EXT_color_buffer_half_float")||e.getExtension("EXT_color_buffer_float"))&&new URLSearchParams(location.search).get("lm8")!=="1";c.uLMk.value=h?1:4;let k={type:h?As:Wn,minFilter:jn,magFilter:jn,depthBuffer:!1,generateMipmaps:!1},z=new Cn(Oi,Oi,k),w=new Cn(Oi,Oi,k),H=new Cn(Oi,Oi,k),D=new Cn(Ka,Ka,k),P=new Cn(Ka,Ka,k);c.uL1.value=H.texture,c.uL2.value=P.texture;let I=new ga(-$a/2,$a/2,$a/2,-$a/2,1,1e3);I.up.set(0,0,-1),I.position.set(Ea[0],500,-Ea[1]),I.lookAt(Ea[0],0,-Ea[1]),I.updateMatrixWorld();let b=new ya,M=new ya,C=new ga(-1,1,1,-1,0,1),B=new ei;B.setAttribute("position",new Kt(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let N=new yn({uniforms:{tMap:{value:null},uKrok:{value:new Ft}},vertexShader:Tx,fragmentShader:Ax,depthTest:!1,depthWrite:!1}),J=new fn(B,N);J.frustumCulled=!1,M.add(J);let ue=new fn(new va(6e4,6e4).rotateX(-Math.PI/2),new yn({uniforms:c,vertexShader:bx,fragmentShader:Sx,depthWrite:!1}));ue.renderOrder=-1,ue.frustumCulled=!1,l.add(ue);let G=new Es(1,1,1).translate(0,.5,0),q=new ao(G,new yn({uniforms:c,vertexShader:Ex,fragmentShader:wx}),t.budovy.length);q.instanceMatrix.array.set(n.budovy),q.instanceMatrix.needsUpdate=!0,q.frustumCulled=!1,l.add(q);let O={transparent:!0,depthWrite:!1,blending:Lc,blendEquation:Dc,blendSrc:co,blendDst:co},Ue=Rx(n.ulice),ae=new fn(Ue,new yn({uniforms:c,vertexShader:mx,fragmentShader:vx,...O}));ae.frustumCulled=!1,ae.renderOrder=1,l.add(ae);let Ce=new fn(Ue,new yn({uniforms:c,vertexShader:gx,fragmentShader:yx,depthTest:!1,depthWrite:!1,blending:Gr,transparent:!0}));Ce.frustumCulled=!1,b.add(Ce);let Be=(We,$e,W,_t)=>{let ie=new ei,Se=new Float32Array(We.length*3),ze=new Float32Array(We.length);We.forEach((pe,A)=>{Se[A*3]=pe.x,Se[A*3+1]=3,Se[A*3+2]=-pe.y,ze[A]=.05+Math.hypot(pe.x,pe.y)/3600+A%7*.03}),ie.setAttribute("position",new Kt(Se,3)),ie.setAttribute("aZpozdeni",new Kt(ze,1));let Me=new ro(ie,new yn({uniforms:$e,vertexShader:xx,fragmentShader:W,...O}));return Me.frustumCulled=!1,Me.renderOrder=_t,Me.visible=!1,l.add(Me),Me},it=Be(t.senzory,c,_x,3),he=Be(t.planovane,d,Mx,2),Ae=(We,$e,W,_t,ie)=>{N.uniforms.tMap.value=We.texture,N.uniforms.uKrok.value.set(W/ie,_t/ie),a.setRenderTarget($e),a.render(M,C)},Ee=new Ct(0,0,0);function De(){a.setClearColor(Ee,1),a.setRenderTarget(z),a.clear(),a.render(b,I),Ae(z,w,.6,0,Oi),Ae(w,H,0,.6,Oi),Ae(H,D,2,0,Oi),Ae(D,P,0,.9,Ka),a.setRenderTarget(null),a.setClearColor(o,1)}let je=1080;function Je(We,$e,W){je=$e,a.setPixelRatio(W),a.setSize(We,$e,!1),c.uDpr.value=W,c.uMpp.value=2*Math.tan(sh.degToRad(r.fov/2))/$e}function He(We){We&&De(),a.render(l,r)}return{renderer:a,kamera:r,scena:l,U:c,UP:d,kresli:He,velikost:Je,nastavRozpis:y,nastavVyber:m,mpp:We=>c.uMpp.value*We,budovy:q,ulice:ae,senzory:it,planovane:he,get vyska(){return je}}}var yh=["x","y","vzd","azim","sklon","posun","posunY"],Px=i=>i<.5?4*i*i*i:1-Math.pow(-2*i+2,3)/2,xh=220,Ja=13e3,Yc=.36,qc=1.45,ks=(i,e,t)=>Math.max(e,Math.min(t,i));function _h(i,e){let t={x:0,y:0,vzd:6e3,azim:0,sklon:1,posun:0,posunY:0},n={...t},s=null,a=1920,o=1080;function r(){let b=Math.cos(t.sklon),M=Math.sin(t.sklon);i.position.set(t.x+t.vzd*b*Math.sin(t.azim),t.vzd*M,-t.y+t.vzd*b*Math.cos(t.azim)),i.lookAt(t.x,0,-t.y),i.setViewOffset(a,o,t.posun,t.posunY,a,o),i.updateMatrixWorld()}function l(b,M){a=Math.max(1,b),o=Math.max(1,M),r()}function c(b,M){let C={...n,...b};C.vzd=ks(C.vzd,xh,Ja),C.sklon=ks(C.sklon,Yc,qc);let B=C.azim-t.azim;if(B=Math.atan2(Math.sin(B),Math.cos(B)),C.azim=t.azim+B,e||!M){Object.assign(t,C),Object.assign(n,C),s=null,r();return}let N=Math.hypot(C.x-t.x,C.y-t.y),J=Math.min(.7,Math.max(0,N/Math.max(t.vzd,C.vzd)-.25)*.55);s={od:{...t},k:C,t:0,T:M,oddal:J},Object.assign(n,C)}function d(b){let M=!1;if(s){s.t+=b;let C=Math.min(1,s.t/s.T),B=Px(C),{od:N,k:J}=s;t.x=N.x+(J.x-N.x)*B,t.y=N.y+(J.y-N.y)*B,t.azim=N.azim+(J.azim-N.azim)*B,t.sklon=N.sklon+(J.sklon-N.sklon)*B,t.posun=N.posun+(J.posun-N.posun)*B,t.posunY=N.posunY+(J.posunY-N.posunY)*B,t.vzd=Math.exp(Math.log(N.vzd)+(Math.log(J.vzd)-Math.log(N.vzd))*B)*(1+s.oddal*Math.sin(Math.PI*C)),C>=1&&(s=null),M=!0}else{let C=e?1:1-Math.exp(-9*b);if(Math.abs(n.x-t.x)+Math.abs(n.y-t.y)<t.vzd*2e-4&&Math.abs(Math.log(n.vzd/t.vzd))<2e-4&&Math.abs(n.azim-t.azim)<1e-4&&Math.abs(n.sklon-t.sklon)<1e-4&&Math.abs(n.posun-t.posun)+Math.abs(n.posunY-t.posunY)<.3){let N=yh.every(J=>t[J]===n[J]);Object.assign(t,n),M=!N}else yh.forEach(N=>{t[N]+=(n[N]-t[N])*C}),M=!0}return r(),M}let p=new lo,f=new ui(new ge(0,1,0),0),v=new ge,y=new ge;function _(b,M){return p.setFromCamera({x:b/a*2-1,y:1-M/o*2},i),p.ray.intersectPlane(f,v)?{x:v.x,y:-v.z}:null}function m(b,M,C){return y.set(b,C||0,-M).project(i),{x:(y.x+1)*a/2,y:(1-y.y)*o/2,vid:y.z>-1&&y.z<1}}function h(){s&&(Object.assign(n,t),s=null)}function k(b){s&&s.T-s.t>b&&c(s.k,b)}function z(){n.x=ks(n.x,-7e3,7600),n.y=ks(n.y,-9e3,6200)}function w(b,M){h(),n.azim-=b*.0042,n.sklon=ks(n.sklon+M*.0032,Yc,qc)}function H(b,M){if(h(),!b||!M)return;let C=M.x-b.x,B=M.y-b.y,N=Math.hypot(C,B),J=n.vzd*.5;N>J&&(C*=J/N,B*=J/N),n.x-=C,n.y-=B,z()}function D(b,M){h();let C=ks(n.vzd*b,xh,Ja),B=C/n.vzd;M&&(n.x=M.x+(n.x-M.x)*B,n.y=M.y+(n.y-M.y)*B),n.vzd=C,z()}function P(b){h(),n.sklon=ks(n.sklon+b*.004,Yc,qc)}function I(b,M){if(h(),M){let C=Math.cos(b),B=Math.sin(b),N=n.x-M.x,J=n.y-M.y;n.x=M.x+N*C-J*B,n.y=M.y+N*B+J*C}n.azim+=b,z()}return{ted:t,cil:n,letDo:c,krok:d,velikost:l,naZemi:_,naObrazovku:m,otoc:w,posun:H,priblizKBodu:D,otocKolem:I,naklon:P,zasah:h,dolet:k,leti:()=>!!s,get sirka(){return a},get vyska(){return o}}}var Ix=[["Horní náměstí","Horní náměstí"],["Přírodovědecká fakulta UP","Přírodovědecká fakulta"],["Zimní stadion","Zimní stadion","hokej"],["Andrův stadion","Andrův stadion","fotbal"],["Výstaviště Flora","Výstaviště Flora"]],fo={naplno:[1,0,0,0],plan:[0,1,0,0],provoz:[0,0,1,0],rozdil:[0,0,0,1]},en=(i,e,t)=>{let n=document.createElement(i);return e&&(n.className=e),t!==void 0&&(n.textContent=t),n};function Mh(i,e,{MAPA:t}){let{model:n,stav:s,nastav:a,pri:o}=e,r=matchMedia("(prefers-reduced-motion: reduce)").matches,l=new URLSearchParams(location.search),c=i.closest("#appka")||i,d=en("div","ma-plocha"),p=en("div","ma-stitky"),f=en("div","ap-bublina ma-bublina"),v=en("div","ap-bublina ma-bublina ma-bublina-senzor");f.setAttribute("role","tooltip"),v.setAttribute("role","status");let y=en("button","ap-tlacitko ap-plovouci ma-obnovit","Obnovit mapu");y.type="button",y.hidden=!0,i.append(d,p,f,v,y);let _=c.querySelector(".ma-nacitam"),m=()=>{_&&(_.remove(),_=null)},h=getComputedStyle(document.documentElement),k=(V,ne)=>{let se=/^#([0-9a-f]{6})$/i.exec(h.getPropertyValue(V).trim());return se?[0,2,4].map(ke=>parseInt(se[1].slice(ke,ke+2),16)):ne},z=(V,ne)=>V.map(se=>se*ne),w=(V,ne,se)=>V.map((ke,Le)=>ke+(ne[Le]-ke)*se),H=k("--svetlo",[255,194,122]),D=k("--svetlo-jadro",[255,241,214]),P=k("--svetlo-tlumene",[160,122,76]),I=k("--plan",[198,205,217]),b=k("--plan-tlumena",[100,108,123]),M=k("--text",[245,245,247]),C={tepla:H,jadro:D,studena:I,bila:M,t100:D,t75:z(H,.94),t50:z(P,.96),s100:w(I,M,.8),s75:z(I,.84),s50:z(b,.95),noc:[4,7,13],zem:[7,11,20],budova:[11,15,25],sit:[20,24,32]},B=matchMedia("(pointer: coarse)").matches,N=Math.min(B?1.5:2,window.devicePixelRatio||1),J=()=>s.den==="vikend"?"vikend":"pracovni",ue=null,G=null,q=null,O=null,Ue=null,ae=null,Ce=null,Be=!1;function it(){let V=en("canvas","ma-platno");V.setAttribute("role","img"),V.tabIndex=0,V.setAttribute("aria-label","Noční mapa Olomouce. Každá ulice svítí podle výkonu lamp v nastavený čas; ulici najdete také hledáním. Šipky mapu posouvají, plus a minus přibližují.");let ne=l.has("bezwebgl")?null:vh(V);if(!ne)return!1;let se;try{Ce=Ce||mh(n.useky,n.uliceUseku,t.budovy),se=gh(V,ne,{N:n.useky.length,rozpis:n.textura(J(),sn(s)),budovy:t.budovy,senzory:t.senzory,planovane:t.planovane},Ce,C)}catch(Le){return console.error(Le),!1}if(G)try{G.renderer.dispose()}catch{}ue&&ue.remove();let ke=ae;ue=V,G=se,q=G.U,O=G.UP,Ue=G.kamera,ae=_h(Ue,r),ke&&(ae.velikost(ke.sirka,ke.vyska),ae.letDo({...ke.cil},0)),d.appendChild(ue),ue.addEventListener("webglcontextlost",Le=>{Le.preventDefault(),Pt()}),ue.addEventListener("webglcontextrestored",Ht),ue.addEventListener("keydown",at),ue.addEventListener("focus",()=>{Ge=performance.now()-qe<150}),ue.addEventListener("blur",()=>{Ge=!1});try{delete window.__THREE__}catch{}return!0}let he=()=>{};if(!it())return m(),i.classList.add("ma-bez-webgl"),i.appendChild(en("p","ma-bez-webgl-veta","3D mapa se tu nespustí. Ulici najdete hledáním.")),{jeWebGL:!1,prelet:he,celeMesto:he,priblizit:he,vlozky:he,uvod:he,sahl:he,obnov:he,kVyberu:he,casPodle:he,vyber:()=>null};let Ae=bu(n.useky),Ee={vlevo:0,vpravo:0,nahore:0,dole:0};function De(){let V=ae.sirka/ae.vyska;return{x:100,y:-120,vzd:Math.min(Ja,6200*Math.max(1,Math.pow(1.5/V,.62))),azim:V<.8?.12:.22,sklon:V<.8?1.02:.9}}let je=1,Je=!1,He=!1,st=-1e9;function We(V=2){Je=!1,ae.letDo(De(),V),He=performance.now()-st>1200,dt()}function $e(V){ae.letDo({vzd:ae.cil.vzd*V},.45),dt()}let W=()=>({w:Math.max(160,ae.sirka-Ee.vlevo-Ee.vpravo),h:Math.max(160,ae.vyska-Ee.nahore-Ee.dole)}),_t=()=>Vs(n,s);function ie(V,ne={}){if(V==null)return;let se,ke,Le,ct=typeof V=="object"&&"x"in V&&"y"in V&&!("useky"in V),rt=ae.cil.azim,pt=Je?ae.cil.sklon:Math.min(ae.cil.sklon,.78);if(ct)se=V.x,ke=V.y,Le=ne.vzd||Math.min(ae.cil.vzd,1500);else{let Te=typeof V=="object"&&Array.isArray(V.useky)?V:n.najdiUlici(V);if(!Te||!Te.useky.length)return;let Ye=Math.cos(rt),vt=Math.sin(rt),xt=1/0,kt=-1/0,gn=1/0,Yn=-1/0;Te.useky.forEach(on=>{let Mt=n.useky[on].body;for(let dn=0;dn<Mt.length;dn+=2){let Is=Mt[dn]*Ye+Mt[dn+1]*vt,Ls=-Mt[dn]*vt+Mt[dn+1]*Ye;xt=Math.min(xt,Is),kt=Math.max(kt,Is),gn=Math.min(gn,Ls),Yn=Math.max(Yn,Ls)}});let qn=(xt+kt)/2,$n=(gn+Yn)/2,Qt=W();se=qn*Ye-$n*vt,ke=qn*vt+$n*Ye,Le=Math.max((kt-xt)/(.62*Qt.w*q.uMpp.value),(Yn-gn)*Math.sin(pt)/(.62*Qt.h*q.uMpp.value),900),Le=Math.min(Le,7e3),ne.vzd&&(Le=ne.vzd)}let St=Math.hypot(se-ae.ted.x,ke-ae.ted.y),$=ne.hned?0:ne.trvani||Math.max(1.5,Math.min(3.2,1.3+St/2600+Math.abs(Math.log(Le/ae.ted.vzd))*.45));ae.letDo({x:se,y:ke,vzd:Le,azim:rt,sklon:pt},$),He=performance.now()-st>1200,dt()}function Se(V,ne=_t()){ne&&(ne.jeUsek&&s.usek>=0?ie({useky:[s.usek]},{hned:V,vzd:1100}):ie(ne,{hned:V}))}function ze(V){Object.assign(Ee,V),ae.cil.posun=(Ee.vpravo-Ee.vlevo)/2,ae.cil.posunY=(Ee.dole-Ee.nahore)/2,dt()}let Me={rezim:fo[s.rezim]||fo.provoz,jistota:0,senzory:0,planovane:0,vyber:0,najeti:0},pe=s.cas,A=n.pravidlo&&n.pravidlo.sviti(s.cas)?1:0,g=-1,L="",te=V=>n.pravidlo?n.pravidlo.sviti(V):!0;function ve(){let V=_t();return V&&V.useky&&V.useky.length?(G.nastavVyber(V.useky),Me.vyber=1):Me.vyber=0,V}function fe(V){let ne=s.vrstvy;G.budovy.visible=!!ne.budovy,ne.senzory&&!G.senzory.visible&&(G.senzory.visible=!0,q.uObjev.value=V||r?99:-.15),ne.planovane&&!G.planovane.visible&&(G.planovane.visible=!0,O.uObjev.value=V||r?99:-.15),Me.senzory=ne.senzory?1:0,Me.planovane=ne.planovane?1:0,Me.jistota=ne.jistota?1:0,Z(),V&&(q.uSila.value=Me.senzory,O.uSila.value=Me.planovane,q.uJistota.value=Me.jistota)}function X(V){G.nastavRozpis(n.textura(J(),sn(s)),V&&!r),L=""}function R(){q.uRezim.value.fromArray(Me.rezim),q.uZapnuto.value=A,q.uHodina.value=fi(pe),q.uNoc.value=A?1:1.9,fe(!0),Fe(),q.uVyberSila.value=ve()?1:0,L="",xe=6}let K=Ix.filter(([V])=>t.mista&&t.mista[V]).map(([V,ne,se])=>{let ke=en("span","ma-stitek"),Le=en("small","");return ke.append(en("b","",ne),Le),p.appendChild(ke),{e:ke,pod:Le,b:t.mista[V],sport:se,vid:null,dole:null,aktivni:!1,w:0,h:0}});function re(){let V=sn(s),ne=n.zapasInfo(s.sport,s.zacatek),se=(ne.useky||[]).map(ct=>n.uliceUseku[ct]).find(ct=>ct>=0),ke=se!==void 0?n.rozpisUlice(se,"pracovni",V).zapasText:null,Le=ke&&/\d{1,2}:\d{2}–\d{1,2}:\d{2}/.exec(ke);return Le?Le[0]:ne.oknoText}function Z(){K.forEach(V=>{let ne=s.den==="zapas"&&V.sport===s.sport;V.aktivni=!!s.vrstvy.mista||ne;let se=ne&&n.zapasInfo?"večer zápasu · naplno "+re():"";V.pod.textContent!==se&&(V.pod.textContent=se),V.w=V.e.offsetWidth,V.h=V.e.offsetHeight}),K.sort((V,ne)=>(ne.pod.textContent?1:0)-(V.pod.textContent?1:0))}let ye=new Map(t.senzory.map((V,ne)=>[V.id,ne]));function be(){let V=s.senzor;if(!V)return null;if(/^p\d+$/.test(V)){let se=t.planovane[+V.slice(1)];return se?{planovany:!0,i:+V.slice(1),x:se.x,y:se.y}:null}let ne=ye.get(V);return ne===void 0?null:{planovany:!1,i:ne,x:t.senzory[ne].x,y:t.senzory[ne].y}}function de(V,ne,se){let ke=V.offsetWidth*je/2+12,Le=Math.max(ke,Math.min(ae.sirka-ke,ne.x));V.style.setProperty("--x",(Le/je).toFixed(1)+"px"),V.style.setProperty("--y",(ne.y/je).toFixed(1)+"px"),V.classList.toggle("ap-pod",!!se)}function Ie(){let V=[],ne=ke=>!V.some(Le=>ke[0]<Le[2]&&ke[2]>Le[0]&&ke[1]<Le[3]&&ke[3]>Le[1]);K.forEach(ke=>{let Le=!1,ct=!1,rt=null;if(ke.aktivni&&(rt=ae.naObrazovku(ke.b[0],ke.b[1],14),Le=rt.vid&&rt.x>Ee.vlevo+40&&rt.x<ae.sirka-Ee.vpravo-40&&rt.y>Ee.nahore+28&&rt.y<ae.vyska-Ee.dole-12,Le)){let pt=ke.w*je,St=ke.h*je,$=[rt.x-pt/2-4,rt.y-St-8,rt.x+pt/2+4,rt.y-4];ne($)||($=[$[0],rt.y+8,$[2],rt.y+St+12],ct=!0,Le=ne($)),Le&&V.push($)}Le&&(ke.e.style.transform=`translate(${(rt.x/je).toFixed(1)}px, ${(rt.y/je).toFixed(1)}px) translate(-50%, ${ct?"10px":"calc(-100% - 6px)"})`),Le!==ke.vid&&(ke.vid=Le,ke.e.classList.toggle("je-videt",Le))});let se=be();if(se){let ke=ae.naObrazovku(se.x,se.y,3);de(v,ke,ke.y<Ee.nahore+200)}}let Ve=(V,ne,se)=>{let ke=en("div","ap-radek");return ke.append(en("span","",V),en("span",se||"",ne)),ke};function Fe(){let V=be();if(q.uSenzorVyber.value=V&&!V.planovany?V.i:-1,O.uSenzorVyber.value=V&&V.planovany?V.i:-1,v.classList.toggle("je-videt",!!V),!!V)if(v.textContent="",V.planovany){let ne=n.planovane()[V.i];v.append(en("p","ap-bublina-nadpis",ne.nazev),en("div","","plánovaný senzor města"),en("p","ma-bublina-veta",ne.veta||ne.text))}else{let ne=n.senzor(s.senzor);v.append(en("p","ap-bublina-nadpis",ne.nazev),en("div","ap-teple","změřeno "+ne.autText.replace(/^změřeno\s*/,"")),en("div","ap-tlumene",(ne.typ==="křižovatka"?"detektory u semaforu":"senzor města")+(ne.novy?" · nový":""))),ne.naslepo&&v.append(en("p","ma-bublina-veta",ne.naslepo))}}function lt(V){let ne=n.rozpisUseku(V,J(),sn(s)),se=Math.floor(fi(s.cas));if(ne.dalnice)return["dálnice","spravuje ŘSD, bez rozpisu","ap-tlumene"];if(!te(s.cas))return["lampy teď","nesvítí","ap-tlumene"];let ke=qt(ne.plan[se]),Le=qt(ne.provoz[se]);return s.rezim==="naplno"?["naplno teď",qt(100),"ap-jadro"]:s.rezim==="plan"?["plán města teď",ke,"ap-studene"]:s.rezim==="provoz"?["podle provozu teď",Le,"ap-teple"]:["plán · podle provozu",ke+" · "+Le,ne.provoz[se]>ne.plan[se]?"ap-studene":ne.provoz[se]<ne.plan[se]?"ap-teple":"ap-tlumene"]}function j(V,ne){let se=V&&V.usek!==void 0?V.usek:-1;if(se!==g){if(g=se,se>=0){let ke=n.uliceUseku[se];q.uNajeti.value.x=ke>=0?-1:se,q.uNajeti.value.y=ke>=0?ke+1:0,Me.najeti=1}else Me.najeti=0;dt()}if(i.classList.toggle("ma-nad-ulici",!!V),!V){f.classList.remove("je-videt");return}if(f.textContent="",V.senzor!==void 0){let ke=V.planovany?t.planovane[V.senzor]:t.senzory[V.senzor];f.append(en("p","ap-bublina-nadpis",ri(ke.nazev)),en("div","ap-tlumene",V.planovany?"plánovaný senzor":"měřené místo"))}else{let ke=n.uliceZUseku(se);f.append(en("p","ap-bublina-nadpis",ke.jmeno),Ve("aut za den · "+ke.texty.zdrojKratce,ke.texty.autKratce,ke.odhad?"ap-odhad":""),Ve(...lt(se)))}de(f,ne,ne.y<Ee.nahore+110),f.classList.add("je-videt")}let Ne=()=>j(null),Y=0,le=0,_e=[],me=0,Xe=!0,nt=null,Q=0,we=0,xe=6,Pe=!1;function dt(){Xe=!0,!Y&&!Be&&(Y=requestAnimationFrame(Lt))}let mt=(V,ne,se,ke)=>r?ne:ne+(V-ne)*Math.exp(-ke*se),tt=(V,ne)=>Math.abs(V-ne)>.002;function Lt(V){if(Y=0,Be)return;let ne=V-le<100,se=ne?Math.min(.05,(V-le)/1e3):1/60;if(ne&&N>1){if(_e.push(V-le),_e.length>=40){let Qt=_e.reduce((on,Mt)=>on+Mt,0)/_e.length;_e=[],Qt>26&&++me>=2?(me=0,N=Math.max(1,N-.25),ot()):Qt<=26&&(me=0)}}else _e=[];le=V;let ke=!1,Le=nt&&!r?nt():null,ct=Le!==null;ct?pe=Le+.125:!r&&Math.abs(s.cas-pe)>.004?(pe+=(s.cas-pe)*(1-Math.exp(-13*se)),ke=!0):pe=s.cas;let rt=s.hraje?.3:.1;q.uPrechod.value=tt(q.uPrechod.value,rt)?mt(q.uPrechod.value,rt,se,6):rt,q.uHodina.value=fi(pe);let pt=te(s.cas)?1:0;A!==pt&&(A=r?pt:Math.max(0,Math.min(1,A+(pt?1:-1)*se/1.3)),ke=!0),q.uZapnuto.value=A;let St=pt?1:1.9;tt(q.uNoc.value,St)?(q.uNoc.value=mt(q.uNoc.value,St,se,1.6),ke=!0):q.uNoc.value=St;let $=q.uRezim.value,Te=0;for(let Qt=0;Qt<4;Qt++){let on=Me.rezim[Qt],Mt=$.getComponent(Qt);Te+=Math.abs(Mt-on),$.setComponent(Qt,tt(Mt,on)?mt(Mt,on,se,6):on)}Te>.002&&(ke=!0),tt(q.uJistota.value,Me.jistota)?(q.uJistota.value=mt(q.uJistota.value,Me.jistota,se,6),ke=!0):q.uJistota.value=Me.jistota,q.uMichani.value>0&&(q.uMichani.value=Math.max(0,q.uMichani.value-se/.45),ke=!0),[[q,Me.senzory,G.senzory],[O,Me.planovane,G.planovane]].forEach(([Qt,on,Mt])=>{tt(Qt.uSila.value,on)?(Qt.uSila.value=mt(Qt.uSila.value,on,se,7),ke=!0):(Qt.uSila.value=on,on||(Mt.visible=!1)),Mt.visible&&Qt.uObjev.value<4&&(Qt.uObjev.value+=se,ke=!0)}),tt(q.uVyberSila.value,Me.vyber)?(q.uVyberSila.value=mt(q.uVyberSila.value,Me.vyber,se,9),ke=!0):q.uVyberSila.value=Me.vyber;let Ye=q.uNajeti.value;tt(Ye.z,Me.najeti)?(Ye.z=mt(Ye.z,Me.najeti,se,16),ke=!0):(Ye.z=Me.najeti,Me.najeti||(Ye.x=-1,Ye.y=0)),ke=ae.krok(se)||ke;let vt=ae.ted;q.uOhnisko.value.set(vt.x,-vt.y,vt.vzd*.8+700,vt.vzd*1.7+1800);let xt=A>.5&&Me.jistota===0&&34/G.mpp(vt.vzd)>13;xt!==Pe&&(Pe=xt,c.classList.toggle("ma-kaluze",Pe));let kt=q.uHodina.value+q.uPrechod.value,gn=kt-Math.floor(kt)<q.uPrechod.value,Yn=[Math.floor(kt),gn?kt.toFixed(4):"",$.x.toFixed(3),$.y.toFixed(3),$.z.toFixed(3),$.w.toFixed(3),A.toFixed(3),q.uJistota.value.toFixed(3),q.uMichani.value.toFixed(3)].join("|");Q++,xe>0&&(xe--,L="",ke=!0);let qn=Yn!==L&&(!(ke||ct)||Q-we>=2||Xe||xe>0);qn&&(L=Yn,we=Q);let $n=qn||ke||Xe;$n&&(Xe=!1,G.kresli(qn),Ie(),m()),tn($n),(ke||ct||Yn!==L)&&!Y&&(Y=requestAnimationFrame(Lt))}let Jt=0,yt=!1,Ot=0;function tn(V){Jt=V?Jt+1:0,s.hraje||Jt>=3?(clearTimeout(Ot),Ot=0,yt||(yt=!0,c.classList.add("ma-v-pohybu"))):yt&&!Ot&&(Ot=setTimeout(()=>{Ot=0,!s.hraje&&(yt=!1,c.classList.remove("ma-v-pohybu"))},260))}function ot(){let V=Math.max(1,i.clientWidth),ne=Math.max(1,i.clientHeight);je=+getComputedStyle(p).zoom||1,G.velikost(V,ne,N),ae.velikost(V,ne),L="",dt()}function Pt(){Be||(Be=!0,cancelAnimationFrame(Y),Y=0,Ne(),i.classList.add("ma-ztraceno"),y.hidden=!1)}function Ht(){Be&&it()&&(Be=!1,i.classList.remove("ma-ztraceno"),y.hidden=!0,R(),ot())}y.addEventListener("click",Ht);let In=new ge,Vn=V=>{let ne=d.getBoundingClientRect();return{x:V.clientX-ne.left,y:V.clientY-ne.top}};function Dt(V,ne){let se=null,ke=ne?22:14,Le=(pt,St)=>pt.forEach(($,Te)=>{let Ye=ae.naObrazovku($.x,$.y,3);if(!Ye.vid)return;let vt=Math.hypot(Ye.x-V.x,Ye.y-V.y);vt<ke&&(ke=vt,se={senzor:Te,planovany:St})});if(s.vrstvy.senzory&&Le(t.senzory,!1),s.vrstvy.planovane&&Le(t.planovane,!0),se)return se;let ct=ae.naZemi(V.x,V.y);if(!ct)return null;let rt=Ae(ct.x,ct.y,Math.max(6,(ne?22:11)*G.mpp(Ue.position.distanceTo(In.set(ct.x,0,-ct.y)))));return rt>=0?{usek:rt,g:ct}:null}let u=!1;function x(V,ne){let se=Dt(V,ne);if(u=!0,!se)a({ulice:null,usek:-1,senzor:null});else if(se.senzor!==void 0)a({senzor:se.planovany?"p"+se.senzor:t.senzory[se.senzor].id});else{let ke=n.uliceUseku[se.usek];a({ulice:ke>=0?n.ulice[ke].klic:null,usek:se.usek,senzor:null}),E(se.g)}u=!1}function E(V){requestAnimationFrame(()=>{let ne=ae.naObrazovku(V.x,V.y),se=ae.cil.posun-ae.ted.posun,ke=ae.cil.posunY-ae.ted.posunY,Le=ne.x-se,ct=ne.y-ke,rt=70,pt=Le<Ee.vlevo+rt?Ee.vlevo+rt-Le:Le>ae.sirka-Ee.vpravo-rt?ae.sirka-Ee.vpravo-rt-Le:0,St=ct<Ee.nahore+rt?Ee.nahore+rt-ct:ct>ae.vyska-Ee.dole-rt?ae.vyska-Ee.dole-rt-ct:0;if(!pt&&!St)return;let $=ae.naZemi(ne.x,ne.y),Te=ae.naZemi(ne.x+pt,ne.y+St);$&&Te&&(ae.letDo({x:ae.cil.x-(Te.x-$.x),y:ae.cil.y-(Te.y-$.y)},.9),dt())})}let S=new Map,T=null,U=null,oe={t:0,x:0,y:0},ee=0,ce=null;d.addEventListener("contextmenu",V=>V.preventDefault()),d.addEventListener("pointerdown",V=>{if(Be||V.pointerType==="mouse"&&V.button===1)return;let ne=Vn(V);try{d.setPointerCapture(V.pointerId)}catch{}S.set(V.pointerId,ne),ae.zasah(),He=!1,st=performance.now(),S.size===1?T={ujeto:0,t:performance.now(),otoc:V.pointerType==="mouse"&&(V.button===2||V.shiftKey),prah:V.pointerType==="mouse"?4:10,prave:V.button===2,bylDva:!1,prst:V.pointerType!=="mouse"}:(U=null,T&&(T.bylDva=!0,T.tDva=performance.now(),T.ujetoDva=0)),i.classList.add("ma-tahne"),Ne()}),d.addEventListener("pointermove",V=>{if(Be)return;let ne=Vn(V);if(S.has(V.pointerId)){let se=S.get(V.pointerId);if(S.set(V.pointerId,ne),S.size>=2){let[ke,Le]=[...S.values()],ct={x:(ke.x+Le.x)/2,y:(ke.y+Le.y)/2},rt=Math.hypot(Le.x-ke.x,Le.y-ke.y),pt=Math.atan2(Le.y-ke.y,Le.x-ke.x);if(T&&(T.ujetoDva=(T.ujetoDva||0)+Math.abs(ne.x-se.x)+Math.abs(ne.y-se.y)),!U)U={stred:ct,vzdal:rt,uhel:pt,vzdal0:rt,uhel0:pt,stred0:ct,otoceno:0,toci:!1,druh:""};else{if(!U.druh){let St=Math.hypot(ct.x-U.stred0.x,ct.y-U.stred0.y),$=Math.abs(rt-U.vzdal0),Te=pt-U.uhel0;Te=Math.abs(Math.atan2(Math.sin(Te),Math.cos(Te))),$>14||Te>.12?U.druh="stah":St>12&&(U.druh=Math.abs(ct.y-U.stred0.y)>2.2*Math.abs(ct.x-U.stred0.x)&&Math.abs(Math.sin(pt))<.75?"naklon":"stah")}if(U.druh==="naklon")Je=!0,ae.naklon(ct.y-U.stred.y);else if(U.druh==="stah"){let St=ae.naZemi(ct.x,ct.y);ae.posun(ae.naZemi(U.stred.x,U.stred.y),St),rt>12&&U.vzdal>12&&ae.priblizKBodu(U.vzdal/rt,St);let $=pt-U.uhel;$=Math.atan2(Math.sin($),Math.cos($)),U.otoceno+=$,(Math.abs(U.otoceno)>.14||U.toci)&&(U.toci=!0,Je=!0,ae.otocKolem($,St))}U.stred=ct,U.vzdal=rt,U.uhel=pt}dt()}else if(T){let ke=ne.x-se.x,Le=ne.y-se.y;T.ujeto+=Math.abs(ke)+Math.abs(Le),T.ujeto>T.prah&&(T.otoc?(Je=!0,ae.otoc(ke,Le)):ae.posun(ae.naZemi(se.x,se.y),ae.naZemi(ne.x,ne.y)),dt())}return}V.pointerType==="mouse"&&(ce=ne,ee||(ee=requestAnimationFrame(()=>{ee=0,ce&&!S.size&&!Be&&j(Dt(ce),ce)})))});let Oe=V=>{if(!S.has(V.pointerId))return;let ne=S.get(V.pointerId);if(S.delete(V.pointerId),U=null,S.size)return;i.classList.remove("ma-tahne");let se=T,ke=performance.now();if(T=null,!(!se||V.type!=="pointerup"||Be)){if(se.bylDva){ke-se.tDva<320&&(se.ujetoDva||0)<24&&se.ujeto<=se.prah&&$e(1/.5);return}if(!(se.ujeto>se.prah||se.prave||ke-se.t>700)){if(ke-oe.t<340&&Math.hypot(ne.x-oe.x,ne.y-oe.y)<30){let Le=ae.naZemi(ne.x,ne.y),ct=.45;Le&&(ae.letDo({x:Le.x+(ae.cil.x-Le.x)*ct,y:Le.y+(ae.cil.y-Le.y)*ct,vzd:ae.cil.vzd*ct},.55),dt()),oe.t=0;return}oe={t:ke,x:ne.x,y:ne.y},x(ne,se.prst)}}};d.addEventListener("pointerup",Oe),d.addEventListener("pointercancel",Oe),d.addEventListener("pointerleave",()=>{ce=null,S.size||Ne()}),d.addEventListener("wheel",V=>{if(V.preventDefault(),Be)return;let ne=Vn(V),se=V.deltaMode===1?V.deltaY*16:V.deltaY;ae.priblizKBodu(Math.exp(se*(V.ctrlKey?.01:.0015)),ae.naZemi(ne.x,ne.y)),Ne(),dt()},{passive:!1});let qe=-1e9,Ge=!1;addEventListener("keydown",V=>{V.key==="Tab"&&(qe=performance.now())},!0);function at(V){if(Be||V.ctrlKey||V.metaKey||V.altKey)return;let ne=ae.cil.vzd*.12,se=Math.cos(ae.cil.azim),ke=Math.sin(ae.cil.azim),Le={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[V.key];Le&&Ge?(ae.letDo({x:ae.cil.x+(Le[0]*se-Le[1]*ke)*ne,y:ae.cil.y+(Le[0]*ke+Le[1]*se)*ne},.25),V.preventDefault(),V.stopPropagation(),dt()):(V.key==="+"||V.key==="="||V.key==="-")&&($e(V.key==="-"?1/.7:.7),V.preventDefault(),V.stopPropagation())}o((V,ne)=>{if(!Be){if(ne.has("rezim")&&(Me.rezim=fo[V.rezim]||fo.provoz),(ne.has("den")||ne.has("sport")||ne.has("zacatek"))&&(X(!0),Z()),ne.has("vrstvy")&&fe(!1),ne.has("ulice")||ne.has("usek")){let se=ve();!u&&se&&(ne.has("ulice")||!V.ulice)&&Se(!1,se)}if(ne.has("senzor")&&(Fe(),!u)){let se=be();se&&ie({x:se.x,y:se.y},{vzd:Math.min(ae.cil.vzd,2200)})}g>=0&&(ne.has("cas")||ne.has("rezim")||ne.has("den"))&&Ne(),ne.has("hraje")&&tn(!1),dt()}}),new ResizeObserver(()=>{Be||ot()}).observe(i),ot(),ae.letDo(De(),0),R(),requestAnimationFrame(()=>i.classList.add("ma-hotovo"));function gt(){if(r)return;let V=De();ae.letDo({...V,vzd:Math.min(Ja,V.vzd*1.55),sklon:Math.min(1.3,V.sklon+.28),azim:V.azim-.2},0),ae.letDo(V,7.5),He=!0,dt()}function ut(){st=performance.now(),ae.leti()&&(He?ae.zasah():ae.dolet(.35),He=!1,dt())}return{jeWebGL:!0,prelet:ie,celeMesto:We,priblizit:$e,vlozky:ze,uvod:gt,sahl:ut,vyber:_t,kVyberu:Se,casPodle:V=>{nt=V},obnov:()=>{Be||(X(!0),ve(),dt())},ladeni:{get rig(){return ae},get S(){return G},zadej:dt,hledejPod:Dt,get pomer(){return N},get ztraceno(){return Be}}}}var Nn=i=>`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${i}</svg>`,Gt={lupa:Nn('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/>'),krizek:Nn('<path d="M6 6l12 12M18 6 6 18"/>'),hraj:Nn('<path class="ap-plna" d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2z"/>'),stuj:Nn('<rect class="ap-plna" x="6.5" y="5" width="4" height="14" rx="1.2"/><rect class="ap-plna" x="13.5" y="5" width="4" height="14" rx="1.2"/>'),plus:Nn('<path d="M12 5.5v13M5.5 12h13"/>'),minus:Nn('<path d="M5.5 12h13"/>'),mesto:Nn('<path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"/>'),vrstvy:Nn('<path d="M12 3.5 3 8.5l9 5 9-5-9-5z"/><path d="m3 12.5 9 5 9-5"/><path d="m3 16.5 9 5 9-5" opacity=".55"/>'),sipka:Nn('<path d="m7 10 5 5 5-5"/>'),mapa:Nn('<path d="M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5l-6-2z"/><path d="M9 4.5v13M15 6.5v13"/>'),rozpis:Nn('<path d="M4.5 6.5h15M4.5 12h15M4.5 17.5h15"/>'),model:Nn('<path d="M4 19.5V5M4 19.5h16"/><circle class="ap-plna" cx="8.5" cy="14.5" r="1.3"/><circle class="ap-plna" cx="12" cy="11" r="1.3"/><circle class="ap-plna" cx="16.5" cy="7.5" r="1.3"/>'),mestoPohled:Nn('<path d="M4 20V9.5l5-2.5v13M9 20V4.5l6 3V20M15 20v-8.5l5 2V20M3 20h18"/>'),sever:Nn('<path class="ap-plna" d="M12 3.5 16 12H8l4-8.5z"/><path d="M8 12l4 8.5 4-8.5"/>')};function F(i,e,...t){let n=document.createElement(i);for(let[s,a]of Object.entries(e||{}))a==null||a===!1||(s==="html"?n.innerHTML=a:s==="text"?n.textContent=a:s.startsWith("on")?n.addEventListener(s.slice(2),a):n.setAttribute(s,a===!0?"":a));return t.forEach(s=>{s!=null&&s!==!1&&n.append(s)}),n}function bh(i,e,{MAPA:t}){let{model:n,stav:s,nastav:a,pri:o}=i,r={senzory:["Senzory",Ke(t.senzory.length)],planovane:["Plánované senzory",Ke(t.planovane.length)],jistota:["Odkud číslo je",""],budovy:["Budovy",""],mista:["Místa",""]},l=F("div",{class:"ap-panel ma-vrstvy-panel",id:"ma-vrstvy-panel",hidden:!0,role:"group","aria-label":"Vrstvy mapy"}),c={};Ds.forEach(w=>{c[w]=F("input",{type:"checkbox","data-vrstva":w}),l.append(F("label",{class:"ap-zaskrtni"},c[w],F("span",{text:r[w][0]}),r[w][1]?F("small",{text:r[w][1]}):null))}),l.addEventListener("change",w=>{let H=w.target.dataset.vrstva;H&&a({vrstvy:{[H]:w.target.checked}})});let d=F("button",{class:"ap-tlacitko ap-plovouci ma-vrstvy-tlacitko",type:"button","aria-expanded":"false","aria-controls":"ma-vrstvy-panel",html:Gt.vrstvy});d.append(F("span",{text:"Vrstvy"}));function p(w){l.hidden=!w,d.setAttribute("aria-expanded",w?"true":"false")}d.addEventListener("click",()=>p(l.hidden)),addEventListener("pointerdown",w=>{!l.hidden&&w.target instanceof Element&&!l.contains(w.target)&&!w.target.closest('[aria-controls="ma-vrstvy-panel"]')&&p(!1)},!0),l.addEventListener("keydown",w=>{w.key==="Escape"&&(w.stopPropagation(),p(!1),d.focus())});let f=(w,H,D)=>F("button",{class:"ap-ikona",type:"button","aria-label":w,title:w,html:H,onclick:D}),v=F("div",{class:"ap-sloupek ma-sloupek",role:"group","aria-label":"Ovládání mapy"},f("Přiblížit",Gt.plus,()=>e.priblizit(.6)),f("Oddálit",Gt.minus,()=>e.priblizit(1/.6)),f("Celé město",Gt.mesto,()=>e.celeMesto()),f("Vrstvy",Gt.vrstvy,()=>p(l.hidden)));v.lastChild.classList.add("ma-jen-telefon"),v.lastChild.setAttribute("aria-controls","ma-vrstvy-panel");let y=F("p",{class:"ma-legenda","aria-label":"Legenda mapy"}),_=(w,H)=>F("span",{class:"ma-leg"},F("i",{class:"ma-leg-cara "+w}),H),m="";function h(){let w=s.vrstvy.jistota,H=s.rezim,D=w?"jistota":H==="rozdil"?"rozdil":H==="plan"?"plan":"teple";if(D!==m)if(m=D,y.textContent="",w)y.append(_("ma-t100","měřeno senzorem"),_("ma-s100","sčítání ŘSD"),_("ma-t50","měření a odhad"),_("ma-s50 ma-mekka","odhad modelu"));else if(H==="rozdil")y.append(_("ma-t75","ubíráme víc než plán"),_("ma-s75","svítíme víc než plán"));else{let P=H==="plan"?"s":"t";y.append(F("span",{class:"ma-leg ma-leg-nadpis",text:"výkon lamp"}),_(`ma-${P}100`,qt(100)),_(`ma-${P}75`,qt(75)),_(`ma-${P}50`,qt(50)),F("span",{class:"ma-leg-mezera"}),_(`ma-${P}75`,"měřeno"),_(`ma-${P}75 ma-mekka`,"odhad"))}}let k=F("p",{class:"ma-zdroj"},"mapa © přispěvatelé OpenStreetMap",F("span",{class:"ma-zdroj-lampy",text:" · polohy lamp jsou ilustrační"}));function z(){Ds.forEach(w=>{c[w].checked=!!s.vrstvy[w]}),h()}return o(z),z(),{tlacitko:d,panel:l,legenda:y,sloupek:v,zdroj:k,otevri:p,obnov:()=>{m="",h()}}}var wa=["mala","stredni","velka"];function Sh(i){let e=F("button",{class:"ap-uchop",type:"button","aria-label":"Zvětšit nebo zmenšit list"}),t=F("section",{class:"ap-list je-otevreny ma-list","data-zarazka":"mala","aria-label":"Čas, hledání a podrobnosti"},e),n=()=>parseFloat(getComputedStyle(t).paddingBottom)||0,s=m=>m==="mala"?(parseFloat(getComputedStyle(t).getPropertyValue("--ap-list-mala"))||148)+n():m==="stredni"?Math.min(Math.max(.56*innerHeight,470),.7*innerHeight):t.offsetHeight||innerHeight,a=()=>t.dataset.zarazka||"mala";function o(m){!wa.includes(m)||m===a()||(t.dataset.zarazka=m,m!=="velka"&&t.querySelectorAll(".ap-panel-telo").forEach(h=>{h.scrollTop=0}),i&&i(m))}let r=null,l=!1,c=!1;function d(m){r={y0:m,y:m,t:performance.now(),v:0,zaklad:s(a()),posun:0},t.classList.add("je-tazeny")}function p(m){let h=performance.now(),k=Math.max(1,h-r.t);r.v=.7*r.v+.3*(m-r.y)/k,r.y=m,r.t=h;let z=Math.max(s("mala")-24,Math.min(s("velka"),r.zaklad-(m-r.y0)));r.posun=r.zaklad-z,t.style.setProperty("--tah",r.posun.toFixed(1)+"px"),Math.abs(m-r.y0)>6&&(l=!0)}function f(){if(!r)return;let m=r.zaklad-r.posun,h=r.v,k=wa.indexOf(a()),z=wa.reduce((w,H)=>Math.abs(s(H)-m)<Math.abs(s(w)-m)?H:w);Math.abs(h)>.5&&l&&(z=wa[Math.max(0,Math.min(2,k+(h<0?1:-1)))]),r=null,t.classList.remove("je-tazeny"),t.style.setProperty("--tah","0px"),o(z)}let v=m=>m.target===e||m.target.closest&&m.target.closest(".ca-hodiny");t.addEventListener("pointerdown",m=>{if(c||m.pointerType==="touch"||m.button||!v(m))return;l=!1,d(m.clientY);let h=z=>p(z.clientY),k=()=>{removeEventListener("pointermove",h),removeEventListener("pointerup",k),removeEventListener("pointercancel",k),f()};addEventListener("pointermove",h),addEventListener("pointerup",k),addEventListener("pointercancel",k)});let y=null;t.addEventListener("touchstart",m=>{if(c||m.touches.length!==1){y=null;return}let h=m.target,k=h.closest&&h.closest(".ap-panel-telo");if(h.closest&&h.closest('[role="slider"], input, .ap-prepinac, .ap-seznam')){y=null;return}y={y:m.touches[0].clientY,x:m.touches[0].clientX,telo:k,hned:!!v(m),rozhodnuto:!1},l=!1},{passive:!0}),t.addEventListener("touchmove",m=>{if(!y)return;let h=m.touches[0].clientY,k=h-y.y,z=m.touches[0].clientX-y.x;if(!y.rozhodnuto){if(Math.abs(k)<6&&Math.abs(z)<6)return;let w=a();if(!(Math.abs(k)>Math.abs(z)&&(y.hned||w!=="velka"||k>0&&(!y.telo||y.telo.scrollTop<=0)))){y=null;return}y.rozhodnuto=!0,d(y.y)}m.cancelable&&m.preventDefault(),p(h)},{passive:!1});let _=()=>{y&&y.rozhodnuto&&f(),y=null};return t.addEventListener("touchend",_),t.addEventListener("touchcancel",_),e.addEventListener("click",()=>{if(l){l=!1;return}o(wa[(wa.indexOf(a())+1)%3])}),{el:t,uchop:e,zarazka:a,nastav:o,vyska:s,pevny:m=>{c=!!m}}}var Lx=[["naplno","Naplno","Naplno",null,"Všechno na 100 %: tak se svítí bez regulace"],["plan","Plán města","Plán","studene","Plán města: tlumí podle hodin (Plán rozvoje veřejného osvětlení města Olomouce, 11/2021)"],["provoz","Podle provozu","Provoz","teple","Podle provozu: tlumí, kdy to letošní provoz na ulici dovolí"],["rozdil","Rozdíl","Rozdíl",null,"Rozdíl: jen ulice, kde se rozpis podle provozu v nastavenou hodinu liší od plánu města"]],Dx=[["mapa","Mapa",Gt.mapa],["rozpis","Rozpis",Gt.rozpis],["model","Model",Gt.model],["mesto","Město",Gt.mestoPohled]];function Eh(i){let{model:e,stav:t,nastav:n,pri:s}=i,a=F("h1",{class:"ma-znacka",text:"Světlo na míru"}),o=F("div",{class:"ap-prepinac ap-plovouci ma-rezimy",role:"group","aria-label":"Režim mapy"});Lx.forEach(([p,f,v,y,_],m)=>o.append(F("button",{type:"button","aria-pressed":"false","data-rezim":p,"data-svetlo":y,"aria-label":f,title:`${_} (klávesa ${m+1})`},F("span",{class:"ma-dlouhy",text:f}),F("span",{class:"ma-kratky",text:v})))),o.addEventListener("click",p=>{let f=p.target.closest("button");f&&n({rezim:f.dataset.rezim})});let r=F("p",{class:"ap-popisek ma-rozdil","aria-live":"polite",hidden:!0}),l=F("nav",{class:"ap-prepinac ap-plovouci ma-pohledy","aria-label":"Pohledy"});Dx.forEach(([p,f,v])=>{let y=F("button",{type:"button","aria-pressed":"false","data-pohled":p,html:v});y.append(F("span",{text:f})),l.append(y)}),l.addEventListener("click",p=>{let f=p.target.closest("button");f&&n({pohled:f.dataset.pohled})});let c="";function d(p){(!p||p.has("rezim"))&&[...o.children].forEach(_=>_.setAttribute("aria-pressed",_.dataset.rezim===t.rezim?"true":"false")),(!p||p.has("pohled"))&&[...l.children].forEach(_=>_.setAttribute("aria-pressed",_.dataset.pohled===t.pohled?"true":"false"));let f=t.rezim==="rozdil";if(r.hidden=!f,!f){c="";return}let v=[t.cas,t.den,t.sport,t.zacatek,e.verze].join("|");if(v===c)return;c=v;let y=e.rozdil(t.cas,t.den,sn(t));r.textContent=y.textObe||y.text}return s((p,f)=>d(f)),d(),{znacka:a,rezimy:o,rozdil:r,pohledy:l,obnov:()=>{c="",d()}}}function Ux(i,e){let t=[...i],n=[],s="";t.forEach((l,c)=>{for(let d of ln(l))s+=d,n.push(c)});let a=e?s.indexOf(e):-1;if(a<0)return[i,"",""];let o=n[a],r=n[a+e.length-1]+1;return[t.slice(0,o).join(""),t.slice(o,r).join(""),t.slice(r).join("")]}function wh(i,e){let{model:t,nastav:n,akce:s}=e,a=F("input",{class:"ap-pole",type:"search",placeholder:"Najděte si svou ulici","aria-label":"Hledat ulici",autocomplete:"off",autocapitalize:"off",spellcheck:"false",enterkeyhint:"search",role:"combobox","aria-expanded":"false","aria-controls":"ma-vysledky","aria-autocomplete":"list"}),o=F("button",{class:"ap-ikona ma-hledani-smazat",type:"button","aria-label":"Vymazat hledání",html:Gt.krizek,hidden:!0}),r=F("div",{class:"ap-hledani ap-plovouci"});r.insertAdjacentHTML("afterbegin",Gt.lupa),r.append(a,F("kbd",{class:"ap-klavesa",text:"/","aria-hidden":"true"}),o);let l=F("ul",{class:"ap-seznam",role:"listbox",id:"ma-vysledky","aria-label":"Nalezené ulice"}),c=F("div",{class:"ap-panel ma-vysledky",hidden:!0},l);i.append(r,c);let d=[],p=-1;function f(h){c.hidden=!h,a.setAttribute("aria-expanded",h?"true":"false"),h||a.removeAttribute("aria-activedescendant")}function v(h){p=h,[...l.children].forEach((z,w)=>{z.getAttribute("role")==="option"&&z.setAttribute("aria-selected",w===h?"true":"false")});let k=l.children[h];k&&h>=0?(a.setAttribute("aria-activedescendant",k.id),k.scrollIntoView({block:"nearest"})):a.removeAttribute("aria-activedescendant")}function y(){let h=a.value.trim(),k=ln(h);if(o.hidden=!a.value,r.classList.toggle("ma-ma-text",!!a.value),l.textContent="",!k){d=[],f(!1);return}if(d=t.hledejVse?t.hledejVse(h,8):t.hledej(h,8).map(z=>({typ:"ulice",jmeno:z.jmeno,ulice:z,vedlejsi:z.nazevDruhu})),d.forEach((z,w)=>{let[H,D,P]=Ux(z.jmeno,k),I=F("span",{});I.append(H),D&&I.append(F("mark",{text:D})),I.append(P),l.append(F("li",{role:"option",id:"ma-vysledek-"+w,"aria-selected":"false","data-i":w},I,F("span",{class:"ap-seznam-vedlejsi",text:String(z.vedlejsi||"").split(" · ")[0]})))}),!d.length){let z=[...h].length>28?[...h].slice(0,27).join("")+"…":h;l.append(F("li",{class:"ap-seznam-prazdny"},F("b",{text:`Žádná ulice se nejmenuje „${z}“`}),F("span",{text:"Stačí část jména, i bez háčků a čárek"})))}f(!0),v(d.length?0:-1)}function _(h){if(!h)return;if(a.value="",y(),a.blur(),!h.ulice){n({vrstvy:{mista:!0}}),s.prelet({x:h.x,y:h.y},{vzd:1600});return}n({ulice:h.ulice.klic,usek:-1,senzor:null}).has("ulice")||s.prelet(h.ulice)}a.addEventListener("input",y),a.addEventListener("focus",()=>{a.value.trim()&&y()}),a.addEventListener("keydown",h=>{if(h.key==="ArrowDown"||h.key==="ArrowUp"){if(!d.length)return;h.preventDefault(),v((p+(h.key==="ArrowDown"?1:d.length-1))%d.length)}else h.key==="Enter"?(h.preventDefault(),_(d[Math.max(0,p)])):h.key==="Escape"&&(h.stopPropagation(),c.hidden?a.value?(a.value="",y()):a.blur():f(!1))}),l.addEventListener("pointerdown",h=>h.preventDefault()),l.addEventListener("click",h=>{let k=h.target.closest("li[data-i]");k&&_(d[+k.dataset.i])}),l.addEventListener("pointermove",h=>{let k=h.target.closest("li[data-i]");k&&+k.dataset.i!==p&&v(+k.dataset.i)}),o.addEventListener("click",()=>{a.value="",y(),a.focus()}),a.addEventListener("blur",()=>setTimeout(()=>{document.activeElement!==a&&f(!1)},120)),addEventListener("pointerdown",h=>{!c.hidden&&document.activeElement!==a&&h.target instanceof Element&&!i.contains(h.target)&&f(!1)},!0);function m(h,k){a.value=h,y(),k&&a.focus()}return{zamer:()=>{a.focus(),a.select()},predvypln:m,pole:a}}var Fx=18/20,hi=i=>Math.round(i*4)/4,Nx={2026:["01-01","04-03","04-06","05-01","05-08","07-05","07-06","09-28","10-28","11-17","12-24","12-25","12-26"],2027:["01-01","03-26","03-29","05-01","05-08","07-05","07-06","09-28","10-28","11-17","12-24","12-25","12-26"]},Th=["neděle","pondělí","úterý","středa","čtvrtek","pátek","sobota"],Ox=[["pracovni","Pracovní den","Pracovní"],["vikend","Víkend a svátek","Víkend"],["zapas","Večer zápasu","Zápas"]],Bx=[["hokej","Hokej"],["fotbal","Fotbal"]];function Ah(i,{MAPA:e}){let{model:t,stav:n,nastav:s,pri:a,akce:o}=i,r=matchMedia("(prefers-reduced-motion: reduce)").matches,l=t.pravidlo.ZAPAD,c=t.pravidlo.VYCHOD+24,d=g=>t.pravidlo.sviti(g),p=g=>(g-15)/18,f=F("button",{class:"ap-ikona ap-velka ca-hraj",type:"button","aria-label":"Přehrát noc",title:"Přehrát noc (mezerník)",html:Gt.hraj}),v=F("output",{class:"ap-cislo ap-stredni ca-cas","aria-label":"Nastavený čas"}),y=F("span",{class:"ap-popisek ca-sviti"}),_=F("div",{class:"ca-osa",role:"slider",tabindex:"0","aria-label":"Čas noci","aria-valuemin":15,"aria-valuemax":33,"aria-orientation":"horizontal"}),m=F("div",{class:"ca-kolej"},F("i",{class:"ca-svit"})),h=F("i",{class:"ca-jezdec"}),k=F("i",{class:"ca-nahled"},F("b",{})),z=F("div",{class:"ca-znacky","aria-hidden":"true"});for(let g=15;g<=33;g+=3)z.append(F("i",{class:"ca-znacka"+(g===24?" ca-pulnoc":""),style:`left:${(p(g)*100).toFixed(3)}%`},F("span",{text:zt(g)})));_.append(F("div",{class:"ca-draha"},m,z,k,h)),_.style.setProperty("--od",(p(l)*100).toFixed(3)+"%"),_.style.setProperty("--do",(p(c)*100).toFixed(3)+"%");let w=F("div",{class:"ca-rada"},f,F("div",{class:"ca-hodiny"},v,y),_),H=(g,L,te)=>{let ve=F("div",{class:"ap-prepinac "+g,role:"group","aria-label":L});return te.forEach(([fe,X,R,K])=>ve.append(F("button",{type:"button","aria-pressed":"false","data-hodnota":fe,title:K||null,"aria-label":R?X:null},R?F("span",{class:"ca-dlouhy",text:X}):X,R?F("span",{class:"ca-kratky",text:R}):null))),ve},D=H("ap-maly ca-den","Druh dne",Ox),P=H("ap-maly ca-rychlost","Rychlost přehrávání",[[1,"1×",null,"Noc za 20 vteřin"],[2,"2×",null,"Noc za 10 vteřin"],[4,"4×",null,"Noc za 5 vteřin"]]),I=F("button",{class:"ap-tlacitko ap-male ca-dnes",type:"button",text:"Dnes večer",title:"Nastaví dnešní druh dne a čas"}),b=F("button",{class:"ap-tlacitko ap-male ca-rychlost-jedna",type:"button",title:"Rychlost přehrávání"}),M=H("ap-maly ca-sport","Zápas",Bx),C=F("output",{class:"ca-zacatek-cas"}),B=F("button",{class:"ap-ikona ap-male",type:"button","aria-label":"Začátek o půl hodiny dřív",html:Gt.minus}),N=F("button",{class:"ap-ikona ap-male",type:"button","aria-label":"Začátek o půl hodiny později",html:Gt.plus}),J=F("div",{class:"ca-zapas ap-plovouci",hidden:!0,role:"group","aria-label":"Večer zápasu"},M,F("div",{class:"ca-zacatek"},F("span",{class:"ap-popisek",text:"začátek"}),B,C,N)),ue=F("div",{class:"ca-volby"},F("div",{class:"ca-den-obal"},D,J),P,b,I),G=F("button",{class:"ca-ted ap-plovouci",type:"button",hidden:!0,title:"Přeletět k senzoru"}),q=F("p",{class:"ap-ctecka","aria-live":"polite"});w.append(q);let O=n.cas,Ue=0,ae=0,Ce=null,Be=!1,it=0,he=!1,Ae=!1;function Ee(g,L){Ae=!0,s({cas:hi(g),...L}),Ae=!1}function De(){_.style.setProperty("--p",(Math.max(0,Math.min(1,p(O)))*100).toFixed(3)+"%")}function je(){!Ue&&(n.hraje||Ce)&&(ae=performance.now(),Ue=requestAnimationFrame(Je))}function Je(g){Ue=0;let L=Math.min(.1,(g-ae)/1e3);if(ae=g,Ce){Ce.t+=L;let te=Math.min(1,Ce.t/Ce.T),ve=1-Math.pow(1-te,3);O=Ce.od+(Ce.k-Ce.od)*ve,Ee(O),te>=1&&(O=Ce.k,Ce=null)}else if(n.hraje){O+=L*Fx*(Be?.5:n.rychlost);let te=Be?c+.5:33;O>=te?(O=te,Ee(O,{hraje:!1}),Be&&(it=setTimeout(()=>{it=0,Be=!1,He(_n.cas,2.6)},1300))):Ee(O)}De(),je()}function He(g,L=.35){if(g=Math.max(15,Math.min(33,hi(g))),r||!L){O=g,Ce=null,Ee(g),De();return}Ce={od:O,k:g,t:0,T:L},je()}function st(){if(n.hraje){s({hraje:!1});return}Ce=null,O>=33-.01&&(O=15,Ee(O)),s({hraje:!0})}function We(g){Ce=null,O=Math.max(15,Math.min(33,hi(O)+g)),Ee(O,{hraje:!1}),De()}function $e(){r||(Be=!0,O=l,Ee(O,{hraje:!0}),De())}function W(g){return!Be&&!it?!1:(clearTimeout(it),it=0,Be=!1,!g&&n.hraje&&s({hraje:!1}),!0)}let _t=g=>{let L=m.getBoundingClientRect();return 15+Math.max(0,Math.min(1,(g.clientX-L.left)/L.width))*18};_.addEventListener("pointerdown",g=>{if(!g.button){g.preventDefault(),_.classList.add("ca-ukazatelem"),_.focus({preventScroll:!0});try{_.setPointerCapture(g.pointerId)}catch{}he=!0,_.classList.add("je-tazena"),Ce=null,O=_t(g),Ee(O,{hraje:!1}),De()}}),_.addEventListener("pointermove",g=>{if(he){O=_t(g),Ee(O),De();return}if(g.pointerType!=="mouse")return;let L=hi(_t(g));k.style.left=(p(L)*100).toFixed(3)+"%",k.firstChild.textContent=zt(L),_.classList.add("je-nahled")});let ie=()=>{he&&(he=!1,_.classList.remove("je-tazena"),O=hi(O),De())};_.addEventListener("pointerup",ie),_.addEventListener("pointercancel",ie),_.addEventListener("pointerleave",()=>_.classList.remove("je-nahled")),_.addEventListener("blur",()=>_.classList.remove("ca-ukazatelem")),_.addEventListener("keydown",g=>{_.classList.remove("ca-ukazatelem"),g.key==="Home"?(g.preventDefault(),He(15,0),s({hraje:!1})):g.key==="End"?(g.preventDefault(),He(33,0),s({hraje:!1})):(g.key==="PageUp"||g.key==="PageDown")&&(g.preventDefault(),We(g.key==="PageUp"?1:-1))}),f.addEventListener("click",st),D.addEventListener("click",g=>{let L=g.target.closest("button");L&&s({den:L.dataset.hodnota})}),M.addEventListener("click",g=>{let L=g.target.closest("button");L&&s({sport:L.dataset.hodnota})}),P.addEventListener("click",g=>{let L=g.target.closest("button");L&&s({rychlost:+L.dataset.hodnota})}),b.addEventListener("click",()=>s({rychlost:n.rychlost===1?2:n.rychlost===2?4:1})),B.addEventListener("click",()=>s({zacatek:n.zacatek-.5})),N.addEventListener("click",()=>s({zacatek:n.zacatek+.5})),I.addEventListener("click",()=>{let g=new Date,L=g.getHours()+g.getMinutes()/60,te=String(g.getMonth()+1).padStart(2,"0")+"-"+String(g.getDate()).padStart(2,"0"),ve=(Nx[g.getFullYear()]||[]).includes(te),fe=g.getDay()===0||g.getDay()===6,X=d(L)?Math.floor(L*4)/4:19;X<15&&(X+=24),s({den:fe||ve?"vikend":"pracovni",hraje:!1}),He(X,.6),q.textContent=`Dnes je ${Th[g.getDay()]} ${Ns(g)}${ve?", státní svátek":fe?", víkend":", pracovní den"}. Čas ${zt(X)}.`,I.title=`${Th[g.getDay()]} ${Ns(g)}${ve?" · státní svátek":""}`,pe()});let Se=(g,L)=>[...g.children].forEach(te=>te.setAttribute("aria-pressed",String(te.dataset.hodnota)===String(L)?"true":"false"));function ze(g){if(!g||g.has("cas")){let L=n.cas,te=d(L);v.textContent=zt(L),y.textContent=te?"lampy svítí"+Et+rs(l,c):L<l?"lampy se rozsvítí"+Et+si(l):"lampy zhasly"+Et+si(c),w.classList.toggle("ca-den-je",!te),_.setAttribute("aria-valuenow",L),_.setAttribute("aria-valuetext",zt(L)+(te?", lampy svítí":", lampy nesvítí"))}(!g||g.has("hraje"))&&(f.innerHTML=n.hraje?Gt.stuj:Gt.hraj,f.setAttribute("aria-label",n.hraje?"Zastavit":"Přehrát noc"),f.title=(n.hraje?"Zastavit":"Přehrát noc")+" (mezerník)",w.classList.toggle("ca-hraje",n.hraje)),(!g||g.has("den"))&&(Se(D,n.den),J.hidden=n.den!=="zapas"),(!g||g.has("sport"))&&Se(M,n.sport),(!g||g.has("zacatek"))&&(C.textContent=zt(n.zacatek),B.disabled=n.zacatek<=12,N.disabled=n.zacatek>=22),(!g||g.has("rychlost"))&&(Se(P,n.rychlost),b.textContent=n.rychlost+"×",b.setAttribute("aria-label","Rychlost přehrávání "+n.rychlost+"×, změnit")),(!g||g.has("rezim"))&&(_.dataset.rezim=n.rezim)}a((g,L)=>{!Ae&&(Be||it)&&["cas","den","rezim","ulice","usek","pohled"].some(te=>L.has(te))&&(clearTimeout(it),it=0,Be=!1),L.has("cas")&&!Ae&&!he&&(O=g.cas,Ce=null,De()),L.has("hraje")&&(g.hraje?je():!Ce&&!he&&(O=hi(O),De())),ze(L)}),ze(),De();let Me=0;function pe(){!/^https?:$/.test(location.protocol)||Date.now()-Me<5*60*1e3||(Me=Date.now(),fetch("/api/ted").then(g=>g.ok?g.json():null).then(g=>{let L=g&&g.konec_utc?(Date.now()-Date.parse(g.konec_utc))/6e4:1/0;if(!g||!isFinite(g.aut)||g.aut<0||!(L>=0&&L<90)){G.hidden=!0;return}G.textContent=`17. listopadu u fakulty · posledních ${g.okno_min||15}${Et}minut: ${Ke(Math.round(g.aut))}${Et}aut`,G.hidden=!1}).catch(()=>{G.hidden=!0}))}return G.addEventListener("click",()=>{let g=e.mista&&e.mista["Senzor 17. listopadu"];g&&o.prelet({x:g[0],y:g[1]},{vzd:1300})}),pe(),{rada:w,volby:ue,ted:G,osa:_,hraj:f,prepni:st,posun:We,naCas:He,uvod:$e,ukonciUvod:W,tok:()=>n.hraje||he||Ce?O:null}}var Qa=344,er=112,$c=12,kh=Array.from({length:24},(i,e)=>(e+$c)%24),Vx="http://www.w3.org/2000/svg",Ta=(i,e)=>{let t=document.createElementNS(Vx,i);return Object.entries(e||{}).forEach(([n,s])=>t.setAttribute(n,s)),t};function zh(i){let e=`M${i[0][0].toFixed(1)},${i[0][1].toFixed(1)}`;for(let t=0;t<i.length-1;t++){let n=i[Math.max(0,t-1)],s=i[t],a=i[t+1],o=i[Math.min(i.length-1,t+2)];e+=`C${(s[0]+(a[0]-n[0])/6).toFixed(1)},${(s[1]+(a[1]-n[1])/6).toFixed(1)} ${(a[0]-(o[0]-s[0])/6).toFixed(1)},${(a[1]-(o[1]-s[1])/6).toFixed(1)} ${a[0].toFixed(1)},${a[1].toFixed(1)}`}return e}function Ch(i,e){let{model:t,stav:n,nastav:s,pri:a}=e,o=y=>t.pravidlo.sviti(y),r=null,l="",c=null;function d(y,_){let m=F("div",{class:"ap-rozpis-pruh"+(_?" ap-studene":"")});return kh.forEach(h=>m.append(F("i",{style:`--v:${o(h)||o(h+.99)?y[h]/100:0}`}))),m}function p(y,_){let m=Math.max(1,...y.hod,...y.hodPracovni||[])*1.08,h=D=>er-4-D/m*(er-12),k=D=>kh.map((P,I)=>[(I+.5)*Qa/24,h(D[P])]),z=Ta("svg",{viewBox:`0 0 ${Qa} ${er}`,class:"ma-dj-graf",role:"img","aria-label":"Auta za hodinu během dne"}),w=t.hranice(r);[[w.vysoka,"vysoká"],[w.nizka,"nízká"]].forEach(([D,P])=>{if(D>m)return;z.append(Ta("line",{class:"ma-dj-hranice",x1:0,x2:Qa,y1:h(D).toFixed(1),y2:h(D).toFixed(1)}));let I=Ta("text",{class:"ma-dj-osa",x:Qa,y:(h(D)-4).toFixed(1),"text-anchor":"end"});I.textContent=P+" intenzita",z.append(I)}),n.den==="vikend"&&y.hodPracovni&&z.append(Ta("path",{class:"ma-dj-pracovni",d:zh(k(y.hodPracovni))}));let H=zh(k(y.hod));return z.append(Ta("path",{class:"ma-dj-plocha",d:H+`L${Qa},${er}L0,${er}Z`}),Ta("path",{class:"ma-dj-krivka"+(_?" ma-dj-odhad":""),d:H})),z}function f(){let y=Vs(t,n);if(r=y&&y.ulice,i.textContent="",c=null,!r)return;let _=t.rozpisUlice(r,n.den,sn(n)),m=r.texty,h=F("button",{class:"ap-ikona ap-kulata",type:"button","aria-label":"Zavřít detail ulice",title:"Zavřít (Esc)",html:Gt.krizek,onclick:()=>s({ulice:null,usek:-1})}),k=F("div",{class:"ap-panel-hlava"},F("div",{},F("h2",{class:"ap-nadpis ap-velky",tabindex:"-1",text:y.nadpis||r.jmeno}),F("p",{class:"ap-podnadpis",text:y.popis||m.popis})),h),[z,w]=m.aut.split(", "),H=F("div",{class:"ap-sekce"},F("p",{class:"ap-cislo"+(r.odhad?" ap-odhad":""),text:z}),w?F("p",{class:"ma-dj-pasmo",text:w}):null,F("p",{class:"ma-dj-jednotka",text:"aut za pracovní den"}),F("p",{class:"ap-popisek ma-dj-zdroj"},F("i",{class:"ap-cara"+(r.odhad?" ap-prerusovana":"")})," "+m.zdroj+(m.podleUseku?" · "+m.podleUseku:"")));c=F("i",{class:"ma-dj-cas"});let D=F("div",{class:"ma-dj-osy","aria-hidden":"true"},...[12,18,0,6].map(b=>F("span",{text:zt(b),style:`left:${(b-$c+24)%24/24*100}%`}))),P=F("div",{class:"ma-dj-grafy"},p(_,r.odhad),F("p",{class:"ap-popisek ap-studene",text:"plán města"}),d(_.plan,!0),F("p",{class:"ap-popisek ap-teple",text:"podle provozu"}),d(_.provoz,!1),D,c),I=t.veta(r,n.den,sn(n));i.append(k,F("div",{class:"ap-panel-telo"},H,F("div",{class:"ap-sekce"},F("h3",{class:"ap-sekce-nadpis",text:n.den==="vikend"?"Víkend po hodinách":"Den po hodinách"}),P,I?F("p",{class:"ma-dj-veta",text:I}):null,_.vikendText?F("p",{class:"ap-popisek",text:_.vikendText}):null,_.zapasText?F("p",{class:"ap-popisek",text:_.zapasText}):null))),v()}function v(){c&&(c.style.left=((fi(n.cas)-$c+24)%24/24*100).toFixed(2)+"%")}return a((y,_)=>{let m=[y.ulice,y.usek,y.den,y.sport,y.zacatek,t.verze].join("|");m!==l?(l=m,f()):_.has("cas")&&v()}),l=[n.ulice,n.usek,n.den,n.sport,n.zacatek,t.verze].join("|"),f(),{obnov:f}}var zs=i=>`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${i}</svg>`,Qi={krizek:zs('<path d="M7 7l10 10M17 7L7 17"/>'),odkaz:zs('<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>'),fajfka:zs('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),tisk:zs('<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>'),stahnout:zs('<path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/>'),spendlik:zs('<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),lupa:zs('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/>')},Hx=Array.from({length:24},(i,e)=>(e+12)%24),Gx=[0,.25,.5,.75,1].map(i=>[i,zt(12+24*i)]),jx=[0,.25,.5,.75].map(i=>[i,zt(24*i)]),Wx={pracovni:"pracovní den",vikend:"víkend a svátek",zapas:"večer zápasu"},Kc=(i,e,t)=>Math.max(e,Math.min(t,i));function Re(i,e,...t){let n=document.createElement(i);for(let[s,a]of Object.entries(e||{}))a==null||a===!1||(s==="text"?n.textContent=a:s==="html"?n.innerHTML=a:s.startsWith("on")?n.addEventListener(s.slice(2),a):n.setAttribute(s,a===!0?"":a));for(let s of t)s!=null&&s!==!1&&n.append(s);return n}function Aa(i,e){let t=String(i).trim().replace("#",""),n=parseInt(t.length===3?t.split("").map(s=>s+s).join(""):t,16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${e})`}function Rh(i,e){let{model:t,stav:n,nastav:s,pri:a,akce:o}=e,r=matchMedia("(prefers-reduced-motion: reduce)"),l=Re("h2",{class:"ap-nadpis ap-velky de-nadpis",tabindex:"-1"}),c=Re("p",{class:"ap-podnadpis de-popis"}),d=Re("div",{class:"de-hlava-text"},l,c),p=Re("button",{class:"ap-ikona ap-kulata",type:"button","aria-label":"Zavřít detail",title:"Zavřít (Esc)",html:Qi.krizek,onclick:()=>s({ulice:null,usek:-1})}),f=Re("div",{class:"ap-panel-hlava de-hlava"},d,p),v=Re("div",{class:"de-obsah"}),y=Re("div",{class:"ap-panel-telo de-telo"},v),_=Re("span",{text:"Odkaz"}),m=Re("button",{class:"ap-tlacitko ap-tiche de-odkaz",type:"button",html:Qi.odkaz,title:"Zkopírovat odkaz na tuhle ulici",onclick:A},_),h=Re("button",{class:"ap-ikona de-tisk",type:"button","aria-label":"Vytisknout",title:"Vytisknout na A4",html:Qi.tisk,onclick:()=>window.print()}),k=Re("button",{class:"ap-tlacitko de-csv",type:"button",html:Qi.stahnout,title:"Stáhnout rozpis téhle ulice (CSV pro Excel)",onclick:g},Re("span",{text:"Rozpis CSV"})),z=Re("p",{class:"ap-ctecka",role:"status"}),w=Re("div",{class:"ap-panel-pata de-pata"},m,Re("span",{class:"de-mezera"}),h,k,z);i.classList.add("de-detail");let H=!1;y.addEventListener("scroll",()=>{let X=y.scrollTop>2;X!==H&&(H=X,f.classList.toggle("je-odrolovano",X))},{passive:!0}),i.replaceChildren(f,y,w);let D=null,P=null,I=null,b=null,M=null,C=null,B=!1,N=!0,J=!1,ue=null,G=null,q=null,O={};function Ue(X,R,K){P=X,I=X.ulice;let re=n.den,Z=sn(n);l.textContent=X.nadpis,l.title=X.nadpis,l.classList.toggle("de-velke",!!I.bezJmena),c.textContent=X.popis;for(let be of Object.keys(O))delete O[be];C=null,M=null,ue=null,G=null,q=null,d.querySelector(".de-tisk-hlava")?.remove(),d.prepend(ae(X,re));let ye=[];if(X.dalnice)b=null,ye.push(Re("section",{class:"ap-sekce de-hlavni"},Re("p",{class:"de-veta de-dalnice",text:X.dalnice})));else{b=t.rozpisUlice(I,re,Z);let be=Be(X,re,Z),de=Re("details",{class:"ap-rozklik de-jak"},Re("summary",{text:"Jak jsme to spočítali"}),be.proc,X.poznamka?Re("p",{class:"de-poznamka",text:X.poznamka}):null,Ee(re),_t(),ie(re,Z),Se(),ze());de.addEventListener("toggle",()=>{de.open&&C&&(fe=C.plocha.offsetWidth,st())}),ye.push(be.sekce,Re("section",{class:"ap-sekce de-jak-sekce"},de))}ye.push(Ce()),v.replaceChildren(...ye),h.hidden=!!X.dalnice,k.hidden=!!X.dalnice,w.hidden=!1,K&&(y.scrollTop=0),R&&!r.matches&&[v,d].forEach(be=>be.animate([{opacity:0},{opacity:1}],{duration:150,easing:"ease-out"})),C&&st()}function ae(X,R){return Re("p",{class:"de-jen-tisk de-tisk-hlava"},Re("span",{text:"Světlo na míru · rozpis lamp"}),Re("span",{text:X.dalnice?"":"rozpis pro: "+Wx[R]+(R==="zapas"?" ("+(n.sport==="fotbal"?"fotbal":"hokej")+", začátek "+zt(n.zacatek)+")":"")}))}function Ce(){return Re("div",{class:"de-jen-tisk de-tisk-pata"},Re("p",{text:"Návrh pro město, lampy neřídí. Rozpis spočítaný z provozu je podklad pro rozhodnutí, ne řízení osvětlení."}),Re("p",{text:"Světlo na míru, Hackathon Olomouckého kraje 2026 · vytištěno "+Ns(new Date)}),Re("p",{class:"de-tisk-adresa",text:location.href.split("#")[0]+is()}))}function Be(X,R,K){let re=I.texty;O.pasmo=t.hodinyPasmo(I,R),O.odpoved=Re("p",{class:"de-odpoved","aria-live":"polite"}),O.plan=Re("p",{class:"de-plan"});let Z=[re.smer,re.podleUseku].filter(Boolean),ye="aut za pracovní den"+(Z.length?" ("+Z.join(", ")+")":""),be=I.odhad?(I.zdroj===0?"Odhad modelu, senzor tu není: ":wi[I.zdroj].charAt(0).toUpperCase()+wi[I.zdroj].slice(1)+": ")+re.aut+Et+ye+".":re.cislo+Et+ye+", "+it()+".",de=Re("p",{class:"ap-popisek de-zdroj"},Re("span",{class:"ap-cara ap-teple"+(I.odhad?" ap-prerusovana":""),"aria-hidden":"true"}),Re("span",{text:be})),Ie=Re("button",{class:"ap-tlacitko de-hledat",type:"button",html:Qi.lupa,onclick:()=>o.hledej&&o.hledej()},Re("span",{text:"Najděte si svou ulici"})),Ve=Re("div",{class:"de-pas"}),Fe=Re("div",{class:"de-ryska"}),lt=(nt,Q,we,xe)=>Re("div",{class:"de-pruh-radek"},Re("span",{class:"de-pruh-nazev "+Q,text:nt}),he(we,xe)),j=Re("div",{class:"de-osa","aria-hidden":"true"},...Gx.map(([nt,Q])=>Re("span",{style:"--x:"+nt,text:Q}))),Ne=Re("div",{class:"de-rozpis",role:"slider",tabindex:"0","aria-label":"Rozpis lamp přes noc; posunem měníte čas","aria-valuemin":15,"aria-valuemax":33,"aria-orientation":"horizontal"},lt("plán města","ap-studene",b.plan,!0),lt("podle provozu","ap-jadro",b.provoz,!1),j,Re("div",{class:"de-ryska-pas","aria-hidden":"true"},Fe));Ve.append(Ne),Ae(Ne),O.ryska=Fe,O.rozpis=Ne;let Y=Re("p",{class:"de-veta",text:t.veta(I,R,K)}),le=[R==="vikend"?"víkend a svátek":null,b.vikendText].filter(Boolean).join(" · "),_e=b.zapas&&K?t.zapasInfo(K.sport,K.zacatek):null,me=le?Re("p",{class:"ap-popisek de-den",text:le}):_e?Re("div",{class:"de-den de-zapas"},_e.zmereno?Re("p",{text:_e.zmereno}):null,Re("p",{text:_e.navrh})):null;O.procNadpis=Re("h3",{class:"ap-sekce-nadpis de-proc-nadpis"}),O.procNadpisTisk=Re("h3",{class:"ap-sekce-nadpis de-jen-tisk"}),O.procText=Re("p",{class:"de-proc-text"}),O.procKapacita=Re("p",{class:"ap-popisek de-proc-kapacita"});let Xe=Re("div",{class:"de-proc"},O.procNadpis,O.procNadpisTisk,O.procText,O.procKapacita);return{sekce:Re("section",{class:"ap-sekce de-hlavni"},O.odpoved,O.plan,de,Ve,Y,me,Ie),proc:Xe}}function it(){let X=I.texty;if(I.zdroj!==1)return X.zdroj;let R=t.nejblizsiSenzory(t.uliceZUseku(I.hlavni),10).find(re=>re.typ==="senzor"&&Ut(re.aut)===Ut(I.aut));if(!R)return X.zdroj;let K=R.text.vzdalenost==="přímo u ulice"?"přímo u ulice":R.text.vzdalenost+Et+"odsud";return"měří městský senzor "+R.text.nazev+", "+K}function he(X,R){let K=t.pravidlo,re=K.ZAPAD,Z=K.VYCHOD,ye=Re("div",{class:"ap-rozpis-pruh de-pruh"+(R?" ap-studene":""),"aria-hidden":"true"});for(let be of Hx){let de=be===Math.floor(re)?re-be:0,Ie=be===Math.floor(Z)?Z-be:1,Ve=K.sviti(be+de+.001)||K.sviti(be+Ie-.001),Fe=Re("i");Ve&&(Fe.style.setProperty("--v",X[be]/100),Fe.dataset.v=X[be],de>0&&Fe.style.setProperty("--od",de),Ie<1&&Fe.style.setProperty("--do",Ie)),ye.append(Fe)}return ye}function Ae(X){let R=null,K=Z=>{let ye=X.querySelector(".de-pruh").getBoundingClientRect(),be=(Z.clientX-ye.left)/(ye.width||1);return Kc(Math.round((12+24*be)*4)/4,15,33)};X.addEventListener("pointerdown",Z=>{if(!Z.button){R=Z.pointerId;try{X.setPointerCapture(Z.pointerId)}catch{}X.classList.add("je-tazeny"),s({cas:K(Z),hraje:!1})}}),X.addEventListener("pointermove",Z=>{R===Z.pointerId&&s({cas:K(Z)})});let re=Z=>{R===Z.pointerId&&(R=null,X.classList.remove("je-tazeny"))};X.addEventListener("pointerup",re),X.addEventListener("pointercancel",re),X.addEventListener("keydown",Z=>{if(Z.ctrlKey||Z.metaKey||Z.altKey)return;let ye={ArrowLeft:-.25,ArrowDown:-.25,ArrowRight:.25,ArrowUp:.25,PageDown:-1,PageUp:1}[Z.key],be=null;ye!==void 0?be=n.cas+(Z.shiftKey&&Math.abs(ye)<1?ye*4:ye):Z.key==="Home"?be=15:Z.key==="End"&&(be=33),be!==null&&(Z.preventDefault(),s({cas:Kc(Math.round(be*4)/4,15,33),hraje:!1}))})}function Ee(X){M={hod:b.hod,pracovni:X==="vikend"?b.hodPracovni:null,pasmo:t.hodinyPasmo(I,X),hranice:t.hranice(I)};let R=Re("canvas",{class:"de-platno","aria-hidden":"true"}),K=Re("div",{class:"de-graf-ted","aria-hidden":"true"}),re=Re("div",{class:"de-graf-bod","aria-hidden":"true"}),Z=Re("div",{class:"de-graf-najeti","aria-hidden":"true"}),ye=Re("div",{class:"de-graf-popisky","aria-hidden":"true"}),be=Re("div",{class:"de-graf",tabindex:"0",role:"group","aria-roledescription":"graf","aria-label":"Auta za hodinu během "+(X==="vikend"?"víkendu":"pracovního dne")+". Šipkami vlevo a vpravo projdete hodiny."},R,ye,K,re,Z),de=Re("p",{class:"de-cteni"}),Ie=Re("div",{class:"de-graf-osa","aria-hidden":"true"},...jx.map(([Fe,lt])=>Re("span",{style:"--x:"+Fe,text:lt}))),Ve=[I.odhad?"přerušovaně odhad, plocha kolem pásmo 25–75 %":null,X==="vikend"?"slabá čára: pracovní den":null,"čárkovaně hranice intenzity ("+De()+")"].filter(Boolean).join(" · ");return C={platno:R,plocha:be,ted:K,bod:re,najeti:Z,cteni:de,popisky:ye,W:0,H:0,ymax:1},We(be),Re("section",{class:"ap-sekce de-graf-sekce"},Re("div",{class:"de-graf-hlava"},Re("h3",{class:"ap-sekce-nadpis",text:"Auta po hodinách"}),de),be,Ie,Re("p",{class:"ap-popisek de-legenda",text:Ve}))}let De=()=>{let X=t.pravidlo,R=t.useky[I.hlavni];return(X.norma&&R.vice?"35 a 65":"15 a 45")+Et+"% kapacity"},je=(X,R)=>X[(R%24+24)%24];function Je(X,R){let K=Math.floor(R),re=R-K,Z=(je(X,K-1)+je(X,K))/2,ye=(je(X,K)+je(X,K+1))/2;return(1-re)*(1-re)*Z+2*re*(1-re)*je(X,K)+re*re*ye}function He(X,R,K,re,Z){let ye=de=>[K(de+.5),re(je(R,de))],be=de=>{let[Ie,Ve]=ye(de-1),[Fe,lt]=ye(de);return[(Ie+Fe)/2,(Ve+lt)/2]};if(Z){let[de,Ie]=be(24);X.lineTo(de,Ie);for(let Ve=23;Ve>=0;Ve--){let[Fe,lt]=ye(Ve),[j,Ne]=be(Ve);X.quadraticCurveTo(Fe,lt,j,Ne)}}else{let[de,Ie]=be(0);X.moveTo(de,Ie);for(let Ve=0;Ve<24;Ve++){let[Fe,lt]=ye(Ve),[j,Ne]=be(Ve+1);X.quadraticCurveTo(Fe,lt,j,Ne)}}}function st(){if(!C||!M)return;let{platno:X,plocha:R,popisky:K}=C,re=R.offsetWidth,Z=R.offsetHeight;if(!re||!Z)return;let ye=R.getBoundingClientRect(),be=ye.width/re*Math.min(2,devicePixelRatio||1);X.width=Math.round(re*be),X.height=Math.round(Z*be);let de=X.getContext("2d");de.setTransform(be,0,0,be,0,0),de.clearRect(0,0,re,Z);let Ie=getComputedStyle(i),Ve=yt=>Ie.getPropertyValue(yt).trim(),Fe=Ve("--svetlo"),lt=Ve("--svetlo-jadro"),j=Ve("--plan"),Ne=Ve("--plan-tlumena"),{hod:Y,pracovni:le,pasmo:_e,hranice:me}=M,Xe=Math.max(...Y,..._e?_e.do:[],...le||[],me.nizka)*1.15||1,nt=4,Q=1,we=yt=>yt/24*re,xe=yt=>Z-Q-yt/Xe*(Z-nt-Q);C.W=re,C.H=Z,C.Y=xe,de.save(),de.strokeStyle=Ne,de.lineWidth=1,de.setLineDash([3,3]),[["nizka",me.nizka],["vysoka",me.vysoka]].filter(([,yt])=>yt<Xe).forEach(([,yt])=>{let Ot=Math.round(xe(yt))+.5;de.beginPath(),de.moveTo(0,Ot),de.lineTo(re,Ot),de.stroke()}),de.restore();let dt=xe(me.nizka),mt=me.vysoka<Xe?xe(me.vysoka):null,tt=[];mt!==null&&mt>13&&tt.push(["vysoká",mt,"de-nad"]),dt>13&&(mt===null||dt-mt>15)&&tt.push(["střední",dt,"de-nad"]),Z-dt>14&&tt.push(["nízká",dt,"de-pod"]),K.replaceChildren(...tt.map(([yt,Ot,tn])=>Re("span",{class:tn,style:"top:"+Ot.toFixed(1)+"px",text:yt}))),_e&&(de.beginPath(),He(de,_e.do,we,xe,!1),He(de,_e.od,we,xe,!0),de.closePath(),de.fillStyle=Aa(Fe,.13),de.fill()),le&&(de.save(),de.beginPath(),He(de,le,we,xe,!1),de.strokeStyle=Aa(j,.35),de.lineWidth=1,de.stroke(),de.restore());let Lt=Math.max(...Y),Jt=de.createLinearGradient(0,xe(Lt),0,Z);Jt.addColorStop(0,Aa(Fe,.42)),Jt.addColorStop(.55,Aa(Fe,.12)),Jt.addColorStop(1,Aa(Fe,.02)),de.beginPath(),He(de,Y,we,xe,!1),de.lineTo(re,Z),de.lineTo(0,Z),de.closePath(),de.fillStyle=Jt,de.fill(),de.save(),de.beginPath(),He(de,Y,we,xe,!1),de.strokeStyle=lt,de.lineWidth=1.5,de.lineJoin="round",de.shadowColor=Aa(Fe,.85),de.shadowBlur=8,I.odhad&&de.setLineDash([5,4]),de.stroke(),de.restore(),C.ymax=Xe,Me()}function We(X){let R=null,K=Z=>{let ye=X.getBoundingClientRect();return Kc(Math.floor((Z.clientX-ye.left)/(ye.width||1)*24),0,23)};X.addEventListener("pointermove",Z=>{(Z.pointerType==="mouse"||R===Z.pointerId)&&$e(K(Z))}),X.addEventListener("pointerdown",Z=>{Z.pointerType!=="mouse"&&(R=Z.pointerId,$e(K(Z)))});let re=Z=>{R===Z.pointerId&&(R=null,$e(null))};X.addEventListener("pointerup",re),X.addEventListener("pointercancel",re),X.addEventListener("pointerleave",Z=>{Z.pointerType==="mouse"&&$e(null)}),X.addEventListener("keydown",Z=>{if(Z.ctrlKey||Z.metaKey||Z.altKey)return;let ye=q===null?Math.floor((n.cas%24+24)%24):q,be={ArrowLeft:ye-1,ArrowRight:ye+1,Home:0,End:23}[Z.key];be!==void 0&&(Z.preventDefault(),$e((be%24+24)%24))}),X.addEventListener("focus",()=>C&&C.cteni.setAttribute("aria-live","polite")),X.addEventListener("blur",()=>{C&&C.cteni.removeAttribute("aria-live"),$e(null)})}function $e(X){C&&(q=X,C.najeti.classList.toggle("je-videt",X!==null),X!==null&&(C.najeti.style.transform="translateX("+((X+.5)/24*C.W).toFixed(1)+"px)"),C.cteni.textContent=W(X===null?Math.floor((n.cas%24+24)%24):X))}function W(X){if(!M)return"";let R=M.hod[X],K=M.pasmo;return zt(X)+" · "+(K?"asi"+Et+Ut(R)+Et+"aut ("+ii(K.od[X],K.do[X])+")":Ut(R)+Et+"aut")}function _t(){let R=t.prepnuti(b.provoz).map(K=>{let re=zt(K.cas),Z=K.text.startsWith(re)?K.text.slice(re.length).trim():K.text;return{li:Re("li",{class:"ap-radek"},Re("span",{class:"de-prepnuti-cas",text:re}),Re("span",{text:Z})),cas:K.cas}});return O.prepnuti=R,Re("section",{class:"ap-sekce"},Re("h3",{class:"ap-sekce-nadpis",text:"Časy přepnutí"}),Re("ul",{class:"ap-skupina de-prepnuti","aria-label":"Časy přepnutí podle provozu",style:"--radku:"+Math.ceil(R.length/2)},...R.map(K=>K.li)),Re("p",{class:"ap-popisek de-pod-skupinou",text:"podle provozu, tak jak by se nahrály do lampy"}))}function ie(X,R){let K=t.energieRoku(I),re=[Re("h3",{class:"ap-sekce-nadpis",text:"Energie za rok"})];if(K.plan<.05&&K.provoz<.05?re.push(Re("p",{class:"de-energie-veta",text:K.text})):re.push(Re("div",{class:"de-dve"},Re("div",{},Re("p",{class:"ap-cislo ap-maly ap-studene",text:hn(K.plan,1)}),Re("p",{class:"ap-popisek",text:"plán města"})),Re("div",{},Re("p",{class:"ap-cislo ap-maly ap-jadro",text:hn(K.provoz,1)}),Re("p",{class:"ap-popisek",text:"podle provozu"})))),re.push(Re("p",{class:"ap-popisek de-pod-energii",text:"proti svícení naplno · "+Oo(K.hodin)+" svícení za rok, pracovní dny i víkendy"})),X==="vikend"||X==="zapas"&&b.zapas){let Z=t.energieNoci(I,X,R);re.push(Re("p",{class:"de-noc"},Re("span",{class:"de-noc-nazev",text:X==="vikend"?"Jedna víkendová noc: ":"Večer zápasu: "}),Z.text+(X==="zapas"?". Večery zápasů v ročním součtu nejsou.":".")))}return Re("section",{class:"ap-sekce de-energie"},...re)}function Se(){let X=t.jistotaText(I),R=t.nejblizsiSenzory(I,3),K=[];return X&&K.push(Re("h3",{class:"ap-sekce-nadpis",text:"Jak jisté to je"}),Re("p",{class:"de-jistota",text:X.charAt(0).toUpperCase()+X.slice(1)+"."})),K.push(Re("h3",{class:"ap-sekce-nadpis de-senzory-nadpis"+(X?" de-druhy-nadpis":""),text:"Nejbližší měření"}),Re("ul",{class:"ap-skupina de-senzory"},...R.map(re=>Re("li",{},Re("button",{class:"de-senzor",type:"button",title:"Ukázat na mapě",html:Qi.spendlik,onclick:()=>{o.prelet({x:re.x,y:re.y}),s({senzor:re.id})}},Re("span",{class:"de-senzor-nazev",text:re.text.nazev}),Re("span",{class:"de-senzor-udaj",text:re.text.vzdalenost+" · "+re.text.aut})))))),Re("section",{class:"ap-sekce de-jistota-sekce"},...K)}function ze(){let X=t.texty,R=(K,...re)=>Re("details",{class:"ap-rozklik"},Re("summary",{text:K}),...re);return Re("section",{class:"ap-sekce de-rozkliky"},R("Co pravidlo nebere v úvahu",Re("ul",{class:"de-nebere"},...X.nebere.map(K=>Re("li",{text:K})))),I.texty.siroke?R("Širší pásmo odhadu",Re("p",{text:"Pásmo 10–90"+Et+"%: "+I.texty.siroke+Et+"aut za pracovní den. Užší pásmo 25–75"+Et+"% je u čísla nahoře."})):null,R("Kolik je tu lamp",Re("p",{text:X.pasport})),X.plan?R("Odkud je plán města",Re("p",{text:X.plan})):null)}function Me(){if(!P||P.dalnice||!O.ryska)return;let X=n.cas,R=(X%24+24)%24,K=Math.floor(R);if(O.ryska.style.transform="translateX("+((X-12)/24*100).toFixed(3)+"%)",O.rozpis.style.setProperty("--t",((X-12)/24).toFixed(4)),C&&C.W){let Ve=R/24*C.W,Fe=C.Y(Je(M.hod,R-.5<0?R-.5+24:R-.5));C.ted.style.transform="translateX("+Ve.toFixed(1)+"px)",C.bod.style.transform="translate("+Ve.toFixed(1)+"px,"+Fe.toFixed(1)+"px)"}let re=t.pravidlo.sviti(R),Z=Math.round(X*4);Z!==G&&(G=Z,O.rozpis.setAttribute("aria-valuenow",Z/4),O.rozpis.setAttribute("aria-valuetext",zt(Z/4)+(re?", plán města "+qt(b.plan[K])+", podle provozu "+qt(b.provoz[K]):", lampy nesvítí")));let ye=re?"h"+K:"q"+Z;if(ye===ue)return;ue=ye;let be=t.proc(I,X,n.den,sn(n));O.procNadpis.textContent=re?"Proč teď "+qt(be.vykon):"Proč teď nesvítí",O.procNadpisTisk.textContent=re?"Výkon "+si(K)+": "+qt(be.vykon):"Výkon "+si(R)+": lampy nesvítí",O.procText.textContent=be.text,O.procKapacita.textContent=be.kapacita||"";let de=si(re?K:R),Ie=de.charAt(0).toUpperCase()+de.slice(1);if(re){let Ve=b.hod[K],Fe=O.pasmo,lt=(I.odhad?"asi"+Et+Ut(Ve):Ke(Math.round(Ve)))+Et+"aut za hodinu"+(I.texty.smer?" "+I.texty.smer:"")+(I.odhad&&Fe?" (nejspíš "+ii(Fe.od[K],Fe.do[K])+")":""),j=Re("strong",{class:"de-vykon",text:qt(be.vykon)});O.odpoved.replaceChildren(Ie+" tudy jede "+lt+". ",Re("span",{class:"de-odpoved-lampy"},be.vykon<100?"Lampy tu můžou svítit na ":"Lampy tu mají svítit naplno, ",j,".")),O.plan.replaceChildren(Re("span",{class:"ap-cara ap-studene","aria-hidden":"true"}),"plán města: "+qt(b.plan[K])),O.plan.hidden=!1}else O.odpoved.replaceChildren(Ie+" lampy nesvítí. ",Re("span",{class:"de-odpoved-lampy",text:"Na pruzích níž vyberte hodinu v noci."})),O.plan.hidden=!0;if(C&&q===null&&(C.cteni.textContent=W(K)),O.prepnuti){let Ve=j=>((j-12)%24+24)%24,Fe=Ve(R),lt=null;re&&O.prepnuti.forEach(j=>{Ve(j.cas)<=Fe&&(lt=j)}),O.prepnuti.forEach(j=>j.li.toggleAttribute("aria-current",j===lt))}}let pe=0;async function A(){let X=location.href.split("#")[0]+is(),R=!1;try{await navigator.clipboard.writeText(X),R=!0}catch{let re=Re("textarea",{readonly:!0,"aria-hidden":"true",style:"position:fixed;opacity:0;pointer-events:none"});re.value=X,document.body.append(re),re.select();try{R=document.execCommand("copy")}catch{R=!1}re.remove()}R&&(m.querySelector("svg").outerHTML=Qi.fajfka,_.textContent="Zkopírováno",z.textContent="Odkaz zkopírován",clearTimeout(pe),pe=setTimeout(()=>{m.querySelector("svg").outerHTML=Qi.odkaz,_.textContent="Odkaz",z.textContent=""},1500))}function g(){!I||P&&P.dalnice||o.stahni(t.jmenoSouboru("csv",I),t.csvUlice(I),ls)}function L(){P=null,I=null,b=null,C=null,M=null,l.textContent="Ulice není v mapě",l.title="",l.classList.remove("de-velke"),c.textContent="",v.replaceChildren(Re("div",{class:"ap-prazdne"},Re("strong",{text:"Odkaz míří na ulici, kterou mapa nezná."}),Re("span",{text:"Najděte ji v hledání, nebo klepněte na ulici v mapě."}))),d.querySelector(".de-tisk-hlava")?.remove(),w.hidden=!0}function te(X){if(X&&D&&B){N?Me():J=!0;return}let R=t.vyber(n);if(!R){(n.ulice||n.usek>=0)&&N?(D!=="neznama"&&L(),D="neznama",B=!1):(D=null,B=!1);return}if(!N){J=!0;return}J=!1;let K=n.den==="zapas"?n.sport+"@"+n.zacatek:"",re=[n.ulice||"",n.usek,n.den,K,t.verze].join("|");if(re!==D){let Z=!D||D.split("|").slice(0,2).join("|")!==re.split("|").slice(0,2).join("|");Ue(R,B,Z),D=re,B=!0}Me()}let ve=new Set(["cas","hraje","rychlost","rezim","pohled","vrstvy","senzor"]);a((X,R)=>{if([...R].every(K=>ve.has(K))){R.has("cas")&&te(!0);return}te(!1)}),typeof IntersectionObserver<"u"&&new IntersectionObserver(X=>{N=X[X.length-1].isIntersecting,N&&J&&te(!1)}).observe(i);let fe=0;return typeof ResizeObserver<"u"&&new ResizeObserver(()=>{let X=C&&C.plocha.offsetWidth;C&&X&&X!==fe&&(fe=X,st())}).observe(i),addEventListener("beforeprint",()=>{let X=v.querySelector(".de-tisk-adresa");X&&(X.textContent=location.href.split("#")[0]+is())}),te(!1),{obnov:()=>te(!1)}}var ka={lupa:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',krizek:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',smazat:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8l8 8M16 8l-8 8"/></svg>',stahnout:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>',spendlik:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>'},Jc=[{klic:"mereno",nazev:"Měřeno",skupina:"zdroj",popis:"jen ulice, které měří městský senzor",test:i=>i.zdroj===1},{klic:"odhad",nazev:"Odhad",skupina:"zdroj",popis:"jen ulice s odhadem modelu",test:i=>i.odhad},{klic:"lisi",nazev:"Liší se od plánu",popis:"jen ulice, kde se rozpis podle provozu liší od plánu města",test:i=>i.lisiSe},{klic:"netlumi",nazev:"Netlumí se",popis:"jen ulice, které svítí celou noc naplno",test:i=>!i.tlumi},{klic:"nejiste",nazev:"Závisí na přesném čísle",popis:"jen ulice, kde rozpis závisí na přesném počtu aut a pomohlo by měření",test:i=>i.jistota==="nejisty"}],Ph={mereno:!0,lisi:!0},Xx="Kde začít: měřeno a liší se od plánu. Pilot tam, kde město už měří vlastními senzory.",Zx=[0,3,1,2],Yx=i=>i.tlumiOd===null?99:i.tlumiOd<12?i.tlumiOd+24:i.tlumiOd,za=[{klic:"jmeno",nazev:"Ulice",sirka:null,typ:"text",hodnota:i=>i.i},{klic:"druh",nazev:"Druh",sirka:78,od:900,typ:"cislo",hodnota:i=>i.druh},{klic:"aut",nazev:"Aut za den",sirka:124,c:!0,typ:"cislo",hodnota:i=>i.aut},{klic:"zdroj",nazev:"Zdroj",sirka:92,od:740,typ:"cislo",hodnota:i=>Zx[i.zdroj]},{klic:"intenzita",nazev:"Intenzita",sirka:82,od:900,typ:"cislo",hodnota:i=>i.trida},{klic:"rozpis",nazev:"Rozpis noci",sirka:144},{klic:"tlumi",nazev:"Tlumí od",sirka:98,c:!0,typ:"text",hodnota:Yx},{klic:"uspora",nazev:"Úspora za rok",sirka:164,c:!0,typ:"cislo",hodnota:i=>i.rozdil,html:'<span class="ro-h-uspora"><span>Úspora za rok</span><span class="ro-h-legenda"><span class="ap-jadro">provoz</span><span class="ap-studene">plán</span></span></span>',popis:"Úspora energie za rok proti svícení naplno: podle provozu (teple) a podle plánu města (studeně). Řadí se podle rozdílu proti plánu."}],Qc={sloupec:"uspora",smer:"desc"},qx=560,$x=64,Ih=10,Kx=Array.from({length:24},(i,e)=>(e+12)%24),Lh={pracovni:"pracovní den",vikend:"víkend a svátek",zapas:"večer zápasu"},Tt=(i,e={},...t)=>{let n=document.createElement(i);for(let[s,a]of Object.entries(e))a==null||a===!1||(s==="class"?n.className=a:s==="text"?n.textContent=a:s==="html"?n.innerHTML=a:s.startsWith("on")?n.addEventListener(s.slice(2),a):n.setAttribute(s,a===!0?"":a));return n.append(...t.filter(Boolean)),n},On=Bo;function Dh(i,e){let{model:t,stav:n,nastav:s,pri:a,akce:o}=e,r=matchMedia("(prefers-reduced-motion: reduce)"),l=new Set,c="",d={...Qc},p=null,f=0,v=!1,y=[],_=null,m=null,h="",k=[],z=new Map,w=!0,H=0,D=0,P=0,I=0,b=new WeakMap,M=Tt("h2",{class:"ap-nadpis",id:"ro-nadpis",tabindex:"-1",text:"Rozpis pro lampy"}),C=Tt("p",{class:"ap-podnadpis ro-podnadpis"}),B=Tt("button",{class:"ap-ikona ap-kulata",type:"button","aria-label":"Zavřít rozpis",title:"Zavřít (Esc)",html:ka.krizek,onclick:()=>s({pohled:"mapa"})}),N=Tt("button",{class:"ap-tlacitko ap-hlavni ap-male ro-csv",type:"button",html:ka.stahnout+"<span>Stáhnout CSV</span>",onclick:()=>o.stahni(t.jmenoSouboru("csv"),t.csv(),ls)}),J=Tt("button",{class:"ap-tlacitko ap-tiche ap-male ro-json",type:"button",text:"JSON",onclick:()=>o.stahni(t.jmenoSouboru("json"),t.json(),Au)}),ue=Tt("div",{class:"ro-akce"},J,N),G=Tt("div",{class:"ap-prepinac ap-maly ro-den",role:"group","aria-label":"Rozpis pro druh dne"},...[["pracovni","Pracovní"],["vikend","Víkend"]].map(([Q,we])=>Tt("button",{type:"button","data-den":Q,"aria-pressed":"false",text:we,onclick:()=>s({den:Q})}))),q=Tt("input",{class:"ap-pole ap-male",type:"search",placeholder:"Hledat ulici","aria-label":"Hledat ulici v rozpisu",autocomplete:"off",spellcheck:"false",enterkeyhint:"search"}),O=Tt("button",{class:"ap-ikona ap-male ro-smazat",type:"button","aria-label":"Smazat hledání",html:ka.smazat,hidden:!0,onclick:()=>{q.value="",Xe(),q.focus()}}),Ue=Tt("label",{class:"ap-hledani ro-hledani",html:ka.lupa});Ue.append(q,O);let ae=Tt("button",{class:"ap-tlacitko ap-male ap-tiche ro-pilot",type:"button","aria-pressed":"false",html:ka.spendlik+"<span>Kde začít</span>",title:Xx,"aria-description":"měřeno a liší se od plánu: pilot tam, kde město už měří vlastními senzory",onclick:le}),Ce=Jc.map(Q=>Tt("button",{class:"ap-tlacitko ap-male ap-tiche",type:"button","aria-pressed":"false","data-filtr":Q.klic,text:Q.nazev,title:Q.popis,onclick:()=>{l.has(Q.klic)?l.delete(Q.klic):l.add(Q.klic),Y()}})),Be=Tt("div",{class:"ro-filtry",role:"group","aria-label":"Filtry"},ae,Tt("span",{class:"ro-oddel","aria-hidden":"true"}),...Ce),it=Tt("div",{class:"ro-titul"},M,C),he=Tt("div",{class:"ro-nastroje"}),Ae=Tt("div",{class:"ap-panel-hlava ro-hlava"}),Ee=Tt("div",{class:"ap-panel-telo ro-telo"}),De=Tt("p",{class:"ap-popisek ro-pocet","aria-live":"polite"}),je=Tt("p",{class:"ap-popisek ro-pasport"}),Je=Tt("div",{class:"ap-panel-pata ro-pata"},De,je);i.replaceChildren(Ae,Ee,Je);let He=null,st=null,We=null,$e=null,W=null;function _t(){let Q=sn(n),we=t.verze+"|"+n.den+"|"+(Q?Q.sport+Q.zacatek:"");return we===h&&m?!1:(h=we,m=t.radkyTabulky(n.den,Q),!0)}function ie(){let Q=c?new Set(t.hledej(c,1/0).map(tt=>tt.klic)):null,we=Jc.filter(tt=>tt.skupina==="zdroj"&&l.has(tt.klic)),xe=Jc.filter(tt=>!tt.skupina&&l.has(tt.klic)),Pe=m.filter(tt=>(!Q||Q.has(tt.klic))&&(!we.length||we.some(Lt=>Lt.test(tt)))&&xe.every(Lt=>Lt.test(tt))),dt=za.find(tt=>tt.klic===d.sloupec)||za.find(tt=>tt.klic===Qc.sloupec),mt=d.smer==="asc"?1:-1;Pe=Pe.slice().sort((tt,Lt)=>(dt.hodnota(tt)-dt.hodnota(Lt))*mt||tt.i-Lt.i),k=Pe,z=new Map(Pe.map((tt,Lt)=>[tt.klic,Lt]))}let Se=(Q,we="")=>{let xe='<span class="ap-rozpis-pruh '+we+'" aria-hidden="true">';for(let Pe of Kx)xe+='<i style="--v:'+(t.pravidlo.sviti(Pe+.5)?Q[Pe]/100:0)+'"></i>';return xe+"</span>"};function ze(Q){let we="";for(let xe of y)if(xe.klic==="jmeno")we+='<td class="ro-jmeno">'+On(Q.jmeno)+"</td>";else if(xe.klic==="druh")we+="<td>"+On(Q.nazevDruhu)+"</td>";else if(xe.klic==="aut")we+='<td class="ap-c '+(Q.odhad?"ap-odhad":"ro-mereno")+'">'+On(Q.autText)+"</td>";else if(xe.klic==="zdroj")we+='<td class="ro-zdroj"><span class="ap-cara'+(Q.odhad?" ap-prerusovana":"")+'" aria-hidden="true"></span>'+On(Q.zdrojText)+"</td>";else if(xe.klic==="intenzita")we+="<td>"+On(Q.nazevIntenzity)+"</td>";else if(xe.klic==="rozpis"){let Pe=On(t.prepnutiText(Q.provoz));we+='<td class="ro-rozpis" title="'+Pe+'"><span class="ap-ctecka">'+Pe+"</span>"+Se(Q.provoz,"ro-pruh")+"</td>"}else if(xe.klic==="tlumi")we+='<td class="ap-c'+(Q.tlumi?"":" ro-netlumi")+'">'+On(Q.tlumiOdText)+"</td>";else if(xe.klic==="uspora"){let Pe=(dt,mt)=>dt.startsWith(as)?mt:"ap-tlumene";we+='<td class="ap-c ro-uspora"><span class="'+Pe(Q.energieText,"ap-jadro")+'"><span class="ap-ctecka">podle provozu </span>'+On(Q.energieText)+'</span><span class="'+Pe(Q.energiePlanText,"ap-studene")+'"><span class="ap-ctecka">, plán města </span>'+On(Q.energiePlanText)+"</span></td>"}return we}function Me(Q){return'<span class="ro-p-jmeno">'+On(Q.jmeno)+'</span><span class="ro-p-aut '+(Q.odhad?"ap-odhad":"ro-mereno")+'">'+On(Q.autText)+'</span><span class="ro-p-pod">'+(Q.tlumi?"od "+On(Q.tlumiOdText)+" · "+On(Q.energieText)+" energie":On(Q.tlumiOdText))+"</span>"+Se(Q.provoz,"ro-p-pruh")}function pe(Q,we){let xe=b.get(Q),Pe=v?"u":"t"+y.length;(!xe||xe.k!==Pe)&&(xe={k:Pe,s:v?Me(Q):ze(Q)},b.set(Q,xe));let dt=Q.klic===p?"true":"false";return v?'<li class="ro-polozka" role="option" id="ro-r-'+Q.klic+'" data-i="'+we+'" aria-selected="'+dt+'" aria-posinset="'+(we+1)+'" aria-setsize="'+k.length+'">'+xe.s+"</li>":'<tr id="ro-r-'+Q.klic+'" data-i="'+we+'" aria-rowindex="'+(we+2)+'" aria-selected="'+dt+'">'+xe.s+"</tr>"}function A(){if(Ae.replaceChildren(it,...v?[]:[ue],B,he),[Ae,Ee,Je].forEach(Q=>Q.classList.toggle("ro-uzky",v)),q.classList.toggle("ap-male",!v),G.classList.toggle("ap-maly",!v),N.classList.toggle("ap-male",!v),v?((c||q.value)&&(q.value="",c=""),he.replaceChildren(Tt("div",{class:"ro-radek-den"},G,ue),Be)):he.replaceChildren(Ue,G,Be),J.hidden=v,ue.classList.toggle("ro-akce-uzke",v),$e=Tt("div",{class:"ap-prazdne ro-prazdne",hidden:!0}),W=f<740?Tt("p",{class:"ap-popisek ro-konec"}):null,v)He=Tt("ul",{class:"ro-seznam",role:"listbox",tabindex:"0","aria-label":"Ulice"}),st=He,We=Tt("div",{class:"ro-seznam-hlava","aria-hidden":"true"},Tt("span",{text:"Ulice"}),Tt("span",{text:"Aut za den"})),Ee.replaceChildren(We,He,$e,W);else{y=za.filter(xe=>!xe.od||f>=xe.od),y.some(xe=>xe.klic===d.sloupec)||(d={...Qc});let Q=Tt("colgroup",{},...y.map(xe=>Tt("col",{class:"ro-s-"+xe.klic,style:xe.sirka?"width:"+(xe.klic==="rozpis"&&f<740?120:xe.sirka)+"px":null}))),we=Tt("tr",{},...y.map(xe=>{let Pe=Tt("th",{scope:"col",class:xe.c?"ap-c":null,"data-sloupec":xe.klic});return xe.typ?Pe.append(Tt("button",{type:"button",text:xe.html?null:xe.nazev,html:xe.html||null,"aria-label":xe.html?xe.nazev:null,title:xe.popis||null,"aria-description":xe.popis||null,onclick:()=>Ne(xe.klic)})):Pe.textContent=xe.nazev,Pe}));We=Tt("thead",{},we),st=Tt("tbody"),He=Tt("table",{class:"ap-tabulka ro-tabulka",role:"grid",tabindex:"0","aria-label":"Rozpis pro lampy po ulicích","aria-readonly":"true"},Q,We,st),Ee.replaceChildren(He,$e,W||"")}He.addEventListener("click",lt),He.addEventListener("keydown",j),He.addEventListener("focus",()=>{!p&&k.length&&He.matches(":focus-visible")&&(p=k[Math.min(k.length-1,ve())].klic,be())}),H=D=0}let g=()=>v?$x:parseFloat(getComputedStyle(He).getPropertyValue("--ap-radek-vyska"))||36,L=null;function te(){let Q=Ee.getBoundingClientRect(),we=Ee.clientHeight?Q.height/Ee.clientHeight:1,xe=g(),Pe=st.querySelector("[data-i]"),dt=Pe?Pe.getBoundingClientRect().height/we:xe,mt=Ee.scrollTop+(st.getBoundingClientRect().top-Q.top)/we;return L={css:xe,radek:dt||xe,zacatek:mt,hlavicka:v?0:We.getBoundingClientRect().height/we,okno:Ee.clientHeight},L}function ve(){let Q=L||te();return Math.max(0,Math.floor((Ee.scrollTop+Q.hlavicka-Q.zacatek)/Q.radek))}function fe(Q){let we=L||te(),xe=k.length,Pe=Math.min(Math.max(0,xe-1),ve()),dt=Math.ceil(we.okno/we.radek)+1,mt=Math.max(0,Pe-Ih),tt=Math.min(xe,Pe+dt+Ih),Lt=Pe-H>=3||H===0,Jt=D-(Pe+dt)>=3||D===xe;if(!Q&&xe&&Pe>=H&&Pe+dt<=D&&Lt&&Jt)return;H=mt,D=tt;let yt="";for(let ot=mt;ot<tt;ot++)yt+=pe(k[ot],ot);let Ot=mt*we.css,tn=(xe-tt)*we.css;if(v)st.innerHTML='<li class="ro-mezera" aria-hidden="true" style="height:'+Ot+'px"></li>'+yt+'<li class="ro-mezera" aria-hidden="true" style="height:'+tn+'px"></li>';else{let ot=y.length;st.innerHTML='<tr class="ro-mezera" aria-hidden="true"><td colspan="'+ot+'" style="height:'+Ot+'px"></td></tr>'+yt+'<tr class="ro-mezera" aria-hidden="true"><td colspan="'+ot+'" style="height:'+tn+'px"></td></tr>'}v||He.setAttribute("aria-rowcount",xe+1),de()}function X(){r.matches||!st.animate||st.animate([{opacity:.25},{opacity:1}],{duration:180,easing:"ease-out"})}function R(){let Q=k.length,we=Lh[n.den]||Lh.pracovni,xe=n.den==="zapas"?t.zapasInfo(n.sport,n.zacatek):null;C.textContent=t.pocty.texty.ulic+" · "+(xe?we+", "+xe.misto+" "+xe.oknoText:we),De.textContent="zobrazeno "+Ke(Q)+" z "+Ke(t.pocty.ulic)+" ulic",je.textContent=t.texty.pasport,je.hidden=!!W,W&&(W.textContent=t.texty.pasport,W.hidden=!Q),G.querySelectorAll("button").forEach(Pe=>Pe.setAttribute("aria-pressed",String(Pe.dataset.den===n.den))),Ce.forEach(Pe=>Pe.setAttribute("aria-pressed",String(l.has(Pe.dataset.filtr)))),ae.setAttribute("aria-pressed",String(K())),O.hidden=!q.value,N.title="Rozpis všech ulic, pracovní den i víkend ("+t.jmenoSouboru("csv")+")",J.title="Totéž jako JSON ("+t.jmenoSouboru("json")+")",!v&&We&&We.querySelectorAll("th[data-sloupec]").forEach(Pe=>{let dt=za.find(mt=>mt.klic===Pe.dataset.sloupec);dt.typ&&Pe.setAttribute("aria-sort",dt.klic===d.sloupec?d.smer==="asc"?"ascending":"descending":"none")}),$e.hidden=Q>0,Q||$e.replaceChildren(Tt("span",{html:ka.lupa}).firstChild,Tt("strong",{text:"Žádná ulice neodpovídá filtrům"}),Tt("span",{text:c?"Hledáno „"+q.value.trim()+"“"+(l.size?" s filtry":""):"Zkuste méně filtrů"}),Tt("button",{class:"ap-tlacitko",type:"button",text:"Zrušit filtry",onclick:_e})),He.hidden=!Q&&v,We.hidden=!Q&&v}let K=()=>l.size===2&&Object.keys(Ph).every(Q=>l.has(Q));function re(){return n.pohled==="rozpis"&&i.isConnected&&!i.hidden&&i.getClientRects().length>0}function Z({prolnout:Q=!1,ukazVyber:we=!1}={}){if(!re()){w=!0;return}let xe=i.offsetWidth,Pe=xe>0&&xe<qx,dt=Pe?0:za.filter(Lt=>!Lt.od||xe>=Lt.od).length+(xe<740?"m":""),mt=!He||Pe!==v||!Pe&&dt!==_;f=xe,v=Pe,mt&&(_=dt,A());let tt=_t();ie(),(!p||!z.has(p))&&(p=ye()),R(),L=null,fe(!0),L=null,te(),fe(!0),(tt||Q)&&!mt&&X(),(we||mt)&&Ie("stred"),w=!1}function ye(){let Q=t.vyber(n);return Q&&Q.celaUlice?Q.celaUlice.klic:null}function be(){st.querySelectorAll('[aria-selected="true"]').forEach(we=>we.setAttribute("aria-selected","false"));let Q=p?document.getElementById("ro-r-"+p):null;Q&&st.contains(Q)&&Q.setAttribute("aria-selected","true"),de()}function de(){let Q=p?document.getElementById("ro-r-"+p):null;Q&&st.contains(Q)?He.setAttribute("aria-activedescendant",Q.id):He.removeAttribute("aria-activedescendant")}function Ie(Q){let we=p?z.get(p):void 0;if(we===void 0)return;let xe=te(),Pe=xe.zacatek+we*xe.radek,dt=Ee.scrollTop+xe.hlavicka,mt=Ee.scrollTop+xe.okno,tt=Ee.scrollTop;if(Q==="stred")tt=Pe-xe.hlavicka-(xe.okno-xe.hlavicka-xe.radek)/2;else if(Pe<dt)tt=Pe-xe.hlavicka;else if(Pe+xe.radek>mt)tt=Pe+xe.radek-xe.okno;else return;Ee.scrollTop=Math.max(0,tt),fe(!0)}function Ve(Q){if(!k.length)return;let we=p&&z.has(p)?z.get(p):ve()-(Q>0?1:0);p=k[Math.max(0,Math.min(k.length-1,we+Q))].klic,Ie(),be()}function Fe(Q){Q&&(p=Q,be(),s({ulice:Q,usek:-1}))}function lt(Q){let we=Q.target.closest("[data-i]");if(!we||!st.contains(we))return;let xe=k[+we.dataset.i];xe&&Fe(xe.klic)}function j(Q){if(Q.altKey||Q.ctrlKey||Q.metaKey)return;let we=Math.max(1,Math.floor((L&&L.okno||400)/(L&&L.radek||36))-2),xe={ArrowDown:1,ArrowUp:-1,PageDown:we,PageUp:-we,Home:-1e6,End:1e6}[Q.key];xe?(Q.preventDefault(),Ve(xe)):Q.key==="Enter"&&p&&z.has(p)&&(Q.preventDefault(),Fe(p))}function Ne(Q){let we=za.find(xe=>xe.klic===Q);d.sloupec===Q?d={sloupec:Q,smer:d.smer==="asc"?"desc":"asc"}:d={sloupec:Q,smer:we.typ==="cislo"?"desc":"asc"},Ee.scrollTop=0,Z({prolnout:!0})}function Y(){Ee.scrollTop=0,Z({prolnout:!0})}function le(){K()?l.clear():(l.clear(),Object.keys(Ph).forEach(Q=>l.add(Q))),Y()}function _e(){l.clear(),q.value="",c="",Y(),(v?He:q).focus({preventScroll:!0})}let me=0;function Xe(){clearTimeout(me),me=setTimeout(()=>{q.value.trim()!==c?(c=q.value.trim(),Y()):R()},60),O.hidden=!q.value}q.addEventListener("input",Xe),q.addEventListener("keydown",Q=>{Q.key==="Escape"&&q.value?(Q.preventDefault(),q.value="",Xe()):Q.key==="ArrowDown"&&k.length?(Q.preventDefault(),p=k[0].klic,He.focus({preventScroll:!0}),Ee.scrollTop=0,fe(!0),be()):Q.key==="Enter"&&k.length&&(Q.preventDefault(),clearTimeout(me),c=q.value.trim(),Z(),k.length&&Fe(k[0].klic))}),Ee.addEventListener("scroll",()=>{I=Ee.scrollTop,!(P||w)&&(P=requestAnimationFrame(()=>{P=0,!w&&re()&&fe(!1)}))},{passive:!0}),a((Q,we)=>{if(we.has("pohled")){Q.pohled==="rozpis"&&(p=ye()||p,Z({ukazVyber:!0}));return}if(Q.pohled!=="rozpis"){["den","sport","zacatek","kapacita","rezerva","norma"].some(xe=>we.has(xe))&&(w=!0);return}(we.has("den")||we.has("kapacita")||we.has("rezerva")||we.has("norma")||Q.den==="zapas"&&(we.has("sport")||we.has("zacatek")))&&Z(),(we.has("ulice")||we.has("usek"))&&(p=ye(),!w&&re()&&He&&(be(),Ie()))});let nt=-1;new ResizeObserver(()=>{let Q=i.offsetWidth;if(Q===nt){L=null;return}let we=nt===0;if(nt=Q,!Q||!re())return;let xe=I;Z({ukazVyber:w&&!we}),we&&(Ee.scrollTop=xe,fe(!0))}).observe(i),p=ye(),Z({ukazVyber:!0})}var eu={krizek:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',stahnout:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>',spendlik:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>'},Uh=6,Fh=3,Jx=60,Qx=i=>Math.max(.12,Math.min(1,(Math.log10(Math.max(100,i))-2)/(Math.log10(18e3)-2))),mo=()=>typeof matchMedia<"u"&&matchMedia("(prefers-reduced-motion: reduce)").matches,Rn=Et,tu=i=>i.replace(/(^|[\s(])([aiouvkszAIOUVKSZ]) /g,"$1$2"+Rn);function Ze(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.textContent=t),n}function Ca(i,e,t){let n=Ze("button",i);return n.type="button",t&&(n.innerHTML=t),e&&n.append(e),n}function tr(i,e){let t=Ze("section","ap-sekce");t.setAttribute("aria-labelledby",i);let n=Ze("h3","ap-sekce-nadpis",e);return n.id=i,t.appendChild(n),t}function Nh(i){let e=document.createDocumentFragment(),t=String(i).split(", ");return t.forEach((n,s)=>{e.append(Ze("span","ap-bez-zalomeni mo-kus",n+(s<t.length-1?",":""))),s<t.length-1&&e.append(" ")}),e}function Oh(){let i=Ze("i","ap-cara ap-prerusovana mo-znak-odhad");return i.setAttribute("aria-hidden","true"),i}function Bh(i){!mo()&&i.animate&&i.animate([{opacity:0},{opacity:1}],{duration:150,easing:"ease"})}var Vh=(i,e)=>typeof requestIdleCallback=="function"?requestIdleCallback(i,{timeout:e}):setTimeout(i,Math.min(e,900));function Hh(i,e){let{model:t,stav:n,nastav:s,pri:a,akce:o}=e,r=Ze("header","ap-panel-hlava"),l=Ze("h2","ap-nadpis","Model provozu");l.id="mo-nadpis",l.tabIndex=-1;let c=Ca("ap-ikona ap-kulata","",eu.krizek);c.setAttribute("aria-label","Zavřít pohled Model"),c.addEventListener("click",()=>s({pohled:"mapa"})),r.append(l,c);let d=Ze("div","ap-panel-telo mo-telo");i.replaceChildren(r,d),d.addEventListener("scroll",()=>{let ie=d.scrollTop>2;r.classList.contains("mo-pod-hlavou")!==ie&&r.classList.toggle("mo-pod-hlavou",ie)},{passive:!0});let p=!1,f=-1,v,y,_,m=[],h,k=0,z=-1,w,H,D,P=!1,I,b,M=[],C=!1;function B(ie){return ie.nazev+". "+ie.text.zmereno+Rn+"aut za den. "+(ie.veta?ie.veta:"Odhad naslepo asi "+Ut(ie.odhad)+Rn+"aut za den. "+(ie.trefa?"Model zařadil správně.":"Model se spletl."))}function N(){_=t.naslepo();let ie=tr("mo-naslepo-nadpis","Zkouška naslepo");ie.classList.add("mo-naslepo");let Se=Ze("div","mo-vysledek"),ze=Ze("p","ap-cislo mo-skore");ze.append(Ze("span","ap-jadro",Ke(_.tref)),Ze("span","mo-z",Rn+"z"+Rn+Ke(_.celkem)));let Me=Ze("p","mo-vysledek-veta");Me.append(Ze("strong","","ulic zařadil model správně jako rušnou, nebo klidnou")," (od"+Rn+Ke(_.hranice)+Rn+"aut za den), aniž místo nebo cokoli do 300"+Rn+"m kolem předtím viděl."),Se.append(ze,Me),h=Ze("div","mo-svetla"),h.setAttribute("role","listbox"),h.tabIndex=0,h.setAttribute("aria-label","Zkouška naslepo: "+Ke(_.celkem)+" měřených míst od nejrušnějšího. Šipkami vyberte místo, Enter ho ukáže na mapě."),m=_.mista.map((g,L)=>{let te=Ze("div","mo-svetlo");return te.id="mo-svetlo-"+L,te.dataset.i=L,te.setAttribute("role","option"),te.setAttribute("aria-selected","false"),te.setAttribute("aria-label",B(g)),te.style.setProperty("--v",Qx(g.zmereno).toFixed(3)),te.style.setProperty("--i",L),g.trefa&&(te.dataset.trefa=""),te}),h.append(...m);let pe=Ze("div","mo-legenda"),A=Ze("p","mo-legenda-radek");return A.append(Ze("i","mo-znacka"),"model zařadil správně",Ze("i","mo-znacka mo-netrefa"),"spletl se"),pe.append(A,Ze("p","ap-popisek","Každé světlo je jedno měřené místo, od nejrušnějšího; větší světlo, víc aut. Vyberte kterékoli.")),ie.append(Se,ae(),h,pe),it(),Ce(),ie}let J,ue,G,q,O,Ue;function ae(){let ie=Ze("div","mo-cteni");_.mista.some(ve=>ve.veta)&&ie.classList.add("mo-s-vetou");let Se=Ze("div","mo-cteni-hlava"),ze=Ze("p","mo-cteni-nazev");J=Ze("strong"),ue=Ze("span","mo-cteni-verdikt"),ze.append(J,ue),G=Ca("ap-tlacitko mo-na-mape","Na mapě",eu.spendlik),G.addEventListener("click",()=>Be(k)),Se.append(ze,G);let Me=(ve,fe,X)=>{let R=Ze("div","mo-udaj"),K=Ze("p","ap-cislo ap-maly "+ve),re=Ze("p","ap-popisek");return re.append(Ze("i",fe),X),R.append(K,re),[R,K]},[pe,A]=Me("mo-zmereno","ap-cara","změřeno, aut za den"),[g,L]=Me("ap-odhad","ap-cara ap-prerusovana","odhad naslepo");q=A,O=L;let te=Ze("div","mo-cteni-cisla");return te.append(pe,g),Ue=Ze("p","mo-cteni-veta"),ie.append(Se,te,Ue),ie}function Ce(){let ie=z>=0?z:k;m.forEach((Me,pe)=>{let A=pe===ie,g=pe===k?"true":"false";Me.classList.contains("je-aktivni")!==A&&Me.classList.toggle("je-aktivni",A),Me.getAttribute("aria-selected")!==g&&Me.setAttribute("aria-selected",g)}),h.setAttribute("aria-activedescendant",m[k].id);let Se=_.mista[ie];J.textContent=Se.nazev,ue.textContent=Se.trefa?"model zařadil správně":"model se spletl",ue.classList.toggle("mo-trefa",!!Se.trefa),q.textContent=Ut(Se.zmereno),O.textContent="asi"+Rn+Ut(Se.odhad),Ue.textContent=Se.veta||"";let ze=ie===k||document.activeElement===G;G.classList.toggle("je-skryte",!ze),G.setAttribute("aria-label","Ukázat "+_.mista[k].nazev+" na mapě")}function Be(ie){let Se=_.mista[ie];if(Se.usek>=0){n.ulice===null&&n.usek===Se.usek?o.prelet({x:Se.x,y:Se.y}):s({ulice:null,usek:Se.usek,senzor:null});return}s({ulice:null,usek:-1,senzor:null}),Se.x!==null&&Se.y!==null&&o.prelet({x:Se.x,y:Se.y})}function it(){let ie=pe=>{let A=document.elementFromPoint(pe.clientX,pe.clientY),g=A&&A.closest?A.closest(".mo-svetlo"):null;return g&&h.contains(g)?+g.dataset.i:-1},Se=pe=>{pe>=0&&pe!==k&&(k=pe,Ce())},ze="",Me=null;h.addEventListener("pointerdown",pe=>{ze=pe.pointerType||"",ze!=="mouse"&&(Me={id:pe.pointerId,x:pe.clientX,y:pe.clientY,tah:!1,posun:!1})}),h.addEventListener("pointermove",pe=>{if(pe.pointerType==="mouse"){let L=ie(pe);L!==z&&(z=L,Ce());return}if(!Me||Me.id!==pe.pointerId)return;let A=Math.abs(pe.clientX-Me.x),g=Math.abs(pe.clientY-Me.y);!Me.tah&&A>10&&A>g&&(Me.tah=!0),Me.tah?Se(ie(pe)):A+g>10&&(Me.posun=!0)}),h.addEventListener("pointerup",pe=>{if(!Me||Me.id!==pe.pointerId)return;let A=Me;Me=null,!A.tah&&!A.posun&&Se(ie(pe))}),h.addEventListener("pointercancel",()=>{Me=null,ze=""}),h.addEventListener("pointerleave",pe=>{pe.pointerType==="mouse"&&z>=0&&(z=-1,Ce())}),h.addEventListener("click",pe=>{let A=ze!==""&&ze!=="mouse";if(ze="",A)return;let g=pe.target&&pe.target.closest?pe.target.closest(".mo-svetlo"):null;if(!g||!h.contains(g))return;let L=+g.dataset.i;k=L,Ce(),Be(L)}),h.addEventListener("keydown",pe=>{let A=m.length,g=Math.max(1,parseInt(getComputedStyle(h).getPropertyValue("--sloupcu"),10)||14),L=k;if(pe.key==="Enter"||pe.key===" "){pe.preventDefault(),pe.stopPropagation(),Be(k);return}if(pe.key==="ArrowRight")L=Math.min(A-1,L+1);else if(pe.key==="ArrowLeft")L=Math.max(0,L-1);else if(pe.key==="ArrowDown")L+g<A&&(L+=g);else if(pe.key==="ArrowUp")L-g>=0&&(L-=g);else if(pe.key==="Home")L=0;else if(pe.key==="End")L=A-1;else return;pe.preventDefault(),pe.stopPropagation(),z=-1,k=L,Ce()}),G.addEventListener("blur",()=>{z>=0&&z!==k&&Ce()})}function he(){let ie=t.pocty.planovanych,Se=tr("mo-predpoved-nadpis","Zveřejněná předpověď"),ze=Ze("div","mo-predpoved-hlava");ze.append(Ze("span","ap-cislo ap-stredni",Ke(ie)),Ze("span","ap-popisek","míst, kde město senzor teprve plánuje"));let Me=Ze("p","mo-veta",tu("Pro každé jsme předem zveřejnili odhad s pásmem. Až tu senzor začne měřit, porovnejte."));b=Ze("ul","ap-skupina mo-seznam mo-priklady"),b.setAttribute("aria-label","Příklady předpovědi a vrstva na mapě"),M=Array.from({length:Fh},()=>{let te=Ze("li","mo-kostra-radek");te.setAttribute("aria-hidden","true");let ve=Ze("div","mo-radek mo-dal"),fe=Ze("span","mo-radek-pod mo-pred");fe.append(Ze("span","mo-kus",Rn)," ",Ze("span","mo-kus",Rn));let X=Ze("span","mo-radek-jmeno");return X.append(Ze("i","ap-kostra mo-kostra"),Rn),fe.firstChild.prepend(Ze("i","ap-kostra mo-kostra mo-kostra-kus")),fe.lastChild.prepend(Ze("i","ap-kostra mo-kostra mo-kostra-kus mo-kostra-dlouha")),ve.append(X,fe),te.appendChild(ve),te});let pe=Ze("li","mo-vrstva-radek"),A=Ze("label","ap-zaskrtni mo-vrstva");I=Ze("input","ap-spinac"),I.type="checkbox",I.setAttribute("role","switch"),I.checked=!!n.vrstvy.planovane,I.addEventListener("change",()=>s({vrstvy:{planovane:I.checked}})),A.append(Ze("span","","Plánované senzory na mapě"),I),pe.appendChild(A),b.append(...M,pe);let g=Ze("div","mo-predpoved-akce"),L=Ca("ap-tlacitko ap-hlavni","Stáhnout všech "+Ke(ie)+" (CSV)",eu.stahnout);return L.addEventListener("click",()=>o.stahni(t.jmenoSouboru("planovane"),t.csvPlanovane(),ls)),g.appendChild(L),Se.append(ze,Me,b,g),Se}function Ae(){if(!M.length)return;if(n.pohled!=="model"){C=!0;return}C=!1;let ie=t.planovane().slice(0,Fh).map(Se=>{let ze=Ze("li"),Me=Ca("mo-radek mo-dal",""),pe=Ze("span","mo-radek-pod mo-pred");return pe.append(Nh(Se.text)),pe.firstChild&&pe.firstChild.prepend(Oh()),Me.append(Ze("span","mo-radek-jmeno",Se.nazev),pe),Me.setAttribute("aria-label",Se.nazev+": "+Se.text+". Ukázat na mapě."),Me.addEventListener("click",()=>{let A="p"+Se.i;n.senzor===A&&n.vrstvy.planovane?o.prelet({x:Se.x,y:Se.y}):s({vrstvy:{planovane:!0},senzor:A})}),ze.appendChild(Me),ze});M.forEach((Se,ze)=>{ie[ze]?(Se.replaceWith(ie[ze]),Bh(ie[ze])):Se.remove()}),M=[]}function Ee(){let ie=t.pocty,Se=tr("mo-kroky-nadpis","Jak model odhaduje provoz"),ze=Ze("ol","mo-kroky");return[[Ke(ie.useku),"úseků ulic v mapě","Z mapy víme, kam vede a co je kolem; kde to mapa uvádí, i kolik má pruhů."],[Ke(ie.senzoru),"měřených míst","Na nich se model naučil, kolik aut kde jezdí."],[Ke(ie.ulic),"ulic s rozpisem",["Auta za den →","po hodinách →","rozpis pro lampy."].map(Me=>Me.replaceAll(" ",Rn)).join(" ")]].forEach(([Me,pe,A])=>{let g=Ze("li","mo-krok"),L=Ze("div","mo-krok-cislo");L.append(Ze("span","ap-cislo ap-stredni",Me),Ze("span","ap-popisek",pe)),g.append(L,Ze("p","mo-krok-veta",tu(A))),ze.appendChild(g)}),Se.appendChild(ze),Se}function De(){let ie=tr("mo-presnost-nadpis","Jak přesné to je"),Se=Ze("table","ap-tabulka mo-tabulka");Se.setAttribute("aria-labelledby","mo-presnost-nadpis");let ze=Ze("thead"),Me=Ze("tr"),pe=Ze("th","","Kde"),A=Ze("th","ap-c","Typická chyba");pe.scope="col",A.scope="col",Me.append(pe,A),ze.appendChild(Me);let g=Ze("tbody");return t.presnost().forEach(L=>{let te=Ze("tr"),ve=Ze("td"),fe=Ze("td","ap-c",L.chyba),X=/^se senzorem/.test(L.kde),R=Ze("span","mo-kde");R.append(Ze("i",X?"ap-cara":"ap-cara ap-prerusovana"),Ze("span","",L.kde)),ve.appendChild(R),L.pozn&&ve.appendChild(Ze("span","mo-pozn",L.pozn)),te.append(ve,fe),g.appendChild(te)}),Se.append(ze,g),ie.appendChild(Se),ie}function je(){let ie=tr("mo-pomuze-nadpis","Kde by senzor nejvíc pomohl");return w=ie,ie.appendChild(Ze("p","mo-veta","Ulice, kde rozpis závisí na přesném čísle, od nejdelší")),H=Ze("ul","ap-skupina mo-seznam"),H.setAttribute("aria-labelledby","mo-pomuze-nadpis"),D=Ca("ap-tlacitko mo-rozbalit",""),D.addEventListener("click",()=>{P=!P,He(!1),P||(w.scrollIntoView({block:"start"}),D.focus({preventScroll:!0}))}),ie.append(H,D),ie}function Je(ie){let Se=ie.planovany,ze=ln(Se.nazev);return Se.vzdalenost<=Jx&&ie.ulice.klice.some(pe=>pe.length>=3&&ze.includes(pe))?"město tu senzor už plánuje":"město plánuje senzor "+Se.nazev+", "+ai(Se.vzdalenost)+" odsud"}function He(ie){let Se=t.kdePomuzeSenzor(),ze=P?Se:Se.slice(0,Uh);H.replaceChildren(...ze.map(Me=>{let pe=Ze("li"),A=Ca("mo-radek mo-dal","");A.dataset.klic=Me.ulice.klic;let g=Ze("span","mo-radek-jmeno",Me.ulice.jmeno),L=Ze("span","mo-radek-hodnota",Me.delkaText),te=Ze("span","mo-radek-pod"),ve=Ze("span");return ve.append(Nh(Me.ulice.texty.aut+Rn+"aut za den")),Me.ulice.odhad&&ve.firstChild&&ve.firstChild.prepend(Oh()),te.append(ve),Me.planovany&&te.append(Ze("span","mo-oddel"," · "),Ze("span","mo-radek-plan",Je(Me))),A.append(g,L,te),A.addEventListener("click",()=>s({ulice:Me.ulice.klic,usek:-1})),pe.appendChild(A),pe})),Se.length||H.replaceChildren(Ze("li","mo-prazdno","S tímhle pravidlem nezávisí rozpis nikde na přesném čísle")),D.hidden=Se.length<=Uh,D.textContent=P?"Ukázat méně":"Ukázat všech "+Ke(Se.length),D.setAttribute("aria-expanded",P?"true":"false"),st(),ie&&Bh(H)}function st(){if(!H)return;let ie=t.vyber(n),Se=ie&&ie.celaUlice?ie.celaUlice.klic:null;H.querySelectorAll(".mo-radek").forEach(ze=>{Se&&ze.dataset.klic===Se?ze.setAttribute("aria-current","true"):ze.removeAttribute("aria-current")})}function We(ie,Se){let ze=Ze("details","ap-rozklik");return ze.appendChild(Ze("summary","",ie)),Se.forEach(Me=>ze.appendChild(Ze("p","",tu(Me)))),ze}function $e(){let ie=Ze("section","ap-sekce mo-meze");return ie.setAttribute("aria-label","Podrobnosti o modelu"),ie.append(We("Co model neumí a kde se plete",["Na malých ulicích se plete o desítky procent. Proto tam nerozhoduje číslo, ale zařazení: ulice, která má i ve špičce nízkou intenzitu, se netlumí vůbec.","Největší silnice model podhodnocuje, tam bereme sčítání ŘSD."]),We("Jak model počítá",["Průměr pěti různých modelů (lasso, Huberova regrese, náhodný les, extra trees, gradient boosting), asi 50 vstupů. Neuronová síť to není, na "+Ke(t.pocty.senzoru)+" měřených míst by se přeučila.","Zkouška: vynecháme místo a všechno do 300"+Rn+"m a necháme ho odhadnout."]),We("Z čeho model vychází",["Senzorická síť města, detektory u semaforů, celostátní sčítání ŘSD 2025, OpenStreetMap (síť, budovy, obchody, parkoviště, MHD), mikrozóny (obyvatelé), kalendář akcí a počasí, data mobilního operátora o dojížďce (licencovaná, v aplikaci nejsou, jen výsledek)."])),ie}function W(){let ie=Ze("p","mo-uvod","Kde senzor je, měříme; kde není, dopočítá to model");d.replaceChildren(ie,N(),he(),Ee(),De(),je(),$e()),p=!0,mo()||(h.classList.add("mo-nabeh"),setTimeout(()=>h.classList.remove("mo-nabeh"),800)),setTimeout(()=>Vh(Ae,1500),mo()?0:900)}function _t(){if(n.pohled!=="model")return;if(p?C&&(C=!1,setTimeout(()=>Vh(Ae,1500),mo()?0:400)):W(),t.verze!==f){let Se=f<0;f=t.verze,He(!Se)}let ie=n.ulice+"|"+n.usek;ie!==v&&(v=ie,st()),n.vrstvy.planovane!==y&&(y=n.vrstvy.planovane,I.checked=!!y)}a((ie,Se)=>{Se.size===1&&(Se.has("cas")||Se.has("hraje"))||_t()}),_t()}var xi=Et,Rt={nadpis:"Celé město",uvod:"Kde v"+xi+"noci opadne provoz, dovolují data ubrat dřív; na klidných ulicích se nic nemění",zKm:"ulic s"+xi+"rozpisem",netlumi:"netlumí se nikdy: i"+xi+"ve špičce nízká intenzita",tlumi:"podle provozu se aspoň hodinu ubírá",lisi:"rozpis se liší od plánu města",tlumiLisi:"podle provozu se aspoň hodinu ubírá a"+xi+"rozpis se liší od plánu města",intenzita:"intenzita ve špičce",odhadKm:i=>"Na "+i+" ulic je počet aut odhad modelu, ne měření; rozpad podle zdroje je níž",noc:"Noc ve městě",dny:{pracovni:"pracovní den",vikend:"víkend",zapas:"večer zápasu"},nocZaver:"Letošní provoz dovoluje ubrat dřív než plán města",osa:i=>"Průměrný výkon lamp na "+i+" ulic, váženo délkou ulic. Pod ním provoz ve městě po hodinách.",graf:"průměrný výkon lamp po hodinách, vážený délkou ulic. Posunem měníte čas.",nesviti:"lampy nesvítí",auta:"provoz",planOdkud:"Odkud je plán města",energie:"Energie na ulicích, kde se tlumí",rozsah:(i,e)=>i+" z"+xi+e+" ulic · proti svícení naplno",zaRok:"za rok",noci:{pracovni:"jedna noc, pracovní den",vikend:"jedna noc, víkend",zapas:"jedna noc, večer zápasu"},penize:"Úspora v korunách",olomouc:"Olomouc v číslech",silnice:"Silnice v mapě",kmSRozpisem:"s"+xi+"rozpisem",odkud:"Odkud jsou čísla o provozu"},vo="plán města",go="podle provozu",Gh="plán",jh="provoz",Wh="–",e_=[{i:1,jas:1},{i:3,jas:.72},{i:2,jas:.48,odhad:!0},{i:0,jas:.34,odhad:!0}],t_="http://www.w3.org/2000/svg",n_=["svitidel","rozvadecu","hodin"];function nn(i,e){let t=document.createElementNS(t_,i);for(let[n,s]of Object.entries(e||{}))t.setAttribute(n,s);return t}function i_(i){let e=document.createDocumentFragment(),t=/\d[\d ,]*\d|\d/.exec(i);return t?(e.append(i.slice(0,t.index),F("strong",{text:t[0]}),i.slice(t.index+t[0].length)),e):(e.append(i),e)}function Xh(i,e,t){let n=e.lastIndexOf(xi),s=(n<0?"":e.slice(n+1))+(t?" "+t:"");i.replaceChildren(n<0?e:e.slice(0,n),...s?[F("span",{class:"ap-jednotka",text:s})]:[])}var s_=i=>String(i||"").replace(/\(([^)]*)\)/,(e,t)=>{let n=t.split(/[,\s]+/).filter(Boolean);return n.every(s=>/^D\d+$/.test(s))?"("+[...new Set(n)].join(", ")+")":e}),nu=(i,e)=>[F("span",{class:"me-dlouhe",text:i}),F("span",{class:"me-kratke","aria-hidden":"true",text:e})];function Zh(i,e){let{model:t,stav:n,nastav:s,pri:a}=e,o=matchMedia("(prefers-reduced-motion: reduce)"),r=t.pravidlo.ZAPAD,l=t.pravidlo.VYCHOD+24,c=$=>t.pravidlo.sviti(fi($)),d="me"+Math.random().toString(36).slice(2,7),p=F("button",{class:"ap-ikona ap-kulata",type:"button","aria-label":"Zavřít",title:"Zavřít (Esc)",html:Gt.krizek,onclick:()=>s({pohled:"mapa"})}),f=F("div",{class:"ap-panel-hlava me-hlava"},F("h2",{class:"ap-nadpis",id:d+"-nadpis",text:Rt.nadpis}),p),v=($,Te="")=>{let Ye=F("p",{class:"ap-cislo ap-stredni "+Te}),vt=F("p",{class:"ap-popisek",text:$});return{cislo:Ye,pod:vt,obal:F("div",{class:"me-udaj"},Ye,vt)}},y=v(Rt.netlumi),_=v(Rt.tlumi,"ap-jadro"),m=v(Rt.lisi),h=F("div",{class:"me-trojice"},y.obal,_.obal,m.obal),k=[0,1,2].map($=>F("i",{class:"me-dil me-int"+$})),z=[0,1,2].map(()=>F("b",{})),w=F("p",{class:"ap-popisek me-legenda"},F("span",{text:Rt.intenzita+":"}),...[0,1,2].map($=>F("span",{},F("i",{class:"ap-cara me-int"+$,"aria-hidden":"true"}),Ei[$]+xi,z[$]))),H=F("span",{}),D=F("p",{class:"ap-popisek me-odhad-km"},F("i",{class:"ap-cara ap-prerusovana","aria-hidden":"true"}),H),P=F("h3",{class:"ap-sekce-nadpis",id:d+"-cisla"}),I=F("section",{class:"ap-sekce me-cisla","aria-labelledby":d+"-cisla"},P,h,F("div",{class:"me-pruh me-pruh-int","aria-hidden":"true"},...k),w,D),b=F("span",{class:"me-odecet-cas"}),M=F("b",{}),C=F("b",{}),B=F("span",{class:"me-odecet-hodnoty"},F("span",{},F("i",{class:"ap-cara ap-studene","aria-hidden":"true"}),...nu(vo,Gh),M),F("span",{},F("i",{class:"ap-cara ap-teple","aria-hidden":"true"}),...nu(go,jh),C)),N=F("span",{class:"me-odecet-nesviti",text:Rt.nesviti}),J=F("p",{class:"me-odecet"},b,B,N),ue=nn("svg",{class:"me-svg me-hned","aria-hidden":"true",focusable:"false"}),G=nn("defs"),q=nn("linearGradient",{id:d+"-teplo",x1:0,y1:0,x2:0,y2:1});[[0,.2],[.3,.04],[.75,0]].forEach(([$,Te])=>q.appendChild(nn("stop",{offset:$,class:"me-stop","stop-opacity":Te})));let O=nn("linearGradient",{id:d+"-auta",x1:0,y1:0,x2:0,y2:1});[[0,.22],[1,.03]].forEach(([$,Te])=>O.appendChild(nn("stop",{offset:$,class:"me-stop","stop-opacity":Te})));let Ue=nn("filter",{id:d+"-zare",filterUnits:"userSpaceOnUse"});Ue.appendChild(nn("feGaussianBlur",{stdDeviation:2.6})),G.append(q,O,Ue);let ae=nn("g",{class:"me-mrizka"}),Ce=nn("g",{class:"me-osa"}),Be=nn("path",{class:"me-auta-plocha",fill:`url(#${d}-auta)`}),it=nn("path",{class:"me-auta-cara"}),he=nn("text",{class:"me-auta-popis","text-anchor":"end"});he.textContent=Rt.auta;let Ae=nn("path",{class:"me-plocha",fill:`url(#${d}-teplo)`}),Ee=nn("path",{class:"me-rozdil"}),De=nn("path",{class:"me-cara me-plan me-zare",filter:`url(#${d}-zare)`}),je=nn("path",{class:"me-cara me-plan"}),Je=nn("path",{class:"me-cara me-provoz me-zare",filter:`url(#${d}-zare)`}),He=nn("path",{class:"me-cara me-provoz"});ue.append(G,ae,Be,it,he,Ae,Ee,De,Je,je,He,Ce);let st=F("i",{class:"me-tecka"}),We=F("div",{class:"me-ryska"},st),$e=F("i",{class:"me-tecka me-zkoum-plan"}),W=F("i",{class:"me-tecka me-zkoum-provoz"}),_t=F("div",{class:"me-zkoum"},$e,W),ie=F("div",{class:"me-graf",tabindex:"0",role:"slider","aria-label":Rt.noc+": "+Rt.graf,"aria-valuemin":15,"aria-valuemax":33,"aria-orientation":"horizontal"},ue,F("div",{class:"me-vrstva","aria-hidden":"true"},_t,We)),Se=F("p",{class:"ap-popisek me-osa-popis"}),ze=F("p",{}),Me=F("details",{class:"ap-rozklik me-plan-rozklik"},F("summary",{text:Rt.planOdkud}),ze),pe=F("table",{class:"ap-ctecka"}),A=F("h3",{class:"ap-sekce-nadpis",id:d+"-noc"}),g=F("section",{class:"ap-sekce me-noc","aria-labelledby":d+"-noc"},A,F("p",{class:"me-zaver",text:Rt.nocZaver}),J,ie,Se,Me,pe),L=F("p",{class:"me-rozsah"}),te=F("span",{class:"ap-cislo ap-stredni ap-studene"}),ve=F("span",{class:"ap-cislo ap-stredni ap-jadro"}),fe=F("span",{class:"ap-cislo ap-maly ap-studene"}),X=F("span",{class:"ap-cislo ap-maly ap-jadro"}),R=F("th",{scope:"row"}),K=F("caption",{class:"ap-ctecka"}),re=F("p",{class:"ap-popisek me-pozn"}),Z=($,Te,Ye)=>F("th",{scope:"col"},F("i",{class:"ap-cara "+Ye,"aria-hidden":"true"}),...nu($,Te)),ye=F("section",{class:"ap-sekce me-energie","aria-labelledby":d+"-energie"},F("h3",{class:"ap-sekce-nadpis",id:d+"-energie",text:Rt.energie}),L,F("table",{class:"me-tabulka"},K,F("thead",{},F("tr",{},F("td",{}),Z(vo,Gh,"ap-studene"),Z(go,jh,"ap-teple"))),F("tbody",{},F("tr",{},F("th",{scope:"row",text:Rt.zaRok}),F("td",{},te),F("td",{},ve)),F("tr",{},R,F("td",{},fe),F("td",{},X)))),re),be=F("p",{class:"ap-cislo ap-jadro me-penize-cislo"}),de=F("p",{class:"ap-popisek"}),Ie=F("section",{class:"ap-sekce me-penize","aria-labelledby":d+"-penize"},F("h3",{class:"ap-sekce-nadpis",id:d+"-penize",text:Rt.penize}),be,de),Ve=F("p",{class:"ap-cislo ap-maly me-km"}),Fe=F("p",{class:"ap-popisek me-km-popis"}),lt=F("p",{class:"ap-popisek me-pozn"}),j=F("section",{class:"ap-sekce me-silnice","aria-labelledby":d+"-silnice"},F("h3",{class:"ap-sekce-nadpis",id:d+"-silnice",text:Rt.silnice}),Ve,Fe,lt),Ne=F("div",{class:"me-pruh me-pruh-zdroje","aria-hidden":"true"}),Y=e_.map($=>{let Te=F("span",{}),Ye=F("li",{class:"ap-radek"},F("span",{},F("i",{class:"ap-cara"+($.odhad?" ap-prerusovana":""),style:"--me-jas:"+$.jas,"aria-hidden":"true"}),wi[$.i]),Te),vt=F("i",{class:"me-dil"+($.odhad?" me-odhad":""),style:"--me-jas:"+$.jas});return Ne.appendChild(vt),{...$,hodnota:Te,radek:Ye,dil:vt}}),le=F("section",{class:"ap-sekce me-odkud","aria-labelledby":d+"-odkud"},F("h3",{class:"ap-sekce-nadpis",id:d+"-odkud",text:Rt.odkud}),Ne,F("ul",{class:"me-zdroje"},...Y.map($=>$.radek))),_e=F("ul",{class:"ap-skupina me-fakty"}),me=F("p",{class:"ap-popisek me-pozn"}),Xe=F("section",{class:"ap-sekce me-olomouc"},F("details",{class:"ap-rozklik"},F("summary",{text:Rt.olomouc}),F("div",{},_e,me))),nt=F("div",{class:"ap-panel-telo me-telo"},F("div",{class:"me-obsah"},F("p",{class:"me-uvod",text:Rt.uvod}),I,g,ye,Ie,j,le,Xe));i.append(f,nt),nt.addEventListener("scroll",()=>{let $=nt.scrollTop>2;f.classList.contains("je-odrolovano")!==$&&f.classList.toggle("je-odrolovano",$)},{passive:!0});let Q=!0;function we($){Q||o.matches||!$.animate||$.animate([{opacity:.25},{opacity:1}],{duration:240,easing:"ease-out"})}function xe($,Te){$.textContent!==Te&&($.textContent=Te,we($))}let Pe=null,dt="",mt=0,tt=null,Lt=-1,Jt=null,yt={nahore:10,graf:132,mezera:16,auta:32,osa:22,vpravo:38},Ot=t.pravidlo.UROVNE,tn=Math.min(...Ot),ot=()=>yt.nahore+yt.graf+yt.mezera+yt.auta+yt.osa,Pt=$=>($-15)/18*(mt-yt.vpravo),Ht=$=>yt.nahore+(100-$)/(100-tn)*yt.graf,In=()=>yt.nahore+yt.graf+yt.mezera,Vn=()=>In()+yt.auta,Dt=$=>Math.round($*10)/10,u=([$,Te])=>Dt($)+","+Dt(Te);function x($){let Te=[];for(let Ye=Math.floor(r);Ye<l;Ye++){let vt=Ht($[Ye%24]);Te.push([Pt(Math.max(Ye,r)),vt],[Pt(Math.min(Ye+1,l)),vt])}return Te}let E=$=>"M"+$.map(u).join("L");function S($,Te){$.setAttribute("d",Te),$.style.d='path("'+Te+'")'}function T(){if(!Pe||!mt)return;ue.setAttribute("viewBox","0 0 "+mt+" "+ot()),ue.setAttribute("height",ot()),[["x",-20],["y",-20],["width",mt+40],["height",ot()+40]].forEach(([Mt,dn])=>Ue.setAttribute(Mt,dn));let $=Pe.noc;ae.replaceChildren(...Ot.flatMap(Mt=>{let dn=nn("text",{x:mt,y:Ht(Mt)+3.5,"text-anchor":"end"});return dn.textContent=qt(Mt),[nn("line",{x1:0,x2:Dt(Pt(33)),y1:Ht(Mt),y2:Ht(Mt),class:Mt===tn?"me-zaklad":""}),dn]}));let Te=mt<440?[18,21,24,27,30]:[15,18,21,24,27,30,33];Ce.replaceChildren(...Te.map(Mt=>{let dn=nn("text",{x:Dt(Pt(Mt)),y:Vn()+15,"text-anchor":Mt===15?"start":Mt===33?"end":"middle"});return dn.textContent=zt(Mt),dn}));let Ye=x($.plan),vt=x($.provoz),xt=E(Ye),kt=E(vt);S(je,xt),S(De,xt),S(He,kt),S(Je,kt),S(Ee,xt+"L"+[...vt].reverse().map(u).join("L")+"Z"),S(Ae,kt+"L"+Dt(Pt(l))+","+Dt(Ht(tn))+"L"+Dt(Pt(r))+","+Dt(Ht(tn))+"Z");let gn=[];for(let Mt=15;Mt<33;Mt++)gn.push([Mt+.5,$.provoz_aut[Mt%24]]);let Yn=Math.max(...gn.map(Mt=>Mt[1]))||1,qn=Mt=>Vn()-Mt/Yn*(yt.auta-4),$n="M0,"+Dt(qn(gn[0][1])),Qt=0,on=qn(gn[0][1]);gn.forEach(([Mt,dn])=>{let Is=Pt(Mt),Ls=qn(dn),yu=(Qt+Is)/2;$n+="C"+Dt(yu)+","+Dt(on)+" "+Dt(yu)+","+Dt(Ls)+" "+Dt(Is)+","+Dt(Ls),Qt=Is,on=Ls}),$n+="L"+Dt(Pt(33))+","+Dt(on),S(it,$n),S(Be,$n+"L"+Dt(Pt(33))+","+Vn()+"L0,"+Vn()+"Z"),he.setAttribute("x",mt),he.setAttribute("y",In()+21),[We,_t].forEach(Mt=>{Mt.style.top=yt.nahore-6+"px",Mt.style.height=Vn()-yt.nahore+6+"px"}),Lt=-1}function U(){let $=[];for(let Te=Math.floor(r);Te<l;Te++){let Ye=Te%24;$.push(F("tr",{},F("th",{scope:"row",text:zt(Math.max(Te,r))}),F("td",{text:qt(Pe.noc.plan[Ye])}),F("td",{text:qt(Pe.noc.provoz[Ye])})))}pe.replaceChildren(F("caption",{text:Rt.noc+": průměrný výkon lamp po hodinách"}),F("thead",{},F("tr",{},F("th",{scope:"col",text:"hodina"}),F("th",{scope:"col",text:vo}),F("th",{scope:"col",text:go}))),F("tbody",{},...$))}function oe($,Te){$.textContent!==Te&&($.textContent=Te)}let ee=$=>{let Te=fi($),Ye=Math.floor(Te);return c($)?[Pe.noc.plan[Ye],Pe.noc.provoz[Ye]]:null};function ce(){if(!Pe)return;let $=tt!==null?tt:n.cas,Te=ee($);oe(b,zt($)),J.classList.contains("je-tma")===!!Te&&J.classList.toggle("je-tma",!Te),oe(M,Te?qt(Te[0]):Wh),oe(C,Te?qt(Te[1]):Wh);let Ye=hi(n.cas);if(!n.hraje&&Ye!==Jt){Jt=Ye;let vt=ee(Ye);ie.setAttribute("aria-valuenow",Ye),ie.setAttribute("aria-valuetext",zt(Ye)+(vt?", "+vo+" "+qt(vt[0])+", "+go+" "+qt(vt[1]):", "+Rt.nesviti))}}function Oe(){if(!Pe||!mt)return;let $=n.cas,Te=Math.floor(fi($)),Ye=c($);We.style.transform="translateX("+Dt(Pt($))+"px)",(Te!==Lt||We.classList.contains("je-tma")===Ye)&&(Lt=Te,We.classList.toggle("je-tma",!Ye),st.style.top=Dt(Ht(Pe.noc.provoz[Te])-yt.nahore+6)+"px"),ce()}function qe(){if(_t.classList.toggle("je-videt",tt!==null),tt!==null){let $=ee(tt);_t.style.transform="translateX("+Dt(Pt(tt))+"px)",$e.style.display=W.style.display=$?"":"none",$&&($e.style.top=Dt(Ht($[0])-yt.nahore+6)+"px",W.style.top=Dt(Ht($[1])-yt.nahore+6)+"px")}ce()}let Ge=$=>Math.max(15,Math.min(33,hi($))),at=$=>{let Te=$===null?null:Ge($);Te!==tt&&(tt=Te,Pe&&qe())},gt=$=>{let Te=ue.getBoundingClientRect();return 15+($.clientX-Te.left)/(Te.width||1)*mt/(mt-yt.vpravo)*18},ut=null,V=($,Te)=>{let Ye=Ge(gt($));(Te||Ye!==n.cas)&&s({cas:Ye,...Te})};function ne($){ut.jede=!0,ie.classList.add("je-tazeny"),at(null);try{ie.setPointerCapture($.pointerId)}catch{}V($,{hraje:!1})}ie.addEventListener("pointerdown",$=>{$.button||(ut={id:$.pointerId,x:$.clientX,y:$.clientY,jede:!1},$.pointerType==="mouse"&&ne($))}),ie.addEventListener("pointermove",$=>{if(ut&&ut.id===$.pointerId){if(ut.jede){V($);return}let Te=Math.abs($.clientX-ut.x),Ye=Math.abs($.clientY-ut.y);if(Te>6&&Te>Ye){ne($);return}}$.pointerType==="mouse"&&!ut&&at(gt($))});let se=($,Te)=>{!ut||ut.id!==$.pointerId||(Te&&!ut.jede&&V($,{hraje:!1}),ut=null,ie.classList.remove("je-tazeny"))};ie.addEventListener("pointerup",$=>se($,!0)),ie.addEventListener("pointercancel",$=>se($,!1)),ie.addEventListener("pointerleave",$=>{$.pointerType==="mouse"&&at(null)}),ie.addEventListener("keydown",$=>{if($.ctrlKey||$.metaKey||$.altKey)return;let Te={ArrowLeft:-.25,ArrowDown:-.25,ArrowRight:.25,ArrowUp:.25,PageDown:-1,PageUp:1}[$.key],Ye=null;Te!==void 0?Ye=n.cas+($.shiftKey&&Math.abs(Te)<1?Te*4:Te):$.key==="Home"?Ye=15:$.key==="End"&&(Ye=33),Ye!==null&&($.preventDefault(),s({cas:Ge(Ye),hraje:!1}))});function ke(){let $=sn(n);Pe=t.mesto(n.den,$);let Te=t.pocty,Ye=t.texty;xe(P,"Z"+xi+Pe.kmSRozpisemText+" "+Rt.zKm);let vt=Pe.kmTlumiText===Pe.kmLisiText;if(h.classList.toggle("je-dve",vt),m.obal.hidden=vt,xe(_.pod,vt?Rt.tlumiLisi:Rt.tlumi),[[y.cislo,Bt(Pe.intenzitaKm[0])],[_.cislo,Pe.kmTlumiText],[m.cislo,Pe.kmLisiText]].forEach(([xt,kt])=>{xt.dataset.text!==kt&&(xt.dataset.text=kt,Xh(xt,kt),we(xt))}),k.forEach((xt,kt)=>{xt.style.flexGrow=Pe.intenzitaKm[kt]}),z.forEach((xt,kt)=>xe(xt,Bt(Pe.intenzitaKm[kt]))),xe(H,Rt.odhadKm(Bt(Pe.zdrojKm[0]))),xe(A,Rt.noc+" · "+(Rt.dny[n.den]||Rt.dny.pracovni)),xe(Se,Rt.osa(Pe.kmSRozpisemText)),Me.hidden=!Ye.plan,Ye.plan&&oe(ze,Ye.plan),xe(L,Rt.rozsah(Bt(Pe.energie.km),Pe.kmSRozpisemText)),xe(te,hn(Pe.energie.plan)),xe(ve,hn(Pe.energie.provoz)),xe(fe,hn(Pe.energieNoc.plan)),xe(X,hn(Pe.energieNoc.provoz)),xe(R,Rt.noci[n.den]||Rt.noci.pracovni),K.textContent=Pe.energie.text+" "+(Rt.noci[n.den]||Rt.noci.pracovni)+": "+Pe.energieNoc.text,xe(re,Pe.energie.pozn),Ie.hidden=!Pe.penize,Pe.penize){let xt=Pe.penize.text,kt=xt.indexOf(xi);be.replaceChildren(kt<0?xt:xt.slice(0,kt),...kt<0?[]:[F("span",{class:"ap-jednotka",text:xt.slice(kt+1)})]),de.textContent=Pe.penize.pod}Xe.hidden=!Pe.olomouc,Pe.olomouc&&!_e.childElementCount&&(_e.replaceChildren(...n_.filter(xt=>Pe.olomouc.texty[xt]).map(xt=>F("li",{},i_(Pe.olomouc.texty[xt])))),me.textContent=Pe.olomouc.texty.zdroj),Xh(Ve,Pe.kmSRozpisemText,Rt.kmSRozpisem),xe(Fe,Te.texty.km+" · "+Te.texty.ulic),Y.forEach(xt=>{xe(xt.hodnota,Bt(Pe.zdrojKm[xt.i])),xt.dil.style.flexGrow=Pe.zdrojKm[xt.i]}),xe(lt,s_(Te.texty.dalnice)),T(),U(),Jt=null}let Le=()=>n.pohled==="mesto"&&!i.closest("[hidden]")&&i.getClientRects().length>0,ct=()=>[n.den,n.den==="zapas"?n.sport+n.zacatek:"",t.verze].join("|"),rt=0;function pt(){if(rt=0,!Le())return;let $=Math.round(ie.clientWidth),Te=ct(),Ye=$&&$!==mt;Ye&&(ue.classList.add("me-hned"),mt=$),Te!==dt?(dt=Te,ke()):Ye&&T(),Oe(),tt!==null&&qe(),(Q||Ye)&&requestAnimationFrame(()=>requestAnimationFrame(()=>ue.classList.remove("me-hned"))),Q=!1}let St=()=>{rt||(rt=requestAnimationFrame(pt))};a(($,Te)=>{(Te.has("cas")||Te.has("hraje")||Te.has("pohled")||Te.has("den")||Te.has("sport")||Te.has("zacatek")||Te.has("ulice")||Te.has("usek")||Te.has("kapacita")||Te.has("rezerva")||Te.has("norma"))&&St()}),new ResizeObserver(St).observe(ie),St()}var a_="http://www.w3.org/2000/svg",nr=Et,r_='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',Yh={hokej:"Večer hokeje",fotbal:"Večer fotbalu"},o_=6,l_=0,c_=()=>typeof matchMedia<"u"&&matchMedia("(prefers-reduced-motion: reduce)").matches;function Nt(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.textContent=t),n}function Wt(i,e){let t=document.createElementNS(a_,i);for(let n in e)t.setAttribute(n,e[n]);return t}function u_(...i){c_()||i.forEach(e=>{e&&e.animate&&e.animate([{opacity:0},{opacity:1}],{duration:150,easing:"ease"})})}function d_(i){let e=/^([^:]{2,20}:)\s(.*)$/s.exec(i||"");return e?[e[1],e[2]]:["",i||""]}function qh(i){return i===-1?"hodina před začátkem":i===0?"první hodina od začátku":i<0?-i-1+"–"+-i+nr+"h před začátkem":i+"–"+(i+1)+nr+"h po začátku"}var $h=i=>i===0?"začátek":(i<0?as:"+")+Ke(Math.abs(i),Number.isInteger(i)?0:1)+nr+"h";function h_(i){let e=i/3,t=Math.pow(10,Math.floor(Math.log10(e)));return[1,2,2.5,5,10].map(n=>n*t).find(n=>n>=e)||10*t}function p_(i,e){let t=i.length,n=[],s=new Array(t).fill(0);for(let a=0;a<t-1;a++)n.push((e[a+1]-e[a])/(i[a+1]-i[a]));for(let a=1;a<t-1;a++)s[a]=n[a-1]*n[a]<=0?0:(n[a-1]+n[a])/2;for(let a=0;a<t-1;a++){if(n[a]===0){s[a]=0,s[a+1]=0;continue}let o=s[a]/n[a],r=s[a+1]/n[a],l=o*o+r*r;if(l>9){let c=3/Math.sqrt(l);s[a]=c*o*n[a],s[a+1]=c*r*n[a]}}return s}function Kh(i,e){let t=i.length>1?p_(i,e):[0];return{cesta(n,s,a,o){let r="M"+n(a).toFixed(1)+","+s(e[0]).toFixed(1)+"L"+n(i[0]).toFixed(1)+","+s(e[0]).toFixed(1);for(let l=0;l<i.length-1;l++){let c=i[l+1]-i[l];r+="C"+n(i[l]+c/3).toFixed(1)+","+s(e[l]+t[l]*c/3).toFixed(1)+" "+n(i[l+1]-c/3).toFixed(1)+","+s(e[l+1]-t[l+1]*c/3).toFixed(1)+" "+n(i[l+1]).toFixed(1)+","+s(e[l+1]).toFixed(1)}return r+"L"+n(o).toFixed(1)+","+s(e[e.length-1]).toFixed(1)},v(n){let s=i.length;if(n<=i[0])return e[0];if(n>=i[s-1])return e[s-1];let a=0;for(;n>i[a+1];)a++;let o=i[a+1]-i[a],r=(n-i[a])/o,l=r*r,c=l*r;return(2*c-3*l+1)*e[a]+(c-2*l+r)*o*t[a]+(-2*c+3*l)*e[a+1]+(c-l)*o*t[a+1]}}}function Jh(i,e){let{model:t,stav:n,pri:s,akce:a}=e,o="za"+ ++l_,r=Nt("div","ap-panel-hlava za-hlava"),l=Nt("h2","ap-nadpis",Yh.hokej);l.id=o+"-nadpis",l.tabIndex=-1;let c=Nt("button","ap-tlacitko ap-tiche za-ke");c.type="button",c.innerHTML=r_,c.append("Ke stadionu");let d=Nt("p","ap-podnadpis za-podnadpis");r.append(l,c,d);let p=Nt("div","ap-panel-telo za-telo"),f=Nt("div","za-obsah"),v=Nt("div","za-cislo-radek"),y=Nt("p","ap-cislo ap-jadro za-cislo"),_=Nt("p","za-veta");v.append(y,_);let m=Nt("figure","za-graf"),h=Nt("div","za-odecet");h.setAttribute("aria-hidden","true");let k=Nt("span","za-kdy","aut za hodinu"),z=Nt("span","za-rada"),w=Nt("span","za-rada"),H=Nt("span","za-hodnota","den zápasu"),D=Nt("span","za-hodnota","běžný den");z.append(Nt("i","ap-cara za-znacka-zapas"),H),w.append(Nt("i","ap-cara za-znacka-bezne"),D),h.append(k,z,w);let P=Nt("div","za-plocha");P.tabIndex=0,P.setAttribute("role","slider"),P.setAttribute("aria-label","Auta za hodinu na vjezdu parkoviště podle hodiny vůči začátku zápasu, v den zápasu a běžně"),P.setAttribute("aria-orientation","horizontal");let I=Wt("svg",{class:"za-svg","aria-hidden":"true",focusable:"false"}),b=Wt("defs",{}),M=Wt("linearGradient",{id:o+"-prechod",gradientUnits:"userSpaceOnUse",x1:0,x2:0});M.append(Wt("stop",{offset:0,class:"za-stop","stop-opacity":.5}),Wt("stop",{offset:.55,class:"za-stop","stop-opacity":.14}),Wt("stop",{offset:1,class:"za-stop","stop-opacity":0}));let C=Wt("filter",{id:o+"-zare",x:"-10%",y:"-40%",width:"120%",height:"180%"});C.appendChild(Wt("feGaussianBlur",{stdDeviation:2.6})),b.append(M,C);let B=Wt("rect",{class:"za-pasmo",y:0}),N=Wt("line",{class:"za-pasmo-hrana",y1:0}),J=Wt("line",{class:"za-pasmo-hrana",y1:0}),ue=Wt("g",{class:"za-mrizka"}),G=Wt("line",{class:"za-zakladna",x1:0}),q=Wt("line",{class:"za-zacatek",y1:0}),O=Wt("path",{class:"za-bezne"}),Ue=Wt("path",{class:"za-svetlo",fill:"url(#"+o+"-prechod)"}),ae=Wt("path",{class:"za-zare",filter:"url(#"+o+"-zare)"}),Ce=Wt("path",{class:"za-cara"}),Be=Wt("g",{class:"za-najeti"}),it=Wt("g",{class:"za-najeti"}),he=Wt("rect",{y:0,class:"za-sloupec"}),Ae=Wt("circle",{r:2.75,class:"za-bod-bezne"}),Ee=Wt("circle",{r:3.5,class:"za-bod"});Be.append(he),it.append(Ae,Ee);let De=Wt("g",{class:"za-ryska"}),je=Wt("path",{}),Je=Wt("circle",{cx:0,r:3});De.append(je,Je),I.append(b,B,Be,ue,G,N,J,q,O,Ue,ae,Ce,De,it);let He=Nt("div","za-popisky");He.setAttribute("aria-hidden","true");let st=Nt("span","za-pasmo-popisek","lampy naplno");P.append(I,He,st);let We=Nt("div","za-osa");We.setAttribute("aria-hidden","true"),m.append(h,P,We);let $e=Nt("div","za-dvoji"),W=Nt("p","za-druh za-zmereno"),_t=Nt("p","za-druh za-navrh");$e.append(W,_t),f.append(v,m,$e),p.appendChild(f),i.replaceChildren(r,p);let ie=null,Se="",ze=-1,Me=-1,pe=null,A=!0,g=!0,L={w:0,h:0},te=null,ve=null,fe=null,X=[],R=[],K=[];c.addEventListener("click",()=>{ie&&a.prelet({x:ie.x,y:ie.y})});function re(Y,le,_e){let[me,Xe]=d_(le),nt=Nt("i","ap-cara"+(_e?" ap-prerusovana":""));nt.setAttribute("aria-hidden","true");let Q=Nt("span","za-druh-text");me?Q.append(Nt("strong",null,me)," "+Xe):Q.textContent=Xe,Y.replaceChildren(nt,Q)}function Z(){l.textContent=Yh[ie.sport]||"Večer zápasu";let Y=null;for(let Xe of ie.useky){let nt=t.uliceUseku[Xe];if(nt<0)continue;let Q=t.rozpisUlice(nt,"pracovni",{sport:ie.sport,zacatek:n.zacatek}).zapasText,we=Q&&/\d{1,2}:\d{2}–\d{1,2}:\d{2}/.exec(Q);Y=we?we[0]:Q?ie.oknoText:null;break}let le=ie.sviti!==void 0?!!ie.sviti:!!Y;d.textContent=le?ie.misto+" · "+Bt(ie.km)+" ulic naplno "+(ie.svitiText||Y||ie.oknoText):ie.misto+" · okno "+ie.oknoText+" končí před rozsvícením";let _e=ie.graf,me=ie.predZacatkem;if(v.hidden=!me,m.hidden=!_e,me&&(y.textContent=me.nasobek+"×",_.textContent="víc aut na vjezdu parkoviště hodinu před začátkem než v běžný den"),W.hidden=!ie.zmereno,ie.zmereno&&re(W,ie.zmereno,!1),re(_t,ie.navrh,!0),c.setAttribute("aria-label","Ke stadionu: "+ie.misto+" na mapě"),_e){R=_e.hodina_vuci_zacatku.slice(),X=R.map(Q=>Q+.5);let Xe=Q=>_e.vjezd_v_den_zapasu[Q]!=null,nt=R.map((Q,we)=>we).filter(Xe);fe=nt.length>1?Kh(nt.map(Q=>X[Q]),nt.map(Q=>_e.vjezd_v_den_zapasu[Q])):null,fe||(m.hidden=!0),(Me<0||Me>=R.length)&&(Me=Math.max(0,R.indexOf(-1)))}}function ye(){let Y=ie&&ie.graf;if(!Y||!fe)return;let le=P.clientWidth,_e=P.clientHeight;if(!le||!_e)return;L={w:le,h:_e},I.setAttribute("width",le),I.setAttribute("height",_e),I.setAttribute("viewBox","0 0 "+le+" "+_e);let me=R[0],Xe=R[R.length-1]+1,nt=[...Y.vjezd_v_den_zapasu,...Y.vjezd_bezne].filter(ot=>ot!=null),Q=Math.max(1,...nt)*1.06;te=ot=>(ot-me)/(Xe-me)*le,ve=ot=>_e-ot/Q*(_e-o_),M.setAttribute("y1",ve(Q)),M.setAttribute("y2",_e);let we=ie.od-n.zacatek,xe=ie.do-n.zacatek,Pe=te(Math.max(me,we)),dt=te(Math.min(Xe,xe));B.setAttribute("x",Pe),B.setAttribute("width",Math.max(0,dt-Pe)),B.setAttribute("height",_e),[[N,we],[J,xe]].forEach(([ot,Pt])=>{let Ht=Math.round(te(Pt))+.5,In=Pt>me&&Pt<Xe;ot.setAttribute("x1",Ht),ot.setAttribute("x2",Ht),ot.setAttribute("y2",_e),ot.style.display=In?"":"none"}),st.style.left=dt+"px";let mt=Math.round(te(0))+.5;q.setAttribute("x1",mt),q.setAttribute("x2",mt),q.setAttribute("y2",_e),G.setAttribute("x2",le),G.setAttribute("y1",_e-.5),G.setAttribute("y2",_e-.5);let tt=h_(Q);ue.replaceChildren(),He.replaceChildren();for(let ot=tt;ot<Q-tt*.15;ot+=tt){let Pt=Math.round(ve(ot))+.5;ue.appendChild(Wt("line",{x1:0,x2:le,y1:Pt,y2:Pt}));let Ht=Nt("span","za-mrizka-popisek",Ke(ot));Ht.style.top=Pt+"px",He.appendChild(Ht)}let Lt=R.map((ot,Pt)=>Pt).filter(ot=>Y.vjezd_bezne[ot]!=null);O.setAttribute("d",Lt.length?Kh(Lt.map(ot=>X[ot]),Lt.map(ot=>Y.vjezd_bezne[ot])).cesta(te,ve,me,Xe):"");let Jt=fe.cesta(te,ve,me,Xe);Ce.setAttribute("d",Jt),ae.setAttribute("d",Jt),Ue.setAttribute("d",Jt+"L"+le+","+_e+"L0,"+_e+"Z"),We.replaceChildren(),[[we,$h(we)],[0,"začátek"],[xe,$h(xe)]].filter(([ot])=>ot>=me&&ot<=Xe).forEach(([ot,Pt])=>{let Ht=Nt("span",null,Pt),In=(ot-me)/(Xe-me);Ht.style.left=In*100+"%",Ht.style.transform=In<.06?"none":In>.94?"translateX(-100%)":"translateX(-50%)",We.appendChild(Ht)}),he.setAttribute("height",_e);let Ot=P.getBoundingClientRect(),tn=Ot.width/le||1;K=[st,...He.children].map(ot=>ot.getBoundingClientRect()).filter(ot=>ot.width>0).map(ot=>({l:(ot.left-Ot.left)/tn-3,r:(ot.right-Ot.left)/tn+3,t:Math.max(0,(ot.top-Ot.top)/tn-2),b:(ot.bottom-Ot.top)/tn+2})).sort((ot,Pt)=>ot.t-Pt.t),Ve(),be()}function be(){if(!ie||!ie.graf||!te||!fe)return;let Y=n.cas-n.zacatek,le=R[0],_e=R[R.length-1]+1;if(Y<le||Y>_e){De.style.display="none";return}De.style.display="";let me=Math.round(te(Y))+.5;De.setAttribute("transform","translate("+me+",0)");let Xe="M0,0",nt=0;for(let Q of K)me>=Q.l&&me<=Q.r&&Q.b>nt&&(Q.t>nt&&(Xe+="V"+Q.t.toFixed(1)),nt=Q.b,Xe+="M0,"+nt.toFixed(1));je.setAttribute("d",Xe+"V"+L.h),Je.setAttribute("cy",ve(fe.v(Y)).toFixed(1))}function de(Y){let le=ie.graf;return{o:R[Y],zapas:le.vjezd_v_den_zapasu[Y],bezne:le.vjezd_bezne[Y]}}function Ie(Y){let{o:le,zapas:_e,bezne:me}=de(Y);return qh(le)+": v den zápasu "+(_e==null?"bez dat":Ke(_e)+nr+"aut")+", běžně "+(me==null?"bez dat":Ke(me)+nr+"aut")+" za hodinu"}function Ve(){if(!ie||!ie.graf)return;let Y=P.classList.contains("je-vybrano");if(P.setAttribute("aria-valuemin",0),P.setAttribute("aria-valuemax",R.length-1),P.setAttribute("aria-valuenow",Me),P.setAttribute("aria-valuetext",Ie(Me)),!Y){k.textContent="aut za hodinu",H.textContent="den zápasu",D.textContent="běžný den",h.classList.remove("je-odecet");return}let{o:le,zapas:_e,bezne:me}=de(Me);if(h.classList.add("je-odecet"),k.textContent=qh(le),H.textContent=_e==null?"–":Ke(_e),D.textContent=me==null?"–":Ke(me),!te)return;let Xe=te(X[Me]),nt=Math.round(te(le)),Q=Math.round(te(le+1));he.setAttribute("x",nt),he.setAttribute("width",Q-nt),Ee.setAttribute("cx",Xe.toFixed(1)),Ae.setAttribute("cx",Xe.toFixed(1)),Ee.style.display=_e==null?"none":"",Ae.style.display=me==null?"none":"",_e!=null&&Ee.setAttribute("cy",ve(_e).toFixed(1)),me!=null&&Ae.setAttribute("cy",ve(me).toFixed(1))}function Fe(Y){if(!(!ie||!ie.graf)){if(Y===null){P.classList.remove("je-vybrano"),Ve();return}Me=Math.max(0,Math.min(R.length-1,Y)),P.classList.add("je-vybrano"),Ve()}}function lt(Y){let le=P.getBoundingClientRect();if(!le.width)return Me;let _e=R[0],me=R[R.length-1]+1,Xe=_e+(Y.clientX-le.left)/le.width*(me-_e),nt=R.findIndex(Q=>Xe<Q+1);return nt<0?R.length-1:nt}P.addEventListener("pointermove",Y=>{(Y.pointerType==="mouse"||pe&&pe===Y.pointerId)&&Fe(lt(Y))}),P.addEventListener("pointerleave",Y=>{Y.pointerType==="mouse"&&document.activeElement!==P&&Fe(null)}),P.addEventListener("pointerdown",Y=>{Y.pointerType!=="mouse"&&(pe=Y.pointerId,Fe(lt(Y)))});let j=()=>{pe=null};P.addEventListener("pointerup",j),P.addEventListener("pointercancel",j),P.addEventListener("focus",()=>{Fe(Me)}),P.addEventListener("blur",()=>{Fe(null)}),P.addEventListener("keydown",Y=>{let le={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[Y.key];if(le){Fe(Me+le),Y.preventDefault();return}if(Y.key==="Home"){Fe(0),Y.preventDefault();return}Y.key==="End"&&(Fe(R.length-1),Y.preventDefault())});function Ne(Y){if(n.den!=="zapas"){g=!0;return}if(!A){g=!0;return}let le=n.sport+"|"+n.zacatek+"|"+t.verze;if(le!==Se||g){let _e=t.zapasInfo(n.sport,n.zacatek);if(!_e)return;let me=!ie||ie.sport!==_e.sport;ie=_e,Se=le,ze=t.verze,Z(),ye(),Y&&me&&u_(r,f)}else be();g=!1}s((Y,le)=>{if(Y.den!=="zapas"){g=g||le.has("sport")||le.has("zacatek");return}if(le.has("den")||le.has("sport")||le.has("zacatek")||t.verze!==ze){Ne(!le.has("den"));return}le.has("cas")&&(A&&!g?be():g=!0)}),typeof ResizeObserver<"u"&&new ResizeObserver(()=>{ie&&n.den==="zapas"&&A&&ye()}).observe(P),typeof IntersectionObserver<"u"&&new IntersectionObserver(Y=>{let le=A;A=Y[Y.length-1].isIntersecting,A&&!le&&g&&Ne(!1)}).observe(i),document.fonts&&document.fonts.ready&&document.fonts.ready.then(()=>{ie&&n.den==="zapas"&&ye()}),Ne(!1)}var mn=Et,f_={min:600,max:1800,krok:50},m_={min:0,max:40,krok:1},np={kapacita:_n.kapacita,rezerva:_n.rezerva,norma:_n.norma},Qh="Vlastní nastavení, čísla se liší od prezentace",v_="Čísla se liší od prezentace",su={krizek:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',pozor:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 8v5M12 16.2v.1"/></svg>',sipka:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 7l5 5-5 5"/></svg>'},g_=new Set(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown"]),au=()=>typeof matchMedia<"u"&&matchMedia("(prefers-reduced-motion: reduce)").matches,y_=()=>typeof matchMedia<"u"&&matchMedia("(max-width: 640px)").matches;function et(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.textContent=t),n}function yo(i,e,t){let n=et("button",i);return n.type="button",t&&(n.innerHTML=t),e&&n.append(e),n}function x_(i){!au()&&i.animate&&i.animate([{opacity:.15},{opacity:1}],{duration:150,easing:"ease"})}function pi(i,e,t){i.textContent!==e&&(i.textContent=e,t&&x_(i))}function __(i,e){let t=null,n=0,s=0,a=0,o=0;function r(l){let c=Math.min(1,(l-a)/400),d=1-Math.pow(1-c,3);t=c>=1?s:n+(s-n)*d,i.textContent=e(t),o=c<1?requestAnimationFrame(r):0}return(l,c)=>{if(s=l,t===null||c||au()){o&&cancelAnimationFrame(o),o=0,t=l,i.textContent=e(l);return}l===t&&!o||(n=t,a=performance.now(),o||(o=requestAnimationFrame(r)))}}var M_=i=>Ke(i,Math.abs(i*10-Math.round(i*10))<1e-9?1:2),ep=i=>i==null?"netlumí se":"od"+mn+zt(i),tp=(i,e)=>Ke(Math.round(i/e*100)),iu=i=>hn(i,1),b_=i=>Bt(i).replace(mn+"km","");function ip(i,e){let{model:t,stav:n,nastav:s,pri:a}=e,o=null,r=()=>o||(o=La(window.MAPA,window.DATA)),l=0;function c(){if(o||l)return;let R=()=>{l=0,n.pohled==="pravidlo"&&r()};l=typeof requestIdleCallback=="function"?requestIdleCallback(R,{timeout:1500}):setTimeout(R,400)}let d=et("header","ap-panel-hlava pr-hlava"),p=et("h2","ap-nadpis","Pravidlo");p.id="pr-nadpis",p.tabIndex=-1;let f=yo("ap-ikona ap-kulata","",su.krizek);f.setAttribute("aria-label","Zavřít pohled Pravidlo"),f.addEventListener("click",()=>s({pohled:"mapa"})),d.append(p,f);let v=et("div","ap-panel-telo pr-telo");i.replaceChildren(d,v),v.addEventListener("scroll",()=>d.classList.toggle("je-odrolovano",v.scrollTop>0),{passive:!0});let y=et("p","pr-uvod","Evropský návod počítá s"+mn+"„maximální kapacitou“ ulice, číslo ale neuvádí. Náš předpoklad je "+Ke(_n.kapacita)+mn+"aut za"+mn+"hodinu na"+mn+"pruh.");function _(R){let K=et("div","pr-posuvnik"),re=et("div","pr-posuvnik-hlava"),Z=et("label","pr-posuvnik-nazev",R.nazev);Z.htmlFor=R.id;let ye=et("output","pr-posuvnik-hodnota");ye.setAttribute("for",R.id),ye.setAttribute("aria-hidden","true"),re.append(Z,ye);let be=et("div","pr-draha");be.style.setProperty("--vychozi",((R.vychozi-R.min)/(R.max-R.min)).toFixed(4));let de=et("input","ap-posuvnik");Object.assign(de,{type:"range",id:R.id,min:R.min,max:R.max,step:R.krok});let Ie=et("div","pr-osa");if(Ie.setAttribute("aria-hidden","true"),Ie.append(et("span","pr-osa-od",R.osa(R.min)),et("span","pr-osa-vychozi","výchozí "+R.osa(R.vychozi)),et("span","pr-osa-do",R.osa(R.max))),be.append(de,Ie),K.append(re,be),R.popis){let me=et("p","ap-popisek pr-posuvnik-popis");me.id=R.id+"-popis",de.setAttribute("aria-describedby",me.id),K.appendChild(me),R.popisEl=me}function Ve(me){de.value=me,de.style.setProperty("--hodnota",(100*(me-R.min)/(R.max-R.min)).toFixed(2)+"%"),pi(ye,R.text(me)),de.setAttribute("aria-valuetext",R.ctecka(me))}let Fe=null,lt=!1,j=0,Ne=null;function Y(){if(lt=!1,Fe===null)return;let me=Fe;Fe=null;let Xe=performance.now();s({[R.klic]:me});let nt=performance.now();j=nt+(nt-Xe)}function le(){if(lt)return;lt=!0;let me=j-performance.now();me>1?setTimeout(()=>requestAnimationFrame(Y),me):requestAnimationFrame(Y)}let _e=!1;return de.addEventListener("input",()=>{let me=+de.value;if(Ve(me),Fe=me,Ne!==null&&!_e){_e=!0;return}le()}),de.addEventListener("change",Y),de.addEventListener("keydown",me=>{g_.has(me.key)&&me.stopPropagation()}),de.addEventListener("pointerdown",me=>{Ne=me.pointerType==="touch"?n[R.klic]:null,_e=!1}),de.addEventListener("pointerup",()=>{Ne=null,Fe!==null&&le()}),de.addEventListener("pointercancel",()=>{if(Ne===null)return;let me=Ne;Ne=null,Fe=null,Ve(me),n[R.klic]!==me&&s({[R.klic]:me})}),{el:K,vstup:de,obnov(){Fe===null&&(+de.value!==n[R.klic]||!ye.textContent)&&Ve(n[R.klic])},popis:R.popisEl||null}}let m=et("section","ap-sekce pr-nastaveni");m.setAttribute("aria-labelledby","pr-nastaveni-nadpis");let h=et("div","pr-sekce-hlava"),k=et("h3","ap-sekce-nadpis","Nastavení");k.id="pr-nastaveni-nadpis";let z=yo("ap-tlacitko ap-tiche ap-male pr-vratit","Vrátit výchozí");z.addEventListener("click",()=>{s(np),w.vstup.focus({preventScroll:!0})}),h.append(k,z);let w=_({id:"pr-kapacita",klic:"kapacita",nazev:"Kapacita na pruh",...f_,vychozi:_n.kapacita,text:R=>Ke(R)+mn+"aut/h",osa:R=>Ke(R),ctecka:R=>Ke(R)+" aut za hodinu na pruh"}),H=_({id:"pr-rezerva",klic:"rezerva",nazev:"Rezerva",...m_,vychozi:_n.rezerva,popis:!0,text:R=>Ke(R)+mn+"%",osa:R=>Ke(R)+mn+"%",ctecka:R=>Ke(R)+" procent"}),D=et("label","ap-zaskrtni pr-norma"),P=et("span","pr-norma-text");P.append(et("span","pr-norma-nazev","Vícepruhové silnice podle normy"),et("span","pr-norma-pod","hranice 65 a 35"+mn+"% místo 45 a 15"+mn+"%"));let I=et("input","ap-spinac");I.type="checkbox",I.setAttribute("role","switch"),I.addEventListener("change",()=>s({norma:I.checked})),D.append(P,I),m.append(h,w.el,H.el,D);let b=et("h3","ap-sekce-nadpis pr-oddil pr-ucinek-nadpis","Co to udělá");b.id="pr-ucinek-nadpis";let M=et("div","pr-ulice");M.hidden=!0;let C=et("p","pr-ulice-jmeno"),B=et("p","pr-ulice-veta"),N=et("div","ap-radek pr-ulice-radek"),J=et("span","pr-ulice-od"),ue=et("span","pr-ulice-vychozi"),G=et("span","pr-ulice-hodnota");G.append(J,ue),N.append(et("span","","Podle provozu tlumí"),G),M.append(C,B,N);function q(R,K){let re=et("div","pr-udaj"),Z=et("span","ap-cislo ap-maly pr-udaj-cislo"),ye=et("span","ap-popisek pr-udaj-vychozi");re.append(Z,et("span","ap-popisek pr-udaj-nazev",R),ye);let be=__(Z,K);return{el:re,nastav(de,Ie,Ve){be(de,Ve),pi(ye,"výchozí "+K(Ie));let Fe=K(de)!==K(Ie);re.classList.toggle("pr-jine",Fe),ye.setAttribute("aria-hidden",String(!Fe))}}}let O=q("tlumí se podle provozu",Bt),Ue=q("energie tlumených ulic",iu),ae=et("div","pr-souhrn");ae.setAttribute("role","group"),ae.setAttribute("aria-labelledby","pr-ucinek-nadpis"),ae.append(O.el,Ue.el);let Ce=et("div","pr-strazce");Ce.setAttribute("aria-hidden","true");let Be=et("div","pr-intenzita"),it=et("div","pr-pruh");it.setAttribute("aria-hidden","true");let he=et("div","pr-pruh-svetlo");he.append(et("i","pr-pruh-nizka"),et("i","pr-pruh-stredni"),et("i","pr-pruh-vysoka")),it.append(he,et("b","pr-pruh-ryska pr-ryska-1"),et("b","pr-pruh-ryska pr-ryska-2"));let Ae=et("ul","pr-legenda"),Ee=Ei.map((R,K)=>{let re=et("li","pr-legenda-"+K),Z=et("span","pr-legenda-km");return re.append(et("span","ap-tecka"),et("span","",R),Z),Ae.appendChild(re),Z}),De=et("p","ap-popisek pr-legenda-vychozi");Be.append(et("p","pr-intenzita-nazev","Ulice podle provozu ve špičce"),it,Ae,De);let je=et("p","ap-popisek pr-ucinek-pozn"),Je=et("p","ap-ctecka");Je.setAttribute("aria-live","polite");let He=et("section","ap-sekce pr-oddil pr-pevne");He.setAttribute("aria-labelledby","pr-pevne-nadpis");let st=et("h3","ap-sekce-nadpis","Pevně dané");st.id="pr-pevne-nadpis";let We=et("ul","ap-skupina pr-pevne-skupina"),$e=et("span","pr-pevne-hodnota"),W=(R,K)=>{let re=et("li","ap-radek");return re.append(et("span","",R),K),re};We.append(W("Hranice vysoké a nízké intenzity",$e),W("Výkon lamp",et("span","pr-pevne-hodnota",t.pravidlo.UROVNE.join(" / ")+mn+"%"))),He.append(st,We);let _t=et("section","ap-sekce pr-odkud");_t.setAttribute("aria-labelledby","pr-odkud-nadpis");let ie=et("h3","ap-sekce-nadpis","Odkud pravidlo je");ie.id="pr-odkud-nadpis";let Se=(R,K)=>{let re=et("p","pr-odkud-veta");return re.append(et("strong","",R),K),re};_t.append(ie,Se("Z evropského návodu CEN/TR"+mn+"13201-1"," jsou hranice 45 a 15"+mn+"%, špičková hodina a „stupeň intenzity = třída osvětlení“."),Se("Z plánu města"," jsou úrovně 100, 75 a 50"+mn+"% a rozpisy podle hodin."),Se("Naše"," jsou kapacita, rezerva a počítání po hodinách ze změřeného provozu.")),v.append(y,m,b,M,ae,Ce,Be,je,Je,He,_t),typeof IntersectionObserver=="function"&&new IntersectionObserver(([R])=>{let K=R.rootBounds;ae.classList.toggle("je-prilepeny",!R.isIntersecting&&!!K&&R.boundingClientRect.top>=K.bottom-1)},{root:v}).observe(Ce);let ze="",Me="",pe=!0,A=0,g=0;function L(){w.obnov(),H.obnov(),I.checked!==n.norma&&(I.checked=n.norma);let R=Us();z.classList.toggle("pr-skryte",!R),z.setAttribute("aria-hidden",String(!R)),z.tabIndex=R?0:-1;let K=t.pravidlo;H.popis&&pi(H.popis,n.rezerva?"Auta za hodinu × "+M_(K.REZERVA)+" před porovnáním s hranicemi":"Auta za hodinu se porovnávají bez rezervy");let re=Ke(K.VYSOKA*100)+" a "+Ke(K.NIZKA*100)+mn+"%",Z=re+(n.norma?"|n":"");if($e.dataset.klic!==Z){$e.dataset.klic=Z;let ye=[et("span","",re)];if(n.norma){let be=K.kapacitaUlice(2),de=K.hranice(2,!0);ye.push(et("span","","vícepruhové "+tp(de.vysoka,be)+" a "+tp(de.nizka,be)+mn+"%"))}$e.replaceChildren(...ye)}}function te(){let R=sn(n),K=Us(),re=t.mesto(n.den,R),Z=K?r().mesto(n.den,R):re,ye=pe;if(O.nastav(re.kmTlumi,Z.kmTlumi,ye),Ue.nastav(re.energie.provoz,Z.energie.provoz,ye),ve(re,Z,ye),pi(je,"Délky z "+re.kmSRozpisemText+" ulic s rozpisem. Energie za rok podle provozu proti svícení naplno, "+re.energie.pozn+"."),fe(R,K),clearTimeout(A),clearTimeout(g),ye){Je.textContent="";return}A=setTimeout(()=>{let be=re.intenzitaKm;Je.textContent="Podle provozu se tlumí na "+re.kmTlumiText+", výchozí "+Z.kmTlumiText+". Energie tlumených ulic "+iu(re.energie.provoz)+", výchozí "+iu(Z.energie.provoz)+". Ulice podle provozu ve špičce: "+Ei.map((de,Ie)=>de+" "+Bt(be[Ie])).join(", ")+".",g=setTimeout(()=>{Je.textContent=""},5e3)},700)}function ve(R,K,re){let Z=R.kmSRozpisem||1,ye=R.intenzitaKm,be=K.intenzitaKm,de=Ve=>Math.max(0,Math.min(1,Ve/Z)).toFixed(4);re&&it.classList.add("pr-hned"),it.style.setProperty("--stredni",de(ye[1]+ye[2])),it.style.setProperty("--vysoka",de(ye[2])),it.style.setProperty("--r1",de(be[0])),it.style.setProperty("--r2",de(be[0]+be[1])),re&&(it.offsetWidth,it.classList.remove("pr-hned")),Ee.forEach((Ve,Fe)=>pi(Ve,Bt(ye[Fe])));let Ie=ye.some((Ve,Fe)=>Bt(Ve)!==Bt(be[Fe]));Be.classList.toggle("pr-jine",Ie),pi(De,"výchozí "+be.map(b_).join(" · ")+mn+"km"),De.setAttribute("aria-hidden",String(!Ie))}function fe(R,K){let re=t.vyber(n),Z=re?[n.ulice,n.usek,n.den,n.sport,n.zacatek,t.verze].join("|"):"";if(Z===Me)return;let ye=!re||Me.split("|").slice(0,2).join("|")!==[n.ulice,n.usek].join("|");if(Me=Z,M.hidden=!re,!re)return;if(pi(C,re.nadpis),re.dalnice){pi(B,re.dalnice,!ye),N.hidden=!0;return}N.hidden=!1,pi(B,t.veta(re.ulice,n.den,R),!ye);let be=t.tlumiOd(t.rozpisUlice(re.ulice,n.den,R).provoz),de=be;if(K){let Ie=r(),Ve=Ie.vyber(n);de=Ve&&!Ve.dalnice?Ie.tlumiOd(Ie.rozpisUlice(Ve.ulice,n.den,R).provoz):null}pi(J,ep(be),!ye),pi(ue,"výchozí "+ep(de)),N.classList.toggle("pr-jine",be!==de),ue.setAttribute("aria-hidden",String(be===de))}function X(R){if(n.pohled!=="pravidlo")return;(!R||R.has("kapacita")||R.has("rezerva")||R.has("norma")||R.has("pohled"))&&L(),R&&R.has("pohled")&&(pe=!0);let K=[t.verze,n.den,n.sport,n.zacatek].join("|");K!==ze?(ze=K,te()):(!R||R.has("ulice")||R.has("usek")||R.has("pohled"))&&fe(sn(n),Us()),pe&&R&&R.has("pohled")&&(clearTimeout(A),clearTimeout(g),Je.textContent=""),pe=!1,Us()||c()}a((R,K)=>{K.size<=2&&[...K].every(re=>re==="cas"||re==="hraje")||X(K)}),X()}function sp(i,e){let{stav:t,nastav:n,pri:s}=e,a=null,o=null;function r(){let c=et("div","ap-prouzek pr-prouzek");c.setAttribute("role","status");let d=yo("pr-prouzek-text","");d.append(et("span","pr-prouzek-dlouhy",Qh),et("span","pr-prouzek-kratky",v_)),d.insertAdjacentHTML("beforeend",su.sipka),d.setAttribute("aria-label",Qh+". Otevřít nastavení pravidla."),d.addEventListener("click",()=>{n(y_()?{pohled:"pravidlo",ulice:null,usek:-1}:{pohled:"pravidlo"});let f=document.getElementById("pr-nadpis");f&&t.pohled==="pravidlo"&&f.getClientRects().length&&f.focus({preventScroll:!0})});let p=yo("ap-tlacitko ap-male ap-tiche pr-prouzek-vratit","Vrátit");return p.setAttribute("aria-label","Vrátit výchozí pravidlo"),p.addEventListener("click",()=>{let f=c.contains(document.activeElement);if(n(np),!f)return;let v=document.getElementById("pr-kapacita");if(v&&t.pohled==="pravidlo"&&v.getClientRects().length){v.focus({preventScroll:!0});return}let y=document.querySelector("canvas.ma-platno");y&&y.focus({preventScroll:!0})}),c.innerHTML=su.pozor,c.append(d,p),c}function l(){let c=Us();if(c&&!a)o&&(o.cancel(),o=null),a=r(),i.replaceChildren(a);else if(!c&&a){let d=a;if(a=null,au()||!d.animate){i.replaceChildren();return}o=d.animate([{opacity:1},{opacity:0}],{duration:160,easing:"ease"}),o.onfinish=()=>{o=null,a||i.replaceChildren()}}}s((c,d)=>{(d.has("kapacita")||d.has("rezerva")||d.has("norma"))&&l()}),l()}var Bi=Et,S_="../",E_="https://github.com/ondrej-cloud/hackathon-upol-2026",w_="https://www.openstreetmap.org/copyright",ap="svetlo-na-miru.vercel.app/appka",T_="qr-appka.svg",rp={krizek:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',ven:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8.5 7H17v8.5"/></svg>'},A_=()=>typeof matchMedia<"u"&&matchMedia("(prefers-reduced-motion: reduce)").matches;function bt(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.textContent=t),n}function Cs(i,e,t){let n=bt("section","ap-sekce"+(t?" "+t:""));if(e){let s=bt("h3","ap-sekce-nadpis",e);s.id=i,n.setAttribute("aria-labelledby",i),n.appendChild(s)}return n}function ti(i){let e;do e=i,i=i.replace(/(^|[\s(„])([ksvzouaiKSVZOUAI]) /g,"$1$2"+Bi);while(i!==e);return i.replace(/(\d) (?=[a-záčďéěíňóřšťúůýž])/g,"$1"+Bi)}function op(i,e){let t=bt(e,"op-text"),n=i.indexOf(": ");if(n>0&&!i.slice(0,n).includes(". ")){let s=i.slice(0,n).indexOf(" ("),a=s>0?s:n+1;t.append(bt("strong","op-hlava",ti(i.slice(0,a))),ti(i.slice(a,n+1))+" "+ti(i.slice(n+2)))}else t.textContent=ti(i);return t}function lp(i){!A_()&&i.animate&&i.animate([{opacity:0},{opacity:1}],{duration:150,easing:"ease"})}function cp(i,e,t={}){let{model:n,stav:s,nastav:a,pri:o}=e,r=bt("header","ap-panel-hlava op-hlavicka"),l=bt("div"),c=bt("h2","ap-nadpis","O projektu");c.id="op-nadpis",c.tabIndex=-1;let d=bt("p","ap-podnadpis");d.append(bt("span","","Světlo na"+Bi+"míru"),bt("span","op-tecka"," · "),bt("span","op-akce","Hackathon Olomouckého kraje"+Bi+"2026")),l.append(c,d);let p=bt("button","ap-ikona ap-kulata");p.type="button",p.innerHTML=rp.krizek,p.setAttribute("aria-label","Zavřít O projektu"),p.addEventListener("click",()=>a({pohled:"mapa"})),r.append(l,p);let f=bt("div","ap-panel-telo op-telo");f.tabIndex=0,f.setAttribute("role","region"),f.setAttribute("aria-labelledby","op-nadpis"),f.addEventListener("pointerdown",B=>{B.target instanceof Element&&B.target.closest("a, button")||f.classList.add("op-mysi")}),f.addEventListener("blur",()=>f.classList.remove("op-mysi")),i.replaceChildren(r,f);let v=!1;f.addEventListener("scroll",()=>{let B=f.scrollTop>2;B!==v&&(v=B,r.classList.toggle("je-odrolovano",B))},{passive:!0});let y=!1,_=-1,m=null,h=null;function k(){let B=Cs(null,null,"op-co");return B.setAttribute("aria-label","Co to je"),B.appendChild(bt("p","op-uvod",ti("Světlo na míru je rozpis stmívání veřejného osvětlení pro každou ulici Olomouce, spočítaný podle skutečného provozu. Kde senzor je, provoz měříme; kde není, dopočítá ho model. Výsledek je návrh pro město: na které ulici a od kolika hodin dovoluje provoz lampy ztlumit."))),B}function z(){let B=Cs("op-verit-nadpis","Čemu věřit");B.appendChild(bt("p","op-klicova",ti("Odhady v mapě jsou výstup modelu, ne měření. U každé ulice je napsáno, odkud číslo pochází.")));let N=bt("ul","op-legenda");return[["ap-cara ap-teple","změřeno senzorem města nebo sčítáním ŘSD"],["ap-cara ap-teple ap-prerusovana","odhad modelu: u"+Bi+"ulice vždy s"+Bi+"pásmem, nikdy jako přesné číslo"]].forEach(([J,ue])=>{let G=bt("li"),q=bt("i",J);q.setAttribute("aria-hidden","true"),G.append(q,bt("span","",ue)),N.appendChild(G)}),B.appendChild(N),B.appendChild(bt("p","op-text",ti("Aplikace lampy neřídí a provoz nepředpovídá v reálném čase. Rozpis je spočítaný na typický pracovní den, víkend a večer zápasu a je to návrh pro město."))),m=bt("div","op-model"),B.appendChild(m),B}function w(){let B=Cs("op-nebere-nadpis","Co pravidlo nebere v"+Bi+"úvahu");return h=bt("ul","op-vety"),B.appendChild(h),B}function H(B){let N=n.texty;m.replaceChildren(...[N.plan?op(N.plan,"p"):null,N.pasport?bt("p","op-text",ti(N.pasport)):null].filter(Boolean)),h.replaceChildren(...(N.nebere||[]).map(J=>op(J,"li"))),B&&(lp(m),lp(h))}function D(){let B=Cs("op-zdroje-nadpis","Zdroje dat"),N=bt("ul","ap-skupina op-zdroje"),J=n.pocty&&n.pocty.senzoru?Ke(n.pocty.senzoru)+Bi+"měřených míst":null;return[["Senzorická síť města Olomouce a detektory u semaforů","otevřená data"+(J?" · "+J:"")],["Sčítání ŘSD"+Bi+"2025","celostátní sčítání dopravy"],["© přispěvatelé OpenStreetMap","síť ulic, počty pruhů, budovy, obchody, parkoviště, MHD · licence ODbL"],["Plán rozvoje veřejného osvětlení města Olomouce (11/2021)","časy regulace, svítidla a rozvaděče"],["Nehody Policie ČR","2023–2025, křižovatky se semafory"],["Rozpis zápasů hc-olomouc.cz","termíny pro večer zápasu"]].forEach(([ue,G])=>{let q=bt("li","op-zdroj");q.append(bt("span","op-zdroj-jmeno",ti(ue)),bt("span","op-zdroj-co",G)),N.appendChild(q)}),B.append(N,bt("p","op-pozn",ti("Model vychází i z počtu obyvatel po mikrozónách, kalendáře akcí a počasí a z licencovaných dat mobilního operátora o dojížďce. Data operátora v aplikaci nejsou, je tu jen výsledek modelu."))),B}function P(){let B=Cs("op-odkazy-nadpis","Odkazy"),N=bt("ul","ap-skupina op-odkazy");return[["Prezentace",S_],["Zdrojový kód na GitHubu",E_],["Licence dat OpenStreetMap",w_]].forEach(([J,ue])=>{let G=bt("a","op-odkaz");G.href=ue,G.target="_blank",G.rel="noopener",G.append(bt("span","op-odkaz-text",J),bt("span","ap-ctecka"," (otevře se v nové záložce)")),G.insertAdjacentHTML("beforeend",rp.ven);let q=bt("li");q.appendChild(G),N.appendChild(q)}),B.appendChild(N),B}function I(){let B=Cs("op-telefon-nadpis","Otevřít v telefonu","op-telefon"),N=bt("div","op-qr"),J=t.qr===void 0?T_:t.qr,ue="V telefonu otevřete adresu:",G=bt("p","op-text",ti(J?"Namiřte na kód fotoaparát telefonu nebo zadejte adresu:":ue));if(J){let O=bt("img","op-qr-obrazek");O.width=132,O.height=132,O.decoding="async",O.alt="QR kód aplikace: "+ap,O.addEventListener("error",()=>{O.remove(),G.textContent=ue}),O.src=J,N.appendChild(O)}let q=bt("div","op-qr-text");return q.append(G,bt("p","op-adresa",ap)),N.appendChild(q),B.appendChild(N),B}function b(){let B=Cs("op-klavesy-nadpis","Klávesy","op-klavesy"),N=bt("dl","op-klavesy-seznam"),J=ue=>bt("kbd","ap-klavesa",ue);return[[[J("mezerník")],"Přehrát a zastavit noc"],[[J("←"),J("→")],"Posunout čas o čtvrt hodiny, se Shiftem o hodinu"],[[J("1"),bt("span","op-pomlcka","–"),J("4")],"Naplno, Plán města, Podle provozu, Rozdíl"],[[J("/")],"Hledat ulici"],[[J("Esc")],"Zavřít panel"]].forEach(([ue,G])=>{let q=bt("dt");q.append(...ue),N.append(q,bt("dd","",ti(G)))}),B.appendChild(N),B}function M(){f.replaceChildren(k(),I(),z(),w(),D(),P(),b()),y=!0}function C(){if(s.pohled!=="oprojektu")return;let B=!y;B&&M(),n.verze!==_&&(_=n.verze,H(!B))}o((B,N)=>{(N.has("pohled")||N.has("kapacita")||N.has("rezerva")||N.has("norma"))&&C()}),C()}var k_=Et,up=i=>`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${i}</svg>`,dp={hraj:up('<path class="ap-plna" d="M8 5.6v12.8a.9.9 0 0 0 1.37.77l10.2-6.4a.9.9 0 0 0 0-1.54L9.37 4.83A.9.9 0 0 0 8 5.6z"/>'),stuj:up('<rect class="ap-plna" x="6" y="6" width="12" height="12" rx="2.4"/>')},z_=()=>typeof matchMedia<"u"&&matchMedia("(prefers-reduced-motion: reduce)").matches,ru=Object.freeze({ulice:null,pohled:"mapa",rezim:"provoz",senzor:null,hraje:!1}),gp=Object.freeze([{id:"listopadu",nazev:"17."+k_+"listopadu",usek:3292,stav:Object.freeze({...ru,usek:3292,cas:19,den:"pracovni"}),plati:i=>i.ulice===null&&i.usek===3292&&i.den==="pracovni"},{id:"bez-senzoru",nazev:"Úsek bez měření",nazevZModelu:!0,usek:3680,stav:Object.freeze({...ru,usek:3680,cas:21.5,den:"pracovni"}),plati:i=>i.ulice===null&&i.usek===3680&&i.den==="pracovni"},{id:"hokej",nazev:"Večer hokeje",zapas:Object.freeze({sport:"hokej",zacatek:18}),stav:Object.freeze({...ru,usek:-1,cas:20,den:"zapas",sport:"hokej",zacatek:18}),plati:i=>i.den==="zapas"&&i.sport==="hokej"&&i.zacatek===18}]);function Mo(i,e){if(!i.zapas)return null;try{let t=e.zapasInfo(i.zapas.sport,i.zapas.zacatek);return t&&isFinite(t.x)&&isFinite(t.y)?t:null}catch{return null}}var bo=(i,e)=>i.usek>=0?e.vyber({...i.stav}):null,C_=(i,e)=>i.zapas?!!Mo(i,e):!!bo(i,e);function R_(i,e){if(!i.nazevZModelu)return i.nazev;let t=bo(i,e),n=t&&typeof t.popis=="string"?t.popis.split(" · ")[0].trim():"";return n?n.charAt(0).toLocaleUpperCase("cs")+n.slice(1):i.nazev}var P_=()=>typeof innerWidth=="number"&&innerHeight>0?Math.max(1,Math.pow(1.5/(innerWidth/innerHeight),.8)):1;function yp(i,e){let{model:t,stav:n,nastav:s,akce:a}=e,o=s(i.stav);if(i.zapas){let r=Mo(i,t);r&&a&&a.prelet&&a.prelet({x:r.x,y:r.y},{vzd:Math.round(Math.max(1500,(r.polomer||520)*4.6)*P_())});return}if(!o.has("usek")&&!o.has("ulice")&&a&&a.prelet){let r=t.vyber(n);r&&r.jeUsek&&n.usek>=0?a.prelet({useky:[n.usek]},{vzd:1100}):r&&a.prelet(r)}}var _o=40,hp=i=>{i&&typeof i.celeMesto=="function"&&i.celeMesto()},pp=i=>gp.find(e=>e.id===i);function I_(i){let{model:e}=i,t=pp("listopadu"),n=pp("hokej"),s=bo(t,e),a=Mo(n,e),o=21.5;return[{od:0,jmeno:"Naplno",dovetek:"tak se svítí bez regulace",proved:()=>{i.nastav({pohled:"mapa",ulice:null,usek:-1,senzor:null,den:"pracovni",rezim:"naplno",cas:23,hraje:!1,vrstvy:{jistota:!1}}),hp(i.akce)}},{od:5,jmeno:"Plán města",dovetek:"tlumí podle hodin",proved:()=>i.nastav({rezim:"plan",cas:23,hraje:!1})},{od:11,jmeno:"Podle provozu",dovetek:"náš rozpis spočítaný z dat",proved:()=>i.nastav({rezim:"provoz",cas:17,rychlost:1,hraje:!0})},s&&{od:21,jmeno:s.nadpis,dovetek:"rozpis pro lampy",proved:()=>i.nastav({...t.stav})},a&&{od:29,jmeno:"Večer hokeje",dovetek:a.misto,proved:()=>yp(n,i)},{od:36,jmeno:"Celé město",dovetek:"podle provozu",proved:()=>{i.nastav({pohled:"mapa",ulice:null,usek:-1,senzor:null,den:"pracovni",rezim:"provoz",cas:o,hraje:!1}),hp(i.akce)}}].filter(Boolean)}var _i=null,xp=new Set,ou=(i,e)=>xp.forEach(t=>{try{t(i,e)}catch(n){console.error(n)}}),fp=["pointerdown","touchstart","wheel","keydown"],L_=/^(Tab|Shift|Control|Alt|Meta|CapsLock)$/;function mp(i){i.type==="keydown"&&L_.test(i.key)||(i.type==="keydown"&&(i.key===" "||i.key==="Escape")&&i.preventDefault(),ir(i))}var D_=i=>!!(i&&i.target&&typeof i.target.closest=="function"&&i.target.closest(".ca-hraj"))&&!(i.type==="keydown"&&(i.key===" "||i.key==="Escape")),xo=i=>ir(i);function vp(){let i=_i;if(!i)return;let e=(performance.now()-i.zacatek)/1e3;if(e>=_o){F_();return}let t=i.kroky.length-1;for(;t>0&&i.kroky[t].od>e;)t--;if(t!==i.krok){i.krok=t;try{i.kroky[t].proved()}catch(n){console.error(n)}_i===i&&ou("krok")}}function U_(i){_i&&ir();let e=I_(i),t=_i={app:i,kroky:e,krok:-1,zacatek:performance.now(),casovac:0,puvodniRychlost:i.stav.rychlost,redukce:z_(),odeber:null};return fp.forEach(n=>addEventListener(n,mp,{capture:!0,passive:n!=="keydown"})),addEventListener("hashchange",xo),addEventListener("popstate",xo),t.odeber=()=>{fp.forEach(n=>removeEventListener(n,mp,{capture:!0})),removeEventListener("hashchange",xo),removeEventListener("popstate",xo)},ou("start"),vp(),_i===t&&(t.casovac=setInterval(vp,100)),!0}function ir(i){let e=_i;if(!e)return!1;_i=null,clearInterval(e.casovac),e.odeber();let t={rychlost:e.puvodniRychlost};return D_(i)||(t.hraje=!1),e.app.nastav(t),ou("stop",i&&typeof Node<"u"&&i.target instanceof Node?i:null),!0}var F_=()=>{ir()};function Pn(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.textContent=t),n}function _p(i,e){let{model:t,stav:n,pri:s}=e,a=Pn("div","pv-radek"),o=Pn("div","pv-volby");o.append(Pn("span","ap-popisek pv-zkuste","Zkuste"));let r=[];gp.forEach(b=>{if(!C_(b,t))return;let M=Pn("button","ap-tlacitko ap-male pv-kapsle",R_(b,t));if(M.type="button",M.setAttribute("aria-pressed","false"),b.zapas){let C=Mo(b,t);M.title=C.misto+" · začátek "+si(b.zapas.zacatek)}else{let C=bo(b,t);M.title=C.nadpis+" "+si(b.stav.cas)+" · "+C.popis}M.addEventListener("click",()=>yp(b,e)),o.append(M),r.push([b,M])});let l=Pn("div","pv-prubeh"),c=Pn("p","pv-text");c.setAttribute("aria-live","polite");let d=Pn("span","pv-jmeno"),p=Pn("span","pv-dovetek");c.append(d,p);let f=Pn("div","pv-linka"),v=Pn("i");f.setAttribute("aria-hidden","true"),f.append(v),l.append(c,f);let y=Pn("div","pv-misto");y.append(o,l);let _=Pn("button","ap-tlacitko ap-male pv-kapsle pv-ukazka");_.type="button",_.innerHTML=dp.hraj.replace("<svg ",'<svg class="pv-ikona-hraj" ')+dp.stuj.replace("<svg ",'<svg class="pv-ikona-stuj" ');let m=Pn("span","pv-stitky");m.append(Pn("span","pv-spustit","Ukázka"),Pn("span","pv-zastavit","Zastavit")),_.append(m),_.title="Čtyřicet vteřin, které se odehrají samy. Ukázku zastaví jakýkoli klik nebo klávesa.",a.append(y,_),i.replaceChildren(a);let h=matchMedia("(max-width: 640px)"),k=()=>[...r.map(b=>b[1]),_,l].forEach(b=>b.classList.toggle("ap-plovouci",!h.matches));h.addEventListener("change",k),k();let z=["ulice","usek","den","sport","zacatek","pohled"];function w(){r.forEach(([b,M])=>M.setAttribute("aria-pressed",b.plati(n)?"true":"false")),a.classList.toggle("pv-skryto",n.pohled!=="mapa")}s((b,M)=>{z.some(C=>M.has(C))&&w()}),w();let H=null,D=b=>{b!==H&&(H=null)};_.addEventListener("pointerdown",D),_.addEventListener("keydown",D),_.addEventListener("click",()=>{if(H){H=null;return}_i?ir():U_(e)});function P(b){let M=Math.min(1,(performance.now()-b.zacatek)/1e3/_o);if(v.style.transition="none",b.redukce){v.style.transform=`scaleX(${(b.kroky[Math.max(0,b.krok)].od/_o).toFixed(4)})`;return}v.style.transform=`scaleX(${M.toFixed(4)})`,v.getBoundingClientRect(),v.style.transition=`transform ${(_o*(1-M)).toFixed(2)}s linear`,v.style.transform="scaleX(1)"}function I(b,M){let C=_i;if(a.classList.toggle("pv-bezi",!!C),!C){M&&_.contains(M.target)&&(H=M),v.style.transition="none",v.style.transform="scaleX(0)";return}let B=C.kroky[Math.max(0,C.krok)],N=B&&B.dovetek?" · "+B.dovetek:"";B&&(d.textContent!==B.jmeno||p.textContent!==N)&&(d.textContent=B.jmeno,p.textContent=N,b==="krok"&&!C.redukce&&c.animate&&c.animate([{opacity:0},{opacity:1}],{duration:240,easing:"ease-out"})),(b==="start"||C.redukce)&&P(C)}return xp.add(I),I(_i?"start":"stop"),{radek:a,obnov:w}}var Mp={detail:Rh,rozpis:Dh,model:Hh,mesto:Zh,pravidlo:ip,prouzek:sp,oprojektu:cp,zapas:Jh,predvolby:_p},So="ap-panel ap-vyjizdi-vlevo ok-pohled",ko={rozpis:{nazev:"Rozpis pro lampy",tridy:"ap-panel ap-plny ap-vyjizdi-vlevo ok-pohled"},model:{nazev:"Model",tridy:So},mesto:{nazev:"Město",tridy:So},pravidlo:{nazev:"Pravidlo",tridy:So,odkazem:!0},oprojektu:{nazev:"O projektu",tridy:So,odkazem:!0}},N_=location.hash.replace(/^#/,"")==="";Do();var zo=window.MAPA,O_=window.DATA,Zn=document.getElementById("appka"),Ps=La(zo,O_);Ps.nastav({kapacita:ft.kapacita,rezerva:ft.rezerva,norma:ft.norma});Mn({cas:hi(ft.cas),hraje:!1});var lu=null;ft.ulice&&!Ps.najdiUlici(ft.ulice)&&(lu=ft.ulice,Mn({ulice:null}));ft.usek>=Ps.useky.length&&Mn({usek:-1});var Co={prelet(){},celeMesto(){},stahni:zu},ts={model:Ps,stav:ft,nastav:Mn,pri:ns,akce:Co},vn=null,es=null,ni=null,xn=null,Ao=!1;ns((i,e)=>{(e.has("kapacita")||e.has("rezerva")||e.has("norma"))&&(Ps.nastav({kapacita:i.kapacita,rezerva:i.rezerva,norma:i.norma}),vn&&vn.obnov(),es&&es.obnov(),ni&&ni.obnov())});var Ra=()=>Vs(Ps,ft);function rr(i,e){if(!Mp[i])return!1;try{return Mp[i](e,ts),!0}catch(t){return console.error("část "+i+" se nepřipojila",t),e.textContent="",!1}}var mu=F("div",{class:"ma-mapa"}),sr=F("div",{class:"ok-vrstva ma-rozhrani"});Zn.append(mu,F("div",{class:"ma-zastin","aria-hidden":"true"}),sr);vn=Mh(mu,ts,{MAPA:zo});Co.prelet=vn.prelet;Co.celeMesto=()=>vn.celeMesto();es=Eh(ts);var Eo=F("div",{class:"ma-hledani",role:"search"}),Pa=wh(Eo,ts),bi=Ah(ts,{MAPA:zo});ni=bh(ts,vn,{MAPA:zo});vn.casPodle(bi.tok);var Bn=F("aside",{id:"ap-detail","aria-label":"Detail ulice"});rr("detail",Bn)||Ch(Bn,ts);var Mi={},ar={};Object.entries(ko).forEach(([i,e])=>{let t=Mi[i]=F("section",{id:"ap-pohled-"+i,"aria-label":e.nazev});if(ar[i]=rr(i,t),ar[i])return;let n=F("button",{class:"ap-ikona ap-kulata",type:"button","aria-label":"Zavřít",title:"Zavřít (Esc)",html:Gt.krizek,onclick:()=>Mn({pohled:"mapa"})});t.append(F("div",{class:"ap-panel-hlava"},F("h2",{class:"ap-nadpis",text:e.nazev}),n),F("div",{class:"ap-panel-telo"},F("p",{class:"ma-zastupka",text:"Tahle část se sem teprve připojí."})))});var Rs=F("section",{id:"ap-zapas","aria-label":"Večer zápasu"}),B_=rr("zapas",Rs),Ap=F("nav",{id:"ap-predvolby","aria-label":"Zkuste"});rr("predvolby",Ap);var cu=F("div",{id:"ap-prouzek"});rr("prouzek",cu);var uu=Object.entries(ko).filter(([i,e])=>e.odkazem&&ar[i]),kp=F("nav",{class:"ma-odkazy-pata","aria-label":"Další"},...uu.map(([i,e])=>F("button",{type:"button",text:e.nazev,onclick:()=>Mn({pohled:ft.pohled===i?"mapa":i})}))),bp=F("div",{class:"ma-vlevo-nahore"}),wo=F("div",{class:"ma-vpravo-nahore"}),du=F("div",{class:"ma-vrstvy"}),Sp=F("div",{class:"ma-vlevo-dole"},du),Ep=F("div",{class:"ma-pata"}),wp=F("div",{class:"ma-vpravo-dole"}),hu=F("footer",{class:"ap-panel ca-lista","aria-label":"Čas noci"}),rn=Sh(()=>{gu(),Ro()}),V_=F("ul",{class:"ap-seznam ma-odkazy","aria-label":"Pohledy"});Object.entries(ko).filter(([i,e])=>!e.odkazem||ar[i]).forEach(([i,e])=>{let t=F("button",{type:"button",onclick:()=>Mn({pohled:i})},F("span",{text:e.nazev}));t.insertAdjacentHTML("beforeend",Gt.sipka),V_.append(F("li",{},t))});var Wb=F("section",{class:"ap-sekce ma-noc"},F("h3",{class:"ap-sekce-nadpis",text:"Noc"})),Tp=F("section",{class:"ap-sekce"},F("h3",{class:"ap-sekce-nadpis",text:"Co znamená světlo"})),zp=F("div",{class:"ap-panel-telo"}),Cp=F("div",{class:"ok-obsah ma-domov"},zp),pu=matchMedia("(max-width: 640px), (max-height: 500px)"),Rp=matchMedia("(max-height: 500px) and (min-width: 641px)"),To=!1;function vu(){if(To=Rp.matches,Zn.classList.toggle("ma-nalezato",To),rn.pevny(To),xn===pu.matches){fu();return}if(xn=pu.matches,Zn.classList.toggle("ma-telefon",xn),[Bn,Rs,...Object.values(Mi)].forEach(i=>{i.hidden=!1}),xn){Bn.className="ok-obsah de-detail",Object.values(Mi).forEach(e=>{e.className="ok-obsah"}),Rs.className="ok-karta",wo.replaceChildren(es.rezimy),ft.rezim!=="provoz"&&Mn({rezim:"provoz"}),Tp.append(ni.legenda);let i=ar.oprojektu?F("button",{type:"button",class:"ma-o-projektu",text:"O projektu",onclick:()=>Mn({pohled:"oprojektu"})}):null;zp.replaceChildren(F("p",{class:"ma-domov-veta",text:"Klepněte na ulici v mapě, nebo ji najděte nahoře. Ukážeme, kolik tudy jezdí aut a na kolik můžou lampy v noci svítit."}),Tp,...i?[i]:[]),rn.el.replaceChildren(rn.uchop,bi.rada,Eo,Bn,...Object.values(Mi),Cp,ni.zdroj),sr.replaceChildren(cu,...vn.jeWebGL?[ni.sloupek]:[],rn.el)}else Bn.className="ap-panel ap-vyjizdi-vpravo de-detail",Object.entries(ko).forEach(([i,e])=>{Mi[i].className=e.tridy}),Rs.className="ap-panel ap-vyjizdi-dole ok-karta",bp.replaceChildren(es.znacka,Eo),wo.replaceChildren(es.rezimy,es.rozdil),hu.replaceChildren(bi.rada,bi.volby),du.replaceChildren(ni.panel,ni.tlacitko),Sp.replaceChildren(du,bi.ted),Ep.replaceChildren(ni.legenda,kp,ni.zdroj),wp.replaceChildren(...vn.jeWebGL?[ni.sloupek]:[],Ep),sr.replaceChildren(bp,es.pohledy,Ap,cu,wo,Rs,...Object.values(Mi),Bn,Sp,wp,hu);Eo.firstChild.classList.toggle("ap-plovouci",!xn),ni.otevri(!1),fu()}function fu(i){if(xn===null)return;let e=!!Ra(),t=B_&&ft.den==="zapas";if(Zn.classList.toggle("ma-s-detailem",e),Zn.dataset.pohled=ft.pohled,Zn.dataset.rezim=ft.rezim,Zn.dataset.den=ft.den,xn?(Bn.hidden=!e,Cp.hidden=e||ft.pohled!=="mapa",Rs.hidden=!t,Object.entries(Mi).forEach(([n,s])=>{s.hidden=e||ft.pohled!==n}),i&&(i.has("ulice")||i.has("usek")||i.has("pohled"))&&rn.nastav(e?"stredni":ft.pohled!=="mapa"?"velka":"mala")):(Bn.classList.toggle("je-otevreny",e),Rs.classList.toggle("je-otevreny",t),Object.entries(Mi).forEach(([n,s])=>s.classList.toggle("je-otevreny",ft.pohled===n))),kp.querySelectorAll("button").forEach((n,s)=>n.setAttribute("aria-pressed",uu[s]&&uu[s][0]===ft.pohled?"true":"false")),i&&(i.has("ulice")||i.has("usek"))){let n=e&&Bn.querySelector(".ap-nadpis");if(n&&!Bn.contains(document.activeElement))n.hasAttribute("tabindex")||n.setAttribute("tabindex","-1"),n.focus({preventScroll:!0});else if(!e&&(Bn.contains(document.activeElement)||document.activeElement===document.body)){let s=mu.querySelector("canvas");s&&s.focus({preventScroll:!0})}}gu()}function gu(){if(xn===null)return;let i=Zn.clientWidth,e=r=>r.getBoundingClientRect().width;if(xn){let r=Math.max(wo.getBoundingClientRect().bottom,0)+8;To?vn.vlozky({vlevo:e(rn.el),vpravo:0,nahore:r,dole:0}):vn.vlozky({vlevo:0,vpravo:0,nahore:r,dole:Math.min(rn.vyska(rn.zarazka()),rn.vyska("stredni"))});return}let t=e(sr)/(sr.offsetWidth||1)||1,n=Bn.classList.contains("je-otevreny"),s=ft.pohled!=="mapa"&&Mi[ft.pohled]?e(Mi[ft.pohled])+32*t:0,a=n?e(Bn)+32*t:0,o=Zn.clientHeight-hu.getBoundingClientRect().top+12*t;vn.vlozky({vlevo:Math.min(s,Math.max(0,i-a-240)),vpravo:a,nahore:72*t,dole:o})}ns((i,e)=>{(e.has("ulice")||e.has("usek")||e.has("pohled")||e.has("rezim")||e.has("den"))&&fu(e)});pu.addEventListener("change",vu);Rp.addEventListener("change",vu);new ResizeObserver(gu).observe(Zn);vu();Pa.pole.addEventListener("focus",()=>{xn&&rn.nastav("velka")});Co.hledej=()=>{xn&&(rn.nastav("velka"),Zn.classList.add("ma-hleda")),Pa.zamer()};Pa.pole.addEventListener("blur",()=>setTimeout(()=>Zn.classList.remove("ma-hleda"),150));ns((i,e)=>{(e.has("ulice")||e.has("usek"))&&Zn.classList.remove("ma-hleda")});Pa.pole.addEventListener("blur",()=>{xn&&!Ra()&&ft.pohled==="mapa"&&rn.nastav("mala")});function Pp(i){Pa.predvypln(i,!xn),xn&&rn.nastav("velka")}lu&&Pp(lu);ns((i,e)=>{if(e.has("ulice")&&i.ulice&&!Ps.najdiUlici(i.ulice)){let t=i.ulice;Mn({ulice:null}),Pp(t)}});xn&&(Ra()||ft.pohled!=="mapa")&&(rn.el.style.transition="none",rn.nastav(Ra()?"stredni":"velka"),requestAnimationFrame(()=>requestAnimationFrame(()=>{rn.el.style.transition=""})));vn.kVyberu(!0);var H_=i=>i instanceof HTMLElement&&(i.isContentEditable||i.tagName==="TEXTAREA"||i.tagName==="SELECT"||i.tagName==="INPUT"&&!/^(checkbox|radio|range|button)$/.test(i.type)),G_=i=>i instanceof HTMLElement&&!!i.closest('button, a[href], input, summary, [role="button"], [role="option"]');function Ip(){if(ft.senzor)Mn({senzor:null});else if(Ra())Mn({ulice:null,usek:-1});else if(ft.pohled!=="mapa")Mn({pohled:"mapa"});else if(xn&&rn.zarazka()!=="mala")rn.nastav("mala");else return!1;return!0}function j_(){return!!(ft.senzor||Ra()||ft.pohled!=="mapa"||xn&&rn.zarazka()!=="mala")}addEventListener("keydown",i=>{if(i.defaultPrevented||i.ctrlKey||i.metaKey||i.altKey)return;let e=i.target;if(i.key==="Escape"){Ip()&&i.preventDefault();return}if(!H_(e))if(i.key===" "){if(G_(e)&&e.matches(":focus-visible"))return;i.preventDefault(),bi.prepni()}else i.key==="ArrowLeft"||i.key==="ArrowRight"?(i.preventDefault(),bi.posun((i.key==="ArrowRight"?1:-1)*(i.shiftKey?1:.25))):/^[1-4]$/.test(i.key)?Mn({rezim:Lo[+i.key-1]}):i.key==="/"?(i.preventDefault(),Pa.zamer()):(i.key==="+"||i.key==="-")&&vn.priblizit(i.key==="-"?1/.7:.7)});function Ro(){if(!(!j_()||Ao))try{history.replaceState({ma:"zaklad"},""),history.pushState({ma:"karta"},""),Ao=!0}catch{}}addEventListener("popstate",i=>{if(!(!Ao||!(i.state&&i.state.ma==="zaklad"))){Ao=!1,Ip();try{history.replaceState(null,"",is()||location.pathname+location.search)}catch{}Ro()}});ns(Ro);Ro();N_&&vn.jeWebGL&&(vn.uvod(),bi.uvod());var W_=i=>{if(i.type==="keydown"&&/^(Tab|Shift|Control|Alt|Meta|CapsLock)$/.test(i.key))return;let e=i.target instanceof Element?i.target:null;bi.ukonciUvod(i.type==="keydown"&&i.key===" "||i.type!=="keydown"&&!!e&&!!e.closest(".ca-hraj")),e&&e.closest(".ma-platno")||vn.sahl()};["pointerdown","touchstart","wheel","keydown"].forEach(i=>addEventListener(i,W_,{capture:!0,passive:!0}));document.documentElement.dataset.pripraveno="1";window.__appka={app:ts,mapa:vn,cas:bi,list:rn};})();
