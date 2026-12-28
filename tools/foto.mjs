import {S,ev,kd,ku,tap,shot,scr,wait,sl,errs,fin} from './play.mjs';
await ev(`window.LV=(x,z)=>{};window.setup=(chs,st)=>{const R=CV2.RUN;R.mode='vs';R.stage=st;R.players=chs.map((c,i)=>({ch:c,dev:['kb1','kb2','pad0','pad1'][i]}));R.bots=[];CV2.man(true);CV2.jump(CV2.S.S_Race);const G=CV2.G;let n=0;while(G.t<9&&n++<2000){G.auto=true;CV2.step()}};
window.hit=(i,cfg)=>{const G=CV2.G,r=G.humans[i];G.auto=false;r.st='ride';r.inv=0;r.stun=0;r.y=0;r.vy=0;r.pitch=0;r.x=.6;r.vx=0;r.fmT=undefined;r.ext=0;r.turbo=0;r.v=63;for(const c of G.cars)if(Math.abs(c.z-r.z)<90)c.dead=1e9;Object.assign(r,cfg);const l=G.ladies.reduce((a,b)=>Math.abs(a.z-r.z)<Math.abs(b.z-r.z)?a:b);l.st='walk';l.x=r.x+.2;l.z=r.z+.6;l.y=0;l.sp=0};
window.adv=n=>{for(let i=0;i<n;i++){CV2.step()}CV2.draw()};window.play=n=>{for(let i=0;i<n;i++){CV2.step();CV2.draw()}}`);
const go=async(n,js)=>{const r=await ev(js);await sl(50);await shot(n);return r};
await go('f1',"setup(['pana'],0);hit(0,{});play(14)");await go('f2',"play(50)");
await go('f3',"setup(['norma'],3);hit(0,{ext:5});CV2.G.humans[0].spT=9;play(70)");
await go('f4',"setup(['james'],2);hit(0,{y:1.2,vy:2,trick:.9,trK:'mate',trD:1});play(60)");
await go('f5',"setup(['yesi','rappi'],1);hit(0,{pitch:.6});hit(1,{ext:4});CV2.G.humans[1].spT=9;play(60)");
await go('f6',"setup(['pana','rappi','james','multa'],4);for(let i=0;i<4;i++)hit(i,{ext:i&1?4:0});play(55)");
console.log(await ev("JSON.stringify(CV2.G.humans.map(r=>[r.ch,r.stat.fotos]))"));
// frecuencia en una carrera normal
for(const [c,s] of [['pana',0],['norma',1],['yesi',4]])console.log(await ev(`(()=>{CV2.RUN.mode='camp';CV2.RUN.stage=${s};CV2.RUN.players=[{ch:'${c}',dev:'kb1'}];CV2.RUN.bots=['rappi','james','multa'];CV2.jump(CV2.S.S_Race);const G=CV2.G,h=G.humans[0];let n=0;while(!h.done&&n++<15000){G.auto=true;CV2.step()}return '${c} fotos '+h.stat.fotos+' de '+h.stat.viejas+' viejas en '+h.done.toFixed(0)+'s, puntos '+h.score})()`));
console.log('errores',errs);fin();process.exit(0);
