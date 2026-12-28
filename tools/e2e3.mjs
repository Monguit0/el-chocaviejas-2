import {S,ev,kd,ku,tap,shot,scr,wait,sl,errs,fin} from './play.mjs';
const fps=async()=>{const a=await ev('CV2.PERF.f');await sl(1500);const b=await ev('CV2.PERF.f');return ((b-a)/1.5).toFixed(0)+'fps '+(await ev('CV2.PERF.ms')).toFixed(1)+'ms'};
let held={};const hold=async(c,on)=>{if(!!held[c]===!!on)return;held[c]=on;await(on?kd(c):ku(c))};const relAll=async()=>{for(const c in held)await hold(c,false)};
const st=()=>ev(`(()=>{const G=CV2.G;if(!G||!G.humans[0])return null;const r=G.humans[0];const c=G.carsNear?G.carsNear(r.z,220,0).filter(q=>Math.abs(q.x-r.x)<1.5&&!(q.dead>G.t)&&q.z>r.z)[0]:null;return{ts:G.ts||0,tw:G.tw||0,state:G.state,y:r.y,vy:r.vy,p:r.pitch,wT:r.wT,v:r.v,x:r.x,vx:r.vx,st:r.st,adr:r.adr,ext:r.ext,item:r.item,done:r.done,cx:c?c.x:null,T:c?(c.z-r.z)/(r.v+15):null,big:c?c.big:null,ch:r.chain,z:r.z|0,place:r.place,combo:r.combo,sc:r.score,s:r.stat,trick:r.trick,nx:r.nx?[r.nx.x]:null}})()`);
await tap('Enter');await wait('S_Boot');await sl(900);await tap('Enter');await wait('S_Title');await sl(1200);await tap('Space');await wait('S_Menu');await sl(700);await shot('b0');console.log('menú arranca en',await ev('CV2.S.S_Menu.i'));await tap('Enter');await wait('S_Race');
let last=-1,t0=Date.now(),n=0;while(await scr()==='S_Race'&&Date.now()-t0<100000){const s=await st();if(!s||s.state==='cd'){await sl(30);continue}if(s.ts!==last){console.log('paso',s.ts,((Date.now()-t0)/1000).toFixed(1)+'s','palos',s.s.choques);last=s.ts;await relAll();if(s.ts<8)await shot('tut'+s.ts)}if(s.done){await sl(100);continue}
 if(s.ts===0){await hold('ArrowLeft',true);await sl(350);await hold('ArrowLeft',false);await hold('ArrowRight',true);await sl(500);await hold('ArrowRight',false)}
 else if(s.ts===1||s.ts===2){const tgt=s.cx;if(tgt!==null){const d=tgt-s.x;await hold('ArrowLeft',d<-.4);await hold('ArrowRight',d>.4)}else{await hold('ArrowLeft',false);await hold('ArrowRight',false)}
  if(s.y<.05&&s.T!==null&&!s.big){if(s.ts===1&&s.T<.42&&s.T>.2){await kd('Space');await sl(250);await ku('Space')}if(s.ts===2&&s.T<.78&&s.T>.55){await kd('Space');await sl(300);await ku('Space')}}}
 else if(s.ts===3){await hold('ArrowUp',s.p<.6)}
 else if(s.ts===4){await hold('ArrowUp',s.y<.05&&s.p<.6);if(s.big&&s.T<.55&&s.T>.25&&s.p>.3&&s.y<.05){await tap('Space',200)}}
 else if(s.ts===5){if(s.y<.05)await kd('Space');else if(s.vy>5&&!s.trick&&!s.s.trucos){await ku('Space');await tap('KeyF',30)}else if(s.s.trucos&&s.y>.8&&!s.trick)await tap('ArrowDown',40);if(s.s.trucos&&s.y<.05){await ku('Space')}}
 else if(s.ts===6||s.ts===7){await ku('Space');if(s.ext<=0)await tap('KeyG',50)}
 await sl(12);n++}
await relAll();console.log('fin tutorial',await scr(),((Date.now()-t0)/1000).toFixed(0)+'s','tut=',await ev('CV2.PROF.tut'));
// carrera completa con saltos
await ev("CV2.RUN.mode='camp';CV2.RUN.stage=1;CV2.RUN.score={};CV2.RUN.players=[{ch:'yesi',dev:'kb1',col:0}];CV2.RUN.bots=['pana','rappi','james','norma','multa'];CV2.jump(CV2.S.S_Race)");await sl(700);await shot('b1');t0=Date.now();let k=0,sn=0;
while(await scr()==='S_Race'&&Date.now()-t0<140000){const s=await st();if(!s||s.state==='cd'){await sl(30);continue}
 const b=await ev(`(()=>{const G=CV2.G,r=G.humans[0];let best=0,bc=1e9;for(let i=-4;i<=4;i++){const x=i*1.4;let c=Math.abs(x-r.x)*.6;for(const q of G.carsNear(r.z,95)){const d=q.z-r.z;if(d<-2)continue;const g=Math.abs(q.x-x);if(g<2.1)c+=q.big?60:10}if(c<bc){bc=c;best=x}}return best})()`);
 const tgt=s.y>.3&&s.nx?s.nx[0]:b;const w=(tgt-s.x)*.9-s.vx*.12;await hold('ArrowLeft',w<-.35);await hold('ArrowRight',w>.35);
 if(s.y<.05&&s.T!==null&&s.T<.74&&s.T>.3&&(!s.big||s.p>.3)){await kd('Space');await sl(140);await hold('ArrowUp',false);await sl(120);await ku('Space')}
 else await hold('ArrowUp',s.y<.05&&s.p<.58);
 if(s.vy>6&&!s.trick&&s.y>.6)await tap('KeyF',20);if(s.adr>=100)await tap('KeyG',20);if(s.item&&k%25===0)await tap('KeyH',20);if(s.st==='crash')await tap('KeyF',15);
 if(++k%160===0&&sn<6){sn++;await shot('c'+sn);console.log(s.z,'p'+s.place,'combo',s.combo,'pts',s.sc,'salt',s.s.saltos,'reb',s.s.reb,'w',s.s.wmax.toFixed(1),'palos',s.s.choques)}await sl(8)}
await relAll();await wait('S_Result',9000);await sl(3000);await shot('b2');await tap('Enter');await wait('S_Prog');await sl(3500);await shot('b3');console.log(await ev("JSON.stringify([CV2.PROF,CV2.S.S_Result.R.L.map(r=>[r.ch,r.score,+r.done.toFixed(1)])])"));
await tap('KeyH');await wait('S_Race');console.log('revancha ok');
await ev("CV2.RUN.mode='inf';CV2.RUN.players=[{ch:'james',dev:'kb1',col:2}];CV2.PROF.inf=900;CV2.jump(CV2.S.S_Race);CV2.G.auto=1");await sl(6000);console.log('INF',await fps());await ev("CV2.G.humans[0].lives=1;CV2.crash(CV2.G.humans[0],'x')");await wait('S_Result',12000);await sl(2200);await shot('b4');await tap('KeyH');await wait('S_Race');console.log('otra vez ok');
await ev("CV2.RUN.mode='vs';CV2.RUN.stage=4;CV2.RUN.players=[{ch:'pana',dev:'kb1',col:1},{ch:'james',dev:'kb2'},{ch:'yesi',dev:'pad0'},{ch:'norma',dev:'pad1'}];CV2.RUN.bots=['rappi','multa'];CV2.jump(CV2.S.S_Race);CV2.G.auto=1");await sl(11000);console.log('4P',await fps());await shot('b5');
console.log('errores',errs);fin();process.exit(0);
