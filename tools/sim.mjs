import {S,ev,kd,ku,tap,shot,scr,wait,sl,errs,fin} from './play.mjs';
await ev(`window.T={race(chs,mode='camp',st=0){const R=CV2.RUN;R.mode=mode;R.stage=st;R.players=chs.map((c,i)=>({ch:c,dev:['kb1','kb2','pad0','pad1'][i]}));R.bots=['pana','rappi','james','norma','yesi','multa'].filter(c=>!chs.includes(c));CV2.man(true);CV2.jump(CV2.S.S_Race)},
sim(ch,st,every,noT,diff=1){CV2.OPT.diff=diff;T.race([ch],'camp',st);const G=CV2.G,h=G.humans[0];let n=0,nx=every;while(!h.done&&n<20000){G.auto=true;if(every&&G.time>nx){nx+=every;CV2.crash(h,'x')}if(noT)h.adr=Math.min(h.adr,20);CV2.step();n++}const s=h.stat;return [ch,st,'pos'+h.finPlace,h.done.toFixed(1),'palos'+s.choques,'casi'+s.casi,'salt'+s.saltos,'reb'+s.reb,'bondi'+s.bondi,'tr'+s.trucos,'w'+s.wmax.toFixed(1),'mC'+h.maxC,h.score,'|',G.rs.filter(r=>r!==h).map(r=>r.ch[0]+Math.round(r.z)+'c'+r.stat.choques+'s'+r.stat.saltos+'r'+r.stat.reb).join(' ')].join(' ')},
until(f,max=6000,ex=0){let n=0;while(n<max&&!f(CV2.G.humans[0],CV2.G)){CV2.G.auto=true;CV2.step();n++}for(let i=0;i<ex;i++)CV2.step();CV2.draw();return n}};1`);
const cs=['pana','rappi','james','norma','yesi','multa'];for(let s=0;s<5;s++)console.log(await ev(`T.sim('${cs[s]}',${s},0,false)`),'\n',await ev(`T.sim('${cs[s+1]}',${s},14,false)`),'\n',await ev(`T.sim('${cs[s+1]}',${s},14,true)`));
const cap=async(n,js)=>{const r=await ev(js);await sl(60);await shot(n);return r};
console.log(await cap('a1',"T.race(['pana'],'camp',0);T.until(r=>r.y>1.6&&r.vy<2&&r.jmp,9000)"));
console.log(await cap('a2',"T.race(['rappi'],'camp',1);T.until(r=>r.stat.reb>=1,9000,3)"));
console.log(await cap('a3',"T.race(['yesi'],'camp',3);T.until((r,G)=>r.wT>1.6,9000)"));
console.log(await cap('a4',"T.race(['james'],'camp',2);T.until((r,G)=>r.trick>0&&r.trick<.7,9000)"));
console.log(await cap('a5',"T.race(['multa'],'camp',0);(()=>{T.until((r,G)=>{const s=G.tr.sets.find(q=>q.k==='wall');const z=((s.z0-15*G.t)%G.tr.L+G.tr.L)%G.tr.L;return z-r.z<60&&z>r.z},9000)})()"));
console.log(await cap('a6',"T.race(['pana'],'camp',4);T.until((r,G)=>G.time>14);CV2.G.humans[0].y=3;CV2.G.humans[0].slam=1;CV2.G.humans[0].vy=-20;for(let i=0;i<14;i++)CV2.step();CV2.draw()"));
await ev("CV2.man(true);CV2.S.S_Select.first='kb1';CV2.RUN.mode='camp';CV2.jump(CV2.S.S_Select);CV2.PROF.xp=900000;for(let i=0;i<100;i++)CV2.step();CV2.S.S_Select.pl[0].c=1;CV2.paint('pana',1);for(let i=0;i<10;i++)CV2.step();CV2.draw()");await shot('a7');
await ev(`(()=>{const c=CV2.CV.getContext('2d');c.fillStyle='#556';c.fillRect(0,0,640,360);['pana','rappi','james','norma','yesi','multa'].forEach((k,i)=>{for(let j=0;j<4;j++){CV2.paint(k,j);const s=CV2.SPRS(k,'ride',j);c.drawImage(s.img,s.x,s.y,s.w,s.h,i*106+j*26-6,(j%2)*180+ (j>1?20:0),s.w*.9,s.h*.9)}})})()`);
await sl(50);await ev('CV2.POSTD()');await sl(50);await shot('a9');
await ev("CV2.RUN.mode='tut';CV2.RUN.players=[{ch:'pana',dev:'kb1'}];CV2.jump(CV2.S.S_Race);for(let i=0;i<420;i++)CV2.step();CV2.draw()");await shot('a8');
console.log('errores',errs);fin();process.exit(0);
