import {S,ev,kd,ku,tap,shot,scr,wait,sl,errs,fin} from './play.mjs';
console.log('origen',await ev('location.protocol'),await scr());
await tap('Enter');await wait('S_Boot');await sl(900);await tap('Enter');await wait('S_Title');
await S('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await S('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:2,mobile:true});await sl(1500);
const T=async(x,y,ms=80)=>{await S('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await sl(ms);await S('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
const B=async id=>JSON.parse(await ev(`(()=>{const r=document.getElementById('${id}').getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+r.height/2])})()`));
await T(400,200);await sl(300);let a=await B('ba');await T(...a);await wait('S_Menu');await sl(500);await T(...a);await wait('S_Select');await sl(700);await T(...a);await wait('S_Card',9000);await wait('S_Race',9000);await sl(5000);const st=await B('stick');await S('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:st[0]+40,y:st[1]}]});await sl(700);console.log('táctil x',await ev('CV2.G.humans[0].in.x'),await ev('CV2.G.humans[0].x.toFixed(1)'));await shot('t1');await S('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
await S('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});await sl(700);await shot('t2');
await S('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await ev("CV2.RUN.mode='camp';CV2.RUN.stage=2;CV2.RUN.players=[{ch:'norma',dev:'kb1'}];CV2.RUN.bots=['yesi','multa','pana','james'];CV2.jump(CV2.S.S_Race);CV2.G.auto=1");await sl(6000);await ev("CV2.G.humans[0].adr=100;CV2.startTurbo(CV2.G.humans[0])");await sl(2600);await shot('t3');
// demo y audio
const au=await ev(`(()=>{const o={};for(const k in CV2.SND.buf){const d=CV2.SND.buf[k].getChannelData(0);let p=0,s=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a>p)p=a;s+=a*a}o[k]=[+CV2.SND.buf[k].duration.toFixed(2),+p.toFixed(2),+Math.sqrt(s/d.length).toFixed(3)]}return JSON.stringify(o)})()`);console.log(au);
await ev("CV2.jump(CV2.S.S_Demo)");await sl(4000);await shot('t4');console.log(await scr(),'errores',errs);fin();process.exit(0);
