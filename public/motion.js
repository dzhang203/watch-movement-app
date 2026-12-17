import {
  steel, brass, blue, gold, silver, copper, dark, palette, circle, ring, path,
  metal, line, label, gear, barrel, screw, spiral, jewel, hand, paintLayer
} from './diagram.js';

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
  const lowerBridge=path('M -32 143 Q 66 165 123 80 Q 113 69 97 77 L 54 101 Q 37 108 16 93 Q -15 76 -24 103 Z');
  metal(c,lowerBridge,palette[id],3,id==='zenith'?'stripes':'brushed');
  screw(c,-12,126,5,id==='sellita'?blue:steel);
  screw(c,86,100,4,steel);
  label(c,{zenith:'685',sellita:'SW 200-1',oris:'473',seiko:'9F82'}[id],37,124,10,'#292f2c',-.24);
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
  const oris=id==='oris';
  const wheels=oris
    ? [[-92,-51,44,'spring'],[-9,-88,47,'spring'],[70,-63,36],[99,-3,31],[69,44,25],[24,46,20,'steel']]
    : [[-79,-44,61,'spring'],[26,-68,47],[97,-32,33],[92,28,27],[46,50,24,'steel']];
  wheelTrain(c,wheels,step*.5);
  const [ex,ey]=wheels.at(-1);
  const bx=oris?-72:-65, by=70;
  const pivot=oris?-16:-2;
  const swing=Math.sin(beats*Math.PI);
  c.save();
  c.translate(pivot,ey+5);
  c.rotate(.18*Math.cos(step*Math.PI));
  const reach=ex-pivot-18;
  const fork=path(`M -22 -10 L -13 -4 H 5 L ${reach} -20 l 4 4 L 12 0 L ${reach+2} 16 l -5 3 L 4 4 H -13 L -22 10 L -24 6 L -17 0 L -24 -6 Z`);
  metal(c,fork,steel,2,'plain');
  jewel(c,0,0,3);
  for (const side of [-1,1]) {
    c.fillStyle='#ce174e';
    c.fillRect(reach-4,side*16-2,9,5);
  }
  c.restore();
  part(c,'balance',56,bx,by,swing*2.7,brush=>{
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
    c.lineTo(bx+Math.cos(angle)*radius,by+Math.sin(angle)*radius);
  }
  c.lineWidth=1.15;c.strokeStyle='#c3def2';c.stroke();
  jewel(c,bx,by,4);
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

function dial(c,id,t) {
  const oris=id==='oris', zenith=id==='zenith', quartz=id==='seiko';
  const seconds=(t%12)-6;
  const ticks=quartz?Math.floor(seconds):Math.floor(seconds*8)/8;
  const jump=Math.min(1,Math.max(0,seconds*8+1));
  part(c,'dial',180,0,0,0,brush=>{
    const sunray=brush.createConicGradient(-.75,0,0);
    const colors=oris?['#254353','#7195a2','#40647a']:['#0c191b','#394748','#1d3031'];
    [0,1,2,0,1,2,0].forEach((shade,i)=>sunray.addColorStop(i/6,colors[shade]));
    brush.fillStyle=sunray;
    brush.fill(circle(0,0,168));
    for(let i=0;i<1100;i++) {
      const a=i*turn/1100;
      line(brush,0,0,Math.cos(a)*163,Math.sin(a)*163,'#ffffff0b',.23);
    }
    metal(brush,ring(0,0,167,160),palette[id],3,'turned');
    for(let i=0;i<60;i++){
      const start=oris?131:151;
      line(brush,0,-start,0,-start+(i%5?5:15),i%5?'#dfd9c5':'#ffdd93',i%5?1:4);
      brush.rotate(turn/60);
    }
    if(oris) {
      for(let i=1;i<=31;i++){
        brush.rotate(turn/31);
        label(brush,String(i),0,-146,11,'#fff4cc');
      }
    }
    if(zenith) {
      brush.save();
      brush.translate(72,-40);
      for(let i=0;i<=20;i++) {
        brush.save();
        brush.rotate(-.95+i*.095);
        line(brush,0,-39,0,i%5?-36:-32,i<4?'#db7161':'#ffefd0',1.3);
        brush.restore();
      }
      hand(brush,0,0,37,1.8,-63,brass);
      screw(brush,0,0,2.5);
      brush.restore();
    }
    label(brush, {sellita:'SW200-1',zenith:'ELITE 685',oris:'CALIBRE 473',seiko:'9F82'}[id],0,oris?-70:70,12,'#f1e5bc');
  });
  if(oris) hand(c,0,0,143,2.5,360*(15+jump)/31-90,blue,true);
  else {
    c.save();
    c.translate(zenith?0:119,zenith?116:0);
    c.fillStyle='#fff4d8';c.fillRect(-16,-12,32,24);
    const windowPath=new Path2D();
    windowPath.rect(-16,-12,32,24);
    c.clip(windowPath);
    label(c,'15',0,-24*jump,17);
    label(c,'16',0,24*(1-jump),17);
    c.restore();
  }
  hand(c,0,0,84,7,seconds/120-90,brass);
  hand(c,0,0,124,4,seconds/10-90,silver);
  const x=zenith?-88:0,y=oris?84:0;
  if(zenith||oris) {
    metal(c,ring(x,y,34,32),steel,1,'plain');
    for(let i=0;i<12;i++){
      const a=i*turn/12;
      line(c,x+31*Math.cos(a),y+31*Math.sin(a),x+27*Math.cos(a),y+27*Math.sin(a),'#fff0cf');
    }
  }
  hand(c,x,y,zenith||oris?30:139,1.7,ticks*6-90,copper);
  screw(c,x,y,3);
  jewel(c,0,0,4);
}

export function showScene(canvas,id,scene,layer,time) {
  const key=id+scene+layer;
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
  const scale=Math.min(w-18,h-84)*density/354;
  c.setTransform(scale,0,0,scale,width/2,height/2);
  if(scene==='detail') {
    // Fit the actual silhouette, including off-center rotors and small indicators.
    if(!sprites.has('close')) {
      const source=document.createElement('canvas');
      source.width=source.height=1110;
      const brush=source.getContext('2d');
      brush.setTransform(3,0,0,3,555,555);
      paintLayer(brush,id,layer);
      const pixels=brush.getImageData(0,0,1110,1110).data;
      let left=1110,top=1110,right=0,bottom=0;
      for(let i=3;i<pixels.length;i+=4) {
        if(!pixels[i])continue;
        const x=(i>>2)%1110,y=Math.floor((i>>2)/1110);
        left=Math.min(left,x);right=Math.max(right,x);
        top=Math.min(top,y);bottom=Math.max(bottom,y);
      }
      sprites.set('close',{source,left,top,sw:right-left+1,sh:bottom-top+1});
    }
    const {source,left,top,sw,sh}=sprites.get('close');
    const zoom=Math.min((width-32*density)/sw,(height-88*density)/sh);
    c.resetTransform();
    c.imageSmoothingQuality='high';
    c.drawImage(source,left,top,sw,sh,(width-sw*zoom)/2,(height-sh*zoom)/2,sw*zoom,sh*zoom);
  } else if(scene==='dial') dial(c,id,time);
  else {
    part(c,'plate',180,0,0,0,brush=>frame(brush,id));
    if(id==='seiko') quartz(c,time);
    else mechanical(c,id,time);
  }
}
