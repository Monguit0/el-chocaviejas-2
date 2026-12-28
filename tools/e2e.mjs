import {S,ev,kd,ku,tap,shot,scr,wait,sl,errs,fin} from './play.mjs';
const fps=async()=>{const a=await ev('CV2.PERF.f');await sl(2000);const b=await ev('CV2.PERF.f');return ((b-a)/2).toFixed(0)+'fps '+(await ev('CV2.PERF.ms')).toFixed(1)+'ms'};
await tap('Enter');await wait('S_Boot');await sl(2200);await shot('01boot');await tap('Enter');await wait('S_Title');await sl(2600);await tap('Enter');await wait('S_Menu');await sl(600);await ev('CV2.S.S_Menu.i=0');await tap('Enter');await wait('S_Select');await sl(700);
await tap('ArrowRight');await sl(300);await shot('02sel');await tap('Space');await wait('S_Card',9000);await sl(1500);await shot('03card');await wait('S_Race',9000);console.log('carrera',await fps());
// piloto por teclas: lee el estado y aprieta teclas de verdad
let held={};const hold=async(c,on)=>{if(!!held[c]===!!on)return;held[c]=on;await(on?kd(c):ku(c))};let k=0,T0=Date.now(),snaps=0;
while(await scr()==='S_Race'&&Date.now()-T0<150000){
 const s=await ev(`(()=>{const G=CV2.G;if(!G)return null;const r=G.humans[0];if(G.state==='cd')return{cd:G.cd,rev:r.rev};if(!G.carsNear)return null;let best=0,bc=1e9;for(let i=-4;i<=4;i++){const x=i*1.4;let c=Math.abs(x-r.x)*.5;for(const q of G.carsNear(r.z,120)){const d=q.z-r.z;if(d<-2)continue;const g=Math.abs(q.x-x);if(g<2.1)c+=(2.4-g)*50*(1.3-d/120)}for(const o of G.objsNear(r.z,50)){if(o.off>0||o.z<r.z)continue;if(Math.abs(o.x-x)<1.1)c+=/gomas|barrier|pothole/.test(o.t)?30:-5}if(c<bc){bc=c;best=x}}return{dx:best-r.x,vx:r.vx,adr:r.adr,ext:r.ext,item:r.item,st:r.st,z:r.z|0,pl:r.place,v:r.v|0,done:r.done,comb:r.combo,sc:r.score,foe:G.rs.some(o=>o!==r&&Math.abs(o.z-r.z)<3&&Math.abs(o.x-r.x)<2.6)}})()`);
 if(!s){await sl(50);continue}
 if(s.cd!==undefined){await hold('ArrowUp',s.cd<1.55);if(s.rev>.7)await hold('ArrowUp',false);await sl(20);continue}
 await hold('ArrowUp',false);const w=s.dx*.9-s.vx*.12;await hold('ArrowLeft',w<-.35);await hold('ArrowRight',w>.35);if(s.adr>=100||(s.adr>60&&k%40===0&&s.adr<90))await tap('KeyG',30);if(s.item&&k%30===7)await tap('KeyH',30);if(s.foe&&k%6===0)await tap('KeyF',30);if(s.st==='crash')await tap('KeyF',20);
 if(++k%110===0&&snaps<9){snaps++;await shot('r'+snaps);console.log(s.z,'puesto',s.pl,s.v*3.6|0,'km/h combo',s.comb,'pts',s.sc)} await sl(16)}
await wait('S_Result',12000);await sl(3000);await shot('10res');console.log(await ev("JSON.stringify(CV2.S.S_Result.R.L.map(r=>[r.ch,r.human,r.score,+r.done.toFixed(1),r.stat]))"));
// versus 2 jugadores
await ev("CV2.RUN.mode='vs';CV2.RUN.stage=3;CV2.RUN.players=[{ch:'pana',dev:'kb1'},{ch:'james',dev:'kb2'}];CV2.RUN.bots=['rappi','norma','yesi','multa'];CV2.jump(CV2.S.S_Race)");await sl(5200);await kd('KeyD');await sl(250);await ku('KeyD');await kd('ArrowLeft');await sl(300);await ku('ArrowLeft');console.log('2P x',await ev('JSON.stringify(CV2.G.humans.map(r=>[r.ch,+r.x.toFixed(1)]))'));console.log('2P',await fps());await shot('11vs2');
await tap('Escape');await sl(300);await shot('12pausa');await tap('Escape');
await ev("CV2.RUN.players=[{ch:'pana',dev:'kb1'},{ch:'james',dev:'kb2'},{ch:'rappi',dev:'pad0'},{ch:'norma',dev:'pad1'}];CV2.RUN.bots=['yesi','multa'];CV2.jump(CV2.S.S_Race);CV2.G.auto=1");await sl(9000);console.log('4P',await fps());await shot('13vs4');
await ev("CV2.RUN.mode='inf';CV2.RUN.players=[{ch:'yesi',dev:'kb1'}];CV2.jump(CV2.S.S_Race);CV2.G.auto=1");await sl(9000);console.log('INF',await fps());await shot('14inf');
console.log('errores:',errs);fin();process.exit(0);
