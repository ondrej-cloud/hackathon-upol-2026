(()=>{var Lp=Object.defineProperty;var Dp=(i,e)=>{for(var t in e)Lp(i,t,{get:e[t],enumerable:!0})};(function(){if(!(typeof document>"u")){var i=document.documentElement,e=/[?&]pismo=inter\b/.test(location.search),t='"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif';if(e){i.style.setProperty("--pismo",t),i.style.setProperty("--pismo-velke",t),i.dataset.pismo="inter";return}var n=!1;try{var s=document.createElement("canvas").getContext("2d"),r="Světlo na míru 13 362 gqfi";s.font="72px monospace";var o=s.measureText(r).width;s.font='72px -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", monospace',n=Math.abs(s.measureText(r).width-o)>1}catch{}var a=/Mac|iPhone|iPad|iPod/.test(navigator.platform||"")||/Macintosh|iPhone|iPad/.test(navigator.userAgent||"");i.dataset.pismo=n?a?"sf":"sf-mistni":"inter"}})();var Io=["naplno","plan","provoz","rozdil"],Up=["pracovni","vikend","zapas"],Np=["mapa","rozpis","model","mesto","pravidlo","oprojektu"],Fp=["hokej","fotbal"],Ps=["senzory","planovane","jistota","budovy","mista"],yn=Object.freeze({cas:21.5,hraje:!1,rychlost:1,den:"pracovni",sport:"hokej",zacatek:18,rezim:"provoz",pohled:"mapa",ulice:null,usek:-1,senzor:null,vrstvy:Object.freeze({senzory:!1,planovane:!1,jistota:!1,budovy:!0,mista:!1}),kapacita:900,rezerva:20,norma:!1}),ft={...yn,vrstvy:{...yn.vrstvy}},Ro=new Set,aa=(i,e,t)=>Math.max(e,Math.min(t,i)),hi=(i=ft.cas)=>(i%24+24)%24,Is=()=>ft.kapacita!==yn.kapacita||ft.rezerva!==yn.rezerva||ft.norma!==yn.norma;function Op(i,e){switch(i){case"cas":return isFinite(e)?aa(+e,15,33):ft.cas;case"rychlost":return[1,2,4].includes(+e)?+e:1;case"den":return Up.includes(e)?e:ft.den;case"sport":return Fp.includes(e)?e:ft.sport;case"zacatek":return isFinite(e)?aa(Math.round(+e*2)/2,12,22):ft.zacatek;case"rezim":return Io.includes(e)?e:ft.rezim;case"pohled":return Np.includes(e)?e:ft.pohled;case"ulice":case"senzor":return e?String(e):null;case"usek":return Number.isInteger(+e)?+e:-1;case"kapacita":return isFinite(e)?aa(Math.round(+e/50)*50,600,1800):ft.kapacita;case"rezerva":return isFinite(e)?aa(Math.round(+e),0,40):ft.rezerva;case"hraje":case"norma":return!!e;case"vrstvy":{let t={...ft.vrstvy};return Ps.forEach(n=>{e&&n in e&&(t[n]=!!e[n])}),t}default:return}}function In(i){let e=new Set;for(let t of Object.keys(i||{})){let n=Op(t,i[t]);if(n===void 0)continue;(t==="vrstvy"?Ps.every(r=>n[r]===ft.vrstvy[r]):n===ft[t])||(ft[t]=n,e.add(t))}return e.size&&(Ro.forEach(t=>{try{t(ft,e)}catch(n){console.error(n)}}),Vp()),e}function Ls(i){return Ro.add(i),()=>Ro.delete(i)}var Bp=["ulice","usek","senzor","cas","rezim","den","sport","zacatek","pohled","kapacita","rezerva","norma"],_u=0,Po=!1;function ts(){let i=[];Bp.forEach(t=>{let n=ft[t];n===yn[t]||n===null||t==="usek"&&(n<0||ft.ulice)||(t==="sport"||t==="zacatek")&&ft.den!=="zapas"||i.push(t+"="+encodeURIComponent(t==="cas"?Math.round(n*100)/100:t==="norma"?1:n))});let e=Ps.filter(t=>ft.vrstvy[t]!==yn.vrstvy[t]).map(t=>(ft.vrstvy[t]?"":"-")+t);return e.length&&i.push("vrstvy="+e.join(",")),i.length?"#"+i.join("&"):""}function Vp(){typeof history>"u"||(clearTimeout(_u),_u=setTimeout(()=>{let i=ts();i!==location.hash&&(Po=!0,history.replaceState(null,"",i||location.pathname+location.search),Po=!1)},ft.hraje?600:180))}function Lo(){if(typeof location>"u")return;let i={};new URLSearchParams(location.hash.replace(/^#/,"")).forEach((e,t)=>{if(t==="vrstvy"){let n={};e.split(",").forEach(s=>{s&&(n[s.replace(/^-/,"")]=!s.startsWith("-"))}),i.vrstvy=n}else t==="norma"?i.norma=e==="1"||e==="true":["cas","usek","zacatek","kapacita","rezerva"].includes(t)?i[t]=parseFloat(e):i[t]=e}),In(i)}typeof addEventListener<"u"&&addEventListener("hashchange",()=>{Po||Lo()});var Hp=i=>i<=2?0:i===3?1:2,Mu=i=>(i||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");function Gp(i,e,t){let n=1/0;for(let s=0;s<i.length;s+=2)n=Math.min(n,Math.hypot(i[s]-e,i[s+1]-t));return n}function bu(i,e,t){let n=e&&e.ulice||[],s=[];i.senzory.forEach(l=>{if(l.profil_id==null)return;let c=n.find(p=>p.profil_id===l.profil_id);if(!c)return;let d=c.aut_za_hodinu.reduce((p,f)=>p+f,0);d>0&&s.push({x:l.x,y:l.y,klic:Mu(c.ulice),tvar:c.aut_za_hodinu.map(p=>p/d),ulice:c})});let r=i.useky.map((l,c)=>{let[d,p,f,v,y,_,m]=l,h=Hp(d),k=i.jmena[v]||"",z=0;for(let C=2;C<m.length;C+=2)z+=Math.hypot(m[C]-m[C-2],m[C+1]-m[C-1]);let w=m[0],H=m[1],L=0;for(let C=2;C<m.length;C+=2){let O=Math.hypot(m[C]-m[C-2],m[C+1]-m[C-1]);if(L+O>=z/2&&O>0){let N=(z/2-L)/O;w=m[C-2]+N*(m[C]-m[C-2]),H=m[C-1]+N*(m[C+1]-m[C-1]);break}L+=O}let P=i.prubeh_dne[h],D=null;if(_===1&&k){let C=Mu(k),O=700;s.forEach(N=>{if(N.klic!==C)return;let K=Gp(m,N.x,N.y);K<O&&(O=K,D=N)}),D&&(P=D.tvar)}let b=p||2,M=P.map(C=>y*C);return{i:c,t:d,druh:h,pruhy:b,jedn:f,jm:v,jmeno:k,aut:y,zdroj:_,body:m,delka:z,cx:w,cy:H,tvar:P,profil:D,hod:M,plan:t.rozpisPlan(M,b),prov:t.rozpisProvoz(M,b),intenzita:t.trida(M,b)}}),o=r.length,a=new Uint8Array(24*o*4);return r.forEach((l,c)=>{for(let d=0;d<24;d++){let p=(c*24+d)*4;a[p]=Math.round(l.plan[d]*2.55),a[p+1]=Math.round(l.prov[d]*2.55),a[p+2]=0,a[p+3]=255}}),{useky:r,rozpis:a,profily:s,N:o}}function Su(i,e=60){let t=new Map,n=(s,r,o)=>{let a=s+","+r,l=t.get(a);l||t.set(a,l=[]),l.push(o)};return i.forEach(s=>{let r=s.body;for(let o=2;o<r.length;o+=2){let a=r[o-2],l=r[o-1],c=r[o],d=r[o+1],p=Math.floor(Math.min(a,c)/e),f=Math.floor(Math.max(a,c)/e),v=Math.floor(Math.min(l,d)/e),y=Math.floor(Math.max(l,d)/e);for(let _=p;_<=f;_++)for(let m=v;m<=y;m++)n(_,m,[s.i,a,l,c,d])}}),function(r,o,a,l){let c=Math.floor((r-a)/e),d=Math.floor((r+a)/e),p=Math.floor((o-a)/e),f=Math.floor((o+a)/e),v=-1,y=a;for(let _=c;_<=d;_++)for(let m=p;m<=f;m++){let h=t.get(_+","+m);if(h)for(let[k,z,w,H,L]of h){if(l&&!l(k))continue;let P=H-z,D=L-w,b=P*P+D*D,M=b>0?Math.max(0,Math.min(1,((r-z)*P+(o-w)*D)/b)):0,C=Math.hypot(r-z-M*P,o-w-M*D);C<y&&(y=C,v=k)}}return v}}var Si=Object.freeze({kapacita:900,rezerva:20,norma:!1}),Eu=[100,75,50],pi=16.25,ns=7.25,oa=i=>(i=(i%24+24)%24,i>=pi||i<ns),jp=i=>i>=5&&i<22?100:i===22||i===23||i===4?75:50,Wp=i=>i>=5&&i<23?100:75,Tu=(i,e)=>i>0&&(e?i>=2:i>=4),wu=(i,e,t)=>Math.max(e,Math.min(t,i));function Do(i={}){let e={...Si};return isFinite(i.kapacita)&&i.kapacita!==null&&i.kapacita!==""&&(e.kapacita=wu(Math.round(+i.kapacita/50)*50,600,1800)),isFinite(i.rezerva)&&i.rezerva!==null&&i.rezerva!==""&&(e.rezerva=wu(Math.round(+i.rezerva),0,40)),i.norma!==void 0&&(e.norma=!!i.norma),e}function Uo(i){let{kapacita:e,rezerva:t,norma:n}=Do(i),s=e,r=1+t/100,o=.45,a=.15,l=f=>n&&f?[.65,.35]:[o,a],c=f=>s*Math.max(2,f||2),d=(f,v,y)=>{let _=f/c(v),m=n&&y;return _>(m?.65:o)?2:_>(m?.35:a)?1:0},p=(f,v,y)=>d(Math.max.apply(null,f),v,y);return{kapacita:e,rezerva:t,norma:n,KAP:s,REZERVA:r,VYSOKA:o,NIZKA:a,ZAPAD:pi,VYCHOD:ns,UROVNE:Eu,vychozi:e===Si.kapacita&&t===Si.rezerva&&n===Si.norma,stupen:d,trida:p,kapacitaUlice:c,sviti:oa,nazevTridy:f=>["nízká","střední","vysoká"][f],hranice:(f,v)=>{let[y,_]=l(v);return{vysoka:y*c(f),nizka:_*c(f)}},rozpisPlan:(f,v,y,_)=>(y=y??p(f,v,_),f.map((m,h)=>y===2?jp(h):y===1?Wp(h):100)),rozpisProvoz:(f,v,y,_)=>(y=y??p(f,v,_),f.map(m=>Eu[Math.max(0,Math.min(2,y-d(m*r,v,_)))]))}}var xn={};Dp(xn,{DRUH:()=>Ds,INTENZITA:()=>Ei,JISTOTA:()=>la,MINUS:()=>is,NBSP:()=>At,ZDROJ:()=>Us,ZDROJ_KRATCE:()=>No,auta:()=>Ot,cas:()=>zt,cislo:()=>Je,datum:()=>Ns,delka:()=>ii,esc:()=>Oo,hodin:()=>Fo,klic:()=>on,km:()=>Bt,mnozne:()=>rs,nazevMista:()=>si,procenta:()=>tn,rozsah:()=>fi,rozsahCasu:()=>ss,uspora:()=>dn,vCas:()=>mi,zaokrouhli:()=>Kn});var Kn=i=>i>=1e3?Math.round(i/100)*100:i>=100?Math.round(i/10)*10:Math.round(i);var J_=Array.from({length:24},(i,e)=>(e+12)%24);var At=" ",is="−",Ds=["místní","sběrná","hlavní"],Ei=["nízká","střední","vysoká"],Us=["odhad modelu","měřeno městským senzorem","měření a odhad","sčítání ŘSD 2025"],No=["odhad","měřeno","směs","ŘSD"],la={spolehlivy:"stejný v celém pásmu",nejisty:"závisí na přesném čísle"};function Je(i,e=0){if(i==null||!isFinite(i))return"–";let t=Math.abs(i).toFixed(e),n=i<0&&+t!=0,[s,r]=t.split(".");return(n?is:"")+s.replace(/\B(?=(\d{3})+(?!\d))/g,At)+(r?","+r:"")}var Ot=i=>Je(Kn(i)),fi=(i,e)=>Ot(i)+"–"+Ot(e),tn=(i,e=0)=>Je(i,e)+At+"%";function dn(i,e=0){let t=Number(Math.abs(i).toFixed(e));return(t===0?"":i>0?is:"+")+Je(t,e)+At+"%"}function zt(i){let e=Math.round((i%24+24)%24*60)%1440;return Math.floor(e/60)+":"+String(e%60).padStart(2,"0")}function mi(i){let e=Math.round((i%24+24)%24*60)%1440,t=Math.floor(e/60);return e===0?"o půlnoci":([2,3,4,12,13,14,20,21,22,23].includes(t)?"ve":"v")+At+zt(i)}var ss=(i,e)=>zt(i)+"–"+zt(e);function ii(i){return i<1e3?Je(Math.max(10,Math.round(i/10)*10))+At+"m":Bt(i/1e3)}var Bt=i=>(Math.abs(i)<10?Je(i,1):Je(i))+At+"km",Fo=i=>Je(Math.round(i))+At+"h",on=i=>(i||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");function rs(i,e,t,n){let s=Math.abs(i);return s===1?e:s>=2&&s<=4?t:n}function si(i){let e=String(i||"").split(",")[0].replace(/_/g," ").trim();return e=e.replace(/^[CK]\d+\s+(ELTODO\s+)?/,"").replace(/^\d+\s+/,"").replace(/^\d+\./,""),e=e.replace(/\.(IN|OUT)$/,"").replace(/\s*\([^)]*$/,""),e=e.replace(/([^\s.]+)\.(?=\S)/g,(t,n)=>/^\d+$/.test(n)||n.length<=3?n+". ":n+" "),e=e.replace(/(\p{L})\d+(?=\s|$)/gu,"$1").replace(/\s+x\s+/g," × ").replace(/\s+-\s+/g," – "),e.replace(/\s+\)/g,")").replace(/\s+/g," ").trim()}var Ns=i=>i.getDate()+"."+At+(i.getMonth()+1)+"."+At+i.getFullYear(),Oo=i=>String(i).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);var as="text/csv;charset=utf-8",ku="application/json;charset=utf-8",Au=["ulice","den","druh","pruhy","aut_za_den","aut_pasmo_od","aut_pasmo_do","zdroj","intenzita","jistota"],Xp=Array.from({length:24},(i,e)=>"h"+String(e).padStart(2,"0")),Zp={ulice:"jméno ulice",den:"pracovní / víkend (víkend a svátek)",druh:"místní / sběrná / hlavní",pruhy:"pruhy nejrušnějšího úseku (v mapě neuvedeno = počítáme 2)",aut_za_den:"aut za pracovní den na nejrušnějším úseku, zaokrouhleno",aut_pasmo_od:"u odhadu: dolní okraj pásma 25–75 %",aut_pasmo_do:"u odhadu: horní okraj pásma 25–75 %",zdroj:"odkud je počet aut",intenzita:"třída ulice podle špičky pracovního dne",jistota:"u odhadu: rozpis stejný v celém pásmu odhadu / závisí na přesném čísle",vykon:"výkon lamp v % po hodinách 0–23 (h00 = 0:00–1:00)"},Yp=i=>{let e=i==null?"":String(i);return/[;"\r\n]/.test(e)?'"'+e.replace(/"/g,'""')+'"':e};function Bo(i){return"\uFEFF"+[Au.concat(Xp).join(";")].concat(i.map(t=>Au.map(n=>Yp(t[n])).concat(t.vykon).join(";"))).join(`\r
`)+`\r
`}function zu(i,e){return JSON.stringify({popis:"Světlo na míru, Hackathon Olomouckého kraje 2026. Rozpis výkonu lamp podle provozu pro každou ulici Olomouce, pracovní den a víkend. Je to návrh pro město, ne řízení lamp. Ulice = všechny úseky stejného jména, rozpis podle nejrušnějšího úseku.",pravidlo:e,vytvoreno:new Date().toISOString().slice(0,10),sloupce:Zp,radky:i})}function Cu(i,e,t=as){if(typeof document>"u"||typeof Blob>"u")return!1;let n=URL.createObjectURL(new Blob([e],{type:t})),s=document.createElement("a");return s.href=n,s.download=i,s.style.display="none",document.body.appendChild(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(n),1e3),!0}var{NBSP:dt}=xn,Vo=520,ca={hokej:"Zimní stadion",fotbal:"Andrův stadion"},qp=150,$p=60,Ru=30,Fs=3e3,ua=Math.floor(pi),Ho=24+ns,Kp=[["pracovni","pracovní"],["vikend","víkend"]],Jp="22."+dt+"11."+dt+"2026",Qp="2026-11-22",Pr="Dálnici spravuje ŘSD, ne město. Rozpis pro ni nedáváme.",da=Object.freeze(new Array(24).fill(0)),wi=i=>i==="vikend",Os=i=>i.reduce((e,t)=>e+t,0),Pu=i=>(i%24+24)%24,Iu=i=>(i-12+24)%24,Fu=/^d\d+(\s+d\d+)*$/i,Ou=/^\d+[a-z]?(\s+\d+[a-z]?)*$/i,Lu=/(^|\s)(tř|nám)\./i,ef=i=>on(String(i).replace(/(^|\s)tř\.\s*/gi,"$1třída ").replace(/(^|\s)nám\.\s*/gi,"$1náměstí ")),tf=i=>Fu.test(i)?i.toUpperCase():Ou.test(i)?"silnice "+i:i.replace(/(^|\s)tř\.\s*/g,"$1třída ").replace(/(^|\s)nám\.(\s|$)/g,"$1náměstí$2").trim(),nf=i=>({2:"dva",3:"tři",4:"čtyři"})[i]||String(i),Du=i=>i.length<=1?i.join(""):i.slice(0,-1).join(", ")+" a "+i[i.length-1],Uu=i=>Je(i,Math.abs(i*10-Math.round(i*10))<1e-9?1:2),Nu=(i,e)=>i===e||String(i).split(",")[0]===String(e).split(",")[0];function sn(i){return i&&i.den==="zapas"?{sport:i.sport==="fotbal"?"fotbal":"hokej",zacatek:isFinite(i.zacatek)?+i.zacatek:18}:null}function os(i,e,t){if(i.length<4)return Math.hypot(i[0]-e,i[1]-t);let n=1/0;for(let s=2;s<i.length;s+=2){let r=i[s-2],o=i[s-1],a=i[s]-r,l=i[s+1]-o,c=a*a+l*l,d=c>0?Math.max(0,Math.min(1,((e-r)*a+(t-o)*l)/c)):0;n=Math.min(n,Math.hypot(e-r-d*a,t-o-d*l))}return n}function sf(i){let e=i.filter(n=>n.jedn),t=n=>Math.atan2(n[n.length-1]-n[1],n[n.length-2]-n[0]);for(let n of e)for(let s of e){if(n===s)continue;let r=Math.atan2(Math.sin(t(n.body)-t(s.body)),Math.cos(t(n.body)-t(s.body)));if(Math.abs(Math.abs(r)-Math.PI)<.5&&os(s.body,n.cx,n.cy)<60)return!0}return!1}function rf(i,e){let t=new Array(24).fill(0);for(let n=Math.floor(i);n<24;n++)t[n]+=n+1-Math.max(n,i);for(let n=0;n<e;n++)t[n]+=Math.min(n+1,e)-n;return t}function Ir(i,e){let t={...Si},n=Uo(t),s=1,o=bu(i,e,n).useky,a=o.length,l=new Map,c=new Map,d=(u,x,E=l)=>(E.has(u)||E.set(u,x()),E.get(u)),p=e.fakta&&e.fakta.plan||null,f=(e.ulice||[]).filter(u=>u.aut_za_hodinu&&u.aut_za_hodinu_vikend),v=new Array(24).fill(0),y=new Array(24).fill(0);f.forEach(u=>{for(let x=0;x<24;x++)v[x]+=u.aut_za_hodinu[x],y[x]+=u.aut_za_hodinu_vikend[x]});let _=v.map((u,x)=>u>0?y[x]/u:1),m="víkend dopočítán podle "+f.length+" měřených ulic",h=e.rok,k=[new Array(24).fill(0),new Array(24).fill(0)],z=0;if(h&&h.zap)for(let u=0;u<h.zap.length;u++){let x=h.typ[u]?1:0,E=(u+1<h.zap.length?h.typ[u+1]:h.typ[u])?1:0;for(let S=Math.floor(h.zap[u]);S<24;S++)k[x][S]+=S+1-Math.max(S,h.zap[u]);for(let S=0;S<h.vyp[u];S++)k[E][S]+=Math.min(S+1,h.vyp[u])-S;z+=24-h.zap[u]+h.vyp[u]}let w=rf(pi,ns),H=Os(w),L=(u,x,E)=>{let S=0,T=0;for(let U=0;U<24;U++)S+=(k[0][U]+k[1][U])*u[U],T+=k[0][U]*x[U]+k[1][U]*E[U];return{plan:100-S/z,provoz:100-T/z}},P=u=>{let x=0;for(let E=0;E<24;E++)x+=w[E]*u[E];return 100-x/H},D=i.mista||{},b={};Object.keys(ca).forEach(u=>{let x=D[ca[u]];x&&(b[u]={x:x[0],y:x[1]})});let M=u=>i.pasmo&&(i.pasmo[u]||i.pasmo[String(u)])||null;o.forEach(u=>{if(u.pruhyMapa=i.useky[u.i][1]||0,u.vice=Tu(u.pruhyMapa,u.jedn),u.dalnice=u.t>=6||Fu.test(u.jmeno),u.profil&&u.profil.ulice&&u.profil.ulice.aut_za_hodinu_vikend){let x=u.profil.ulice,E=Os(x.aut_za_hodinu);u.vikend=x.aut_za_hodinu_vikend.map(S=>u.aut*S/E),u.vikendDopocitan=!1}else u.vikend=u.hod.map((x,E)=>x*_[E]),u.vikendDopocitan=!0;u.stadion={},Object.keys(ca).forEach(x=>{u.stadion[x]=b[x]?os(u.body,b[x].x,b[x].y):1/0}),u.ulice=-1});let C=u=>Math.max(2,u.pruhy||2),O=(u,x)=>x.aut-u.aut||C(u)-C(x)||x.t-u.t||u.jedn-x.jedn||x.pruhyMapa-u.pruhyMapa||x.delka-u.delka||u.i-x.i,N=u=>u>0?u+dt+rs(u,"pruh","pruhy","pruhů"):"počítáme 2"+dt+"pruhy";function K(u,x,E,S){let T=x.map(ct=>o[ct]),U=T.filter(ct=>!ct.dalnice),ae=!U.length,ee=ae?T:U,ce=ee.slice().sort(O)[0],Oe=Os(ee.map(ct=>ct.delka)),qe=!ae&&(ce.zdroj===0||ce.zdroj===2),He=qe?M(ce.druh):null,rt=He?{od:ce.aut*He[1],do:ce.aut*He[2],odSiroke:ce.aut*He[0],doSiroke:ce.aut*He[3]}:null;S===void 0&&(S=!ae&&ee.every(ct=>ct.jedn)&&Math.max(...ee.map(ct=>ct.druh))<2&&!sf(ee));let gt=ee.some(ct=>ct.aut!==ce.aut);return{i:-1,klic:null,klice:[],jmeno:u,bezJmena:!!E,dalnice:ae,silnice:!E&&Ou.test(String(u).replace(/^silnice /,"")),druh:ce.druh,nazevDruhu:Ds[ce.druh],pruhy:ce.pruhy,pruhyZnamy:ce.pruhyMapa>0,delka:Oe,jednosmerna:S,useky:x,hlavni:ce.i,aut:ce.aut,zdroj:ce.zdroj,odhad:qe,ruznyProvoz:gt,pasmo:rt,pasmoKoef:He,texty:{aut:rt?"asi"+dt+Ot(ce.aut)+", nejspíš "+fi(rt.od,rt.do):Ot(ce.aut),autKratce:rt?fi(rt.od,rt.do):Ot(ce.aut),cislo:rt?fi(rt.od,rt.do):Ot(ce.aut),siroke:rt?fi(rt.odSiroke,rt.doSiroke):null,zdroj:Us[ce.zdroj],zdrojKratce:No[ce.zdroj],podleUseku:gt?"podle nejrušnějšího úseku":null,smer:ce.jedn&&ce.zdroj===3?"v jednom směru":null,popis:ae?"dálnice · spravuje ŘSD · "+ii(Oe):[Ds[ce.druh],N(ce.pruhyMapa),ii(Oe)].concat(S?["jednosměrná"]:[]).join(" · ")},trida:0,nazevIntenzity:"",jistota:null,_v:-1,_c:{},_senzory:null}}let ue=new Map;o.forEach(u=>{if(!u.jmeno)return;let x=ef(u.jmeno),E=ue.get(x);E||ue.set(x,E={idx:[],jmena:new Map}),E.idx.push(u.i),E.jmena.set(u.jmeno,(E.jmena.get(u.jmeno)||0)+u.delka)});let G=[...ue.entries()].map(([u,x])=>{let E=[...x.jmena.entries()].sort((T,U)=>Lu.test(T[0])-Lu.test(U[0])||U[1]-T[1])[0][0],S=K(tf(E),x.idx,!1);return S.klic=u,S.klice=[...new Set([u,...[...x.jmena.keys()].map(on)])],S.nazvy=[...x.jmena.keys()],S});G.sort((u,x)=>u.jmeno.localeCompare(x.jmeno,"cs")||u.useky[0]-x.useky[0]);let $=new Map,B=new Int32Array(a).fill(-1);G.forEach((u,x)=>{u.i=x,u.klic||(u.klic="ulice"+x),u.useky.forEach(E=>{B[E]=x,o[E].ulice=x})}),G.forEach(u=>u.klice.forEach(x=>{x&&!$.has(x)&&$.set(x,u)})),G.forEach(u=>$.set(u.klic,u));let Ue=new Map;function re(u){let x=o[u];if(!x)return null;if(!Ue.has(u)){let E=x.ulice>=0?G[x.ulice]:null;Ue.set(u,K(E?E.jmeno:"ulice bez jména",[u],!x.jmeno,E?E.jednosmerna:!1))}return Ae(Ue.get(u))}function Ce(u){return u==null?null:typeof u=="number"?G[u]||null:typeof u=="string"?$.get(u)||null:u&&u.useky&&u.hlavni!==void 0?u:null}let Be=u=>{let x=Ce(u);if(!x)throw new Error("model: neznámá ulice "+u);return Ae(x)},nt=u=>typeof u=="number"?o[u]:u,pe=()=>G.filter(u=>!u.dalnice);function Ae(u){if(u._v===s)return u;u._v=s,u._c={};let x=o[u.hlavni];if(u.trida=x.trida,u.nazevIntenzity=u.dalnice?"":Ei[u.trida],u.pasmoKoef){let E=u.pasmoKoef,S=Math.max(...x.hod),T=n.stupen(S*E[1],x.pruhy,x.vice),U=n.stupen(S*E[2],x.pruhy,x.vice);u.jistota=T===u.trida&&U===u.trida?"spolehlivy":"nejisty"}else u.jistota=null;return u}function we(){for(let u of o){let x=n.trida(u.hod,u.pruhy,u.vice);u.trida=u.intenzita=x,u.plan=n.rozpisPlan(u.hod,u.pruhy,x,u.vice),u.prov=n.rozpisProvoz(u.hod,u.pruhy,x,u.vice),u.provVikend=n.rozpisProvoz(u.vikend,u.pruhy,x,u.vice)}l.clear(),G.forEach(Ae)}we();function De(u){let x=Do({...t,...u||{}});return x.kapacita===t.kapacita&&x.rezerva===t.rezerva&&x.norma===t.norma?!1:(t=x,n=Uo(x),s++,we(),!0)}function Ge(u){if(!u||!b[u.sport]||!isFinite(u.zacatek))return null;let x=+u.zacatek-2,E=+u.zacatek+3,S=new Array(24).fill(!1);for(let ee=0;ee<24;ee++)(ee<E&&ee+1>x||ee+24<E&&ee+25>x)&&(S[ee]=!0);let T=!1;for(let ee=ua;ee<Ho;ee++)S[ee%24]&&(T=!0);let U=Math.floor(x),ae=Math.ceil(E);return{sport:u.sport,zacatek:+u.zacatek,od:x,do:E,hodiny:S,sviti:T,text:ss(Math.max(U,pi),ae%24)}}let Ke=(u,x)=>!u.dalnice&&u.stadion[x]<=Vo,Ve=(u,x)=>u.map((E,S)=>x.hodiny[S]?100:E),it=(u,x)=>{let E=nt(u);return wi(x)?E.vikend:E.hod};function je(u,x,E){let S=nt(u),T=wi(x),U=Ge(E);if(S.dalnice)return{plan:da,provoz:da,trida:S.trida,hod:T?S.vikend:S.hod,zapas:!1,dalnice:!0};let ae=T?S.provVikend:S.prov,ee=!1;return U&&U.sviti&&Ke(S,U.sport)&&(ae=Ve(ae,U),ee=!0),{plan:S.plan,provoz:ae,trida:S.trida,hod:T?S.vikend:S.hod,zapas:ee,dalnice:!1}}function $e(u,x,E){let S=Be(u),T=o[S.hlavni],U=wi(x),ae=Ge(E),ee={trida:T.trida,hod:U?T.vikend:T.hod,hodPracovni:T.hod,usek:T.i};if(S.dalnice)return{...ee,plan:da,provoz:da,vikendDopocitan:!1,vikendText:null,zapas:!1,zapasText:null,dalnice:!0};let ce=U?T.provVikend:T.prov,Oe=!1;return ae&&ae.sviti&&S.useky.some(qe=>Ke(o[qe],ae.sport))&&(ce=Ve(ce,ae),Oe=!0),{...ee,plan:T.plan,provoz:ce,vikendDopocitan:U&&T.vikendDopocitan,vikendText:U&&T.vikendDopocitan?m:null,zapas:Oe,zapasText:Oe?"večer zápasu svítí naplno "+ae.text:null,dalnice:!1}}function j(u,x){let E=Be(u),S=E.pasmoKoef;if(!S)return null;let T=it(E.hlavni,x);return{od:T.map(U=>U*S[1]),do:T.map(U=>U*S[2]),odSiroke:T.map(U=>U*S[0]),doSiroke:T.map(U=>U*S[3])}}function _t(u){let x=o[Be(u).hlavni];return n.hranice(x.pruhy,x.vice)}function ie(u,x){let E=Be(u),S=E.pasmoKoef;if(!S)return null;let T=o[E.hlavni],U=it(T,x),ae=wi(x)?T.provVikend:T.prov,ee=qe=>n.rozpisProvoz(U.map(He=>He*qe),T.pruhy,n.trida(T.hod.map(He=>He*qe),T.pruhy,T.vice),T.vice),ce=ee(S[1]),Oe=ee(S[2]);return ae.map((qe,He)=>qe!==ce[He]||qe!==Oe[He])}function be(u){for(let x=ua;x<Ho;x++)if(u[x%24]<100)return x===ua?pi:x%24;return null}let ze=u=>u===pi?"hned od rozsvícení":"od"+dt+zt(u);function _e(u,x){let E=Ge(x);return d("tex|"+(wi(u)?"v":"p")+"|"+(E?E.sport+E.od:""),()=>{let S=new Uint8Array(24*a*4);for(let T=0;T<a;T++){let U=je(T,u,x);for(let ae=0;ae<24;ae++){let ee=(T*24+ae)*4;S[ee]=Math.round(U.plan[ae]*2.55),S[ee+1]=Math.round(U.provoz[ae]*2.55),S[ee+2]=0,S[ee+3]=255}}return S})}function me(u,x=pi,E=ns){let S=Math.floor(x),T=u[S%24],U=[{cas:x,vykon:T,text:zt(x)+dt+"rozsvítit"+dt+T+dt+"%"}];for(let ae=S+1;ae<E+24;ae++){let ee=ae%24;u[ee]!==T&&(T=u[ee],U.push({cas:ee,vykon:T,text:zt(ee)+dt+"→"+dt+T+dt+"%"}))}return U.push({cas:E,vykon:0,text:zt(E)+dt+"zhasnout"}),U}let A=(u,x,E)=>me(u,x,E).map(S=>S.text).join(" · ");function g(u,x,E){let S=$e(u,x,E);if(S.dalnice)return Pr;if(S.trida===0)return"Tady se nic nemění: i ve špičce tu jezdí málo aut, lampy svítí celou noc naplno.";if(S.zapas)return"Večer zápasu tu lampy svítí naplno "+Ge(E).text+", dokud lidé neodjedou.";let T=be(S.plan),U=be(S.provoz);if(U===null)return"Provoz tu ani v noci neklesne o stupeň, proto podle provozu svítí celou noc naplno. Plán města ubírá "+ze(T)+".";if(T===null)return"Letošní provoz dovoluje ubrat "+ze(U)+".";let ae=Iu(Math.floor(U)),ee=Iu(Math.floor(T));if(ae<ee)return"Letošní provoz dovoluje ubrat "+ze(U)+", plán města ubírá "+ze(T)+".";if(ae>ee)return"Plán města ubírá "+ze(T)+", letošní provoz dovoluje ubrat "+ze(U)+".";let ce=P(S.plan),Oe=P(S.provoz);return Math.abs(ce-Oe)<1e-9?"Letošní provoz vychází stejně jako plán města: ubírá "+ze(U)+".":"Plán města i letošní provoz ubírají "+ze(U)+"; podle provozu se v noci ubere "+(Oe>ce?"víc":"méně")+"."}function I(u,x,E,S){let T=Be(u),U=Pu(x),ae=Math.floor(U);if(T.dalnice)return{hodina:ae,vykon:0,text:Pr,kapacita:null};let ee=$e(T,E,S),ce=o[T.hlavni],Oe=ee.provoz[ae],qe=n.norma&&ce.vice,He=qe?65:45,rt=qe?35:15,gt=n.hranice(ce.pruhy,ce.vice),ct=n.kapacitaUlice(ce.pruhy),V=Math.max(2,ce.pruhy||2),ne="Kapacita "+Je(ct)+dt+"aut za hodinu = "+Je(n.KAP)+" na pruh × "+V+dt+rs(V,"pruh","pruhy","pruhů")+". "+(n.KAP===Si.kapacita?Je(n.KAP)+" je náš předpoklad":Je(n.KAP)+" je vaše nastavení (náš předpoklad je "+Je(Si.kapacita)+")")+", "+(ce.pruhyMapa>=2?"pruhy jsou z OpenStreetMap":ce.pruhyMapa===1?"OpenStreetMap uvádí 1 pruh, počítáme nejméně 2":"OpenStreetMap počet pruhů neuvádí, počítáme 2")+". "+(n.rezerva?"Rezerva "+n.rezerva+dt+"% (× "+Uu(n.REZERVA)+") je "+(n.rezerva===Si.rezerva?"taky náš předpoklad":"vaše nastavení")+".":"Rezervu máte vypnutou.")+(qe?" Vícepruhová silnice: hranice 65 a 35 % kapacity (přepínač normy).":""),se=zt(ae)+" · ";if(!oa(U))return{hodina:ae,vykon:0,text:zt(U)+" · lampy nesvítí, svítí se "+ss(pi,ns)+".",kapacita:ne};let ke=Ge(S);if(ee.zapas&&ke.hodiny[ae])return{hodina:ae,vykon:Oe,kapacita:ne,text:se+"večer zápasu: do "+Vo+dt+"m od stadionu se svítí naplno od 2 hodin před začátkem do 3 hodin po něm ("+ke.text+") → "+Oe+dt+"%."};let Ie=T.odhad,lt=ee.hod[ae],at=lt*n.REZERVA,pt=Ie?"asi ":"",St=wi(E)?"ve špičce pracovního dne":"ve špičce";if(ee.trida===0){let Mt=Math.max(...ce.hod),un=Math.round(Mt)<Math.round(gt.nizka)?Je(Math.round(Mt)):Je(Mt,1);return{hodina:ae,vykon:Oe,kapacita:ne,text:se+"ulice má "+St+" nejvýš "+pt+un+dt+"aut za hodinu, to je pod "+Je(Math.round(gt.nizka))+" ("+rt+dt+"% kapacity) → nízká intenzita → netlumí se → "+Oe+dt+"%."}}let q=n.stupen(at,ce.pruhy,ce.vice),Te=ee.trida-q,Ye=Math.round(lt),vt=Math.round(Ye*n.REZERVA),xt=Math.round(gt.nizka),kt=Math.round(gt.vysoka),mn=q===0?vt<xt:q===1?vt>xt&&vt<=kt:vt>kt,[Yn,qn]=mn?[Je(Ye),Je(vt)]:[Je(lt,1),Je(at,1)],$n=pt+Yn+dt+"aut"+(n.rezerva?" × "+Uu(n.REZERVA)+" = "+pt+qn:""),Jt=q===0?"pod "+Je(Math.round(gt.nizka))+" ("+rt+dt+"% kapacity) → nízká intenzita":q===1?"mezi "+Je(Math.round(gt.nizka))+" a "+Je(Math.round(gt.vysoka))+" ("+rt+"–"+He+dt+"% kapacity) → střední intenzita":"nad "+Je(Math.round(gt.vysoka))+" ("+He+dt+"% kapacity) → vysoká intenzita",an=Te>=2?"o dva stupně níž":Te===1?"o stupeň níž":"naplno";return{hodina:ae,vykon:Oe,kapacita:ne,text:se+$n+", to je "+Jt+". Ulice má "+St+" "+["nízkou","střední","vysokou"][ee.trida]+" → "+an+" → "+Oe+dt+"%."}}function te(u){let x=Be(u);if(x.dalnice)return null;if(!x._c.rok){let E=o[x.hlavni],S=L(E.plan,E.prov,E.provVikend);x._c.rok={hodin:z,plan:S.plan,provoz:S.provoz,text:ye(S,0),textPresne:ye(S,1)}}return x._c.rok}let ye=(u,x)=>u.plan<1e-9&&u.provoz<1e-9?"svítí celou noc naplno, bez úspory":"plán města "+dn(u.plan,x)+", podle provozu "+dn(u.provoz,x)+" proti svícení naplno";function fe(u,x,E){let S=$e(u,x,E);if(S.dalnice)return null;let T={plan:P(S.plan),provoz:P(S.provoz)};return{hodin:H,plan:T.plan,provoz:T.provoz,text:ye(T,0)}}let W=u=>Be(u).jistota,R=u=>{let x=W(u);return x==="spolehlivy"?"rozpis vychází stejně v celém pásmu odhadu":x==="nejisty"?"rozpis tu závisí na přesném čísle: pomohlo by dočasné měření":null},Q=(u,x,E)=>Math.min(...u.useky.map(S=>os(o[S].body,x,E))),oe=u=>u<25?"přímo u ulice":ii(u),X=u=>Ot(u.aut_den)+dt+"aut za den"+(u.typ==="křižovatka"?", celá křižovatka":"");function ge(u,x=3){let E=Be(u);return E._senzory||(E._senzory=(i.senzory||[]).map(S=>({s:S,d:Q(E,S.x,S.y)})).sort((S,T)=>S.d-T.d).slice(0,10).map(({s:S,d:T})=>({id:S.id,nazev:si(S.nazev),typ:S.typ,x:S.x,y:S.y,vzdalenost:T,aut:S.aut_den,text:{nazev:si(S.nazev),vzdalenost:oe(T),aut:X(S)}}))),E._senzory.slice(0,x)}function Se(u){if(u._merici===void 0){let x=u.klice.length?u.klice:[on(u.jmeno)];u._merici=(i.senzory||[]).filter(E=>E.typ==="senzor"&&Q(u,E.x,E.y)<=$p&&si(E.nazev).split(/\s+/).map(on).some(S=>S.length>=4&&x.some(T=>T.includes(S)))).sort((E,S)=>E.aut_den-S.aut_den)}return u._merici}function de(u,x){let E=o[u];return E.dalnice?"úsek dálnice · spravuje ŘSD":[(x?Se(x).find(U=>os(E.body,U.x,U.y)<=Ru):null)?"úsek u senzoru":["úsek bez měření","měřený úsek","úsek s měřením a odhadem","úsek se sčítáním ŘSD"][E.zdroj],Ds[E.druh],N(E.pruhyMapa),x?"celá ulice "+ii(x.delka):"úsek "+ii(E.delka)].join(" · ")}function Pe(u,x){let E=Se(u);if(E.length<2)return null;let S=E[E.length-1],T=o[u.hlavni],U=x?E.find(ce=>os(x.body,ce.x,ce.y)<=Ru):null,ae="Ulici měří "+nf(E.length)+" "+rs(E.length,"senzor","senzory","senzorů")+": ",ee=Kn(T.aut)===Kn(S.aut_den);if(U){let ce=E.filter(Oe=>Oe!==U).map(Oe=>"o"+dt+ii(Math.hypot(Oe.x-U.x,Oe.y-U.y))+" dál "+Ot(Oe.aut_den));return ae+Du(["tady "+Ot(U.aut_den)].concat(ce))+dt+"aut za den. "+(U===S&&ee?"Rozpis celé ulice je podle tohoto, rušnějšího úseku.":"Tady ukazujeme tento úsek, rozpis celé ulice je podle "+(ee?E.length===2?"rušnějšího.":"nejrušnějšího.":"nejrušnějšího úseku."))}return ae+Du(E.map(ce=>Ot(ce.aut_den)))+dt+"aut za den. Rozpis celé ulice je podle "+(ee?E.length===2?"rušnějšího.":"nejrušnějšího.":"nejrušnějšího úseku ("+u.texty.cislo+dt+"aut, "+u.texty.zdrojKratce+").")}function We(u,x){if(!(x.zdroj===0||x.zdroj===2))return null;let E=u.useky.map(U=>o[U]).filter(U=>!U.dalnice&&(U.zdroj===1||U.zdroj===3));if(!E.length)return null;let S=o[u.hlavni],T=S.zdroj===1||S.zdroj===3?S:E.slice().sort(O)[0];return"Na tomhle úseku senzor ani sčítání není, číslo je odhad modelu. Jinde na ulici "+(T.zdroj===3?"je sčítání ŘSD 2025":"měří senzor")+": až "+Ot(T.aut)+dt+"aut za den"+(T.jedn&&T.zdroj===3?" v jednom směru":"")+(T===S?"; podle toho má rozpis celá ulice.":".")}function Ne(u){if(!u)return null;let x=u.usek===null||u.usek===void 0||u.usek===""?-1:+u.usek,E=Number.isInteger(x)&&x>=0&&x<a;if(u.ulice){let ee=Ce(String(u.ulice));if(!ee)return null;Ae(ee);let ce=E&&B[x]===ee.i?o[x]:null,Oe=null;if(!ee.dalnice&&ce&&!ce.dalnice&&ce.aut!==ee.aut){let qe=re(x);Oe="Vybraný úsek má "+qe.texty.aut+dt+"aut za den ("+qe.texty.zdrojKratce+"); rozpis celé ulice je podle nejrušnějšího úseku."}else ee.dalnice||(Oe=Pe(ee,null));return{ulice:ee,jeUsek:!1,celaUlice:ee,useky:ee.useky,nadpis:ee.jmeno,popis:ee.texty.popis,poznamka:Oe,dalnice:ee.dalnice?Pr:null}}if(!E)return null;let S=re(x),T=o[x],U=T.ulice>=0?Ae(G[T.ulice]):null,ae=null;return!T.dalnice&&U&&(ae=We(U,T)||Pe(U,T)||(T.aut!==U.aut?"Celá ulice má rozpis podle nejrušnějšího úseku: "+U.texty.aut+dt+"aut za den ("+U.texty.zdrojKratce+").":null)),{ulice:S,jeUsek:!0,celaUlice:U,useky:U?U.useky:[x],nadpis:S.jmeno,popis:de(x,U),poznamka:ae,dalnice:T.dalnice?Pr:null}}function ht(u,x){let E=Ge(x);return d("rozdil|"+(wi(u)?"v":"p")+"|"+(E?E.sport+E.od:""),()=>{let S=new Array(24).fill(0),T=new Array(24).fill(0);for(let U=0;U<a;U++){if(o[U].dalnice)continue;let ae=je(U,u,x),ee=o[U].delka/1e3;for(let ce=0;ce<24;ce++)ae.provoz[ce]<ae.plan[ce]?S[ce]+=ee:ae.provoz[ce]>ae.plan[ce]&&(T[ce]+=ee)}return{ubira:S,pridava:T}})}function Y(u,x,E){let S=Pu(u),T=Math.floor(S);if(!oa(S))return{sviti:!1,km:0,kmUbira:0,kmPridava:0,text:"lampy teď nesvítí",textObe:"lampy teď nesvítí",textUbira:null,textPridava:null};let U=ht(x,E),ae=U.ubira[T],ee=U.pridava[T],ce=ae+ee,Oe=gt=>gt<.05,qe=Oe(ae)?null:"letošní provoz dovoluje ubrat víc na "+Bt(ae),He=Oe(ee)?null:"svítit víc než plán je potřeba na "+Bt(ee),rt=Oe(ce)?"teď se od plánu neliší":qe&&He?qe+" · "+He:qe?qe+" · nikde není potřeba svítit víc než plán":He+" · ubrat víc teď provoz nedovoluje nikde";return{sviti:!0,km:ce,kmUbira:ae,kmPridava:ee,text:Oe(ce)?"teď se od plánu neliší":"teď se liší "+Bt(ce)+" ulic",textObe:rt,textUbira:qe,textPridava:He}}let Fe=(u,x)=>{for(let E=ua;E<Ho;E++)if(u[E%24]!==x[E%24])return!0;return!1};function Z(u,x){let E=Ge(x);return d("mesto|"+(wi(u)?"v":"p")+"|"+(E?E.sport+E.od:""),()=>{let S=0,T=0,U=0,ae=0,ee=0,ce=0,Oe=0,qe=0,He=0,rt=new Array(24).fill(0),gt=new Array(24).fill(0),ct=new Array(24).fill(0),V=[0,0,0],ne=[0,0,0,0];for(let pt=0;pt<a;pt++){let St=o[pt],q=St.delka/1e3;if(S+=q,St.dalnice)continue;let Te=je(pt,u,x);T+=q,V[St.trida]+=q,ne[St.zdroj]+=q,be(Te.provoz)!==null&&(U+=q),Fe(Te.provoz,Te.plan)&&(ae+=q);for(let Ye=0;Ye<24;Ye++)rt[Ye]+=q*Te.plan[Ye],gt[Ye]+=q*Te.provoz[Ye],ct[Ye]+=q*Te.hod[Ye];if(St.trida>=1){let Ye=L(St.plan,St.prov,St.provVikend);ee+=q,ce+=q*Ye.plan,Oe+=q*Ye.provoz,qe+=q*P(Te.plan),He+=q*P(Te.provoz)}}let se={plan:ee?ce/ee:0,provoz:ee?Oe/ee:0},ke={plan:ee?qe/ee:0,provoz:ee?He/ee:0},Ie=pt=>"Na ulicích, kde se tlumí: plán města "+dn(pt.plan)+", podle provozu "+dn(pt.provoz)+".",lt=e.fakta&&e.fakta.uspora,at=lt?lt.rocne_mil_kc_overeno:null;return{km:S,kmText:Bt(S),kmSRozpisem:T,kmSRozpisemText:Bt(T),kmTlumi:U,kmTlumiText:Bt(U),kmLisi:ae,kmLisiText:Bt(ae),noc:{plan:rt.map(pt=>pt/T),provoz:gt.map(pt=>pt/T),provoz_aut:ct},energie:{...se,km:ee,text:Ie(se),pozn:"váženo délkou ulic, počty lamp po ulicích neznáme"},energieNoc:{...ke,km:ee,text:Ie(ke)},intenzitaKm:V,zdrojKm:ne,penize:at==null?null:{milKc:at,text:(Number.isInteger(at)?Je(at)+dt+rs(at,"milion","miliony","milionů"):Je(at,1)+dt+"milionu")+" korun ročně",pod:"odhad úspory na elektřině za osvětlení, ověřeno konzultací na hackathonu 21."+dt+"11."+dt+"2026"},olomouc:p?{svitidel:p.svitidel,rozvadecu:p.rozvadecu,rozvadecuSRegulaci:p.rozvadecu_s_regulaci,rokRegulace:p.rok,hodinSviceni:p.hodin_sviceni_rocne,modernizaceMilKc:p.modernizace_mil_kc,modernizaceRoky:p.modernizace_roky,zdroj:p.zdroj,texty:{svitidel:Je(p.svitidel)+dt+"svítidel",rozvadecu:Je(p.rozvadecu)+dt+"rozvaděčů (v roce "+p.rok+" jich "+p.rozvadecu_s_regulaci+" umělo regulovat)",hodin:Je(p.hodin_sviceni_rocne)+dt+"hodin svícení ročně",modernizace:"modernizace za "+Je(p.modernizace_mil_kc,1)+dt+"milionu korun v letech "+p.modernizace_roky,zdroj:"Zdroj: "+p.zdroj}}:null}})}function le(){return d("pocty",()=>{let u=G.filter(T=>T.dalnice),x=G.length-u.length,E=Os(o.map(T=>T.delka))/1e3,S=Os(o.filter(T=>T.dalnice).map(T=>T.delka))/1e3;return{jmen:i.jmena.length,ulic:x,vsechUlic:G.length,dalnic:u.length,useku:a,usekuDalnic:o.filter(T=>T.dalnice).length,km:E,kmDalnic:S,kmSRozpisem:E-S,senzoru:(i.senzory||[]).length,planovanych:(i.planovane||[]).length,texty:{ulic:Je(x)+dt+rs(x,"ulice","ulice","ulic")+" s rozpisem",km:"v mapě "+Bt(E)+" silnic, z toho "+Bt(S)+" dálnic bez rozpisu",dalnice:"Dálnice ("+u.map(T=>T.jmeno).join(", ")+") spravuje ŘSD, ne město; rozpis pro ně nedáváme."}}},c)}function Me(){return d("texty",()=>{let u=0,x=0;o.forEach(S=>{S.dalnice||S.druh!==0||(u+=S.delka/1e3,be(S.prov)!==null&&(x+=S.delka/1e3))});let E=e.nehody&&Array.isArray(e.nehody.krizovatky)?e.nehody.krizovatky.length:null;return{plan:p?"Plán města: časy regulace jsou z Plánu rozvoje veřejného osvětlení města Olomouce (11/"+p.rok+"). Kterou regulaci má která ulice, v otevřených datech není, proto ji zařazujeme podle letošního provozu. V roce "+p.rok+" umělo tlumit "+p.rozvadecu_s_regulaci+" z "+p.rozvadecu+" rozvaděčů.":null,nebere:["Chodci a cyklisté: pravidlo počítá jen auta. Z "+Bt(u)+" místních ulic se podle provozu ubírá jen na "+Bt(x)+", ostatní svítí celou noc naplno.","Přechody pro chodce"+(p&&p.prechodu?" (podle plánu města "+Je(p.prechodu)+")":"")+": pravidlo je nerozlišuje, rozpis platí pro ulici. Přisvětlení přechodů rozpis nemění.","Rychlost: pravidlo bere jen to, kolik aut za hodinu projede, ne jak rychle.","Nehody: do pravidla nevstupují."+(E?" Nehody na jedno auto známe pro "+E+" křižovatek se semafory (Policie ČR 2023–2025).":"")],pasport:"Rozpis je po ulicích. Kolik lamp stojí na které ulici, nevíme: je to v pasportu osvětlení města, který není veřejný. Lampy z pasportu si město k úsekům přiřadí v GIS. Které lampy umí tlumit, vědí Technické služby.",dalnice:Pr,mistniKm:u,mistniTlumiKm:x}})}function he(u,x){let E=Ge(x);return d("radky|"+(wi(u)?"v":"p")+"|"+(E?E.sport+E.od:""),()=>pe().map(S=>{Ae(S);let T=$e(S,u,x),U=te(S),ae=S.trida===0?null:be(T.provoz);return{ulice:S,i:S.i,klic:S.klic,jmeno:S.jmeno,druh:S.druh,nazevDruhu:S.nazevDruhu,aut:S.aut,autText:S.texty.autKratce,zdroj:S.zdroj,zdrojText:S.texty.zdrojKratce,odhad:S.odhad,trida:S.trida,nazevIntenzity:S.nazevIntenzity,plan:T.plan,provoz:T.provoz,tlumiOd:ae,tlumiOdText:ae===null?"netlumí se":zt(ae),tlumi:ae!==null,lisiSe:Fe(T.provoz,T.plan),energie:U.provoz,energiePlan:U.plan,energieText:dn(U.provoz),energiePlanText:dn(U.plan),rozdil:U.provoz-U.plan,jistota:S.jistota,jistotaText:S.jistota?la[S.jistota]:""}}))}function Xe(u){let x=[];return u.forEach(E=>{let S=Be(E);S.dalnice||Kp.forEach(([T,U])=>{let ae=$e(S,T,null);x.push({ulice:S.jmeno,den:U,druh:S.nazevDruhu,pruhy:S.pruhy,aut_za_den:Kn(S.aut),aut_pasmo_od:S.pasmo?Kn(S.pasmo.od):null,aut_pasmo_do:S.pasmo?Kn(S.pasmo.do):null,zdroj:Us[S.zdroj]+(S.texty.smer?", "+S.texty.smer:""),intenzita:Ei[S.trida],jistota:S.jistota?la[S.jistota]:null,vykon:ae.provoz.slice()})})}),x}let st=()=>Bo(Xe(G)),J=u=>Bo(Xe([u])),Ee=()=>zu(Xe(G),{...t,vychozi:n.vychozi}),xe=(u,x)=>u==="planovane"?"svetlo-na-miru-odhad-planovane-senzory.csv":"svetlo-na-miru-"+(x?Be(x).klic||"usek":"rozpis")+"."+(u||"csv");function Re(u){if(u._planovany===void 0){let x=null;(i.planovane||[]).forEach(E=>{let S=Q(u,E.x,E.y);S<=qp&&(!x||S<x.vzdalenost)&&(x={nazev:si(E.nazev),vzdalenost:S,odhad:E.odhad})}),u._planovany=x}return u._planovany}function ut(){return d("pomuze",()=>pe().filter(u=>Ae(u).jistota==="nejisty").sort((u,x)=>x.delka-u.delka).map(u=>({ulice:u,delka:u.delka,delkaText:ii(u.delka),planovany:Re(u)})))}function mt(u,x,E){let S=[u,String(u).replace(/^tř\.\s*/i,"třída "),String(u).replace(/^třída\s+/i,"tř. ")].map(on).filter(Boolean);for(let ae of S)if($.has(ae))return $.get(ae).klic;for(let ae of S){let ee=null;if($.forEach((ce,Oe)=>{Oe.length>=5&&ae.startsWith(Oe)&&(!ee||Oe.length>ee[0].length)&&(ee=[Oe,ce])}),ee)return ee[1].klic}let T=String(u).split(/\s+/).map(on).filter(ae=>ae.length>=4);if(x==null||!T.length)return null;let U=yt(x,E,40);return U&&T.some(ae=>G[U.ulice].klice.some(ee=>ee.includes(ae)))?G[U.ulice].klic:null}let tt=u=>u.zmereno>=Fs==u.odhad>=Fs;function Lt(){return d("naslepo",()=>{let u=(e.test||[]).filter(x=>x.druh!=="křižovatka").sort((x,E)=>E.zmereno-x.zmereno).map(x=>{let E=(i.senzory||[]).find(T=>Nu(T.nazev,x.nazev)),S=si(x.nazev);return{nazev:S,druh:x.druh,zmereno:x.zmereno,odhad:x.odhad,trefa:tt(x),klic:mt(S,E?E.x:null,E?E.y:null),x:E?E.x:null,y:E?E.y:null,text:{zmereno:"změřeno "+Ot(x.zmereno),odhad:"odhad "+Ot(x.odhad)}}});return{tref:u.filter(x=>x.trefa).length,celkem:u.length,hranice:Fs,mista:u}},c)}function Kt(){let u=e.fakta&&e.fakta.model;if(!u)return[];let x=S=>{let T=Object.values(S);return Math.min(...T)+"–"+Math.max(...T)+dt+"%"},E=S=>S+dt+"%";return[{kde:"se senzorem, celý den",chyba:x(u.chyba_se_senzorem_den),pozn:null},{kde:"se senzorem, jedna hodina",chyba:x(u.chyba_se_senzorem_hodina),pozn:null},{kde:"bez senzoru, hlavní silnice",chyba:E(u.chyba_bez_senzoru.hlavni),pozn:u.kontrola_rsd?"proti nezávislému sčítání ŘSD 2025 na "+u.kontrola_rsd.useku+" úsecích: "+E(u.kontrola_rsd.chyba):null},{kde:"bez senzoru, sběrné ulice",chyba:E(u.chyba_bez_senzoru.sberne),pozn:null},{kde:"bez senzoru, místní ulice",chyba:E(u.chyba_bez_senzoru.mistni),pozn:u.mistni?"s "+u.mistni.nejistych+" nejistými senzory "+E(u.mistni.chyba_vsechny):null},{kde:"bez senzoru, křižovatky",chyba:E(u.chyba_bez_senzoru.krizovatky),pozn:null}]}function yt(u,x,E){let S=null,T=E;return o.forEach(U=>{if(U.ulice<0)return;let ae=os(U.body,u,x);ae<T&&(T=ae,S=U)}),S}let Ft={"místní ulice":0,"sběrná ulice":1,"hlavní silnice":2};function en(u){let x=(e.test||[]).find(U=>Nu(U.nazev,u.nazev));if(!x)return{veta:null,trefa:null};let E=M(Ft[x.druh]);if(x.druh==="křižovatka"||!E)return{veta:"Kdyby tu detektory nebyly, model by odhadl asi "+Ot(x.odhad)+dt+"aut za den (změřeno "+Ot(x.zmereno)+").",trefa:null};let S=tt(x),T=Je(Fs);return{veta:"Kdyby tu senzor nebyl, model by odhadl asi "+Ot(x.odhad)+", nejspíš "+fi(x.odhad*E[1],x.odhad*E[2])+dt+"aut za den. "+(S?"Zařazení pod nebo nad "+T+dt+"aut za den by vyšlo stejně.":"Zařazení by vyšlo jinak: model by ulici měl za "+(x.odhad>=Fs?"rušnou":"klidnou")+", změřeno je "+(x.zmereno>=Fs?"nad":"pod")+" "+T+dt+"aut za den."),trefa:S}}function ot(u){let x=(i.senzory||[]).find(U=>U.id===u);if(!x)return null;let E=x.profil_id!==null&&x.profil_id!==void 0?(e.ulice||[]).find(U=>U.profil_id===x.profil_id):null,S=yt(x.x,x.y,40),T=en(x);return{id:x.id,nazev:si(x.nazev),typ:x.typ,novy:!!x.novy,x:x.x,y:x.y,aut:x.aut_den,autText:X(x),hod:E?E.aut_za_hodinu:null,vikend:E?E.aut_za_hodinu_vikend:null,klic:S?G[S.ulice].klic:null,naslepo:T.veta,naslepoTrefa:T.trefa}}function Pt(){return d("planovane",()=>(i.planovane||[]).map((u,x)=>{let E=null,S=1/0;o.forEach(ce=>{if(ce.dalnice)return;let Oe=os(ce.body,u.x,u.y);Oe<S&&(S=Oe,E=ce)});let T=E?M(E.druh):null,U=T?u.odhad*T[1]:null,ae=T?u.odhad*T[2]:null,ee=T?", nejspíš "+fi(U,ae):"";return{i:x,nazev:si(u.nazev),x:u.x,y:u.y,odhad:u.odhad,druh:E?E.druh:null,od:U,do:ae,text:"náš odhad asi"+dt+Ot(u.odhad)+ee+dt+"aut za den",veta:"Náš odhad zveřejněný "+Jp+": asi "+Ot(u.odhad)+ee+dt+"aut za den. Až tu senzor začne měřit, porovnejte."}}),c)}function Ht(){let u=Pt().map(E=>[E.nazev,E.x,E.y,E.druh===null?"":Ds[E.druh],Kn(E.odhad),E.od===null?"":Kn(E.od),E.do===null?"":Kn(E.do),Qp]),x=E=>{let S=String(E);return/[;"\r\n]/.test(S)?'"'+S.replace(/"/g,'""')+'"':S};return"\uFEFF"+[["misto","x_m","y_m","druh_ulice","odhad_aut_za_den","pasmo_od","pasmo_do","zverejneno"].join(";")].concat(u.map(E=>E.map(x).join(";"))).join(`\r
`)+`\r
`}function Pn(u,x=18){let E=Ge({sport:u,zacatek:x});if(!E)return null;let S=b[u],T=e.stadion&&e.stadion[u],U=o.filter(ce=>Ke(ce,u)).map(ce=>ce.i),ae=null;if(T){let ce=T.hodina_vuci_zacatku.indexOf(-1);ce>=0&&(ae={v_den_zapasu:T.vjezd_v_den_zapasu[ce],bezne:T.vjezd_bezne[ce],nasobek:Math.round(T.vjezd_v_den_zapasu[ce]/T.vjezd_bezne[ce])})}let ee=u==="hokej"?"hokejem":"fotbalem";return{sport:u,misto:ca[u],x:S.x,y:S.y,polomer:Vo,od:E.od,do:E.do,oknoText:ss(E.od,E.do),useky:U,km:Os(U.map(ce=>o[ce].delka))/1e3,graf:T||null,predZacatkem:ae,zapasu:T?T.zapasu:null,zmereno:ae?"Změřeno: hodinu před "+ee+" "+ae.v_den_zapasu+dt+"aut na vjezdu parkoviště místo "+ae.bezne+", tedy "+ae.nasobek+"×"+dt+"víc (průměr "+T.zapasu+dt+"zápasů, podzim 2026).":null,navrh:"Návrh: večer zápasu netlumíme, dokud lidé neodjedou."}}function Vn(u,x=8){let E=on(u);return E?G.filter(S=>S.klice.some(T=>T.includes(E))).sort((S,T)=>T.klice.some(U=>U.startsWith(E))-S.klice.some(U=>U.startsWith(E))||T.aut-S.aut).slice(0,x):[]}function Dt(u,x=8){let E=String(u||"").trim();if(!on(E))return[];let S=[...new Set([E,E.replace(/^tr\.?\s+/i,"třída ").replace(/^tř\.?\s+/i,"třída "),E.replace(/(^|\s)nam\.?(\s|$)/i,"$1náměstí$2").replace(/(^|\s)nám\.?(\s|$)/i,"$1náměstí$2")].map(on).filter(Boolean))],T=(ee,ce)=>String(ee).split(/\s+/).some(Oe=>{let qe=on(Oe);return qe&&qe.startsWith(ce)}),U=[];G.forEach(ee=>{if(!S.some(He=>ee.klice.some(rt=>rt.includes(He))))return;let Oe=S.some(He=>ee.klice.some(rt=>rt.startsWith(He))||T(ee.jmeno,He)),qe=o[ee.hlavni];U.push({typ:"ulice",jmeno:ee.jmeno,ulice:ee,x:qe.cx,y:qe.cy,vedlejsi:ee.dalnice?"dálnice · spravuje ŘSD":ee.nazevDruhu+" · "+ee.texty.autKratce+dt+"aut za den"+(ee.odhad?" · odhad":""),_poradi:ee.silnice||ee.dalnice?2:0,_zacatek:Oe?0:1,_aut:ee.aut})}),Object.keys(D).forEach(ee=>{let ce=on(ee);S.some(Oe=>ce.includes(Oe))&&U.push({typ:"misto",jmeno:ee,ulice:null,x:D[ee][0],y:D[ee][1],vedlejsi:"místo na mapě",_poradi:1,_zacatek:S.some(Oe=>ce.startsWith(Oe)||T(ee,Oe))?0:1,_aut:0})}),U.sort((ee,ce)=>ee._poradi-ce._poradi||ee._zacatek-ce._zacatek||ce._aut-ee._aut||ee.jmeno.localeCompare(ce.jmeno,"cs"));let ae=U.findIndex(ee=>ee.typ==="misto"&&S.includes(on(ee.jmeno)));return ae>0&&U.unshift(U.splice(ae,1)[0]),U.slice(0,x).map(({_poradi:ee,_zacatek:ce,_aut:Oe,...qe})=>qe)}return{get verze(){return s},get nastaveni(){return{...t}},get vychozi(){return n.vychozi},get pravidlo(){return n},get pocty(){return le()},get texty(){return Me()},N:a,useky:o,ulice:G,ulicePodleKlice:$,uliceUseku:B,pomerVikend:_,nastav:De,hodiny:it,rozpisUseku:je,rozpisUlice:$e,hodinyPasmo:j,hranice:_t,nejisteHodiny:ie,tlumiOd:be,textura:_e,prepnuti:me,prepnutiText:A,veta:g,proc:I,energieRoku:te,energieNoci:fe,jistota:W,jistotaText:R,nejblizsiSenzory:ge,vyber:Ne,rozdil:Y,mesto:Z,radkyTabulky:he,csv:st,json:Ee,csvUlice:J,jmenoSouboru:xe,kdePomuzeSenzor:ut,naslepo:Lt,presnost:Kt,senzor:ot,planovane:Pt,csvPlanovane:Ht,zapasInfo:Pn,uliceZUseku:re,najdiUlici:Ce,hledej:Vn,hledejVse:Dt}}function Bs(i,e){if(typeof i.vyber=="function")return i.vyber(e);let t=e.ulice?i.najdiUlici(e.ulice):null;if(t)return{ulice:t,jeUsek:!1,celaUlice:t,useky:t.useky,nadpis:t.jmeno,popis:t.texty.popis,poznamka:null,dalnice:null};if(!(e.usek>=0)||!i.useky[e.usek])return null;let n=i.uliceZUseku(e.usek);return{ulice:n,jeUsek:!0,celaUlice:null,useky:[e.usek],nadpis:n.jmeno,popis:n.texty.popis,poznamka:null,dalnice:null}}var Pc="170";var af=0,Bu=1,of=2;var Xd=1,lf=2,Ri=3,$i=0,Un=1,Pi=2,Yi=0,rr=1,Ha=2,Vu=3,Hu=4,Ic=5,ms=100,cf=101,uf=102,df=103,Lc=104,hf=200,lo=201,pf=202,ff=203,gl=204,yl=205,mf=206,vf=207,gf=208,yf=209,xf=210,_f=211,Mf=212,bf=213,Sf=214,xl=0,_l=1,Ml=2,cr=3,bl=4,Sl=5,El=6,wl=7,Zd=0,Ef=1,wf=2,qi=0,Tf=1,Af=2,kf=3,zf=4,Cf=5,Rf=6,Pf=7;var Yd=300,ur=301,dr=302,Tl=303,Al=304,co=306,kl=1e3,ys=1001,zl=1002,bn=1003,If=1004;var ha=1005;var jn=1006,Go=1007;var xs=1008;var Wn=1009,qd=1010,$d=1011,Wr=1012,Dc=1013,_s=1014,gi=1015,ws=1016,Uc=1017,Nc=1018,hr=1020,Kd=35902,Jd=1021,Qd=1022,Dn=1023,eh=1024,th=1025,ar=1026,pr=1027,Fc=1028,Oc=1029,nh=1030,Bc=1031;var Vc=1033,Na=33776,Fa=33777,Oa=33778,Ba=33779,Cl=35840,Rl=35841,Pl=35842,Il=35843,Ll=36196,Dl=37492,Ul=37496,Nl=37808,Fl=37809,Ol=37810,Bl=37811,Vl=37812,Hl=37813,Gl=37814,jl=37815,Wl=37816,Xl=37817,Zl=37818,Yl=37819,ql=37820,$l=37821,Va=36492,Kl=36494,Jl=36495,ih=36283,Ql=36284,ec=36285,tc=36286;var Ga=2300,nc=2301,jo=2302,Gu=2400,ju=2401,Wu=2402;var Lf=3200,Df=3201;var Uf=0,Nf=1,Zi="",Ln="srgb",_r="srgb-linear",uo="linear",Vt="srgb";var Vs=7680;var Xu=519,Ff=512,Of=513,Bf=514,sh=515,Vf=516,Hf=517,Gf=518,jf=519,Zu=35044;var Yu="300 es",Ii=2e3,ja=2001,Ki=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let s=this._listeners[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let n=this._listeners[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},_n=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],qu=1234567,Hr=Math.PI/180,Xr=180/Math.PI;function Mr(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(_n[i&255]+_n[i>>8&255]+_n[i>>16&255]+_n[i>>24&255]+"-"+_n[e&255]+_n[e>>8&255]+"-"+_n[e>>16&15|64]+_n[e>>24&255]+"-"+_n[t&63|128]+_n[t>>8&255]+"-"+_n[t>>16&255]+_n[t>>24&255]+_n[n&255]+_n[n>>8&255]+_n[n>>16&255]+_n[n>>24&255]).toLowerCase()}function Tn(i,e,t){return Math.max(e,Math.min(t,i))}function Hc(i,e){return(i%e+e)%e}function Wf(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function Xf(i,e,t){return i!==e?(t-i)/(e-i):0}function Gr(i,e,t){return(1-t)*i+t*e}function Zf(i,e,t,n){return Gr(i,e,1-Math.exp(-t*n))}function Yf(i,e=1){return e-Math.abs(Hc(i,e*2)-e)}function qf(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function $f(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Kf(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Jf(i,e){return i+Math.random()*(e-i)}function Qf(i){return i*(.5-Math.random())}function em(i){i!==void 0&&(qu=i);let e=qu+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function tm(i){return i*Hr}function nm(i){return i*Xr}function im(i){return(i&i-1)===0&&i!==0}function sm(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function rm(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function am(i,e,t,n,s){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+n)/2),d=o((e+n)/2),p=r((e-n)/2),f=o((e-n)/2),v=r((n-e)/2),y=o((n-e)/2);switch(s){case"XYX":i.set(a*d,l*p,l*f,a*c);break;case"YZY":i.set(l*f,a*d,l*p,a*c);break;case"ZXZ":i.set(l*p,l*f,a*d,a*c);break;case"XZX":i.set(a*d,l*y,l*v,a*c);break;case"YXY":i.set(l*v,a*d,l*y,a*c);break;case"ZYZ":i.set(l*y,l*v,a*d,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function nr(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function En(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var rh={DEG2RAD:Hr,RAD2DEG:Xr,generateUUID:Mr,clamp:Tn,euclideanModulo:Hc,mapLinear:Wf,inverseLerp:Xf,lerp:Gr,damp:Zf,pingpong:Yf,smoothstep:qf,smootherstep:$f,randInt:Kf,randFloat:Jf,randFloatSpread:Qf,seededRandom:em,degToRad:tm,radToDeg:nm,isPowerOfTwo:im,ceilPowerOfTwo:sm,floorPowerOfTwo:rm,setQuaternionFromProperEuler:am,normalize:En,denormalize:nr},Ut=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Tn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Et=class i{constructor(e,t,n,s,r,o,a,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c)}set(e,t,n,s,r,o,a,l,c){let d=this.elements;return d[0]=e,d[1]=s,d[2]=a,d[3]=t,d[4]=r,d[5]=l,d[6]=n,d[7]=o,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],d=n[4],p=n[7],f=n[2],v=n[5],y=n[8],_=s[0],m=s[3],h=s[6],k=s[1],z=s[4],w=s[7],H=s[2],L=s[5],P=s[8];return r[0]=o*_+a*k+l*H,r[3]=o*m+a*z+l*L,r[6]=o*h+a*w+l*P,r[1]=c*_+d*k+p*H,r[4]=c*m+d*z+p*L,r[7]=c*h+d*w+p*P,r[2]=f*_+v*k+y*H,r[5]=f*m+v*z+y*L,r[8]=f*h+v*w+y*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],d=e[8];return t*o*d-t*a*c-n*r*d+n*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],d=e[8],p=d*o-a*c,f=a*l-d*r,v=c*r-o*l,y=t*p+n*f+s*v;if(y===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/y;return e[0]=p*_,e[1]=(s*c-d*n)*_,e[2]=(a*n-s*o)*_,e[3]=f*_,e[4]=(d*t-s*l)*_,e[5]=(s*r-a*t)*_,e[6]=v*_,e[7]=(n*l-c*t)*_,e[8]=(o*t-n*r)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(Wo.makeScale(e,t)),this}rotate(e){return this.premultiply(Wo.makeRotation(-e)),this}translate(e,t){return this.premultiply(Wo.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Wo=new Et;function ah(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Wa(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function om(){let i=Wa("canvas");return i.style.display="block",i}var $u={};function Br(i){i in $u||($u[i]=!0,console.warn(i))}function lm(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}function cm(i){let e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function um(i){let e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}var It={enabled:!0,workingColorSpace:_r,spaces:{},convert:function(i,e,t){return this.enabled===!1||e===t||!e||!t||(this.spaces[e].transfer===Vt&&(i.r=Li(i.r),i.g=Li(i.g),i.b=Li(i.b)),this.spaces[e].primaries!==this.spaces[t].primaries&&(i.applyMatrix3(this.spaces[e].toXYZ),i.applyMatrix3(this.spaces[t].fromXYZ)),this.spaces[t].transfer===Vt&&(i.r=or(i.r),i.g=or(i.g),i.b=or(i.b))),i},fromWorkingColorSpace:function(i,e){return this.convert(i,this.workingColorSpace,e)},toWorkingColorSpace:function(i,e){return this.convert(i,e,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Zi?uo:this.spaces[i].transfer},getLuminanceCoefficients:function(i,e=this.workingColorSpace){return i.fromArray(this.spaces[e].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,e,t){return i.copy(this.spaces[e].toXYZ).multiply(this.spaces[t].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function Li(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function or(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ku=[.64,.33,.3,.6,.15,.06],Ju=[.2126,.7152,.0722],Qu=[.3127,.329],ed=new Et().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),td=new Et().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);It.define({[_r]:{primaries:Ku,whitePoint:Qu,transfer:uo,toXYZ:ed,fromXYZ:td,luminanceCoefficients:Ju,workingColorSpaceConfig:{unpackColorSpace:Ln},outputColorSpaceConfig:{drawingBufferColorSpace:Ln}},[Ln]:{primaries:Ku,whitePoint:Qu,transfer:Vt,toXYZ:ed,fromXYZ:td,luminanceCoefficients:Ju,outputColorSpaceConfig:{drawingBufferColorSpace:Ln}}});var Hs,ic=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Hs===void 0&&(Hs=Wa("canvas")),Hs.width=e.width,Hs.height=e.height;let n=Hs.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Hs}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Wa("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Li(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Li(t[n]/255)*255):t[n]=Li(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},dm=0,Xa=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:dm++}),this.uuid=Mr(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Xo(s[o].image)):r.push(Xo(s[o]))}else r=Xo(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Xo(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?ic.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var hm=0,Xn=class i extends Ki{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=ys,s=ys,r=jn,o=xs,a=Dn,l=Wn,c=i.DEFAULT_ANISOTROPY,d=Zi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:hm++}),this.uuid=Mr(),this.name="",this.source=new Xa(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Ut(0,0),this.repeat=new Ut(1,1),this.center=new Ut(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Et,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Yd)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case kl:e.x=e.x-Math.floor(e.x);break;case ys:e.x=e.x<0?0:1;break;case zl:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case kl:e.y=e.y-Math.floor(e.y);break;case ys:e.y=e.y<0?0:1;break;case zl:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Xn.DEFAULT_IMAGE=null;Xn.DEFAULT_MAPPING=Yd;Xn.DEFAULT_ANISOTROPY=1;var Yt=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],d=l[4],p=l[8],f=l[1],v=l[5],y=l[9],_=l[2],m=l[6],h=l[10];if(Math.abs(d-f)<.01&&Math.abs(p-_)<.01&&Math.abs(y-m)<.01){if(Math.abs(d+f)<.1&&Math.abs(p+_)<.1&&Math.abs(y+m)<.1&&Math.abs(c+v+h-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let z=(c+1)/2,w=(v+1)/2,H=(h+1)/2,L=(d+f)/4,P=(p+_)/4,D=(y+m)/4;return z>w&&z>H?z<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(z),s=L/n,r=P/n):w>H?w<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(w),n=L/s,r=D/s):H<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(H),n=P/r,s=D/r),this.set(n,s,r,t),this}let k=Math.sqrt((m-y)*(m-y)+(p-_)*(p-_)+(f-d)*(f-d));return Math.abs(k)<.001&&(k=1),this.x=(m-y)/k,this.y=(p-_)/k,this.z=(f-d)/k,this.w=Math.acos((c+v+h-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},sc=class extends Ki{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new Yt(0,0,e,t),this.scissorTest=!1,this.viewport=new Yt(0,0,e,t);let s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:jn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new Xn(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,s=e.textures.length;n<s;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new Xa(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},kn=class extends sc{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Za=class extends Xn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=bn,this.minFilter=bn,this.wrapR=ys,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var rc=class extends Xn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=bn,this.minFilter=bn,this.wrapR=ys,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var yi=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let l=n[s+0],c=n[s+1],d=n[s+2],p=n[s+3],f=r[o+0],v=r[o+1],y=r[o+2],_=r[o+3];if(a===0){e[t+0]=l,e[t+1]=c,e[t+2]=d,e[t+3]=p;return}if(a===1){e[t+0]=f,e[t+1]=v,e[t+2]=y,e[t+3]=_;return}if(p!==_||l!==f||c!==v||d!==y){let m=1-a,h=l*f+c*v+d*y+p*_,k=h>=0?1:-1,z=1-h*h;if(z>Number.EPSILON){let H=Math.sqrt(z),L=Math.atan2(H,h*k);m=Math.sin(m*L)/H,a=Math.sin(a*L)/H}let w=a*k;if(l=l*m+f*w,c=c*m+v*w,d=d*m+y*w,p=p*m+_*w,m===1-a){let H=1/Math.sqrt(l*l+c*c+d*d+p*p);l*=H,c*=H,d*=H,p*=H}}e[t]=l,e[t+1]=c,e[t+2]=d,e[t+3]=p}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],d=n[s+3],p=r[o],f=r[o+1],v=r[o+2],y=r[o+3];return e[t]=a*y+d*p+l*v-c*f,e[t+1]=l*y+d*f+c*p-a*v,e[t+2]=c*y+d*v+a*f-l*p,e[t+3]=d*y-a*p-l*f-c*v,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),d=a(s/2),p=a(r/2),f=l(n/2),v=l(s/2),y=l(r/2);switch(o){case"XYZ":this._x=f*d*p+c*v*y,this._y=c*v*p-f*d*y,this._z=c*d*y+f*v*p,this._w=c*d*p-f*v*y;break;case"YXZ":this._x=f*d*p+c*v*y,this._y=c*v*p-f*d*y,this._z=c*d*y-f*v*p,this._w=c*d*p+f*v*y;break;case"ZXY":this._x=f*d*p-c*v*y,this._y=c*v*p+f*d*y,this._z=c*d*y+f*v*p,this._w=c*d*p-f*v*y;break;case"ZYX":this._x=f*d*p-c*v*y,this._y=c*v*p+f*d*y,this._z=c*d*y-f*v*p,this._w=c*d*p+f*v*y;break;case"YZX":this._x=f*d*p+c*v*y,this._y=c*v*p+f*d*y,this._z=c*d*y-f*v*p,this._w=c*d*p-f*v*y;break;case"XZY":this._x=f*d*p-c*v*y,this._y=c*v*p-f*d*y,this._z=c*d*y+f*v*p,this._w=c*d*p+f*v*y;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],d=t[6],p=t[10],f=n+a+p;if(f>0){let v=.5/Math.sqrt(f+1);this._w=.25/v,this._x=(d-l)*v,this._y=(r-c)*v,this._z=(o-s)*v}else if(n>a&&n>p){let v=2*Math.sqrt(1+n-a-p);this._w=(d-l)/v,this._x=.25*v,this._y=(s+o)/v,this._z=(r+c)/v}else if(a>p){let v=2*Math.sqrt(1+a-n-p);this._w=(r-c)/v,this._x=(s+o)/v,this._y=.25*v,this._z=(l+d)/v}else{let v=2*Math.sqrt(1+p-n-a);this._w=(o-s)/v,this._x=(r+c)/v,this._y=(l+d)/v,this._z=.25*v}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Tn(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,d=t._w;return this._x=n*d+o*a+s*c-r*l,this._y=s*d+o*l+r*a-n*c,this._z=r*d+o*c+n*l-s*a,this._w=o*d-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*e._w+n*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let v=1-t;return this._w=v*o+t*this._w,this._x=v*n+t*this._x,this._y=v*s+t*this._y,this._z=v*r+t*this._z,this.normalize(),this}let c=Math.sqrt(l),d=Math.atan2(c,a),p=Math.sin((1-t)*d)/c,f=Math.sin(t*d)/c;return this._w=o*p+this._w*f,this._x=n*p+this._x*f,this._y=s*p+this._y*f,this._z=r*p+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},ve=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(nd.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(nd.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*n),d=2*(a*t-r*s),p=2*(r*n-o*t);return this.x=t+l*c+o*p-a*d,this.y=n+l*d+a*c-r*p,this.z=s+l*p+r*d-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Zo.copy(this).projectOnVector(e),this.sub(Zo)}reflect(e){return this.sub(Zo.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Tn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Zo=new ve,nd=new yi,Ui=class{constructor(e=new ve(1/0,1/0,1/0),t=new ve(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ri.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ri.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=ri.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,ri):ri.fromBufferAttribute(r,o),ri.applyMatrix4(e.matrixWorld),this.expandByPoint(ri);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),pa.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),pa.copy(n.boundingBox)),pa.applyMatrix4(e.matrixWorld),this.union(pa)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,ri),ri.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Lr),fa.subVectors(this.max,Lr),Gs.subVectors(e.a,Lr),js.subVectors(e.b,Lr),Ws.subVectors(e.c,Lr),Vi.subVectors(js,Gs),Hi.subVectors(Ws,js),ls.subVectors(Gs,Ws);let t=[0,-Vi.z,Vi.y,0,-Hi.z,Hi.y,0,-ls.z,ls.y,Vi.z,0,-Vi.x,Hi.z,0,-Hi.x,ls.z,0,-ls.x,-Vi.y,Vi.x,0,-Hi.y,Hi.x,0,-ls.y,ls.x,0];return!Yo(t,Gs,js,Ws,fa)||(t=[1,0,0,0,1,0,0,0,1],!Yo(t,Gs,js,Ws,fa))?!1:(ma.crossVectors(Vi,Hi),t=[ma.x,ma.y,ma.z],Yo(t,Gs,js,Ws,fa))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ri).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ri).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ti[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ti[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ti[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ti[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ti[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ti[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ti[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ti[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ti),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Ti=[new ve,new ve,new ve,new ve,new ve,new ve,new ve,new ve],ri=new ve,pa=new Ui,Gs=new ve,js=new ve,Ws=new ve,Vi=new ve,Hi=new ve,ls=new ve,Lr=new ve,fa=new ve,ma=new ve,cs=new ve;function Yo(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){cs.fromArray(i,r);let a=s.x*Math.abs(cs.x)+s.y*Math.abs(cs.y)+s.z*Math.abs(cs.z),l=e.dot(cs),c=t.dot(cs),d=n.dot(cs);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>a)return!1}return!0}var pm=new Ui,Dr=new ve,qo=new ve,Ji=class{constructor(e=new ve,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):pm.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Dr.subVectors(e,this.center);let t=Dr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Dr,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(qo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Dr.copy(e.center).add(qo)),this.expandByPoint(Dr.copy(e.center).sub(qo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},Ai=new ve,$o=new ve,va=new ve,Gi=new ve,Ko=new ve,ga=new ve,Jo=new ve,Zr=class{constructor(e=new ve,t=new ve(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ai)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ai.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ai.copy(this.origin).addScaledVector(this.direction,t),Ai.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){$o.copy(e).add(t).multiplyScalar(.5),va.copy(t).sub(e).normalize(),Gi.copy(this.origin).sub($o);let r=e.distanceTo(t)*.5,o=-this.direction.dot(va),a=Gi.dot(this.direction),l=-Gi.dot(va),c=Gi.lengthSq(),d=Math.abs(1-o*o),p,f,v,y;if(d>0)if(p=o*l-a,f=o*a-l,y=r*d,p>=0)if(f>=-y)if(f<=y){let _=1/d;p*=_,f*=_,v=p*(p+o*f+2*a)+f*(o*p+f+2*l)+c}else f=r,p=Math.max(0,-(o*f+a)),v=-p*p+f*(f+2*l)+c;else f=-r,p=Math.max(0,-(o*f+a)),v=-p*p+f*(f+2*l)+c;else f<=-y?(p=Math.max(0,-(-o*r+a)),f=p>0?-r:Math.min(Math.max(-r,-l),r),v=-p*p+f*(f+2*l)+c):f<=y?(p=0,f=Math.min(Math.max(-r,-l),r),v=f*(f+2*l)+c):(p=Math.max(0,-(o*r+a)),f=p>0?r:Math.min(Math.max(-r,-l),r),v=-p*p+f*(f+2*l)+c);else f=o>0?-r:r,p=Math.max(0,-(o*f+a)),v=-p*p+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,p),s&&s.copy($o).addScaledVector(va,f),v}intersectSphere(e,t){Ai.subVectors(e.center,this.origin);let n=Ai.dot(this.direction),s=Ai.dot(Ai)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,l,c=1/this.direction.x,d=1/this.direction.y,p=1/this.direction.z,f=this.origin;return c>=0?(n=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(n=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),d>=0?(r=(e.min.y-f.y)*d,o=(e.max.y-f.y)*d):(r=(e.max.y-f.y)*d,o=(e.min.y-f.y)*d),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),p>=0?(a=(e.min.z-f.z)*p,l=(e.max.z-f.z)*p):(a=(e.max.z-f.z)*p,l=(e.min.z-f.z)*p),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Ai)!==null}intersectTriangle(e,t,n,s,r){Ko.subVectors(t,e),ga.subVectors(n,e),Jo.crossVectors(Ko,ga);let o=this.direction.dot(Jo),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Gi.subVectors(this.origin,e);let l=a*this.direction.dot(ga.crossVectors(Gi,ga));if(l<0)return null;let c=a*this.direction.dot(Ko.cross(Gi));if(c<0||l+c>o)return null;let d=-a*Gi.dot(Jo);return d<0?null:this.at(d/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Xt=class i{constructor(e,t,n,s,r,o,a,l,c,d,p,f,v,y,_,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c,d,p,f,v,y,_,m)}set(e,t,n,s,r,o,a,l,c,d,p,f,v,y,_,m){let h=this.elements;return h[0]=e,h[4]=t,h[8]=n,h[12]=s,h[1]=r,h[5]=o,h[9]=a,h[13]=l,h[2]=c,h[6]=d,h[10]=p,h[14]=f,h[3]=v,h[7]=y,h[11]=_,h[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/Xs.setFromMatrixColumn(e,0).length(),r=1/Xs.setFromMatrixColumn(e,1).length(),o=1/Xs.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),d=Math.cos(r),p=Math.sin(r);if(e.order==="XYZ"){let f=o*d,v=o*p,y=a*d,_=a*p;t[0]=l*d,t[4]=-l*p,t[8]=c,t[1]=v+y*c,t[5]=f-_*c,t[9]=-a*l,t[2]=_-f*c,t[6]=y+v*c,t[10]=o*l}else if(e.order==="YXZ"){let f=l*d,v=l*p,y=c*d,_=c*p;t[0]=f+_*a,t[4]=y*a-v,t[8]=o*c,t[1]=o*p,t[5]=o*d,t[9]=-a,t[2]=v*a-y,t[6]=_+f*a,t[10]=o*l}else if(e.order==="ZXY"){let f=l*d,v=l*p,y=c*d,_=c*p;t[0]=f-_*a,t[4]=-o*p,t[8]=y+v*a,t[1]=v+y*a,t[5]=o*d,t[9]=_-f*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let f=o*d,v=o*p,y=a*d,_=a*p;t[0]=l*d,t[4]=y*c-v,t[8]=f*c+_,t[1]=l*p,t[5]=_*c+f,t[9]=v*c-y,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let f=o*l,v=o*c,y=a*l,_=a*c;t[0]=l*d,t[4]=_-f*p,t[8]=y*p+v,t[1]=p,t[5]=o*d,t[9]=-a*d,t[2]=-c*d,t[6]=v*p+y,t[10]=f-_*p}else if(e.order==="XZY"){let f=o*l,v=o*c,y=a*l,_=a*c;t[0]=l*d,t[4]=-p,t[8]=c*d,t[1]=f*p+_,t[5]=o*d,t[9]=v*p-y,t[2]=y*p-v,t[6]=a*d,t[10]=_*p+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(fm,e,mm)}lookAt(e,t,n){let s=this.elements;return Hn.subVectors(e,t),Hn.lengthSq()===0&&(Hn.z=1),Hn.normalize(),ji.crossVectors(n,Hn),ji.lengthSq()===0&&(Math.abs(n.z)===1?Hn.x+=1e-4:Hn.z+=1e-4,Hn.normalize(),ji.crossVectors(n,Hn)),ji.normalize(),ya.crossVectors(Hn,ji),s[0]=ji.x,s[4]=ya.x,s[8]=Hn.x,s[1]=ji.y,s[5]=ya.y,s[9]=Hn.y,s[2]=ji.z,s[6]=ya.z,s[10]=Hn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],d=n[1],p=n[5],f=n[9],v=n[13],y=n[2],_=n[6],m=n[10],h=n[14],k=n[3],z=n[7],w=n[11],H=n[15],L=s[0],P=s[4],D=s[8],b=s[12],M=s[1],C=s[5],O=s[9],N=s[13],K=s[2],ue=s[6],G=s[10],$=s[14],B=s[3],Ue=s[7],re=s[11],Ce=s[15];return r[0]=o*L+a*M+l*K+c*B,r[4]=o*P+a*C+l*ue+c*Ue,r[8]=o*D+a*O+l*G+c*re,r[12]=o*b+a*N+l*$+c*Ce,r[1]=d*L+p*M+f*K+v*B,r[5]=d*P+p*C+f*ue+v*Ue,r[9]=d*D+p*O+f*G+v*re,r[13]=d*b+p*N+f*$+v*Ce,r[2]=y*L+_*M+m*K+h*B,r[6]=y*P+_*C+m*ue+h*Ue,r[10]=y*D+_*O+m*G+h*re,r[14]=y*b+_*N+m*$+h*Ce,r[3]=k*L+z*M+w*K+H*B,r[7]=k*P+z*C+w*ue+H*Ue,r[11]=k*D+z*O+w*G+H*re,r[15]=k*b+z*N+w*$+H*Ce,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],d=e[2],p=e[6],f=e[10],v=e[14],y=e[3],_=e[7],m=e[11],h=e[15];return y*(+r*l*p-s*c*p-r*a*f+n*c*f+s*a*v-n*l*v)+_*(+t*l*v-t*c*f+r*o*f-s*o*v+s*c*d-r*l*d)+m*(+t*c*p-t*a*v-r*o*p+n*o*v+r*a*d-n*c*d)+h*(-s*a*d-t*l*p+t*a*f+s*o*p-n*o*f+n*l*d)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],d=e[8],p=e[9],f=e[10],v=e[11],y=e[12],_=e[13],m=e[14],h=e[15],k=p*m*c-_*f*c+_*l*v-a*m*v-p*l*h+a*f*h,z=y*f*c-d*m*c-y*l*v+o*m*v+d*l*h-o*f*h,w=d*_*c-y*p*c+y*a*v-o*_*v-d*a*h+o*p*h,H=y*p*l-d*_*l-y*a*f+o*_*f+d*a*m-o*p*m,L=t*k+n*z+s*w+r*H;if(L===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let P=1/L;return e[0]=k*P,e[1]=(_*f*r-p*m*r-_*s*v+n*m*v+p*s*h-n*f*h)*P,e[2]=(a*m*r-_*l*r+_*s*c-n*m*c-a*s*h+n*l*h)*P,e[3]=(p*l*r-a*f*r-p*s*c+n*f*c+a*s*v-n*l*v)*P,e[4]=z*P,e[5]=(d*m*r-y*f*r+y*s*v-t*m*v-d*s*h+t*f*h)*P,e[6]=(y*l*r-o*m*r-y*s*c+t*m*c+o*s*h-t*l*h)*P,e[7]=(o*f*r-d*l*r+d*s*c-t*f*c-o*s*v+t*l*v)*P,e[8]=w*P,e[9]=(y*p*r-d*_*r-y*n*v+t*_*v+d*n*h-t*p*h)*P,e[10]=(o*_*r-y*a*r+y*n*c-t*_*c-o*n*h+t*a*h)*P,e[11]=(d*a*r-o*p*r-d*n*c+t*p*c+o*n*v-t*a*v)*P,e[12]=H*P,e[13]=(d*_*s-y*p*s+y*n*f-t*_*f-d*n*m+t*p*m)*P,e[14]=(y*a*s-o*_*s-y*n*l+t*_*l+o*n*m-t*a*m)*P,e[15]=(o*p*s-d*a*s+d*n*l-t*p*l-o*n*f+t*a*f)*P,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,l=e.z,c=r*o,d=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,d*a+n,d*l-s*o,0,c*l-s*a,d*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,d=o+o,p=a+a,f=r*c,v=r*d,y=r*p,_=o*d,m=o*p,h=a*p,k=l*c,z=l*d,w=l*p,H=n.x,L=n.y,P=n.z;return s[0]=(1-(_+h))*H,s[1]=(v+w)*H,s[2]=(y-z)*H,s[3]=0,s[4]=(v-w)*L,s[5]=(1-(f+h))*L,s[6]=(m+k)*L,s[7]=0,s[8]=(y+z)*P,s[9]=(m-k)*P,s[10]=(1-(f+_))*P,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=Xs.set(s[0],s[1],s[2]).length(),o=Xs.set(s[4],s[5],s[6]).length(),a=Xs.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],ai.copy(this);let c=1/r,d=1/o,p=1/a;return ai.elements[0]*=c,ai.elements[1]*=c,ai.elements[2]*=c,ai.elements[4]*=d,ai.elements[5]*=d,ai.elements[6]*=d,ai.elements[8]*=p,ai.elements[9]*=p,ai.elements[10]*=p,t.setFromRotationMatrix(ai),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,s,r,o,a=Ii){let l=this.elements,c=2*r/(t-e),d=2*r/(n-s),p=(t+e)/(t-e),f=(n+s)/(n-s),v,y;if(a===Ii)v=-(o+r)/(o-r),y=-2*o*r/(o-r);else if(a===ja)v=-o/(o-r),y=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=p,l[12]=0,l[1]=0,l[5]=d,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=v,l[14]=y,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=Ii){let l=this.elements,c=1/(t-e),d=1/(n-s),p=1/(o-r),f=(t+e)*c,v=(n+s)*d,y,_;if(a===Ii)y=(o+r)*p,_=-2*p;else if(a===ja)y=r*p,_=-1*p;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*d,l[9]=0,l[13]=-v,l[2]=0,l[6]=0,l[10]=_,l[14]=-y,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Xs=new ve,ai=new Xt,fm=new ve(0,0,0),mm=new ve(1,1,1),ji=new ve,ya=new ve,Hn=new ve,id=new Xt,sd=new yi,Ni=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],d=s[9],p=s[2],f=s[6],v=s[10];switch(t){case"XYZ":this._y=Math.asin(Tn(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-d,v),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Tn(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(a,v),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-p,r),this._z=0);break;case"ZXY":this._x=Math.asin(Tn(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-p,v),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Tn(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(f,v),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Tn(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-p,r)):(this._x=0,this._y=Math.atan2(a,v));break;case"XZY":this._z=Math.asin(-Tn(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-d,v),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return id.makeRotationFromQuaternion(e),this.setFromRotationMatrix(id,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return sd.setFromEuler(this),this.setFromQuaternion(sd,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ni.DEFAULT_ORDER="XYZ";var Yr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},vm=0,rd=new ve,Zs=new yi,ki=new Xt,xa=new ve,Ur=new ve,gm=new ve,ym=new yi,ad=new ve(1,0,0),od=new ve(0,1,0),ld=new ve(0,0,1),cd={type:"added"},xm={type:"removed"},Ys={type:"childadded",child:null},Qo={type:"childremoved",child:null},Qn=class i extends Ki{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:vm++}),this.uuid=Mr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new ve,t=new Ni,n=new yi,s=new ve(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Xt},normalMatrix:{value:new Et}}),this.matrix=new Xt,this.matrixWorld=new Xt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Yr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Zs.setFromAxisAngle(e,t),this.quaternion.multiply(Zs),this}rotateOnWorldAxis(e,t){return Zs.setFromAxisAngle(e,t),this.quaternion.premultiply(Zs),this}rotateX(e){return this.rotateOnAxis(ad,e)}rotateY(e){return this.rotateOnAxis(od,e)}rotateZ(e){return this.rotateOnAxis(ld,e)}translateOnAxis(e,t){return rd.copy(e).applyQuaternion(this.quaternion),this.position.add(rd.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ad,e)}translateY(e){return this.translateOnAxis(od,e)}translateZ(e){return this.translateOnAxis(ld,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ki.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?xa.copy(e):xa.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Ur.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ki.lookAt(Ur,xa,this.up):ki.lookAt(xa,Ur,this.up),this.quaternion.setFromRotationMatrix(ki),s&&(ki.extractRotation(s.matrixWorld),Zs.setFromRotationMatrix(ki),this.quaternion.premultiply(Zs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(cd),Ys.child=e,this.dispatchEvent(Ys),Ys.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(xm),Qo.child=e,this.dispatchEvent(Qo),Qo.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ki.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ki.multiply(e.parent.matrixWorld)),e.applyMatrix4(ki),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(cd),Ys.child=e,this.dispatchEvent(Ys),Ys.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ur,e,gm),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ur,ym,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){let p=l[c];r(e.shapes,p)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),d=o(e.images),p=o(e.shapes),f=o(e.skeletons),v=o(e.animations),y=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),d.length>0&&(n.images=d),p.length>0&&(n.shapes=p),f.length>0&&(n.skeletons=f),v.length>0&&(n.animations=v),y.length>0&&(n.nodes=y)}return n.object=s,n;function o(a){let l=[];for(let c in a){let d=a[c];delete d.metadata,l.push(d)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};Qn.DEFAULT_UP=new ve(0,1,0);Qn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Qn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var oi=new ve,zi=new ve,el=new ve,Ci=new ve,qs=new ve,$s=new ve,ud=new ve,tl=new ve,nl=new ve,il=new ve,sl=new Yt,rl=new Yt,al=new Yt,vs=class i{constructor(e=new ve,t=new ve,n=new ve){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),oi.subVectors(e,t),s.cross(oi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){oi.subVectors(s,t),zi.subVectors(n,t),el.subVectors(e,t);let o=oi.dot(oi),a=oi.dot(zi),l=oi.dot(el),c=zi.dot(zi),d=zi.dot(el),p=o*c-a*a;if(p===0)return r.set(0,0,0),null;let f=1/p,v=(c*l-a*d)*f,y=(o*d-a*l)*f;return r.set(1-v-y,y,v)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Ci)===null?!1:Ci.x>=0&&Ci.y>=0&&Ci.x+Ci.y<=1}static getInterpolation(e,t,n,s,r,o,a,l){return this.getBarycoord(e,t,n,s,Ci)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ci.x),l.addScaledVector(o,Ci.y),l.addScaledVector(a,Ci.z),l)}static getInterpolatedAttribute(e,t,n,s,r,o){return sl.setScalar(0),rl.setScalar(0),al.setScalar(0),sl.fromBufferAttribute(e,t),rl.fromBufferAttribute(e,n),al.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(sl,r.x),o.addScaledVector(rl,r.y),o.addScaledVector(al,r.z),o}static isFrontFacing(e,t,n,s){return oi.subVectors(n,t),zi.subVectors(e,t),oi.cross(zi).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return oi.subVectors(this.c,this.b),zi.subVectors(this.a,this.b),oi.cross(zi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;qs.subVectors(s,n),$s.subVectors(r,n),tl.subVectors(e,n);let l=qs.dot(tl),c=$s.dot(tl);if(l<=0&&c<=0)return t.copy(n);nl.subVectors(e,s);let d=qs.dot(nl),p=$s.dot(nl);if(d>=0&&p<=d)return t.copy(s);let f=l*p-d*c;if(f<=0&&l>=0&&d<=0)return o=l/(l-d),t.copy(n).addScaledVector(qs,o);il.subVectors(e,r);let v=qs.dot(il),y=$s.dot(il);if(y>=0&&v<=y)return t.copy(r);let _=v*c-l*y;if(_<=0&&c>=0&&y<=0)return a=c/(c-y),t.copy(n).addScaledVector($s,a);let m=d*y-v*p;if(m<=0&&p-d>=0&&v-y>=0)return ud.subVectors(r,s),a=(p-d)/(p-d+(v-y)),t.copy(s).addScaledVector(ud,a);let h=1/(m+_+f);return o=_*h,a=f*h,t.copy(n).addScaledVector(qs,o).addScaledVector($s,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},oh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Wi={h:0,s:0,l:0},_a={h:0,s:0,l:0};function ol(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Ct=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ln){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,It.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=It.workingColorSpace){return this.r=e,this.g=t,this.b=n,It.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=It.workingColorSpace){if(e=Hc(e,1),t=Tn(t,0,1),n=Tn(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=ol(o,r,e+1/3),this.g=ol(o,r,e),this.b=ol(o,r,e-1/3)}return It.toWorkingColorSpace(this,s),this}setStyle(e,t=Ln){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ln){let n=oh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Li(e.r),this.g=Li(e.g),this.b=Li(e.b),this}copyLinearToSRGB(e){return this.r=or(e.r),this.g=or(e.g),this.b=or(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ln){return It.fromWorkingColorSpace(Mn.copy(this),e),Math.round(Tn(Mn.r*255,0,255))*65536+Math.round(Tn(Mn.g*255,0,255))*256+Math.round(Tn(Mn.b*255,0,255))}getHexString(e=Ln){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=It.workingColorSpace){It.fromWorkingColorSpace(Mn.copy(this),t);let n=Mn.r,s=Mn.g,r=Mn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,d=(a+o)/2;if(a===o)l=0,c=0;else{let p=o-a;switch(c=d<=.5?p/(o+a):p/(2-o-a),o){case n:l=(s-r)/p+(s<r?6:0);break;case s:l=(r-n)/p+2;break;case r:l=(n-s)/p+4;break}l/=6}return e.h=l,e.s=c,e.l=d,e}getRGB(e,t=It.workingColorSpace){return It.fromWorkingColorSpace(Mn.copy(this),t),e.r=Mn.r,e.g=Mn.g,e.b=Mn.b,e}getStyle(e=Ln){It.fromWorkingColorSpace(Mn.copy(this),e);let t=Mn.r,n=Mn.g,s=Mn.b;return e!==Ln?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Wi),this.setHSL(Wi.h+e,Wi.s+t,Wi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Wi),e.getHSL(_a);let n=Gr(Wi.h,_a.h,t),s=Gr(Wi.s,_a.s,t),r=Gr(Wi.l,_a.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Mn=new Ct;Ct.NAMES=oh;var _m=0,Ms=class extends Ki{static get type(){return"Material"}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:_m++}),this.uuid=Mr(),this.name="",this.blending=rr,this.side=$i,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=gl,this.blendDst=yl,this.blendEquation=ms,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ct(0,0,0),this.blendAlpha=0,this.depthFunc=cr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Xu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Vs,this.stencilZFail=Vs,this.stencilZPass=Vs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==rr&&(n.blending=this.blending),this.side!==$i&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==gl&&(n.blendSrc=this.blendSrc),this.blendDst!==yl&&(n.blendDst=this.blendDst),this.blendEquation!==ms&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==cr&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Xu&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Vs&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Vs&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Vs&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},Ya=class extends Ms{static get type(){return"MeshBasicMaterial"}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new Ct(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ni,this.combine=Zd,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var rn=new ve,Ma=new Ut,$t=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Zu,this.updateRanges=[],this.gpuType=gi,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ma.fromBufferAttribute(this,t),Ma.applyMatrix3(e),this.setXY(t,Ma.x,Ma.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)rn.fromBufferAttribute(this,t),rn.applyMatrix3(e),this.setXYZ(t,rn.x,rn.y,rn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)rn.fromBufferAttribute(this,t),rn.applyMatrix4(e),this.setXYZ(t,rn.x,rn.y,rn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)rn.fromBufferAttribute(this,t),rn.applyNormalMatrix(e),this.setXYZ(t,rn.x,rn.y,rn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)rn.fromBufferAttribute(this,t),rn.transformDirection(e),this.setXYZ(t,rn.x,rn.y,rn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=nr(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=En(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=nr(t,this.array)),t}setX(e,t){return this.normalized&&(t=En(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=nr(t,this.array)),t}setY(e,t){return this.normalized&&(t=En(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=nr(t,this.array)),t}setZ(e,t){return this.normalized&&(t=En(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=nr(t,this.array)),t}setW(e,t){return this.normalized&&(t=En(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=En(t,this.array),n=En(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=En(t,this.array),n=En(n,this.array),s=En(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=En(t,this.array),n=En(n,this.array),s=En(s,this.array),r=En(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Zu&&(e.usage=this.usage),e}};var qa=class extends $t{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var $a=class extends $t{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Di=class extends $t{constructor(e,t,n){super(new Float32Array(e),t,n)}},Mm=0,Jn=new Xt,ll=new Qn,Ks=new ve,Gn=new Ui,Nr=new Ui,hn=new ve,ei=class i extends Ki{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Mm++}),this.uuid=Mr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(ah(e)?$a:qa)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Et().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Jn.makeRotationFromQuaternion(e),this.applyMatrix4(Jn),this}rotateX(e){return Jn.makeRotationX(e),this.applyMatrix4(Jn),this}rotateY(e){return Jn.makeRotationY(e),this.applyMatrix4(Jn),this}rotateZ(e){return Jn.makeRotationZ(e),this.applyMatrix4(Jn),this}translate(e,t,n){return Jn.makeTranslation(e,t,n),this.applyMatrix4(Jn),this}scale(e,t,n){return Jn.makeScale(e,t,n),this.applyMatrix4(Jn),this}lookAt(e){return ll.lookAt(e),ll.updateMatrix(),this.applyMatrix4(ll.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ks).negate(),this.translate(Ks.x,Ks.y,Ks.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Di(n,3))}else{for(let n=0,s=t.count;n<s;n++){let r=e[n];t.setXYZ(n,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ui);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new ve(-1/0,-1/0,-1/0),new ve(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Gn.setFromBufferAttribute(r),this.morphTargetsRelative?(hn.addVectors(this.boundingBox.min,Gn.min),this.boundingBox.expandByPoint(hn),hn.addVectors(this.boundingBox.max,Gn.max),this.boundingBox.expandByPoint(hn)):(this.boundingBox.expandByPoint(Gn.min),this.boundingBox.expandByPoint(Gn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ji);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new ve,1/0);return}if(e){let n=this.boundingSphere.center;if(Gn.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Nr.setFromBufferAttribute(a),this.morphTargetsRelative?(hn.addVectors(Gn.min,Nr.min),Gn.expandByPoint(hn),hn.addVectors(Gn.max,Nr.max),Gn.expandByPoint(hn)):(Gn.expandByPoint(Nr.min),Gn.expandByPoint(Nr.max))}Gn.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)hn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(hn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,d=a.count;c<d;c++)hn.fromBufferAttribute(a,c),l&&(Ks.fromBufferAttribute(e,c),hn.add(Ks)),s=Math.max(s,n.distanceToSquared(hn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new $t(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let D=0;D<n.count;D++)a[D]=new ve,l[D]=new ve;let c=new ve,d=new ve,p=new ve,f=new Ut,v=new Ut,y=new Ut,_=new ve,m=new ve;function h(D,b,M){c.fromBufferAttribute(n,D),d.fromBufferAttribute(n,b),p.fromBufferAttribute(n,M),f.fromBufferAttribute(r,D),v.fromBufferAttribute(r,b),y.fromBufferAttribute(r,M),d.sub(c),p.sub(c),v.sub(f),y.sub(f);let C=1/(v.x*y.y-y.x*v.y);isFinite(C)&&(_.copy(d).multiplyScalar(y.y).addScaledVector(p,-v.y).multiplyScalar(C),m.copy(p).multiplyScalar(v.x).addScaledVector(d,-y.x).multiplyScalar(C),a[D].add(_),a[b].add(_),a[M].add(_),l[D].add(m),l[b].add(m),l[M].add(m))}let k=this.groups;k.length===0&&(k=[{start:0,count:e.count}]);for(let D=0,b=k.length;D<b;++D){let M=k[D],C=M.start,O=M.count;for(let N=C,K=C+O;N<K;N+=3)h(e.getX(N+0),e.getX(N+1),e.getX(N+2))}let z=new ve,w=new ve,H=new ve,L=new ve;function P(D){H.fromBufferAttribute(s,D),L.copy(H);let b=a[D];z.copy(b),z.sub(H.multiplyScalar(H.dot(b))).normalize(),w.crossVectors(L,b);let C=w.dot(l[D])<0?-1:1;o.setXYZW(D,z.x,z.y,z.z,C)}for(let D=0,b=k.length;D<b;++D){let M=k[D],C=M.start,O=M.count;for(let N=C,K=C+O;N<K;N+=3)P(e.getX(N+0)),P(e.getX(N+1)),P(e.getX(N+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new $t(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,v=n.count;f<v;f++)n.setXYZ(f,0,0,0);let s=new ve,r=new ve,o=new ve,a=new ve,l=new ve,c=new ve,d=new ve,p=new ve;if(e)for(let f=0,v=e.count;f<v;f+=3){let y=e.getX(f+0),_=e.getX(f+1),m=e.getX(f+2);s.fromBufferAttribute(t,y),r.fromBufferAttribute(t,_),o.fromBufferAttribute(t,m),d.subVectors(o,r),p.subVectors(s,r),d.cross(p),a.fromBufferAttribute(n,y),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,m),a.add(d),l.add(d),c.add(d),n.setXYZ(y,a.x,a.y,a.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,v=t.count;f<v;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),o.fromBufferAttribute(t,f+2),d.subVectors(o,r),p.subVectors(s,r),d.cross(p),n.setXYZ(f+0,d.x,d.y,d.z),n.setXYZ(f+1,d.x,d.y,d.z),n.setXYZ(f+2,d.x,d.y,d.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)hn.fromBufferAttribute(e,t),hn.normalize(),e.setXYZ(t,hn.x,hn.y,hn.z)}toNonIndexed(){function e(a,l){let c=a.array,d=a.itemSize,p=a.normalized,f=new c.constructor(l.length*d),v=0,y=0;for(let _=0,m=l.length;_<m;_++){a.isInterleavedBufferAttribute?v=l[_]*a.data.stride+a.offset:v=l[_]*d;for(let h=0;h<d;h++)f[y++]=c[v++]}return new $t(f,d,p)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,n);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let d=0,p=c.length;d<p;d++){let f=c[d],v=e(f,n);l.push(v)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],d=[];for(let p=0,f=c.length;p<f;p++){let v=c[p];d.push(v.toJSON(e.data))}d.length>0&&(s[l]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let s=e.attributes;for(let c in s){let d=s[c];this.setAttribute(c,d.clone(t))}let r=e.morphAttributes;for(let c in r){let d=[],p=r[c];for(let f=0,v=p.length;f<v;f++)d.push(p[f].clone(t));this.morphAttributes[c]=d}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,d=o.length;c<d;c++){let p=o[c];this.addGroup(p.start,p.count,p.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},dd=new Xt,us=new Zr,ba=new Ji,hd=new ve,Sa=new ve,Ea=new ve,wa=new ve,cl=new ve,Ta=new ve,pd=new ve,Aa=new ve,pn=class extends Qn{constructor(e=new ei,t=new Ya){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){Ta.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let d=a[l],p=r[l];d!==0&&(cl.fromBufferAttribute(p,e),o?Ta.addScaledVector(cl,d):Ta.addScaledVector(cl.sub(t),d))}t.add(Ta)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ba.copy(n.boundingSphere),ba.applyMatrix4(r),us.copy(e.ray).recast(e.near),!(ba.containsPoint(us.origin)===!1&&(us.intersectSphere(ba,hd)===null||us.origin.distanceToSquared(hd)>(e.far-e.near)**2))&&(dd.copy(r).invert(),us.copy(e.ray).applyMatrix4(dd),!(n.boundingBox!==null&&us.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,us)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,d=r.attributes.uv1,p=r.attributes.normal,f=r.groups,v=r.drawRange;if(a!==null)if(Array.isArray(o))for(let y=0,_=f.length;y<_;y++){let m=f[y],h=o[m.materialIndex],k=Math.max(m.start,v.start),z=Math.min(a.count,Math.min(m.start+m.count,v.start+v.count));for(let w=k,H=z;w<H;w+=3){let L=a.getX(w),P=a.getX(w+1),D=a.getX(w+2);s=ka(this,h,e,n,c,d,p,L,P,D),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let y=Math.max(0,v.start),_=Math.min(a.count,v.start+v.count);for(let m=y,h=_;m<h;m+=3){let k=a.getX(m),z=a.getX(m+1),w=a.getX(m+2);s=ka(this,o,e,n,c,d,p,k,z,w),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let y=0,_=f.length;y<_;y++){let m=f[y],h=o[m.materialIndex],k=Math.max(m.start,v.start),z=Math.min(l.count,Math.min(m.start+m.count,v.start+v.count));for(let w=k,H=z;w<H;w+=3){let L=w,P=w+1,D=w+2;s=ka(this,h,e,n,c,d,p,L,P,D),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let y=Math.max(0,v.start),_=Math.min(l.count,v.start+v.count);for(let m=y,h=_;m<h;m+=3){let k=m,z=m+1,w=m+2;s=ka(this,o,e,n,c,d,p,k,z,w),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function bm(i,e,t,n,s,r,o,a){let l;if(e.side===Un?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,e.side===$i,a),l===null)return null;Aa.copy(a),Aa.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(Aa);return c<t.near||c>t.far?null:{distance:c,point:Aa.clone(),object:i}}function ka(i,e,t,n,s,r,o,a,l,c){i.getVertexPosition(a,Sa),i.getVertexPosition(l,Ea),i.getVertexPosition(c,wa);let d=bm(i,e,t,n,Sa,Ea,wa,pd);if(d){let p=new ve;vs.getBarycoord(pd,Sa,Ea,wa,p),s&&(d.uv=vs.getInterpolatedAttribute(s,a,l,c,p,new Ut)),r&&(d.uv1=vs.getInterpolatedAttribute(r,a,l,c,p,new Ut)),o&&(d.normal=vs.getInterpolatedAttribute(o,a,l,c,p,new ve),d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1));let f={a,b:l,c,normal:new ve,materialIndex:0};vs.getNormal(Sa,Ea,wa,f.normal),d.face=f,d.barycoord=p}return d}var bs=class i extends ei{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],d=[],p=[],f=0,v=0;y("z","y","x",-1,-1,n,t,e,o,r,0),y("z","y","x",1,-1,n,t,-e,o,r,1),y("x","z","y",1,1,e,n,t,s,o,2),y("x","z","y",1,-1,e,n,-t,s,o,3),y("x","y","z",1,-1,e,t,n,s,r,4),y("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Di(c,3)),this.setAttribute("normal",new Di(d,3)),this.setAttribute("uv",new Di(p,2));function y(_,m,h,k,z,w,H,L,P,D,b){let M=w/P,C=H/D,O=w/2,N=H/2,K=L/2,ue=P+1,G=D+1,$=0,B=0,Ue=new ve;for(let re=0;re<G;re++){let Ce=re*C-N;for(let Be=0;Be<ue;Be++){let nt=Be*M-O;Ue[_]=nt*k,Ue[m]=Ce*z,Ue[h]=K,c.push(Ue.x,Ue.y,Ue.z),Ue[_]=0,Ue[m]=0,Ue[h]=L>0?1:-1,d.push(Ue.x,Ue.y,Ue.z),p.push(Be/P),p.push(1-re/D),$+=1}}for(let re=0;re<D;re++)for(let Ce=0;Ce<P;Ce++){let Be=f+Ce+ue*re,nt=f+Ce+ue*(re+1),pe=f+(Ce+1)+ue*(re+1),Ae=f+(Ce+1)+ue*re;l.push(Be,nt,Ae),l.push(nt,pe,Ae),B+=6}a.addGroup(v,B,b),v+=B,f+=$}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function fr(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function wn(i){let e={};for(let t=0;t<i.length;t++){let n=fr(i[t]);for(let s in n)e[s]=n[s]}return e}function Sm(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function lh(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:It.workingColorSpace}var Em={clone:fr,merge:wn},wm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Tm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,vn=class extends Ms{static get type(){return"ShaderMaterial"}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=wm,this.fragmentShader=Tm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=fr(e.uniforms),this.uniformsGroups=Sm(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Ka=class extends Qn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Xt,this.projectionMatrix=new Xt,this.projectionMatrixInverse=new Xt,this.coordinateSystem=Ii}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Xi=new ve,fd=new Ut,md=new Ut,An=class extends Ka{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Xr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Hr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Xr*2*Math.atan(Math.tan(Hr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Xi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Xi.x,Xi.y).multiplyScalar(-e/Xi.z),Xi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Xi.x,Xi.y).multiplyScalar(-e/Xi.z)}getViewSize(e,t){return this.getViewBounds(e,fd,md),t.subVectors(md,fd)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Hr*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Js=-90,Qs=1,ac=class extends Qn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new An(Js,Qs,e,t);s.layers=this.layers,this.add(s);let r=new An(Js,Qs,e,t);r.layers=this.layers,this.add(r);let o=new An(Js,Qs,e,t);o.layers=this.layers,this.add(o);let a=new An(Js,Qs,e,t);a.layers=this.layers,this.add(a);let l=new An(Js,Qs,e,t);l.layers=this.layers,this.add(l);let c=new An(Js,Qs,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===Ii)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===ja)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,d]=this.children,p=e.getRenderTarget(),f=e.getActiveCubeFace(),v=e.getActiveMipmapLevel(),y=e.xr.enabled;e.xr.enabled=!1;let _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,o),e.setRenderTarget(n,2,s),e.render(t,a),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=_,e.setRenderTarget(n,5,s),e.render(t,d),e.setRenderTarget(p,f,v),e.xr.enabled=y,n.texture.needsPMREMUpdate=!0}},Ja=class extends Xn{constructor(e,t,n,s,r,o,a,l,c,d){e=e!==void 0?e:[],t=t!==void 0?t:ur,super(e,t,n,s,r,o,a,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},oc=class extends kn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Ja(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:jn}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new bs(5,5,5),r=new vn({name:"CubemapFromEquirect",uniforms:fr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Un,blending:Yi});r.uniforms.tEquirect.value=t;let o=new pn(s,r),a=t.minFilter;return t.minFilter===xs&&(t.minFilter=jn),new ac(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t,n,s){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},ul=new ve,Am=new ve,km=new Et,li=class{constructor(e=new ve(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=ul.subVectors(n,t).cross(Am.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(ul),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||km.getNormalMatrix(e),s=this.coplanarPoint(ul).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},ds=new Ji,za=new ve,Qa=class{constructor(e=new li,t=new li,n=new li,s=new li,r=new li,o=new li){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Ii){let n=this.planes,s=e.elements,r=s[0],o=s[1],a=s[2],l=s[3],c=s[4],d=s[5],p=s[6],f=s[7],v=s[8],y=s[9],_=s[10],m=s[11],h=s[12],k=s[13],z=s[14],w=s[15];if(n[0].setComponents(l-r,f-c,m-v,w-h).normalize(),n[1].setComponents(l+r,f+c,m+v,w+h).normalize(),n[2].setComponents(l+o,f+d,m+y,w+k).normalize(),n[3].setComponents(l-o,f-d,m-y,w-k).normalize(),n[4].setComponents(l-a,f-p,m-_,w-z).normalize(),t===Ii)n[5].setComponents(l+a,f+p,m+_,w+z).normalize();else if(t===ja)n[5].setComponents(a,p,_,z).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ds.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ds.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ds)}intersectsSprite(e){return ds.center.set(0,0,0),ds.radius=.7071067811865476,ds.applyMatrix4(e.matrixWorld),this.intersectsSphere(ds)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(za.x=s.normal.x>0?e.max.x:e.min.x,za.y=s.normal.y>0?e.max.y:e.min.y,za.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(za)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function ch(){let i=null,e=!1,t=null,n=null;function s(r,o){t(r,o),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function zm(i){let e=new WeakMap;function t(a,l){let c=a.array,d=a.usage,p=c.byteLength,f=i.createBuffer();i.bindBuffer(l,f),i.bufferData(l,c,d),a.onUploadCallback();let v;if(c instanceof Float32Array)v=i.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?v=i.HALF_FLOAT:v=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)v=i.SHORT;else if(c instanceof Uint32Array)v=i.UNSIGNED_INT;else if(c instanceof Int32Array)v=i.INT;else if(c instanceof Int8Array)v=i.BYTE;else if(c instanceof Uint8Array)v=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)v=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:v,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:p}}function n(a,l,c){let d=l.array,p=l.updateRanges;if(i.bindBuffer(c,a),p.length===0)i.bufferSubData(c,0,d);else{p.sort((v,y)=>v.start-y.start);let f=0;for(let v=1;v<p.length;v++){let y=p[f],_=p[v];_.start<=y.start+y.count+1?y.count=Math.max(y.count,_.start+_.count-y.start):(++f,p[f]=_)}p.length=f+1;for(let v=0,y=p.length;v<y;v++){let _=p[v];i.bufferSubData(c,_.start*d.BYTES_PER_ELEMENT,d,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(i.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let d=e.get(a);(!d||d.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var mr=class i extends ei{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),l=Math.floor(s),c=a+1,d=l+1,p=e/a,f=t/l,v=[],y=[],_=[],m=[];for(let h=0;h<d;h++){let k=h*f-o;for(let z=0;z<c;z++){let w=z*p-r;y.push(w,-k,0),_.push(0,0,1),m.push(z/a),m.push(1-h/l)}}for(let h=0;h<l;h++)for(let k=0;k<a;k++){let z=k+c*h,w=k+c*(h+1),H=k+1+c*(h+1),L=k+1+c*h;v.push(z,w,L),v.push(w,H,L)}this.setIndex(v),this.setAttribute("position",new Di(y,3)),this.setAttribute("normal",new Di(_,3)),this.setAttribute("uv",new Di(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},Cm=`#ifdef USE_ALPHAHASH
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
#endif`,Nm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Fm=`#ifdef USE_BATCHING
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
#endif`,rv=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,av="gl_FragColor = linearToOutputTexel( gl_FragColor );",ov=`vec4 LinearTransferOETF( in vec4 value ) {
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
#endif`,Nv=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Fv=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
}`,rg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ag=`vec4 mvPosition = vec4( transformed, 1.0 );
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
}`,Ng=`#define DISTANCE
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
}`,Fg=`#define DISTANCE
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
}`,r0=`#include <common>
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
}`,a0=`uniform vec3 color;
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
}`,Tt={alphahash_fragment:Cm,alphahash_pars_fragment:Rm,alphamap_fragment:Pm,alphamap_pars_fragment:Im,alphatest_fragment:Lm,alphatest_pars_fragment:Dm,aomap_fragment:Um,aomap_pars_fragment:Nm,batching_pars_vertex:Fm,batching_vertex:Om,begin_vertex:Bm,beginnormal_vertex:Vm,bsdfs:Hm,iridescence_fragment:Gm,bumpmap_pars_fragment:jm,clipping_planes_fragment:Wm,clipping_planes_pars_fragment:Xm,clipping_planes_pars_vertex:Zm,clipping_planes_vertex:Ym,color_fragment:qm,color_pars_fragment:$m,color_pars_vertex:Km,color_vertex:Jm,common:Qm,cube_uv_reflection_fragment:ev,defaultnormal_vertex:tv,displacementmap_pars_vertex:nv,displacementmap_vertex:iv,emissivemap_fragment:sv,emissivemap_pars_fragment:rv,colorspace_fragment:av,colorspace_pars_fragment:ov,envmap_fragment:lv,envmap_common_pars_fragment:cv,envmap_pars_fragment:uv,envmap_pars_vertex:dv,envmap_physical_pars_fragment:bv,envmap_vertex:hv,fog_vertex:pv,fog_pars_vertex:fv,fog_fragment:mv,fog_pars_fragment:vv,gradientmap_pars_fragment:gv,lightmap_pars_fragment:yv,lights_lambert_fragment:xv,lights_lambert_pars_fragment:_v,lights_pars_begin:Mv,lights_toon_fragment:Sv,lights_toon_pars_fragment:Ev,lights_phong_fragment:wv,lights_phong_pars_fragment:Tv,lights_physical_fragment:Av,lights_physical_pars_fragment:kv,lights_fragment_begin:zv,lights_fragment_maps:Cv,lights_fragment_end:Rv,logdepthbuf_fragment:Pv,logdepthbuf_pars_fragment:Iv,logdepthbuf_pars_vertex:Lv,logdepthbuf_vertex:Dv,map_fragment:Uv,map_pars_fragment:Nv,map_particle_fragment:Fv,map_particle_pars_fragment:Ov,metalnessmap_fragment:Bv,metalnessmap_pars_fragment:Vv,morphinstance_vertex:Hv,morphcolor_vertex:Gv,morphnormal_vertex:jv,morphtarget_pars_vertex:Wv,morphtarget_vertex:Xv,normal_fragment_begin:Zv,normal_fragment_maps:Yv,normal_pars_fragment:qv,normal_pars_vertex:$v,normal_vertex:Kv,normalmap_pars_fragment:Jv,clearcoat_normal_fragment_begin:Qv,clearcoat_normal_fragment_maps:eg,clearcoat_pars_fragment:tg,iridescence_pars_fragment:ng,opaque_fragment:ig,packing:sg,premultiplied_alpha_fragment:rg,project_vertex:ag,dithering_fragment:og,dithering_pars_fragment:lg,roughnessmap_fragment:cg,roughnessmap_pars_fragment:ug,shadowmap_pars_fragment:dg,shadowmap_pars_vertex:hg,shadowmap_vertex:pg,shadowmask_pars_fragment:fg,skinbase_vertex:mg,skinning_pars_vertex:vg,skinning_vertex:gg,skinnormal_vertex:yg,specularmap_fragment:xg,specularmap_pars_fragment:_g,tonemapping_fragment:Mg,tonemapping_pars_fragment:bg,transmission_fragment:Sg,transmission_pars_fragment:Eg,uv_pars_fragment:wg,uv_pars_vertex:Tg,uv_vertex:Ag,worldpos_vertex:kg,background_vert:zg,background_frag:Cg,backgroundCube_vert:Rg,backgroundCube_frag:Pg,cube_vert:Ig,cube_frag:Lg,depth_vert:Dg,depth_frag:Ug,distanceRGBA_vert:Ng,distanceRGBA_frag:Fg,equirect_vert:Og,equirect_frag:Bg,linedashed_vert:Vg,linedashed_frag:Hg,meshbasic_vert:Gg,meshbasic_frag:jg,meshlambert_vert:Wg,meshlambert_frag:Xg,meshmatcap_vert:Zg,meshmatcap_frag:Yg,meshnormal_vert:qg,meshnormal_frag:$g,meshphong_vert:Kg,meshphong_frag:Jg,meshphysical_vert:Qg,meshphysical_frag:e0,meshtoon_vert:t0,meshtoon_frag:n0,points_vert:i0,points_frag:s0,shadow_vert:r0,shadow_frag:a0,sprite_vert:o0,sprite_frag:l0},Qe={common:{diffuse:{value:new Ct(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Et},alphaMap:{value:null},alphaMapTransform:{value:new Et},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Et}},envmap:{envMap:{value:null},envMapRotation:{value:new Et},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Et}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Et}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Et},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Et},normalScale:{value:new Ut(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Et},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Et}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Et}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Et}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ct(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ct(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Et},alphaTest:{value:0},uvTransform:{value:new Et}},sprite:{diffuse:{value:new Ct(16777215)},opacity:{value:1},center:{value:new Ut(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Et},alphaMap:{value:null},alphaMapTransform:{value:new Et},alphaTest:{value:0}}},vi={basic:{uniforms:wn([Qe.common,Qe.specularmap,Qe.envmap,Qe.aomap,Qe.lightmap,Qe.fog]),vertexShader:Tt.meshbasic_vert,fragmentShader:Tt.meshbasic_frag},lambert:{uniforms:wn([Qe.common,Qe.specularmap,Qe.envmap,Qe.aomap,Qe.lightmap,Qe.emissivemap,Qe.bumpmap,Qe.normalmap,Qe.displacementmap,Qe.fog,Qe.lights,{emissive:{value:new Ct(0)}}]),vertexShader:Tt.meshlambert_vert,fragmentShader:Tt.meshlambert_frag},phong:{uniforms:wn([Qe.common,Qe.specularmap,Qe.envmap,Qe.aomap,Qe.lightmap,Qe.emissivemap,Qe.bumpmap,Qe.normalmap,Qe.displacementmap,Qe.fog,Qe.lights,{emissive:{value:new Ct(0)},specular:{value:new Ct(1118481)},shininess:{value:30}}]),vertexShader:Tt.meshphong_vert,fragmentShader:Tt.meshphong_frag},standard:{uniforms:wn([Qe.common,Qe.envmap,Qe.aomap,Qe.lightmap,Qe.emissivemap,Qe.bumpmap,Qe.normalmap,Qe.displacementmap,Qe.roughnessmap,Qe.metalnessmap,Qe.fog,Qe.lights,{emissive:{value:new Ct(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Tt.meshphysical_vert,fragmentShader:Tt.meshphysical_frag},toon:{uniforms:wn([Qe.common,Qe.aomap,Qe.lightmap,Qe.emissivemap,Qe.bumpmap,Qe.normalmap,Qe.displacementmap,Qe.gradientmap,Qe.fog,Qe.lights,{emissive:{value:new Ct(0)}}]),vertexShader:Tt.meshtoon_vert,fragmentShader:Tt.meshtoon_frag},matcap:{uniforms:wn([Qe.common,Qe.bumpmap,Qe.normalmap,Qe.displacementmap,Qe.fog,{matcap:{value:null}}]),vertexShader:Tt.meshmatcap_vert,fragmentShader:Tt.meshmatcap_frag},points:{uniforms:wn([Qe.points,Qe.fog]),vertexShader:Tt.points_vert,fragmentShader:Tt.points_frag},dashed:{uniforms:wn([Qe.common,Qe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Tt.linedashed_vert,fragmentShader:Tt.linedashed_frag},depth:{uniforms:wn([Qe.common,Qe.displacementmap]),vertexShader:Tt.depth_vert,fragmentShader:Tt.depth_frag},normal:{uniforms:wn([Qe.common,Qe.bumpmap,Qe.normalmap,Qe.displacementmap,{opacity:{value:1}}]),vertexShader:Tt.meshnormal_vert,fragmentShader:Tt.meshnormal_frag},sprite:{uniforms:wn([Qe.sprite,Qe.fog]),vertexShader:Tt.sprite_vert,fragmentShader:Tt.sprite_frag},background:{uniforms:{uvTransform:{value:new Et},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Tt.background_vert,fragmentShader:Tt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Et}},vertexShader:Tt.backgroundCube_vert,fragmentShader:Tt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Tt.cube_vert,fragmentShader:Tt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Tt.equirect_vert,fragmentShader:Tt.equirect_frag},distanceRGBA:{uniforms:wn([Qe.common,Qe.displacementmap,{referencePosition:{value:new ve},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Tt.distanceRGBA_vert,fragmentShader:Tt.distanceRGBA_frag},shadow:{uniforms:wn([Qe.lights,Qe.fog,{color:{value:new Ct(0)},opacity:{value:1}}]),vertexShader:Tt.shadow_vert,fragmentShader:Tt.shadow_frag}};vi.physical={uniforms:wn([vi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Et},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Et},clearcoatNormalScale:{value:new Ut(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Et},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Et},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Et},sheen:{value:0},sheenColor:{value:new Ct(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Et},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Et},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Et},transmissionSamplerSize:{value:new Ut},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Et},attenuationDistance:{value:0},attenuationColor:{value:new Ct(0)},specularColor:{value:new Ct(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Et},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Et},anisotropyVector:{value:new Ut},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Et}}]),vertexShader:Tt.meshphysical_vert,fragmentShader:Tt.meshphysical_frag};var Ca={r:0,b:0,g:0},hs=new Ni,c0=new Xt;function u0(i,e,t,n,s,r,o){let a=new Ct(0),l=r===!0?0:1,c,d,p=null,f=0,v=null;function y(k){let z=k.isScene===!0?k.background:null;return z&&z.isTexture&&(z=(k.backgroundBlurriness>0?t:e).get(z)),z}function _(k){let z=!1,w=y(k);w===null?h(a,l):w&&w.isColor&&(h(w,1),z=!0);let H=i.xr.getEnvironmentBlendMode();H==="additive"?n.buffers.color.setClear(0,0,0,1,o):H==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||z)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(k,z){let w=y(z);w&&(w.isCubeTexture||w.mapping===co)?(d===void 0&&(d=new pn(new bs(1,1,1),new vn({name:"BackgroundCubeMaterial",uniforms:fr(vi.backgroundCube.uniforms),vertexShader:vi.backgroundCube.vertexShader,fragmentShader:vi.backgroundCube.fragmentShader,side:Un,depthTest:!1,depthWrite:!1,fog:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(H,L,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),hs.copy(z.backgroundRotation),hs.x*=-1,hs.y*=-1,hs.z*=-1,w.isCubeTexture&&w.isRenderTargetTexture===!1&&(hs.y*=-1,hs.z*=-1),d.material.uniforms.envMap.value=w,d.material.uniforms.flipEnvMap.value=w.isCubeTexture&&w.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=z.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=z.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(c0.makeRotationFromEuler(hs)),d.material.toneMapped=It.getTransfer(w.colorSpace)!==Vt,(p!==w||f!==w.version||v!==i.toneMapping)&&(d.material.needsUpdate=!0,p=w,f=w.version,v=i.toneMapping),d.layers.enableAll(),k.unshift(d,d.geometry,d.material,0,0,null)):w&&w.isTexture&&(c===void 0&&(c=new pn(new mr(2,2),new vn({name:"BackgroundMaterial",uniforms:fr(vi.background.uniforms),vertexShader:vi.background.vertexShader,fragmentShader:vi.background.fragmentShader,side:$i,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=w,c.material.uniforms.backgroundIntensity.value=z.backgroundIntensity,c.material.toneMapped=It.getTransfer(w.colorSpace)!==Vt,w.matrixAutoUpdate===!0&&w.updateMatrix(),c.material.uniforms.uvTransform.value.copy(w.matrix),(p!==w||f!==w.version||v!==i.toneMapping)&&(c.material.needsUpdate=!0,p=w,f=w.version,v=i.toneMapping),c.layers.enableAll(),k.unshift(c,c.geometry,c.material,0,0,null))}function h(k,z){k.getRGB(Ca,lh(i)),n.buffers.color.setClear(Ca.r,Ca.g,Ca.b,z,o)}return{getClearColor:function(){return a},setClearColor:function(k,z=1){a.set(k),l=z,h(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(k){l=k,h(a,l)},render:_,addToRenderList:m}}function d0(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(M,C,O,N,K){let ue=!1,G=p(N,O,C);r!==G&&(r=G,c(r.object)),ue=v(M,N,O,K),ue&&y(M,N,O,K),K!==null&&e.update(K,i.ELEMENT_ARRAY_BUFFER),(ue||o)&&(o=!1,w(M,C,O,N),K!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(K).buffer))}function l(){return i.createVertexArray()}function c(M){return i.bindVertexArray(M)}function d(M){return i.deleteVertexArray(M)}function p(M,C,O){let N=O.wireframe===!0,K=n[M.id];K===void 0&&(K={},n[M.id]=K);let ue=K[C.id];ue===void 0&&(ue={},K[C.id]=ue);let G=ue[N];return G===void 0&&(G=f(l()),ue[N]=G),G}function f(M){let C=[],O=[],N=[];for(let K=0;K<t;K++)C[K]=0,O[K]=0,N[K]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:O,attributeDivisors:N,object:M,attributes:{},index:null}}function v(M,C,O,N){let K=r.attributes,ue=C.attributes,G=0,$=O.getAttributes();for(let B in $)if($[B].location>=0){let re=K[B],Ce=ue[B];if(Ce===void 0&&(B==="instanceMatrix"&&M.instanceMatrix&&(Ce=M.instanceMatrix),B==="instanceColor"&&M.instanceColor&&(Ce=M.instanceColor)),re===void 0||re.attribute!==Ce||Ce&&re.data!==Ce.data)return!0;G++}return r.attributesNum!==G||r.index!==N}function y(M,C,O,N){let K={},ue=C.attributes,G=0,$=O.getAttributes();for(let B in $)if($[B].location>=0){let re=ue[B];re===void 0&&(B==="instanceMatrix"&&M.instanceMatrix&&(re=M.instanceMatrix),B==="instanceColor"&&M.instanceColor&&(re=M.instanceColor));let Ce={};Ce.attribute=re,re&&re.data&&(Ce.data=re.data),K[B]=Ce,G++}r.attributes=K,r.attributesNum=G,r.index=N}function _(){let M=r.newAttributes;for(let C=0,O=M.length;C<O;C++)M[C]=0}function m(M){h(M,0)}function h(M,C){let O=r.newAttributes,N=r.enabledAttributes,K=r.attributeDivisors;O[M]=1,N[M]===0&&(i.enableVertexAttribArray(M),N[M]=1),K[M]!==C&&(i.vertexAttribDivisor(M,C),K[M]=C)}function k(){let M=r.newAttributes,C=r.enabledAttributes;for(let O=0,N=C.length;O<N;O++)C[O]!==M[O]&&(i.disableVertexAttribArray(O),C[O]=0)}function z(M,C,O,N,K,ue,G){G===!0?i.vertexAttribIPointer(M,C,O,K,ue):i.vertexAttribPointer(M,C,O,N,K,ue)}function w(M,C,O,N){_();let K=N.attributes,ue=O.getAttributes(),G=C.defaultAttributeValues;for(let $ in ue){let B=ue[$];if(B.location>=0){let Ue=K[$];if(Ue===void 0&&($==="instanceMatrix"&&M.instanceMatrix&&(Ue=M.instanceMatrix),$==="instanceColor"&&M.instanceColor&&(Ue=M.instanceColor)),Ue!==void 0){let re=Ue.normalized,Ce=Ue.itemSize,Be=e.get(Ue);if(Be===void 0)continue;let nt=Be.buffer,pe=Be.type,Ae=Be.bytesPerElement,we=pe===i.INT||pe===i.UNSIGNED_INT||Ue.gpuType===Dc;if(Ue.isInterleavedBufferAttribute){let De=Ue.data,Ge=De.stride,Ke=Ue.offset;if(De.isInstancedInterleavedBuffer){for(let Ve=0;Ve<B.locationSize;Ve++)h(B.location+Ve,De.meshPerAttribute);M.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=De.meshPerAttribute*De.count)}else for(let Ve=0;Ve<B.locationSize;Ve++)m(B.location+Ve);i.bindBuffer(i.ARRAY_BUFFER,nt);for(let Ve=0;Ve<B.locationSize;Ve++)z(B.location+Ve,Ce/B.locationSize,pe,re,Ge*Ae,(Ke+Ce/B.locationSize*Ve)*Ae,we)}else{if(Ue.isInstancedBufferAttribute){for(let De=0;De<B.locationSize;De++)h(B.location+De,Ue.meshPerAttribute);M.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=Ue.meshPerAttribute*Ue.count)}else for(let De=0;De<B.locationSize;De++)m(B.location+De);i.bindBuffer(i.ARRAY_BUFFER,nt);for(let De=0;De<B.locationSize;De++)z(B.location+De,Ce/B.locationSize,pe,re,Ce*Ae,Ce/B.locationSize*De*Ae,we)}}else if(G!==void 0){let re=G[$];if(re!==void 0)switch(re.length){case 2:i.vertexAttrib2fv(B.location,re);break;case 3:i.vertexAttrib3fv(B.location,re);break;case 4:i.vertexAttrib4fv(B.location,re);break;default:i.vertexAttrib1fv(B.location,re)}}}}k()}function H(){D();for(let M in n){let C=n[M];for(let O in C){let N=C[O];for(let K in N)d(N[K].object),delete N[K];delete C[O]}delete n[M]}}function L(M){if(n[M.id]===void 0)return;let C=n[M.id];for(let O in C){let N=C[O];for(let K in N)d(N[K].object),delete N[K];delete C[O]}delete n[M.id]}function P(M){for(let C in n){let O=n[C];if(O[M.id]===void 0)continue;let N=O[M.id];for(let K in N)d(N[K].object),delete N[K];delete O[M.id]}}function D(){b(),o=!0,r!==s&&(r=s,c(r.object))}function b(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:D,resetDefaultState:b,dispose:H,releaseStatesOfGeometry:L,releaseStatesOfProgram:P,initAttributes:_,enableAttribute:m,disableUnusedAttributes:k}}function h0(i,e,t){let n;function s(c){n=c}function r(c,d){i.drawArrays(n,c,d),t.update(d,n,1)}function o(c,d,p){p!==0&&(i.drawArraysInstanced(n,c,d,p),t.update(d,n,p))}function a(c,d,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,d,0,p);let v=0;for(let y=0;y<p;y++)v+=d[y];t.update(v,n,1)}function l(c,d,p,f){if(p===0)return;let v=e.get("WEBGL_multi_draw");if(v===null)for(let y=0;y<c.length;y++)o(c[y],d[y],f[y]);else{v.multiDrawArraysInstancedWEBGL(n,c,0,d,0,f,0,p);let y=0;for(let _=0;_<p;_++)y+=d[_]*f[_];t.update(y,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function p0(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let P=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(P.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(P){return!(P!==Dn&&n.convert(P)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(P){let D=P===ws&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(P!==Wn&&n.convert(P)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&P!==gi&&!D)}function l(P){if(P==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";P="mediump"}return P==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",d=l(c);d!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);let p=t.logarithmicDepthBuffer===!0,f=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),v=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),h=i.getParameter(i.MAX_VERTEX_ATTRIBS),k=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),z=i.getParameter(i.MAX_VARYING_VECTORS),w=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),H=y>0,L=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:p,reverseDepthBuffer:f,maxTextures:v,maxVertexTextures:y,maxTextureSize:_,maxCubemapSize:m,maxAttributes:h,maxVertexUniforms:k,maxVaryings:z,maxFragmentUniforms:w,vertexTextures:H,maxSamples:L}}function f0(i){let e=this,t=null,n=0,s=!1,r=!1,o=new li,a=new Et,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(p,f){let v=p.length!==0||f||n!==0||s;return s=f,n=p.length,v},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(p,f){t=d(p,f,0)},this.setState=function(p,f,v){let y=p.clippingPlanes,_=p.clipIntersection,m=p.clipShadows,h=i.get(p);if(!s||y===null||y.length===0||r&&!m)r?d(null):c();else{let k=r?0:n,z=k*4,w=h.clippingState||null;l.value=w,w=d(y,f,z,v);for(let H=0;H!==z;++H)w[H]=t[H];h.clippingState=w,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=k}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function d(p,f,v,y){let _=p!==null?p.length:0,m=null;if(_!==0){if(m=l.value,y!==!0||m===null){let h=v+_*4,k=f.matrixWorldInverse;a.getNormalMatrix(k),(m===null||m.length<h)&&(m=new Float32Array(h));for(let z=0,w=v;z!==_;++z,w+=4)o.copy(p[z]).applyMatrix4(k,a),o.normal.toArray(m,w),m[w+3]=o.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,m}}function m0(i){let e=new WeakMap;function t(o,a){return a===Tl?o.mapping=ur:a===Al&&(o.mapping=dr),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Tl||a===Al)if(e.has(o)){let l=e.get(o).texture;return t(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new oc(l.height);return c.fromEquirectangularTexture(i,o),e.set(o,c),o.addEventListener("dispose",s),t(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=e.get(a);l!==void 0&&(e.delete(a),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var vr=class extends Ka{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=d*this.view.offsetY,l=a-d*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},ir=4,vd=[.125,.215,.35,.446,.526,.582],gs=20,dl=new vr,gd=new Ct,hl=null,pl=0,fl=0,ml=!1,fs=(1+Math.sqrt(5))/2,er=1/fs,yd=[new ve(-fs,er,0),new ve(fs,er,0),new ve(-er,0,fs),new ve(er,0,fs),new ve(0,fs,-er),new ve(0,fs,er),new ve(-1,1,-1),new ve(1,1,-1),new ve(-1,1,1),new ve(1,1,1)],eo=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100){hl=this._renderer.getRenderTarget(),pl=this._renderer.getActiveCubeFace(),fl=this._renderer.getActiveMipmapLevel(),ml=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,n,s,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Md(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=_d(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(hl,pl,fl),this._renderer.xr.enabled=ml,e.scissorTest=!1,Ra(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===ur||e.mapping===dr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),hl=this._renderer.getRenderTarget(),pl=this._renderer.getActiveCubeFace(),fl=this._renderer.getActiveMipmapLevel(),ml=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:jn,minFilter:jn,generateMipmaps:!1,type:ws,format:Dn,colorSpace:_r,depthBuffer:!1},s=xd(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=xd(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=v0(r)),this._blurMaterial=g0(r,e,t)}return s}_compileMaterial(e){let t=new pn(this._lodPlanes[0],e);this._renderer.compile(t,dl)}_sceneToCubeUV(e,t,n,s){let a=new An(90,1,t,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],d=this._renderer,p=d.autoClear,f=d.toneMapping;d.getClearColor(gd),d.toneMapping=qi,d.autoClear=!1;let v=new Ya({name:"PMREM.Background",side:Un,depthWrite:!1,depthTest:!1}),y=new pn(new bs,v),_=!1,m=e.background;m?m.isColor&&(v.color.copy(m),e.background=null,_=!0):(v.color.copy(gd),_=!0);for(let h=0;h<6;h++){let k=h%3;k===0?(a.up.set(0,l[h],0),a.lookAt(c[h],0,0)):k===1?(a.up.set(0,0,l[h]),a.lookAt(0,c[h],0)):(a.up.set(0,l[h],0),a.lookAt(0,0,c[h]));let z=this._cubeSize;Ra(s,k*z,h>2?z:0,z,z),d.setRenderTarget(s),_&&d.render(y,a),d.render(e,a)}y.geometry.dispose(),y.material.dispose(),d.toneMapping=f,d.autoClear=p,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===ur||e.mapping===dr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Md()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=_d());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new pn(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;let l=this._cubeSize;Ra(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(o,dl)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=yd[(s-r-1)%yd.length];this._blur(e,r-1,r,o,a)}t.autoClear=n}_blur(e,t,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,s,"latitudinal",r),this._halfBlur(o,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let d=3,p=new pn(this._lodPlanes[s],c),f=c.uniforms,v=this._sizeLods[n]-1,y=isFinite(r)?Math.PI/(2*v):2*Math.PI/(2*gs-1),_=r/y,m=isFinite(r)?1+Math.floor(d*_):gs;m>gs&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${gs}`);let h=[],k=0;for(let P=0;P<gs;++P){let D=P/_,b=Math.exp(-D*D/2);h.push(b),P===0?k+=b:P<m&&(k+=2*b)}for(let P=0;P<h.length;P++)h[P]=h[P]/k;f.envMap.value=e.texture,f.samples.value=m,f.weights.value=h,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:z}=this;f.dTheta.value=y,f.mipInt.value=z-n;let w=this._sizeLods[s],H=3*w*(s>z-ir?s-z+ir:0),L=4*(this._cubeSize-w);Ra(t,H,L,3*w,2*w),l.setRenderTarget(t),l.render(p,dl)}};function v0(i){let e=[],t=[],n=[],s=i,r=i-ir+1+vd.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);t.push(a);let l=1/a;o>i-ir?l=vd[o-i+ir-1]:o===0&&(l=0),n.push(l);let c=1/(a-2),d=-c,p=1+c,f=[d,d,p,d,p,p,d,d,p,p,d,p],v=6,y=6,_=3,m=2,h=1,k=new Float32Array(_*y*v),z=new Float32Array(m*y*v),w=new Float32Array(h*y*v);for(let L=0;L<v;L++){let P=L%3*2/3-1,D=L>2?0:-1,b=[P,D,0,P+2/3,D,0,P+2/3,D+1,0,P,D,0,P+2/3,D+1,0,P,D+1,0];k.set(b,_*y*L),z.set(f,m*y*L);let M=[L,L,L,L,L,L];w.set(M,h*y*L)}let H=new ei;H.setAttribute("position",new $t(k,_)),H.setAttribute("uv",new $t(z,m)),H.setAttribute("faceIndex",new $t(w,h)),e.push(H),s>ir&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function xd(i,e,t){let n=new kn(i,e,t);return n.texture.mapping=co,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ra(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function g0(i,e,t){let n=new Float32Array(gs),s=new ve(0,1,0);return new vn({name:"SphericalGaussianBlur",defines:{n:gs,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Gc(),fragmentShader:`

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
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function _d(){return new vn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Gc(),fragmentShader:`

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
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function Md(){return new vn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Gc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function Gc(){return`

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
	`}function y0(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){let l=a.mapping,c=l===Tl||l===Al,d=l===ur||l===dr;if(c||d){let p=e.get(a),f=p!==void 0?p.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return t===null&&(t=new eo(i)),p=c?t.fromEquirectangular(a,p):t.fromCubemap(a,p),p.texture.pmremVersion=a.pmremVersion,e.set(a,p),p.texture;if(p!==void 0)return p.texture;{let v=a.image;return c&&v&&v.height>0||d&&v&&s(v)?(t===null&&(t=new eo(i)),p=c?t.fromEquirectangular(a):t.fromCubemap(a),p.texture.pmremVersion=a.pmremVersion,e.set(a,p),a.addEventListener("dispose",r),p.texture):null}}}return a}function s(a){let l=0,c=6;for(let d=0;d<c;d++)a[d]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function x0(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Br("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function _0(i,e,t,n){let s={},r=new WeakMap;function o(p){let f=p.target;f.index!==null&&e.remove(f.index);for(let y in f.attributes)e.remove(f.attributes[y]);for(let y in f.morphAttributes){let _=f.morphAttributes[y];for(let m=0,h=_.length;m<h;m++)e.remove(_[m])}f.removeEventListener("dispose",o),delete s[f.id];let v=r.get(f);v&&(e.remove(v),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function a(p,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,t.memory.geometries++),f}function l(p){let f=p.attributes;for(let y in f)e.update(f[y],i.ARRAY_BUFFER);let v=p.morphAttributes;for(let y in v){let _=v[y];for(let m=0,h=_.length;m<h;m++)e.update(_[m],i.ARRAY_BUFFER)}}function c(p){let f=[],v=p.index,y=p.attributes.position,_=0;if(v!==null){let k=v.array;_=v.version;for(let z=0,w=k.length;z<w;z+=3){let H=k[z+0],L=k[z+1],P=k[z+2];f.push(H,L,L,P,P,H)}}else if(y!==void 0){let k=y.array;_=y.version;for(let z=0,w=k.length/3-1;z<w;z+=3){let H=z+0,L=z+1,P=z+2;f.push(H,L,L,P,P,H)}}else return;let m=new(ah(f)?$a:qa)(f,1);m.version=_;let h=r.get(p);h&&e.remove(h),r.set(p,m)}function d(p){let f=r.get(p);if(f){let v=p.index;v!==null&&f.version<v.version&&c(p)}else c(p);return r.get(p)}return{get:a,update:l,getWireframeAttribute:d}}function M0(i,e,t){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function l(f,v){i.drawElements(n,v,r,f*o),t.update(v,n,1)}function c(f,v,y){y!==0&&(i.drawElementsInstanced(n,v,r,f*o,y),t.update(v,n,y))}function d(f,v,y){if(y===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,v,0,r,f,0,y);let m=0;for(let h=0;h<y;h++)m+=v[h];t.update(m,n,1)}function p(f,v,y,_){if(y===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let h=0;h<f.length;h++)c(f[h]/o,v[h],_[h]);else{m.multiDrawElementsInstancedWEBGL(n,v,0,r,f,0,_,0,y);let h=0;for(let k=0;k<y;k++)h+=v[k]*_[k];t.update(h,n,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=d,this.renderMultiDrawInstances=p}function b0(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function S0(i,e,t){let n=new WeakMap,s=new Yt;function r(o,a,l){let c=o.morphTargetInfluences,d=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,p=d!==void 0?d.length:0,f=n.get(a);if(f===void 0||f.count!==p){let b=function(){P.dispose(),n.delete(a),a.removeEventListener("dispose",b)};f!==void 0&&f.texture.dispose();let v=a.morphAttributes.position!==void 0,y=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],h=a.morphAttributes.normal||[],k=a.morphAttributes.color||[],z=0;v===!0&&(z=1),y===!0&&(z=2),_===!0&&(z=3);let w=a.attributes.position.count*z,H=1;w>e.maxTextureSize&&(H=Math.ceil(w/e.maxTextureSize),w=e.maxTextureSize);let L=new Float32Array(w*H*4*p),P=new Za(L,w,H,p);P.type=gi,P.needsUpdate=!0;let D=z*4;for(let M=0;M<p;M++){let C=m[M],O=h[M],N=k[M],K=w*H*4*M;for(let ue=0;ue<C.count;ue++){let G=ue*D;v===!0&&(s.fromBufferAttribute(C,ue),L[K+G+0]=s.x,L[K+G+1]=s.y,L[K+G+2]=s.z,L[K+G+3]=0),y===!0&&(s.fromBufferAttribute(O,ue),L[K+G+4]=s.x,L[K+G+5]=s.y,L[K+G+6]=s.z,L[K+G+7]=0),_===!0&&(s.fromBufferAttribute(N,ue),L[K+G+8]=s.x,L[K+G+9]=s.y,L[K+G+10]=s.z,L[K+G+11]=N.itemSize===4?s.w:1)}}f={count:p,texture:P,size:new Ut(w,H)},n.set(a,f),a.addEventListener("dispose",b)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let v=0;for(let _=0;_<c.length;_++)v+=c[_];let y=a.morphTargetsRelative?1:1-v;l.getUniforms().setValue(i,"morphTargetBaseInfluence",y),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function E0(i,e,t,n){let s=new WeakMap;function r(l){let c=n.render.frame,d=l.geometry,p=e.get(l,d);if(s.get(p)!==c&&(e.update(p),s.set(p,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return p}function o(){s=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:o}}var to=class extends Xn{constructor(e,t,n,s,r,o,a,l,c,d=ar){if(d!==ar&&d!==pr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&d===ar&&(n=_s),n===void 0&&d===pr&&(n=hr),super(null,s,r,o,a,l,d,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=a!==void 0?a:bn,this.minFilter=l!==void 0?l:bn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},uh=new Xn,bd=new to(1,1),dh=new Za,hh=new rc,ph=new Ja,Sd=[],Ed=[],wd=new Float32Array(16),Td=new Float32Array(9),Ad=new Float32Array(4);function br(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Sd[s];if(r===void 0&&(r=new Float32Array(s),Sd[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function ln(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function cn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function ho(i,e){let t=Ed[e];t===void 0&&(t=new Int32Array(e),Ed[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function w0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function T0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ln(t,e))return;i.uniform2fv(this.addr,e),cn(t,e)}}function A0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(ln(t,e))return;i.uniform3fv(this.addr,e),cn(t,e)}}function k0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ln(t,e))return;i.uniform4fv(this.addr,e),cn(t,e)}}function z0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(ln(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),cn(t,e)}else{if(ln(t,n))return;Ad.set(n),i.uniformMatrix2fv(this.addr,!1,Ad),cn(t,n)}}function C0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(ln(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),cn(t,e)}else{if(ln(t,n))return;Td.set(n),i.uniformMatrix3fv(this.addr,!1,Td),cn(t,n)}}function R0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(ln(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),cn(t,e)}else{if(ln(t,n))return;wd.set(n),i.uniformMatrix4fv(this.addr,!1,wd),cn(t,n)}}function P0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function I0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ln(t,e))return;i.uniform2iv(this.addr,e),cn(t,e)}}function L0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(ln(t,e))return;i.uniform3iv(this.addr,e),cn(t,e)}}function D0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ln(t,e))return;i.uniform4iv(this.addr,e),cn(t,e)}}function U0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function N0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ln(t,e))return;i.uniform2uiv(this.addr,e),cn(t,e)}}function F0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(ln(t,e))return;i.uniform3uiv(this.addr,e),cn(t,e)}}function O0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ln(t,e))return;i.uniform4uiv(this.addr,e),cn(t,e)}}function B0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(bd.compareFunction=sh,r=bd):r=uh,t.setTexture2D(e||r,s)}function V0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||hh,s)}function H0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||ph,s)}function G0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||dh,s)}function j0(i){switch(i){case 5126:return w0;case 35664:return T0;case 35665:return A0;case 35666:return k0;case 35674:return z0;case 35675:return C0;case 35676:return R0;case 5124:case 35670:return P0;case 35667:case 35671:return I0;case 35668:case 35672:return L0;case 35669:case 35673:return D0;case 5125:return U0;case 36294:return N0;case 36295:return F0;case 36296:return O0;case 35678:case 36198:case 36298:case 36306:case 35682:return B0;case 35679:case 36299:case 36307:return V0;case 35680:case 36300:case 36308:case 36293:return H0;case 36289:case 36303:case 36311:case 36292:return G0}}function W0(i,e){i.uniform1fv(this.addr,e)}function X0(i,e){let t=br(e,this.size,2);i.uniform2fv(this.addr,t)}function Z0(i,e){let t=br(e,this.size,3);i.uniform3fv(this.addr,t)}function Y0(i,e){let t=br(e,this.size,4);i.uniform4fv(this.addr,t)}function q0(i,e){let t=br(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function $0(i,e){let t=br(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function K0(i,e){let t=br(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function J0(i,e){i.uniform1iv(this.addr,e)}function Q0(i,e){i.uniform2iv(this.addr,e)}function ey(i,e){i.uniform3iv(this.addr,e)}function ty(i,e){i.uniform4iv(this.addr,e)}function ny(i,e){i.uniform1uiv(this.addr,e)}function iy(i,e){i.uniform2uiv(this.addr,e)}function sy(i,e){i.uniform3uiv(this.addr,e)}function ry(i,e){i.uniform4uiv(this.addr,e)}function ay(i,e,t){let n=this.cache,s=e.length,r=ho(t,s);ln(n,r)||(i.uniform1iv(this.addr,r),cn(n,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||uh,r[o])}function oy(i,e,t){let n=this.cache,s=e.length,r=ho(t,s);ln(n,r)||(i.uniform1iv(this.addr,r),cn(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||hh,r[o])}function ly(i,e,t){let n=this.cache,s=e.length,r=ho(t,s);ln(n,r)||(i.uniform1iv(this.addr,r),cn(n,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||ph,r[o])}function cy(i,e,t){let n=this.cache,s=e.length,r=ho(t,s);ln(n,r)||(i.uniform1iv(this.addr,r),cn(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||dh,r[o])}function uy(i){switch(i){case 5126:return W0;case 35664:return X0;case 35665:return Z0;case 35666:return Y0;case 35674:return q0;case 35675:return $0;case 35676:return K0;case 5124:case 35670:return J0;case 35667:case 35671:return Q0;case 35668:case 35672:return ey;case 35669:case 35673:return ty;case 5125:return ny;case 36294:return iy;case 36295:return sy;case 36296:return ry;case 35678:case 36198:case 36298:case 36306:case 35682:return ay;case 35679:case 36299:case 36307:return oy;case 35680:case 36300:case 36308:case 36293:return ly;case 36289:case 36303:case 36311:case 36292:return cy}}var lc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=j0(t.type)}},cc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=uy(t.type)}},uc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},vl=/(\w+)(\])?(\[|\.)?/g;function kd(i,e){i.seq.push(e),i.map[e.id]=e}function dy(i,e,t){let n=i.name,s=n.length;for(vl.lastIndex=0;;){let r=vl.exec(n),o=vl.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){kd(t,c===void 0?new lc(a,i,e):new cc(a,i,e));break}else{let p=t.map[a];p===void 0&&(p=new uc(a),kd(t,p)),t=p}}}var lr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);dy(r,o,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function zd(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var hy=37297,py=0;function fy(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var Cd=new Et;function my(i){It._getMatrix(Cd,It.workingColorSpace,i);let e=`mat3( ${Cd.elements.map(t=>t.toFixed(4))} )`;switch(It.getTransfer(i)){case uo:return[e,"LinearTransferOETF"];case Vt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Rd(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+fy(i.getShaderSource(e),o)}else return s}function vy(i,e){let t=my(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function gy(i,e){let t;switch(e){case Tf:t="Linear";break;case Af:t="Reinhard";break;case kf:t="Cineon";break;case zf:t="ACESFilmic";break;case Rf:t="AgX";break;case Pf:t="Neutral";break;case Cf:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Pa=new ve;function yy(){It.getLuminanceCoefficients(Pa);let i=Pa.x.toFixed(4),e=Pa.y.toFixed(4),t=Pa.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function xy(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Vr).join(`
`)}function _y(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function My(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function Vr(i){return i!==""}function Pd(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Id(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var by=/^[ \t]*#include +<([\w\d./]+)>/gm;function dc(i){return i.replace(by,Ey)}var Sy=new Map;function Ey(i,e){let t=Tt[e];if(t===void 0){let n=Sy.get(e);if(n!==void 0)t=Tt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return dc(t)}var wy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ld(i){return i.replace(wy,Ty)}function Ty(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Dd(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}function Ay(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Xd?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===lf?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Ri&&(e="SHADOWMAP_TYPE_VSM"),e}function ky(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case ur:case dr:e="ENVMAP_TYPE_CUBE";break;case co:e="ENVMAP_TYPE_CUBE_UV";break}return e}function zy(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case dr:e="ENVMAP_MODE_REFRACTION";break}return e}function Cy(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Zd:e="ENVMAP_BLENDING_MULTIPLY";break;case Ef:e="ENVMAP_BLENDING_MIX";break;case wf:e="ENVMAP_BLENDING_ADD";break}return e}function Ry(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:n,maxMip:t}}function Py(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=Ay(t),c=ky(t),d=zy(t),p=Cy(t),f=Ry(t),v=xy(t),y=_y(r),_=s.createProgram(),m,h,k=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter(Vr).join(`
`),m.length>0&&(m+=`
`),h=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter(Vr).join(`
`),h.length>0&&(h+=`
`)):(m=[Dd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Vr).join(`
`),h=[Dd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+d:"",t.envMap?"#define "+p:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==qi?"#define TONE_MAPPING":"",t.toneMapping!==qi?Tt.tonemapping_pars_fragment:"",t.toneMapping!==qi?gy("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Tt.colorspace_pars_fragment,vy("linearToOutputTexel",t.outputColorSpace),yy(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Vr).join(`
`)),o=dc(o),o=Pd(o,t),o=Id(o,t),a=dc(a),a=Pd(a,t),a=Id(a,t),o=Ld(o),a=Ld(a),t.isRawShaderMaterial!==!0&&(k=`#version 300 es
`,m=[v,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,h=["#define varying in",t.glslVersion===Yu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Yu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+h);let z=k+m+o,w=k+h+a,H=zd(s,s.VERTEX_SHADER,z),L=zd(s,s.FRAGMENT_SHADER,w);s.attachShader(_,H),s.attachShader(_,L),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function P(C){if(i.debug.checkShaderErrors){let O=s.getProgramInfoLog(_).trim(),N=s.getShaderInfoLog(H).trim(),K=s.getShaderInfoLog(L).trim(),ue=!0,G=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(ue=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,H,L);else{let $=Rd(s,H,"vertex"),B=Rd(s,L,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+O+`
`+$+`
`+B)}else O!==""?console.warn("THREE.WebGLProgram: Program Info Log:",O):(N===""||K==="")&&(G=!1);G&&(C.diagnostics={runnable:ue,programLog:O,vertexShader:{log:N,prefix:m},fragmentShader:{log:K,prefix:h}})}s.deleteShader(H),s.deleteShader(L),D=new lr(s,_),b=My(s,_)}let D;this.getUniforms=function(){return D===void 0&&P(this),D};let b;this.getAttributes=function(){return b===void 0&&P(this),b};let M=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(_,hy)),M},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=py++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=H,this.fragmentShader=L,this}var Iy=0,hc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new pc(e),t.set(e,n)),n}},pc=class{constructor(e){this.id=Iy++,this.code=e,this.usedTimes=0}};function Ly(i,e,t,n,s,r,o){let a=new Yr,l=new hc,c=new Set,d=[],p=s.logarithmicDepthBuffer,f=s.vertexTextures,v=s.precision,y={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(b){return c.add(b),b===0?"uv":`uv${b}`}function m(b,M,C,O,N){let K=O.fog,ue=N.geometry,G=b.isMeshStandardMaterial?O.environment:null,$=(b.isMeshStandardMaterial?t:e).get(b.envMap||G),B=$&&$.mapping===co?$.image.height:null,Ue=y[b.type];b.precision!==null&&(v=s.getMaxPrecision(b.precision),v!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",v,"instead."));let re=ue.morphAttributes.position||ue.morphAttributes.normal||ue.morphAttributes.color,Ce=re!==void 0?re.length:0,Be=0;ue.morphAttributes.position!==void 0&&(Be=1),ue.morphAttributes.normal!==void 0&&(Be=2),ue.morphAttributes.color!==void 0&&(Be=3);let nt,pe,Ae,we;if(Ue){let Ee=vi[Ue];nt=Ee.vertexShader,pe=Ee.fragmentShader}else nt=b.vertexShader,pe=b.fragmentShader,l.update(b),Ae=l.getVertexShaderID(b),we=l.getFragmentShaderID(b);let De=i.getRenderTarget(),Ge=i.state.buffers.depth.getReversed(),Ke=N.isInstancedMesh===!0,Ve=N.isBatchedMesh===!0,it=!!b.map,je=!!b.matcap,$e=!!$,j=!!b.aoMap,_t=!!b.lightMap,ie=!!b.bumpMap,be=!!b.normalMap,ze=!!b.displacementMap,_e=!!b.emissiveMap,me=!!b.metalnessMap,A=!!b.roughnessMap,g=b.anisotropy>0,I=b.clearcoat>0,te=b.dispersion>0,ye=b.iridescence>0,fe=b.sheen>0,W=b.transmission>0,R=g&&!!b.anisotropyMap,Q=I&&!!b.clearcoatMap,oe=I&&!!b.clearcoatNormalMap,X=I&&!!b.clearcoatRoughnessMap,ge=ye&&!!b.iridescenceMap,Se=ye&&!!b.iridescenceThicknessMap,de=fe&&!!b.sheenColorMap,Pe=fe&&!!b.sheenRoughnessMap,We=!!b.specularMap,Ne=!!b.specularColorMap,ht=!!b.specularIntensityMap,Y=W&&!!b.transmissionMap,Fe=W&&!!b.thicknessMap,Z=!!b.gradientMap,le=!!b.alphaMap,Me=b.alphaTest>0,he=!!b.alphaHash,Xe=!!b.extensions,st=qi;b.toneMapped&&(De===null||De.isXRRenderTarget===!0)&&(st=i.toneMapping);let J={shaderID:Ue,shaderType:b.type,shaderName:b.name,vertexShader:nt,fragmentShader:pe,defines:b.defines,customVertexShaderID:Ae,customFragmentShaderID:we,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:v,batching:Ve,batchingColor:Ve&&N._colorsTexture!==null,instancing:Ke,instancingColor:Ke&&N.instanceColor!==null,instancingMorph:Ke&&N.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:De===null?i.outputColorSpace:De.isXRRenderTarget===!0?De.texture.colorSpace:_r,alphaToCoverage:!!b.alphaToCoverage,map:it,matcap:je,envMap:$e,envMapMode:$e&&$.mapping,envMapCubeUVHeight:B,aoMap:j,lightMap:_t,bumpMap:ie,normalMap:be,displacementMap:f&&ze,emissiveMap:_e,normalMapObjectSpace:be&&b.normalMapType===Nf,normalMapTangentSpace:be&&b.normalMapType===Uf,metalnessMap:me,roughnessMap:A,anisotropy:g,anisotropyMap:R,clearcoat:I,clearcoatMap:Q,clearcoatNormalMap:oe,clearcoatRoughnessMap:X,dispersion:te,iridescence:ye,iridescenceMap:ge,iridescenceThicknessMap:Se,sheen:fe,sheenColorMap:de,sheenRoughnessMap:Pe,specularMap:We,specularColorMap:Ne,specularIntensityMap:ht,transmission:W,transmissionMap:Y,thicknessMap:Fe,gradientMap:Z,opaque:b.transparent===!1&&b.blending===rr&&b.alphaToCoverage===!1,alphaMap:le,alphaTest:Me,alphaHash:he,combine:b.combine,mapUv:it&&_(b.map.channel),aoMapUv:j&&_(b.aoMap.channel),lightMapUv:_t&&_(b.lightMap.channel),bumpMapUv:ie&&_(b.bumpMap.channel),normalMapUv:be&&_(b.normalMap.channel),displacementMapUv:ze&&_(b.displacementMap.channel),emissiveMapUv:_e&&_(b.emissiveMap.channel),metalnessMapUv:me&&_(b.metalnessMap.channel),roughnessMapUv:A&&_(b.roughnessMap.channel),anisotropyMapUv:R&&_(b.anisotropyMap.channel),clearcoatMapUv:Q&&_(b.clearcoatMap.channel),clearcoatNormalMapUv:oe&&_(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:X&&_(b.clearcoatRoughnessMap.channel),iridescenceMapUv:ge&&_(b.iridescenceMap.channel),iridescenceThicknessMapUv:Se&&_(b.iridescenceThicknessMap.channel),sheenColorMapUv:de&&_(b.sheenColorMap.channel),sheenRoughnessMapUv:Pe&&_(b.sheenRoughnessMap.channel),specularMapUv:We&&_(b.specularMap.channel),specularColorMapUv:Ne&&_(b.specularColorMap.channel),specularIntensityMapUv:ht&&_(b.specularIntensityMap.channel),transmissionMapUv:Y&&_(b.transmissionMap.channel),thicknessMapUv:Fe&&_(b.thicknessMap.channel),alphaMapUv:le&&_(b.alphaMap.channel),vertexTangents:!!ue.attributes.tangent&&(be||g),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!ue.attributes.color&&ue.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!ue.attributes.uv&&(it||le),fog:!!K,useFog:b.fog===!0,fogExp2:!!K&&K.isFogExp2,flatShading:b.flatShading===!0,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:p,reverseDepthBuffer:Ge,skinning:N.isSkinnedMesh===!0,morphTargets:ue.morphAttributes.position!==void 0,morphNormals:ue.morphAttributes.normal!==void 0,morphColors:ue.morphAttributes.color!==void 0,morphTargetsCount:Ce,morphTextureStride:Be,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:b.dithering,shadowMapEnabled:i.shadowMap.enabled&&C.length>0,shadowMapType:i.shadowMap.type,toneMapping:st,decodeVideoTexture:it&&b.map.isVideoTexture===!0&&It.getTransfer(b.map.colorSpace)===Vt,decodeVideoTextureEmissive:_e&&b.emissiveMap.isVideoTexture===!0&&It.getTransfer(b.emissiveMap.colorSpace)===Vt,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===Pi,flipSided:b.side===Un,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Xe&&b.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Xe&&b.extensions.multiDraw===!0||Ve)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return J.vertexUv1s=c.has(1),J.vertexUv2s=c.has(2),J.vertexUv3s=c.has(3),c.clear(),J}function h(b){let M=[];if(b.shaderID?M.push(b.shaderID):(M.push(b.customVertexShaderID),M.push(b.customFragmentShaderID)),b.defines!==void 0)for(let C in b.defines)M.push(C),M.push(b.defines[C]);return b.isRawShaderMaterial===!1&&(k(M,b),z(M,b),M.push(i.outputColorSpace)),M.push(b.customProgramCacheKey),M.join()}function k(b,M){b.push(M.precision),b.push(M.outputColorSpace),b.push(M.envMapMode),b.push(M.envMapCubeUVHeight),b.push(M.mapUv),b.push(M.alphaMapUv),b.push(M.lightMapUv),b.push(M.aoMapUv),b.push(M.bumpMapUv),b.push(M.normalMapUv),b.push(M.displacementMapUv),b.push(M.emissiveMapUv),b.push(M.metalnessMapUv),b.push(M.roughnessMapUv),b.push(M.anisotropyMapUv),b.push(M.clearcoatMapUv),b.push(M.clearcoatNormalMapUv),b.push(M.clearcoatRoughnessMapUv),b.push(M.iridescenceMapUv),b.push(M.iridescenceThicknessMapUv),b.push(M.sheenColorMapUv),b.push(M.sheenRoughnessMapUv),b.push(M.specularMapUv),b.push(M.specularColorMapUv),b.push(M.specularIntensityMapUv),b.push(M.transmissionMapUv),b.push(M.thicknessMapUv),b.push(M.combine),b.push(M.fogExp2),b.push(M.sizeAttenuation),b.push(M.morphTargetsCount),b.push(M.morphAttributeCount),b.push(M.numDirLights),b.push(M.numPointLights),b.push(M.numSpotLights),b.push(M.numSpotLightMaps),b.push(M.numHemiLights),b.push(M.numRectAreaLights),b.push(M.numDirLightShadows),b.push(M.numPointLightShadows),b.push(M.numSpotLightShadows),b.push(M.numSpotLightShadowsWithMaps),b.push(M.numLightProbes),b.push(M.shadowMapType),b.push(M.toneMapping),b.push(M.numClippingPlanes),b.push(M.numClipIntersection),b.push(M.depthPacking)}function z(b,M){a.disableAll(),M.supportsVertexTextures&&a.enable(0),M.instancing&&a.enable(1),M.instancingColor&&a.enable(2),M.instancingMorph&&a.enable(3),M.matcap&&a.enable(4),M.envMap&&a.enable(5),M.normalMapObjectSpace&&a.enable(6),M.normalMapTangentSpace&&a.enable(7),M.clearcoat&&a.enable(8),M.iridescence&&a.enable(9),M.alphaTest&&a.enable(10),M.vertexColors&&a.enable(11),M.vertexAlphas&&a.enable(12),M.vertexUv1s&&a.enable(13),M.vertexUv2s&&a.enable(14),M.vertexUv3s&&a.enable(15),M.vertexTangents&&a.enable(16),M.anisotropy&&a.enable(17),M.alphaHash&&a.enable(18),M.batching&&a.enable(19),M.dispersion&&a.enable(20),M.batchingColor&&a.enable(21),b.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reverseDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),b.push(a.mask)}function w(b){let M=y[b.type],C;if(M){let O=vi[M];C=Em.clone(O.uniforms)}else C=b.uniforms;return C}function H(b,M){let C;for(let O=0,N=d.length;O<N;O++){let K=d[O];if(K.cacheKey===M){C=K,++C.usedTimes;break}}return C===void 0&&(C=new Py(i,M,b,r),d.push(C)),C}function L(b){if(--b.usedTimes===0){let M=d.indexOf(b);d[M]=d[d.length-1],d.pop(),b.destroy()}}function P(b){l.remove(b)}function D(){l.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:w,acquireProgram:H,releaseProgram:L,releaseShaderCache:P,programs:d,dispose:D}}function Dy(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Uy(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Ud(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Nd(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(p,f,v,y,_,m){let h=i[e];return h===void 0?(h={id:p.id,object:p,geometry:f,material:v,groupOrder:y,renderOrder:p.renderOrder,z:_,group:m},i[e]=h):(h.id=p.id,h.object=p,h.geometry=f,h.material=v,h.groupOrder=y,h.renderOrder=p.renderOrder,h.z=_,h.group=m),e++,h}function a(p,f,v,y,_,m){let h=o(p,f,v,y,_,m);v.transmission>0?n.push(h):v.transparent===!0?s.push(h):t.push(h)}function l(p,f,v,y,_,m){let h=o(p,f,v,y,_,m);v.transmission>0?n.unshift(h):v.transparent===!0?s.unshift(h):t.unshift(h)}function c(p,f){t.length>1&&t.sort(p||Uy),n.length>1&&n.sort(f||Ud),s.length>1&&s.sort(f||Ud)}function d(){for(let p=e,f=i.length;p<f;p++){let v=i[p];if(v.id===null)break;v.id=null,v.object=null,v.geometry=null,v.material=null,v.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:a,unshift:l,finish:d,sort:c}}function Ny(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new Nd,i.set(n,[o])):s>=r.length?(o=new Nd,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function Fy(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new ve,color:new Ct};break;case"SpotLight":t={position:new ve,direction:new ve,color:new Ct,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new ve,color:new Ct,distance:0,decay:0};break;case"HemisphereLight":t={direction:new ve,skyColor:new Ct,groundColor:new Ct};break;case"RectAreaLight":t={color:new Ct,position:new ve,halfWidth:new ve,halfHeight:new ve};break}return i[e.id]=t,t}}}function Oy(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ut};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ut};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ut,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var By=0;function Vy(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Hy(i){let e=new Fy,t=Oy(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new ve);let s=new ve,r=new Xt,o=new Xt;function a(c){let d=0,p=0,f=0;for(let b=0;b<9;b++)n.probe[b].set(0,0,0);let v=0,y=0,_=0,m=0,h=0,k=0,z=0,w=0,H=0,L=0,P=0;c.sort(Vy);for(let b=0,M=c.length;b<M;b++){let C=c[b],O=C.color,N=C.intensity,K=C.distance,ue=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)d+=O.r*N,p+=O.g*N,f+=O.b*N;else if(C.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(C.sh.coefficients[G],N);P++}else if(C.isDirectionalLight){let G=e.get(C);if(G.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let $=C.shadow,B=t.get(C);B.shadowIntensity=$.intensity,B.shadowBias=$.bias,B.shadowNormalBias=$.normalBias,B.shadowRadius=$.radius,B.shadowMapSize=$.mapSize,n.directionalShadow[v]=B,n.directionalShadowMap[v]=ue,n.directionalShadowMatrix[v]=C.shadow.matrix,k++}n.directional[v]=G,v++}else if(C.isSpotLight){let G=e.get(C);G.position.setFromMatrixPosition(C.matrixWorld),G.color.copy(O).multiplyScalar(N),G.distance=K,G.coneCos=Math.cos(C.angle),G.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),G.decay=C.decay,n.spot[_]=G;let $=C.shadow;if(C.map&&(n.spotLightMap[H]=C.map,H++,$.updateMatrices(C),C.castShadow&&L++),n.spotLightMatrix[_]=$.matrix,C.castShadow){let B=t.get(C);B.shadowIntensity=$.intensity,B.shadowBias=$.bias,B.shadowNormalBias=$.normalBias,B.shadowRadius=$.radius,B.shadowMapSize=$.mapSize,n.spotShadow[_]=B,n.spotShadowMap[_]=ue,w++}_++}else if(C.isRectAreaLight){let G=e.get(C);G.color.copy(O).multiplyScalar(N),G.halfWidth.set(C.width*.5,0,0),G.halfHeight.set(0,C.height*.5,0),n.rectArea[m]=G,m++}else if(C.isPointLight){let G=e.get(C);if(G.color.copy(C.color).multiplyScalar(C.intensity),G.distance=C.distance,G.decay=C.decay,C.castShadow){let $=C.shadow,B=t.get(C);B.shadowIntensity=$.intensity,B.shadowBias=$.bias,B.shadowNormalBias=$.normalBias,B.shadowRadius=$.radius,B.shadowMapSize=$.mapSize,B.shadowCameraNear=$.camera.near,B.shadowCameraFar=$.camera.far,n.pointShadow[y]=B,n.pointShadowMap[y]=ue,n.pointShadowMatrix[y]=C.shadow.matrix,z++}n.point[y]=G,y++}else if(C.isHemisphereLight){let G=e.get(C);G.skyColor.copy(C.color).multiplyScalar(N),G.groundColor.copy(C.groundColor).multiplyScalar(N),n.hemi[h]=G,h++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Qe.LTC_FLOAT_1,n.rectAreaLTC2=Qe.LTC_FLOAT_2):(n.rectAreaLTC1=Qe.LTC_HALF_1,n.rectAreaLTC2=Qe.LTC_HALF_2)),n.ambient[0]=d,n.ambient[1]=p,n.ambient[2]=f;let D=n.hash;(D.directionalLength!==v||D.pointLength!==y||D.spotLength!==_||D.rectAreaLength!==m||D.hemiLength!==h||D.numDirectionalShadows!==k||D.numPointShadows!==z||D.numSpotShadows!==w||D.numSpotMaps!==H||D.numLightProbes!==P)&&(n.directional.length=v,n.spot.length=_,n.rectArea.length=m,n.point.length=y,n.hemi.length=h,n.directionalShadow.length=k,n.directionalShadowMap.length=k,n.pointShadow.length=z,n.pointShadowMap.length=z,n.spotShadow.length=w,n.spotShadowMap.length=w,n.directionalShadowMatrix.length=k,n.pointShadowMatrix.length=z,n.spotLightMatrix.length=w+H-L,n.spotLightMap.length=H,n.numSpotLightShadowsWithMaps=L,n.numLightProbes=P,D.directionalLength=v,D.pointLength=y,D.spotLength=_,D.rectAreaLength=m,D.hemiLength=h,D.numDirectionalShadows=k,D.numPointShadows=z,D.numSpotShadows=w,D.numSpotMaps=H,D.numLightProbes=P,n.version=By++)}function l(c,d){let p=0,f=0,v=0,y=0,_=0,m=d.matrixWorldInverse;for(let h=0,k=c.length;h<k;h++){let z=c[h];if(z.isDirectionalLight){let w=n.directional[p];w.direction.setFromMatrixPosition(z.matrixWorld),s.setFromMatrixPosition(z.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(m),p++}else if(z.isSpotLight){let w=n.spot[v];w.position.setFromMatrixPosition(z.matrixWorld),w.position.applyMatrix4(m),w.direction.setFromMatrixPosition(z.matrixWorld),s.setFromMatrixPosition(z.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(m),v++}else if(z.isRectAreaLight){let w=n.rectArea[y];w.position.setFromMatrixPosition(z.matrixWorld),w.position.applyMatrix4(m),o.identity(),r.copy(z.matrixWorld),r.premultiply(m),o.extractRotation(r),w.halfWidth.set(z.width*.5,0,0),w.halfHeight.set(0,z.height*.5,0),w.halfWidth.applyMatrix4(o),w.halfHeight.applyMatrix4(o),y++}else if(z.isPointLight){let w=n.point[f];w.position.setFromMatrixPosition(z.matrixWorld),w.position.applyMatrix4(m),f++}else if(z.isHemisphereLight){let w=n.hemi[_];w.direction.setFromMatrixPosition(z.matrixWorld),w.direction.transformDirection(m),_++}}}return{setup:a,setupView:l,state:n}}function Fd(i){let e=new Hy(i),t=[],n=[];function s(d){c.camera=d,t.length=0,n.length=0}function r(d){t.push(d)}function o(d){n.push(d)}function a(){e.setup(t)}function l(d){e.setupView(t,d)}let c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function Gy(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new Fd(i),e.set(s,[a])):r>=o.length?(a=new Fd(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var fc=class extends Ms{static get type(){return"MeshDepthMaterial"}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Lf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},mc=class extends Ms{static get type(){return"MeshDistanceMaterial"}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},jy=`void main() {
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
}`;function Xy(i,e,t){let n=new Qa,s=new Ut,r=new Ut,o=new Yt,a=new fc({depthPacking:Df}),l=new mc,c={},d=t.maxTextureSize,p={[$i]:Un,[Un]:$i,[Pi]:Pi},f=new vn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ut},radius:{value:4}},vertexShader:jy,fragmentShader:Wy}),v=f.clone();v.defines.HORIZONTAL_PASS=1;let y=new ei;y.setAttribute("position",new $t(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new pn(y,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Xd;let h=this.type;this.render=function(L,P,D){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||L.length===0)return;let b=i.getRenderTarget(),M=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),O=i.state;O.setBlending(Yi),O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);let N=h!==Ri&&this.type===Ri,K=h===Ri&&this.type!==Ri;for(let ue=0,G=L.length;ue<G;ue++){let $=L[ue],B=$.shadow;if(B===void 0){console.warn("THREE.WebGLShadowMap:",$,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;s.copy(B.mapSize);let Ue=B.getFrameExtents();if(s.multiply(Ue),r.copy(B.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/Ue.x),s.x=r.x*Ue.x,B.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/Ue.y),s.y=r.y*Ue.y,B.mapSize.y=r.y)),B.map===null||N===!0||K===!0){let Ce=this.type!==Ri?{minFilter:bn,magFilter:bn}:{};B.map!==null&&B.map.dispose(),B.map=new kn(s.x,s.y,Ce),B.map.texture.name=$.name+".shadowMap",B.camera.updateProjectionMatrix()}i.setRenderTarget(B.map),i.clear();let re=B.getViewportCount();for(let Ce=0;Ce<re;Ce++){let Be=B.getViewport(Ce);o.set(r.x*Be.x,r.y*Be.y,r.x*Be.z,r.y*Be.w),O.viewport(o),B.updateMatrices($,Ce),n=B.getFrustum(),w(P,D,B.camera,$,this.type)}B.isPointLightShadow!==!0&&this.type===Ri&&k(B,D),B.needsUpdate=!1}h=this.type,m.needsUpdate=!1,i.setRenderTarget(b,M,C)};function k(L,P){let D=e.update(_);f.defines.VSM_SAMPLES!==L.blurSamples&&(f.defines.VSM_SAMPLES=L.blurSamples,v.defines.VSM_SAMPLES=L.blurSamples,f.needsUpdate=!0,v.needsUpdate=!0),L.mapPass===null&&(L.mapPass=new kn(s.x,s.y)),f.uniforms.shadow_pass.value=L.map.texture,f.uniforms.resolution.value=L.mapSize,f.uniforms.radius.value=L.radius,i.setRenderTarget(L.mapPass),i.clear(),i.renderBufferDirect(P,null,D,f,_,null),v.uniforms.shadow_pass.value=L.mapPass.texture,v.uniforms.resolution.value=L.mapSize,v.uniforms.radius.value=L.radius,i.setRenderTarget(L.map),i.clear(),i.renderBufferDirect(P,null,D,v,_,null)}function z(L,P,D,b){let M=null,C=D.isPointLight===!0?L.customDistanceMaterial:L.customDepthMaterial;if(C!==void 0)M=C;else if(M=D.isPointLight===!0?l:a,i.localClippingEnabled&&P.clipShadows===!0&&Array.isArray(P.clippingPlanes)&&P.clippingPlanes.length!==0||P.displacementMap&&P.displacementScale!==0||P.alphaMap&&P.alphaTest>0||P.map&&P.alphaTest>0){let O=M.uuid,N=P.uuid,K=c[O];K===void 0&&(K={},c[O]=K);let ue=K[N];ue===void 0&&(ue=M.clone(),K[N]=ue,P.addEventListener("dispose",H)),M=ue}if(M.visible=P.visible,M.wireframe=P.wireframe,b===Ri?M.side=P.shadowSide!==null?P.shadowSide:P.side:M.side=P.shadowSide!==null?P.shadowSide:p[P.side],M.alphaMap=P.alphaMap,M.alphaTest=P.alphaTest,M.map=P.map,M.clipShadows=P.clipShadows,M.clippingPlanes=P.clippingPlanes,M.clipIntersection=P.clipIntersection,M.displacementMap=P.displacementMap,M.displacementScale=P.displacementScale,M.displacementBias=P.displacementBias,M.wireframeLinewidth=P.wireframeLinewidth,M.linewidth=P.linewidth,D.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let O=i.properties.get(M);O.light=D}return M}function w(L,P,D,b,M){if(L.visible===!1)return;if(L.layers.test(P.layers)&&(L.isMesh||L.isLine||L.isPoints)&&(L.castShadow||L.receiveShadow&&M===Ri)&&(!L.frustumCulled||n.intersectsObject(L))){L.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse,L.matrixWorld);let N=e.update(L),K=L.material;if(Array.isArray(K)){let ue=N.groups;for(let G=0,$=ue.length;G<$;G++){let B=ue[G],Ue=K[B.materialIndex];if(Ue&&Ue.visible){let re=z(L,Ue,b,M);L.onBeforeShadow(i,L,P,D,N,re,B),i.renderBufferDirect(D,null,N,re,L,B),L.onAfterShadow(i,L,P,D,N,re,B)}}}else if(K.visible){let ue=z(L,K,b,M);L.onBeforeShadow(i,L,P,D,N,ue,null),i.renderBufferDirect(D,null,N,ue,L,null),L.onAfterShadow(i,L,P,D,N,ue,null)}}let O=L.children;for(let N=0,K=O.length;N<K;N++)w(O[N],P,D,b,M)}function H(L){L.target.removeEventListener("dispose",H);for(let D in c){let b=c[D],M=L.target.uuid;M in b&&(b[M].dispose(),delete b[M])}}}var Zy={[xl]:_l,[Ml]:El,[bl]:wl,[cr]:Sl,[_l]:xl,[El]:Ml,[wl]:bl,[Sl]:cr};function Yy(i,e){function t(){let Y=!1,Fe=new Yt,Z=null,le=new Yt(0,0,0,0);return{setMask:function(Me){Z!==Me&&!Y&&(i.colorMask(Me,Me,Me,Me),Z=Me)},setLocked:function(Me){Y=Me},setClear:function(Me,he,Xe,st,J){J===!0&&(Me*=st,he*=st,Xe*=st),Fe.set(Me,he,Xe,st),le.equals(Fe)===!1&&(i.clearColor(Me,he,Xe,st),le.copy(Fe))},reset:function(){Y=!1,Z=null,le.set(-1,0,0,0)}}}function n(){let Y=!1,Fe=!1,Z=null,le=null,Me=null;return{setReversed:function(he){if(Fe!==he){let Xe=e.get("EXT_clip_control");Fe?Xe.clipControlEXT(Xe.LOWER_LEFT_EXT,Xe.ZERO_TO_ONE_EXT):Xe.clipControlEXT(Xe.LOWER_LEFT_EXT,Xe.NEGATIVE_ONE_TO_ONE_EXT);let st=Me;Me=null,this.setClear(st)}Fe=he},getReversed:function(){return Fe},setTest:function(he){he?De(i.DEPTH_TEST):Ge(i.DEPTH_TEST)},setMask:function(he){Z!==he&&!Y&&(i.depthMask(he),Z=he)},setFunc:function(he){if(Fe&&(he=Zy[he]),le!==he){switch(he){case xl:i.depthFunc(i.NEVER);break;case _l:i.depthFunc(i.ALWAYS);break;case Ml:i.depthFunc(i.LESS);break;case cr:i.depthFunc(i.LEQUAL);break;case bl:i.depthFunc(i.EQUAL);break;case Sl:i.depthFunc(i.GEQUAL);break;case El:i.depthFunc(i.GREATER);break;case wl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}le=he}},setLocked:function(he){Y=he},setClear:function(he){Me!==he&&(Fe&&(he=1-he),i.clearDepth(he),Me=he)},reset:function(){Y=!1,Z=null,le=null,Me=null,Fe=!1}}}function s(){let Y=!1,Fe=null,Z=null,le=null,Me=null,he=null,Xe=null,st=null,J=null;return{setTest:function(Ee){Y||(Ee?De(i.STENCIL_TEST):Ge(i.STENCIL_TEST))},setMask:function(Ee){Fe!==Ee&&!Y&&(i.stencilMask(Ee),Fe=Ee)},setFunc:function(Ee,xe,Re){(Z!==Ee||le!==xe||Me!==Re)&&(i.stencilFunc(Ee,xe,Re),Z=Ee,le=xe,Me=Re)},setOp:function(Ee,xe,Re){(he!==Ee||Xe!==xe||st!==Re)&&(i.stencilOp(Ee,xe,Re),he=Ee,Xe=xe,st=Re)},setLocked:function(Ee){Y=Ee},setClear:function(Ee){J!==Ee&&(i.clearStencil(Ee),J=Ee)},reset:function(){Y=!1,Fe=null,Z=null,le=null,Me=null,he=null,Xe=null,st=null,J=null}}}let r=new t,o=new n,a=new s,l=new WeakMap,c=new WeakMap,d={},p={},f=new WeakMap,v=[],y=null,_=!1,m=null,h=null,k=null,z=null,w=null,H=null,L=null,P=new Ct(0,0,0),D=0,b=!1,M=null,C=null,O=null,N=null,K=null,ue=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),G=!1,$=0,B=i.getParameter(i.VERSION);B.indexOf("WebGL")!==-1?($=parseFloat(/^WebGL (\d)/.exec(B)[1]),G=$>=1):B.indexOf("OpenGL ES")!==-1&&($=parseFloat(/^OpenGL ES (\d)/.exec(B)[1]),G=$>=2);let Ue=null,re={},Ce=i.getParameter(i.SCISSOR_BOX),Be=i.getParameter(i.VIEWPORT),nt=new Yt().fromArray(Ce),pe=new Yt().fromArray(Be);function Ae(Y,Fe,Z,le){let Me=new Uint8Array(4),he=i.createTexture();i.bindTexture(Y,he),i.texParameteri(Y,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(Y,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Xe=0;Xe<Z;Xe++)Y===i.TEXTURE_3D||Y===i.TEXTURE_2D_ARRAY?i.texImage3D(Fe,0,i.RGBA,1,1,le,0,i.RGBA,i.UNSIGNED_BYTE,Me):i.texImage2D(Fe+Xe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Me);return he}let we={};we[i.TEXTURE_2D]=Ae(i.TEXTURE_2D,i.TEXTURE_2D,1),we[i.TEXTURE_CUBE_MAP]=Ae(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),we[i.TEXTURE_2D_ARRAY]=Ae(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),we[i.TEXTURE_3D]=Ae(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),De(i.DEPTH_TEST),o.setFunc(cr),ie(!1),be(Bu),De(i.CULL_FACE),j(Yi);function De(Y){d[Y]!==!0&&(i.enable(Y),d[Y]=!0)}function Ge(Y){d[Y]!==!1&&(i.disable(Y),d[Y]=!1)}function Ke(Y,Fe){return p[Y]!==Fe?(i.bindFramebuffer(Y,Fe),p[Y]=Fe,Y===i.DRAW_FRAMEBUFFER&&(p[i.FRAMEBUFFER]=Fe),Y===i.FRAMEBUFFER&&(p[i.DRAW_FRAMEBUFFER]=Fe),!0):!1}function Ve(Y,Fe){let Z=v,le=!1;if(Y){Z=f.get(Fe),Z===void 0&&(Z=[],f.set(Fe,Z));let Me=Y.textures;if(Z.length!==Me.length||Z[0]!==i.COLOR_ATTACHMENT0){for(let he=0,Xe=Me.length;he<Xe;he++)Z[he]=i.COLOR_ATTACHMENT0+he;Z.length=Me.length,le=!0}}else Z[0]!==i.BACK&&(Z[0]=i.BACK,le=!0);le&&i.drawBuffers(Z)}function it(Y){return y!==Y?(i.useProgram(Y),y=Y,!0):!1}let je={[ms]:i.FUNC_ADD,[cf]:i.FUNC_SUBTRACT,[uf]:i.FUNC_REVERSE_SUBTRACT};je[df]=i.MIN,je[Lc]=i.MAX;let $e={[hf]:i.ZERO,[lo]:i.ONE,[pf]:i.SRC_COLOR,[gl]:i.SRC_ALPHA,[xf]:i.SRC_ALPHA_SATURATE,[gf]:i.DST_COLOR,[mf]:i.DST_ALPHA,[ff]:i.ONE_MINUS_SRC_COLOR,[yl]:i.ONE_MINUS_SRC_ALPHA,[yf]:i.ONE_MINUS_DST_COLOR,[vf]:i.ONE_MINUS_DST_ALPHA,[_f]:i.CONSTANT_COLOR,[Mf]:i.ONE_MINUS_CONSTANT_COLOR,[bf]:i.CONSTANT_ALPHA,[Sf]:i.ONE_MINUS_CONSTANT_ALPHA};function j(Y,Fe,Z,le,Me,he,Xe,st,J,Ee){if(Y===Yi){_===!0&&(Ge(i.BLEND),_=!1);return}if(_===!1&&(De(i.BLEND),_=!0),Y!==Ic){if(Y!==m||Ee!==b){if((h!==ms||w!==ms)&&(i.blendEquation(i.FUNC_ADD),h=ms,w=ms),Ee)switch(Y){case rr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ha:i.blendFunc(i.ONE,i.ONE);break;case Vu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Hu:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",Y);break}else switch(Y){case rr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ha:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Vu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Hu:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",Y);break}k=null,z=null,H=null,L=null,P.set(0,0,0),D=0,m=Y,b=Ee}return}Me=Me||Fe,he=he||Z,Xe=Xe||le,(Fe!==h||Me!==w)&&(i.blendEquationSeparate(je[Fe],je[Me]),h=Fe,w=Me),(Z!==k||le!==z||he!==H||Xe!==L)&&(i.blendFuncSeparate($e[Z],$e[le],$e[he],$e[Xe]),k=Z,z=le,H=he,L=Xe),(st.equals(P)===!1||J!==D)&&(i.blendColor(st.r,st.g,st.b,J),P.copy(st),D=J),m=Y,b=!1}function _t(Y,Fe){Y.side===Pi?Ge(i.CULL_FACE):De(i.CULL_FACE);let Z=Y.side===Un;Fe&&(Z=!Z),ie(Z),Y.blending===rr&&Y.transparent===!1?j(Yi):j(Y.blending,Y.blendEquation,Y.blendSrc,Y.blendDst,Y.blendEquationAlpha,Y.blendSrcAlpha,Y.blendDstAlpha,Y.blendColor,Y.blendAlpha,Y.premultipliedAlpha),o.setFunc(Y.depthFunc),o.setTest(Y.depthTest),o.setMask(Y.depthWrite),r.setMask(Y.colorWrite);let le=Y.stencilWrite;a.setTest(le),le&&(a.setMask(Y.stencilWriteMask),a.setFunc(Y.stencilFunc,Y.stencilRef,Y.stencilFuncMask),a.setOp(Y.stencilFail,Y.stencilZFail,Y.stencilZPass)),_e(Y.polygonOffset,Y.polygonOffsetFactor,Y.polygonOffsetUnits),Y.alphaToCoverage===!0?De(i.SAMPLE_ALPHA_TO_COVERAGE):Ge(i.SAMPLE_ALPHA_TO_COVERAGE)}function ie(Y){M!==Y&&(Y?i.frontFace(i.CW):i.frontFace(i.CCW),M=Y)}function be(Y){Y!==af?(De(i.CULL_FACE),Y!==C&&(Y===Bu?i.cullFace(i.BACK):Y===of?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ge(i.CULL_FACE),C=Y}function ze(Y){Y!==O&&(G&&i.lineWidth(Y),O=Y)}function _e(Y,Fe,Z){Y?(De(i.POLYGON_OFFSET_FILL),(N!==Fe||K!==Z)&&(i.polygonOffset(Fe,Z),N=Fe,K=Z)):Ge(i.POLYGON_OFFSET_FILL)}function me(Y){Y?De(i.SCISSOR_TEST):Ge(i.SCISSOR_TEST)}function A(Y){Y===void 0&&(Y=i.TEXTURE0+ue-1),Ue!==Y&&(i.activeTexture(Y),Ue=Y)}function g(Y,Fe,Z){Z===void 0&&(Ue===null?Z=i.TEXTURE0+ue-1:Z=Ue);let le=re[Z];le===void 0&&(le={type:void 0,texture:void 0},re[Z]=le),(le.type!==Y||le.texture!==Fe)&&(Ue!==Z&&(i.activeTexture(Z),Ue=Z),i.bindTexture(Y,Fe||we[Y]),le.type=Y,le.texture=Fe)}function I(){let Y=re[Ue];Y!==void 0&&Y.type!==void 0&&(i.bindTexture(Y.type,null),Y.type=void 0,Y.texture=void 0)}function te(){try{i.compressedTexImage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function ye(){try{i.compressedTexImage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function fe(){try{i.texSubImage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function W(){try{i.texSubImage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function R(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function Q(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function oe(){try{i.texStorage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function X(){try{i.texStorage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function ge(){try{i.texImage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function Se(){try{i.texImage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function de(Y){nt.equals(Y)===!1&&(i.scissor(Y.x,Y.y,Y.z,Y.w),nt.copy(Y))}function Pe(Y){pe.equals(Y)===!1&&(i.viewport(Y.x,Y.y,Y.z,Y.w),pe.copy(Y))}function We(Y,Fe){let Z=c.get(Fe);Z===void 0&&(Z=new WeakMap,c.set(Fe,Z));let le=Z.get(Y);le===void 0&&(le=i.getUniformBlockIndex(Fe,Y.name),Z.set(Y,le))}function Ne(Y,Fe){let le=c.get(Fe).get(Y);l.get(Fe)!==le&&(i.uniformBlockBinding(Fe,le,Y.__bindingPointIndex),l.set(Fe,le))}function ht(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),d={},Ue=null,re={},p={},f=new WeakMap,v=[],y=null,_=!1,m=null,h=null,k=null,z=null,w=null,H=null,L=null,P=new Ct(0,0,0),D=0,b=!1,M=null,C=null,O=null,N=null,K=null,nt.set(0,0,i.canvas.width,i.canvas.height),pe.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:De,disable:Ge,bindFramebuffer:Ke,drawBuffers:Ve,useProgram:it,setBlending:j,setMaterial:_t,setFlipSided:ie,setCullFace:be,setLineWidth:ze,setPolygonOffset:_e,setScissorTest:me,activeTexture:A,bindTexture:g,unbindTexture:I,compressedTexImage2D:te,compressedTexImage3D:ye,texImage2D:ge,texImage3D:Se,updateUBOMapping:We,uniformBlockBinding:Ne,texStorage2D:oe,texStorage3D:X,texSubImage2D:fe,texSubImage3D:W,compressedTexSubImage2D:R,compressedTexSubImage3D:Q,scissor:de,viewport:Pe,reset:ht}}function Od(i,e,t,n){let s=qy(n);switch(t){case Jd:return i*e;case eh:return i*e;case th:return i*e*2;case Fc:return i*e/s.components*s.byteLength;case Oc:return i*e/s.components*s.byteLength;case nh:return i*e*2/s.components*s.byteLength;case Bc:return i*e*2/s.components*s.byteLength;case Qd:return i*e*3/s.components*s.byteLength;case Dn:return i*e*4/s.components*s.byteLength;case Vc:return i*e*4/s.components*s.byteLength;case Na:case Fa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Oa:case Ba:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Rl:case Il:return Math.max(i,16)*Math.max(e,8)/4;case Cl:case Pl:return Math.max(i,8)*Math.max(e,8)/2;case Ll:case Dl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ul:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Nl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Fl:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Ol:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Bl:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Vl:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Hl:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Gl:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case jl:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Wl:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Xl:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Zl:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Yl:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case ql:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case $l:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Va:case Kl:case Jl:return Math.ceil(i/4)*Math.ceil(e/4)*16;case ih:case Ql:return Math.ceil(i/4)*Math.ceil(e/4)*8;case ec:case tc:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function qy(i){switch(i){case Wn:case qd:return{byteLength:1,components:1};case Wr:case $d:case ws:return{byteLength:2,components:1};case Uc:case Nc:return{byteLength:2,components:4};case _s:case Dc:case gi:return{byteLength:4,components:1};case Kd:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function $y(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ut,d=new WeakMap,p,f=new WeakMap,v=!1;try{v=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(A,g){return v?new OffscreenCanvas(A,g):Wa("canvas")}function _(A,g,I){let te=1,ye=me(A);if((ye.width>I||ye.height>I)&&(te=I/Math.max(ye.width,ye.height)),te<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let fe=Math.floor(te*ye.width),W=Math.floor(te*ye.height);p===void 0&&(p=y(fe,W));let R=g?y(fe,W):p;return R.width=fe,R.height=W,R.getContext("2d").drawImage(A,0,0,fe,W),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ye.width+"x"+ye.height+") to ("+fe+"x"+W+")."),R}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ye.width+"x"+ye.height+")."),A;return A}function m(A){return A.generateMipmaps}function h(A){i.generateMipmap(A)}function k(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function z(A,g,I,te,ye=!1){if(A!==null){if(i[A]!==void 0)return i[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let fe=g;if(g===i.RED&&(I===i.FLOAT&&(fe=i.R32F),I===i.HALF_FLOAT&&(fe=i.R16F),I===i.UNSIGNED_BYTE&&(fe=i.R8)),g===i.RED_INTEGER&&(I===i.UNSIGNED_BYTE&&(fe=i.R8UI),I===i.UNSIGNED_SHORT&&(fe=i.R16UI),I===i.UNSIGNED_INT&&(fe=i.R32UI),I===i.BYTE&&(fe=i.R8I),I===i.SHORT&&(fe=i.R16I),I===i.INT&&(fe=i.R32I)),g===i.RG&&(I===i.FLOAT&&(fe=i.RG32F),I===i.HALF_FLOAT&&(fe=i.RG16F),I===i.UNSIGNED_BYTE&&(fe=i.RG8)),g===i.RG_INTEGER&&(I===i.UNSIGNED_BYTE&&(fe=i.RG8UI),I===i.UNSIGNED_SHORT&&(fe=i.RG16UI),I===i.UNSIGNED_INT&&(fe=i.RG32UI),I===i.BYTE&&(fe=i.RG8I),I===i.SHORT&&(fe=i.RG16I),I===i.INT&&(fe=i.RG32I)),g===i.RGB_INTEGER&&(I===i.UNSIGNED_BYTE&&(fe=i.RGB8UI),I===i.UNSIGNED_SHORT&&(fe=i.RGB16UI),I===i.UNSIGNED_INT&&(fe=i.RGB32UI),I===i.BYTE&&(fe=i.RGB8I),I===i.SHORT&&(fe=i.RGB16I),I===i.INT&&(fe=i.RGB32I)),g===i.RGBA_INTEGER&&(I===i.UNSIGNED_BYTE&&(fe=i.RGBA8UI),I===i.UNSIGNED_SHORT&&(fe=i.RGBA16UI),I===i.UNSIGNED_INT&&(fe=i.RGBA32UI),I===i.BYTE&&(fe=i.RGBA8I),I===i.SHORT&&(fe=i.RGBA16I),I===i.INT&&(fe=i.RGBA32I)),g===i.RGB&&I===i.UNSIGNED_INT_5_9_9_9_REV&&(fe=i.RGB9_E5),g===i.RGBA){let W=ye?uo:It.getTransfer(te);I===i.FLOAT&&(fe=i.RGBA32F),I===i.HALF_FLOAT&&(fe=i.RGBA16F),I===i.UNSIGNED_BYTE&&(fe=W===Vt?i.SRGB8_ALPHA8:i.RGBA8),I===i.UNSIGNED_SHORT_4_4_4_4&&(fe=i.RGBA4),I===i.UNSIGNED_SHORT_5_5_5_1&&(fe=i.RGB5_A1)}return(fe===i.R16F||fe===i.R32F||fe===i.RG16F||fe===i.RG32F||fe===i.RGBA16F||fe===i.RGBA32F)&&e.get("EXT_color_buffer_float"),fe}function w(A,g){let I;return A?g===null||g===_s||g===hr?I=i.DEPTH24_STENCIL8:g===gi?I=i.DEPTH32F_STENCIL8:g===Wr&&(I=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):g===null||g===_s||g===hr?I=i.DEPTH_COMPONENT24:g===gi?I=i.DEPTH_COMPONENT32F:g===Wr&&(I=i.DEPTH_COMPONENT16),I}function H(A,g){return m(A)===!0||A.isFramebufferTexture&&A.minFilter!==bn&&A.minFilter!==jn?Math.log2(Math.max(g.width,g.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?g.mipmaps.length:1}function L(A){let g=A.target;g.removeEventListener("dispose",L),D(g),g.isVideoTexture&&d.delete(g)}function P(A){let g=A.target;g.removeEventListener("dispose",P),M(g)}function D(A){let g=n.get(A);if(g.__webglInit===void 0)return;let I=A.source,te=f.get(I);if(te){let ye=te[g.__cacheKey];ye.usedTimes--,ye.usedTimes===0&&b(A),Object.keys(te).length===0&&f.delete(I)}n.remove(A)}function b(A){let g=n.get(A);i.deleteTexture(g.__webglTexture);let I=A.source,te=f.get(I);delete te[g.__cacheKey],o.memory.textures--}function M(A){let g=n.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),n.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(g.__webglFramebuffer[te]))for(let ye=0;ye<g.__webglFramebuffer[te].length;ye++)i.deleteFramebuffer(g.__webglFramebuffer[te][ye]);else i.deleteFramebuffer(g.__webglFramebuffer[te]);g.__webglDepthbuffer&&i.deleteRenderbuffer(g.__webglDepthbuffer[te])}else{if(Array.isArray(g.__webglFramebuffer))for(let te=0;te<g.__webglFramebuffer.length;te++)i.deleteFramebuffer(g.__webglFramebuffer[te]);else i.deleteFramebuffer(g.__webglFramebuffer);if(g.__webglDepthbuffer&&i.deleteRenderbuffer(g.__webglDepthbuffer),g.__webglMultisampledFramebuffer&&i.deleteFramebuffer(g.__webglMultisampledFramebuffer),g.__webglColorRenderbuffer)for(let te=0;te<g.__webglColorRenderbuffer.length;te++)g.__webglColorRenderbuffer[te]&&i.deleteRenderbuffer(g.__webglColorRenderbuffer[te]);g.__webglDepthRenderbuffer&&i.deleteRenderbuffer(g.__webglDepthRenderbuffer)}let I=A.textures;for(let te=0,ye=I.length;te<ye;te++){let fe=n.get(I[te]);fe.__webglTexture&&(i.deleteTexture(fe.__webglTexture),o.memory.textures--),n.remove(I[te])}n.remove(A)}let C=0;function O(){C=0}function N(){let A=C;return A>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+s.maxTextures),C+=1,A}function K(A){let g=[];return g.push(A.wrapS),g.push(A.wrapT),g.push(A.wrapR||0),g.push(A.magFilter),g.push(A.minFilter),g.push(A.anisotropy),g.push(A.internalFormat),g.push(A.format),g.push(A.type),g.push(A.generateMipmaps),g.push(A.premultiplyAlpha),g.push(A.flipY),g.push(A.unpackAlignment),g.push(A.colorSpace),g.join()}function ue(A,g){let I=n.get(A);if(A.isVideoTexture&&ze(A),A.isRenderTargetTexture===!1&&A.version>0&&I.__version!==A.version){let te=A.image;if(te===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(te.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{pe(I,A,g);return}}t.bindTexture(i.TEXTURE_2D,I.__webglTexture,i.TEXTURE0+g)}function G(A,g){let I=n.get(A);if(A.version>0&&I.__version!==A.version){pe(I,A,g);return}t.bindTexture(i.TEXTURE_2D_ARRAY,I.__webglTexture,i.TEXTURE0+g)}function $(A,g){let I=n.get(A);if(A.version>0&&I.__version!==A.version){pe(I,A,g);return}t.bindTexture(i.TEXTURE_3D,I.__webglTexture,i.TEXTURE0+g)}function B(A,g){let I=n.get(A);if(A.version>0&&I.__version!==A.version){Ae(I,A,g);return}t.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+g)}let Ue={[kl]:i.REPEAT,[ys]:i.CLAMP_TO_EDGE,[zl]:i.MIRRORED_REPEAT},re={[bn]:i.NEAREST,[If]:i.NEAREST_MIPMAP_NEAREST,[ha]:i.NEAREST_MIPMAP_LINEAR,[jn]:i.LINEAR,[Go]:i.LINEAR_MIPMAP_NEAREST,[xs]:i.LINEAR_MIPMAP_LINEAR},Ce={[Ff]:i.NEVER,[jf]:i.ALWAYS,[Of]:i.LESS,[sh]:i.LEQUAL,[Bf]:i.EQUAL,[Gf]:i.GEQUAL,[Vf]:i.GREATER,[Hf]:i.NOTEQUAL};function Be(A,g){if(g.type===gi&&e.has("OES_texture_float_linear")===!1&&(g.magFilter===jn||g.magFilter===Go||g.magFilter===ha||g.magFilter===xs||g.minFilter===jn||g.minFilter===Go||g.minFilter===ha||g.minFilter===xs)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(A,i.TEXTURE_WRAP_S,Ue[g.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,Ue[g.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,Ue[g.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,re[g.magFilter]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,re[g.minFilter]),g.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,Ce[g.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(g.magFilter===bn||g.minFilter!==ha&&g.minFilter!==xs||g.type===gi&&e.has("OES_texture_float_linear")===!1)return;if(g.anisotropy>1||n.get(g).__currentAnisotropy){let I=e.get("EXT_texture_filter_anisotropic");i.texParameterf(A,I.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(g.anisotropy,s.getMaxAnisotropy())),n.get(g).__currentAnisotropy=g.anisotropy}}}function nt(A,g){let I=!1;A.__webglInit===void 0&&(A.__webglInit=!0,g.addEventListener("dispose",L));let te=g.source,ye=f.get(te);ye===void 0&&(ye={},f.set(te,ye));let fe=K(g);if(fe!==A.__cacheKey){ye[fe]===void 0&&(ye[fe]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,I=!0),ye[fe].usedTimes++;let W=ye[A.__cacheKey];W!==void 0&&(ye[A.__cacheKey].usedTimes--,W.usedTimes===0&&b(g)),A.__cacheKey=fe,A.__webglTexture=ye[fe].texture}return I}function pe(A,g,I){let te=i.TEXTURE_2D;(g.isDataArrayTexture||g.isCompressedArrayTexture)&&(te=i.TEXTURE_2D_ARRAY),g.isData3DTexture&&(te=i.TEXTURE_3D);let ye=nt(A,g),fe=g.source;t.bindTexture(te,A.__webglTexture,i.TEXTURE0+I);let W=n.get(fe);if(fe.version!==W.__version||ye===!0){t.activeTexture(i.TEXTURE0+I);let R=It.getPrimaries(It.workingColorSpace),Q=g.colorSpace===Zi?null:It.getPrimaries(g.colorSpace),oe=g.colorSpace===Zi||R===Q?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,g.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,g.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,g.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,oe);let X=_(g.image,!1,s.maxTextureSize);X=_e(g,X);let ge=r.convert(g.format,g.colorSpace),Se=r.convert(g.type),de=z(g.internalFormat,ge,Se,g.colorSpace,g.isVideoTexture);Be(te,g);let Pe,We=g.mipmaps,Ne=g.isVideoTexture!==!0,ht=W.__version===void 0||ye===!0,Y=fe.dataReady,Fe=H(g,X);if(g.isDepthTexture)de=w(g.format===pr,g.type),ht&&(Ne?t.texStorage2D(i.TEXTURE_2D,1,de,X.width,X.height):t.texImage2D(i.TEXTURE_2D,0,de,X.width,X.height,0,ge,Se,null));else if(g.isDataTexture)if(We.length>0){Ne&&ht&&t.texStorage2D(i.TEXTURE_2D,Fe,de,We[0].width,We[0].height);for(let Z=0,le=We.length;Z<le;Z++)Pe=We[Z],Ne?Y&&t.texSubImage2D(i.TEXTURE_2D,Z,0,0,Pe.width,Pe.height,ge,Se,Pe.data):t.texImage2D(i.TEXTURE_2D,Z,de,Pe.width,Pe.height,0,ge,Se,Pe.data);g.generateMipmaps=!1}else Ne?(ht&&t.texStorage2D(i.TEXTURE_2D,Fe,de,X.width,X.height),Y&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,X.width,X.height,ge,Se,X.data)):t.texImage2D(i.TEXTURE_2D,0,de,X.width,X.height,0,ge,Se,X.data);else if(g.isCompressedTexture)if(g.isCompressedArrayTexture){Ne&&ht&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Fe,de,We[0].width,We[0].height,X.depth);for(let Z=0,le=We.length;Z<le;Z++)if(Pe=We[Z],g.format!==Dn)if(ge!==null)if(Ne){if(Y)if(g.layerUpdates.size>0){let Me=Od(Pe.width,Pe.height,g.format,g.type);for(let he of g.layerUpdates){let Xe=Pe.data.subarray(he*Me/Pe.data.BYTES_PER_ELEMENT,(he+1)*Me/Pe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Z,0,0,he,Pe.width,Pe.height,1,ge,Xe)}g.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Z,0,0,0,Pe.width,Pe.height,X.depth,ge,Pe.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,Z,de,Pe.width,Pe.height,X.depth,0,Pe.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ne?Y&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,Z,0,0,0,Pe.width,Pe.height,X.depth,ge,Se,Pe.data):t.texImage3D(i.TEXTURE_2D_ARRAY,Z,de,Pe.width,Pe.height,X.depth,0,ge,Se,Pe.data)}else{Ne&&ht&&t.texStorage2D(i.TEXTURE_2D,Fe,de,We[0].width,We[0].height);for(let Z=0,le=We.length;Z<le;Z++)Pe=We[Z],g.format!==Dn?ge!==null?Ne?Y&&t.compressedTexSubImage2D(i.TEXTURE_2D,Z,0,0,Pe.width,Pe.height,ge,Pe.data):t.compressedTexImage2D(i.TEXTURE_2D,Z,de,Pe.width,Pe.height,0,Pe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ne?Y&&t.texSubImage2D(i.TEXTURE_2D,Z,0,0,Pe.width,Pe.height,ge,Se,Pe.data):t.texImage2D(i.TEXTURE_2D,Z,de,Pe.width,Pe.height,0,ge,Se,Pe.data)}else if(g.isDataArrayTexture)if(Ne){if(ht&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Fe,de,X.width,X.height,X.depth),Y)if(g.layerUpdates.size>0){let Z=Od(X.width,X.height,g.format,g.type);for(let le of g.layerUpdates){let Me=X.data.subarray(le*Z/X.data.BYTES_PER_ELEMENT,(le+1)*Z/X.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,le,X.width,X.height,1,ge,Se,Me)}g.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,X.width,X.height,X.depth,ge,Se,X.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,de,X.width,X.height,X.depth,0,ge,Se,X.data);else if(g.isData3DTexture)Ne?(ht&&t.texStorage3D(i.TEXTURE_3D,Fe,de,X.width,X.height,X.depth),Y&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,X.width,X.height,X.depth,ge,Se,X.data)):t.texImage3D(i.TEXTURE_3D,0,de,X.width,X.height,X.depth,0,ge,Se,X.data);else if(g.isFramebufferTexture){if(ht)if(Ne)t.texStorage2D(i.TEXTURE_2D,Fe,de,X.width,X.height);else{let Z=X.width,le=X.height;for(let Me=0;Me<Fe;Me++)t.texImage2D(i.TEXTURE_2D,Me,de,Z,le,0,ge,Se,null),Z>>=1,le>>=1}}else if(We.length>0){if(Ne&&ht){let Z=me(We[0]);t.texStorage2D(i.TEXTURE_2D,Fe,de,Z.width,Z.height)}for(let Z=0,le=We.length;Z<le;Z++)Pe=We[Z],Ne?Y&&t.texSubImage2D(i.TEXTURE_2D,Z,0,0,ge,Se,Pe):t.texImage2D(i.TEXTURE_2D,Z,de,ge,Se,Pe);g.generateMipmaps=!1}else if(Ne){if(ht){let Z=me(X);t.texStorage2D(i.TEXTURE_2D,Fe,de,Z.width,Z.height)}Y&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ge,Se,X)}else t.texImage2D(i.TEXTURE_2D,0,de,ge,Se,X);m(g)&&h(te),W.__version=fe.version,g.onUpdate&&g.onUpdate(g)}A.__version=g.version}function Ae(A,g,I){if(g.image.length!==6)return;let te=nt(A,g),ye=g.source;t.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+I);let fe=n.get(ye);if(ye.version!==fe.__version||te===!0){t.activeTexture(i.TEXTURE0+I);let W=It.getPrimaries(It.workingColorSpace),R=g.colorSpace===Zi?null:It.getPrimaries(g.colorSpace),Q=g.colorSpace===Zi||W===R?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,g.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,g.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,g.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Q);let oe=g.isCompressedTexture||g.image[0].isCompressedTexture,X=g.image[0]&&g.image[0].isDataTexture,ge=[];for(let le=0;le<6;le++)!oe&&!X?ge[le]=_(g.image[le],!0,s.maxCubemapSize):ge[le]=X?g.image[le].image:g.image[le],ge[le]=_e(g,ge[le]);let Se=ge[0],de=r.convert(g.format,g.colorSpace),Pe=r.convert(g.type),We=z(g.internalFormat,de,Pe,g.colorSpace),Ne=g.isVideoTexture!==!0,ht=fe.__version===void 0||te===!0,Y=ye.dataReady,Fe=H(g,Se);Be(i.TEXTURE_CUBE_MAP,g);let Z;if(oe){Ne&&ht&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Fe,We,Se.width,Se.height);for(let le=0;le<6;le++){Z=ge[le].mipmaps;for(let Me=0;Me<Z.length;Me++){let he=Z[Me];g.format!==Dn?de!==null?Ne?Y&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Me,0,0,he.width,he.height,de,he.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Me,We,he.width,he.height,0,he.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ne?Y&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Me,0,0,he.width,he.height,de,Pe,he.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Me,We,he.width,he.height,0,de,Pe,he.data)}}}else{if(Z=g.mipmaps,Ne&&ht){Z.length>0&&Fe++;let le=me(ge[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Fe,We,le.width,le.height)}for(let le=0;le<6;le++)if(X){Ne?Y&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,0,0,ge[le].width,ge[le].height,de,Pe,ge[le].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,We,ge[le].width,ge[le].height,0,de,Pe,ge[le].data);for(let Me=0;Me<Z.length;Me++){let Xe=Z[Me].image[le].image;Ne?Y&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Me+1,0,0,Xe.width,Xe.height,de,Pe,Xe.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Me+1,We,Xe.width,Xe.height,0,de,Pe,Xe.data)}}else{Ne?Y&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,0,0,de,Pe,ge[le]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,We,de,Pe,ge[le]);for(let Me=0;Me<Z.length;Me++){let he=Z[Me];Ne?Y&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Me+1,0,0,de,Pe,he.image[le]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Me+1,We,de,Pe,he.image[le])}}}m(g)&&h(i.TEXTURE_CUBE_MAP),fe.__version=ye.version,g.onUpdate&&g.onUpdate(g)}A.__version=g.version}function we(A,g,I,te,ye,fe){let W=r.convert(I.format,I.colorSpace),R=r.convert(I.type),Q=z(I.internalFormat,W,R,I.colorSpace),oe=n.get(g),X=n.get(I);if(X.__renderTarget=g,!oe.__hasExternalTextures){let ge=Math.max(1,g.width>>fe),Se=Math.max(1,g.height>>fe);ye===i.TEXTURE_3D||ye===i.TEXTURE_2D_ARRAY?t.texImage3D(ye,fe,Q,ge,Se,g.depth,0,W,R,null):t.texImage2D(ye,fe,Q,ge,Se,0,W,R,null)}t.bindFramebuffer(i.FRAMEBUFFER,A),be(g)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,te,ye,X.__webglTexture,0,ie(g)):(ye===i.TEXTURE_2D||ye>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ye<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,te,ye,X.__webglTexture,fe),t.bindFramebuffer(i.FRAMEBUFFER,null)}function De(A,g,I){if(i.bindRenderbuffer(i.RENDERBUFFER,A),g.depthBuffer){let te=g.depthTexture,ye=te&&te.isDepthTexture?te.type:null,fe=w(g.stencilBuffer,ye),W=g.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,R=ie(g);be(g)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,R,fe,g.width,g.height):I?i.renderbufferStorageMultisample(i.RENDERBUFFER,R,fe,g.width,g.height):i.renderbufferStorage(i.RENDERBUFFER,fe,g.width,g.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,W,i.RENDERBUFFER,A)}else{let te=g.textures;for(let ye=0;ye<te.length;ye++){let fe=te[ye],W=r.convert(fe.format,fe.colorSpace),R=r.convert(fe.type),Q=z(fe.internalFormat,W,R,fe.colorSpace),oe=ie(g);I&&be(g)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,oe,Q,g.width,g.height):be(g)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,oe,Q,g.width,g.height):i.renderbufferStorage(i.RENDERBUFFER,Q,g.width,g.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ge(A,g){if(g&&g.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,A),!(g.depthTexture&&g.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let te=n.get(g.depthTexture);te.__renderTarget=g,(!te.__webglTexture||g.depthTexture.image.width!==g.width||g.depthTexture.image.height!==g.height)&&(g.depthTexture.image.width=g.width,g.depthTexture.image.height=g.height,g.depthTexture.needsUpdate=!0),ue(g.depthTexture,0);let ye=te.__webglTexture,fe=ie(g);if(g.depthTexture.format===ar)be(g)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ye,0,fe):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ye,0);else if(g.depthTexture.format===pr)be(g)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ye,0,fe):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ye,0);else throw new Error("Unknown depthTexture format")}function Ke(A){let g=n.get(A),I=A.isWebGLCubeRenderTarget===!0;if(g.__boundDepthTexture!==A.depthTexture){let te=A.depthTexture;if(g.__depthDisposeCallback&&g.__depthDisposeCallback(),te){let ye=()=>{delete g.__boundDepthTexture,delete g.__depthDisposeCallback,te.removeEventListener("dispose",ye)};te.addEventListener("dispose",ye),g.__depthDisposeCallback=ye}g.__boundDepthTexture=te}if(A.depthTexture&&!g.__autoAllocateDepthBuffer){if(I)throw new Error("target.depthTexture not supported in Cube render targets");Ge(g.__webglFramebuffer,A)}else if(I){g.__webglDepthbuffer=[];for(let te=0;te<6;te++)if(t.bindFramebuffer(i.FRAMEBUFFER,g.__webglFramebuffer[te]),g.__webglDepthbuffer[te]===void 0)g.__webglDepthbuffer[te]=i.createRenderbuffer(),De(g.__webglDepthbuffer[te],A,!1);else{let ye=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,fe=g.__webglDepthbuffer[te];i.bindRenderbuffer(i.RENDERBUFFER,fe),i.framebufferRenderbuffer(i.FRAMEBUFFER,ye,i.RENDERBUFFER,fe)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,g.__webglFramebuffer),g.__webglDepthbuffer===void 0)g.__webglDepthbuffer=i.createRenderbuffer(),De(g.__webglDepthbuffer,A,!1);else{let te=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ye=g.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ye),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,ye)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ve(A,g,I){let te=n.get(A);g!==void 0&&we(te.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),I!==void 0&&Ke(A)}function it(A){let g=A.texture,I=n.get(A),te=n.get(g);A.addEventListener("dispose",P);let ye=A.textures,fe=A.isWebGLCubeRenderTarget===!0,W=ye.length>1;if(W||(te.__webglTexture===void 0&&(te.__webglTexture=i.createTexture()),te.__version=g.version,o.memory.textures++),fe){I.__webglFramebuffer=[];for(let R=0;R<6;R++)if(g.mipmaps&&g.mipmaps.length>0){I.__webglFramebuffer[R]=[];for(let Q=0;Q<g.mipmaps.length;Q++)I.__webglFramebuffer[R][Q]=i.createFramebuffer()}else I.__webglFramebuffer[R]=i.createFramebuffer()}else{if(g.mipmaps&&g.mipmaps.length>0){I.__webglFramebuffer=[];for(let R=0;R<g.mipmaps.length;R++)I.__webglFramebuffer[R]=i.createFramebuffer()}else I.__webglFramebuffer=i.createFramebuffer();if(W)for(let R=0,Q=ye.length;R<Q;R++){let oe=n.get(ye[R]);oe.__webglTexture===void 0&&(oe.__webglTexture=i.createTexture(),o.memory.textures++)}if(A.samples>0&&be(A)===!1){I.__webglMultisampledFramebuffer=i.createFramebuffer(),I.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,I.__webglMultisampledFramebuffer);for(let R=0;R<ye.length;R++){let Q=ye[R];I.__webglColorRenderbuffer[R]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,I.__webglColorRenderbuffer[R]);let oe=r.convert(Q.format,Q.colorSpace),X=r.convert(Q.type),ge=z(Q.internalFormat,oe,X,Q.colorSpace,A.isXRRenderTarget===!0),Se=ie(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,Se,ge,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+R,i.RENDERBUFFER,I.__webglColorRenderbuffer[R])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(I.__webglDepthRenderbuffer=i.createRenderbuffer(),De(I.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(fe){t.bindTexture(i.TEXTURE_CUBE_MAP,te.__webglTexture),Be(i.TEXTURE_CUBE_MAP,g);for(let R=0;R<6;R++)if(g.mipmaps&&g.mipmaps.length>0)for(let Q=0;Q<g.mipmaps.length;Q++)we(I.__webglFramebuffer[R][Q],A,g,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+R,Q);else we(I.__webglFramebuffer[R],A,g,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+R,0);m(g)&&h(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(W){for(let R=0,Q=ye.length;R<Q;R++){let oe=ye[R],X=n.get(oe);t.bindTexture(i.TEXTURE_2D,X.__webglTexture),Be(i.TEXTURE_2D,oe),we(I.__webglFramebuffer,A,oe,i.COLOR_ATTACHMENT0+R,i.TEXTURE_2D,0),m(oe)&&h(i.TEXTURE_2D)}t.unbindTexture()}else{let R=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(R=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(R,te.__webglTexture),Be(R,g),g.mipmaps&&g.mipmaps.length>0)for(let Q=0;Q<g.mipmaps.length;Q++)we(I.__webglFramebuffer[Q],A,g,i.COLOR_ATTACHMENT0,R,Q);else we(I.__webglFramebuffer,A,g,i.COLOR_ATTACHMENT0,R,0);m(g)&&h(R),t.unbindTexture()}A.depthBuffer&&Ke(A)}function je(A){let g=A.textures;for(let I=0,te=g.length;I<te;I++){let ye=g[I];if(m(ye)){let fe=k(A),W=n.get(ye).__webglTexture;t.bindTexture(fe,W),h(fe),t.unbindTexture()}}}let $e=[],j=[];function _t(A){if(A.samples>0){if(be(A)===!1){let g=A.textures,I=A.width,te=A.height,ye=i.COLOR_BUFFER_BIT,fe=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,W=n.get(A),R=g.length>1;if(R)for(let Q=0;Q<g.length;Q++)t.bindFramebuffer(i.FRAMEBUFFER,W.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Q,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,W.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Q,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,W.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,W.__webglFramebuffer);for(let Q=0;Q<g.length;Q++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(ye|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(ye|=i.STENCIL_BUFFER_BIT)),R){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,W.__webglColorRenderbuffer[Q]);let oe=n.get(g[Q]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,oe,0)}i.blitFramebuffer(0,0,I,te,0,0,I,te,ye,i.NEAREST),l===!0&&($e.length=0,j.length=0,$e.push(i.COLOR_ATTACHMENT0+Q),A.depthBuffer&&A.resolveDepthBuffer===!1&&($e.push(fe),j.push(fe),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,j)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,$e))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),R)for(let Q=0;Q<g.length;Q++){t.bindFramebuffer(i.FRAMEBUFFER,W.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Q,i.RENDERBUFFER,W.__webglColorRenderbuffer[Q]);let oe=n.get(g[Q]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,W.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Q,i.TEXTURE_2D,oe,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,W.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&l){let g=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[g])}}}function ie(A){return Math.min(s.maxSamples,A.samples)}function be(A){let g=n.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&g.__useRenderToTexture!==!1}function ze(A){let g=o.render.frame;d.get(A)!==g&&(d.set(A,g),A.update())}function _e(A,g){let I=A.colorSpace,te=A.format,ye=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||I!==_r&&I!==Zi&&(It.getTransfer(I)===Vt?(te!==Dn||ye!==Wn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",I)),g}function me(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=N,this.resetTextureUnits=O,this.setTexture2D=ue,this.setTexture2DArray=G,this.setTexture3D=$,this.setTextureCube=B,this.rebindTextures=Ve,this.setupRenderTarget=it,this.updateRenderTargetMipmap=je,this.updateMultisampleRenderTarget=_t,this.setupDepthRenderbuffer=Ke,this.setupFrameBufferTexture=we,this.useMultisampledRTT=be}function Ky(i,e){function t(n,s=Zi){let r,o=It.getTransfer(s);if(n===Wn)return i.UNSIGNED_BYTE;if(n===Uc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Nc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Kd)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===qd)return i.BYTE;if(n===$d)return i.SHORT;if(n===Wr)return i.UNSIGNED_SHORT;if(n===Dc)return i.INT;if(n===_s)return i.UNSIGNED_INT;if(n===gi)return i.FLOAT;if(n===ws)return i.HALF_FLOAT;if(n===Jd)return i.ALPHA;if(n===Qd)return i.RGB;if(n===Dn)return i.RGBA;if(n===eh)return i.LUMINANCE;if(n===th)return i.LUMINANCE_ALPHA;if(n===ar)return i.DEPTH_COMPONENT;if(n===pr)return i.DEPTH_STENCIL;if(n===Fc)return i.RED;if(n===Oc)return i.RED_INTEGER;if(n===nh)return i.RG;if(n===Bc)return i.RG_INTEGER;if(n===Vc)return i.RGBA_INTEGER;if(n===Na||n===Fa||n===Oa||n===Ba)if(o===Vt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Na)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Fa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Oa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ba)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Na)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Fa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Oa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ba)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Cl||n===Rl||n===Pl||n===Il)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Cl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Rl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Pl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Il)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ll||n===Dl||n===Ul)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ll||n===Dl)return o===Vt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Ul)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Nl||n===Fl||n===Ol||n===Bl||n===Vl||n===Hl||n===Gl||n===jl||n===Wl||n===Xl||n===Zl||n===Yl||n===ql||n===$l)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Nl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Fl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ol)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Bl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Vl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Hl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Gl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===jl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Wl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Xl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Zl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Yl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===ql)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===$l)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Va||n===Kl||n===Jl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Va)return o===Vt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Kl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Jl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===ih||n===Ql||n===ec||n===tc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Va)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ql)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ec)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===tc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===hr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var vc=class extends An{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},sr=class extends Qn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Jy={type:"move"},jr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new sr,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new sr,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new ve,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new ve),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new sr,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new ve,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new ve),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let _ of e.hand.values()){let m=t.getJointPose(_,n),h=this._getHandJoint(c,_);m!==null&&(h.matrix.fromArray(m.transform.matrix),h.matrix.decompose(h.position,h.rotation,h.scale),h.matrixWorldNeedsUpdate=!0,h.jointRadius=m.radius),h.visible=m!==null}let d=c.joints["index-finger-tip"],p=c.joints["thumb-tip"],f=d.position.distanceTo(p.position),v=.02,y=.005;c.inputState.pinching&&f>v+y?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=v-y&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Jy)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new sr;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Qy=`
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

}`,gc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){let s=new Xn,r=e.properties.get(s);r.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new vn({vertexShader:Qy,fragmentShader:ex,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new pn(new mr(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},yc=class extends Ki{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,d=null,p=null,f=null,v=null,y=null,_=new gc,m=t.getContextAttributes(),h=null,k=null,z=[],w=[],H=new Ut,L=null,P=new An;P.viewport=new Yt;let D=new An;D.viewport=new Yt;let b=[P,D],M=new vc,C=null,O=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(pe){let Ae=z[pe];return Ae===void 0&&(Ae=new jr,z[pe]=Ae),Ae.getTargetRaySpace()},this.getControllerGrip=function(pe){let Ae=z[pe];return Ae===void 0&&(Ae=new jr,z[pe]=Ae),Ae.getGripSpace()},this.getHand=function(pe){let Ae=z[pe];return Ae===void 0&&(Ae=new jr,z[pe]=Ae),Ae.getHandSpace()};function N(pe){let Ae=w.indexOf(pe.inputSource);if(Ae===-1)return;let we=z[Ae];we!==void 0&&(we.update(pe.inputSource,pe.frame,c||o),we.dispatchEvent({type:pe.type,data:pe.inputSource}))}function K(){s.removeEventListener("select",N),s.removeEventListener("selectstart",N),s.removeEventListener("selectend",N),s.removeEventListener("squeeze",N),s.removeEventListener("squeezestart",N),s.removeEventListener("squeezeend",N),s.removeEventListener("end",K),s.removeEventListener("inputsourceschange",ue);for(let pe=0;pe<z.length;pe++){let Ae=w[pe];Ae!==null&&(w[pe]=null,z[pe].disconnect(Ae))}C=null,O=null,_.reset(),e.setRenderTarget(h),v=null,f=null,p=null,s=null,k=null,nt.stop(),n.isPresenting=!1,e.setPixelRatio(L),e.setSize(H.width,H.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(pe){r=pe,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(pe){a=pe,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(pe){c=pe},this.getBaseLayer=function(){return f!==null?f:v},this.getBinding=function(){return p},this.getFrame=function(){return y},this.getSession=function(){return s},this.setSession=async function(pe){if(s=pe,s!==null){if(h=e.getRenderTarget(),s.addEventListener("select",N),s.addEventListener("selectstart",N),s.addEventListener("selectend",N),s.addEventListener("squeeze",N),s.addEventListener("squeezestart",N),s.addEventListener("squeezeend",N),s.addEventListener("end",K),s.addEventListener("inputsourceschange",ue),m.xrCompatible!==!0&&await t.makeXRCompatible(),L=e.getPixelRatio(),e.getSize(H),s.renderState.layers===void 0){let Ae={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};v=new XRWebGLLayer(s,t,Ae),s.updateRenderState({baseLayer:v}),e.setPixelRatio(1),e.setSize(v.framebufferWidth,v.framebufferHeight,!1),k=new kn(v.framebufferWidth,v.framebufferHeight,{format:Dn,type:Wn,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil})}else{let Ae=null,we=null,De=null;m.depth&&(De=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ae=m.stencil?pr:ar,we=m.stencil?hr:_s);let Ge={colorFormat:t.RGBA8,depthFormat:De,scaleFactor:r};p=new XRWebGLBinding(s,t),f=p.createProjectionLayer(Ge),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),k=new kn(f.textureWidth,f.textureHeight,{format:Dn,type:Wn,depthTexture:new to(f.textureWidth,f.textureHeight,we,void 0,void 0,void 0,void 0,void 0,void 0,Ae),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}k.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),nt.setContext(s),nt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function ue(pe){for(let Ae=0;Ae<pe.removed.length;Ae++){let we=pe.removed[Ae],De=w.indexOf(we);De>=0&&(w[De]=null,z[De].disconnect(we))}for(let Ae=0;Ae<pe.added.length;Ae++){let we=pe.added[Ae],De=w.indexOf(we);if(De===-1){for(let Ke=0;Ke<z.length;Ke++)if(Ke>=w.length){w.push(we),De=Ke;break}else if(w[Ke]===null){w[Ke]=we,De=Ke;break}if(De===-1)break}let Ge=z[De];Ge&&Ge.connect(we)}}let G=new ve,$=new ve;function B(pe,Ae,we){G.setFromMatrixPosition(Ae.matrixWorld),$.setFromMatrixPosition(we.matrixWorld);let De=G.distanceTo($),Ge=Ae.projectionMatrix.elements,Ke=we.projectionMatrix.elements,Ve=Ge[14]/(Ge[10]-1),it=Ge[14]/(Ge[10]+1),je=(Ge[9]+1)/Ge[5],$e=(Ge[9]-1)/Ge[5],j=(Ge[8]-1)/Ge[0],_t=(Ke[8]+1)/Ke[0],ie=Ve*j,be=Ve*_t,ze=De/(-j+_t),_e=ze*-j;if(Ae.matrixWorld.decompose(pe.position,pe.quaternion,pe.scale),pe.translateX(_e),pe.translateZ(ze),pe.matrixWorld.compose(pe.position,pe.quaternion,pe.scale),pe.matrixWorldInverse.copy(pe.matrixWorld).invert(),Ge[10]===-1)pe.projectionMatrix.copy(Ae.projectionMatrix),pe.projectionMatrixInverse.copy(Ae.projectionMatrixInverse);else{let me=Ve+ze,A=it+ze,g=ie-_e,I=be+(De-_e),te=je*it/A*me,ye=$e*it/A*me;pe.projectionMatrix.makePerspective(g,I,te,ye,me,A),pe.projectionMatrixInverse.copy(pe.projectionMatrix).invert()}}function Ue(pe,Ae){Ae===null?pe.matrixWorld.copy(pe.matrix):pe.matrixWorld.multiplyMatrices(Ae.matrixWorld,pe.matrix),pe.matrixWorldInverse.copy(pe.matrixWorld).invert()}this.updateCamera=function(pe){if(s===null)return;let Ae=pe.near,we=pe.far;_.texture!==null&&(_.depthNear>0&&(Ae=_.depthNear),_.depthFar>0&&(we=_.depthFar)),M.near=D.near=P.near=Ae,M.far=D.far=P.far=we,(C!==M.near||O!==M.far)&&(s.updateRenderState({depthNear:M.near,depthFar:M.far}),C=M.near,O=M.far),P.layers.mask=pe.layers.mask|2,D.layers.mask=pe.layers.mask|4,M.layers.mask=P.layers.mask|D.layers.mask;let De=pe.parent,Ge=M.cameras;Ue(M,De);for(let Ke=0;Ke<Ge.length;Ke++)Ue(Ge[Ke],De);Ge.length===2?B(M,P,D):M.projectionMatrix.copy(P.projectionMatrix),re(pe,M,De)};function re(pe,Ae,we){we===null?pe.matrix.copy(Ae.matrixWorld):(pe.matrix.copy(we.matrixWorld),pe.matrix.invert(),pe.matrix.multiply(Ae.matrixWorld)),pe.matrix.decompose(pe.position,pe.quaternion,pe.scale),pe.updateMatrixWorld(!0),pe.projectionMatrix.copy(Ae.projectionMatrix),pe.projectionMatrixInverse.copy(Ae.projectionMatrixInverse),pe.isPerspectiveCamera&&(pe.fov=Xr*2*Math.atan(1/pe.projectionMatrix.elements[5]),pe.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(f===null&&v===null))return l},this.setFoveation=function(pe){l=pe,f!==null&&(f.fixedFoveation=pe),v!==null&&v.fixedFoveation!==void 0&&(v.fixedFoveation=pe)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(M)};let Ce=null;function Be(pe,Ae){if(d=Ae.getViewerPose(c||o),y=Ae,d!==null){let we=d.views;v!==null&&(e.setRenderTargetFramebuffer(k,v.framebuffer),e.setRenderTarget(k));let De=!1;we.length!==M.cameras.length&&(M.cameras.length=0,De=!0);for(let Ke=0;Ke<we.length;Ke++){let Ve=we[Ke],it=null;if(v!==null)it=v.getViewport(Ve);else{let $e=p.getViewSubImage(f,Ve);it=$e.viewport,Ke===0&&(e.setRenderTargetTextures(k,$e.colorTexture,f.ignoreDepthValues?void 0:$e.depthStencilTexture),e.setRenderTarget(k))}let je=b[Ke];je===void 0&&(je=new An,je.layers.enable(Ke),je.viewport=new Yt,b[Ke]=je),je.matrix.fromArray(Ve.transform.matrix),je.matrix.decompose(je.position,je.quaternion,je.scale),je.projectionMatrix.fromArray(Ve.projectionMatrix),je.projectionMatrixInverse.copy(je.projectionMatrix).invert(),je.viewport.set(it.x,it.y,it.width,it.height),Ke===0&&(M.matrix.copy(je.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),De===!0&&M.cameras.push(je)}let Ge=s.enabledFeatures;if(Ge&&Ge.includes("depth-sensing")){let Ke=p.getDepthInformation(we[0]);Ke&&Ke.isValid&&Ke.texture&&_.init(e,Ke,s.renderState)}}for(let we=0;we<z.length;we++){let De=w[we],Ge=z[we];De!==null&&Ge!==void 0&&Ge.update(De,Ae,c||o)}Ce&&Ce(pe,Ae),Ae.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Ae}),y=null}let nt=new ch;nt.setAnimationLoop(Be),this.setAnimationLoop=function(pe){Ce=pe},this.dispose=function(){}}},ps=new Ni,tx=new Xt;function nx(i,e){function t(m,h){m.matrixAutoUpdate===!0&&m.updateMatrix(),h.value.copy(m.matrix)}function n(m,h){h.color.getRGB(m.fogColor.value,lh(i)),h.isFog?(m.fogNear.value=h.near,m.fogFar.value=h.far):h.isFogExp2&&(m.fogDensity.value=h.density)}function s(m,h,k,z,w){h.isMeshBasicMaterial||h.isMeshLambertMaterial?r(m,h):h.isMeshToonMaterial?(r(m,h),p(m,h)):h.isMeshPhongMaterial?(r(m,h),d(m,h)):h.isMeshStandardMaterial?(r(m,h),f(m,h),h.isMeshPhysicalMaterial&&v(m,h,w)):h.isMeshMatcapMaterial?(r(m,h),y(m,h)):h.isMeshDepthMaterial?r(m,h):h.isMeshDistanceMaterial?(r(m,h),_(m,h)):h.isMeshNormalMaterial?r(m,h):h.isLineBasicMaterial?(o(m,h),h.isLineDashedMaterial&&a(m,h)):h.isPointsMaterial?l(m,h,k,z):h.isSpriteMaterial?c(m,h):h.isShadowMaterial?(m.color.value.copy(h.color),m.opacity.value=h.opacity):h.isShaderMaterial&&(h.uniformsNeedUpdate=!1)}function r(m,h){m.opacity.value=h.opacity,h.color&&m.diffuse.value.copy(h.color),h.emissive&&m.emissive.value.copy(h.emissive).multiplyScalar(h.emissiveIntensity),h.map&&(m.map.value=h.map,t(h.map,m.mapTransform)),h.alphaMap&&(m.alphaMap.value=h.alphaMap,t(h.alphaMap,m.alphaMapTransform)),h.bumpMap&&(m.bumpMap.value=h.bumpMap,t(h.bumpMap,m.bumpMapTransform),m.bumpScale.value=h.bumpScale,h.side===Un&&(m.bumpScale.value*=-1)),h.normalMap&&(m.normalMap.value=h.normalMap,t(h.normalMap,m.normalMapTransform),m.normalScale.value.copy(h.normalScale),h.side===Un&&m.normalScale.value.negate()),h.displacementMap&&(m.displacementMap.value=h.displacementMap,t(h.displacementMap,m.displacementMapTransform),m.displacementScale.value=h.displacementScale,m.displacementBias.value=h.displacementBias),h.emissiveMap&&(m.emissiveMap.value=h.emissiveMap,t(h.emissiveMap,m.emissiveMapTransform)),h.specularMap&&(m.specularMap.value=h.specularMap,t(h.specularMap,m.specularMapTransform)),h.alphaTest>0&&(m.alphaTest.value=h.alphaTest);let k=e.get(h),z=k.envMap,w=k.envMapRotation;z&&(m.envMap.value=z,ps.copy(w),ps.x*=-1,ps.y*=-1,ps.z*=-1,z.isCubeTexture&&z.isRenderTargetTexture===!1&&(ps.y*=-1,ps.z*=-1),m.envMapRotation.value.setFromMatrix4(tx.makeRotationFromEuler(ps)),m.flipEnvMap.value=z.isCubeTexture&&z.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=h.reflectivity,m.ior.value=h.ior,m.refractionRatio.value=h.refractionRatio),h.lightMap&&(m.lightMap.value=h.lightMap,m.lightMapIntensity.value=h.lightMapIntensity,t(h.lightMap,m.lightMapTransform)),h.aoMap&&(m.aoMap.value=h.aoMap,m.aoMapIntensity.value=h.aoMapIntensity,t(h.aoMap,m.aoMapTransform))}function o(m,h){m.diffuse.value.copy(h.color),m.opacity.value=h.opacity,h.map&&(m.map.value=h.map,t(h.map,m.mapTransform))}function a(m,h){m.dashSize.value=h.dashSize,m.totalSize.value=h.dashSize+h.gapSize,m.scale.value=h.scale}function l(m,h,k,z){m.diffuse.value.copy(h.color),m.opacity.value=h.opacity,m.size.value=h.size*k,m.scale.value=z*.5,h.map&&(m.map.value=h.map,t(h.map,m.uvTransform)),h.alphaMap&&(m.alphaMap.value=h.alphaMap,t(h.alphaMap,m.alphaMapTransform)),h.alphaTest>0&&(m.alphaTest.value=h.alphaTest)}function c(m,h){m.diffuse.value.copy(h.color),m.opacity.value=h.opacity,m.rotation.value=h.rotation,h.map&&(m.map.value=h.map,t(h.map,m.mapTransform)),h.alphaMap&&(m.alphaMap.value=h.alphaMap,t(h.alphaMap,m.alphaMapTransform)),h.alphaTest>0&&(m.alphaTest.value=h.alphaTest)}function d(m,h){m.specular.value.copy(h.specular),m.shininess.value=Math.max(h.shininess,1e-4)}function p(m,h){h.gradientMap&&(m.gradientMap.value=h.gradientMap)}function f(m,h){m.metalness.value=h.metalness,h.metalnessMap&&(m.metalnessMap.value=h.metalnessMap,t(h.metalnessMap,m.metalnessMapTransform)),m.roughness.value=h.roughness,h.roughnessMap&&(m.roughnessMap.value=h.roughnessMap,t(h.roughnessMap,m.roughnessMapTransform)),h.envMap&&(m.envMapIntensity.value=h.envMapIntensity)}function v(m,h,k){m.ior.value=h.ior,h.sheen>0&&(m.sheenColor.value.copy(h.sheenColor).multiplyScalar(h.sheen),m.sheenRoughness.value=h.sheenRoughness,h.sheenColorMap&&(m.sheenColorMap.value=h.sheenColorMap,t(h.sheenColorMap,m.sheenColorMapTransform)),h.sheenRoughnessMap&&(m.sheenRoughnessMap.value=h.sheenRoughnessMap,t(h.sheenRoughnessMap,m.sheenRoughnessMapTransform))),h.clearcoat>0&&(m.clearcoat.value=h.clearcoat,m.clearcoatRoughness.value=h.clearcoatRoughness,h.clearcoatMap&&(m.clearcoatMap.value=h.clearcoatMap,t(h.clearcoatMap,m.clearcoatMapTransform)),h.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=h.clearcoatRoughnessMap,t(h.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),h.clearcoatNormalMap&&(m.clearcoatNormalMap.value=h.clearcoatNormalMap,t(h.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(h.clearcoatNormalScale),h.side===Un&&m.clearcoatNormalScale.value.negate())),h.dispersion>0&&(m.dispersion.value=h.dispersion),h.iridescence>0&&(m.iridescence.value=h.iridescence,m.iridescenceIOR.value=h.iridescenceIOR,m.iridescenceThicknessMinimum.value=h.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=h.iridescenceThicknessRange[1],h.iridescenceMap&&(m.iridescenceMap.value=h.iridescenceMap,t(h.iridescenceMap,m.iridescenceMapTransform)),h.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=h.iridescenceThicknessMap,t(h.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),h.transmission>0&&(m.transmission.value=h.transmission,m.transmissionSamplerMap.value=k.texture,m.transmissionSamplerSize.value.set(k.width,k.height),h.transmissionMap&&(m.transmissionMap.value=h.transmissionMap,t(h.transmissionMap,m.transmissionMapTransform)),m.thickness.value=h.thickness,h.thicknessMap&&(m.thicknessMap.value=h.thicknessMap,t(h.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=h.attenuationDistance,m.attenuationColor.value.copy(h.attenuationColor)),h.anisotropy>0&&(m.anisotropyVector.value.set(h.anisotropy*Math.cos(h.anisotropyRotation),h.anisotropy*Math.sin(h.anisotropyRotation)),h.anisotropyMap&&(m.anisotropyMap.value=h.anisotropyMap,t(h.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=h.specularIntensity,m.specularColor.value.copy(h.specularColor),h.specularColorMap&&(m.specularColorMap.value=h.specularColorMap,t(h.specularColorMap,m.specularColorMapTransform)),h.specularIntensityMap&&(m.specularIntensityMap.value=h.specularIntensityMap,t(h.specularIntensityMap,m.specularIntensityMapTransform))}function y(m,h){h.matcap&&(m.matcap.value=h.matcap)}function _(m,h){let k=e.get(h).light;m.referencePosition.value.setFromMatrixPosition(k.matrixWorld),m.nearDistance.value=k.shadow.camera.near,m.farDistance.value=k.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function ix(i,e,t,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(k,z){let w=z.program;n.uniformBlockBinding(k,w)}function c(k,z){let w=s[k.id];w===void 0&&(y(k),w=d(k),s[k.id]=w,k.addEventListener("dispose",m));let H=z.program;n.updateUBOMapping(k,H);let L=e.render.frame;r[k.id]!==L&&(f(k),r[k.id]=L)}function d(k){let z=p();k.__bindingPointIndex=z;let w=i.createBuffer(),H=k.__size,L=k.usage;return i.bindBuffer(i.UNIFORM_BUFFER,w),i.bufferData(i.UNIFORM_BUFFER,H,L),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,z,w),w}function p(){for(let k=0;k<a;k++)if(o.indexOf(k)===-1)return o.push(k),k;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(k){let z=s[k.id],w=k.uniforms,H=k.__cache;i.bindBuffer(i.UNIFORM_BUFFER,z);for(let L=0,P=w.length;L<P;L++){let D=Array.isArray(w[L])?w[L]:[w[L]];for(let b=0,M=D.length;b<M;b++){let C=D[b];if(v(C,L,b,H)===!0){let O=C.__offset,N=Array.isArray(C.value)?C.value:[C.value],K=0;for(let ue=0;ue<N.length;ue++){let G=N[ue],$=_(G);typeof G=="number"||typeof G=="boolean"?(C.__data[0]=G,i.bufferSubData(i.UNIFORM_BUFFER,O+K,C.__data)):G.isMatrix3?(C.__data[0]=G.elements[0],C.__data[1]=G.elements[1],C.__data[2]=G.elements[2],C.__data[3]=0,C.__data[4]=G.elements[3],C.__data[5]=G.elements[4],C.__data[6]=G.elements[5],C.__data[7]=0,C.__data[8]=G.elements[6],C.__data[9]=G.elements[7],C.__data[10]=G.elements[8],C.__data[11]=0):(G.toArray(C.__data,K),K+=$.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,O,C.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function v(k,z,w,H){let L=k.value,P=z+"_"+w;if(H[P]===void 0)return typeof L=="number"||typeof L=="boolean"?H[P]=L:H[P]=L.clone(),!0;{let D=H[P];if(typeof L=="number"||typeof L=="boolean"){if(D!==L)return H[P]=L,!0}else if(D.equals(L)===!1)return D.copy(L),!0}return!1}function y(k){let z=k.uniforms,w=0,H=16;for(let P=0,D=z.length;P<D;P++){let b=Array.isArray(z[P])?z[P]:[z[P]];for(let M=0,C=b.length;M<C;M++){let O=b[M],N=Array.isArray(O.value)?O.value:[O.value];for(let K=0,ue=N.length;K<ue;K++){let G=N[K],$=_(G),B=w%H,Ue=B%$.boundary,re=B+Ue;w+=Ue,re!==0&&H-re<$.storage&&(w+=H-re),O.__data=new Float32Array($.storage/Float32Array.BYTES_PER_ELEMENT),O.__offset=w,w+=$.storage}}}let L=w%H;return L>0&&(w+=H-L),k.__size=w,k.__cache={},this}function _(k){let z={boundary:0,storage:0};return typeof k=="number"||typeof k=="boolean"?(z.boundary=4,z.storage=4):k.isVector2?(z.boundary=8,z.storage=8):k.isVector3||k.isColor?(z.boundary=16,z.storage=12):k.isVector4?(z.boundary=16,z.storage=16):k.isMatrix3?(z.boundary=48,z.storage=48):k.isMatrix4?(z.boundary=64,z.storage=64):k.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",k),z}function m(k){let z=k.target;z.removeEventListener("dispose",m);let w=o.indexOf(z.__bindingPointIndex);o.splice(w,1),i.deleteBuffer(s[z.id]),delete s[z.id],delete r[z.id]}function h(){for(let k in s)i.deleteBuffer(s[k]);o=[],s={},r={}}return{bind:l,update:c,dispose:h}}var no=class{constructor(e={}){let{canvas:t=om(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:p=!1,reverseDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let v;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");v=n.getContextAttributes().alpha}else v=o;let y=new Uint32Array(4),_=new Int32Array(4),m=null,h=null,k=[],z=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ln,this.toneMapping=qi,this.toneMappingExposure=1;let w=this,H=!1,L=0,P=0,D=null,b=-1,M=null,C=new Yt,O=new Yt,N=null,K=new Ct(0),ue=0,G=t.width,$=t.height,B=1,Ue=null,re=null,Ce=new Yt(0,0,G,$),Be=new Yt(0,0,G,$),nt=!1,pe=new Qa,Ae=!1,we=!1,De=new Xt,Ge=new Xt,Ke=new ve,Ve=new Yt,it={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},je=!1;function $e(){return D===null?B:1}let j=n;function _t(u,x){return t.getContext(u,x)}try{let u={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:p};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Pc}`),t.addEventListener("webglcontextlost",le,!1),t.addEventListener("webglcontextrestored",Me,!1),t.addEventListener("webglcontextcreationerror",he,!1),j===null){let x="webgl2";if(j=_t(x,u),j===null)throw _t(x)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(u){throw console.error("THREE.WebGLRenderer: "+u.message),u}let ie,be,ze,_e,me,A,g,I,te,ye,fe,W,R,Q,oe,X,ge,Se,de,Pe,We,Ne,ht,Y;function Fe(){ie=new x0(j),ie.init(),Ne=new Ky(j,ie),be=new p0(j,ie,e,Ne),ze=new Yy(j,ie),be.reverseDepthBuffer&&f&&ze.buffers.depth.setReversed(!0),_e=new b0(j),me=new Dy,A=new $y(j,ie,ze,me,be,Ne,_e),g=new m0(w),I=new y0(w),te=new zm(j),ht=new d0(j,te),ye=new _0(j,te,_e,ht),fe=new E0(j,ye,te,_e),de=new S0(j,be,A),X=new f0(me),W=new Ly(w,g,I,ie,be,ht,X),R=new nx(w,me),Q=new Ny,oe=new Gy(ie),Se=new u0(w,g,I,ze,fe,v,l),ge=new Xy(w,fe,be),Y=new ix(j,_e,be,ze),Pe=new h0(j,ie,_e),We=new M0(j,ie,_e),_e.programs=W.programs,w.capabilities=be,w.extensions=ie,w.properties=me,w.renderLists=Q,w.shadowMap=ge,w.state=ze,w.info=_e}Fe();let Z=new yc(w,j);this.xr=Z,this.getContext=function(){return j},this.getContextAttributes=function(){return j.getContextAttributes()},this.forceContextLoss=function(){let u=ie.get("WEBGL_lose_context");u&&u.loseContext()},this.forceContextRestore=function(){let u=ie.get("WEBGL_lose_context");u&&u.restoreContext()},this.getPixelRatio=function(){return B},this.setPixelRatio=function(u){u!==void 0&&(B=u,this.setSize(G,$,!1))},this.getSize=function(u){return u.set(G,$)},this.setSize=function(u,x,E=!0){if(Z.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}G=u,$=x,t.width=Math.floor(u*B),t.height=Math.floor(x*B),E===!0&&(t.style.width=u+"px",t.style.height=x+"px"),this.setViewport(0,0,u,x)},this.getDrawingBufferSize=function(u){return u.set(G*B,$*B).floor()},this.setDrawingBufferSize=function(u,x,E){G=u,$=x,B=E,t.width=Math.floor(u*E),t.height=Math.floor(x*E),this.setViewport(0,0,u,x)},this.getCurrentViewport=function(u){return u.copy(C)},this.getViewport=function(u){return u.copy(Ce)},this.setViewport=function(u,x,E,S){u.isVector4?Ce.set(u.x,u.y,u.z,u.w):Ce.set(u,x,E,S),ze.viewport(C.copy(Ce).multiplyScalar(B).round())},this.getScissor=function(u){return u.copy(Be)},this.setScissor=function(u,x,E,S){u.isVector4?Be.set(u.x,u.y,u.z,u.w):Be.set(u,x,E,S),ze.scissor(O.copy(Be).multiplyScalar(B).round())},this.getScissorTest=function(){return nt},this.setScissorTest=function(u){ze.setScissorTest(nt=u)},this.setOpaqueSort=function(u){Ue=u},this.setTransparentSort=function(u){re=u},this.getClearColor=function(u){return u.copy(Se.getClearColor())},this.setClearColor=function(){Se.setClearColor.apply(Se,arguments)},this.getClearAlpha=function(){return Se.getClearAlpha()},this.setClearAlpha=function(){Se.setClearAlpha.apply(Se,arguments)},this.clear=function(u=!0,x=!0,E=!0){let S=0;if(u){let T=!1;if(D!==null){let U=D.texture.format;T=U===Vc||U===Bc||U===Oc}if(T){let U=D.texture.type,ae=U===Wn||U===_s||U===Wr||U===hr||U===Uc||U===Nc,ee=Se.getClearColor(),ce=Se.getClearAlpha(),Oe=ee.r,qe=ee.g,He=ee.b;ae?(y[0]=Oe,y[1]=qe,y[2]=He,y[3]=ce,j.clearBufferuiv(j.COLOR,0,y)):(_[0]=Oe,_[1]=qe,_[2]=He,_[3]=ce,j.clearBufferiv(j.COLOR,0,_))}else S|=j.COLOR_BUFFER_BIT}x&&(S|=j.DEPTH_BUFFER_BIT),E&&(S|=j.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),j.clear(S)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",le,!1),t.removeEventListener("webglcontextrestored",Me,!1),t.removeEventListener("webglcontextcreationerror",he,!1),Q.dispose(),oe.dispose(),me.dispose(),g.dispose(),I.dispose(),fe.dispose(),ht.dispose(),Y.dispose(),W.dispose(),Z.dispose(),Z.removeEventListener("sessionstart",ut),Z.removeEventListener("sessionend",mt),tt.stop()};function le(u){u.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),H=!0}function Me(){console.log("THREE.WebGLRenderer: Context Restored."),H=!1;let u=_e.autoReset,x=ge.enabled,E=ge.autoUpdate,S=ge.needsUpdate,T=ge.type;Fe(),_e.autoReset=u,ge.enabled=x,ge.autoUpdate=E,ge.needsUpdate=S,ge.type=T}function he(u){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",u.statusMessage)}function Xe(u){let x=u.target;x.removeEventListener("dispose",Xe),st(x)}function st(u){J(u),me.remove(u)}function J(u){let x=me.get(u).programs;x!==void 0&&(x.forEach(function(E){W.releaseProgram(E)}),u.isShaderMaterial&&W.releaseShaderCache(u))}this.renderBufferDirect=function(u,x,E,S,T,U){x===null&&(x=it);let ae=T.isMesh&&T.matrixWorld.determinant()<0,ee=Pn(u,x,E,S,T);ze.setMaterial(S,ae);let ce=E.index,Oe=1;if(S.wireframe===!0){if(ce=ye.getWireframeAttribute(E),ce===void 0)return;Oe=2}let qe=E.drawRange,He=E.attributes.position,rt=qe.start*Oe,gt=(qe.start+qe.count)*Oe;U!==null&&(rt=Math.max(rt,U.start*Oe),gt=Math.min(gt,(U.start+U.count)*Oe)),ce!==null?(rt=Math.max(rt,0),gt=Math.min(gt,ce.count)):He!=null&&(rt=Math.max(rt,0),gt=Math.min(gt,He.count));let ct=gt-rt;if(ct<0||ct===1/0)return;ht.setup(T,S,ee,E,ce);let V,ne=Pe;if(ce!==null&&(V=te.get(ce),ne=We,ne.setIndex(V)),T.isMesh)S.wireframe===!0?(ze.setLineWidth(S.wireframeLinewidth*$e()),ne.setMode(j.LINES)):ne.setMode(j.TRIANGLES);else if(T.isLine){let se=S.linewidth;se===void 0&&(se=1),ze.setLineWidth(se*$e()),T.isLineSegments?ne.setMode(j.LINES):T.isLineLoop?ne.setMode(j.LINE_LOOP):ne.setMode(j.LINE_STRIP)}else T.isPoints?ne.setMode(j.POINTS):T.isSprite&&ne.setMode(j.TRIANGLES);if(T.isBatchedMesh)if(T._multiDrawInstances!==null)ne.renderMultiDrawInstances(T._multiDrawStarts,T._multiDrawCounts,T._multiDrawCount,T._multiDrawInstances);else if(ie.get("WEBGL_multi_draw"))ne.renderMultiDraw(T._multiDrawStarts,T._multiDrawCounts,T._multiDrawCount);else{let se=T._multiDrawStarts,ke=T._multiDrawCounts,Ie=T._multiDrawCount,lt=ce?te.get(ce).bytesPerElement:1,at=me.get(S).currentProgram.getUniforms();for(let pt=0;pt<Ie;pt++)at.setValue(j,"_gl_DrawID",pt),ne.render(se[pt]/lt,ke[pt])}else if(T.isInstancedMesh)ne.renderInstances(rt,ct,T.count);else if(E.isInstancedBufferGeometry){let se=E._maxInstanceCount!==void 0?E._maxInstanceCount:1/0,ke=Math.min(E.instanceCount,se);ne.renderInstances(rt,ct,ke)}else ne.render(rt,ct)};function Ee(u,x,E){u.transparent===!0&&u.side===Pi&&u.forceSinglePass===!1?(u.side=Un,u.needsUpdate=!0,ot(u,x,E),u.side=$i,u.needsUpdate=!0,ot(u,x,E),u.side=Pi):ot(u,x,E)}this.compile=function(u,x,E=null){E===null&&(E=u),h=oe.get(E),h.init(x),z.push(h),E.traverseVisible(function(T){T.isLight&&T.layers.test(x.layers)&&(h.pushLight(T),T.castShadow&&h.pushShadow(T))}),u!==E&&u.traverseVisible(function(T){T.isLight&&T.layers.test(x.layers)&&(h.pushLight(T),T.castShadow&&h.pushShadow(T))}),h.setupLights();let S=new Set;return u.traverse(function(T){if(!(T.isMesh||T.isPoints||T.isLine||T.isSprite))return;let U=T.material;if(U)if(Array.isArray(U))for(let ae=0;ae<U.length;ae++){let ee=U[ae];Ee(ee,E,T),S.add(ee)}else Ee(U,E,T),S.add(U)}),z.pop(),h=null,S},this.compileAsync=function(u,x,E=null){let S=this.compile(u,x,E);return new Promise(T=>{function U(){if(S.forEach(function(ae){me.get(ae).currentProgram.isReady()&&S.delete(ae)}),S.size===0){T(u);return}setTimeout(U,10)}ie.get("KHR_parallel_shader_compile")!==null?U():setTimeout(U,10)})};let xe=null;function Re(u){xe&&xe(u)}function ut(){tt.stop()}function mt(){tt.start()}let tt=new ch;tt.setAnimationLoop(Re),typeof self<"u"&&tt.setContext(self),this.setAnimationLoop=function(u){xe=u,Z.setAnimationLoop(u),u===null?tt.stop():tt.start()},Z.addEventListener("sessionstart",ut),Z.addEventListener("sessionend",mt),this.render=function(u,x){if(x!==void 0&&x.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(H===!0)return;if(u.matrixWorldAutoUpdate===!0&&u.updateMatrixWorld(),x.parent===null&&x.matrixWorldAutoUpdate===!0&&x.updateMatrixWorld(),Z.enabled===!0&&Z.isPresenting===!0&&(Z.cameraAutoUpdate===!0&&Z.updateCamera(x),x=Z.getCamera()),u.isScene===!0&&u.onBeforeRender(w,u,x,D),h=oe.get(u,z.length),h.init(x),z.push(h),Ge.multiplyMatrices(x.projectionMatrix,x.matrixWorldInverse),pe.setFromProjectionMatrix(Ge),we=this.localClippingEnabled,Ae=X.init(this.clippingPlanes,we),m=Q.get(u,k.length),m.init(),k.push(m),Z.enabled===!0&&Z.isPresenting===!0){let U=w.xr.getDepthSensingMesh();U!==null&&Lt(U,x,-1/0,w.sortObjects)}Lt(u,x,0,w.sortObjects),m.finish(),w.sortObjects===!0&&m.sort(Ue,re),je=Z.enabled===!1||Z.isPresenting===!1||Z.hasDepthSensing()===!1,je&&Se.addToRenderList(m,u),this.info.render.frame++,Ae===!0&&X.beginShadows();let E=h.state.shadowsArray;ge.render(E,u,x),Ae===!0&&X.endShadows(),this.info.autoReset===!0&&this.info.reset();let S=m.opaque,T=m.transmissive;if(h.setupLights(),x.isArrayCamera){let U=x.cameras;if(T.length>0)for(let ae=0,ee=U.length;ae<ee;ae++){let ce=U[ae];yt(S,T,u,ce)}je&&Se.render(u);for(let ae=0,ee=U.length;ae<ee;ae++){let ce=U[ae];Kt(m,u,ce,ce.viewport)}}else T.length>0&&yt(S,T,u,x),je&&Se.render(u),Kt(m,u,x);D!==null&&(A.updateMultisampleRenderTarget(D),A.updateRenderTargetMipmap(D)),u.isScene===!0&&u.onAfterRender(w,u,x),ht.resetDefaultState(),b=-1,M=null,z.pop(),z.length>0?(h=z[z.length-1],Ae===!0&&X.setGlobalState(w.clippingPlanes,h.state.camera)):h=null,k.pop(),k.length>0?m=k[k.length-1]:m=null};function Lt(u,x,E,S){if(u.visible===!1)return;if(u.layers.test(x.layers)){if(u.isGroup)E=u.renderOrder;else if(u.isLOD)u.autoUpdate===!0&&u.update(x);else if(u.isLight)h.pushLight(u),u.castShadow&&h.pushShadow(u);else if(u.isSprite){if(!u.frustumCulled||pe.intersectsSprite(u)){S&&Ve.setFromMatrixPosition(u.matrixWorld).applyMatrix4(Ge);let ae=fe.update(u),ee=u.material;ee.visible&&m.push(u,ae,ee,E,Ve.z,null)}}else if((u.isMesh||u.isLine||u.isPoints)&&(!u.frustumCulled||pe.intersectsObject(u))){let ae=fe.update(u),ee=u.material;if(S&&(u.boundingSphere!==void 0?(u.boundingSphere===null&&u.computeBoundingSphere(),Ve.copy(u.boundingSphere.center)):(ae.boundingSphere===null&&ae.computeBoundingSphere(),Ve.copy(ae.boundingSphere.center)),Ve.applyMatrix4(u.matrixWorld).applyMatrix4(Ge)),Array.isArray(ee)){let ce=ae.groups;for(let Oe=0,qe=ce.length;Oe<qe;Oe++){let He=ce[Oe],rt=ee[He.materialIndex];rt&&rt.visible&&m.push(u,ae,rt,E,Ve.z,He)}}else ee.visible&&m.push(u,ae,ee,E,Ve.z,null)}}let U=u.children;for(let ae=0,ee=U.length;ae<ee;ae++)Lt(U[ae],x,E,S)}function Kt(u,x,E,S){let T=u.opaque,U=u.transmissive,ae=u.transparent;h.setupLightsView(E),Ae===!0&&X.setGlobalState(w.clippingPlanes,E),S&&ze.viewport(C.copy(S)),T.length>0&&Ft(T,x,E),U.length>0&&Ft(U,x,E),ae.length>0&&Ft(ae,x,E),ze.buffers.depth.setTest(!0),ze.buffers.depth.setMask(!0),ze.buffers.color.setMask(!0),ze.setPolygonOffset(!1)}function yt(u,x,E,S){if((E.isScene===!0?E.overrideMaterial:null)!==null)return;h.state.transmissionRenderTarget[S.id]===void 0&&(h.state.transmissionRenderTarget[S.id]=new kn(1,1,{generateMipmaps:!0,type:ie.has("EXT_color_buffer_half_float")||ie.has("EXT_color_buffer_float")?ws:Wn,minFilter:xs,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:It.workingColorSpace}));let U=h.state.transmissionRenderTarget[S.id],ae=S.viewport||C;U.setSize(ae.z,ae.w);let ee=w.getRenderTarget();w.setRenderTarget(U),w.getClearColor(K),ue=w.getClearAlpha(),ue<1&&w.setClearColor(16777215,.5),w.clear(),je&&Se.render(E);let ce=w.toneMapping;w.toneMapping=qi;let Oe=S.viewport;if(S.viewport!==void 0&&(S.viewport=void 0),h.setupLightsView(S),Ae===!0&&X.setGlobalState(w.clippingPlanes,S),Ft(u,E,S),A.updateMultisampleRenderTarget(U),A.updateRenderTargetMipmap(U),ie.has("WEBGL_multisampled_render_to_texture")===!1){let qe=!1;for(let He=0,rt=x.length;He<rt;He++){let gt=x[He],ct=gt.object,V=gt.geometry,ne=gt.material,se=gt.group;if(ne.side===Pi&&ct.layers.test(S.layers)){let ke=ne.side;ne.side=Un,ne.needsUpdate=!0,en(ct,E,S,V,ne,se),ne.side=ke,ne.needsUpdate=!0,qe=!0}}qe===!0&&(A.updateMultisampleRenderTarget(U),A.updateRenderTargetMipmap(U))}w.setRenderTarget(ee),w.setClearColor(K,ue),Oe!==void 0&&(S.viewport=Oe),w.toneMapping=ce}function Ft(u,x,E){let S=x.isScene===!0?x.overrideMaterial:null;for(let T=0,U=u.length;T<U;T++){let ae=u[T],ee=ae.object,ce=ae.geometry,Oe=S===null?ae.material:S,qe=ae.group;ee.layers.test(E.layers)&&en(ee,x,E,ce,Oe,qe)}}function en(u,x,E,S,T,U){u.onBeforeRender(w,x,E,S,T,U),u.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,u.matrixWorld),u.normalMatrix.getNormalMatrix(u.modelViewMatrix),T.onBeforeRender(w,x,E,S,u,U),T.transparent===!0&&T.side===Pi&&T.forceSinglePass===!1?(T.side=Un,T.needsUpdate=!0,w.renderBufferDirect(E,x,S,T,u,U),T.side=$i,T.needsUpdate=!0,w.renderBufferDirect(E,x,S,T,u,U),T.side=Pi):w.renderBufferDirect(E,x,S,T,u,U),u.onAfterRender(w,x,E,S,T,U)}function ot(u,x,E){x.isScene!==!0&&(x=it);let S=me.get(u),T=h.state.lights,U=h.state.shadowsArray,ae=T.state.version,ee=W.getParameters(u,T.state,U,x,E),ce=W.getProgramCacheKey(ee),Oe=S.programs;S.environment=u.isMeshStandardMaterial?x.environment:null,S.fog=x.fog,S.envMap=(u.isMeshStandardMaterial?I:g).get(u.envMap||S.environment),S.envMapRotation=S.environment!==null&&u.envMap===null?x.environmentRotation:u.envMapRotation,Oe===void 0&&(u.addEventListener("dispose",Xe),Oe=new Map,S.programs=Oe);let qe=Oe.get(ce);if(qe!==void 0){if(S.currentProgram===qe&&S.lightsStateVersion===ae)return Ht(u,ee),qe}else ee.uniforms=W.getUniforms(u),u.onBeforeCompile(ee,w),qe=W.acquireProgram(ee,ce),Oe.set(ce,qe),S.uniforms=ee.uniforms;let He=S.uniforms;return(!u.isShaderMaterial&&!u.isRawShaderMaterial||u.clipping===!0)&&(He.clippingPlanes=X.uniform),Ht(u,ee),S.needsLights=Dt(u),S.lightsStateVersion=ae,S.needsLights&&(He.ambientLightColor.value=T.state.ambient,He.lightProbe.value=T.state.probe,He.directionalLights.value=T.state.directional,He.directionalLightShadows.value=T.state.directionalShadow,He.spotLights.value=T.state.spot,He.spotLightShadows.value=T.state.spotShadow,He.rectAreaLights.value=T.state.rectArea,He.ltc_1.value=T.state.rectAreaLTC1,He.ltc_2.value=T.state.rectAreaLTC2,He.pointLights.value=T.state.point,He.pointLightShadows.value=T.state.pointShadow,He.hemisphereLights.value=T.state.hemi,He.directionalShadowMap.value=T.state.directionalShadowMap,He.directionalShadowMatrix.value=T.state.directionalShadowMatrix,He.spotShadowMap.value=T.state.spotShadowMap,He.spotLightMatrix.value=T.state.spotLightMatrix,He.spotLightMap.value=T.state.spotLightMap,He.pointShadowMap.value=T.state.pointShadowMap,He.pointShadowMatrix.value=T.state.pointShadowMatrix),S.currentProgram=qe,S.uniformsList=null,qe}function Pt(u){if(u.uniformsList===null){let x=u.currentProgram.getUniforms();u.uniformsList=lr.seqWithValue(x.seq,u.uniforms)}return u.uniformsList}function Ht(u,x){let E=me.get(u);E.outputColorSpace=x.outputColorSpace,E.batching=x.batching,E.batchingColor=x.batchingColor,E.instancing=x.instancing,E.instancingColor=x.instancingColor,E.instancingMorph=x.instancingMorph,E.skinning=x.skinning,E.morphTargets=x.morphTargets,E.morphNormals=x.morphNormals,E.morphColors=x.morphColors,E.morphTargetsCount=x.morphTargetsCount,E.numClippingPlanes=x.numClippingPlanes,E.numIntersection=x.numClipIntersection,E.vertexAlphas=x.vertexAlphas,E.vertexTangents=x.vertexTangents,E.toneMapping=x.toneMapping}function Pn(u,x,E,S,T){x.isScene!==!0&&(x=it),A.resetTextureUnits();let U=x.fog,ae=S.isMeshStandardMaterial?x.environment:null,ee=D===null?w.outputColorSpace:D.isXRRenderTarget===!0?D.texture.colorSpace:_r,ce=(S.isMeshStandardMaterial?I:g).get(S.envMap||ae),Oe=S.vertexColors===!0&&!!E.attributes.color&&E.attributes.color.itemSize===4,qe=!!E.attributes.tangent&&(!!S.normalMap||S.anisotropy>0),He=!!E.morphAttributes.position,rt=!!E.morphAttributes.normal,gt=!!E.morphAttributes.color,ct=qi;S.toneMapped&&(D===null||D.isXRRenderTarget===!0)&&(ct=w.toneMapping);let V=E.morphAttributes.position||E.morphAttributes.normal||E.morphAttributes.color,ne=V!==void 0?V.length:0,se=me.get(S),ke=h.state.lights;if(Ae===!0&&(we===!0||u!==M)){let vt=u===M&&S.id===b;X.setState(S,u,vt)}let Ie=!1;S.version===se.__version?(se.needsLights&&se.lightsStateVersion!==ke.state.version||se.outputColorSpace!==ee||T.isBatchedMesh&&se.batching===!1||!T.isBatchedMesh&&se.batching===!0||T.isBatchedMesh&&se.batchingColor===!0&&T.colorTexture===null||T.isBatchedMesh&&se.batchingColor===!1&&T.colorTexture!==null||T.isInstancedMesh&&se.instancing===!1||!T.isInstancedMesh&&se.instancing===!0||T.isSkinnedMesh&&se.skinning===!1||!T.isSkinnedMesh&&se.skinning===!0||T.isInstancedMesh&&se.instancingColor===!0&&T.instanceColor===null||T.isInstancedMesh&&se.instancingColor===!1&&T.instanceColor!==null||T.isInstancedMesh&&se.instancingMorph===!0&&T.morphTexture===null||T.isInstancedMesh&&se.instancingMorph===!1&&T.morphTexture!==null||se.envMap!==ce||S.fog===!0&&se.fog!==U||se.numClippingPlanes!==void 0&&(se.numClippingPlanes!==X.numPlanes||se.numIntersection!==X.numIntersection)||se.vertexAlphas!==Oe||se.vertexTangents!==qe||se.morphTargets!==He||se.morphNormals!==rt||se.morphColors!==gt||se.toneMapping!==ct||se.morphTargetsCount!==ne)&&(Ie=!0):(Ie=!0,se.__version=S.version);let lt=se.currentProgram;Ie===!0&&(lt=ot(S,x,T));let at=!1,pt=!1,St=!1,q=lt.getUniforms(),Te=se.uniforms;if(ze.useProgram(lt.program)&&(at=!0,pt=!0,St=!0),S.id!==b&&(b=S.id,pt=!0),at||M!==u){ze.buffers.depth.getReversed()?(De.copy(u.projectionMatrix),cm(De),um(De),q.setValue(j,"projectionMatrix",De)):q.setValue(j,"projectionMatrix",u.projectionMatrix),q.setValue(j,"viewMatrix",u.matrixWorldInverse);let xt=q.map.cameraPosition;xt!==void 0&&xt.setValue(j,Ke.setFromMatrixPosition(u.matrixWorld)),be.logarithmicDepthBuffer&&q.setValue(j,"logDepthBufFC",2/(Math.log(u.far+1)/Math.LN2)),(S.isMeshPhongMaterial||S.isMeshToonMaterial||S.isMeshLambertMaterial||S.isMeshBasicMaterial||S.isMeshStandardMaterial||S.isShaderMaterial)&&q.setValue(j,"isOrthographic",u.isOrthographicCamera===!0),M!==u&&(M=u,pt=!0,St=!0)}if(T.isSkinnedMesh){q.setOptional(j,T,"bindMatrix"),q.setOptional(j,T,"bindMatrixInverse");let vt=T.skeleton;vt&&(vt.boneTexture===null&&vt.computeBoneTexture(),q.setValue(j,"boneTexture",vt.boneTexture,A))}T.isBatchedMesh&&(q.setOptional(j,T,"batchingTexture"),q.setValue(j,"batchingTexture",T._matricesTexture,A),q.setOptional(j,T,"batchingIdTexture"),q.setValue(j,"batchingIdTexture",T._indirectTexture,A),q.setOptional(j,T,"batchingColorTexture"),T._colorsTexture!==null&&q.setValue(j,"batchingColorTexture",T._colorsTexture,A));let Ye=E.morphAttributes;if((Ye.position!==void 0||Ye.normal!==void 0||Ye.color!==void 0)&&de.update(T,E,lt),(pt||se.receiveShadow!==T.receiveShadow)&&(se.receiveShadow=T.receiveShadow,q.setValue(j,"receiveShadow",T.receiveShadow)),S.isMeshGouraudMaterial&&S.envMap!==null&&(Te.envMap.value=ce,Te.flipEnvMap.value=ce.isCubeTexture&&ce.isRenderTargetTexture===!1?-1:1),S.isMeshStandardMaterial&&S.envMap===null&&x.environment!==null&&(Te.envMapIntensity.value=x.environmentIntensity),pt&&(q.setValue(j,"toneMappingExposure",w.toneMappingExposure),se.needsLights&&Vn(Te,St),U&&S.fog===!0&&R.refreshFogUniforms(Te,U),R.refreshMaterialUniforms(Te,S,B,$,h.state.transmissionRenderTarget[u.id]),lr.upload(j,Pt(se),Te,A)),S.isShaderMaterial&&S.uniformsNeedUpdate===!0&&(lr.upload(j,Pt(se),Te,A),S.uniformsNeedUpdate=!1),S.isSpriteMaterial&&q.setValue(j,"center",T.center),q.setValue(j,"modelViewMatrix",T.modelViewMatrix),q.setValue(j,"normalMatrix",T.normalMatrix),q.setValue(j,"modelMatrix",T.matrixWorld),S.isShaderMaterial||S.isRawShaderMaterial){let vt=S.uniformsGroups;for(let xt=0,kt=vt.length;xt<kt;xt++){let mn=vt[xt];Y.update(mn,lt),Y.bind(mn,lt)}}return lt}function Vn(u,x){u.ambientLightColor.needsUpdate=x,u.lightProbe.needsUpdate=x,u.directionalLights.needsUpdate=x,u.directionalLightShadows.needsUpdate=x,u.pointLights.needsUpdate=x,u.pointLightShadows.needsUpdate=x,u.spotLights.needsUpdate=x,u.spotLightShadows.needsUpdate=x,u.rectAreaLights.needsUpdate=x,u.hemisphereLights.needsUpdate=x}function Dt(u){return u.isMeshLambertMaterial||u.isMeshToonMaterial||u.isMeshPhongMaterial||u.isMeshStandardMaterial||u.isShadowMaterial||u.isShaderMaterial&&u.lights===!0}this.getActiveCubeFace=function(){return L},this.getActiveMipmapLevel=function(){return P},this.getRenderTarget=function(){return D},this.setRenderTargetTextures=function(u,x,E){me.get(u.texture).__webglTexture=x,me.get(u.depthTexture).__webglTexture=E;let S=me.get(u);S.__hasExternalTextures=!0,S.__autoAllocateDepthBuffer=E===void 0,S.__autoAllocateDepthBuffer||ie.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),S.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(u,x){let E=me.get(u);E.__webglFramebuffer=x,E.__useDefaultFramebuffer=x===void 0},this.setRenderTarget=function(u,x=0,E=0){D=u,L=x,P=E;let S=!0,T=null,U=!1,ae=!1;if(u){let ce=me.get(u);if(ce.__useDefaultFramebuffer!==void 0)ze.bindFramebuffer(j.FRAMEBUFFER,null),S=!1;else if(ce.__webglFramebuffer===void 0)A.setupRenderTarget(u);else if(ce.__hasExternalTextures)A.rebindTextures(u,me.get(u.texture).__webglTexture,me.get(u.depthTexture).__webglTexture);else if(u.depthBuffer){let He=u.depthTexture;if(ce.__boundDepthTexture!==He){if(He!==null&&me.has(He)&&(u.width!==He.image.width||u.height!==He.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");A.setupDepthRenderbuffer(u)}}let Oe=u.texture;(Oe.isData3DTexture||Oe.isDataArrayTexture||Oe.isCompressedArrayTexture)&&(ae=!0);let qe=me.get(u).__webglFramebuffer;u.isWebGLCubeRenderTarget?(Array.isArray(qe[x])?T=qe[x][E]:T=qe[x],U=!0):u.samples>0&&A.useMultisampledRTT(u)===!1?T=me.get(u).__webglMultisampledFramebuffer:Array.isArray(qe)?T=qe[E]:T=qe,C.copy(u.viewport),O.copy(u.scissor),N=u.scissorTest}else C.copy(Ce).multiplyScalar(B).floor(),O.copy(Be).multiplyScalar(B).floor(),N=nt;if(ze.bindFramebuffer(j.FRAMEBUFFER,T)&&S&&ze.drawBuffers(u,T),ze.viewport(C),ze.scissor(O),ze.setScissorTest(N),U){let ce=me.get(u.texture);j.framebufferTexture2D(j.FRAMEBUFFER,j.COLOR_ATTACHMENT0,j.TEXTURE_CUBE_MAP_POSITIVE_X+x,ce.__webglTexture,E)}else if(ae){let ce=me.get(u.texture),Oe=x||0;j.framebufferTextureLayer(j.FRAMEBUFFER,j.COLOR_ATTACHMENT0,ce.__webglTexture,E||0,Oe)}b=-1},this.readRenderTargetPixels=function(u,x,E,S,T,U,ae){if(!(u&&u.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ee=me.get(u).__webglFramebuffer;if(u.isWebGLCubeRenderTarget&&ae!==void 0&&(ee=ee[ae]),ee){ze.bindFramebuffer(j.FRAMEBUFFER,ee);try{let ce=u.texture,Oe=ce.format,qe=ce.type;if(!be.textureFormatReadable(Oe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!be.textureTypeReadable(qe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}x>=0&&x<=u.width-S&&E>=0&&E<=u.height-T&&j.readPixels(x,E,S,T,Ne.convert(Oe),Ne.convert(qe),U)}finally{let ce=D!==null?me.get(D).__webglFramebuffer:null;ze.bindFramebuffer(j.FRAMEBUFFER,ce)}}},this.readRenderTargetPixelsAsync=async function(u,x,E,S,T,U,ae){if(!(u&&u.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ee=me.get(u).__webglFramebuffer;if(u.isWebGLCubeRenderTarget&&ae!==void 0&&(ee=ee[ae]),ee){let ce=u.texture,Oe=ce.format,qe=ce.type;if(!be.textureFormatReadable(Oe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!be.textureTypeReadable(qe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(x>=0&&x<=u.width-S&&E>=0&&E<=u.height-T){ze.bindFramebuffer(j.FRAMEBUFFER,ee);let He=j.createBuffer();j.bindBuffer(j.PIXEL_PACK_BUFFER,He),j.bufferData(j.PIXEL_PACK_BUFFER,U.byteLength,j.STREAM_READ),j.readPixels(x,E,S,T,Ne.convert(Oe),Ne.convert(qe),0);let rt=D!==null?me.get(D).__webglFramebuffer:null;ze.bindFramebuffer(j.FRAMEBUFFER,rt);let gt=j.fenceSync(j.SYNC_GPU_COMMANDS_COMPLETE,0);return j.flush(),await lm(j,gt,4),j.bindBuffer(j.PIXEL_PACK_BUFFER,He),j.getBufferSubData(j.PIXEL_PACK_BUFFER,0,U),j.deleteBuffer(He),j.deleteSync(gt),U}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(u,x=null,E=0){u.isTexture!==!0&&(Br("WebGLRenderer: copyFramebufferToTexture function signature has changed."),x=arguments[0]||null,u=arguments[1]);let S=Math.pow(2,-E),T=Math.floor(u.image.width*S),U=Math.floor(u.image.height*S),ae=x!==null?x.x:0,ee=x!==null?x.y:0;A.setTexture2D(u,0),j.copyTexSubImage2D(j.TEXTURE_2D,E,0,0,ae,ee,T,U),ze.unbindTexture()},this.copyTextureToTexture=function(u,x,E=null,S=null,T=0){u.isTexture!==!0&&(Br("WebGLRenderer: copyTextureToTexture function signature has changed."),S=arguments[0]||null,u=arguments[1],x=arguments[2],T=arguments[3]||0,E=null);let U,ae,ee,ce,Oe,qe,He,rt,gt,ct=u.isCompressedTexture?u.mipmaps[T]:u.image;E!==null?(U=E.max.x-E.min.x,ae=E.max.y-E.min.y,ee=E.isBox3?E.max.z-E.min.z:1,ce=E.min.x,Oe=E.min.y,qe=E.isBox3?E.min.z:0):(U=ct.width,ae=ct.height,ee=ct.depth||1,ce=0,Oe=0,qe=0),S!==null?(He=S.x,rt=S.y,gt=S.z):(He=0,rt=0,gt=0);let V=Ne.convert(x.format),ne=Ne.convert(x.type),se;x.isData3DTexture?(A.setTexture3D(x,0),se=j.TEXTURE_3D):x.isDataArrayTexture||x.isCompressedArrayTexture?(A.setTexture2DArray(x,0),se=j.TEXTURE_2D_ARRAY):(A.setTexture2D(x,0),se=j.TEXTURE_2D),j.pixelStorei(j.UNPACK_FLIP_Y_WEBGL,x.flipY),j.pixelStorei(j.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),j.pixelStorei(j.UNPACK_ALIGNMENT,x.unpackAlignment);let ke=j.getParameter(j.UNPACK_ROW_LENGTH),Ie=j.getParameter(j.UNPACK_IMAGE_HEIGHT),lt=j.getParameter(j.UNPACK_SKIP_PIXELS),at=j.getParameter(j.UNPACK_SKIP_ROWS),pt=j.getParameter(j.UNPACK_SKIP_IMAGES);j.pixelStorei(j.UNPACK_ROW_LENGTH,ct.width),j.pixelStorei(j.UNPACK_IMAGE_HEIGHT,ct.height),j.pixelStorei(j.UNPACK_SKIP_PIXELS,ce),j.pixelStorei(j.UNPACK_SKIP_ROWS,Oe),j.pixelStorei(j.UNPACK_SKIP_IMAGES,qe);let St=u.isDataArrayTexture||u.isData3DTexture,q=x.isDataArrayTexture||x.isData3DTexture;if(u.isRenderTargetTexture||u.isDepthTexture){let Te=me.get(u),Ye=me.get(x),vt=me.get(Te.__renderTarget),xt=me.get(Ye.__renderTarget);ze.bindFramebuffer(j.READ_FRAMEBUFFER,vt.__webglFramebuffer),ze.bindFramebuffer(j.DRAW_FRAMEBUFFER,xt.__webglFramebuffer);for(let kt=0;kt<ee;kt++)St&&j.framebufferTextureLayer(j.READ_FRAMEBUFFER,j.COLOR_ATTACHMENT0,me.get(u).__webglTexture,T,qe+kt),u.isDepthTexture?(q&&j.framebufferTextureLayer(j.DRAW_FRAMEBUFFER,j.COLOR_ATTACHMENT0,me.get(x).__webglTexture,T,gt+kt),j.blitFramebuffer(ce,Oe,U,ae,He,rt,U,ae,j.DEPTH_BUFFER_BIT,j.NEAREST)):q?j.copyTexSubImage3D(se,T,He,rt,gt+kt,ce,Oe,U,ae):j.copyTexSubImage2D(se,T,He,rt,gt+kt,ce,Oe,U,ae);ze.bindFramebuffer(j.READ_FRAMEBUFFER,null),ze.bindFramebuffer(j.DRAW_FRAMEBUFFER,null)}else q?u.isDataTexture||u.isData3DTexture?j.texSubImage3D(se,T,He,rt,gt,U,ae,ee,V,ne,ct.data):x.isCompressedArrayTexture?j.compressedTexSubImage3D(se,T,He,rt,gt,U,ae,ee,V,ct.data):j.texSubImage3D(se,T,He,rt,gt,U,ae,ee,V,ne,ct):u.isDataTexture?j.texSubImage2D(j.TEXTURE_2D,T,He,rt,U,ae,V,ne,ct.data):u.isCompressedTexture?j.compressedTexSubImage2D(j.TEXTURE_2D,T,He,rt,ct.width,ct.height,V,ct.data):j.texSubImage2D(j.TEXTURE_2D,T,He,rt,U,ae,V,ne,ct);j.pixelStorei(j.UNPACK_ROW_LENGTH,ke),j.pixelStorei(j.UNPACK_IMAGE_HEIGHT,Ie),j.pixelStorei(j.UNPACK_SKIP_PIXELS,lt),j.pixelStorei(j.UNPACK_SKIP_ROWS,at),j.pixelStorei(j.UNPACK_SKIP_IMAGES,pt),T===0&&x.generateMipmaps&&j.generateMipmap(se),ze.unbindTexture()},this.copyTextureToTexture3D=function(u,x,E=null,S=null,T=0){return u.isTexture!==!0&&(Br("WebGLRenderer: copyTextureToTexture3D function signature has changed."),E=arguments[0]||null,S=arguments[1]||null,u=arguments[2],x=arguments[3],T=arguments[4]||0),Br('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(u,x,E,S,T)},this.initRenderTarget=function(u){me.get(u).__webglFramebuffer===void 0&&A.setupRenderTarget(u)},this.initTexture=function(u){u.isCubeTexture?A.setTextureCube(u,0):u.isData3DTexture?A.setTexture3D(u,0):u.isDataArrayTexture||u.isCompressedArrayTexture?A.setTexture2DArray(u,0):A.setTexture2D(u,0),ze.unbindTexture()},this.resetState=function(){L=0,P=0,D=null,ze.reset(),ht.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ii}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorspace=It._getDrawingBufferColorSpace(e),t.unpackColorSpace=It._getUnpackColorSpace()}};var gr=class extends Qn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ni,this.environmentIntensity=1,this.environmentRotation=new Ni,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var yr=class extends Xn{constructor(e=null,t=1,n=1,s,r,o,a,l,c=bn,d=bn,p,f){super(null,o,a,l,c,d,s,r,p,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var io=class extends $t{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},tr=new Xt,Bd=new Xt,Ia=[],Vd=new Ui,sx=new Xt,Fr=new pn,Or=new Ji,so=class extends pn{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new io(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,sx)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Ui),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,tr),Vd.copy(e.boundingBox).applyMatrix4(tr),this.boundingBox.union(Vd)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ji),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,tr),Or.copy(e.boundingSphere).applyMatrix4(tr),this.boundingSphere.union(Or)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Fr.geometry=this.geometry,Fr.material=this.material,Fr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Or.copy(this.boundingSphere),Or.applyMatrix4(n),e.ray.intersectsSphere(Or)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,tr),Bd.multiplyMatrices(n,tr),Fr.matrixWorld=Bd,Fr.raycast(e,Ia);for(let o=0,a=Ia.length;o<a;o++){let l=Ia[o];l.instanceId=r,l.object=this,t.push(l)}Ia.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new io(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new yr(new Float32Array(s*this.count),s,this.count,Fc,gi));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*e;r[l]=a,r.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var xc=class extends Ms{static get type(){return"PointsMaterial"}constructor(e){super(),this.isPointsMaterial=!0,this.color=new Ct(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Hd=new Xt,_c=new Zr,La=new Ji,Da=new ve,ro=class extends Qn{constructor(e=new ei,t=new xc){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),La.copy(n.boundingSphere),La.applyMatrix4(s),La.radius+=r,e.ray.intersectsSphere(La)===!1)return;Hd.copy(s).invert(),_c.copy(e.ray).applyMatrix4(Hd);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,p=n.attributes.position;if(c!==null){let f=Math.max(0,o.start),v=Math.min(c.count,o.start+o.count);for(let y=f,_=v;y<_;y++){let m=c.getX(y);Da.fromBufferAttribute(p,m),Gd(Da,m,l,s,e,t,this)}}else{let f=Math.max(0,o.start),v=Math.min(p.count,o.start+o.count);for(let y=f,_=v;y<_;y++)Da.fromBufferAttribute(p,y),Gd(Da,y,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Gd(i,e,t,n,s,r,o){let a=_c.distanceSqToPoint(i);if(a<t){let l=new ve;_c.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}function Ua(i,e,t){return!i||!t&&i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function rx(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var xr=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Mc=class extends xr{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Gu,endingEnd:Gu}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case ju:r=e,a=2*t-n;break;case Wu:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case ju:o=e,l=2*n-t;break;case Wu:o=1,l=n+s[1]-s[0];break;default:o=e-1,l=t}let c=(n-t)*.5,d=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=r*d,this._offsetNext=o*d}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,d=this._offsetPrev,p=this._offsetNext,f=this._weightPrev,v=this._weightNext,y=(n-t)/(s-t),_=y*y,m=_*y,h=-f*m+2*f*_-f*y,k=(1+f)*m+(-1.5-2*f)*_+(-.5+f)*y+1,z=(-1-v)*m+(1.5+v)*_+.5*y,w=v*m-v*_;for(let H=0;H!==a;++H)r[H]=h*o[d+H]+k*o[c+H]+z*o[l+H]+w*o[p+H];return r}},bc=class extends xr{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,d=(n-t)/(s-t),p=1-d;for(let f=0;f!==a;++f)r[f]=o[c+f]*p+o[l+f]*d;return r}},Sc=class extends xr{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},ci=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ua(t,this.TimeBufferType),this.values=Ua(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ua(e.times,Array),values:Ua(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Sc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new bc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Mc(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ga:t=this.InterpolantFactoryMethodDiscrete;break;case nc:t=this.InterpolantFactoryMethodLinear;break;case jo:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ga;case this.InterpolantFactoryMethodLinear:return nc;case this.InterpolantFactoryMethodSmooth:return jo}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&rx(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===jo,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],d=e[a+1];if(c!==d&&(a!==1||c!==e[0]))if(s)l=!0;else{let p=a*n,f=p-n,v=p+n;for(let y=0;y!==n;++y){let _=t[p+y];if(_!==t[f+y]||_!==t[v+y]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let p=a*n,f=o*n;for(let v=0;v!==n;++v)t[f+v]=t[p+v]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};ci.prototype.TimeBufferType=Float32Array;ci.prototype.ValueBufferType=Float32Array;ci.prototype.DefaultInterpolation=nc;var Ss=class extends ci{constructor(e,t,n){super(e,t,n)}};Ss.prototype.ValueTypeName="bool";Ss.prototype.ValueBufferType=Array;Ss.prototype.DefaultInterpolation=Ga;Ss.prototype.InterpolantFactoryMethodLinear=void 0;Ss.prototype.InterpolantFactoryMethodSmooth=void 0;var Ec=class extends ci{};Ec.prototype.ValueTypeName="color";var wc=class extends ci{};wc.prototype.ValueTypeName="number";var Tc=class extends xr{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(s-t),c=e*a;for(let d=c+a;c!==d;c+=4)yi.slerpFlat(r,0,o,c-a,o,c,l);return r}},ao=class extends ci{InterpolantFactoryMethodLinear(e){return new Tc(this.times,this.values,this.getValueSize(),e)}};ao.prototype.ValueTypeName="quaternion";ao.prototype.InterpolantFactoryMethodSmooth=void 0;var Es=class extends ci{constructor(e,t,n){super(e,t,n)}};Es.prototype.ValueTypeName="string";Es.prototype.ValueBufferType=Array;Es.prototype.DefaultInterpolation=Ga;Es.prototype.InterpolantFactoryMethodLinear=void 0;Es.prototype.InterpolantFactoryMethodSmooth=void 0;var Ac=class extends ci{};Ac.prototype.ValueTypeName="vector";var kc=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(d){a++,r===!1&&s.onStart!==void 0&&s.onStart(d,o,a),r=!0},this.itemEnd=function(d){o++,s.onProgress!==void 0&&s.onProgress(d,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(d){s.onError!==void 0&&s.onError(d)},this.resolveURL=function(d){return l?l(d):d},this.setURLModifier=function(d){return l=d,this},this.addHandler=function(d,p){return c.push(d,p),this},this.removeHandler=function(d){let p=c.indexOf(d);return p!==-1&&c.splice(p,2),this},this.getHandler=function(d){for(let p=0,f=c.length;p<f;p+=2){let v=c[p],y=c[p+1];if(v.global&&(v.lastIndex=0),v.test(d))return y}return null}}},ax=new kc,zc=class{constructor(e){this.manager=e!==void 0?e:ax,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};zc.DEFAULT_MATERIAL_NAME="__DEFAULT";var jc="\\[\\]\\.:\\/",ox=new RegExp("["+jc+"]","g"),Wc="[^"+jc+"]",lx="[^"+jc.replace("\\.","")+"]",cx=/((?:WC+[\/:])*)/.source.replace("WC",Wc),ux=/(WCOD+)?/.source.replace("WCOD",lx),dx=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Wc),hx=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Wc),px=new RegExp("^"+cx+ux+dx+hx+"$"),fx=["material","materials","bones","map"],Cc=class{constructor(e,t,n){let s=n||qt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},qt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(ox,"")}static parseTrackName(e){let t=px.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);fx.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=n(a.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===c){c=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};qt.Composite=Cc;qt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};qt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};qt.prototype.GetterByBindingType=[qt.prototype._getValue_direct,qt.prototype._getValue_array,qt.prototype._getValue_arrayElement,qt.prototype._getValue_toArray];qt.prototype.SetterByBindingTypeAndVersioning=[[qt.prototype._setValue_direct,qt.prototype._setValue_direct_setNeedsUpdate,qt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[qt.prototype._setValue_array,qt.prototype._setValue_array_setNeedsUpdate,qt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[qt.prototype._setValue_arrayElement,qt.prototype._setValue_arrayElement_setNeedsUpdate,qt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[qt.prototype._setValue_fromArray,qt.prototype._setValue_fromArray_setNeedsUpdate,qt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var pM=new Float32Array(1);var jd=new Xt,oo=class{constructor(e,t,n=0,s=1/0){this.ray=new Zr(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new Yr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return jd.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(jd),this}intersectObject(e,t=!0,n=[]){return Rc(e,this,n,t),n.sort(Wd),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)Rc(e[s],this,n,t);return n.sort(Wd),n}};function Wd(i,e){return i.distance-e.distance}function Rc(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)Rc(r[o],e,t,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Pc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Pc);var qr=14400,Sr=[340,-1490],Fi=512,$r=128,Nn=i=>new ve(i[0]/255,i[1]/255,i[2]/255),fh=`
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
`,mx=fh+`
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
}`,gx=fh+`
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
void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,mh=`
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
`,Sx=mh+`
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
}`,wx=mh+`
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
}`,kx=i=>Math.max(0,Math.min(1,Math.log(Math.max(1,i)/400)/Math.log(50)));function vh(i,e,t){return{ulice:Cx(i,e),budovy:zx(t)}}function zx(i){let e=new Float32Array(i.length*16),t=new Xt,n=new yi,s=new ve,r=new ve,o=new ve(0,1,0);return i.forEach((a,l)=>{let c=Math.sqrt(Math.max(4,a[2]));n.setFromAxisAngle(o,-a[4]*Math.PI/180),t.compose(r.set(a[0],0,-a[1]),n,s.set(c,Math.max(2.5,a[3]),c)).toArray(e,l*16)}),e}function Cx(i,e){let t=0,n=0;i.forEach(v=>{let y=v.body.length/2;t+=y,n+=y-1});let s=new Float32Array(t*2*3),r=new Float32Array(t*2*4),o=new Float32Array(t*2),a=new Float32Array(t*2*4),l=new Float32Array(t*2),c=new Float32Array(t*2),d=new Uint32Array(n*6),p=0,f=0;return i.forEach(v=>{let y=v.body,_=y.length/2,m=p,h=v.zdroj===1||v.zdroj===3?1:v.zdroj===2?.45:0,k=kx(v.aut),z=Math.sin(v.i*78.233)*43758.5453%1,w=z<0?z+1:z,H=e&&e[v.i]>=0?e[v.i]+1:0,L=0,P=0,D=0;for(let b=0;b<_;b++){let M=y[2*b],C=y[2*b+1],O=0,N=0,K=0,ue=0;if(b>0){O=M-y[2*b-2],N=C-y[2*b-1];let Ce=Math.hypot(O,N);Ce>.001?(O/=Ce,N/=Ce,L+=Ce):(O=P,N=D)}if(b<_-1){K=y[2*b+2]-M,ue=y[2*b+3]-C;let Ce=Math.hypot(K,ue);Ce>.001?(K/=Ce,ue/=Ce):(K=O,ue=N)}b===0&&(O=K,N=ue),b===_-1&&(K=O,ue=N),P=K,D=ue;let G=-(N+ue),$=O+K,B=Math.hypot(G,$);B<1e-4&&(G=-N,$=O,B=1),G/=B,$/=B;let Ue=Math.max(.4,G*-N+$*O),re=Math.min(2.5,1/Ue);for(let Ce of[1,-1])s[p*3]=M,s[p*3+1]=0,s[p*3+2]=-C,r[p*4]=G*re*Ce,r[p*4+1]=-$*re*Ce,r[p*4+2]=Ce,r[p*4+3]=0,o[p]=v.i,a[p*4]=k,a[p*4+1]=h,a[p*4+2]=v.zdroj,a[p*4+3]=w,l[p]=L,c[p]=H,p++}for(let b=0;b<_-1;b++){let M=m+2*b;d[f++]=M,d[f++]=M+1,d[f++]=M+2,d[f++]=M+1,d[f++]=M+3,d[f++]=M+2}}),{poz:s,smer:r,seg:o,vlast:a,delka:l,ul:c,idx:d}}function Rx(i){let e=new ei;return e.setAttribute("position",new $t(i.poz,3)),e.setAttribute("aSmer",new $t(i.smer,4)),e.setAttribute("aSeg",new $t(i.seg,1)),e.setAttribute("aVlast",new $t(i.vlast,4)),e.setAttribute("aDelka",new $t(i.delka,1)),e.setAttribute("aUl",new $t(i.ul,1)),e.setIndex(new $t(i.idx,1)),e}function gh(i){try{return i.getContext("webgl2",{alpha:!1,antialias:new URLSearchParams(location.search).get("aa")==="1",depth:!0,stencil:!1,premultipliedAlpha:!0,powerPreference:"high-performance",preserveDrawingBuffer:!1})}catch{return null}}function yh(i,e,t,n,s){let r=new no({canvas:i,context:e}),o=new Ct().setRGB(s.noc[0]/255,s.noc[1]/255,s.noc[2]/255,Ln);r.setClearColor(o,1);let a=new An(30,16/9,5,6e4),l=new gr,c={uRozpis:{value:null},uRozpisB:{value:null},uMichani:{value:0},uN:{value:t.N},uHodina:{value:21.5},uPrechod:{value:.1},uZapnuto:{value:1},uJistota:{value:0},uRezim:{value:new Yt(0,0,1,0)},uMpp:{value:1},uDpr:{value:1},uVyber:{value:null},uVyberSila:{value:0},uNajeti:{value:new Yt(-1,0,0,0)},uOhnisko:{value:new Yt(0,0,5e3,9e3)},uT50:{value:Nn(s.t50)},uT75:{value:Nn(s.t75)},uT100:{value:Nn(s.t100)},uS50:{value:Nn(s.s50)},uS75:{value:Nn(s.s75)},uS100:{value:Nn(s.s100)},uTepla:{value:Nn(s.tepla)},uStudena:{value:Nn(s.studena)},uJadro:{value:Nn(s.jadro)},uBila:{value:Nn(s.bila)},uSit:{value:Nn(s.sit)},uObjev:{value:99},uVelikost:{value:22},uSila:{value:0},uSenzorVyber:{value:-1},uL1:{value:null},uL2:{value:null},uLMs:{value:qr},uLMc:{value:new Ut(Sr[0],-Sr[1])},uLMk:{value:1},uZem:{value:Nn(s.zem)},uNocBarva:{value:Nn(s.noc)},uBudova:{value:Nn(s.budova)},uNoc:{value:1}},d={...c,uObjev:{value:99},uVelikost:{value:20},uSila:{value:0},uSenzorVyber:{value:-1}},p=je=>{let $e=new yr(je,24,t.N,Dn,Wn);return $e.minFilter=$e.magFilter=bn,$e.generateMipmaps=!1,$e.flipY=!1,$e.needsUpdate=!0,$e},f=p(new Uint8Array(t.rozpis)),v=p(new Uint8Array(t.rozpis));c.uRozpis.value=f,c.uRozpisB.value=v;function y(je,$e){v.image.data.set(f.image.data),v.needsUpdate=!0,f.image.data.set(je),f.needsUpdate=!0,c.uMichani.value=$e?1:0}let _=new yr(new Uint8Array(t.N*4),1,t.N,Dn,Wn);_.minFilter=_.magFilter=bn,_.generateMipmaps=!1,_.flipY=!1,_.needsUpdate=!0,c.uVyber.value=_;function m(je){let $e=_.image.data;$e.fill(0),(je||[]).forEach(j=>{j>=0&&j<t.N&&($e[j*4]=255)}),_.needsUpdate=!0}let h=!!(e.getExtension("EXT_color_buffer_half_float")||e.getExtension("EXT_color_buffer_float"))&&new URLSearchParams(location.search).get("lm8")!=="1";c.uLMk.value=h?1:4;let k={type:h?ws:Wn,minFilter:jn,magFilter:jn,depthBuffer:!1,generateMipmaps:!1},z=new kn(Fi,Fi,k),w=new kn(Fi,Fi,k),H=new kn(Fi,Fi,k),L=new kn($r,$r,k),P=new kn($r,$r,k);c.uL1.value=H.texture,c.uL2.value=P.texture;let D=new vr(-qr/2,qr/2,qr/2,-qr/2,1,1e3);D.up.set(0,0,-1),D.position.set(Sr[0],500,-Sr[1]),D.lookAt(Sr[0],0,-Sr[1]),D.updateMatrixWorld();let b=new gr,M=new gr,C=new vr(-1,1,1,-1,0,1),O=new ei;O.setAttribute("position",new $t(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let N=new vn({uniforms:{tMap:{value:null},uKrok:{value:new Ut}},vertexShader:Tx,fragmentShader:Ax,depthTest:!1,depthWrite:!1}),K=new pn(O,N);K.frustumCulled=!1,M.add(K);let ue=new pn(new mr(6e4,6e4).rotateX(-Math.PI/2),new vn({uniforms:c,vertexShader:bx,fragmentShader:Sx,depthWrite:!1}));ue.renderOrder=-1,ue.frustumCulled=!1,l.add(ue);let G=new bs(1,1,1).translate(0,.5,0),$=new so(G,new vn({uniforms:c,vertexShader:Ex,fragmentShader:wx}),t.budovy.length);$.instanceMatrix.array.set(n.budovy),$.instanceMatrix.needsUpdate=!0,$.frustumCulled=!1,l.add($);let B={transparent:!0,depthWrite:!1,blending:Ic,blendEquation:Lc,blendSrc:lo,blendDst:lo},Ue=Rx(n.ulice),re=new pn(Ue,new vn({uniforms:c,vertexShader:mx,fragmentShader:vx,...B}));re.frustumCulled=!1,re.renderOrder=1,l.add(re);let Ce=new pn(Ue,new vn({uniforms:c,vertexShader:gx,fragmentShader:yx,depthTest:!1,depthWrite:!1,blending:Ha,transparent:!0}));Ce.frustumCulled=!1,b.add(Ce);let Be=(je,$e,j,_t)=>{let ie=new ei,be=new Float32Array(je.length*3),ze=new Float32Array(je.length);je.forEach((me,A)=>{be[A*3]=me.x,be[A*3+1]=3,be[A*3+2]=-me.y,ze[A]=.05+Math.hypot(me.x,me.y)/3600+A%7*.03}),ie.setAttribute("position",new $t(be,3)),ie.setAttribute("aZpozdeni",new $t(ze,1));let _e=new ro(ie,new vn({uniforms:$e,vertexShader:xx,fragmentShader:j,...B}));return _e.frustumCulled=!1,_e.renderOrder=_t,_e.visible=!1,l.add(_e),_e},nt=Be(t.senzory,c,_x,3),pe=Be(t.planovane,d,Mx,2),Ae=(je,$e,j,_t,ie)=>{N.uniforms.tMap.value=je.texture,N.uniforms.uKrok.value.set(j/ie,_t/ie),r.setRenderTarget($e),r.render(M,C)},we=new Ct(0,0,0);function De(){r.setClearColor(we,1),r.setRenderTarget(z),r.clear(),r.render(b,D),Ae(z,w,.6,0,Fi),Ae(w,H,0,.6,Fi),Ae(H,L,2,0,Fi),Ae(L,P,0,.9,$r),r.setRenderTarget(null),r.setClearColor(o,1)}let Ge=1080;function Ke(je,$e,j){Ge=$e,r.setPixelRatio(j),r.setSize(je,$e,!1),c.uDpr.value=j,c.uMpp.value=2*Math.tan(rh.degToRad(a.fov/2))/$e}function Ve(je){je&&De(),r.render(l,a)}return{renderer:r,kamera:a,scena:l,U:c,UP:d,kresli:Ve,velikost:Ke,nastavRozpis:y,nastavVyber:m,mpp:je=>c.uMpp.value*je,budovy:$,ulice:re,senzory:nt,planovane:pe,get vyska(){return Ge}}}var xh=["x","y","vzd","azim","sklon","posun","posunY"],Px=i=>i<.5?4*i*i*i:1-Math.pow(-2*i+2,3)/2,_h=220,Kr=13e3,Zc=.36,Yc=1.45,Ts=(i,e,t)=>Math.max(e,Math.min(t,i));function Mh(i,e){let t={x:0,y:0,vzd:6e3,azim:0,sklon:1,posun:0,posunY:0},n={...t},s=null,r=1920,o=1080;function a(){let b=Math.cos(t.sklon),M=Math.sin(t.sklon);i.position.set(t.x+t.vzd*b*Math.sin(t.azim),t.vzd*M,-t.y+t.vzd*b*Math.cos(t.azim)),i.lookAt(t.x,0,-t.y),i.setViewOffset(r,o,t.posun,t.posunY,r,o),i.updateMatrixWorld()}function l(b,M){r=Math.max(1,b),o=Math.max(1,M),a()}function c(b,M){let C={...n,...b};C.vzd=Ts(C.vzd,_h,Kr),C.sklon=Ts(C.sklon,Zc,Yc);let O=C.azim-t.azim;if(O=Math.atan2(Math.sin(O),Math.cos(O)),C.azim=t.azim+O,e||!M){Object.assign(t,C),Object.assign(n,C),s=null,a();return}let N=Math.hypot(C.x-t.x,C.y-t.y),K=Math.min(.7,Math.max(0,N/Math.max(t.vzd,C.vzd)-.25)*.55);s={od:{...t},k:C,t:0,T:M,oddal:K},Object.assign(n,C)}function d(b){let M=!1;if(s){s.t+=b;let C=Math.min(1,s.t/s.T),O=Px(C),{od:N,k:K}=s;t.x=N.x+(K.x-N.x)*O,t.y=N.y+(K.y-N.y)*O,t.azim=N.azim+(K.azim-N.azim)*O,t.sklon=N.sklon+(K.sklon-N.sklon)*O,t.posun=N.posun+(K.posun-N.posun)*O,t.posunY=N.posunY+(K.posunY-N.posunY)*O,t.vzd=Math.exp(Math.log(N.vzd)+(Math.log(K.vzd)-Math.log(N.vzd))*O)*(1+s.oddal*Math.sin(Math.PI*C)),C>=1&&(s=null),M=!0}else{let C=e?1:1-Math.exp(-9*b);if(Math.abs(n.x-t.x)+Math.abs(n.y-t.y)<t.vzd*2e-4&&Math.abs(Math.log(n.vzd/t.vzd))<2e-4&&Math.abs(n.azim-t.azim)<1e-4&&Math.abs(n.sklon-t.sklon)<1e-4&&Math.abs(n.posun-t.posun)+Math.abs(n.posunY-t.posunY)<.3){let N=xh.every(K=>t[K]===n[K]);Object.assign(t,n),M=!N}else xh.forEach(N=>{t[N]+=(n[N]-t[N])*C}),M=!0}return a(),M}let p=new oo,f=new li(new ve(0,1,0),0),v=new ve,y=new ve;function _(b,M){return p.setFromCamera({x:b/r*2-1,y:1-M/o*2},i),p.ray.intersectPlane(f,v)?{x:v.x,y:-v.z}:null}function m(b,M,C){return y.set(b,C||0,-M).project(i),{x:(y.x+1)*r/2,y:(1-y.y)*o/2,vid:y.z>-1&&y.z<1}}function h(){s&&(Object.assign(n,t),s=null)}function k(b){s&&s.T-s.t>b&&c(s.k,b)}function z(){n.x=Ts(n.x,-7e3,7600),n.y=Ts(n.y,-9e3,6200)}function w(b,M){h(),n.azim-=b*.0042,n.sklon=Ts(n.sklon+M*.0032,Zc,Yc)}function H(b,M){if(h(),!b||!M)return;let C=M.x-b.x,O=M.y-b.y,N=Math.hypot(C,O),K=n.vzd*.5;N>K&&(C*=K/N,O*=K/N),n.x-=C,n.y-=O,z()}function L(b,M){h();let C=Ts(n.vzd*b,_h,Kr),O=C/n.vzd;M&&(n.x=M.x+(n.x-M.x)*O,n.y=M.y+(n.y-M.y)*O),n.vzd=C,z()}function P(b){h(),n.sklon=Ts(n.sklon+b*.004,Zc,Yc)}function D(b,M){if(h(),M){let C=Math.cos(b),O=Math.sin(b),N=n.x-M.x,K=n.y-M.y;n.x=M.x+N*C-K*O,n.y=M.y+N*O+K*C}n.azim+=b,z()}return{ted:t,cil:n,letDo:c,krok:d,velikost:l,naZemi:_,naObrazovku:m,otoc:w,posun:H,priblizKBodu:L,otocKolem:D,naklon:P,zasah:h,dolet:k,leti:()=>!!s,get sirka(){return r},get vyska(){return o}}}var Ix=[["Horní náměstí","Horní náměstí"],["Přírodovědecká fakulta UP","Přírodovědecká fakulta"],["Zimní stadion","Zimní stadion","hokej"],["Andrův stadion","Andrův stadion","fotbal"],["Výstaviště Flora","Výstaviště Flora"]],po={naplno:[1,0,0,0],plan:[0,1,0,0],provoz:[0,0,1,0],rozdil:[0,0,0,1]},Qt=(i,e,t)=>{let n=document.createElement(i);return e&&(n.className=e),t!==void 0&&(n.textContent=t),n};function bh(i,e,{MAPA:t}){let{model:n,stav:s,nastav:r,pri:o}=e,a=matchMedia("(prefers-reduced-motion: reduce)").matches,l=new URLSearchParams(location.search),c=i.closest("#appka")||i,d=Qt("div","ma-plocha"),p=Qt("div","ma-stitky"),f=Qt("div","ap-bublina ma-bublina"),v=Qt("div","ap-bublina ma-bublina ma-bublina-senzor");f.setAttribute("role","tooltip"),v.setAttribute("role","status");let y=Qt("button","ap-tlacitko ap-plovouci ma-obnovit","Obnovit mapu");y.type="button",y.hidden=!0,i.append(d,p,f,v,y);let _=c.querySelector(".ma-nacitam"),m=()=>{_&&(_.remove(),_=null)},h=getComputedStyle(document.documentElement),k=(V,ne)=>{let se=/^#([0-9a-f]{6})$/i.exec(h.getPropertyValue(V).trim());return se?[0,2,4].map(ke=>parseInt(se[1].slice(ke,ke+2),16)):ne},z=(V,ne)=>V.map(se=>se*ne),w=(V,ne,se)=>V.map((ke,Ie)=>ke+(ne[Ie]-ke)*se),H=k("--svetlo",[255,194,122]),L=k("--svetlo-jadro",[255,241,214]),P=k("--svetlo-tlumene",[160,122,76]),D=k("--plan",[198,205,217]),b=k("--plan-tlumena",[100,108,123]),M=k("--text",[245,245,247]),C={tepla:H,jadro:L,studena:D,bila:M,t100:L,t75:z(H,.94),t50:z(P,.96),s100:w(D,M,.8),s75:z(D,.84),s50:z(b,.95),noc:[4,7,13],zem:[7,11,20],budova:[11,15,25],sit:[20,24,32]},O=matchMedia("(pointer: coarse)").matches,N=Math.min(O?1.5:2,window.devicePixelRatio||1),K=()=>s.den==="vikend"?"vikend":"pracovni",ue=null,G=null,$=null,B=null,Ue=null,re=null,Ce=null,Be=!1;function nt(){let V=Qt("canvas","ma-platno");V.setAttribute("role","img"),V.tabIndex=0,V.setAttribute("aria-label","Noční mapa Olomouce. Každá ulice svítí podle výkonu lamp v nastavený čas; ulici najdete také hledáním. Šipky mapu posouvají, plus a minus přibližují.");let ne=l.has("bezwebgl")?null:gh(V);if(!ne)return!1;let se;try{Ce=Ce||vh(n.useky,n.uliceUseku,t.budovy),se=yh(V,ne,{N:n.useky.length,rozpis:n.textura(K(),sn(s)),budovy:t.budovy,senzory:t.senzory,planovane:t.planovane},Ce,C)}catch(Ie){return console.error(Ie),!1}if(G)try{G.renderer.dispose()}catch{}ue&&ue.remove();let ke=re;ue=V,G=se,$=G.U,B=G.UP,Ue=G.kamera,re=Mh(Ue,a),ke&&(re.velikost(ke.sirka,ke.vyska),re.letDo({...ke.cil},0)),d.appendChild(ue),ue.addEventListener("webglcontextlost",Ie=>{Ie.preventDefault(),Pt()}),ue.addEventListener("webglcontextrestored",Ht),ue.addEventListener("keydown",rt),ue.addEventListener("focus",()=>{He=performance.now()-qe<150}),ue.addEventListener("blur",()=>{He=!1});try{delete window.__THREE__}catch{}return!0}let pe=()=>{};if(!nt())return m(),i.classList.add("ma-bez-webgl"),i.appendChild(Qt("p","ma-bez-webgl-veta","3D mapa se tu nespustí. Ulici najdete hledáním.")),{jeWebGL:!1,prelet:pe,celeMesto:pe,priblizit:pe,vlozky:pe,uvod:pe,sahl:pe,obnov:pe,kVyberu:pe,casPodle:pe,vyber:()=>null};let Ae=Su(n.useky),we={vlevo:0,vpravo:0,nahore:0,dole:0};function De(){let V=re.sirka/re.vyska;return{x:100,y:-120,vzd:Math.min(Kr,6200*Math.max(1,Math.pow(1.5/V,.62))),azim:V<.8?.12:.22,sklon:V<.8?1.02:.9}}let Ge=1,Ke=!1,Ve=!1,it=-1e9;function je(V=2){Ke=!1,re.letDo(De(),V),Ve=performance.now()-it>1200,ut()}function $e(V){re.letDo({vzd:re.cil.vzd*V},.45),ut()}let j=()=>({w:Math.max(160,re.sirka-we.vlevo-we.vpravo),h:Math.max(160,re.vyska-we.nahore-we.dole)}),_t=()=>Bs(n,s);function ie(V,ne={}){if(V==null)return;let se,ke,Ie,lt=typeof V=="object"&&"x"in V&&"y"in V&&!("useky"in V),at=re.cil.azim,pt=Ke?re.cil.sklon:Math.min(re.cil.sklon,.78);if(lt)se=V.x,ke=V.y,Ie=ne.vzd||Math.min(re.cil.vzd,1500);else{let Te=typeof V=="object"&&Array.isArray(V.useky)?V:n.najdiUlici(V);if(!Te||!Te.useky.length)return;let Ye=Math.cos(at),vt=Math.sin(at),xt=1/0,kt=-1/0,mn=1/0,Yn=-1/0;Te.useky.forEach(an=>{let Mt=n.useky[an].body;for(let un=0;un<Mt.length;un+=2){let Cs=Mt[un]*Ye+Mt[un+1]*vt,Rs=-Mt[un]*vt+Mt[un+1]*Ye;xt=Math.min(xt,Cs),kt=Math.max(kt,Cs),mn=Math.min(mn,Rs),Yn=Math.max(Yn,Rs)}});let qn=(xt+kt)/2,$n=(mn+Yn)/2,Jt=j();se=qn*Ye-$n*vt,ke=qn*vt+$n*Ye,Ie=Math.max((kt-xt)/(.62*Jt.w*$.uMpp.value),(Yn-mn)*Math.sin(pt)/(.62*Jt.h*$.uMpp.value),900),Ie=Math.min(Ie,7e3),ne.vzd&&(Ie=ne.vzd)}let St=Math.hypot(se-re.ted.x,ke-re.ted.y),q=ne.hned?0:ne.trvani||Math.max(1.5,Math.min(3.2,1.3+St/2600+Math.abs(Math.log(Ie/re.ted.vzd))*.45));re.letDo({x:se,y:ke,vzd:Ie,azim:at,sklon:pt},q),Ve=performance.now()-it>1200,ut()}function be(V,ne=_t()){ne&&(ne.jeUsek&&s.usek>=0?ie({useky:[s.usek]},{hned:V,vzd:1100}):ie(ne,{hned:V}))}function ze(V){Object.assign(we,V),re.cil.posun=(we.vpravo-we.vlevo)/2,re.cil.posunY=(we.dole-we.nahore)/2,ut()}let _e={rezim:po[s.rezim]||po.provoz,jistota:0,senzory:0,planovane:0,vyber:0,najeti:0},me=s.cas,A=n.pravidlo&&n.pravidlo.sviti(s.cas)?1:0,g=-1,I="",te=V=>n.pravidlo?n.pravidlo.sviti(V):!0;function ye(){let V=_t();return V&&V.useky&&V.useky.length?(G.nastavVyber(V.useky),_e.vyber=1):_e.vyber=0,V}function fe(V){let ne=s.vrstvy;G.budovy.visible=!!ne.budovy,ne.senzory&&!G.senzory.visible&&(G.senzory.visible=!0,$.uObjev.value=V||a?99:-.15),ne.planovane&&!G.planovane.visible&&(G.planovane.visible=!0,B.uObjev.value=V||a?99:-.15),_e.senzory=ne.senzory?1:0,_e.planovane=ne.planovane?1:0,_e.jistota=ne.jistota?1:0,X(),V&&($.uSila.value=_e.senzory,B.uSila.value=_e.planovane,$.uJistota.value=_e.jistota)}function W(V){G.nastavRozpis(n.textura(K(),sn(s)),V&&!a),I=""}function R(){$.uRezim.value.fromArray(_e.rezim),$.uZapnuto.value=A,$.uHodina.value=hi(me),$.uNoc.value=A?1:1.9,fe(!0),Ne(),$.uVyberSila.value=ye()?1:0,I="",xe=6}let Q=Ix.filter(([V])=>t.mista&&t.mista[V]).map(([V,ne,se])=>{let ke=Qt("span","ma-stitek"),Ie=Qt("small","");return ke.append(Qt("b","",ne),Ie),p.appendChild(ke),{e:ke,pod:Ie,b:t.mista[V],sport:se,vid:null,dole:null,aktivni:!1,w:0,h:0}});function oe(){let V=sn(s),ne=n.zapasInfo(s.sport,s.zacatek),se=(ne.useky||[]).map(lt=>n.uliceUseku[lt]).find(lt=>lt>=0),ke=se!==void 0?n.rozpisUlice(se,"pracovni",V).zapasText:null,Ie=ke&&/\d{1,2}:\d{2}–\d{1,2}:\d{2}/.exec(ke);return Ie?Ie[0]:ne.oknoText}function X(){Q.forEach(V=>{let ne=s.den==="zapas"&&V.sport===s.sport;V.aktivni=!!s.vrstvy.mista||ne;let se=ne&&n.zapasInfo?"večer zápasu · naplno "+oe():"";V.pod.textContent!==se&&(V.pod.textContent=se),V.w=V.e.offsetWidth,V.h=V.e.offsetHeight}),Q.sort((V,ne)=>(ne.pod.textContent?1:0)-(V.pod.textContent?1:0))}let ge=new Map(t.senzory.map((V,ne)=>[V.id,ne]));function Se(){let V=s.senzor;if(!V)return null;if(/^p\d+$/.test(V)){let se=t.planovane[+V.slice(1)];return se?{planovany:!0,i:+V.slice(1),x:se.x,y:se.y}:null}let ne=ge.get(V);return ne===void 0?null:{planovany:!1,i:ne,x:t.senzory[ne].x,y:t.senzory[ne].y}}function de(V,ne,se){let ke=V.offsetWidth*Ge/2+12,Ie=Math.max(ke,Math.min(re.sirka-ke,ne.x));V.style.setProperty("--x",(Ie/Ge).toFixed(1)+"px"),V.style.setProperty("--y",(ne.y/Ge).toFixed(1)+"px"),V.classList.toggle("ap-pod",!!se)}function Pe(){let V=[],ne=ke=>!V.some(Ie=>ke[0]<Ie[2]&&ke[2]>Ie[0]&&ke[1]<Ie[3]&&ke[3]>Ie[1]);Q.forEach(ke=>{let Ie=!1,lt=!1,at=null;if(ke.aktivni&&(at=re.naObrazovku(ke.b[0],ke.b[1],14),Ie=at.vid&&at.x>we.vlevo+40&&at.x<re.sirka-we.vpravo-40&&at.y>we.nahore+28&&at.y<re.vyska-we.dole-12,Ie)){let pt=ke.w*Ge,St=ke.h*Ge,q=[at.x-pt/2-4,at.y-St-8,at.x+pt/2+4,at.y-4];ne(q)||(q=[q[0],at.y+8,q[2],at.y+St+12],lt=!0,Ie=ne(q)),Ie&&V.push(q)}Ie&&(ke.e.style.transform=`translate(${(at.x/Ge).toFixed(1)}px, ${(at.y/Ge).toFixed(1)}px) translate(-50%, ${lt?"10px":"calc(-100% - 6px)"})`),Ie!==ke.vid&&(ke.vid=Ie,ke.e.classList.toggle("je-videt",Ie))});let se=Se();if(se){let ke=re.naObrazovku(se.x,se.y,3);de(v,ke,ke.y<we.nahore+200)}}let We=(V,ne,se)=>{let ke=Qt("div","ap-radek");return ke.append(Qt("span","",V),Qt("span",se||"",ne)),ke};function Ne(){let V=Se();if($.uSenzorVyber.value=V&&!V.planovany?V.i:-1,B.uSenzorVyber.value=V&&V.planovany?V.i:-1,v.classList.toggle("je-videt",!!V),!!V)if(v.textContent="",V.planovany){let ne=n.planovane()[V.i];v.append(Qt("p","ap-bublina-nadpis",ne.nazev),Qt("div","","plánovaný senzor města"),Qt("p","ma-bublina-veta",ne.veta||ne.text))}else{let ne=n.senzor(s.senzor);v.append(Qt("p","ap-bublina-nadpis",ne.nazev),Qt("div","ap-teple","změřeno "+ne.autText.replace(/^změřeno\s*/,"")),Qt("div","ap-tlumene",(ne.typ==="křižovatka"?"detektory u semaforu":"senzor města")+(ne.novy?" · nový":""))),ne.naslepo&&v.append(Qt("p","ma-bublina-veta",ne.naslepo))}}function ht(V){let ne=n.rozpisUseku(V,K(),sn(s)),se=Math.floor(hi(s.cas));if(ne.dalnice)return["dálnice","spravuje ŘSD, bez rozpisu","ap-tlumene"];if(!te(s.cas))return["lampy teď","nesvítí","ap-tlumene"];let ke=tn(ne.plan[se]),Ie=tn(ne.provoz[se]);return s.rezim==="naplno"?["naplno teď",tn(100),"ap-jadro"]:s.rezim==="plan"?["plán města teď",ke,"ap-studene"]:s.rezim==="provoz"?["podle provozu teď",Ie,"ap-teple"]:["plán · podle provozu",ke+" · "+Ie,ne.provoz[se]>ne.plan[se]?"ap-studene":ne.provoz[se]<ne.plan[se]?"ap-teple":"ap-tlumene"]}function Y(V,ne){let se=V&&V.usek!==void 0?V.usek:-1;if(se!==g){if(g=se,se>=0){let ke=n.uliceUseku[se];$.uNajeti.value.x=ke>=0?-1:se,$.uNajeti.value.y=ke>=0?ke+1:0,_e.najeti=1}else _e.najeti=0;ut()}if(i.classList.toggle("ma-nad-ulici",!!V),!V){f.classList.remove("je-videt");return}if(f.textContent="",V.senzor!==void 0){let ke=V.planovany?t.planovane[V.senzor]:t.senzory[V.senzor];f.append(Qt("p","ap-bublina-nadpis",si(ke.nazev)),Qt("div","ap-tlumene",V.planovany?"plánovaný senzor":"měřené místo"))}else{let ke=n.uliceZUseku(se);f.append(Qt("p","ap-bublina-nadpis",ke.jmeno),We("aut za den · "+ke.texty.zdrojKratce,ke.texty.autKratce,ke.odhad?"ap-odhad":""),We(...ht(se)))}de(f,ne,ne.y<we.nahore+110),f.classList.add("je-videt")}let Fe=()=>Y(null),Z=0,le=0,Me=[],he=0,Xe=!0,st=null,J=0,Ee=0,xe=6,Re=!1;function ut(){Xe=!0,!Z&&!Be&&(Z=requestAnimationFrame(Lt))}let mt=(V,ne,se,ke)=>a?ne:ne+(V-ne)*Math.exp(-ke*se),tt=(V,ne)=>Math.abs(V-ne)>.002;function Lt(V){if(Z=0,Be)return;let ne=V-le<100,se=ne?Math.min(.05,(V-le)/1e3):1/60;if(ne&&N>1){if(Me.push(V-le),Me.length>=40){let Jt=Me.reduce((an,Mt)=>an+Mt,0)/Me.length;Me=[],Jt>26&&++he>=2?(he=0,N=Math.max(1,N-.25),ot()):Jt<=26&&(he=0)}}else Me=[];le=V;let ke=!1,Ie=st&&!a?st():null,lt=Ie!==null;lt?me=Ie+.125:!a&&Math.abs(s.cas-me)>.004?(me+=(s.cas-me)*(1-Math.exp(-13*se)),ke=!0):me=s.cas;let at=s.hraje?.3:.1;$.uPrechod.value=tt($.uPrechod.value,at)?mt($.uPrechod.value,at,se,6):at,$.uHodina.value=hi(me);let pt=te(s.cas)?1:0;A!==pt&&(A=a?pt:Math.max(0,Math.min(1,A+(pt?1:-1)*se/1.3)),ke=!0),$.uZapnuto.value=A;let St=pt?1:1.9;tt($.uNoc.value,St)?($.uNoc.value=mt($.uNoc.value,St,se,1.6),ke=!0):$.uNoc.value=St;let q=$.uRezim.value,Te=0;for(let Jt=0;Jt<4;Jt++){let an=_e.rezim[Jt],Mt=q.getComponent(Jt);Te+=Math.abs(Mt-an),q.setComponent(Jt,tt(Mt,an)?mt(Mt,an,se,6):an)}Te>.002&&(ke=!0),tt($.uJistota.value,_e.jistota)?($.uJistota.value=mt($.uJistota.value,_e.jistota,se,6),ke=!0):$.uJistota.value=_e.jistota,$.uMichani.value>0&&($.uMichani.value=Math.max(0,$.uMichani.value-se/.45),ke=!0),[[$,_e.senzory,G.senzory],[B,_e.planovane,G.planovane]].forEach(([Jt,an,Mt])=>{tt(Jt.uSila.value,an)?(Jt.uSila.value=mt(Jt.uSila.value,an,se,7),ke=!0):(Jt.uSila.value=an,an||(Mt.visible=!1)),Mt.visible&&Jt.uObjev.value<4&&(Jt.uObjev.value+=se,ke=!0)}),tt($.uVyberSila.value,_e.vyber)?($.uVyberSila.value=mt($.uVyberSila.value,_e.vyber,se,9),ke=!0):$.uVyberSila.value=_e.vyber;let Ye=$.uNajeti.value;tt(Ye.z,_e.najeti)?(Ye.z=mt(Ye.z,_e.najeti,se,16),ke=!0):(Ye.z=_e.najeti,_e.najeti||(Ye.x=-1,Ye.y=0)),ke=re.krok(se)||ke;let vt=re.ted;$.uOhnisko.value.set(vt.x,-vt.y,vt.vzd*.8+700,vt.vzd*1.7+1800);let xt=A>.5&&_e.jistota===0&&34/G.mpp(vt.vzd)>13;xt!==Re&&(Re=xt,c.classList.toggle("ma-kaluze",Re));let kt=$.uHodina.value+$.uPrechod.value,mn=kt-Math.floor(kt)<$.uPrechod.value,Yn=[Math.floor(kt),mn?kt.toFixed(4):"",q.x.toFixed(3),q.y.toFixed(3),q.z.toFixed(3),q.w.toFixed(3),A.toFixed(3),$.uJistota.value.toFixed(3),$.uMichani.value.toFixed(3)].join("|");J++,xe>0&&(xe--,I="",ke=!0);let qn=Yn!==I&&(!(ke||lt)||J-Ee>=2||Xe||xe>0);qn&&(I=Yn,Ee=J);let $n=qn||ke||Xe;$n&&(Xe=!1,G.kresli(qn),Pe(),m()),en($n),(ke||lt||Yn!==I)&&!Z&&(Z=requestAnimationFrame(Lt))}let Kt=0,yt=!1,Ft=0;function en(V){Kt=V?Kt+1:0,s.hraje||Kt>=3?(clearTimeout(Ft),Ft=0,yt||(yt=!0,c.classList.add("ma-v-pohybu"))):yt&&!Ft&&(Ft=setTimeout(()=>{Ft=0,!s.hraje&&(yt=!1,c.classList.remove("ma-v-pohybu"))},260))}function ot(){let V=Math.max(1,i.clientWidth),ne=Math.max(1,i.clientHeight);Ge=+getComputedStyle(p).zoom||1,G.velikost(V,ne,N),re.velikost(V,ne),I="",ut()}function Pt(){Be||(Be=!0,cancelAnimationFrame(Z),Z=0,Fe(),i.classList.add("ma-ztraceno"),y.hidden=!1)}function Ht(){Be&&nt()&&(Be=!1,i.classList.remove("ma-ztraceno"),y.hidden=!0,R(),ot())}y.addEventListener("click",Ht);let Pn=new ve,Vn=V=>{let ne=d.getBoundingClientRect();return{x:V.clientX-ne.left,y:V.clientY-ne.top}};function Dt(V,ne){let se=null,ke=ne?22:14,Ie=(pt,St)=>pt.forEach((q,Te)=>{let Ye=re.naObrazovku(q.x,q.y,3);if(!Ye.vid)return;let vt=Math.hypot(Ye.x-V.x,Ye.y-V.y);vt<ke&&(ke=vt,se={senzor:Te,planovany:St})});if(s.vrstvy.senzory&&Ie(t.senzory,!1),s.vrstvy.planovane&&Ie(t.planovane,!0),se)return se;let lt=re.naZemi(V.x,V.y);if(!lt)return null;let at=Ae(lt.x,lt.y,Math.max(6,(ne?22:11)*G.mpp(Ue.position.distanceTo(Pn.set(lt.x,0,-lt.y)))));return at>=0?{usek:at,g:lt}:null}let u=!1;function x(V,ne){let se=Dt(V,ne);if(u=!0,!se)r({ulice:null,usek:-1,senzor:null});else if(se.senzor!==void 0)r({senzor:se.planovany?"p"+se.senzor:t.senzory[se.senzor].id});else{let ke=n.uliceUseku[se.usek];r({ulice:ke>=0?n.ulice[ke].klic:null,usek:se.usek,senzor:null}),E(se.g)}u=!1}function E(V){requestAnimationFrame(()=>{let ne=re.naObrazovku(V.x,V.y),se=re.cil.posun-re.ted.posun,ke=re.cil.posunY-re.ted.posunY,Ie=ne.x-se,lt=ne.y-ke,at=70,pt=Ie<we.vlevo+at?we.vlevo+at-Ie:Ie>re.sirka-we.vpravo-at?re.sirka-we.vpravo-at-Ie:0,St=lt<we.nahore+at?we.nahore+at-lt:lt>re.vyska-we.dole-at?re.vyska-we.dole-at-lt:0;if(!pt&&!St)return;let q=re.naZemi(ne.x,ne.y),Te=re.naZemi(ne.x+pt,ne.y+St);q&&Te&&(re.letDo({x:re.cil.x-(Te.x-q.x),y:re.cil.y-(Te.y-q.y)},.9),ut())})}let S=new Map,T=null,U=null,ae={t:0,x:0,y:0},ee=0,ce=null;d.addEventListener("contextmenu",V=>V.preventDefault()),d.addEventListener("pointerdown",V=>{if(Be||V.pointerType==="mouse"&&V.button===1)return;let ne=Vn(V);try{d.setPointerCapture(V.pointerId)}catch{}S.set(V.pointerId,ne),re.zasah(),Ve=!1,it=performance.now(),S.size===1?T={ujeto:0,t:performance.now(),otoc:V.pointerType==="mouse"&&(V.button===2||V.shiftKey),prah:V.pointerType==="mouse"?4:10,prave:V.button===2,bylDva:!1,prst:V.pointerType!=="mouse"}:(U=null,T&&(T.bylDva=!0,T.tDva=performance.now(),T.ujetoDva=0)),i.classList.add("ma-tahne"),Fe()}),d.addEventListener("pointermove",V=>{if(Be)return;let ne=Vn(V);if(S.has(V.pointerId)){let se=S.get(V.pointerId);if(S.set(V.pointerId,ne),S.size>=2){let[ke,Ie]=[...S.values()],lt={x:(ke.x+Ie.x)/2,y:(ke.y+Ie.y)/2},at=Math.hypot(Ie.x-ke.x,Ie.y-ke.y),pt=Math.atan2(Ie.y-ke.y,Ie.x-ke.x);if(T&&(T.ujetoDva=(T.ujetoDva||0)+Math.abs(ne.x-se.x)+Math.abs(ne.y-se.y)),!U)U={stred:lt,vzdal:at,uhel:pt,vzdal0:at,uhel0:pt,stred0:lt,otoceno:0,toci:!1,druh:""};else{if(!U.druh){let St=Math.hypot(lt.x-U.stred0.x,lt.y-U.stred0.y),q=Math.abs(at-U.vzdal0),Te=pt-U.uhel0;Te=Math.abs(Math.atan2(Math.sin(Te),Math.cos(Te))),q>14||Te>.12?U.druh="stah":St>12&&(U.druh=Math.abs(lt.y-U.stred0.y)>2.2*Math.abs(lt.x-U.stred0.x)&&Math.abs(Math.sin(pt))<.75?"naklon":"stah")}if(U.druh==="naklon")Ke=!0,re.naklon(lt.y-U.stred.y);else if(U.druh==="stah"){let St=re.naZemi(lt.x,lt.y);re.posun(re.naZemi(U.stred.x,U.stred.y),St),at>12&&U.vzdal>12&&re.priblizKBodu(U.vzdal/at,St);let q=pt-U.uhel;q=Math.atan2(Math.sin(q),Math.cos(q)),U.otoceno+=q,(Math.abs(U.otoceno)>.14||U.toci)&&(U.toci=!0,Ke=!0,re.otocKolem(q,St))}U.stred=lt,U.vzdal=at,U.uhel=pt}ut()}else if(T){let ke=ne.x-se.x,Ie=ne.y-se.y;T.ujeto+=Math.abs(ke)+Math.abs(Ie),T.ujeto>T.prah&&(T.otoc?(Ke=!0,re.otoc(ke,Ie)):re.posun(re.naZemi(se.x,se.y),re.naZemi(ne.x,ne.y)),ut())}return}V.pointerType==="mouse"&&(ce=ne,ee||(ee=requestAnimationFrame(()=>{ee=0,ce&&!S.size&&!Be&&Y(Dt(ce),ce)})))});let Oe=V=>{if(!S.has(V.pointerId))return;let ne=S.get(V.pointerId);if(S.delete(V.pointerId),U=null,S.size)return;i.classList.remove("ma-tahne");let se=T,ke=performance.now();if(T=null,!(!se||V.type!=="pointerup"||Be)){if(se.bylDva){ke-se.tDva<320&&(se.ujetoDva||0)<24&&se.ujeto<=se.prah&&$e(1/.5);return}if(!(se.ujeto>se.prah||se.prave||ke-se.t>700)){if(ke-ae.t<340&&Math.hypot(ne.x-ae.x,ne.y-ae.y)<30){let Ie=re.naZemi(ne.x,ne.y),lt=.45;Ie&&(re.letDo({x:Ie.x+(re.cil.x-Ie.x)*lt,y:Ie.y+(re.cil.y-Ie.y)*lt,vzd:re.cil.vzd*lt},.55),ut()),ae.t=0;return}ae={t:ke,x:ne.x,y:ne.y},x(ne,se.prst)}}};d.addEventListener("pointerup",Oe),d.addEventListener("pointercancel",Oe),d.addEventListener("pointerleave",()=>{ce=null,S.size||Fe()}),d.addEventListener("wheel",V=>{if(V.preventDefault(),Be)return;let ne=Vn(V),se=V.deltaMode===1?V.deltaY*16:V.deltaY;re.priblizKBodu(Math.exp(se*(V.ctrlKey?.01:.0015)),re.naZemi(ne.x,ne.y)),Fe(),ut()},{passive:!1});let qe=-1e9,He=!1;addEventListener("keydown",V=>{V.key==="Tab"&&(qe=performance.now())},!0);function rt(V){if(Be||V.ctrlKey||V.metaKey||V.altKey)return;let ne=re.cil.vzd*.12,se=Math.cos(re.cil.azim),ke=Math.sin(re.cil.azim),Ie={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[V.key];Ie&&He?(re.letDo({x:re.cil.x+(Ie[0]*se-Ie[1]*ke)*ne,y:re.cil.y+(Ie[0]*ke+Ie[1]*se)*ne},.25),V.preventDefault(),V.stopPropagation(),ut()):(V.key==="+"||V.key==="="||V.key==="-")&&($e(V.key==="-"?1/.7:.7),V.preventDefault(),V.stopPropagation())}o((V,ne)=>{if(!Be){if(ne.has("rezim")&&(_e.rezim=po[V.rezim]||po.provoz),(ne.has("den")||ne.has("sport")||ne.has("zacatek"))&&(W(!0),X()),ne.has("vrstvy")&&fe(!1),ne.has("ulice")||ne.has("usek")){let se=ye();!u&&se&&(ne.has("ulice")||!V.ulice)&&be(!1,se)}if(ne.has("senzor")&&(Ne(),!u)){let se=Se();se&&ie({x:se.x,y:se.y},{vzd:Math.min(re.cil.vzd,2200)})}g>=0&&(ne.has("cas")||ne.has("rezim")||ne.has("den"))&&Fe(),ne.has("hraje")&&en(!1),ut()}}),new ResizeObserver(()=>{Be||ot()}).observe(i),ot(),re.letDo(De(),0),R(),requestAnimationFrame(()=>i.classList.add("ma-hotovo"));function gt(){if(a)return;let V=De();re.letDo({...V,vzd:Math.min(Kr,V.vzd*1.55),sklon:Math.min(1.3,V.sklon+.28),azim:V.azim-.2},0),re.letDo(V,7.5),Ve=!0,ut()}function ct(){it=performance.now(),re.leti()&&(Ve?re.zasah():re.dolet(.35),Ve=!1,ut())}return{jeWebGL:!0,prelet:ie,celeMesto:je,priblizit:$e,vlozky:ze,uvod:gt,sahl:ct,vyber:_t,kVyberu:be,casPodle:V=>{st=V},obnov:()=>{Be||(W(!0),ye(),ut())},ladeni:{get rig(){return re},get S(){return G},zadej:ut,hledejPod:Dt,get pomer(){return N},get ztraceno(){return Be}}}}var Fn=i=>`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${i}</svg>`,Gt={lupa:Fn('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/>'),krizek:Fn('<path d="M6 6l12 12M18 6 6 18"/>'),hraj:Fn('<path class="ap-plna" d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2z"/>'),stuj:Fn('<rect class="ap-plna" x="6.5" y="5" width="4" height="14" rx="1.2"/><rect class="ap-plna" x="13.5" y="5" width="4" height="14" rx="1.2"/>'),plus:Fn('<path d="M12 5.5v13M5.5 12h13"/>'),minus:Fn('<path d="M5.5 12h13"/>'),mesto:Fn('<path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"/>'),vrstvy:Fn('<path d="M12 3.5 3 8.5l9 5 9-5-9-5z"/><path d="m3 12.5 9 5 9-5"/><path d="m3 16.5 9 5 9-5" opacity=".55"/>'),sipka:Fn('<path d="m7 10 5 5 5-5"/>'),mapa:Fn('<path d="M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5l-6-2z"/><path d="M9 4.5v13M15 6.5v13"/>'),rozpis:Fn('<path d="M4.5 6.5h15M4.5 12h15M4.5 17.5h15"/>'),model:Fn('<path d="M4 19.5V5M4 19.5h16"/><circle class="ap-plna" cx="8.5" cy="14.5" r="1.3"/><circle class="ap-plna" cx="12" cy="11" r="1.3"/><circle class="ap-plna" cx="16.5" cy="7.5" r="1.3"/>'),mestoPohled:Fn('<path d="M4 20V9.5l5-2.5v13M9 20V4.5l6 3V20M15 20v-8.5l5 2V20M3 20h18"/>'),sever:Fn('<path class="ap-plna" d="M12 3.5 16 12H8l4-8.5z"/><path d="M8 12l4 8.5 4-8.5"/>')};function F(i,e,...t){let n=document.createElement(i);for(let[s,r]of Object.entries(e||{}))r==null||r===!1||(s==="html"?n.innerHTML=r:s==="text"?n.textContent=r:s.startsWith("on")?n.addEventListener(s.slice(2),r):n.setAttribute(s,r===!0?"":r));return t.forEach(s=>{s!=null&&s!==!1&&n.append(s)}),n}function Sh(i,e,{MAPA:t}){let{model:n,stav:s,nastav:r,pri:o}=i,a={senzory:["Senzory",Je(t.senzory.length)],planovane:["Plánované senzory",Je(t.planovane.length)],jistota:["Odkud číslo je",""],budovy:["Budovy",""],mista:["Místa",""]},l=F("div",{class:"ap-panel ma-vrstvy-panel",id:"ma-vrstvy-panel",hidden:!0,role:"group","aria-label":"Vrstvy mapy"}),c={};Ps.forEach(w=>{c[w]=F("input",{type:"checkbox","data-vrstva":w}),l.append(F("label",{class:"ap-zaskrtni"},c[w],F("span",{text:a[w][0]}),a[w][1]?F("small",{text:a[w][1]}):null))}),l.addEventListener("change",w=>{let H=w.target.dataset.vrstva;H&&r({vrstvy:{[H]:w.target.checked}})});let d=F("button",{class:"ap-tlacitko ap-plovouci ma-vrstvy-tlacitko",type:"button","aria-expanded":"false","aria-controls":"ma-vrstvy-panel",html:Gt.vrstvy});d.append(F("span",{text:"Vrstvy"}));function p(w){l.hidden=!w,d.setAttribute("aria-expanded",w?"true":"false")}d.addEventListener("click",()=>p(l.hidden)),addEventListener("pointerdown",w=>{!l.hidden&&w.target instanceof Element&&!l.contains(w.target)&&!w.target.closest('[aria-controls="ma-vrstvy-panel"]')&&p(!1)},!0),l.addEventListener("keydown",w=>{w.key==="Escape"&&(w.stopPropagation(),p(!1),d.focus())});let f=(w,H,L)=>F("button",{class:"ap-ikona",type:"button","aria-label":w,title:w,html:H,onclick:L}),v=F("div",{class:"ap-sloupek ma-sloupek",role:"group","aria-label":"Ovládání mapy"},f("Přiblížit",Gt.plus,()=>e.priblizit(.6)),f("Oddálit",Gt.minus,()=>e.priblizit(1/.6)),f("Celé město",Gt.mesto,()=>e.celeMesto()),f("Vrstvy",Gt.vrstvy,()=>p(l.hidden)));v.lastChild.classList.add("ma-jen-telefon"),v.lastChild.setAttribute("aria-controls","ma-vrstvy-panel");let y=F("p",{class:"ma-legenda","aria-label":"Legenda mapy"}),_=(w,H)=>F("span",{class:"ma-leg"},F("i",{class:"ma-leg-cara "+w}),H),m="";function h(){let w=s.vrstvy.jistota,H=s.rezim,L=w?"jistota":H==="rozdil"?"rozdil":H==="plan"?"plan":"teple";if(L!==m)if(m=L,y.textContent="",w)y.append(_("ma-t100","měřeno senzorem"),_("ma-s100","sčítání ŘSD"),_("ma-t50","měření a odhad"),_("ma-s50 ma-mekka","odhad modelu"));else if(H==="rozdil")y.append(_("ma-t75","ubíráme víc než plán"),_("ma-s75","svítíme víc než plán"));else{let P=H==="plan"?"s":"t";y.append(F("span",{class:"ma-leg ma-leg-nadpis",text:"výkon lamp"}),_(`ma-${P}100`,tn(100)),_(`ma-${P}75`,tn(75)),_(`ma-${P}50`,tn(50)),F("span",{class:"ma-leg-mezera"}),_(`ma-${P}75`,"měřeno"),_(`ma-${P}75 ma-mekka`,"odhad"))}}let k=F("p",{class:"ma-zdroj"},"mapa © přispěvatelé OpenStreetMap",F("span",{class:"ma-zdroj-lampy",text:" · polohy lamp jsou ilustrační"}));function z(){Ps.forEach(w=>{c[w].checked=!!s.vrstvy[w]}),h()}return o(z),z(),{tlacitko:d,panel:l,legenda:y,sloupek:v,zdroj:k,otevri:p,obnov:()=>{m="",h()}}}var Er=["mala","stredni","velka"];function Eh(i){let e=F("button",{class:"ap-uchop",type:"button","aria-label":"Zvětšit nebo zmenšit list"}),t=F("section",{class:"ap-list je-otevreny ma-list","data-zarazka":"mala","aria-label":"Čas, hledání a podrobnosti"},e),n=()=>parseFloat(getComputedStyle(t).paddingBottom)||0,s=m=>m==="mala"?(parseFloat(getComputedStyle(t).getPropertyValue("--ap-list-mala"))||148)+n():m==="stredni"?Math.min(Math.max(.52*innerHeight,430),.67*innerHeight):t.offsetHeight||innerHeight,r=()=>t.dataset.zarazka||"mala";function o(m){!Er.includes(m)||m===r()||(t.dataset.zarazka=m,m!=="velka"&&t.querySelectorAll(".ap-panel-telo").forEach(h=>{h.scrollTop=0}),i&&i(m))}let a=null,l=!1,c=!1;function d(m){a={y0:m,y:m,t:performance.now(),v:0,zaklad:s(r()),posun:0},t.classList.add("je-tazeny")}function p(m){let h=performance.now(),k=Math.max(1,h-a.t);a.v=.7*a.v+.3*(m-a.y)/k,a.y=m,a.t=h;let z=Math.max(s("mala")-24,Math.min(s("velka"),a.zaklad-(m-a.y0)));a.posun=a.zaklad-z,t.style.setProperty("--tah",a.posun.toFixed(1)+"px"),Math.abs(m-a.y0)>6&&(l=!0)}function f(){if(!a)return;let m=a.zaklad-a.posun,h=a.v,k=Er.indexOf(r()),z=Er.reduce((w,H)=>Math.abs(s(H)-m)<Math.abs(s(w)-m)?H:w);Math.abs(h)>.5&&l&&(z=Er[Math.max(0,Math.min(2,k+(h<0?1:-1)))]),a=null,t.classList.remove("je-tazeny"),t.style.setProperty("--tah","0px"),o(z)}let v=m=>m.target===e||m.target.closest&&m.target.closest(".ca-hodiny");t.addEventListener("pointerdown",m=>{if(c||m.pointerType==="touch"||m.button||!v(m))return;l=!1,d(m.clientY);let h=z=>p(z.clientY),k=()=>{removeEventListener("pointermove",h),removeEventListener("pointerup",k),removeEventListener("pointercancel",k),f()};addEventListener("pointermove",h),addEventListener("pointerup",k),addEventListener("pointercancel",k)});let y=null;t.addEventListener("touchstart",m=>{if(c||m.touches.length!==1){y=null;return}let h=m.target,k=h.closest&&h.closest(".ap-panel-telo");if(h.closest&&h.closest('[role="slider"], input, .ap-prepinac, .ap-seznam')){y=null;return}y={y:m.touches[0].clientY,x:m.touches[0].clientX,telo:k,hned:!!v(m),rozhodnuto:!1},l=!1},{passive:!0}),t.addEventListener("touchmove",m=>{if(!y)return;let h=m.touches[0].clientY,k=h-y.y,z=m.touches[0].clientX-y.x;if(!y.rozhodnuto){if(Math.abs(k)<6&&Math.abs(z)<6)return;let w=r();if(!(Math.abs(k)>Math.abs(z)&&(y.hned||w!=="velka"||k>0&&(!y.telo||y.telo.scrollTop<=0)))){y=null;return}y.rozhodnuto=!0,d(y.y)}m.cancelable&&m.preventDefault(),p(h)},{passive:!1});let _=()=>{y&&y.rozhodnuto&&f(),y=null};return t.addEventListener("touchend",_),t.addEventListener("touchcancel",_),e.addEventListener("click",()=>{if(l){l=!1;return}o(Er[(Er.indexOf(r())+1)%3])}),{el:t,uchop:e,zarazka:r,nastav:o,vyska:s,pevny:m=>{c=!!m}}}var Lx=[["naplno","Naplno","Naplno",null,"Všechno na 100 %: tak se svítí bez regulace"],["plan","Plán města","Plán","studene","Plán města: tlumí podle hodin (Plán rozvoje veřejného osvětlení města Olomouce, 11/2021)"],["provoz","Podle provozu","Provoz","teple","Podle provozu: tlumí, kdy to letošní provoz na ulici dovolí"],["rozdil","Rozdíl","Rozdíl",null,"Rozdíl: jen ulice, kde se rozpis podle provozu v nastavenou hodinu liší od plánu města"]],Dx=[["mapa","Mapa",Gt.mapa],["rozpis","Rozpis",Gt.rozpis],["model","Model",Gt.model],["mesto","Město",Gt.mestoPohled]];function wh(i){let{model:e,stav:t,nastav:n,pri:s}=i,r=F("h1",{class:"ma-znacka",text:"Světlo na míru"}),o=F("div",{class:"ap-prepinac ap-plovouci ma-rezimy",role:"group","aria-label":"Režim mapy"});Lx.forEach(([p,f,v,y,_],m)=>o.append(F("button",{type:"button","aria-pressed":"false","data-rezim":p,"data-svetlo":y,"aria-label":f,title:`${_} (klávesa ${m+1})`},F("span",{class:"ma-dlouhy",text:f}),F("span",{class:"ma-kratky",text:v})))),o.addEventListener("click",p=>{let f=p.target.closest("button");f&&n({rezim:f.dataset.rezim})});let a=F("p",{class:"ap-popisek ma-rozdil","aria-live":"polite",hidden:!0}),l=F("nav",{class:"ap-prepinac ap-plovouci ma-pohledy","aria-label":"Pohledy"});Dx.forEach(([p,f,v])=>{let y=F("button",{type:"button","aria-pressed":"false","data-pohled":p,html:v});y.append(F("span",{text:f})),l.append(y)}),l.addEventListener("click",p=>{let f=p.target.closest("button");f&&n({pohled:f.dataset.pohled})});let c="";function d(p){(!p||p.has("rezim"))&&[...o.children].forEach(_=>_.setAttribute("aria-pressed",_.dataset.rezim===t.rezim?"true":"false")),(!p||p.has("pohled"))&&[...l.children].forEach(_=>_.setAttribute("aria-pressed",_.dataset.pohled===t.pohled?"true":"false"));let f=t.rezim==="rozdil";if(a.hidden=!f,!f){c="";return}let v=[t.cas,t.den,t.sport,t.zacatek,e.verze].join("|");if(v===c)return;c=v;let y=e.rozdil(t.cas,t.den,sn(t));a.textContent=y.textObe||y.text}return s((p,f)=>d(f)),d(),{znacka:r,rezimy:o,rozdil:a,pohledy:l,obnov:()=>{c="",d()}}}function Ux(i,e){let t=[...i],n=[],s="";t.forEach((l,c)=>{for(let d of on(l))s+=d,n.push(c)});let r=e?s.indexOf(e):-1;if(r<0)return[i,"",""];let o=n[r],a=n[r+e.length-1]+1;return[t.slice(0,o).join(""),t.slice(o,a).join(""),t.slice(a).join("")]}function Th(i,e){let{model:t,nastav:n,akce:s}=e,r=F("input",{class:"ap-pole",type:"search",placeholder:"Hledat ulici","aria-label":"Hledat ulici",autocomplete:"off",autocapitalize:"off",spellcheck:"false",enterkeyhint:"search",role:"combobox","aria-expanded":"false","aria-controls":"ma-vysledky","aria-autocomplete":"list"}),o=F("button",{class:"ap-ikona ma-hledani-smazat",type:"button","aria-label":"Vymazat hledání",html:Gt.krizek,hidden:!0}),a=F("div",{class:"ap-hledani ap-plovouci"});a.insertAdjacentHTML("afterbegin",Gt.lupa),a.append(r,F("kbd",{class:"ap-klavesa",text:"/","aria-hidden":"true"}),o);let l=F("ul",{class:"ap-seznam",role:"listbox",id:"ma-vysledky","aria-label":"Nalezené ulice"}),c=F("div",{class:"ap-panel ma-vysledky",hidden:!0},l);i.append(a,c);let d=[],p=-1;function f(h){c.hidden=!h,r.setAttribute("aria-expanded",h?"true":"false"),h||r.removeAttribute("aria-activedescendant")}function v(h){p=h,[...l.children].forEach((z,w)=>{z.getAttribute("role")==="option"&&z.setAttribute("aria-selected",w===h?"true":"false")});let k=l.children[h];k&&h>=0?(r.setAttribute("aria-activedescendant",k.id),k.scrollIntoView({block:"nearest"})):r.removeAttribute("aria-activedescendant")}function y(){let h=r.value.trim(),k=on(h);if(o.hidden=!r.value,a.classList.toggle("ma-ma-text",!!r.value),l.textContent="",!k){d=[],f(!1);return}d=t.hledejVse?t.hledejVse(h,8):t.hledej(h,8).map(z=>({typ:"ulice",jmeno:z.jmeno,ulice:z,vedlejsi:z.nazevDruhu})),d.forEach((z,w)=>{let[H,L,P]=Ux(z.jmeno,k),D=F("span",{});D.append(H),L&&D.append(F("mark",{text:L})),D.append(P),l.append(F("li",{role:"option",id:"ma-vysledek-"+w,"aria-selected":"false","data-i":w},D,F("span",{class:"ap-seznam-vedlejsi",text:String(z.vedlejsi||"").split(" · ")[0]})))}),d.length||l.append(F("li",{class:"ap-seznam-prazdny",text:`Žádná ulice se nejmenuje „${h}“.`})),f(!0),v(d.length?0:-1)}function _(h){if(!h)return;if(r.value="",y(),r.blur(),!h.ulice){n({vrstvy:{mista:!0}}),s.prelet({x:h.x,y:h.y},{vzd:1600});return}n({ulice:h.ulice.klic,usek:-1,senzor:null}).has("ulice")||s.prelet(h.ulice)}r.addEventListener("input",y),r.addEventListener("focus",()=>{r.value.trim()&&y()}),r.addEventListener("keydown",h=>{if(h.key==="ArrowDown"||h.key==="ArrowUp"){if(!d.length)return;h.preventDefault(),v((p+(h.key==="ArrowDown"?1:d.length-1))%d.length)}else h.key==="Enter"?(h.preventDefault(),_(d[Math.max(0,p)])):h.key==="Escape"&&(h.stopPropagation(),c.hidden?r.value?(r.value="",y()):r.blur():f(!1))}),l.addEventListener("pointerdown",h=>h.preventDefault()),l.addEventListener("click",h=>{let k=h.target.closest("li[data-i]");k&&_(d[+k.dataset.i])}),l.addEventListener("pointermove",h=>{let k=h.target.closest("li[data-i]");k&&+k.dataset.i!==p&&v(+k.dataset.i)}),o.addEventListener("click",()=>{r.value="",y(),r.focus()}),r.addEventListener("blur",()=>setTimeout(()=>{document.activeElement!==r&&f(!1)},120)),addEventListener("pointerdown",h=>{!c.hidden&&document.activeElement!==r&&h.target instanceof Element&&!i.contains(h.target)&&f(!1)},!0);function m(h,k){r.value=h,y(),k&&r.focus()}return{zamer:()=>{r.focus(),r.select()},predvypln:m,pole:r}}var Nx=18/20,ui=i=>Math.round(i*4)/4,Fx={2026:["01-01","04-03","04-06","05-01","05-08","07-05","07-06","09-28","10-28","11-17","12-24","12-25","12-26"],2027:["01-01","03-26","03-29","05-01","05-08","07-05","07-06","09-28","10-28","11-17","12-24","12-25","12-26"]},Ah=["neděle","pondělí","úterý","středa","čtvrtek","pátek","sobota"],Ox=[["pracovni","Pracovní den","Pracovní"],["vikend","Víkend a svátek","Víkend"],["zapas","Večer zápasu","Zápas"]],Bx=[["hokej","Hokej"],["fotbal","Fotbal"]];function kh(i,{MAPA:e}){let{model:t,stav:n,nastav:s,pri:r,akce:o}=i,a=matchMedia("(prefers-reduced-motion: reduce)").matches,l=t.pravidlo.ZAPAD,c=t.pravidlo.VYCHOD+24,d=g=>t.pravidlo.sviti(g),p=g=>(g-15)/18,f=F("button",{class:"ap-ikona ap-velka ca-hraj",type:"button","aria-label":"Přehrát noc",title:"Přehrát noc (mezerník)",html:Gt.hraj}),v=F("output",{class:"ap-cislo ap-stredni ca-cas","aria-label":"Nastavený čas"}),y=F("span",{class:"ap-popisek ca-sviti"}),_=F("div",{class:"ca-osa",role:"slider",tabindex:"0","aria-label":"Čas noci","aria-valuemin":15,"aria-valuemax":33,"aria-orientation":"horizontal"}),m=F("div",{class:"ca-kolej"},F("i",{class:"ca-svit"})),h=F("i",{class:"ca-jezdec"}),k=F("i",{class:"ca-nahled"},F("b",{})),z=F("div",{class:"ca-znacky","aria-hidden":"true"});for(let g=15;g<=33;g+=3)z.append(F("i",{class:"ca-znacka"+(g===24?" ca-pulnoc":""),style:`left:${(p(g)*100).toFixed(3)}%`},F("span",{text:zt(g)})));_.append(F("div",{class:"ca-draha"},m,z,k,h)),_.style.setProperty("--od",(p(l)*100).toFixed(3)+"%"),_.style.setProperty("--do",(p(c)*100).toFixed(3)+"%");let w=F("div",{class:"ca-rada"},f,F("div",{class:"ca-hodiny"},v,y),_),H=(g,I,te)=>{let ye=F("div",{class:"ap-prepinac "+g,role:"group","aria-label":I});return te.forEach(([fe,W,R,Q])=>ye.append(F("button",{type:"button","aria-pressed":"false","data-hodnota":fe,title:Q||null,"aria-label":R?W:null},R?F("span",{class:"ca-dlouhy",text:W}):W,R?F("span",{class:"ca-kratky",text:R}):null))),ye},L=H("ap-maly ca-den","Druh dne",Ox),P=H("ap-maly ca-rychlost","Rychlost přehrávání",[[1,"1×",null,"Noc za 20 vteřin"],[2,"2×",null,"Noc za 10 vteřin"],[4,"4×",null,"Noc za 5 vteřin"]]),D=F("button",{class:"ap-tlacitko ap-male ca-dnes",type:"button",text:"Dnes večer",title:"Nastaví dnešní druh dne a čas"}),b=F("button",{class:"ap-tlacitko ap-male ca-rychlost-jedna",type:"button",title:"Rychlost přehrávání"}),M=H("ap-maly ca-sport","Zápas",Bx),C=F("output",{class:"ca-zacatek-cas"}),O=F("button",{class:"ap-ikona ap-male",type:"button","aria-label":"Začátek o půl hodiny dřív",html:Gt.minus}),N=F("button",{class:"ap-ikona ap-male",type:"button","aria-label":"Začátek o půl hodiny později",html:Gt.plus}),K=F("div",{class:"ca-zapas ap-plovouci",hidden:!0,role:"group","aria-label":"Večer zápasu"},M,F("div",{class:"ca-zacatek"},F("span",{class:"ap-popisek",text:"začátek"}),O,C,N)),ue=F("div",{class:"ca-volby"},F("div",{class:"ca-den-obal"},L,K),P,b,D),G=F("button",{class:"ca-ted ap-plovouci",type:"button",hidden:!0,title:"Přeletět k senzoru"}),$=F("p",{class:"ap-ctecka","aria-live":"polite"});w.append($);let B=n.cas,Ue=0,re=0,Ce=null,Be=!1,nt=0,pe=!1,Ae=!1;function we(g,I){Ae=!0,s({cas:ui(g),...I}),Ae=!1}function De(){_.style.setProperty("--p",(Math.max(0,Math.min(1,p(B)))*100).toFixed(3)+"%")}function Ge(){!Ue&&(n.hraje||Ce)&&(re=performance.now(),Ue=requestAnimationFrame(Ke))}function Ke(g){Ue=0;let I=Math.min(.1,(g-re)/1e3);if(re=g,Ce){Ce.t+=I;let te=Math.min(1,Ce.t/Ce.T),ye=1-Math.pow(1-te,3);B=Ce.od+(Ce.k-Ce.od)*ye,we(B),te>=1&&(B=Ce.k,Ce=null)}else if(n.hraje){B+=I*Nx*(Be?.5:n.rychlost);let te=Be?c+.5:33;B>=te?(B=te,we(B,{hraje:!1}),Be&&(nt=setTimeout(()=>{nt=0,Be=!1,Ve(yn.cas,2.6)},1300))):we(B)}De(),Ge()}function Ve(g,I=.35){if(g=Math.max(15,Math.min(33,ui(g))),a||!I){B=g,Ce=null,we(g),De();return}Ce={od:B,k:g,t:0,T:I},Ge()}function it(){if(n.hraje){s({hraje:!1});return}Ce=null,B>=33-.01&&(B=15,we(B)),s({hraje:!0})}function je(g){Ce=null,B=Math.max(15,Math.min(33,ui(B)+g)),we(B,{hraje:!1}),De()}function $e(){a||(Be=!0,B=l,we(B,{hraje:!0}),De())}function j(g){return!Be&&!nt?!1:(clearTimeout(nt),nt=0,Be=!1,!g&&n.hraje&&s({hraje:!1}),!0)}let _t=g=>{let I=m.getBoundingClientRect();return 15+Math.max(0,Math.min(1,(g.clientX-I.left)/I.width))*18};_.addEventListener("pointerdown",g=>{if(!g.button){g.preventDefault(),_.classList.add("ca-ukazatelem"),_.focus({preventScroll:!0});try{_.setPointerCapture(g.pointerId)}catch{}pe=!0,_.classList.add("je-tazena"),Ce=null,B=_t(g),we(B,{hraje:!1}),De()}}),_.addEventListener("pointermove",g=>{if(pe){B=_t(g),we(B),De();return}if(g.pointerType!=="mouse")return;let I=ui(_t(g));k.style.left=(p(I)*100).toFixed(3)+"%",k.firstChild.textContent=zt(I),_.classList.add("je-nahled")});let ie=()=>{pe&&(pe=!1,_.classList.remove("je-tazena"),B=ui(B),De())};_.addEventListener("pointerup",ie),_.addEventListener("pointercancel",ie),_.addEventListener("pointerleave",()=>_.classList.remove("je-nahled")),_.addEventListener("blur",()=>_.classList.remove("ca-ukazatelem")),_.addEventListener("keydown",g=>{_.classList.remove("ca-ukazatelem"),g.key==="Home"?(g.preventDefault(),Ve(15,0),s({hraje:!1})):g.key==="End"?(g.preventDefault(),Ve(33,0),s({hraje:!1})):(g.key==="PageUp"||g.key==="PageDown")&&(g.preventDefault(),je(g.key==="PageUp"?1:-1))}),f.addEventListener("click",it),L.addEventListener("click",g=>{let I=g.target.closest("button");I&&s({den:I.dataset.hodnota})}),M.addEventListener("click",g=>{let I=g.target.closest("button");I&&s({sport:I.dataset.hodnota})}),P.addEventListener("click",g=>{let I=g.target.closest("button");I&&s({rychlost:+I.dataset.hodnota})}),b.addEventListener("click",()=>s({rychlost:n.rychlost===1?2:n.rychlost===2?4:1})),O.addEventListener("click",()=>s({zacatek:n.zacatek-.5})),N.addEventListener("click",()=>s({zacatek:n.zacatek+.5})),D.addEventListener("click",()=>{let g=new Date,I=g.getHours()+g.getMinutes()/60,te=String(g.getMonth()+1).padStart(2,"0")+"-"+String(g.getDate()).padStart(2,"0"),ye=(Fx[g.getFullYear()]||[]).includes(te),fe=g.getDay()===0||g.getDay()===6,W=d(I)?Math.floor(I*4)/4:19;W<15&&(W+=24),s({den:fe||ye?"vikend":"pracovni",hraje:!1}),Ve(W,.6),$.textContent=`Dnes je ${Ah[g.getDay()]} ${Ns(g)}${ye?", státní svátek":fe?", víkend":", pracovní den"}. Čas ${zt(W)}.`,D.title=`${Ah[g.getDay()]} ${Ns(g)}${ye?" · státní svátek":""}`,me()});let be=(g,I)=>[...g.children].forEach(te=>te.setAttribute("aria-pressed",String(te.dataset.hodnota)===String(I)?"true":"false"));function ze(g){if(!g||g.has("cas")){let I=n.cas,te=d(I);v.textContent=zt(I),y.textContent=te?"lampy svítí"+At+ss(l,c):I<l?"lampy se rozsvítí"+At+mi(l):"lampy zhasly"+At+mi(c),w.classList.toggle("ca-den-je",!te),_.setAttribute("aria-valuenow",I),_.setAttribute("aria-valuetext",zt(I)+(te?", lampy svítí":", lampy nesvítí"))}(!g||g.has("hraje"))&&(f.innerHTML=n.hraje?Gt.stuj:Gt.hraj,f.setAttribute("aria-label",n.hraje?"Zastavit":"Přehrát noc"),f.title=(n.hraje?"Zastavit":"Přehrát noc")+" (mezerník)",w.classList.toggle("ca-hraje",n.hraje)),(!g||g.has("den"))&&(be(L,n.den),K.hidden=n.den!=="zapas"),(!g||g.has("sport"))&&be(M,n.sport),(!g||g.has("zacatek"))&&(C.textContent=zt(n.zacatek),O.disabled=n.zacatek<=12,N.disabled=n.zacatek>=22),(!g||g.has("rychlost"))&&(be(P,n.rychlost),b.textContent=n.rychlost+"×",b.setAttribute("aria-label","Rychlost přehrávání "+n.rychlost+"×, změnit")),(!g||g.has("rezim"))&&(_.dataset.rezim=n.rezim)}r((g,I)=>{!Ae&&(Be||nt)&&["cas","den","rezim","ulice","usek","pohled"].some(te=>I.has(te))&&(clearTimeout(nt),nt=0,Be=!1),I.has("cas")&&!Ae&&!pe&&(B=g.cas,Ce=null,De()),I.has("hraje")&&(g.hraje?Ge():!Ce&&!pe&&(B=ui(B),De())),ze(I)}),ze(),De();let _e=0;function me(){!/^https?:$/.test(location.protocol)||Date.now()-_e<5*60*1e3||(_e=Date.now(),fetch("/api/ted").then(g=>g.ok?g.json():null).then(g=>{let I=g&&g.konec_utc?(Date.now()-Date.parse(g.konec_utc))/6e4:1/0;if(!g||!isFinite(g.aut)||g.aut<0||!(I>=0&&I<90)){G.hidden=!0;return}G.textContent=`17. listopadu u fakulty · posledních ${g.okno_min||15}${At}minut: ${Je(Math.round(g.aut))}${At}aut`,G.hidden=!1}).catch(()=>{G.hidden=!0}))}return G.addEventListener("click",()=>{let g=e.mista&&e.mista["Senzor 17. listopadu"];g&&o.prelet({x:g[0],y:g[1]},{vzd:1300})}),me(),{rada:w,volby:ue,ted:G,osa:_,hraj:f,prepni:it,posun:je,naCas:Ve,uvod:$e,ukonciUvod:j,tok:()=>n.hraje||pe||Ce?B:null}}var Jr=344,Qr=112,qc=12,zh=Array.from({length:24},(i,e)=>(e+qc)%24),Vx="http://www.w3.org/2000/svg",wr=(i,e)=>{let t=document.createElementNS(Vx,i);return Object.entries(e||{}).forEach(([n,s])=>t.setAttribute(n,s)),t};function Ch(i){let e=`M${i[0][0].toFixed(1)},${i[0][1].toFixed(1)}`;for(let t=0;t<i.length-1;t++){let n=i[Math.max(0,t-1)],s=i[t],r=i[t+1],o=i[Math.min(i.length-1,t+2)];e+=`C${(s[0]+(r[0]-n[0])/6).toFixed(1)},${(s[1]+(r[1]-n[1])/6).toFixed(1)} ${(r[0]-(o[0]-s[0])/6).toFixed(1)},${(r[1]-(o[1]-s[1])/6).toFixed(1)} ${r[0].toFixed(1)},${r[1].toFixed(1)}`}return e}function Rh(i,e){let{model:t,stav:n,nastav:s,pri:r}=e,o=y=>t.pravidlo.sviti(y),a=null,l="",c=null;function d(y,_){let m=F("div",{class:"ap-rozpis-pruh"+(_?" ap-studene":"")});return zh.forEach(h=>m.append(F("i",{style:`--v:${o(h)||o(h+.99)?y[h]/100:0}`}))),m}function p(y,_){let m=Math.max(1,...y.hod,...y.hodPracovni||[])*1.08,h=L=>Qr-4-L/m*(Qr-12),k=L=>zh.map((P,D)=>[(D+.5)*Jr/24,h(L[P])]),z=wr("svg",{viewBox:`0 0 ${Jr} ${Qr}`,class:"ma-dj-graf",role:"img","aria-label":"Auta za hodinu během dne"}),w=t.hranice(a);[[w.vysoka,"vysoká"],[w.nizka,"nízká"]].forEach(([L,P])=>{if(L>m)return;z.append(wr("line",{class:"ma-dj-hranice",x1:0,x2:Jr,y1:h(L).toFixed(1),y2:h(L).toFixed(1)}));let D=wr("text",{class:"ma-dj-osa",x:Jr,y:(h(L)-4).toFixed(1),"text-anchor":"end"});D.textContent=P+" intenzita",z.append(D)}),n.den==="vikend"&&y.hodPracovni&&z.append(wr("path",{class:"ma-dj-pracovni",d:Ch(k(y.hodPracovni))}));let H=Ch(k(y.hod));return z.append(wr("path",{class:"ma-dj-plocha",d:H+`L${Jr},${Qr}L0,${Qr}Z`}),wr("path",{class:"ma-dj-krivka"+(_?" ma-dj-odhad":""),d:H})),z}function f(){let y=Bs(t,n);if(a=y&&y.ulice,i.textContent="",c=null,!a)return;let _=t.rozpisUlice(a,n.den,sn(n)),m=a.texty,h=F("button",{class:"ap-ikona ap-kulata",type:"button","aria-label":"Zavřít detail ulice",title:"Zavřít (Esc)",html:Gt.krizek,onclick:()=>s({ulice:null,usek:-1})}),k=F("div",{class:"ap-panel-hlava"},F("div",{},F("h2",{class:"ap-nadpis ap-velky",tabindex:"-1",text:y.nadpis||a.jmeno}),F("p",{class:"ap-podnadpis",text:y.popis||m.popis})),h),[z,w]=m.aut.split(", "),H=F("div",{class:"ap-sekce"},F("p",{class:"ap-cislo"+(a.odhad?" ap-odhad":""),text:z}),w?F("p",{class:"ma-dj-pasmo",text:w}):null,F("p",{class:"ma-dj-jednotka",text:"aut za pracovní den"}),F("p",{class:"ap-popisek ma-dj-zdroj"},F("i",{class:"ap-cara"+(a.odhad?" ap-prerusovana":"")})," "+m.zdroj+(m.podleUseku?" · "+m.podleUseku:"")));c=F("i",{class:"ma-dj-cas"});let L=F("div",{class:"ma-dj-osy","aria-hidden":"true"},...[12,18,0,6].map(b=>F("span",{text:zt(b),style:`left:${(b-qc+24)%24/24*100}%`}))),P=F("div",{class:"ma-dj-grafy"},p(_,a.odhad),F("p",{class:"ap-popisek ap-studene",text:"plán města"}),d(_.plan,!0),F("p",{class:"ap-popisek ap-teple",text:"podle provozu"}),d(_.provoz,!1),L,c),D=t.veta(a,n.den,sn(n));i.append(k,F("div",{class:"ap-panel-telo"},H,F("div",{class:"ap-sekce"},F("h3",{class:"ap-sekce-nadpis",text:n.den==="vikend"?"Víkend po hodinách":"Den po hodinách"}),P,D?F("p",{class:"ma-dj-veta",text:D}):null,_.vikendText?F("p",{class:"ap-popisek",text:_.vikendText}):null,_.zapasText?F("p",{class:"ap-popisek",text:_.zapasText}):null))),v()}function v(){c&&(c.style.left=((hi(n.cas)-qc+24)%24/24*100).toFixed(2)+"%")}return r((y,_)=>{let m=[y.ulice,y.usek,y.den,y.sport,y.zacatek,t.verze].join("|");m!==l?(l=m,f()):_.has("cas")&&v()}),l=[n.ulice,n.usek,n.den,n.sport,n.zacatek,t.verze].join("|"),f(),{obnov:f}}var Tr=i=>`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${i}</svg>`,As={krizek:Tr('<path d="M7 7l10 10M17 7L7 17"/>'),odkaz:Tr('<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>'),fajfka:Tr('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),tisk:Tr('<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>'),stahnout:Tr('<path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/>'),spendlik:Tr('<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>')},Hx=Array.from({length:24},(i,e)=>(e+12)%24),Gx=[0,.25,.5,.75,1].map(i=>[i,zt(12+24*i)]),jx=[0,.25,.5,.75].map(i=>[i,zt(24*i)]),Wx={pracovni:"pracovní den",vikend:"víkend a svátek",zapas:"večer zápasu"},$c=(i,e,t)=>Math.max(e,Math.min(t,i));function Le(i,e,...t){let n=document.createElement(i);for(let[s,r]of Object.entries(e||{}))r==null||r===!1||(s==="text"?n.textContent=r:s==="html"?n.innerHTML=r:s.startsWith("on")?n.addEventListener(s.slice(2),r):n.setAttribute(s,r===!0?"":r));for(let s of t)s!=null&&s!==!1&&n.append(s);return n}function Ar(i,e){let t=String(i).trim().replace("#",""),n=parseInt(t.length===3?t.split("").map(s=>s+s).join(""):t,16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${e})`}function Ph(i,e){let{model:t,stav:n,nastav:s,pri:r,akce:o}=e,a=matchMedia("(prefers-reduced-motion: reduce)"),l=Le("h2",{class:"ap-nadpis ap-velky de-nadpis",tabindex:"-1"}),c=Le("p",{class:"ap-podnadpis de-popis"}),d=Le("div",{class:"de-hlava-text"},l,c),p=Le("button",{class:"ap-ikona ap-kulata",type:"button","aria-label":"Zavřít detail",title:"Zavřít (Esc)",html:As.krizek,onclick:()=>s({ulice:null,usek:-1})}),f=Le("div",{class:"ap-panel-hlava de-hlava"},d,p),v=Le("div",{class:"de-obsah"}),y=Le("div",{class:"ap-panel-telo de-telo"},v),_=Le("span",{text:"Odkaz"}),m=Le("button",{class:"ap-tlacitko ap-tiche de-odkaz",type:"button",html:As.odkaz,title:"Zkopírovat odkaz na tuhle ulici",onclick:A},_),h=Le("button",{class:"ap-ikona de-tisk",type:"button","aria-label":"Vytisknout",title:"Vytisknout na A4",html:As.tisk,onclick:()=>window.print()}),k=Le("button",{class:"ap-tlacitko de-csv",type:"button",html:As.stahnout,title:"Stáhnout rozpis téhle ulice (CSV pro Excel)",onclick:g},Le("span",{text:"Rozpis CSV"})),z=Le("p",{class:"ap-ctecka",role:"status"}),w=Le("div",{class:"ap-panel-pata de-pata"},m,Le("span",{class:"de-mezera"}),h,k,z);i.classList.add("de-detail");let H=!1;y.addEventListener("scroll",()=>{let W=y.scrollTop>2;W!==H&&(H=W,f.classList.toggle("je-odrolovano",W))},{passive:!0}),i.replaceChildren(f,y,w);let L=null,P=null,D=null,b=null,M=null,C=null,O=!1,N=!0,K=!1,ue=null,G=null,$=null,B={};function Ue(W,R,Q){P=W,D=W.ulice;let oe=n.den,X=sn(n);l.textContent=W.nadpis,l.title=W.nadpis,l.classList.toggle("de-velke",!!D.bezJmena),c.textContent=W.popis;for(let Se of Object.keys(B))delete B[Se];C=null,M=null,ue=null,G=null,$=null,d.querySelector(".de-tisk-hlava")?.remove(),d.prepend(re(W,oe));let ge=[];W.dalnice?(b=null,ge.push(Le("section",{class:"ap-sekce de-hlavni"},Le("p",{class:"de-veta de-dalnice",text:W.dalnice})))):(b=t.rozpisUlice(D,oe,X),ge.push(Be(W,oe,X),we(oe),_t(),ie(oe,X),be(),ze())),ge.push(Ce()),v.replaceChildren(...ge),h.hidden=!!W.dalnice,k.hidden=!!W.dalnice,w.hidden=!1,Q&&(y.scrollTop=0),R&&!a.matches&&[v,d].forEach(Se=>Se.animate([{opacity:0},{opacity:1}],{duration:150,easing:"ease-out"})),C&&it()}function re(W,R){return Le("p",{class:"de-jen-tisk de-tisk-hlava"},Le("span",{text:"Světlo na míru · rozpis lamp"}),Le("span",{text:W.dalnice?"":"rozpis pro: "+Wx[R]+(R==="zapas"?" ("+(n.sport==="fotbal"?"fotbal":"hokej")+", začátek "+zt(n.zacatek)+")":"")}))}function Ce(){return Le("div",{class:"de-jen-tisk de-tisk-pata"},Le("p",{text:"Návrh pro město, lampy neřídí. Rozpis spočítaný z provozu je podklad pro rozhodnutí, ne řízení osvětlení."}),Le("p",{text:"Světlo na míru, Hackathon Olomouckého kraje 2026 · vytištěno "+Ns(new Date)}),Le("p",{class:"de-tisk-adresa",text:location.href.split("#")[0]+ts()}))}function Be(W,R,Q){let oe=D.texty,X,ge;if(D.odhad){let[J,Ee]=oe.aut.split(", "),xe=J.indexOf(At);X=Le("p",{class:"ap-cislo ap-odhad de-cislo"},Le("span",{class:"de-asi",text:J.slice(0,xe)+At}),J.slice(xe+1)),ge=[Ee?Le("span",{class:"ap-bez-zalomeni",text:Ee}):null,(Ee?" ":"")+"aut za pracovní den"]}else X=Le("p",{class:"ap-cislo de-cislo",text:oe.cislo}),ge=["aut za pracovní den"];let Se=[oe.smer,oe.podleUseku].filter(Boolean),de=Le("p",{class:"de-jednotka"},...ge,Se.length?Le("span",{class:"de-upresneni",text:Se.join(" · ")}):null),Pe=Le("p",{class:"ap-popisek de-zdroj"},Le("span",{class:"ap-cara ap-teple"+(D.odhad?" ap-prerusovana":""),"aria-hidden":"true"}),Le("span",{text:nt()})),We=W.poznamka?Le("p",{class:"de-poznamka",text:W.poznamka}):null,Ne=Le("div",{class:"de-pas"}),ht=Le("div",{class:"de-ryska"}),Y=(J,Ee,xe,Re)=>Le("div",{class:"de-pruh-radek"},Le("span",{class:"de-pruh-nazev "+Ee,text:J}),pe(xe,Re)),Fe=Le("div",{class:"de-osa","aria-hidden":"true"},...Gx.map(([J,Ee])=>Le("span",{style:"--x:"+J,text:Ee}))),Z=Le("div",{class:"de-rozpis",role:"slider",tabindex:"0","aria-label":"Rozpis lamp přes noc; posunem měníte čas","aria-valuemin":15,"aria-valuemax":33,"aria-orientation":"horizontal"},Y("plán města","ap-studene",b.plan,!0),Y("podle provozu","ap-jadro",b.provoz,!1),Fe,Le("div",{class:"de-ryska-pas","aria-hidden":"true"},ht));Ne.append(Z),Ae(Z),B.ryska=ht,B.rozpis=Z;let le=Le("p",{class:"de-veta",text:t.veta(D,R,Q)}),Me=[R==="vikend"?"víkend a svátek":null,b.vikendText].filter(Boolean).join(" · "),he=b.zapas&&Q?t.zapasInfo(Q.sport,Q.zacatek):null,Xe=Me?Le("p",{class:"ap-popisek de-den",text:Me}):he?Le("div",{class:"de-den de-zapas"},he.zmereno?Le("p",{text:he.zmereno}):null,Le("p",{text:he.navrh})):null;B.procNadpis=Le("h3",{class:"ap-sekce-nadpis de-proc-nadpis"}),B.procNadpisTisk=Le("h3",{class:"ap-sekce-nadpis de-jen-tisk"}),B.procText=Le("p",{class:"de-proc-text"}),B.procKapacita=Le("p",{class:"ap-popisek de-proc-kapacita"});let st=Le("div",{class:"de-proc"},B.procNadpis,B.procNadpisTisk,B.procText,B.procKapacita);return Le("section",{class:"ap-sekce de-hlavni"},Le("div",{class:"de-cislo-radek"},X,de),Pe,We,Ne,le,Xe,st)}function nt(){let W=D.texty;if(D.zdroj!==1)return W.zdroj;let R=t.nejblizsiSenzory(t.uliceZUseku(D.hlavni),10).find(oe=>oe.typ==="senzor"&&Ot(oe.aut)===Ot(D.aut));if(!R)return W.zdroj;let Q=R.text.vzdalenost==="přímo u ulice"?"přímo u ulice":R.text.vzdalenost+At+"odsud";return"měří městský senzor "+R.text.nazev+", "+Q}function pe(W,R){let Q=t.pravidlo,oe=Q.ZAPAD,X=Q.VYCHOD,ge=Le("div",{class:"ap-rozpis-pruh de-pruh"+(R?" ap-studene":""),"aria-hidden":"true"});for(let Se of Hx){let de=Se===Math.floor(oe)?oe-Se:0,Pe=Se===Math.floor(X)?X-Se:1,We=Q.sviti(Se+de+.001)||Q.sviti(Se+Pe-.001),Ne=Le("i");We&&(Ne.style.setProperty("--v",W[Se]/100),Ne.dataset.v=W[Se],de>0&&Ne.style.setProperty("--od",de),Pe<1&&Ne.style.setProperty("--do",Pe)),ge.append(Ne)}return ge}function Ae(W){let R=null,Q=X=>{let ge=W.querySelector(".de-pruh").getBoundingClientRect(),Se=(X.clientX-ge.left)/(ge.width||1);return $c(Math.round((12+24*Se)*4)/4,15,33)};W.addEventListener("pointerdown",X=>{if(!X.button){R=X.pointerId;try{W.setPointerCapture(X.pointerId)}catch{}W.classList.add("je-tazeny"),s({cas:Q(X),hraje:!1})}}),W.addEventListener("pointermove",X=>{R===X.pointerId&&s({cas:Q(X)})});let oe=X=>{R===X.pointerId&&(R=null,W.classList.remove("je-tazeny"))};W.addEventListener("pointerup",oe),W.addEventListener("pointercancel",oe),W.addEventListener("keydown",X=>{if(X.ctrlKey||X.metaKey||X.altKey)return;let ge={ArrowLeft:-.25,ArrowDown:-.25,ArrowRight:.25,ArrowUp:.25,PageDown:-1,PageUp:1}[X.key],Se=null;ge!==void 0?Se=n.cas+(X.shiftKey&&Math.abs(ge)<1?ge*4:ge):X.key==="Home"?Se=15:X.key==="End"&&(Se=33),Se!==null&&(X.preventDefault(),s({cas:$c(Math.round(Se*4)/4,15,33),hraje:!1}))})}function we(W){M={hod:b.hod,pracovni:W==="vikend"?b.hodPracovni:null,pasmo:t.hodinyPasmo(D,W),hranice:t.hranice(D)};let R=Le("canvas",{class:"de-platno","aria-hidden":"true"}),Q=Le("div",{class:"de-graf-ted","aria-hidden":"true"}),oe=Le("div",{class:"de-graf-bod","aria-hidden":"true"}),X=Le("div",{class:"de-graf-najeti","aria-hidden":"true"}),ge=Le("div",{class:"de-graf-popisky","aria-hidden":"true"}),Se=Le("div",{class:"de-graf",tabindex:"0",role:"group","aria-roledescription":"graf","aria-label":"Auta za hodinu během "+(W==="vikend"?"víkendu":"pracovního dne")+". Šipkami vlevo a vpravo projdete hodiny."},R,ge,Q,oe,X),de=Le("p",{class:"de-cteni"}),Pe=Le("div",{class:"de-graf-osa","aria-hidden":"true"},...jx.map(([Ne,ht])=>Le("span",{style:"--x:"+Ne,text:ht}))),We=[D.odhad?"přerušovaně odhad, plocha kolem pásmo 25–75 %":null,W==="vikend"?"slabá čára: pracovní den":null,"čárkovaně hranice intenzity ("+De()+")"].filter(Boolean).join(" · ");return C={platno:R,plocha:Se,ted:Q,bod:oe,najeti:X,cteni:de,popisky:ge,W:0,H:0,ymax:1},je(Se),Le("section",{class:"ap-sekce de-graf-sekce"},Le("div",{class:"de-graf-hlava"},Le("h3",{class:"ap-sekce-nadpis",text:"Auta po hodinách"}),de),Se,Pe,Le("p",{class:"ap-popisek de-legenda",text:We}))}let De=()=>{let W=t.pravidlo,R=t.useky[D.hlavni];return(W.norma&&R.vice?"35 a 65":"15 a 45")+At+"% kapacity"},Ge=(W,R)=>W[(R%24+24)%24];function Ke(W,R){let Q=Math.floor(R),oe=R-Q,X=(Ge(W,Q-1)+Ge(W,Q))/2,ge=(Ge(W,Q)+Ge(W,Q+1))/2;return(1-oe)*(1-oe)*X+2*oe*(1-oe)*Ge(W,Q)+oe*oe*ge}function Ve(W,R,Q,oe,X){let ge=de=>[Q(de+.5),oe(Ge(R,de))],Se=de=>{let[Pe,We]=ge(de-1),[Ne,ht]=ge(de);return[(Pe+Ne)/2,(We+ht)/2]};if(X){let[de,Pe]=Se(24);W.lineTo(de,Pe);for(let We=23;We>=0;We--){let[Ne,ht]=ge(We),[Y,Fe]=Se(We);W.quadraticCurveTo(Ne,ht,Y,Fe)}}else{let[de,Pe]=Se(0);W.moveTo(de,Pe);for(let We=0;We<24;We++){let[Ne,ht]=ge(We),[Y,Fe]=Se(We+1);W.quadraticCurveTo(Ne,ht,Y,Fe)}}}function it(){if(!C||!M)return;let{platno:W,plocha:R,popisky:Q}=C,oe=R.offsetWidth,X=R.offsetHeight;if(!oe||!X)return;let ge=R.getBoundingClientRect(),Se=ge.width/oe*Math.min(2,devicePixelRatio||1);W.width=Math.round(oe*Se),W.height=Math.round(X*Se);let de=W.getContext("2d");de.setTransform(Se,0,0,Se,0,0),de.clearRect(0,0,oe,X);let Pe=getComputedStyle(i),We=yt=>Pe.getPropertyValue(yt).trim(),Ne=We("--svetlo"),ht=We("--svetlo-jadro"),Y=We("--plan"),Fe=We("--plan-tlumena"),{hod:Z,pracovni:le,pasmo:Me,hranice:he}=M,Xe=Math.max(...Z,...Me?Me.do:[],...le||[],he.nizka)*1.15||1,st=4,J=1,Ee=yt=>yt/24*oe,xe=yt=>X-J-yt/Xe*(X-st-J);C.W=oe,C.H=X,C.Y=xe,de.save(),de.strokeStyle=Fe,de.lineWidth=1,de.setLineDash([3,3]),[["nizka",he.nizka],["vysoka",he.vysoka]].filter(([,yt])=>yt<Xe).forEach(([,yt])=>{let Ft=Math.round(xe(yt))+.5;de.beginPath(),de.moveTo(0,Ft),de.lineTo(oe,Ft),de.stroke()}),de.restore();let ut=xe(he.nizka),mt=he.vysoka<Xe?xe(he.vysoka):null,tt=[];mt!==null&&mt>13&&tt.push(["vysoká",mt,"de-nad"]),ut>13&&(mt===null||ut-mt>15)&&tt.push(["střední",ut,"de-nad"]),X-ut>14&&tt.push(["nízká",ut,"de-pod"]),Q.replaceChildren(...tt.map(([yt,Ft,en])=>Le("span",{class:en,style:"top:"+Ft.toFixed(1)+"px",text:yt}))),Me&&(de.beginPath(),Ve(de,Me.do,Ee,xe,!1),Ve(de,Me.od,Ee,xe,!0),de.closePath(),de.fillStyle=Ar(Ne,.13),de.fill()),le&&(de.save(),de.beginPath(),Ve(de,le,Ee,xe,!1),de.strokeStyle=Ar(Y,.35),de.lineWidth=1,de.stroke(),de.restore());let Lt=Math.max(...Z),Kt=de.createLinearGradient(0,xe(Lt),0,X);Kt.addColorStop(0,Ar(Ne,.42)),Kt.addColorStop(.55,Ar(Ne,.12)),Kt.addColorStop(1,Ar(Ne,.02)),de.beginPath(),Ve(de,Z,Ee,xe,!1),de.lineTo(oe,X),de.lineTo(0,X),de.closePath(),de.fillStyle=Kt,de.fill(),de.save(),de.beginPath(),Ve(de,Z,Ee,xe,!1),de.strokeStyle=ht,de.lineWidth=1.5,de.lineJoin="round",de.shadowColor=Ar(Ne,.85),de.shadowBlur=8,D.odhad&&de.setLineDash([5,4]),de.stroke(),de.restore(),C.ymax=Xe,_e()}function je(W){let R=null,Q=X=>{let ge=W.getBoundingClientRect();return $c(Math.floor((X.clientX-ge.left)/(ge.width||1)*24),0,23)};W.addEventListener("pointermove",X=>{(X.pointerType==="mouse"||R===X.pointerId)&&$e(Q(X))}),W.addEventListener("pointerdown",X=>{X.pointerType!=="mouse"&&(R=X.pointerId,$e(Q(X)))});let oe=X=>{R===X.pointerId&&(R=null,$e(null))};W.addEventListener("pointerup",oe),W.addEventListener("pointercancel",oe),W.addEventListener("pointerleave",X=>{X.pointerType==="mouse"&&$e(null)}),W.addEventListener("keydown",X=>{if(X.ctrlKey||X.metaKey||X.altKey)return;let ge=$===null?Math.floor((n.cas%24+24)%24):$,Se={ArrowLeft:ge-1,ArrowRight:ge+1,Home:0,End:23}[X.key];Se!==void 0&&(X.preventDefault(),$e((Se%24+24)%24))}),W.addEventListener("focus",()=>C&&C.cteni.setAttribute("aria-live","polite")),W.addEventListener("blur",()=>{C&&C.cteni.removeAttribute("aria-live"),$e(null)})}function $e(W){C&&($=W,C.najeti.classList.toggle("je-videt",W!==null),W!==null&&(C.najeti.style.transform="translateX("+((W+.5)/24*C.W).toFixed(1)+"px)"),C.cteni.textContent=j(W===null?Math.floor((n.cas%24+24)%24):W))}function j(W){if(!M)return"";let R=M.hod[W],Q=M.pasmo;return zt(W)+" · "+(Q?"asi"+At+Ot(R)+At+"aut ("+fi(Q.od[W],Q.do[W])+")":Ot(R)+At+"aut")}function _t(){let R=t.prepnuti(b.provoz).map(Q=>{let oe=zt(Q.cas),X=Q.text.startsWith(oe)?Q.text.slice(oe.length).trim():Q.text;return{li:Le("li",{class:"ap-radek"},Le("span",{class:"de-prepnuti-cas",text:oe}),Le("span",{text:X})),cas:Q.cas}});return B.prepnuti=R,Le("section",{class:"ap-sekce"},Le("h3",{class:"ap-sekce-nadpis",text:"Časy přepnutí"}),Le("ul",{class:"ap-skupina de-prepnuti","aria-label":"Časy přepnutí podle provozu",style:"--radku:"+Math.ceil(R.length/2)},...R.map(Q=>Q.li)),Le("p",{class:"ap-popisek de-pod-skupinou",text:"podle provozu, tak jak by se nahrály do lampy"}))}function ie(W,R){let Q=t.energieRoku(D),oe=[Le("h3",{class:"ap-sekce-nadpis",text:"Energie za rok"})];if(Q.plan<.05&&Q.provoz<.05?oe.push(Le("p",{class:"de-energie-veta",text:Q.text})):oe.push(Le("div",{class:"de-dve"},Le("div",{},Le("p",{class:"ap-cislo ap-maly ap-studene",text:dn(Q.plan,1)}),Le("p",{class:"ap-popisek",text:"plán města"})),Le("div",{},Le("p",{class:"ap-cislo ap-maly ap-jadro",text:dn(Q.provoz,1)}),Le("p",{class:"ap-popisek",text:"podle provozu"})))),oe.push(Le("p",{class:"ap-popisek de-pod-energii",text:"proti svícení naplno · "+Fo(Q.hodin)+" svícení za rok, pracovní dny i víkendy"})),W==="vikend"||W==="zapas"&&b.zapas){let X=t.energieNoci(D,W,R);oe.push(Le("p",{class:"de-noc"},Le("span",{class:"de-noc-nazev",text:W==="vikend"?"Jedna víkendová noc: ":"Večer zápasu: "}),X.text+(W==="zapas"?". Večery zápasů v ročním součtu nejsou.":".")))}return Le("section",{class:"ap-sekce de-energie"},...oe)}function be(){let W=t.jistotaText(D),R=t.nejblizsiSenzory(D,3),Q=[];return W&&Q.push(Le("h3",{class:"ap-sekce-nadpis",text:"Jak jisté to je"}),Le("p",{class:"de-jistota",text:W.charAt(0).toUpperCase()+W.slice(1)+"."})),Q.push(Le("h3",{class:"ap-sekce-nadpis de-senzory-nadpis"+(W?" de-druhy-nadpis":""),text:"Nejbližší měření"}),Le("ul",{class:"ap-skupina de-senzory"},...R.map(oe=>Le("li",{},Le("button",{class:"de-senzor",type:"button",title:"Ukázat na mapě",html:As.spendlik,onclick:()=>{o.prelet({x:oe.x,y:oe.y}),s({senzor:oe.id})}},Le("span",{class:"de-senzor-nazev",text:oe.text.nazev}),Le("span",{class:"de-senzor-udaj",text:oe.text.vzdalenost+" · "+oe.text.aut})))))),Le("section",{class:"ap-sekce de-jistota-sekce"},...Q)}function ze(){let W=t.texty,R=(Q,...oe)=>Le("details",{class:"ap-rozklik"},Le("summary",{text:Q}),...oe);return Le("section",{class:"ap-sekce de-rozkliky"},R("Co pravidlo nebere v úvahu",Le("ul",{class:"de-nebere"},...W.nebere.map(Q=>Le("li",{text:Q})))),D.texty.siroke?R("Širší pásmo odhadu",Le("p",{text:"Pásmo 10–90"+At+"%: "+D.texty.siroke+At+"aut za pracovní den. Užší pásmo 25–75"+At+"% je u čísla nahoře."})):null,R("Kolik je tu lamp",Le("p",{text:W.pasport})),W.plan?R("Odkud je plán města",Le("p",{text:W.plan})):null)}function _e(){if(!P||P.dalnice||!B.ryska)return;let W=n.cas,R=(W%24+24)%24,Q=Math.floor(R);if(B.ryska.style.transform="translateX("+((W-12)/24*100).toFixed(3)+"%)",C&&C.W){let de=R/24*C.W,Pe=C.Y(Ke(M.hod,R-.5<0?R-.5+24:R-.5));C.ted.style.transform="translateX("+de.toFixed(1)+"px)",C.bod.style.transform="translate("+de.toFixed(1)+"px,"+Pe.toFixed(1)+"px)"}let oe=t.pravidlo.sviti(R),X=Math.round(W*4);X!==G&&(G=X,B.rozpis.setAttribute("aria-valuenow",X/4),B.rozpis.setAttribute("aria-valuetext",zt(X/4)+(oe?", plán města "+tn(b.plan[Q])+", podle provozu "+tn(b.provoz[Q]):", lampy nesvítí")));let ge=oe?"h"+Q:"q"+X;if(ge===ue)return;ue=ge;let Se=t.proc(D,W,n.den,sn(n));if(B.procNadpis.textContent=oe?"Proč teď "+tn(Se.vykon):"Proč teď nesvítí",B.procNadpisTisk.textContent=oe?"Výkon "+mi(Q)+": "+tn(Se.vykon):"Výkon "+mi(R)+": lampy nesvítí",B.procText.textContent=Se.text,B.procKapacita.textContent=Se.kapacita||"",C&&$===null&&(C.cteni.textContent=j(Q)),B.prepnuti){let de=Ne=>((Ne-12)%24+24)%24,Pe=de(R),We=null;oe&&B.prepnuti.forEach(Ne=>{de(Ne.cas)<=Pe&&(We=Ne)}),B.prepnuti.forEach(Ne=>Ne.li.toggleAttribute("aria-current",Ne===We))}}let me=0;async function A(){let W=location.href.split("#")[0]+ts(),R=!1;try{await navigator.clipboard.writeText(W),R=!0}catch{let oe=Le("textarea",{readonly:!0,"aria-hidden":"true",style:"position:fixed;opacity:0;pointer-events:none"});oe.value=W,document.body.append(oe),oe.select();try{R=document.execCommand("copy")}catch{R=!1}oe.remove()}R&&(m.querySelector("svg").outerHTML=As.fajfka,_.textContent="Zkopírováno",z.textContent="Odkaz zkopírován",clearTimeout(me),me=setTimeout(()=>{m.querySelector("svg").outerHTML=As.odkaz,_.textContent="Odkaz",z.textContent=""},1500))}function g(){!D||P&&P.dalnice||o.stahni(t.jmenoSouboru("csv",D),t.csvUlice(D),as)}function I(){P=null,D=null,b=null,C=null,M=null,l.textContent="Ulice není v mapě",l.title="",l.classList.remove("de-velke"),c.textContent="",v.replaceChildren(Le("div",{class:"ap-prazdne"},Le("strong",{text:"Odkaz míří na ulici, kterou mapa nezná."}),Le("span",{text:"Najděte ji v hledání, nebo klepněte na ulici v mapě."}))),d.querySelector(".de-tisk-hlava")?.remove(),w.hidden=!0}function te(W){if(W&&L&&O){N?_e():K=!0;return}let R=t.vyber(n);if(!R){(n.ulice||n.usek>=0)&&N?(L!=="neznama"&&I(),L="neznama",O=!1):(L=null,O=!1);return}if(!N){K=!0;return}K=!1;let Q=n.den==="zapas"?n.sport+"@"+n.zacatek:"",oe=[n.ulice||"",n.usek,n.den,Q,t.verze].join("|");if(oe!==L){let X=!L||L.split("|").slice(0,2).join("|")!==oe.split("|").slice(0,2).join("|");Ue(R,O,X),L=oe,O=!0}_e()}let ye=new Set(["cas","hraje","rychlost","rezim","pohled","vrstvy","senzor"]);r((W,R)=>{if([...R].every(Q=>ye.has(Q))){R.has("cas")&&te(!0);return}te(!1)}),typeof IntersectionObserver<"u"&&new IntersectionObserver(W=>{N=W[W.length-1].isIntersecting,N&&K&&te(!1)}).observe(i);let fe=0;return typeof ResizeObserver<"u"&&new ResizeObserver(()=>{let W=C&&C.plocha.offsetWidth;C&&W&&W!==fe&&(fe=W,it())}).observe(i),addEventListener("beforeprint",()=>{let W=v.querySelector(".de-tisk-adresa");W&&(W.textContent=location.href.split("#")[0]+ts())}),te(!1),{obnov:()=>te(!1)}}var kr={lupa:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',krizek:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',smazat:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8l8 8M16 8l-8 8"/></svg>',stahnout:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>',spendlik:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>'},Kc=[{klic:"mereno",nazev:"Měřeno",skupina:"zdroj",popis:"jen ulice, které měří městský senzor",test:i=>i.zdroj===1},{klic:"odhad",nazev:"Odhad",skupina:"zdroj",popis:"jen ulice s odhadem modelu",test:i=>i.odhad},{klic:"lisi",nazev:"Liší se od plánu",popis:"jen ulice, kde se rozpis podle provozu liší od plánu města",test:i=>i.lisiSe},{klic:"netlumi",nazev:"Netlumí se",popis:"jen ulice, které svítí celou noc naplno",test:i=>!i.tlumi},{klic:"nejiste",nazev:"Závisí na přesném čísle",popis:"jen ulice, kde rozpis závisí na přesném počtu aut a pomohlo by měření",test:i=>i.jistota==="nejisty"}],Ih={mereno:!0,lisi:!0},Xx="Kde začít: měřeno a liší se od plánu. Pilot tam, kde město už měří vlastními senzory.",Zx=[0,3,1,2],Yx=i=>i.tlumiOd===null?99:i.tlumiOd<12?i.tlumiOd+24:i.tlumiOd,zr=[{klic:"jmeno",nazev:"Ulice",sirka:null,typ:"text",hodnota:i=>i.i},{klic:"druh",nazev:"Druh",sirka:78,od:900,typ:"cislo",hodnota:i=>i.druh},{klic:"aut",nazev:"Aut za den",sirka:124,c:!0,typ:"cislo",hodnota:i=>i.aut},{klic:"zdroj",nazev:"Zdroj",sirka:92,od:740,typ:"cislo",hodnota:i=>Zx[i.zdroj]},{klic:"intenzita",nazev:"Intenzita",sirka:82,od:900,typ:"cislo",hodnota:i=>i.trida},{klic:"rozpis",nazev:"Rozpis noci",sirka:144},{klic:"tlumi",nazev:"Tlumí od",sirka:98,c:!0,typ:"text",hodnota:Yx},{klic:"uspora",nazev:"Úspora za rok",sirka:140,c:!0,typ:"cislo",hodnota:i=>i.rozdil,popis:"Úspora energie za rok proti svícení naplno: podle provozu (teple) a podle plánu města (studeně). Řadí se podle rozdílu proti plánu."}],Jc={sloupec:"uspora",smer:"desc"},qx=560,$x=64,Lh=10,Kx=Array.from({length:24},(i,e)=>(e+12)%24),Dh={pracovni:"pracovní den",vikend:"víkend a svátek",zapas:"večer zápasu"},wt=(i,e={},...t)=>{let n=document.createElement(i);for(let[s,r]of Object.entries(e))r==null||r===!1||(s==="class"?n.className=r:s==="text"?n.textContent=r:s==="html"?n.innerHTML=r:s.startsWith("on")?n.addEventListener(s.slice(2),r):n.setAttribute(s,r===!0?"":r));return n.append(...t.filter(Boolean)),n},On=Oo;function Uh(i,e){let{model:t,stav:n,nastav:s,pri:r,akce:o}=e,a=matchMedia("(prefers-reduced-motion: reduce)"),l=new Set,c="",d={...Jc},p=null,f=0,v=!1,y=[],_=null,m=null,h="",k=[],z=new Map,w=!0,H=0,L=0,P=0,D=0,b=new WeakMap,M=wt("h2",{class:"ap-nadpis",id:"ro-nadpis",tabindex:"-1",text:"Rozpis pro lampy"}),C=wt("p",{class:"ap-podnadpis ro-podnadpis"}),O=wt("button",{class:"ap-ikona ap-kulata",type:"button","aria-label":"Zavřít rozpis",title:"Zavřít (Esc)",html:kr.krizek,onclick:()=>s({pohled:"mapa"})}),N=wt("button",{class:"ap-tlacitko ap-hlavni ap-male ro-csv",type:"button",html:kr.stahnout+"<span>Stáhnout CSV</span>",onclick:()=>o.stahni(t.jmenoSouboru("csv"),t.csv(),as)}),K=wt("button",{class:"ap-tlacitko ap-tiche ap-male ro-json",type:"button",text:"JSON",onclick:()=>o.stahni(t.jmenoSouboru("json"),t.json(),ku)}),ue=wt("div",{class:"ro-akce"},K,N),G=wt("div",{class:"ap-prepinac ap-maly ro-den",role:"group","aria-label":"Rozpis pro druh dne"},...[["pracovni","Pracovní"],["vikend","Víkend"]].map(([J,Ee])=>wt("button",{type:"button","data-den":J,"aria-pressed":"false",text:Ee,onclick:()=>s({den:J})}))),$=wt("input",{class:"ap-pole ap-male",type:"search",placeholder:"Hledat ulici","aria-label":"Hledat ulici v rozpisu",autocomplete:"off",spellcheck:"false",enterkeyhint:"search"}),B=wt("button",{class:"ap-ikona ap-male ro-smazat",type:"button","aria-label":"Smazat hledání",html:kr.smazat,hidden:!0,onclick:()=>{$.value="",Xe(),$.focus()}}),Ue=wt("label",{class:"ap-hledani ro-hledani",html:kr.lupa});Ue.append($,B);let re=wt("button",{class:"ap-tlacitko ap-male ap-tiche ro-pilot",type:"button","aria-pressed":"false",html:kr.spendlik+"<span>Kde začít</span>",title:Xx,"aria-description":"měřeno a liší se od plánu: pilot tam, kde město už měří vlastními senzory",onclick:le}),Ce=Kc.map(J=>wt("button",{class:"ap-tlacitko ap-male ap-tiche",type:"button","aria-pressed":"false","data-filtr":J.klic,text:J.nazev,title:J.popis,onclick:()=>{l.has(J.klic)?l.delete(J.klic):l.add(J.klic),Z()}})),Be=wt("div",{class:"ro-filtry",role:"group","aria-label":"Filtry"},re,wt("span",{class:"ro-oddel","aria-hidden":"true"}),...Ce),nt=wt("div",{class:"ro-titul"},M,C),pe=wt("div",{class:"ro-nastroje"}),Ae=wt("div",{class:"ap-panel-hlava ro-hlava"}),we=wt("div",{class:"ap-panel-telo ro-telo"}),De=wt("p",{class:"ap-popisek ro-pocet","aria-live":"polite"}),Ge=wt("p",{class:"ap-popisek ro-pasport"}),Ke=wt("div",{class:"ap-panel-pata ro-pata"},De,Ge);i.replaceChildren(Ae,we,Ke);let Ve=null,it=null,je=null,$e=null,j=null;function _t(){let J=sn(n),Ee=t.verze+"|"+n.den+"|"+(J?J.sport+J.zacatek:"");return Ee===h&&m?!1:(h=Ee,m=t.radkyTabulky(n.den,J),!0)}function ie(){let J=c?new Set(t.hledej(c,1/0).map(tt=>tt.klic)):null,Ee=Kc.filter(tt=>tt.skupina==="zdroj"&&l.has(tt.klic)),xe=Kc.filter(tt=>!tt.skupina&&l.has(tt.klic)),Re=m.filter(tt=>(!J||J.has(tt.klic))&&(!Ee.length||Ee.some(Lt=>Lt.test(tt)))&&xe.every(Lt=>Lt.test(tt))),ut=zr.find(tt=>tt.klic===d.sloupec)||zr.find(tt=>tt.klic===Jc.sloupec),mt=d.smer==="asc"?1:-1;Re=Re.slice().sort((tt,Lt)=>(ut.hodnota(tt)-ut.hodnota(Lt))*mt||tt.i-Lt.i),k=Re,z=new Map(Re.map((tt,Lt)=>[tt.klic,Lt]))}let be=(J,Ee="")=>{let xe='<span class="ap-rozpis-pruh '+Ee+'" aria-hidden="true">';for(let Re of Kx)xe+='<i style="--v:'+(t.pravidlo.sviti(Re+.5)?J[Re]/100:0)+'"></i>';return xe+"</span>"};function ze(J){let Ee="";for(let xe of y)if(xe.klic==="jmeno")Ee+='<td class="ro-jmeno">'+On(J.jmeno)+"</td>";else if(xe.klic==="druh")Ee+="<td>"+On(J.nazevDruhu)+"</td>";else if(xe.klic==="aut")Ee+='<td class="ap-c '+(J.odhad?"ap-odhad":"ro-mereno")+'">'+On(J.autText)+"</td>";else if(xe.klic==="zdroj")Ee+='<td class="ro-zdroj"><span class="ap-cara'+(J.odhad?" ap-prerusovana":"")+'" aria-hidden="true"></span>'+On(J.zdrojText)+"</td>";else if(xe.klic==="intenzita")Ee+="<td>"+On(J.nazevIntenzity)+"</td>";else if(xe.klic==="rozpis"){let Re=On(t.prepnutiText(J.provoz));Ee+='<td class="ro-rozpis" title="'+Re+'"><span class="ap-ctecka">'+Re+"</span>"+be(J.provoz,"ro-pruh")+"</td>"}else if(xe.klic==="tlumi")Ee+='<td class="ap-c'+(J.tlumi?"":" ro-netlumi")+'">'+On(J.tlumiOdText)+"</td>";else if(xe.klic==="uspora"){let Re=(ut,mt)=>ut.startsWith(is)?mt:"ap-tlumene";Ee+='<td class="ap-c ro-uspora"><span class="'+Re(J.energieText,"ap-jadro")+'"><span class="ap-ctecka">podle provozu </span>'+On(J.energieText)+'</span><span class="'+Re(J.energiePlanText,"ap-studene")+'"><span class="ap-ctecka">, plán města </span>'+On(J.energiePlanText)+"</span></td>"}return Ee}function _e(J){return'<span class="ro-p-jmeno">'+On(J.jmeno)+'</span><span class="ro-p-aut '+(J.odhad?"ap-odhad":"ro-mereno")+'">'+On(J.autText)+'</span><span class="ro-p-pod">'+(J.tlumi?"od "+On(J.tlumiOdText)+" · "+On(J.energieText):On(J.tlumiOdText))+"</span>"+be(J.provoz,"ro-p-pruh")}function me(J,Ee){let xe=b.get(J),Re=v?"u":"t"+y.length;(!xe||xe.k!==Re)&&(xe={k:Re,s:v?_e(J):ze(J)},b.set(J,xe));let ut=J.klic===p?"true":"false";return v?'<li class="ro-polozka" role="option" id="ro-r-'+J.klic+'" data-i="'+Ee+'" aria-selected="'+ut+'" aria-posinset="'+(Ee+1)+'" aria-setsize="'+k.length+'">'+xe.s+"</li>":'<tr id="ro-r-'+J.klic+'" data-i="'+Ee+'" aria-rowindex="'+(Ee+2)+'" aria-selected="'+ut+'">'+xe.s+"</tr>"}function A(){if(Ae.replaceChildren(nt,...v?[]:[ue],O,pe),[Ae,we,Ke].forEach(J=>J.classList.toggle("ro-uzky",v)),$.classList.toggle("ap-male",!v),G.classList.toggle("ap-maly",!v),N.classList.toggle("ap-male",!v),v?pe.replaceChildren(Ue,Be,wt("div",{class:"ro-radek-den"},G,ue)):pe.replaceChildren(Ue,G,Be),K.hidden=v,ue.classList.toggle("ro-akce-uzke",v),$e=wt("div",{class:"ap-prazdne ro-prazdne",hidden:!0}),j=f<740?wt("p",{class:"ap-popisek ro-konec"}):null,v)Ve=wt("ul",{class:"ro-seznam",role:"listbox",tabindex:"0","aria-label":"Ulice"}),it=Ve,je=wt("div",{class:"ro-seznam-hlava","aria-hidden":"true"},wt("span",{text:"Ulice"}),wt("span",{text:"Aut za den"})),we.replaceChildren(je,Ve,$e,j);else{y=zr.filter(xe=>!xe.od||f>=xe.od),y.some(xe=>xe.klic===d.sloupec)||(d={...Jc});let J=wt("colgroup",{},...y.map(xe=>wt("col",{class:"ro-s-"+xe.klic,style:xe.sirka?"width:"+(xe.klic==="rozpis"&&f<740?120:xe.sirka)+"px":null}))),Ee=wt("tr",{},...y.map(xe=>{let Re=wt("th",{scope:"col",class:xe.c?"ap-c":null,"data-sloupec":xe.klic});return xe.typ?Re.append(wt("button",{type:"button",text:xe.nazev,title:xe.popis||null,"aria-description":xe.popis||null,onclick:()=>Fe(xe.klic)})):Re.textContent=xe.nazev,Re}));je=wt("thead",{},Ee),it=wt("tbody"),Ve=wt("table",{class:"ap-tabulka ro-tabulka",role:"grid",tabindex:"0","aria-label":"Rozpis pro lampy po ulicích","aria-readonly":"true"},J,je,it),we.replaceChildren(Ve,$e,j||"")}Ve.addEventListener("click",ht),Ve.addEventListener("keydown",Y),Ve.addEventListener("focus",()=>{!p&&k.length&&Ve.matches(":focus-visible")&&(p=k[Math.min(k.length-1,ye())].klic,Se())}),H=L=0}let g=()=>v?$x:parseFloat(getComputedStyle(Ve).getPropertyValue("--ap-radek-vyska"))||36,I=null;function te(){let J=we.getBoundingClientRect(),Ee=we.clientHeight?J.height/we.clientHeight:1,xe=g(),Re=it.querySelector("[data-i]"),ut=Re?Re.getBoundingClientRect().height/Ee:xe,mt=we.scrollTop+(it.getBoundingClientRect().top-J.top)/Ee;return I={css:xe,radek:ut||xe,zacatek:mt,hlavicka:v?0:je.getBoundingClientRect().height/Ee,okno:we.clientHeight},I}function ye(){let J=I||te();return Math.max(0,Math.floor((we.scrollTop+J.hlavicka-J.zacatek)/J.radek))}function fe(J){let Ee=I||te(),xe=k.length,Re=Math.min(Math.max(0,xe-1),ye()),ut=Math.ceil(Ee.okno/Ee.radek)+1,mt=Math.max(0,Re-Lh),tt=Math.min(xe,Re+ut+Lh),Lt=Re-H>=3||H===0,Kt=L-(Re+ut)>=3||L===xe;if(!J&&xe&&Re>=H&&Re+ut<=L&&Lt&&Kt)return;H=mt,L=tt;let yt="";for(let ot=mt;ot<tt;ot++)yt+=me(k[ot],ot);let Ft=mt*Ee.css,en=(xe-tt)*Ee.css;if(v)it.innerHTML='<li class="ro-mezera" aria-hidden="true" style="height:'+Ft+'px"></li>'+yt+'<li class="ro-mezera" aria-hidden="true" style="height:'+en+'px"></li>';else{let ot=y.length;it.innerHTML='<tr class="ro-mezera" aria-hidden="true"><td colspan="'+ot+'" style="height:'+Ft+'px"></td></tr>'+yt+'<tr class="ro-mezera" aria-hidden="true"><td colspan="'+ot+'" style="height:'+en+'px"></td></tr>'}v||Ve.setAttribute("aria-rowcount",xe+1),de()}function W(){a.matches||!it.animate||it.animate([{opacity:.25},{opacity:1}],{duration:180,easing:"ease-out"})}function R(){let J=k.length,Ee=Dh[n.den]||Dh.pracovni,xe=n.den==="zapas"?t.zapasInfo(n.sport,n.zacatek):null;C.textContent=t.pocty.texty.ulic+" · "+(xe?Ee+", "+xe.misto+" "+xe.oknoText:Ee),De.textContent="zobrazeno "+Je(J)+" z "+Je(t.pocty.ulic)+" ulic",Ge.textContent=t.texty.pasport,Ge.hidden=!!j,j&&(j.textContent=t.texty.pasport,j.hidden=!J),G.querySelectorAll("button").forEach(Re=>Re.setAttribute("aria-pressed",String(Re.dataset.den===n.den))),Ce.forEach(Re=>Re.setAttribute("aria-pressed",String(l.has(Re.dataset.filtr)))),re.setAttribute("aria-pressed",String(Q())),B.hidden=!$.value,N.title="Rozpis všech ulic, pracovní den i víkend ("+t.jmenoSouboru("csv")+")",K.title="Totéž jako JSON ("+t.jmenoSouboru("json")+")",!v&&je&&je.querySelectorAll("th[data-sloupec]").forEach(Re=>{let ut=zr.find(mt=>mt.klic===Re.dataset.sloupec);ut.typ&&Re.setAttribute("aria-sort",ut.klic===d.sloupec?d.smer==="asc"?"ascending":"descending":"none")}),$e.hidden=J>0,J||$e.replaceChildren(wt("span",{html:kr.lupa}).firstChild,wt("strong",{text:"Žádná ulice neodpovídá filtrům"}),wt("span",{text:c?"Hledáno „"+$.value.trim()+"“"+(l.size?" s filtry":"")+".":"Zkuste méně filtrů."}),wt("button",{class:"ap-tlacitko",type:"button",text:"Zrušit filtry",onclick:Me})),Ve.hidden=!J&&v,je.hidden=!J&&v}let Q=()=>l.size===2&&Object.keys(Ih).every(J=>l.has(J));function oe(){return n.pohled==="rozpis"&&i.isConnected&&!i.hidden&&i.getClientRects().length>0}function X({prolnout:J=!1,ukazVyber:Ee=!1}={}){if(!oe()){w=!0;return}let xe=i.offsetWidth,Re=xe>0&&xe<qx,ut=Re?0:zr.filter(Lt=>!Lt.od||xe>=Lt.od).length+(xe<740?"m":""),mt=!Ve||Re!==v||!Re&&ut!==_;f=xe,v=Re,mt&&(_=ut,A());let tt=_t();ie(),(!p||!z.has(p))&&(p=ge()),R(),I=null,fe(!0),I=null,te(),fe(!0),(tt||J)&&!mt&&W(),(Ee||mt)&&Pe("stred"),w=!1}function ge(){let J=t.vyber(n);return J&&J.celaUlice?J.celaUlice.klic:null}function Se(){it.querySelectorAll('[aria-selected="true"]').forEach(Ee=>Ee.setAttribute("aria-selected","false"));let J=p?document.getElementById("ro-r-"+p):null;J&&it.contains(J)&&J.setAttribute("aria-selected","true"),de()}function de(){let J=p?document.getElementById("ro-r-"+p):null;J&&it.contains(J)?Ve.setAttribute("aria-activedescendant",J.id):Ve.removeAttribute("aria-activedescendant")}function Pe(J){let Ee=p?z.get(p):void 0;if(Ee===void 0)return;let xe=te(),Re=xe.zacatek+Ee*xe.radek,ut=we.scrollTop+xe.hlavicka,mt=we.scrollTop+xe.okno,tt=we.scrollTop;if(J==="stred")tt=Re-xe.hlavicka-(xe.okno-xe.hlavicka-xe.radek)/2;else if(Re<ut)tt=Re-xe.hlavicka;else if(Re+xe.radek>mt)tt=Re+xe.radek-xe.okno;else return;we.scrollTop=Math.max(0,tt),fe(!0)}function We(J){if(!k.length)return;let Ee=p&&z.has(p)?z.get(p):ye()-(J>0?1:0);p=k[Math.max(0,Math.min(k.length-1,Ee+J))].klic,Pe(),Se()}function Ne(J){J&&(p=J,Se(),s({ulice:J,usek:-1}))}function ht(J){let Ee=J.target.closest("[data-i]");if(!Ee||!it.contains(Ee))return;let xe=k[+Ee.dataset.i];xe&&Ne(xe.klic)}function Y(J){if(J.altKey||J.ctrlKey||J.metaKey)return;let Ee=Math.max(1,Math.floor((I&&I.okno||400)/(I&&I.radek||36))-2),xe={ArrowDown:1,ArrowUp:-1,PageDown:Ee,PageUp:-Ee,Home:-1e6,End:1e6}[J.key];xe?(J.preventDefault(),We(xe)):J.key==="Enter"&&p&&z.has(p)&&(J.preventDefault(),Ne(p))}function Fe(J){let Ee=zr.find(xe=>xe.klic===J);d.sloupec===J?d={sloupec:J,smer:d.smer==="asc"?"desc":"asc"}:d={sloupec:J,smer:Ee.typ==="cislo"?"desc":"asc"},we.scrollTop=0,X({prolnout:!0})}function Z(){we.scrollTop=0,X({prolnout:!0})}function le(){Q()?l.clear():(l.clear(),Object.keys(Ih).forEach(J=>l.add(J))),Z()}function Me(){l.clear(),$.value="",c="",Z(),(v?Ve:$).focus({preventScroll:!0})}let he=0;function Xe(){clearTimeout(he),he=setTimeout(()=>{$.value.trim()!==c?(c=$.value.trim(),Z()):R()},60),B.hidden=!$.value}$.addEventListener("input",Xe),$.addEventListener("keydown",J=>{J.key==="Escape"&&$.value?(J.preventDefault(),$.value="",Xe()):J.key==="ArrowDown"&&k.length?(J.preventDefault(),p=k[0].klic,Ve.focus({preventScroll:!0}),we.scrollTop=0,fe(!0),Se()):J.key==="Enter"&&k.length&&(J.preventDefault(),clearTimeout(he),c=$.value.trim(),X(),k.length&&Ne(k[0].klic))}),we.addEventListener("scroll",()=>{D=we.scrollTop,!(P||w)&&(P=requestAnimationFrame(()=>{P=0,!w&&oe()&&fe(!1)}))},{passive:!0}),r((J,Ee)=>{if(Ee.has("pohled")){J.pohled==="rozpis"&&(p=ge()||p,X({ukazVyber:!0}));return}if(J.pohled!=="rozpis"){["den","sport","zacatek","kapacita","rezerva","norma"].some(xe=>Ee.has(xe))&&(w=!0);return}(Ee.has("den")||Ee.has("kapacita")||Ee.has("rezerva")||Ee.has("norma")||J.den==="zapas"&&(Ee.has("sport")||Ee.has("zacatek")))&&X(),(Ee.has("ulice")||Ee.has("usek"))&&(p=ge(),!w&&oe()&&Ve&&(Se(),Pe()))});let st=-1;new ResizeObserver(()=>{let J=i.offsetWidth;if(J===st){I=null;return}let Ee=st===0;if(st=J,!J||!oe())return;let xe=D;X({ukazVyber:w&&!Ee}),Ee&&(we.scrollTop=xe,fe(!0))}).observe(i),p=ge(),X({ukazVyber:!0})}var Qc={krizek:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',stahnout:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>',spendlik:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>'},Nh=6,Fh=3,Jx=60,Qx=i=>Math.max(.12,Math.min(1,(Math.log10(Math.max(100,i))-2)/(Math.log10(18e3)-2))),fo=()=>typeof matchMedia<"u"&&matchMedia("(prefers-reduced-motion: reduce)").matches,zn=At,eu=i=>i.replace(/(^|[\s(])([aiouvkszAIOUVKSZ]) /g,"$1$2"+zn);function Ze(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.textContent=t),n}function Cr(i,e,t){let n=Ze("button",i);return n.type="button",t&&(n.innerHTML=t),e&&n.append(e),n}function ea(i,e){let t=Ze("section","ap-sekce");t.setAttribute("aria-labelledby",i);let n=Ze("h3","ap-sekce-nadpis",e);return n.id=i,t.appendChild(n),t}function e_(i){let e=document.createDocumentFragment(),t=String(i).split(", ");return t.forEach((n,s)=>{e.append(Ze("span","ap-bez-zalomeni mo-kus",n+(s<t.length-1?",":""))),s<t.length-1&&e.append(" ")}),e}function Oh(i){!fo()&&i.animate&&i.animate([{opacity:0},{opacity:1}],{duration:150,easing:"ease"})}var Bh=(i,e)=>typeof requestIdleCallback=="function"?requestIdleCallback(i,{timeout:e}):setTimeout(i,Math.min(e,900));function Vh(i,e){let{model:t,stav:n,nastav:s,pri:r,akce:o}=e,a=Ze("header","ap-panel-hlava"),l=Ze("h2","ap-nadpis","Model provozu");l.id="mo-nadpis",l.tabIndex=-1;let c=Cr("ap-ikona ap-kulata","",Qc.krizek);c.setAttribute("aria-label","Zavřít pohled Model"),c.addEventListener("click",()=>s({pohled:"mapa"})),a.append(l,c);let d=Ze("div","ap-panel-telo mo-telo");i.replaceChildren(a,d),d.addEventListener("scroll",()=>{let ie=d.scrollTop>2;a.classList.contains("mo-pod-hlavou")!==ie&&a.classList.toggle("mo-pod-hlavou",ie)},{passive:!0});let p=!1,f=-1,v,y,_,m=[],h,k=0,z=-1,w,H,L,P=!1,D,b,M=[],C=!1;function O(ie){return ie.nazev+". "+ie.text.zmereno+zn+"aut za den. "+(ie.veta?ie.veta:"Odhad naslepo asi "+Ot(ie.odhad)+zn+"aut za den. "+(ie.trefa?"Model zařadil správně.":"Model se spletl."))}function N(){_=t.naslepo();let ie=ea("mo-naslepo-nadpis","Zkouška naslepo");ie.classList.add("mo-naslepo");let be=Ze("div","mo-vysledek"),ze=Ze("p","ap-cislo mo-skore");ze.append(Ze("span","ap-jadro",Je(_.tref)),Ze("span","mo-z",zn+"z"+zn+Je(_.celkem)));let _e=Ze("p","mo-vysledek-veta");_e.append(Ze("strong","","ulic zařadil model správně jako rušnou, nebo klidnou")," (od"+zn+Je(_.hranice)+zn+"aut za den), aniž místo nebo cokoli do 300"+zn+"m kolem předtím viděl."),be.append(ze,_e),h=Ze("div","mo-svetla"),h.setAttribute("role","listbox"),h.tabIndex=0,h.setAttribute("aria-label","Zkouška naslepo: "+Je(_.celkem)+" měřených míst od nejrušnějšího. Šipkami vyberte místo, Enter ho ukáže na mapě."),m=_.mista.map((g,I)=>{let te=Ze("div","mo-svetlo");return te.id="mo-svetlo-"+I,te.dataset.i=I,te.setAttribute("role","option"),te.setAttribute("aria-selected","false"),te.setAttribute("aria-label",O(g)),te.style.setProperty("--v",Qx(g.zmereno).toFixed(3)),te.style.setProperty("--i",I),g.trefa&&(te.dataset.trefa=""),te}),h.append(...m);let me=Ze("div","mo-legenda"),A=Ze("p","mo-legenda-radek");return A.append(Ze("i","mo-znacka"),"model zařadil správně",Ze("i","mo-znacka mo-netrefa"),"spletl se"),me.append(A,Ze("p","ap-popisek","Každé světlo je jedno měřené místo, od nejrušnějšího; větší světlo, víc aut. Vyberte kterékoli.")),ie.append(be,re(),h,me),nt(),Ce(),ie}let K,ue,G,$,B,Ue;function re(){let ie=Ze("div","mo-cteni");_.mista.some(ye=>ye.veta)&&ie.classList.add("mo-s-vetou");let be=Ze("div","mo-cteni-hlava"),ze=Ze("p","mo-cteni-nazev");K=Ze("strong"),ue=Ze("span","mo-cteni-verdikt"),ze.append(K,ue),G=Cr("ap-tlacitko mo-na-mape","Na mapě",Qc.spendlik),G.addEventListener("click",()=>Be(k)),be.append(ze,G);let _e=(ye,fe,W)=>{let R=Ze("div","mo-udaj"),Q=Ze("p","ap-cislo ap-maly "+ye),oe=Ze("p","ap-popisek");return oe.append(Ze("i",fe),W),R.append(Q,oe),[R,Q]},[me,A]=_e("mo-zmereno","ap-cara","změřeno, aut za den"),[g,I]=_e("ap-odhad","ap-cara ap-prerusovana","odhad naslepo");$=A,B=I;let te=Ze("div","mo-cteni-cisla");return te.append(me,g),Ue=Ze("p","mo-cteni-veta"),ie.append(be,te,Ue),ie}function Ce(){let ie=z>=0?z:k;m.forEach((_e,me)=>{let A=me===ie,g=me===k?"true":"false";_e.classList.contains("je-aktivni")!==A&&_e.classList.toggle("je-aktivni",A),_e.getAttribute("aria-selected")!==g&&_e.setAttribute("aria-selected",g)}),h.setAttribute("aria-activedescendant",m[k].id);let be=_.mista[ie];K.textContent=be.nazev,ue.textContent=be.trefa?"model zařadil správně":"model se spletl",ue.classList.toggle("mo-trefa",!!be.trefa),$.textContent=Ot(be.zmereno),B.textContent="asi"+zn+Ot(be.odhad),Ue.textContent=be.veta||"";let ze=ie===k||document.activeElement===G;G.classList.toggle("je-skryte",!ze),G.setAttribute("aria-label","Ukázat "+_.mista[k].nazev+" na mapě")}function Be(ie){let be=_.mista[ie];if(be.usek>=0){n.ulice===null&&n.usek===be.usek?o.prelet({x:be.x,y:be.y}):s({ulice:null,usek:be.usek,senzor:null});return}s({ulice:null,usek:-1,senzor:null}),be.x!==null&&be.y!==null&&o.prelet({x:be.x,y:be.y})}function nt(){let ie=me=>{let A=document.elementFromPoint(me.clientX,me.clientY),g=A&&A.closest?A.closest(".mo-svetlo"):null;return g&&h.contains(g)?+g.dataset.i:-1},be=me=>{me>=0&&me!==k&&(k=me,Ce())},ze="",_e=null;h.addEventListener("pointerdown",me=>{ze=me.pointerType||"",ze!=="mouse"&&(_e={id:me.pointerId,x:me.clientX,y:me.clientY,tah:!1,posun:!1})}),h.addEventListener("pointermove",me=>{if(me.pointerType==="mouse"){let I=ie(me);I!==z&&(z=I,Ce());return}if(!_e||_e.id!==me.pointerId)return;let A=Math.abs(me.clientX-_e.x),g=Math.abs(me.clientY-_e.y);!_e.tah&&A>10&&A>g&&(_e.tah=!0),_e.tah?be(ie(me)):A+g>10&&(_e.posun=!0)}),h.addEventListener("pointerup",me=>{if(!_e||_e.id!==me.pointerId)return;let A=_e;_e=null,!A.tah&&!A.posun&&be(ie(me))}),h.addEventListener("pointercancel",()=>{_e=null,ze=""}),h.addEventListener("pointerleave",me=>{me.pointerType==="mouse"&&z>=0&&(z=-1,Ce())}),h.addEventListener("click",me=>{let A=ze!==""&&ze!=="mouse";if(ze="",A)return;let g=me.target&&me.target.closest?me.target.closest(".mo-svetlo"):null;if(!g||!h.contains(g))return;let I=+g.dataset.i;k=I,Ce(),Be(I)}),h.addEventListener("keydown",me=>{let A=m.length,g=Math.max(1,parseInt(getComputedStyle(h).getPropertyValue("--sloupcu"),10)||14),I=k;if(me.key==="Enter"||me.key===" "){me.preventDefault(),me.stopPropagation(),Be(k);return}if(me.key==="ArrowRight")I=Math.min(A-1,I+1);else if(me.key==="ArrowLeft")I=Math.max(0,I-1);else if(me.key==="ArrowDown")I+g<A&&(I+=g);else if(me.key==="ArrowUp")I-g>=0&&(I-=g);else if(me.key==="Home")I=0;else if(me.key==="End")I=A-1;else return;me.preventDefault(),me.stopPropagation(),z=-1,k=I,Ce()}),G.addEventListener("blur",()=>{z>=0&&z!==k&&Ce()})}function pe(){let ie=t.pocty.planovanych,be=ea("mo-predpoved-nadpis","Zveřejněná předpověď"),ze=Ze("div","mo-predpoved-hlava");ze.append(Ze("span","ap-cislo ap-stredni",Je(ie)),Ze("span","ap-popisek","míst, kde město senzor teprve plánuje"));let _e=Ze("p","mo-veta",eu("Pro každé jsme předem zveřejnili odhad s pásmem. Až tu senzor začne měřit, porovnejte."));b=Ze("ul","ap-skupina mo-seznam mo-priklady"),b.setAttribute("aria-label","Příklady předpovědi a vrstva na mapě"),M=Array.from({length:Fh},()=>{let te=Ze("li","mo-kostra-radek");te.setAttribute("aria-hidden","true");let ye=Ze("div","mo-radek mo-dal"),fe=Ze("span","mo-radek-pod mo-pred");fe.append(Ze("span","mo-kus",zn)," ",Ze("span","mo-kus",zn));let W=Ze("span","mo-radek-jmeno");return W.append(Ze("i","ap-kostra mo-kostra"),zn),fe.firstChild.prepend(Ze("i","ap-kostra mo-kostra mo-kostra-kus")),fe.lastChild.prepend(Ze("i","ap-kostra mo-kostra mo-kostra-kus mo-kostra-dlouha")),ye.append(W,fe),te.appendChild(ye),te});let me=Ze("li","mo-vrstva-radek"),A=Ze("label","ap-zaskrtni mo-vrstva");D=Ze("input","ap-spinac"),D.type="checkbox",D.setAttribute("role","switch"),D.checked=!!n.vrstvy.planovane,D.addEventListener("change",()=>s({vrstvy:{planovane:D.checked}})),A.append(Ze("span","","Plánované senzory na mapě"),D),me.appendChild(A),b.append(...M,me);let g=Ze("div","mo-predpoved-akce"),I=Cr("ap-tlacitko ap-hlavni","Stáhnout všech "+Je(ie)+" (CSV)",Qc.stahnout);return I.addEventListener("click",()=>o.stahni(t.jmenoSouboru("planovane"),t.csvPlanovane(),as)),g.appendChild(I),be.append(ze,_e,b,g),be}function Ae(){if(!M.length)return;if(n.pohled!=="model"){C=!0;return}C=!1;let ie=t.planovane().slice(0,Fh).map(be=>{let ze=Ze("li"),_e=Cr("mo-radek mo-dal",""),me=Ze("span","mo-radek-pod mo-pred");return me.append(e_(be.text)),_e.append(Ze("span","mo-radek-jmeno",be.nazev),me),_e.setAttribute("aria-label",be.nazev+": "+be.text+". Ukázat na mapě."),_e.addEventListener("click",()=>{let A="p"+be.i;n.senzor===A&&n.vrstvy.planovane?o.prelet({x:be.x,y:be.y}):s({vrstvy:{planovane:!0},senzor:A})}),ze.appendChild(_e),ze});M.forEach((be,ze)=>{ie[ze]?(be.replaceWith(ie[ze]),Oh(ie[ze])):be.remove()}),M=[]}function we(){let ie=t.pocty,be=ea("mo-kroky-nadpis","Jak model odhaduje provoz"),ze=Ze("ol","mo-kroky");return[[Je(ie.useku),"úseků ulic v mapě","Z mapy víme, kam vede a co je kolem; kde to mapa uvádí, i kolik má pruhů."],[Je(ie.senzoru),"měřených míst","Na nich se model naučil, kolik aut kde jezdí."],[Je(ie.ulic),"ulic s rozpisem",["Auta za den →","po hodinách →","rozpis pro lampy."].map(_e=>_e.replaceAll(" ",zn)).join(" ")]].forEach(([_e,me,A])=>{let g=Ze("li","mo-krok"),I=Ze("div","mo-krok-cislo");I.append(Ze("span","ap-cislo ap-stredni",_e),Ze("span","ap-popisek",me)),g.append(I,Ze("p","mo-krok-veta",eu(A))),ze.appendChild(g)}),be.appendChild(ze),be}function De(){let ie=ea("mo-presnost-nadpis","Jak přesné to je"),be=Ze("table","ap-tabulka mo-tabulka");be.setAttribute("aria-labelledby","mo-presnost-nadpis");let ze=Ze("thead"),_e=Ze("tr"),me=Ze("th","","Kde"),A=Ze("th","ap-c","Typická chyba");me.scope="col",A.scope="col",_e.append(me,A),ze.appendChild(_e);let g=Ze("tbody");return t.presnost().forEach(I=>{let te=Ze("tr"),ye=Ze("td"),fe=Ze("td","ap-c",I.chyba),W=/^se senzorem/.test(I.kde),R=Ze("span","mo-kde");R.append(Ze("i",W?"ap-cara":"ap-cara ap-prerusovana"),Ze("span","",I.kde)),ye.appendChild(R),I.pozn&&ye.appendChild(Ze("span","mo-pozn",I.pozn)),te.append(ye,fe),g.appendChild(te)}),be.append(ze,g),ie.appendChild(be),ie}function Ge(){let ie=ea("mo-pomuze-nadpis","Kde by senzor nejvíc pomohl");return w=ie,ie.appendChild(Ze("p","mo-veta","Ulice, kde rozpis závisí na přesném čísle, od nejdelší.")),H=Ze("ul","ap-skupina mo-seznam"),H.setAttribute("aria-labelledby","mo-pomuze-nadpis"),L=Cr("ap-tlacitko mo-rozbalit",""),L.addEventListener("click",()=>{P=!P,Ve(!1),P||(w.scrollIntoView({block:"start"}),L.focus({preventScroll:!0}))}),ie.append(H,L),ie}function Ke(ie){let be=ie.planovany,ze=on(be.nazev);return be.vzdalenost<=Jx&&ie.ulice.klice.some(me=>me.length>=3&&ze.includes(me))?"město tu senzor už plánuje":"město plánuje senzor "+be.nazev+", "+ii(be.vzdalenost)+" odsud"}function Ve(ie){let be=t.kdePomuzeSenzor(),ze=P?be:be.slice(0,Nh);H.replaceChildren(...ze.map(_e=>{let me=Ze("li"),A=Cr("mo-radek mo-dal","");A.dataset.klic=_e.ulice.klic;let g=Ze("span","mo-radek-jmeno",_e.ulice.jmeno),I=Ze("span","mo-radek-hodnota",_e.delkaText),te=Ze("span","mo-radek-pod");return te.append(Ze("span","ap-bez-zalomeni",_e.ulice.texty.aut+zn+"aut za den")),_e.planovany&&te.append(Ze("span","mo-oddel"," · "),Ze("span","mo-radek-plan",Ke(_e))),A.append(g,I,te),A.addEventListener("click",()=>s({ulice:_e.ulice.klic,usek:-1})),me.appendChild(A),me})),be.length||H.replaceChildren(Ze("li","mo-prazdno","S tímhle pravidlem nezávisí rozpis nikde na přesném čísle.")),L.hidden=be.length<=Nh,L.textContent=P?"Ukázat méně":"Ukázat všech "+Je(be.length),L.setAttribute("aria-expanded",P?"true":"false"),it(),ie&&Oh(H)}function it(){if(!H)return;let ie=t.vyber(n),be=ie&&ie.celaUlice?ie.celaUlice.klic:null;H.querySelectorAll(".mo-radek").forEach(ze=>{be&&ze.dataset.klic===be?ze.setAttribute("aria-current","true"):ze.removeAttribute("aria-current")})}function je(ie,be){let ze=Ze("details","ap-rozklik");return ze.appendChild(Ze("summary","",ie)),be.forEach(_e=>ze.appendChild(Ze("p","",eu(_e)))),ze}function $e(){let ie=Ze("section","ap-sekce mo-meze");return ie.setAttribute("aria-label","Podrobnosti o modelu"),ie.append(je("Co model neumí a kde se plete",["Na malých ulicích se plete o desítky procent. Proto tam nerozhoduje číslo, ale zařazení: ulice, která má i ve špičce nízkou intenzitu, se netlumí vůbec.","Největší silnice model podhodnocuje, tam bereme sčítání ŘSD."]),je("Jak model počítá",["Průměr pěti různých modelů (lasso, Huberova regrese, náhodný les, extra trees, gradient boosting), asi 50 vstupů. Neuronová síť to není, na "+Je(t.pocty.senzoru)+" měřených míst by se přeučila.","Zkouška: vynecháme místo a všechno do 300"+zn+"m a necháme ho odhadnout."]),je("Z čeho model vychází",["Senzorická síť města, detektory u semaforů, celostátní sčítání ŘSD 2025, OpenStreetMap (síť, budovy, obchody, parkoviště, MHD), mikrozóny (obyvatelé), kalendář akcí a počasí, data mobilního operátora o dojížďce (licencovaná, v aplikaci nejsou, jen výsledek)."])),ie}function j(){let ie=Ze("p","mo-uvod","Kde senzor je, měříme. Kde není, dopočítá to model.");d.replaceChildren(ie,N(),pe(),we(),De(),Ge(),$e()),p=!0,fo()||(h.classList.add("mo-nabeh"),setTimeout(()=>h.classList.remove("mo-nabeh"),1200)),setTimeout(()=>Bh(Ae,1500),fo()?0:900)}function _t(){if(n.pohled!=="model")return;if(p?C&&(C=!1,setTimeout(()=>Bh(Ae,1500),fo()?0:400)):j(),t.verze!==f){let be=f<0;f=t.verze,Ve(!be)}let ie=n.ulice+"|"+n.usek;ie!==v&&(v=ie,it()),n.vrstvy.planovane!==y&&(y=n.vrstvy.planovane,D.checked=!!y)}r((ie,be)=>{be.size===1&&(be.has("cas")||be.has("hraje"))||_t()}),_t()}var xi=At,Rt={nadpis:"Celé město",uvod:"Kde v"+xi+"noci opadne provoz, dovolují data ubrat dřív; na klidných ulicích se nic nemění.",zKm:"ulic s"+xi+"rozpisem",netlumi:"netlumí se nikdy: i"+xi+"ve špičce nízká intenzita",tlumi:"podle provozu se aspoň hodinu ubírá",lisi:"rozpis se liší od plánu města",tlumiLisi:"podle provozu se aspoň hodinu ubírá a"+xi+"rozpis se liší od plánu města",intenzita:"intenzita ve špičce",odhadKm:i=>"Na "+i+" ulic je počet aut odhad modelu, ne měření; rozpad podle zdroje je níž.",noc:"Noc ve městě",dny:{pracovni:"pracovní den",vikend:"víkend",zapas:"večer zápasu"},nocZaver:"Letošní provoz dovoluje ubrat dřív než plán města",osa:i=>"Průměrný výkon lamp na "+i+" ulic, váženo délkou ulic. Pod ním provoz ve městě po hodinách.",graf:"průměrný výkon lamp po hodinách, vážený délkou ulic. Posunem měníte čas.",nesviti:"lampy nesvítí",auta:"provoz",planOdkud:"Odkud je plán města",energie:"Energie na ulicích, kde se tlumí",rozsah:(i,e)=>i+" z"+xi+e+" ulic · proti svícení naplno",zaRok:"za rok",noci:{pracovni:"jedna noc, pracovní den",vikend:"jedna noc, víkend",zapas:"jedna noc, večer zápasu"},penize:"Úspora v korunách",olomouc:"Olomouc v číslech",silnice:"Silnice v mapě",kmSRozpisem:"s"+xi+"rozpisem",odkud:"Odkud jsou čísla o provozu"},mo="plán města",vo="podle provozu",Hh="plán",Gh="provoz",jh="–",t_=[{i:1,jas:1},{i:3,jas:.72},{i:2,jas:.48,odhad:!0},{i:0,jas:.34,odhad:!0}],n_="http://www.w3.org/2000/svg",i_=["svitidel","rozvadecu","hodin"];function nn(i,e){let t=document.createElementNS(n_,i);for(let[n,s]of Object.entries(e||{}))t.setAttribute(n,s);return t}function s_(i){let e=document.createDocumentFragment(),t=/\d[\d ,]*\d|\d/.exec(i);return t?(e.append(i.slice(0,t.index),F("strong",{text:t[0]}),i.slice(t.index+t[0].length)),e):(e.append(i),e)}function Wh(i,e,t){let n=e.lastIndexOf(xi),s=(n<0?"":e.slice(n+1))+(t?" "+t:"");i.replaceChildren(n<0?e:e.slice(0,n),...s?[F("span",{class:"ap-jednotka",text:s})]:[])}var tu=(i,e)=>[F("span",{class:"me-dlouhe",text:i}),F("span",{class:"me-kratke","aria-hidden":"true",text:e})];function Xh(i,e){let{model:t,stav:n,nastav:s,pri:r}=e,o=matchMedia("(prefers-reduced-motion: reduce)"),a=t.pravidlo.ZAPAD,l=t.pravidlo.VYCHOD+24,c=q=>t.pravidlo.sviti(hi(q)),d="me"+Math.random().toString(36).slice(2,7),p=F("button",{class:"ap-ikona ap-kulata",type:"button","aria-label":"Zavřít",title:"Zavřít (Esc)",html:Gt.krizek,onclick:()=>s({pohled:"mapa"})}),f=F("div",{class:"ap-panel-hlava me-hlava"},F("h2",{class:"ap-nadpis",id:d+"-nadpis",text:Rt.nadpis}),p),v=(q,Te="")=>{let Ye=F("p",{class:"ap-cislo ap-stredni "+Te}),vt=F("p",{class:"ap-popisek",text:q});return{cislo:Ye,pod:vt,obal:F("div",{class:"me-udaj"},Ye,vt)}},y=v(Rt.netlumi),_=v(Rt.tlumi,"ap-jadro"),m=v(Rt.lisi),h=F("div",{class:"me-trojice"},y.obal,_.obal,m.obal),k=[0,1,2].map(q=>F("i",{class:"me-dil me-int"+q})),z=[0,1,2].map(()=>F("b",{})),w=F("p",{class:"ap-popisek me-legenda"},F("span",{text:Rt.intenzita+":"}),...[0,1,2].map(q=>F("span",{},F("i",{class:"ap-cara me-int"+q,"aria-hidden":"true"}),Ei[q]+xi,z[q]))),H=F("span",{}),L=F("p",{class:"ap-popisek me-odhad-km"},F("i",{class:"ap-cara ap-prerusovana","aria-hidden":"true"}),H),P=F("h3",{class:"ap-sekce-nadpis",id:d+"-cisla"}),D=F("section",{class:"ap-sekce me-cisla","aria-labelledby":d+"-cisla"},P,h,F("div",{class:"me-pruh me-pruh-int","aria-hidden":"true"},...k),w,L),b=F("span",{class:"me-odecet-cas"}),M=F("b",{}),C=F("b",{}),O=F("span",{class:"me-odecet-hodnoty"},F("span",{},F("i",{class:"ap-cara ap-studene","aria-hidden":"true"}),...tu(mo,Hh),M),F("span",{},F("i",{class:"ap-cara ap-teple","aria-hidden":"true"}),...tu(vo,Gh),C)),N=F("span",{class:"me-odecet-nesviti",text:Rt.nesviti}),K=F("p",{class:"me-odecet"},b,O,N),ue=nn("svg",{class:"me-svg me-hned","aria-hidden":"true",focusable:"false"}),G=nn("defs"),$=nn("linearGradient",{id:d+"-teplo",x1:0,y1:0,x2:0,y2:1});[[0,.2],[.3,.04],[.75,0]].forEach(([q,Te])=>$.appendChild(nn("stop",{offset:q,class:"me-stop","stop-opacity":Te})));let B=nn("linearGradient",{id:d+"-auta",x1:0,y1:0,x2:0,y2:1});[[0,.22],[1,.03]].forEach(([q,Te])=>B.appendChild(nn("stop",{offset:q,class:"me-stop","stop-opacity":Te})));let Ue=nn("filter",{id:d+"-zare",filterUnits:"userSpaceOnUse"});Ue.appendChild(nn("feGaussianBlur",{stdDeviation:2.6})),G.append($,B,Ue);let re=nn("g",{class:"me-mrizka"}),Ce=nn("g",{class:"me-osa"}),Be=nn("path",{class:"me-auta-plocha",fill:`url(#${d}-auta)`}),nt=nn("path",{class:"me-auta-cara"}),pe=nn("text",{class:"me-auta-popis","text-anchor":"end"});pe.textContent=Rt.auta;let Ae=nn("path",{class:"me-plocha",fill:`url(#${d}-teplo)`}),we=nn("path",{class:"me-rozdil"}),De=nn("path",{class:"me-cara me-plan me-zare",filter:`url(#${d}-zare)`}),Ge=nn("path",{class:"me-cara me-plan"}),Ke=nn("path",{class:"me-cara me-provoz me-zare",filter:`url(#${d}-zare)`}),Ve=nn("path",{class:"me-cara me-provoz"});ue.append(G,re,Be,nt,pe,Ae,we,De,Ke,Ge,Ve,Ce);let it=F("i",{class:"me-tecka"}),je=F("div",{class:"me-ryska"},it),$e=F("i",{class:"me-tecka me-zkoum-plan"}),j=F("i",{class:"me-tecka me-zkoum-provoz"}),_t=F("div",{class:"me-zkoum"},$e,j),ie=F("div",{class:"me-graf",tabindex:"0",role:"slider","aria-label":Rt.noc+": "+Rt.graf,"aria-valuemin":15,"aria-valuemax":33,"aria-orientation":"horizontal"},ue,F("div",{class:"me-vrstva","aria-hidden":"true"},_t,je)),be=F("p",{class:"ap-popisek me-osa-popis"}),ze=F("p",{}),_e=F("details",{class:"ap-rozklik me-plan-rozklik"},F("summary",{text:Rt.planOdkud}),ze),me=F("table",{class:"ap-ctecka"}),A=F("h3",{class:"ap-sekce-nadpis",id:d+"-noc"}),g=F("section",{class:"ap-sekce me-noc","aria-labelledby":d+"-noc"},A,F("p",{class:"me-zaver",text:Rt.nocZaver}),K,ie,be,_e,me),I=F("p",{class:"me-rozsah"}),te=F("span",{class:"ap-cislo ap-stredni ap-studene"}),ye=F("span",{class:"ap-cislo ap-stredni ap-jadro"}),fe=F("span",{class:"ap-cislo ap-maly ap-studene"}),W=F("span",{class:"ap-cislo ap-maly ap-jadro"}),R=F("th",{scope:"row"}),Q=F("caption",{class:"ap-ctecka"}),oe=F("p",{class:"ap-popisek me-pozn"}),X=(q,Te,Ye)=>F("th",{scope:"col"},F("i",{class:"ap-cara "+Ye,"aria-hidden":"true"}),...tu(q,Te)),ge=F("section",{class:"ap-sekce me-energie","aria-labelledby":d+"-energie"},F("h3",{class:"ap-sekce-nadpis",id:d+"-energie",text:Rt.energie}),I,F("table",{class:"me-tabulka"},Q,F("thead",{},F("tr",{},F("td",{}),X(mo,Hh,"ap-studene"),X(vo,Gh,"ap-teple"))),F("tbody",{},F("tr",{},F("th",{scope:"row",text:Rt.zaRok}),F("td",{},te),F("td",{},ye)),F("tr",{},R,F("td",{},fe),F("td",{},W)))),oe),Se=F("p",{class:"ap-cislo ap-jadro me-penize-cislo"}),de=F("p",{class:"ap-popisek"}),Pe=F("section",{class:"ap-sekce me-penize","aria-labelledby":d+"-penize"},F("h3",{class:"ap-sekce-nadpis",id:d+"-penize",text:Rt.penize}),Se,de),We=F("p",{class:"ap-cislo ap-maly me-km"}),Ne=F("p",{class:"ap-popisek me-km-popis"}),ht=F("p",{class:"ap-popisek me-pozn"}),Y=F("section",{class:"ap-sekce me-silnice","aria-labelledby":d+"-silnice"},F("h3",{class:"ap-sekce-nadpis",id:d+"-silnice",text:Rt.silnice}),We,Ne,ht),Fe=F("div",{class:"me-pruh me-pruh-zdroje","aria-hidden":"true"}),Z=t_.map(q=>{let Te=F("span",{}),Ye=F("li",{class:"ap-radek"},F("span",{},F("i",{class:"ap-cara"+(q.odhad?" ap-prerusovana":""),style:"--me-jas:"+q.jas,"aria-hidden":"true"}),Us[q.i]),Te),vt=F("i",{class:"me-dil"+(q.odhad?" me-odhad":""),style:"--me-jas:"+q.jas});return Fe.appendChild(vt),{...q,hodnota:Te,radek:Ye,dil:vt}}),le=F("section",{class:"ap-sekce me-odkud","aria-labelledby":d+"-odkud"},F("h3",{class:"ap-sekce-nadpis",id:d+"-odkud",text:Rt.odkud}),Fe,F("ul",{class:"me-zdroje"},...Z.map(q=>q.radek))),Me=F("ul",{class:"ap-skupina me-fakty"}),he=F("p",{class:"ap-popisek me-pozn"}),Xe=F("section",{class:"ap-sekce me-olomouc"},F("details",{class:"ap-rozklik"},F("summary",{text:Rt.olomouc}),F("div",{},Me,he))),st=F("div",{class:"ap-panel-telo me-telo"},F("div",{class:"me-obsah"},F("p",{class:"me-uvod",text:Rt.uvod}),D,g,ge,Pe,Y,le,Xe));i.append(f,st),st.addEventListener("scroll",()=>{let q=st.scrollTop>2;f.classList.contains("je-odrolovano")!==q&&f.classList.toggle("je-odrolovano",q)},{passive:!0});let J=!0;function Ee(q){J||o.matches||!q.animate||q.animate([{opacity:.25},{opacity:1}],{duration:240,easing:"ease-out"})}function xe(q,Te){q.textContent!==Te&&(q.textContent=Te,Ee(q))}let Re=null,ut="",mt=0,tt=null,Lt=-1,Kt=null,yt={nahore:10,graf:132,mezera:16,auta:32,osa:22,vpravo:38},Ft=t.pravidlo.UROVNE,en=Math.min(...Ft),ot=()=>yt.nahore+yt.graf+yt.mezera+yt.auta+yt.osa,Pt=q=>(q-15)/18*(mt-yt.vpravo),Ht=q=>yt.nahore+(100-q)/(100-en)*yt.graf,Pn=()=>yt.nahore+yt.graf+yt.mezera,Vn=()=>Pn()+yt.auta,Dt=q=>Math.round(q*10)/10,u=([q,Te])=>Dt(q)+","+Dt(Te);function x(q){let Te=[];for(let Ye=Math.floor(a);Ye<l;Ye++){let vt=Ht(q[Ye%24]);Te.push([Pt(Math.max(Ye,a)),vt],[Pt(Math.min(Ye+1,l)),vt])}return Te}let E=q=>"M"+q.map(u).join("L");function S(q,Te){q.setAttribute("d",Te),q.style.d='path("'+Te+'")'}function T(){if(!Re||!mt)return;ue.setAttribute("viewBox","0 0 "+mt+" "+ot()),ue.setAttribute("height",ot()),[["x",-20],["y",-20],["width",mt+40],["height",ot()+40]].forEach(([Mt,un])=>Ue.setAttribute(Mt,un));let q=Re.noc;re.replaceChildren(...Ft.flatMap(Mt=>{let un=nn("text",{x:mt,y:Ht(Mt)+3.5,"text-anchor":"end"});return un.textContent=tn(Mt),[nn("line",{x1:0,x2:Dt(Pt(33)),y1:Ht(Mt),y2:Ht(Mt),class:Mt===en?"me-zaklad":""}),un]}));let Te=mt<440?[18,21,24,27,30]:[15,18,21,24,27,30,33];Ce.replaceChildren(...Te.map(Mt=>{let un=nn("text",{x:Dt(Pt(Mt)),y:Vn()+15,"text-anchor":Mt===15?"start":Mt===33?"end":"middle"});return un.textContent=zt(Mt),un}));let Ye=x(q.plan),vt=x(q.provoz),xt=E(Ye),kt=E(vt);S(Ge,xt),S(De,xt),S(Ve,kt),S(Ke,kt),S(we,xt+"L"+[...vt].reverse().map(u).join("L")+"Z"),S(Ae,kt+"L"+Dt(Pt(l))+","+Dt(Ht(en))+"L"+Dt(Pt(a))+","+Dt(Ht(en))+"Z");let mn=[];for(let Mt=15;Mt<33;Mt++)mn.push([Mt+.5,q.provoz_aut[Mt%24]]);let Yn=Math.max(...mn.map(Mt=>Mt[1]))||1,qn=Mt=>Vn()-Mt/Yn*(yt.auta-4),$n="M0,"+Dt(qn(mn[0][1])),Jt=0,an=qn(mn[0][1]);mn.forEach(([Mt,un])=>{let Cs=Pt(Mt),Rs=qn(un),xu=(Jt+Cs)/2;$n+="C"+Dt(xu)+","+Dt(an)+" "+Dt(xu)+","+Dt(Rs)+" "+Dt(Cs)+","+Dt(Rs),Jt=Cs,an=Rs}),$n+="L"+Dt(Pt(33))+","+Dt(an),S(nt,$n),S(Be,$n+"L"+Dt(Pt(33))+","+Vn()+"L0,"+Vn()+"Z"),pe.setAttribute("x",mt),pe.setAttribute("y",Pn()+21),[je,_t].forEach(Mt=>{Mt.style.top=yt.nahore-6+"px",Mt.style.height=Vn()-yt.nahore+6+"px"}),Lt=-1}function U(){let q=[];for(let Te=Math.floor(a);Te<l;Te++){let Ye=Te%24;q.push(F("tr",{},F("th",{scope:"row",text:zt(Math.max(Te,a))}),F("td",{text:tn(Re.noc.plan[Ye])}),F("td",{text:tn(Re.noc.provoz[Ye])})))}me.replaceChildren(F("caption",{text:Rt.noc+": průměrný výkon lamp po hodinách"}),F("thead",{},F("tr",{},F("th",{scope:"col",text:"hodina"}),F("th",{scope:"col",text:mo}),F("th",{scope:"col",text:vo}))),F("tbody",{},...q))}function ae(q,Te){q.textContent!==Te&&(q.textContent=Te)}let ee=q=>{let Te=hi(q),Ye=Math.floor(Te);return c(q)?[Re.noc.plan[Ye],Re.noc.provoz[Ye]]:null};function ce(){if(!Re)return;let q=tt!==null?tt:n.cas,Te=ee(q);ae(b,zt(q)),K.classList.contains("je-tma")===!!Te&&K.classList.toggle("je-tma",!Te),ae(M,Te?tn(Te[0]):jh),ae(C,Te?tn(Te[1]):jh);let Ye=ui(n.cas);if(!n.hraje&&Ye!==Kt){Kt=Ye;let vt=ee(Ye);ie.setAttribute("aria-valuenow",Ye),ie.setAttribute("aria-valuetext",zt(Ye)+(vt?", "+mo+" "+tn(vt[0])+", "+vo+" "+tn(vt[1]):", "+Rt.nesviti))}}function Oe(){if(!Re||!mt)return;let q=n.cas,Te=Math.floor(hi(q)),Ye=c(q);je.style.transform="translateX("+Dt(Pt(q))+"px)",(Te!==Lt||je.classList.contains("je-tma")===Ye)&&(Lt=Te,je.classList.toggle("je-tma",!Ye),it.style.top=Dt(Ht(Re.noc.provoz[Te])-yt.nahore+6)+"px"),ce()}function qe(){if(_t.classList.toggle("je-videt",tt!==null),tt!==null){let q=ee(tt);_t.style.transform="translateX("+Dt(Pt(tt))+"px)",$e.style.display=j.style.display=q?"":"none",q&&($e.style.top=Dt(Ht(q[0])-yt.nahore+6)+"px",j.style.top=Dt(Ht(q[1])-yt.nahore+6)+"px")}ce()}let He=q=>Math.max(15,Math.min(33,ui(q))),rt=q=>{let Te=q===null?null:He(q);Te!==tt&&(tt=Te,Re&&qe())},gt=q=>{let Te=ue.getBoundingClientRect();return 15+(q.clientX-Te.left)/(Te.width||1)*mt/(mt-yt.vpravo)*18},ct=null,V=(q,Te)=>{let Ye=He(gt(q));(Te||Ye!==n.cas)&&s({cas:Ye,...Te})};function ne(q){ct.jede=!0,ie.classList.add("je-tazeny"),rt(null);try{ie.setPointerCapture(q.pointerId)}catch{}V(q,{hraje:!1})}ie.addEventListener("pointerdown",q=>{q.button||(ct={id:q.pointerId,x:q.clientX,y:q.clientY,jede:!1},q.pointerType==="mouse"&&ne(q))}),ie.addEventListener("pointermove",q=>{if(ct&&ct.id===q.pointerId){if(ct.jede){V(q);return}let Te=Math.abs(q.clientX-ct.x),Ye=Math.abs(q.clientY-ct.y);if(Te>6&&Te>Ye){ne(q);return}}q.pointerType==="mouse"&&!ct&&rt(gt(q))});let se=(q,Te)=>{!ct||ct.id!==q.pointerId||(Te&&!ct.jede&&V(q,{hraje:!1}),ct=null,ie.classList.remove("je-tazeny"))};ie.addEventListener("pointerup",q=>se(q,!0)),ie.addEventListener("pointercancel",q=>se(q,!1)),ie.addEventListener("pointerleave",q=>{q.pointerType==="mouse"&&rt(null)}),ie.addEventListener("keydown",q=>{if(q.ctrlKey||q.metaKey||q.altKey)return;let Te={ArrowLeft:-.25,ArrowDown:-.25,ArrowRight:.25,ArrowUp:.25,PageDown:-1,PageUp:1}[q.key],Ye=null;Te!==void 0?Ye=n.cas+(q.shiftKey&&Math.abs(Te)<1?Te*4:Te):q.key==="Home"?Ye=15:q.key==="End"&&(Ye=33),Ye!==null&&(q.preventDefault(),s({cas:He(Ye),hraje:!1}))});function ke(){let q=sn(n);Re=t.mesto(n.den,q);let Te=t.pocty,Ye=t.texty;xe(P,"Z"+xi+Re.kmSRozpisemText+" "+Rt.zKm);let vt=Re.kmTlumiText===Re.kmLisiText;if(h.classList.toggle("je-dve",vt),m.obal.hidden=vt,xe(_.pod,vt?Rt.tlumiLisi:Rt.tlumi),[[y.cislo,Bt(Re.intenzitaKm[0])],[_.cislo,Re.kmTlumiText],[m.cislo,Re.kmLisiText]].forEach(([xt,kt])=>{xt.dataset.text!==kt&&(xt.dataset.text=kt,Wh(xt,kt),Ee(xt))}),k.forEach((xt,kt)=>{xt.style.flexGrow=Re.intenzitaKm[kt]}),z.forEach((xt,kt)=>xe(xt,Bt(Re.intenzitaKm[kt]))),xe(H,Rt.odhadKm(Bt(Re.zdrojKm[0]))),xe(A,Rt.noc+" · "+(Rt.dny[n.den]||Rt.dny.pracovni)),xe(be,Rt.osa(Re.kmSRozpisemText)),_e.hidden=!Ye.plan,Ye.plan&&ae(ze,Ye.plan),xe(I,Rt.rozsah(Bt(Re.energie.km),Re.kmSRozpisemText)),xe(te,dn(Re.energie.plan)),xe(ye,dn(Re.energie.provoz)),xe(fe,dn(Re.energieNoc.plan)),xe(W,dn(Re.energieNoc.provoz)),xe(R,Rt.noci[n.den]||Rt.noci.pracovni),Q.textContent=Re.energie.text+" "+(Rt.noci[n.den]||Rt.noci.pracovni)+": "+Re.energieNoc.text,xe(oe,Re.energie.pozn),Pe.hidden=!Re.penize,Re.penize){let xt=Re.penize.text,kt=xt.indexOf(xi);Se.replaceChildren(kt<0?xt:xt.slice(0,kt),...kt<0?[]:[F("span",{class:"ap-jednotka",text:xt.slice(kt+1)})]),de.textContent=Re.penize.pod}Xe.hidden=!Re.olomouc,Re.olomouc&&!Me.childElementCount&&(Me.replaceChildren(...i_.filter(xt=>Re.olomouc.texty[xt]).map(xt=>F("li",{},s_(Re.olomouc.texty[xt])))),he.textContent=Re.olomouc.texty.zdroj),Wh(We,Re.kmSRozpisemText,Rt.kmSRozpisem),xe(Ne,Te.texty.km+" · "+Te.texty.ulic),Z.forEach(xt=>{xe(xt.hodnota,Bt(Re.zdrojKm[xt.i])),xt.dil.style.flexGrow=Re.zdrojKm[xt.i]}),xe(ht,Te.texty.dalnice),T(),U(),Kt=null}let Ie=()=>n.pohled==="mesto"&&!i.closest("[hidden]")&&i.getClientRects().length>0,lt=()=>[n.den,n.den==="zapas"?n.sport+n.zacatek:"",t.verze].join("|"),at=0;function pt(){if(at=0,!Ie())return;let q=Math.round(ie.clientWidth),Te=lt(),Ye=q&&q!==mt;Ye&&(ue.classList.add("me-hned"),mt=q),Te!==ut?(ut=Te,ke()):Ye&&T(),Oe(),tt!==null&&qe(),(J||Ye)&&requestAnimationFrame(()=>requestAnimationFrame(()=>ue.classList.remove("me-hned"))),J=!1}let St=()=>{at||(at=requestAnimationFrame(pt))};r((q,Te)=>{(Te.has("cas")||Te.has("hraje")||Te.has("pohled")||Te.has("den")||Te.has("sport")||Te.has("zacatek")||Te.has("ulice")||Te.has("usek")||Te.has("kapacita")||Te.has("rezerva")||Te.has("norma"))&&St()}),new ResizeObserver(St).observe(ie),St()}var r_="http://www.w3.org/2000/svg",ta=At,a_='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',Zh={hokej:"Večer hokeje",fotbal:"Večer fotbalu"},o_=6,l_=0,c_=()=>typeof matchMedia<"u"&&matchMedia("(prefers-reduced-motion: reduce)").matches;function Nt(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.textContent=t),n}function Wt(i,e){let t=document.createElementNS(r_,i);for(let n in e)t.setAttribute(n,e[n]);return t}function u_(...i){c_()||i.forEach(e=>{e&&e.animate&&e.animate([{opacity:0},{opacity:1}],{duration:150,easing:"ease"})})}function d_(i){let e=/^([^:]{2,20}:)\s(.*)$/s.exec(i||"");return e?[e[1],e[2]]:["",i||""]}function Yh(i){return i===-1?"hodina před začátkem":i===0?"první hodina od začátku":i<0?-i-1+"–"+-i+ta+"h před začátkem":i+"–"+(i+1)+ta+"h po začátku"}var qh=i=>i===0?"začátek":(i<0?is:"+")+Je(Math.abs(i),Number.isInteger(i)?0:1)+ta+"h";function h_(i){let e=i/3,t=Math.pow(10,Math.floor(Math.log10(e)));return[1,2,2.5,5,10].map(n=>n*t).find(n=>n>=e)||10*t}function p_(i,e){let t=i.length,n=[],s=new Array(t).fill(0);for(let r=0;r<t-1;r++)n.push((e[r+1]-e[r])/(i[r+1]-i[r]));for(let r=1;r<t-1;r++)s[r]=n[r-1]*n[r]<=0?0:(n[r-1]+n[r])/2;for(let r=0;r<t-1;r++){if(n[r]===0){s[r]=0,s[r+1]=0;continue}let o=s[r]/n[r],a=s[r+1]/n[r],l=o*o+a*a;if(l>9){let c=3/Math.sqrt(l);s[r]=c*o*n[r],s[r+1]=c*a*n[r]}}return s}function $h(i,e){let t=i.length>1?p_(i,e):[0];return{cesta(n,s,r,o){let a="M"+n(r).toFixed(1)+","+s(e[0]).toFixed(1)+"L"+n(i[0]).toFixed(1)+","+s(e[0]).toFixed(1);for(let l=0;l<i.length-1;l++){let c=i[l+1]-i[l];a+="C"+n(i[l]+c/3).toFixed(1)+","+s(e[l]+t[l]*c/3).toFixed(1)+" "+n(i[l+1]-c/3).toFixed(1)+","+s(e[l+1]-t[l+1]*c/3).toFixed(1)+" "+n(i[l+1]).toFixed(1)+","+s(e[l+1]).toFixed(1)}return a+"L"+n(o).toFixed(1)+","+s(e[e.length-1]).toFixed(1)},v(n){let s=i.length;if(n<=i[0])return e[0];if(n>=i[s-1])return e[s-1];let r=0;for(;n>i[r+1];)r++;let o=i[r+1]-i[r],a=(n-i[r])/o,l=a*a,c=l*a;return(2*c-3*l+1)*e[r]+(c-2*l+a)*o*t[r]+(-2*c+3*l)*e[r+1]+(c-l)*o*t[r+1]}}}function Kh(i,e){let{model:t,stav:n,pri:s,akce:r}=e,o="za"+ ++l_,a=Nt("div","ap-panel-hlava za-hlava"),l=Nt("h2","ap-nadpis",Zh.hokej);l.id=o+"-nadpis",l.tabIndex=-1;let c=Nt("button","ap-tlacitko ap-tiche za-ke");c.type="button",c.innerHTML=a_,c.append("Ke stadionu");let d=Nt("p","ap-podnadpis za-podnadpis");a.append(l,c,d);let p=Nt("div","ap-panel-telo za-telo"),f=Nt("div","za-obsah"),v=Nt("div","za-cislo-radek"),y=Nt("p","ap-cislo ap-jadro za-cislo"),_=Nt("p","za-veta");v.append(y,_);let m=Nt("figure","za-graf"),h=Nt("div","za-odecet");h.setAttribute("aria-hidden","true");let k=Nt("span","za-kdy","aut za hodinu"),z=Nt("span","za-rada"),w=Nt("span","za-rada"),H=Nt("span","za-hodnota","den zápasu"),L=Nt("span","za-hodnota","běžný den");z.append(Nt("i","ap-cara za-znacka-zapas"),H),w.append(Nt("i","ap-cara za-znacka-bezne"),L),h.append(k,z,w);let P=Nt("div","za-plocha");P.tabIndex=0,P.setAttribute("role","slider"),P.setAttribute("aria-label","Auta za hodinu na vjezdu parkoviště podle hodiny vůči začátku zápasu, v den zápasu a běžně"),P.setAttribute("aria-orientation","horizontal");let D=Wt("svg",{class:"za-svg","aria-hidden":"true",focusable:"false"}),b=Wt("defs",{}),M=Wt("linearGradient",{id:o+"-prechod",gradientUnits:"userSpaceOnUse",x1:0,x2:0});M.append(Wt("stop",{offset:0,class:"za-stop","stop-opacity":.5}),Wt("stop",{offset:.55,class:"za-stop","stop-opacity":.14}),Wt("stop",{offset:1,class:"za-stop","stop-opacity":0}));let C=Wt("filter",{id:o+"-zare",x:"-10%",y:"-40%",width:"120%",height:"180%"});C.appendChild(Wt("feGaussianBlur",{stdDeviation:2.6})),b.append(M,C);let O=Wt("rect",{class:"za-pasmo",y:0}),N=Wt("line",{class:"za-pasmo-hrana",y1:0}),K=Wt("line",{class:"za-pasmo-hrana",y1:0}),ue=Wt("g",{class:"za-mrizka"}),G=Wt("line",{class:"za-zakladna",x1:0}),$=Wt("line",{class:"za-zacatek",y1:0}),B=Wt("path",{class:"za-bezne"}),Ue=Wt("path",{class:"za-svetlo",fill:"url(#"+o+"-prechod)"}),re=Wt("path",{class:"za-zare",filter:"url(#"+o+"-zare)"}),Ce=Wt("path",{class:"za-cara"}),Be=Wt("g",{class:"za-najeti"}),nt=Wt("g",{class:"za-najeti"}),pe=Wt("rect",{y:0,class:"za-sloupec"}),Ae=Wt("circle",{r:2.75,class:"za-bod-bezne"}),we=Wt("circle",{r:3.5,class:"za-bod"});Be.append(pe),nt.append(Ae,we);let De=Wt("g",{class:"za-ryska"}),Ge=Wt("path",{}),Ke=Wt("circle",{cx:0,r:3});De.append(Ge,Ke),D.append(b,O,Be,ue,G,N,K,$,B,Ue,re,Ce,De,nt);let Ve=Nt("div","za-popisky");Ve.setAttribute("aria-hidden","true");let it=Nt("span","za-pasmo-popisek","lampy naplno");P.append(D,Ve,it);let je=Nt("div","za-osa");je.setAttribute("aria-hidden","true"),m.append(h,P,je);let $e=Nt("div","za-dvoji"),j=Nt("p","za-druh za-zmereno"),_t=Nt("p","za-druh za-navrh");$e.append(j,_t),f.append(v,m,$e),p.appendChild(f),i.replaceChildren(a,p);let ie=null,be="",ze=-1,_e=-1,me=null,A=!0,g=!0,I={w:0,h:0},te=null,ye=null,fe=null,W=[],R=[],Q=[];c.addEventListener("click",()=>{ie&&r.prelet({x:ie.x,y:ie.y})});function oe(Z,le,Me){let[he,Xe]=d_(le),st=Nt("i","ap-cara"+(Me?" ap-prerusovana":""));st.setAttribute("aria-hidden","true");let J=Nt("span","za-druh-text");he?J.append(Nt("strong",null,he)," "+Xe):J.textContent=Xe,Z.replaceChildren(st,J)}function X(){l.textContent=Zh[ie.sport]||"Večer zápasu";let Z=null;for(let Xe of ie.useky){let st=t.uliceUseku[Xe];if(st<0)continue;let J=t.rozpisUlice(st,"pracovni",{sport:ie.sport,zacatek:n.zacatek}).zapasText,Ee=J&&/\d{1,2}:\d{2}–\d{1,2}:\d{2}/.exec(J);Z=Ee?Ee[0]:J?ie.oknoText:null;break}let le=ie.sviti!==void 0?!!ie.sviti:!!Z;d.textContent=le?ie.misto+" · "+Bt(ie.km)+" ulic naplno "+(ie.svitiText||Z||ie.oknoText):ie.misto+" · okno "+ie.oknoText+" končí před rozsvícením";let Me=ie.graf,he=ie.predZacatkem;if(v.hidden=!he,m.hidden=!Me,he&&(y.textContent=he.nasobek+"×",_.textContent="víc aut na vjezdu parkoviště hodinu před začátkem než v běžný den"),j.hidden=!ie.zmereno,ie.zmereno&&oe(j,ie.zmereno,!1),oe(_t,ie.navrh,!0),c.setAttribute("aria-label","Ke stadionu: "+ie.misto+" na mapě"),Me){R=Me.hodina_vuci_zacatku.slice(),W=R.map(J=>J+.5);let Xe=J=>Me.vjezd_v_den_zapasu[J]!=null,st=R.map((J,Ee)=>Ee).filter(Xe);fe=st.length>1?$h(st.map(J=>W[J]),st.map(J=>Me.vjezd_v_den_zapasu[J])):null,fe||(m.hidden=!0),(_e<0||_e>=R.length)&&(_e=Math.max(0,R.indexOf(-1)))}}function ge(){let Z=ie&&ie.graf;if(!Z||!fe)return;let le=P.clientWidth,Me=P.clientHeight;if(!le||!Me)return;I={w:le,h:Me},D.setAttribute("width",le),D.setAttribute("height",Me),D.setAttribute("viewBox","0 0 "+le+" "+Me);let he=R[0],Xe=R[R.length-1]+1,st=[...Z.vjezd_v_den_zapasu,...Z.vjezd_bezne].filter(ot=>ot!=null),J=Math.max(1,...st)*1.06;te=ot=>(ot-he)/(Xe-he)*le,ye=ot=>Me-ot/J*(Me-o_),M.setAttribute("y1",ye(J)),M.setAttribute("y2",Me);let Ee=ie.od-n.zacatek,xe=ie.do-n.zacatek,Re=te(Math.max(he,Ee)),ut=te(Math.min(Xe,xe));O.setAttribute("x",Re),O.setAttribute("width",Math.max(0,ut-Re)),O.setAttribute("height",Me),[[N,Ee],[K,xe]].forEach(([ot,Pt])=>{let Ht=Math.round(te(Pt))+.5,Pn=Pt>he&&Pt<Xe;ot.setAttribute("x1",Ht),ot.setAttribute("x2",Ht),ot.setAttribute("y2",Me),ot.style.display=Pn?"":"none"}),it.style.left=ut+"px";let mt=Math.round(te(0))+.5;$.setAttribute("x1",mt),$.setAttribute("x2",mt),$.setAttribute("y2",Me),G.setAttribute("x2",le),G.setAttribute("y1",Me-.5),G.setAttribute("y2",Me-.5);let tt=h_(J);ue.replaceChildren(),Ve.replaceChildren();for(let ot=tt;ot<J-tt*.15;ot+=tt){let Pt=Math.round(ye(ot))+.5;ue.appendChild(Wt("line",{x1:0,x2:le,y1:Pt,y2:Pt}));let Ht=Nt("span","za-mrizka-popisek",Je(ot));Ht.style.top=Pt+"px",Ve.appendChild(Ht)}let Lt=R.map((ot,Pt)=>Pt).filter(ot=>Z.vjezd_bezne[ot]!=null);B.setAttribute("d",Lt.length?$h(Lt.map(ot=>W[ot]),Lt.map(ot=>Z.vjezd_bezne[ot])).cesta(te,ye,he,Xe):"");let Kt=fe.cesta(te,ye,he,Xe);Ce.setAttribute("d",Kt),re.setAttribute("d",Kt),Ue.setAttribute("d",Kt+"L"+le+","+Me+"L0,"+Me+"Z"),je.replaceChildren(),[[Ee,qh(Ee)],[0,"začátek"],[xe,qh(xe)]].filter(([ot])=>ot>=he&&ot<=Xe).forEach(([ot,Pt])=>{let Ht=Nt("span",null,Pt),Pn=(ot-he)/(Xe-he);Ht.style.left=Pn*100+"%",Ht.style.transform=Pn<.06?"none":Pn>.94?"translateX(-100%)":"translateX(-50%)",je.appendChild(Ht)}),pe.setAttribute("height",Me);let Ft=P.getBoundingClientRect(),en=Ft.width/le||1;Q=[it,...Ve.children].map(ot=>ot.getBoundingClientRect()).filter(ot=>ot.width>0).map(ot=>({l:(ot.left-Ft.left)/en-3,r:(ot.right-Ft.left)/en+3,t:Math.max(0,(ot.top-Ft.top)/en-2),b:(ot.bottom-Ft.top)/en+2})).sort((ot,Pt)=>ot.t-Pt.t),We(),Se()}function Se(){if(!ie||!ie.graf||!te||!fe)return;let Z=n.cas-n.zacatek,le=R[0],Me=R[R.length-1]+1;if(Z<le||Z>Me){De.style.display="none";return}De.style.display="";let he=Math.round(te(Z))+.5;De.setAttribute("transform","translate("+he+",0)");let Xe="M0,0",st=0;for(let J of Q)he>=J.l&&he<=J.r&&J.b>st&&(J.t>st&&(Xe+="V"+J.t.toFixed(1)),st=J.b,Xe+="M0,"+st.toFixed(1));Ge.setAttribute("d",Xe+"V"+I.h),Ke.setAttribute("cy",ye(fe.v(Z)).toFixed(1))}function de(Z){let le=ie.graf;return{o:R[Z],zapas:le.vjezd_v_den_zapasu[Z],bezne:le.vjezd_bezne[Z]}}function Pe(Z){let{o:le,zapas:Me,bezne:he}=de(Z);return Yh(le)+": v den zápasu "+(Me==null?"bez dat":Je(Me)+ta+"aut")+", běžně "+(he==null?"bez dat":Je(he)+ta+"aut")+" za hodinu"}function We(){if(!ie||!ie.graf)return;let Z=P.classList.contains("je-vybrano");if(P.setAttribute("aria-valuemin",0),P.setAttribute("aria-valuemax",R.length-1),P.setAttribute("aria-valuenow",_e),P.setAttribute("aria-valuetext",Pe(_e)),!Z){k.textContent="aut za hodinu",H.textContent="den zápasu",L.textContent="běžný den",h.classList.remove("je-odecet");return}let{o:le,zapas:Me,bezne:he}=de(_e);if(h.classList.add("je-odecet"),k.textContent=Yh(le),H.textContent=Me==null?"–":Je(Me),L.textContent=he==null?"–":Je(he),!te)return;let Xe=te(W[_e]),st=Math.round(te(le)),J=Math.round(te(le+1));pe.setAttribute("x",st),pe.setAttribute("width",J-st),we.setAttribute("cx",Xe.toFixed(1)),Ae.setAttribute("cx",Xe.toFixed(1)),we.style.display=Me==null?"none":"",Ae.style.display=he==null?"none":"",Me!=null&&we.setAttribute("cy",ye(Me).toFixed(1)),he!=null&&Ae.setAttribute("cy",ye(he).toFixed(1))}function Ne(Z){if(!(!ie||!ie.graf)){if(Z===null){P.classList.remove("je-vybrano"),We();return}_e=Math.max(0,Math.min(R.length-1,Z)),P.classList.add("je-vybrano"),We()}}function ht(Z){let le=P.getBoundingClientRect();if(!le.width)return _e;let Me=R[0],he=R[R.length-1]+1,Xe=Me+(Z.clientX-le.left)/le.width*(he-Me),st=R.findIndex(J=>Xe<J+1);return st<0?R.length-1:st}P.addEventListener("pointermove",Z=>{(Z.pointerType==="mouse"||me&&me===Z.pointerId)&&Ne(ht(Z))}),P.addEventListener("pointerleave",Z=>{Z.pointerType==="mouse"&&document.activeElement!==P&&Ne(null)}),P.addEventListener("pointerdown",Z=>{Z.pointerType!=="mouse"&&(me=Z.pointerId,Ne(ht(Z)))});let Y=()=>{me=null};P.addEventListener("pointerup",Y),P.addEventListener("pointercancel",Y),P.addEventListener("focus",()=>{Ne(_e)}),P.addEventListener("blur",()=>{Ne(null)}),P.addEventListener("keydown",Z=>{let le={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[Z.key];if(le){Ne(_e+le),Z.preventDefault();return}if(Z.key==="Home"){Ne(0),Z.preventDefault();return}Z.key==="End"&&(Ne(R.length-1),Z.preventDefault())});function Fe(Z){if(n.den!=="zapas"){g=!0;return}if(!A){g=!0;return}let le=n.sport+"|"+n.zacatek+"|"+t.verze;if(le!==be||g){let Me=t.zapasInfo(n.sport,n.zacatek);if(!Me)return;let he=!ie||ie.sport!==Me.sport;ie=Me,be=le,ze=t.verze,X(),ge(),Z&&he&&u_(a,f)}else Se();g=!1}s((Z,le)=>{if(Z.den!=="zapas"){g=g||le.has("sport")||le.has("zacatek");return}if(le.has("den")||le.has("sport")||le.has("zacatek")||t.verze!==ze){Fe(!le.has("den"));return}le.has("cas")&&(A&&!g?Se():g=!0)}),typeof ResizeObserver<"u"&&new ResizeObserver(()=>{ie&&n.den==="zapas"&&A&&ge()}).observe(P),typeof IntersectionObserver<"u"&&new IntersectionObserver(Z=>{let le=A;A=Z[Z.length-1].isIntersecting,A&&!le&&g&&Fe(!1)}).observe(i),document.fonts&&document.fonts.ready&&document.fonts.ready.then(()=>{ie&&n.den==="zapas"&&ge()}),Fe(!1)}var Cn=At,f_={min:600,max:1800,krok:50},m_={min:0,max:40,krok:1},tp={kapacita:yn.kapacita,rezerva:yn.rezerva,norma:yn.norma},Jh="Vlastní nastavení, čísla se liší od prezentace",v_="Čísla se liší od prezentace",iu={krizek:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',pozor:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 8v5M12 16.2v.1"/></svg>',sipka:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 7l5 5-5 5"/></svg>'},g_=new Set(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown"]),su=()=>typeof matchMedia<"u"&&matchMedia("(prefers-reduced-motion: reduce)").matches,y_=()=>typeof matchMedia<"u"&&matchMedia("(max-width: 640px)").matches;function et(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.textContent=t),n}function go(i,e,t){let n=et("button",i);return n.type="button",t&&(n.innerHTML=t),e&&n.append(e),n}function x_(i){!su()&&i.animate&&i.animate([{opacity:.15},{opacity:1}],{duration:150,easing:"ease"})}function di(i,e,t){i.textContent!==e&&(i.textContent=e,t&&x_(i))}function __(i,e){let t=null,n=0,s=0,r=0,o=0;function a(l){let c=Math.min(1,(l-r)/400),d=1-Math.pow(1-c,3);t=c>=1?s:n+(s-n)*d,i.textContent=e(t),o=c<1?requestAnimationFrame(a):0}return(l,c)=>{if(s=l,t===null||c||su()){o&&cancelAnimationFrame(o),o=0,t=l,i.textContent=e(l);return}l===t&&!o||(n=t,r=performance.now(),o||(o=requestAnimationFrame(a)))}}var M_=i=>Je(i,Math.abs(i*10-Math.round(i*10))<1e-9?1:2),Qh=i=>i==null?"netlumí se":"od"+Cn+zt(i),ep=(i,e)=>Je(Math.round(i/e*100)),nu=i=>dn(i,1),b_=i=>Bt(i).replace(Cn+"km","");function np(i,e){let{model:t,stav:n,nastav:s,pri:r}=e,o=null,a=()=>o||(o=Ir(window.MAPA,window.DATA)),l=0;function c(){if(o||l)return;let R=()=>{l=0,n.pohled==="pravidlo"&&a()};l=typeof requestIdleCallback=="function"?requestIdleCallback(R,{timeout:1500}):setTimeout(R,400)}let d=et("header","ap-panel-hlava pr-hlava"),p=et("h2","ap-nadpis","Pravidlo");p.id="pr-nadpis",p.tabIndex=-1;let f=go("ap-ikona ap-kulata","",iu.krizek);f.setAttribute("aria-label","Zavřít pohled Pravidlo"),f.addEventListener("click",()=>s({pohled:"mapa"})),d.append(p,f);let v=et("div","ap-panel-telo pr-telo");i.replaceChildren(d,v),v.addEventListener("scroll",()=>d.classList.toggle("je-odrolovano",v.scrollTop>0),{passive:!0});let y=et("p","pr-uvod","Evropský návod říká „maximální kapacita“ bez čísla, "+Je(yn.kapacita)+Cn+"aut na pruh je náš předpoklad.");function _(R){let Q=et("div","pr-posuvnik"),oe=et("div","pr-posuvnik-hlava"),X=et("label","pr-posuvnik-nazev",R.nazev);X.htmlFor=R.id;let ge=et("output","pr-posuvnik-hodnota");ge.setAttribute("for",R.id),ge.setAttribute("aria-hidden","true"),oe.append(X,ge);let Se=et("div","pr-draha");Se.style.setProperty("--vychozi",((R.vychozi-R.min)/(R.max-R.min)).toFixed(4));let de=et("input","ap-posuvnik");Object.assign(de,{type:"range",id:R.id,min:R.min,max:R.max,step:R.krok});let Pe=et("div","pr-osa");if(Pe.setAttribute("aria-hidden","true"),Pe.append(et("span","pr-osa-od",R.osa(R.min)),et("span","pr-osa-vychozi","výchozí "+R.osa(R.vychozi)),et("span","pr-osa-do",R.osa(R.max))),Se.append(de,Pe),Q.append(oe,Se),R.popis){let he=et("p","ap-popisek pr-posuvnik-popis");he.id=R.id+"-popis",de.setAttribute("aria-describedby",he.id),Q.appendChild(he),R.popisEl=he}function We(he){de.value=he,de.style.setProperty("--hodnota",(100*(he-R.min)/(R.max-R.min)).toFixed(2)+"%"),di(ge,R.text(he)),de.setAttribute("aria-valuetext",R.ctecka(he))}let Ne=null,ht=!1,Y=0,Fe=null;function Z(){if(ht=!1,Ne===null)return;let he=Ne;Ne=null;let Xe=performance.now();s({[R.klic]:he});let st=performance.now();Y=st+(st-Xe)}function le(){if(ht)return;ht=!0;let he=Y-performance.now();he>1?setTimeout(()=>requestAnimationFrame(Z),he):requestAnimationFrame(Z)}let Me=!1;return de.addEventListener("input",()=>{let he=+de.value;if(We(he),Ne=he,Fe!==null&&!Me){Me=!0;return}le()}),de.addEventListener("change",Z),de.addEventListener("keydown",he=>{g_.has(he.key)&&he.stopPropagation()}),de.addEventListener("pointerdown",he=>{Fe=he.pointerType==="touch"?n[R.klic]:null,Me=!1}),de.addEventListener("pointerup",()=>{Fe=null,Ne!==null&&le()}),de.addEventListener("pointercancel",()=>{if(Fe===null)return;let he=Fe;Fe=null,Ne=null,We(he),n[R.klic]!==he&&s({[R.klic]:he})}),{el:Q,vstup:de,obnov(){Ne===null&&(+de.value!==n[R.klic]||!ge.textContent)&&We(n[R.klic])},popis:R.popisEl||null}}let m=et("section","ap-sekce pr-nastaveni");m.setAttribute("aria-labelledby","pr-nastaveni-nadpis");let h=et("div","pr-sekce-hlava"),k=et("h3","ap-sekce-nadpis","Nastavení");k.id="pr-nastaveni-nadpis";let z=go("ap-tlacitko ap-tiche ap-male pr-vratit","Vrátit výchozí");z.addEventListener("click",()=>{s(tp),w.vstup.focus({preventScroll:!0})}),h.append(k,z);let w=_({id:"pr-kapacita",klic:"kapacita",nazev:"Kapacita na pruh",...f_,vychozi:yn.kapacita,text:R=>Je(R)+Cn+"aut/h",osa:R=>Je(R),ctecka:R=>Je(R)+" aut za hodinu na pruh"}),H=_({id:"pr-rezerva",klic:"rezerva",nazev:"Rezerva",...m_,vychozi:yn.rezerva,popis:!0,text:R=>Je(R)+Cn+"%",osa:R=>Je(R)+Cn+"%",ctecka:R=>Je(R)+" procent"}),L=et("label","ap-zaskrtni pr-norma"),P=et("span","pr-norma-text");P.append(et("span","pr-norma-nazev","Vícepruhové silnice podle normy"),et("span","pr-norma-pod","hranice 65 a 35"+Cn+"% místo 45 a 15"+Cn+"%"));let D=et("input","ap-spinac");D.type="checkbox",D.setAttribute("role","switch"),D.addEventListener("change",()=>s({norma:D.checked})),L.append(P,D),m.append(h,w.el,H.el,L);let b=et("h3","ap-sekce-nadpis pr-oddil pr-ucinek-nadpis","Co to udělá");b.id="pr-ucinek-nadpis";let M=et("div","pr-ulice");M.hidden=!0;let C=et("p","pr-ulice-jmeno"),O=et("p","pr-ulice-veta"),N=et("div","ap-radek pr-ulice-radek"),K=et("span","pr-ulice-od"),ue=et("span","pr-ulice-vychozi"),G=et("span","pr-ulice-hodnota");G.append(K,ue),N.append(et("span","","Podle provozu tlumí"),G),M.append(C,O,N);function $(R,Q){let oe=et("div","pr-udaj"),X=et("span","ap-cislo ap-maly pr-udaj-cislo"),ge=et("span","ap-popisek pr-udaj-vychozi");oe.append(X,et("span","ap-popisek pr-udaj-nazev",R),ge);let Se=__(X,Q);return{el:oe,nastav(de,Pe,We){Se(de,We),di(ge,"výchozí "+Q(Pe));let Ne=Q(de)!==Q(Pe);oe.classList.toggle("pr-jine",Ne),ge.setAttribute("aria-hidden",String(!Ne))}}}let B=$("tlumí se podle provozu",Bt),Ue=$("energie tlumených ulic",nu),re=et("div","pr-souhrn");re.setAttribute("role","group"),re.setAttribute("aria-labelledby","pr-ucinek-nadpis"),re.append(B.el,Ue.el);let Ce=et("div","pr-strazce");Ce.setAttribute("aria-hidden","true");let Be=et("div","pr-intenzita"),nt=et("div","pr-pruh");nt.setAttribute("aria-hidden","true");let pe=et("div","pr-pruh-svetlo");pe.append(et("i","pr-pruh-nizka"),et("i","pr-pruh-stredni"),et("i","pr-pruh-vysoka")),nt.append(pe,et("b","pr-pruh-ryska pr-ryska-1"),et("b","pr-pruh-ryska pr-ryska-2"));let Ae=et("ul","pr-legenda"),we=Ei.map((R,Q)=>{let oe=et("li","pr-legenda-"+Q),X=et("span","pr-legenda-km");return oe.append(et("span","ap-tecka"),et("span","",R),X),Ae.appendChild(oe),X}),De=et("p","ap-popisek pr-legenda-vychozi");Be.append(et("p","pr-intenzita-nazev","Ulice podle provozu ve špičce"),nt,Ae,De);let Ge=et("p","ap-popisek pr-ucinek-pozn"),Ke=et("p","ap-ctecka");Ke.setAttribute("aria-live","polite");let Ve=et("section","ap-sekce pr-oddil pr-pevne");Ve.setAttribute("aria-labelledby","pr-pevne-nadpis");let it=et("h3","ap-sekce-nadpis","Pevně dané");it.id="pr-pevne-nadpis";let je=et("ul","ap-skupina pr-pevne-skupina"),$e=et("span","pr-pevne-hodnota"),j=(R,Q)=>{let oe=et("li","ap-radek");return oe.append(et("span","",R),Q),oe};je.append(j("Hranice vysoké a nízké intenzity",$e),j("Výkon lamp",et("span","pr-pevne-hodnota",t.pravidlo.UROVNE.join(" / ")+Cn+"%"))),Ve.append(it,je);let _t=et("section","ap-sekce pr-odkud");_t.setAttribute("aria-labelledby","pr-odkud-nadpis");let ie=et("h3","ap-sekce-nadpis","Odkud pravidlo je");ie.id="pr-odkud-nadpis";let be=(R,Q)=>{let oe=et("p","pr-odkud-veta");return oe.append(et("strong","",R),Q),oe};_t.append(ie,be("Z evropského návodu CEN/TR"+Cn+"13201-1"," jsou hranice 45 a 15"+Cn+"%, špičková hodina a „stupeň intenzity = třída osvětlení“."),be("Z plánu města"," jsou úrovně 100, 75 a 50"+Cn+"% a rozpisy podle hodin."),be("Naše"," jsou kapacita, rezerva a počítání po hodinách ze změřeného provozu.")),v.append(y,m,b,M,re,Ce,Be,Ge,Ke,Ve,_t),typeof IntersectionObserver=="function"&&new IntersectionObserver(([R])=>{let Q=R.rootBounds;re.classList.toggle("je-prilepeny",!R.isIntersecting&&!!Q&&R.boundingClientRect.top>=Q.bottom-1)},{root:v}).observe(Ce);let ze="",_e="",me=!0,A=0,g=0;function I(){w.obnov(),H.obnov(),D.checked!==n.norma&&(D.checked=n.norma);let R=Is();z.classList.toggle("pr-skryte",!R),z.setAttribute("aria-hidden",String(!R)),z.tabIndex=R?0:-1;let Q=t.pravidlo;H.popis&&di(H.popis,n.rezerva?"Auta za hodinu × "+M_(Q.REZERVA)+" před porovnáním s hranicemi":"Auta za hodinu se porovnávají bez rezervy");let oe=Je(Q.VYSOKA*100)+" a "+Je(Q.NIZKA*100)+Cn+"%",X=oe+(n.norma?"|n":"");if($e.dataset.klic!==X){$e.dataset.klic=X;let ge=[et("span","",oe)];if(n.norma){let Se=Q.kapacitaUlice(2),de=Q.hranice(2,!0);ge.push(et("span","","vícepruhové "+ep(de.vysoka,Se)+" a "+ep(de.nizka,Se)+Cn+"%"))}$e.replaceChildren(...ge)}}function te(){let R=sn(n),Q=Is(),oe=t.mesto(n.den,R),X=Q?a().mesto(n.den,R):oe,ge=me;if(B.nastav(oe.kmTlumi,X.kmTlumi,ge),Ue.nastav(oe.energie.provoz,X.energie.provoz,ge),ye(oe,X,ge),di(Ge,"Délky z "+oe.kmSRozpisemText+" ulic s rozpisem. Energie za rok podle provozu proti svícení naplno, "+oe.energie.pozn+"."),fe(R,Q),clearTimeout(A),clearTimeout(g),ge){Ke.textContent="";return}A=setTimeout(()=>{let Se=oe.intenzitaKm;Ke.textContent="Podle provozu se tlumí na "+oe.kmTlumiText+", výchozí "+X.kmTlumiText+". Energie tlumených ulic "+nu(oe.energie.provoz)+", výchozí "+nu(X.energie.provoz)+". Ulice podle provozu ve špičce: "+Ei.map((de,Pe)=>de+" "+Bt(Se[Pe])).join(", ")+".",g=setTimeout(()=>{Ke.textContent=""},5e3)},700)}function ye(R,Q,oe){let X=R.kmSRozpisem||1,ge=R.intenzitaKm,Se=Q.intenzitaKm,de=We=>Math.max(0,Math.min(1,We/X)).toFixed(4);oe&&nt.classList.add("pr-hned"),nt.style.setProperty("--stredni",de(ge[1]+ge[2])),nt.style.setProperty("--vysoka",de(ge[2])),nt.style.setProperty("--r1",de(Se[0])),nt.style.setProperty("--r2",de(Se[0]+Se[1])),oe&&(nt.offsetWidth,nt.classList.remove("pr-hned")),we.forEach((We,Ne)=>di(We,Bt(ge[Ne])));let Pe=ge.some((We,Ne)=>Bt(We)!==Bt(Se[Ne]));Be.classList.toggle("pr-jine",Pe),di(De,"výchozí "+Se.map(b_).join(" · ")+Cn+"km"),De.setAttribute("aria-hidden",String(!Pe))}function fe(R,Q){let oe=t.vyber(n),X=oe?[n.ulice,n.usek,n.den,n.sport,n.zacatek,t.verze].join("|"):"";if(X===_e)return;let ge=!oe||_e.split("|").slice(0,2).join("|")!==[n.ulice,n.usek].join("|");if(_e=X,M.hidden=!oe,!oe)return;if(di(C,oe.nadpis),oe.dalnice){di(O,oe.dalnice,!ge),N.hidden=!0;return}N.hidden=!1,di(O,t.veta(oe.ulice,n.den,R),!ge);let Se=t.tlumiOd(t.rozpisUlice(oe.ulice,n.den,R).provoz),de=Se;if(Q){let Pe=a(),We=Pe.vyber(n);de=We&&!We.dalnice?Pe.tlumiOd(Pe.rozpisUlice(We.ulice,n.den,R).provoz):null}di(K,Qh(Se),!ge),di(ue,"výchozí "+Qh(de)),N.classList.toggle("pr-jine",Se!==de),ue.setAttribute("aria-hidden",String(Se===de))}function W(R){if(n.pohled!=="pravidlo")return;(!R||R.has("kapacita")||R.has("rezerva")||R.has("norma")||R.has("pohled"))&&I(),R&&R.has("pohled")&&(me=!0);let Q=[t.verze,n.den,n.sport,n.zacatek].join("|");Q!==ze?(ze=Q,te()):(!R||R.has("ulice")||R.has("usek")||R.has("pohled"))&&fe(sn(n),Is()),me&&R&&R.has("pohled")&&(clearTimeout(A),clearTimeout(g),Ke.textContent=""),me=!1,Is()||c()}r((R,Q)=>{Q.size<=2&&[...Q].every(oe=>oe==="cas"||oe==="hraje")||W(Q)}),W()}function ip(i,e){let{stav:t,nastav:n,pri:s}=e,r=null,o=null;function a(){let c=et("div","ap-prouzek pr-prouzek");c.setAttribute("role","status");let d=go("pr-prouzek-text","");d.append(et("span","pr-prouzek-dlouhy",Jh),et("span","pr-prouzek-kratky",v_)),d.insertAdjacentHTML("beforeend",iu.sipka),d.setAttribute("aria-label",Jh+". Otevřít nastavení pravidla."),d.addEventListener("click",()=>{n(y_()?{pohled:"pravidlo",ulice:null,usek:-1}:{pohled:"pravidlo"});let f=document.getElementById("pr-nadpis");f&&t.pohled==="pravidlo"&&f.getClientRects().length&&f.focus({preventScroll:!0})});let p=go("ap-tlacitko ap-male ap-tiche pr-prouzek-vratit","Vrátit");return p.setAttribute("aria-label","Vrátit výchozí pravidlo"),p.addEventListener("click",()=>{let f=c.contains(document.activeElement);if(n(tp),!f)return;let v=document.getElementById("pr-kapacita");if(v&&t.pohled==="pravidlo"&&v.getClientRects().length){v.focus({preventScroll:!0});return}let y=document.querySelector("canvas.ma-platno");y&&y.focus({preventScroll:!0})}),c.innerHTML=iu.pozor,c.append(d,p),c}function l(){let c=Is();if(c&&!r)o&&(o.cancel(),o=null),r=a(),i.replaceChildren(r);else if(!c&&r){let d=r;if(r=null,su()||!d.animate){i.replaceChildren();return}o=d.animate([{opacity:1},{opacity:0}],{duration:160,easing:"ease"}),o.onfinish=()=>{o=null,r||i.replaceChildren()}}}s((c,d)=>{(d.has("kapacita")||d.has("rezerva")||d.has("norma"))&&l()}),l()}var Oi=At,S_="../",E_="https://github.com/ondrej-cloud/hackathon-upol-2026",w_="https://www.openstreetmap.org/copyright",sp="svetlo-na-miru.vercel.app/appka",T_="qr-appka.svg",rp={krizek:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',ven:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8.5 7H17v8.5"/></svg>'},A_=()=>typeof matchMedia<"u"&&matchMedia("(prefers-reduced-motion: reduce)").matches;function bt(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.textContent=t),n}function ks(i,e,t){let n=bt("section","ap-sekce"+(t?" "+t:""));if(e){let s=bt("h3","ap-sekce-nadpis",e);s.id=i,n.setAttribute("aria-labelledby",i),n.appendChild(s)}return n}function ti(i){let e;do e=i,i=i.replace(/(^|[\s(„])([ksvzouaiKSVZOUAI]) /g,"$1$2"+Oi);while(i!==e);return i.replace(/(\d) (?=[a-záčďéěíňóřšťúůýž])/g,"$1"+Oi)}function ap(i,e){let t=bt(e,"op-text"),n=i.indexOf(": ");if(n>0&&!i.slice(0,n).includes(". ")){let s=i.slice(0,n).indexOf(" ("),r=s>0?s:n+1;t.append(bt("strong","op-hlava",ti(i.slice(0,r))),ti(i.slice(r,n+1))+" "+ti(i.slice(n+2)))}else t.textContent=ti(i);return t}function op(i){!A_()&&i.animate&&i.animate([{opacity:0},{opacity:1}],{duration:150,easing:"ease"})}function lp(i,e,t={}){let{model:n,stav:s,nastav:r,pri:o}=e,a=bt("header","ap-panel-hlava op-hlavicka"),l=bt("div"),c=bt("h2","ap-nadpis","O projektu");c.id="op-nadpis",c.tabIndex=-1;let d=bt("p","ap-podnadpis");d.append(bt("span","","Světlo na"+Oi+"míru"),bt("span","op-tecka"," · "),bt("span","op-akce","Hackathon Olomouckého kraje"+Oi+"2026")),l.append(c,d);let p=bt("button","ap-ikona ap-kulata");p.type="button",p.innerHTML=rp.krizek,p.setAttribute("aria-label","Zavřít O projektu"),p.addEventListener("click",()=>r({pohled:"mapa"})),a.append(l,p);let f=bt("div","ap-panel-telo op-telo");f.tabIndex=0,f.setAttribute("role","region"),f.setAttribute("aria-labelledby","op-nadpis"),f.addEventListener("pointerdown",O=>{O.target instanceof Element&&O.target.closest("a, button")||f.classList.add("op-mysi")}),f.addEventListener("blur",()=>f.classList.remove("op-mysi")),i.replaceChildren(a,f);let v=!1;f.addEventListener("scroll",()=>{let O=f.scrollTop>2;O!==v&&(v=O,a.classList.toggle("je-odrolovano",O))},{passive:!0});let y=!1,_=-1,m=null,h=null;function k(){let O=ks(null,null,"op-co");return O.setAttribute("aria-label","Co to je"),O.appendChild(bt("p","op-uvod",ti("Světlo na míru je rozpis stmívání veřejného osvětlení pro každou ulici Olomouce, spočítaný podle skutečného provozu. Kde senzor je, provoz měříme; kde není, dopočítá ho model. Výsledek je návrh pro město: na které ulici a od kolika hodin dovoluje provoz lampy ztlumit."))),O}function z(){let O=ks("op-verit-nadpis","Čemu věřit");O.appendChild(bt("p","op-klicova",ti("Odhady v mapě jsou výstup modelu, ne měření. U každé ulice je napsáno, odkud číslo je.")));let N=bt("ul","op-legenda");return[["ap-cara ap-teple","změřeno senzorem města nebo sčítáním ŘSD"],["ap-cara ap-teple ap-prerusovana","odhad modelu: u"+Oi+"ulice vždy s"+Oi+"pásmem, nikdy jako přesné číslo"]].forEach(([K,ue])=>{let G=bt("li"),$=bt("i",K);$.setAttribute("aria-hidden","true"),G.append($,bt("span","",ue)),N.appendChild(G)}),O.appendChild(N),O.appendChild(bt("p","op-text",ti("Aplikace lampy neřídí a provoz nepředpovídá v reálném čase. Rozpis je spočítaný na typický pracovní den, víkend a večer zápasu a je to návrh pro město."))),m=bt("div","op-model"),O.appendChild(m),O}function w(){let O=ks("op-nebere-nadpis","Co pravidlo nebere v"+Oi+"úvahu");return h=bt("ul","op-vety"),O.appendChild(h),O}function H(O){let N=n.texty;m.replaceChildren(...[N.plan?ap(N.plan,"p"):null,N.pasport?bt("p","op-text",ti(N.pasport)):null].filter(Boolean)),h.replaceChildren(...(N.nebere||[]).map(K=>ap(K,"li"))),O&&(op(m),op(h))}function L(){let O=ks("op-zdroje-nadpis","Zdroje dat"),N=bt("ul","ap-skupina op-zdroje"),K=n.pocty&&n.pocty.senzoru?Je(n.pocty.senzoru)+Oi+"měřených míst":null;return[["Senzorická síť města Olomouce a detektory u semaforů","otevřená data"+(K?" · "+K:"")],["Sčítání ŘSD"+Oi+"2025","celostátní sčítání dopravy"],["© přispěvatelé OpenStreetMap","síť ulic, počty pruhů, budovy, obchody, parkoviště, MHD · licence ODbL"],["Plán rozvoje veřejného osvětlení města Olomouce (11/2021)","časy regulace, svítidla a rozvaděče"],["Nehody Policie ČR","2023–2025, křižovatky se semafory"],["Rozpis zápasů hc-olomouc.cz","termíny pro večer zápasu"]].forEach(([ue,G])=>{let $=bt("li","op-zdroj");$.append(bt("span","op-zdroj-jmeno",ti(ue)),bt("span","op-zdroj-co",G)),N.appendChild($)}),O.append(N,bt("p","op-pozn",ti("Model vychází i z počtu obyvatel po mikrozónách, kalendáře akcí a počasí a z licencovaných dat mobilního operátora o dojížďce. Data operátora v aplikaci nejsou, je tu jen výsledek modelu."))),O}function P(){let O=ks("op-odkazy-nadpis","Odkazy"),N=bt("ul","ap-skupina op-odkazy");return[["Prezentace",S_],["Zdrojový kód na GitHubu",E_],["Licence dat OpenStreetMap",w_]].forEach(([K,ue])=>{let G=bt("a","op-odkaz");G.href=ue,G.target="_blank",G.rel="noopener",G.append(bt("span","op-odkaz-text",K),bt("span","ap-ctecka"," (otevře se v nové záložce)")),G.insertAdjacentHTML("beforeend",rp.ven);let $=bt("li");$.appendChild(G),N.appendChild($)}),O.appendChild(N),O}function D(){let O=ks("op-telefon-nadpis","Otevřít v telefonu","op-telefon"),N=bt("div","op-qr"),K=t.qr===void 0?T_:t.qr,ue="V telefonu otevřete adresu:",G=bt("p","op-text",ti(K?"Namiřte na kód fotoaparát telefonu nebo zadejte adresu:":ue));if(K){let B=bt("img","op-qr-obrazek");B.width=132,B.height=132,B.decoding="async",B.alt="QR kód aplikace: "+sp,B.addEventListener("error",()=>{B.remove(),G.textContent=ue}),B.src=K,N.appendChild(B)}let $=bt("div","op-qr-text");return $.append(G,bt("p","op-adresa",sp)),N.appendChild($),O.appendChild(N),O}function b(){let O=ks("op-klavesy-nadpis","Klávesy","op-klavesy"),N=bt("dl","op-klavesy-seznam"),K=ue=>bt("kbd","ap-klavesa",ue);return[[[K("mezerník")],"Přehrát a zastavit noc"],[[K("←"),K("→")],"Posunout čas o čtvrt hodiny, se Shiftem o hodinu"],[[K("1"),bt("span","op-pomlcka","–"),K("4")],"Naplno, Plán města, Podle provozu, Rozdíl"],[[K("/")],"Hledat ulici"],[[K("Esc")],"Zavřít panel"]].forEach(([ue,G])=>{let $=bt("dt");$.append(...ue),N.append($,bt("dd","",ti(G)))}),O.appendChild(N),O}function M(){f.replaceChildren(k(),D(),z(),w(),L(),P(),b()),y=!0}function C(){if(s.pohled!=="oprojektu")return;let O=!y;O&&M(),n.verze!==_&&(_=n.verze,H(!O))}o((O,N)=>{(N.has("pohled")||N.has("kapacita")||N.has("rezerva")||N.has("norma"))&&C()}),C()}var k_=At,cp=i=>`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${i}</svg>`,up={hraj:cp('<path class="ap-plna" d="M8 5.6v12.8a.9.9 0 0 0 1.37.77l10.2-6.4a.9.9 0 0 0 0-1.54L9.37 4.83A.9.9 0 0 0 8 5.6z"/>'),stuj:cp('<rect class="ap-plna" x="6" y="6" width="12" height="12" rx="2.4"/>')},z_=()=>typeof matchMedia<"u"&&matchMedia("(prefers-reduced-motion: reduce)").matches,ru=Object.freeze({ulice:null,pohled:"mapa",rezim:"provoz",senzor:null,hraje:!1}),vp=Object.freeze([{id:"listopadu",nazev:"17."+k_+"listopadu",usek:3292,stav:Object.freeze({...ru,usek:3292,cas:19,den:"pracovni"}),plati:i=>i.ulice===null&&i.usek===3292&&i.den==="pracovni"},{id:"bez-senzoru",nazev:"Úsek bez měření",nazevZModelu:!0,usek:3680,stav:Object.freeze({...ru,usek:3680,cas:21.5,den:"pracovni"}),plati:i=>i.ulice===null&&i.usek===3680&&i.den==="pracovni"},{id:"hokej",nazev:"Večer hokeje",zapas:Object.freeze({sport:"hokej",zacatek:18}),stav:Object.freeze({...ru,usek:-1,cas:20,den:"zapas",sport:"hokej",zacatek:18}),plati:i=>i.den==="zapas"&&i.sport==="hokej"&&i.zacatek===18}]);function _o(i,e){if(!i.zapas)return null;try{let t=e.zapasInfo(i.zapas.sport,i.zapas.zacatek);return t&&isFinite(t.x)&&isFinite(t.y)?t:null}catch{return null}}var Mo=(i,e)=>i.usek>=0?e.vyber({...i.stav}):null,C_=(i,e)=>i.zapas?!!_o(i,e):!!Mo(i,e);function R_(i,e){if(!i.nazevZModelu)return i.nazev;let t=Mo(i,e),n=t&&typeof t.popis=="string"?t.popis.split(" · ")[0].trim():"";return n?n.charAt(0).toLocaleUpperCase("cs")+n.slice(1):i.nazev}var P_=()=>typeof innerWidth=="number"&&innerHeight>0?Math.max(1,Math.pow(1.5/(innerWidth/innerHeight),.8)):1;function gp(i,e){let{model:t,stav:n,nastav:s,akce:r}=e,o=s(i.stav);if(i.zapas){let a=_o(i,t);a&&r&&r.prelet&&r.prelet({x:a.x,y:a.y},{vzd:Math.round(Math.max(1500,(a.polomer||520)*4.6)*P_())});return}if(!o.has("usek")&&!o.has("ulice")&&r&&r.prelet){let a=t.vyber(n);a&&a.jeUsek&&n.usek>=0?r.prelet({useky:[n.usek]},{vzd:1100}):a&&r.prelet(a)}}var xo=40,dp=i=>{i&&typeof i.celeMesto=="function"&&i.celeMesto()},hp=i=>vp.find(e=>e.id===i);function I_(i){let{model:e}=i,t=hp("listopadu"),n=hp("hokej"),s=Mo(t,e),r=_o(n,e),o=21.5;return[{od:0,jmeno:"Naplno",dovetek:"tak se svítí bez regulace",proved:()=>{i.nastav({pohled:"mapa",ulice:null,usek:-1,senzor:null,den:"pracovni",rezim:"naplno",cas:23,hraje:!1,vrstvy:{jistota:!1}}),dp(i.akce)}},{od:5,jmeno:"Plán města",dovetek:"tlumí podle hodin",proved:()=>i.nastav({rezim:"plan",cas:23,hraje:!1})},{od:11,jmeno:"Podle provozu",dovetek:"náš rozpis z dat o provozu",proved:()=>i.nastav({rezim:"provoz",cas:17,rychlost:1,hraje:!0})},s&&{od:21,jmeno:s.nadpis,dovetek:"rozpis pro lampy",proved:()=>i.nastav({...t.stav})},r&&{od:29,jmeno:"Večer hokeje",dovetek:r.misto,proved:()=>gp(n,i)},{od:36,jmeno:"Celé město",dovetek:"podle provozu",proved:()=>{i.nastav({pohled:"mapa",ulice:null,usek:-1,senzor:null,den:"pracovni",rezim:"provoz",cas:o,hraje:!1}),dp(i.akce)}}].filter(Boolean)}var _i=null,yp=new Set,au=(i,e)=>yp.forEach(t=>{try{t(i,e)}catch(n){console.error(n)}}),pp=["pointerdown","touchstart","wheel","keydown"],L_=/^(Tab|Shift|Control|Alt|Meta|CapsLock)$/;function fp(i){i.type==="keydown"&&L_.test(i.key)||(i.type==="keydown"&&(i.key===" "||i.key==="Escape")&&i.preventDefault(),na(i))}var D_=i=>!!(i&&i.target&&typeof i.target.closest=="function"&&i.target.closest(".ca-hraj"))&&!(i.type==="keydown"&&(i.key===" "||i.key==="Escape")),yo=i=>na(i);function mp(){let i=_i;if(!i)return;let e=(performance.now()-i.zacatek)/1e3;if(e>=xo){N_();return}let t=i.kroky.length-1;for(;t>0&&i.kroky[t].od>e;)t--;if(t!==i.krok){i.krok=t;try{i.kroky[t].proved()}catch(n){console.error(n)}_i===i&&au("krok")}}function U_(i){_i&&na();let e=I_(i),t=_i={app:i,kroky:e,krok:-1,zacatek:performance.now(),casovac:0,puvodniRychlost:i.stav.rychlost,redukce:z_(),odeber:null};return pp.forEach(n=>addEventListener(n,fp,{capture:!0,passive:n!=="keydown"})),addEventListener("hashchange",yo),addEventListener("popstate",yo),t.odeber=()=>{pp.forEach(n=>removeEventListener(n,fp,{capture:!0})),removeEventListener("hashchange",yo),removeEventListener("popstate",yo)},au("start"),mp(),_i===t&&(t.casovac=setInterval(mp,100)),!0}function na(i){let e=_i;if(!e)return!1;_i=null,clearInterval(e.casovac),e.odeber();let t={rychlost:e.puvodniRychlost};return D_(i)||(t.hraje=!1),e.app.nastav(t),au("stop",i&&typeof Node<"u"&&i.target instanceof Node?i:null),!0}var N_=()=>{na()};function Rn(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.textContent=t),n}function xp(i,e){let{model:t,stav:n,pri:s}=e,r=Rn("div","pv-radek"),o=Rn("div","pv-volby");o.append(Rn("span","ap-popisek pv-zkuste","Zkuste"));let a=[];vp.forEach(b=>{if(!C_(b,t))return;let M=Rn("button","ap-tlacitko ap-male pv-kapsle",R_(b,t));if(M.type="button",M.setAttribute("aria-pressed","false"),b.zapas){let C=_o(b,t);M.title=C.misto+" · začátek "+mi(b.zapas.zacatek)}else{let C=Mo(b,t);M.title=C.nadpis+" "+mi(b.stav.cas)+" · "+C.popis}M.addEventListener("click",()=>gp(b,e)),o.append(M),a.push([b,M])});let l=Rn("div","pv-prubeh"),c=Rn("p","pv-text");c.setAttribute("aria-live","polite");let d=Rn("span","pv-jmeno"),p=Rn("span","pv-dovetek");c.append(d,p);let f=Rn("div","pv-linka"),v=Rn("i");f.setAttribute("aria-hidden","true"),f.append(v),l.append(c,f);let y=Rn("div","pv-misto");y.append(o,l);let _=Rn("button","ap-tlacitko ap-male pv-kapsle pv-ukazka");_.type="button",_.innerHTML=up.hraj.replace("<svg ",'<svg class="pv-ikona-hraj" ')+up.stuj.replace("<svg ",'<svg class="pv-ikona-stuj" ');let m=Rn("span","pv-stitky");m.append(Rn("span","pv-spustit","Ukázka"),Rn("span","pv-zastavit","Zastavit")),_.append(m),_.title="Čtyřicet vteřin, které se odehrají samy. Ukázku zastaví jakýkoli klik nebo klávesa.",r.append(y,_),i.replaceChildren(r);let h=matchMedia("(max-width: 640px)"),k=()=>[...a.map(b=>b[1]),_,l].forEach(b=>b.classList.toggle("ap-plovouci",!h.matches));h.addEventListener("change",k),k();let z=["ulice","usek","den","sport","zacatek","pohled"];function w(){a.forEach(([b,M])=>M.setAttribute("aria-pressed",b.plati(n)?"true":"false")),r.classList.toggle("pv-skryto",n.pohled!=="mapa")}s((b,M)=>{z.some(C=>M.has(C))&&w()}),w();let H=null,L=b=>{b!==H&&(H=null)};_.addEventListener("pointerdown",L),_.addEventListener("keydown",L),_.addEventListener("click",()=>{if(H){H=null;return}_i?na():U_(e)});function P(b){let M=Math.min(1,(performance.now()-b.zacatek)/1e3/xo);if(v.style.transition="none",b.redukce){v.style.transform=`scaleX(${(b.kroky[Math.max(0,b.krok)].od/xo).toFixed(4)})`;return}v.style.transform=`scaleX(${M.toFixed(4)})`,v.getBoundingClientRect(),v.style.transition=`transform ${(xo*(1-M)).toFixed(2)}s linear`,v.style.transform="scaleX(1)"}function D(b,M){let C=_i;if(r.classList.toggle("pv-bezi",!!C),!C){M&&_.contains(M.target)&&(H=M),v.style.transition="none",v.style.transform="scaleX(0)";return}let O=C.kroky[Math.max(0,C.krok)],N=O&&O.dovetek?" · "+O.dovetek:"";O&&(d.textContent!==O.jmeno||p.textContent!==N)&&(d.textContent=O.jmeno,p.textContent=N,b==="krok"&&!C.redukce&&c.animate&&c.animate([{opacity:0},{opacity:1}],{duration:240,easing:"ease-out"})),(b==="start"||C.redukce)&&P(C)}return yp.add(D),D(_i?"start":"stop"),{radek:r,obnov:w}}var _p={detail:Ph,rozpis:Uh,model:Vh,mesto:Xh,pravidlo:np,prouzek:ip,oprojektu:lp,zapas:Kh,predvolby:xp},bo="ap-panel ap-vyjizdi-vlevo ok-pohled",Ao={rozpis:{nazev:"Rozpis pro lampy",tridy:"ap-panel ap-plny ap-vyjizdi-vlevo ok-pohled"},model:{nazev:"Model",tridy:bo},mesto:{nazev:"Město",tridy:bo},pravidlo:{nazev:"Pravidlo",tridy:bo,odkazem:!0},oprojektu:{nazev:"O projektu",tridy:bo,odkazem:!0}},F_=location.hash.replace(/^#/,"")==="";Lo();var ko=window.MAPA,O_=window.DATA,bi=document.getElementById("appka"),zs=Ir(ko,O_);zs.nastav({kapacita:ft.kapacita,rezerva:ft.rezerva,norma:ft.norma});In({cas:ui(ft.cas),hraje:!1});var ou=null;ft.ulice&&!zs.najdiUlici(ft.ulice)&&(ou=ft.ulice,In({ulice:null}));ft.usek>=zs.useky.length&&In({usek:-1});var mu={prelet(){},celeMesto(){},stahni:Cu},es={model:zs,stav:ft,nastav:In,pri:Ls,akce:mu},fn=null,Bi=null,Zn=null,Sn=null,wo=!1;Ls((i,e)=>{(e.has("kapacita")||e.has("rezerva")||e.has("norma"))&&(zs.nastav({kapacita:i.kapacita,rezerva:i.rezerva,norma:i.norma}),fn&&fn.obnov(),Bi&&Bi.obnov(),Zn&&Zn.obnov())});var Rr=()=>Bs(zs,ft);function ra(i,e){if(!_p[i])return!1;try{return _p[i](e,es),!0}catch(t){return console.error("část "+i+" se nepřipojila",t),e.textContent="",!1}}var vu=F("div",{class:"ma-mapa"}),sa=F("div",{class:"ok-vrstva ma-rozhrani"});bi.append(vu,F("div",{class:"ma-zastin","aria-hidden":"true"}),sa);fn=bh(vu,es,{MAPA:ko});mu.prelet=fn.prelet;mu.celeMesto=()=>fn.celeMesto();Bi=wh(es);var So=F("div",{class:"ma-hledani",role:"search"}),zo=Th(So,es),ni=kh(es,{MAPA:ko});Zn=Sh(es,fn,{MAPA:ko});fn.casPodle(ni.tok);var Bn=F("aside",{id:"ap-detail","aria-label":"Detail ulice"});ra("detail",Bn)||Rh(Bn,es);var Mi={},To={};Object.entries(Ao).forEach(([i,e])=>{let t=Mi[i]=F("section",{id:"ap-pohled-"+i,"aria-label":e.nazev});if(To[i]=ra(i,t),To[i])return;let n=F("button",{class:"ap-ikona ap-kulata",type:"button","aria-label":"Zavřít",title:"Zavřít (Esc)",html:Gt.krizek,onclick:()=>In({pohled:"mapa"})});t.append(F("div",{class:"ap-panel-hlava"},F("h2",{class:"ap-nadpis",text:e.nazev}),n),F("div",{class:"ap-panel-telo"},F("p",{class:"ma-zastupka",text:"Tahle část se sem teprve připojí."})))});var Qi=F("section",{id:"ap-zapas","aria-label":"Večer zápasu"}),B_=ra("zapas",Qi),lu=F("nav",{id:"ap-predvolby","aria-label":"Zkuste"});ra("predvolby",lu);var cu=F("div",{id:"ap-prouzek"});ra("prouzek",cu);var uu=Object.entries(Ao).filter(([i,e])=>e.odkazem&&To[i]),Ap=F("nav",{class:"ma-odkazy-pata","aria-label":"Další"},...uu.map(([i,e])=>F("button",{type:"button",text:e.nazev,onclick:()=>In({pohled:ft.pohled===i?"mapa":i})}))),Mp=F("div",{class:"ma-vlevo-nahore"}),ia=F("div",{class:"ma-vpravo-nahore"}),du=F("div",{class:"ma-vrstvy"}),bp=F("div",{class:"ma-vlevo-dole"},du),Sp=F("div",{class:"ma-pata"}),Ep=F("div",{class:"ma-vpravo-dole"}),hu=F("footer",{class:"ap-panel ca-lista","aria-label":"Čas noci"}),gn=Eh(()=>{yu(),Co()}),kp=F("ul",{class:"ap-seznam ma-odkazy","aria-label":"Pohledy"});Object.entries(Ao).filter(([i,e])=>!e.odkazem||To[i]).forEach(([i,e])=>{let t=F("button",{type:"button",onclick:()=>In({pohled:i})},F("span",{text:e.nazev}));t.insertAdjacentHTML("beforeend",Gt.sipka),kp.append(F("li",{},t))});var wp=F("section",{class:"ap-sekce ma-noc"},F("h3",{class:"ap-sekce-nadpis",text:"Noc"})),Tp=F("section",{class:"ap-sekce"},F("h3",{class:"ap-sekce-nadpis",text:"Co znamená světlo"})),zp=F("div",{class:"ap-panel-telo"}),Cp=F("div",{class:"ok-obsah ma-domov"},zp),pu=matchMedia("(max-width: 640px), (max-height: 500px)"),Rp=matchMedia("(max-height: 500px) and (min-width: 641px)"),Eo=!1;function gu(){if(Eo=Rp.matches,bi.classList.toggle("ma-nalezato",Eo),gn.pevny(Eo),Sn===pu.matches){fu();return}Sn=pu.matches,bi.classList.toggle("ma-telefon",Sn),[Bn,Qi,...Object.values(Mi)].forEach(i=>{i.hidden=!1}),Sn?(Bn.className="ok-obsah",Object.values(Mi).forEach(i=>{i.className="ok-obsah"}),Qi.className="ok-karta",ia.replaceChildren(Bi.rezimy),wp.append(ni.volby),Tp.append(Zn.legenda),zp.replaceChildren(lu,Bi.rozdil,ni.ted,kp,Qi,wp,Tp),gn.el.replaceChildren(gn.uchop,ni.rada,So,Bn,...Object.values(Mi),Cp,Zn.zdroj),sa.replaceChildren(ia,cu,...fn.jeWebGL?[Zn.sloupek,Zn.panel]:[],gn.el)):(Bn.className="ap-panel ap-vyjizdi-vpravo",Object.entries(Ao).forEach(([i,e])=>{Mi[i].className=e.tridy}),Qi.className="ap-panel ap-vyjizdi-dole ok-karta",Mp.replaceChildren(Bi.znacka,So),ia.replaceChildren(Bi.rezimy,Bi.rozdil),hu.replaceChildren(ni.rada,ni.volby),du.replaceChildren(Zn.panel,Zn.tlacitko),bp.replaceChildren(du,ni.ted),Sp.replaceChildren(Zn.legenda,Ap,Zn.zdroj),Ep.replaceChildren(...fn.jeWebGL?[Zn.sloupek]:[],Sp),sa.replaceChildren(Mp,Bi.pohledy,lu,cu,ia,Qi,...Object.values(Mi),Bn,bp,Ep,hu)),So.firstChild.classList.toggle("ap-plovouci",!Sn),Zn.otevri(!1),fu()}function fu(i){if(Sn===null)return;let e=!!Rr(),t=B_&&ft.den==="zapas";if(bi.classList.toggle("ma-s-detailem",e),bi.dataset.pohled=ft.pohled,bi.dataset.rezim=ft.rezim,bi.dataset.den=ft.den,Sn?(Bn.hidden=!e,Cp.hidden=e||ft.pohled!=="mapa",Qi.hidden=!t,Object.entries(Mi).forEach(([n,s])=>{s.hidden=e||ft.pohled!==n}),i&&(i.has("ulice")||i.has("usek")||i.has("pohled"))&&gn.nastav(e?"stredni":ft.pohled!=="mapa"?"velka":"mala")):(Bn.classList.toggle("je-otevreny",e),Qi.classList.toggle("je-otevreny",t),Object.entries(Mi).forEach(([n,s])=>s.classList.toggle("je-otevreny",ft.pohled===n))),Ap.querySelectorAll("button").forEach((n,s)=>n.setAttribute("aria-pressed",uu[s]&&uu[s][0]===ft.pohled?"true":"false")),i&&(i.has("ulice")||i.has("usek"))){let n=e&&Bn.querySelector(".ap-nadpis");if(n&&!Bn.contains(document.activeElement))n.hasAttribute("tabindex")||n.setAttribute("tabindex","-1"),n.focus({preventScroll:!0});else if(!e&&(Bn.contains(document.activeElement)||document.activeElement===document.body)){let s=vu.querySelector("canvas");s&&s.focus({preventScroll:!0})}}yu()}function yu(){if(Sn===null)return;let i=bi.clientWidth,e=a=>a.getBoundingClientRect().width;if(Sn){let a=ia.getBoundingClientRect().bottom+8;Eo?fn.vlozky({vlevo:e(gn.el),vpravo:0,nahore:a,dole:0}):fn.vlozky({vlevo:0,vpravo:0,nahore:a,dole:Math.min(gn.vyska(gn.zarazka()),gn.vyska("stredni"))});return}let t=e(sa)/(sa.offsetWidth||1)||1,n=Bn.classList.contains("je-otevreny"),s=ft.pohled!=="mapa"&&Mi[ft.pohled]?e(Mi[ft.pohled])+32*t:0,r=n?e(Bn)+32*t:0,o=bi.clientHeight-hu.getBoundingClientRect().top+12*t;fn.vlozky({vlevo:Math.min(s,Math.max(0,i-r-240)),vpravo:r,nahore:72*t,dole:o})}Ls((i,e)=>{(e.has("ulice")||e.has("usek")||e.has("pohled")||e.has("rezim")||e.has("den"))&&fu(e)});pu.addEventListener("change",gu);Rp.addEventListener("change",gu);new ResizeObserver(yu).observe(bi);gu();zo.pole.addEventListener("focus",()=>{Sn&&gn.nastav("velka")});zo.pole.addEventListener("blur",()=>{Sn&&!Rr()&&ft.pohled==="mapa"&&gn.nastav("mala")});function Pp(i){zo.predvypln(i,!Sn),Sn&&gn.nastav("velka")}ou&&Pp(ou);Ls((i,e)=>{if(e.has("ulice")&&i.ulice&&!zs.najdiUlici(i.ulice)){let t=i.ulice;In({ulice:null}),Pp(t)}});Sn&&(Rr()||ft.pohled!=="mapa")&&gn.nastav(Rr()?"stredni":"velka");fn.kVyberu(!0);var V_=i=>i instanceof HTMLElement&&(i.isContentEditable||i.tagName==="TEXTAREA"||i.tagName==="SELECT"||i.tagName==="INPUT"&&!/^(checkbox|radio|range|button)$/.test(i.type)),H_=i=>i instanceof HTMLElement&&!!i.closest('button, a[href], input, summary, [role="button"], [role="option"]');function Ip(){if(ft.senzor)In({senzor:null});else if(Rr())In({ulice:null,usek:-1});else if(ft.pohled!=="mapa")In({pohled:"mapa"});else if(Sn&&gn.zarazka()!=="mala")gn.nastav("mala");else return!1;return!0}function G_(){return!!(ft.senzor||Rr()||ft.pohled!=="mapa"||Sn&&gn.zarazka()!=="mala")}addEventListener("keydown",i=>{if(i.defaultPrevented||i.ctrlKey||i.metaKey||i.altKey)return;let e=i.target;if(i.key==="Escape"){Ip()&&i.preventDefault();return}if(!V_(e))if(i.key===" "){if(H_(e)&&e.matches(":focus-visible"))return;i.preventDefault(),ni.prepni()}else i.key==="ArrowLeft"||i.key==="ArrowRight"?(i.preventDefault(),ni.posun((i.key==="ArrowRight"?1:-1)*(i.shiftKey?1:.25))):/^[1-4]$/.test(i.key)?In({rezim:Io[+i.key-1]}):i.key==="/"?(i.preventDefault(),zo.zamer()):(i.key==="+"||i.key==="-")&&fn.priblizit(i.key==="-"?1/.7:.7)});function Co(){if(!(!G_()||wo))try{history.replaceState({ma:"zaklad"},""),history.pushState({ma:"karta"},""),wo=!0}catch{}}addEventListener("popstate",i=>{if(!(!wo||!(i.state&&i.state.ma==="zaklad"))){wo=!1,Ip();try{history.replaceState(null,"",ts()||location.pathname+location.search)}catch{}Co()}});Ls(Co);Co();F_&&fn.jeWebGL&&(fn.uvod(),ni.uvod());var j_=i=>{if(i.type==="keydown"&&/^(Tab|Shift|Control|Alt|Meta|CapsLock)$/.test(i.key))return;let e=i.target instanceof Element?i.target:null;ni.ukonciUvod(i.type==="keydown"&&i.key===" "||i.type!=="keydown"&&!!e&&!!e.closest(".ca-hraj")),e&&e.closest(".ma-platno")||fn.sahl()};["pointerdown","touchstart","wheel","keydown"].forEach(i=>addEventListener(i,j_,{capture:!0,passive:!0}));document.documentElement.dataset.pripraveno="1";window.__appka={app:es,mapa:fn,cas:ni,list:gn};})();
