import {
  steel, brass, blue, gold, silver, copper, dark, palette, circle, ring, path,
  metal, line, label, gear, barrel, screw, jewel, hand, drawFork
} from './diagram.js';

import { layouts } from './layout.js';

const turn = Math.PI * 2;
const sprites = new Map();
let currentScene;

// Cache machined surfaces independently so only their transforms change per frame.
function part(c, key, radius, x, y, rotation, paint) {
  if (!sprites.has(key)) {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = radius * 6;
    const brush = sprite.getContext('2d');
    brush.scale(3, 3);
    brush.translate(radius, radius);
    paint(brush);
    sprites.set(key, sprite);
  }
  c.save();
  c.translate(x, y);
  c.rotate(rotation);
  if(key.startsWith('wheel')||key==='balance') {
    c.shadowColor='#030910bf';
    c.shadowBlur=4;
    c.shadowOffsetY=4;
  }
  c.drawImage(sprites.get(key), -radius, -radius, 2 * radius, 2 * radius);
  c.restore();
}

function frame(c, id) {
  metal(c, circle(0,0,169), palette[id], 4, id === 'oris' ? 'brushed' : 'perlage');
  metal(c, ring(0,0,168,160), steel, 2, 'turned');
  const well=c.createRadialGradient(-35,-60,5,0,0,148);
  well.addColorStop(0,'#586461');
  well.addColorStop(.8,'#26312f');
  well.addColorStop(1,'#0b1212');
  c.fillStyle=well;
  c.fill(circle(0,0,147));
  for (let i=0; i<6; i++) {
    const angle = i*turn/6;
    screw(c, 153*Math.cos(angle), 153*Math.sin(angle), 4, id==='sellita' ? blue : steel, angle+.35);
  }
}

// Each neighboring pair shares a pitch point. Tooth counts and speeds are
// simplified for visibility. Equal tooth travel keeps the meshes in phase.
function wheelTrain(c, wheels, travel) {
  let phase=0;
  wheels.forEach(([x,y,teeth,style],i)=>{
    const radius=teeth+2;
    const angle=(phase+(i%2 ? -travel : travel))*turn/teeth;
    part(c,'wheel'+i,radius+12,x,y,angle,brush=>{
      if(style==='spring') barrel(brush,0,0,radius,teeth);
      else gear(brush,0,0,radius,teeth,style==='motor'?0:5,style==='steel'?silver:brass);
    });
    if(style!=='spring') jewel(c,x,y,3);
    if(i+1<wheels.length) {
      const [nx,ny,next]=wheels[i+1];
      const bearing=Math.atan2(ny-y,nx-x)/turn;
      phase=bearing*(teeth+next)+next/2-.5-phase;
    }
  });
}

function mechanical(c,id,t) {
  const beats=t*2;
  const unlock=Math.min(1,(beats%1)*5);
  const step=Math.floor(beats)+unlock;
  const layout=layouts[id];
  const [bx,by,radius]=layout.balance;
  const swing=Math.sin(beats*Math.PI);
  const wheels=[layout.barrel,...layout.train,layout.escape];
  if(id!=='oris') {
    line(c,140,0,177,0,'#bac9c8',5);
    line(c,140,-1,177,-1,'#f9faf0',1);
  }
  if(layout.second) {
    const [x,y,r]=layout.second;
    part(c,'second',r+8,x,y,-step*.002,brush=>barrel(brush,0,0,r));
  }
  // Draw each compound arbor at its own level. Rotation is exaggerated
  // upstream so that the slow wheels can be followed in the teaching view.
  const turns=[.000045,-.00018,.0008,-1/480,1/30];
  wheels.forEach(([x,y,r],i)=>{
    const angle=step*turn*turns[i];
    part(c,'wheel'+i,r+10,x,y,angle,brush=>{
      if(i===0)barrel(brush,0,0,r);
      else {
        gear(brush,0,0,r,i===4?15:Math.round(r*1.6),5,i===4?steel:brass);
        gear(brush,0,0,id==='zenith'&&i===2?19:8,12,0,steel);
      }
    });
    jewel(c,x,y,2.7);
  });
  drawFork(c,layout,.17*Math.cos(step*Math.PI));
  c.save();
  c.translate(bx,by);
  c.scale(radius/48,radius/48);
  part(c,'balance',56,0,0,swing*2.7,brush=>{
    metal(brush,ring(0,0,48,42),brass,3,'turned');
    for(let i=0;i<3;i++){
      brush.rotate(turn/3);
      metal(brush,path('M -4 0 L -2 -45 H 2 L 4 0 Z'),brass,1,'plain');
      screw(brush,0,-45,2,steel);
    }
  });
  // The outer stud stays fixed while the inner end follows the balance staff.
  c.beginPath();
  for(let i=0;i<=420;i++){
    const u=i/420;
    const angle=u*turn*8 + swing*2.7*(1-u);
    const radius=5+u*32;
    c.lineTo(Math.cos(angle)*radius,Math.sin(angle)*radius);
  }
  c.lineWidth=1.15;c.strokeStyle='#c3def2';c.stroke();
  jewel(c,0,0,4);
  c.restore();
}

function quartz(c,t) {
  part(c,'power',160,0,0,0,brush=>{
    brush.translate(-75,-45);
    metal(brush,circle(0,0,54),silver,4,'turned');
    metal(brush,ring(0,0,51,48),steel,1,'plain');
    label(brush,'+',0,-12,22);
    label(brush,'SILVER OXIDE',0,10,8);
    brush.translate(75,45);
    metal(brush,path('M -10 -104 H 72 V -53 H -10 Z'),dark,3);
    label(brush,'QUARTZ',31,-79,11,'#fff1bb');
    for(let i=0;i<24;i++){
      const x=3*i-83;
      metal(brush,path(`M ${x} 34 h 3 v 38 h -3 Z`),copper,1,'plain');
    }
    line(brush,31,-53,31,-23,'#d1ad62',2);
    line(brush,31,-23,-46,34,'#d1ad62',2);
  });
  const phase=t%2;
  const pulse=Math.min(1,phase*6)+Math.min(1,Math.max(0,phase-.42)*6);
  c.save();
  c.globalAlpha=.85*Math.exp(-6*Math.min(phase,Math.abs(phase-.42)));
  c.shadowColor='#ff992a';c.shadowBlur=18;
  c.fillStyle='#ffd988';c.fillRect(-83,34,72,38);
  c.restore();
  wheelTrain(c,[[13,52,21,'motor'],[66,72,35],[95,12,32,'steel']],(2*Math.floor(t/2)+pulse)*2.5);
}

// An illustrative motion works. Both gear pairs share the same center
// distance and module. Their reductions give 12:1, then 2:1 to the calendar.
function display(c,id,hours) {
  const oris=id==='oris',zenith=id==='zenith';
  const day=Math.floor(hours/24);
  const dateStep=turn/31;
  const aperture=zenith?Math.PI/4:0;
  const minuteAngle=turn*hours;
  const hourAngle=minuteAngle/12;
  const driverAngle=-hourAngle/2;
  part(c,'base',180,0,0,0,brush=>frame(brush,id));
  part(c,'calendar',168,0,0,oris?0:day*dateStep,brush=>{
    metal(brush,ring(0,0,158,133),silver,2,'plain');
    for(let i=0;i<31;i++){
      const a=oris?(i+1)*dateStep-Math.PI/2:aperture+i*dateStep;
      const number=oris?i+1:(45-i)%31+1;
      label(brush,String(number),145*Math.cos(a),145*Math.sin(a),12,'#16241d',oris?a+Math.PI/2:aperture+i*dateStep);
    }
  });
  if(!oris){
    c.strokeStyle='#ffac50';c.lineWidth=3;
    c.save();
    c.rotate(aperture);
    c.strokeRect(132,-11,26,22);
    c.restore();
  }
  const driverBearing=Math.atan2(-63,-47.25);
  const driverPhase=(driverBearing*144-Math.PI)/96;
  const drawWheel=(key,x,y,teeth,angle,tone)=>{
    const r=(teeth+2)*.546875;
    part(c,key,r+8,x,y,angle,brush=>gear(brush,0,0,r,teeth,teeth>20?5:0,tone));
  };
  drawWheel('driver',-47.25,-63,96,driverAngle+driverPhase,steel);
  c.save();
  c.translate(-47.25,-63);
  c.rotate(driverBearing+driverAngle);
  line(c,0,0,56,0,'#ff6946',4);
  c.fillStyle='#ff6946';c.fill(circle(55,0,4));
  c.restore();
  drawWheel('hour',0,0,48,hourAngle,brass);
  drawWheel('small',32.8125,0,12,-minuteAngle/3+Math.PI/12,steel);
  c.globalAlpha=.76;
  drawWheel('minute',32.8125,0,45,-minuteAngle/3,brass);
  c.globalAlpha=1;
  drawWheel('cannon',0,0,15,minuteAngle,steel);
  for(let i=0;i<60;i++) {
    c.rotate(turn/60);
    line(c,0,-128,0,i%5?-125:-119,'#fff8d9',i%5?.7:2);
  }
  hand(c,0,0,79,5,30*hours-90,brass);
  hand(c,0,0,117,3,360*hours-90,silver);
  if(oris)hand(c,0,0,144,2,360*(15+day)/31-90,blue,true);
  screw(c,0,0,4,steel);
}

export function showScene(canvas,id,scene,time) {
  const key=id+scene;
  if(key!==currentScene) {
    sprites.clear();
    currentScene=key;
  }
  const w=canvas.clientWidth,h=canvas.clientHeight;
  const density=Math.min(devicePixelRatio||1,2);
  const width=Math.round(w*density),height=Math.round(h*density);
  if(canvas.width!==width||canvas.height!==height) {
    canvas.width=width;canvas.height=height;
  }
  const c=canvas.getContext('2d');
  c.resetTransform();
  c.clearRect(0,0,width,height);
  const scale=Math.min(w-18,h-70)/354;
  c.setTransform(scale*density,0,0,scale*density,width/2,height/2);
  if(scene==='display') display(c,id,time);
  else {
    part(c,'plate',180,0,0,0,brush=>frame(brush,id));
    if(id==='seiko') quartz(c,time);
    else mechanical(c,id,time);
  }
  return scale;
}
