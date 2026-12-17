import { layouts } from './layout.js';
const TAU = 2 * Math.PI;
const steel = ['#e5e9e2','#818c86','#edf0e7','#606d69','#a4afaa'];
const nickel = ['#e5dfce','#8b887d','#deded0','#676963','#b5b2a4'];
const brass = ['#fae0a0','#a9803e','#e4bf73','#785822','#b99750'];
const gold = ['#f1d898','#b39559','#e1c789','#836735','#c2a569'];
const blue = ['#b4d3e3','#375b7d','#6c9bbd','#152e47','#447493'];
const copper = ['#edc28c','#a76245','#dc9968','#734433','#c27d52'];
const ivory = ['#f7eed3','#b5a98d','#eee4c9','#8c806b','#c8bda4'];
const dark = ['#747c6d','#414a42','#656f62','#272d29','#515b50'];
const silver = ['#eff4eb','#a7b1af','#f0f3eb','#727d7c','#c7ceca'];
const ruby = ['#ffd5e2','#8c3359','#c75a7e','#4a243a','#a9496b'];
const palette = { sellita:nickel, zenith:steel, oris:silver, seiko:gold };
const cache = new Map();

function circle(x, y, r) {
  const p = new Path2D();
  p.arc(x,y,r,0,TAU);
  return p;
}
function ring(x,y,r,inner) {
  const p = circle(x,y,r);
  p.moveTo(x+inner,y);
  p.arc(x,y,inner,0,TAU,true);
  return p;
}
function path(d) { return new Path2D(d); }
function line(c,x,y,x2,y2,color,width=1) {
  c.beginPath(); c.moveTo(x,y); c.lineTo(x2,y2); c.lineWidth=width; c.strokeStyle=color; c.stroke();
}
function rim(c,p,thickness,tone) {
  c.save();
  const transform = c.getTransform();
  const edge = c.createLinearGradient(-155,0,155,0);
  [3,4,1,0,4,3,1,4,0,3,4].forEach((shade,i)=>edge.addColorStop(i/10,tone[shade]));
  for(let z=thickness;z>=1;z--) {
    c.setTransform(transform.a,transform.b,transform.c,transform.d,transform.e,transform.f+Math.hypot(transform.a,transform.c)*z);
    c.fillStyle = z===thickness ? '#141918' : edge;
    c.fill(p,'evenodd');
    if(z===thickness) {
      c.strokeStyle='#121912'; c.lineWidth=1; c.stroke(p);
    }
  }
  c.restore();
}
function metal(c,p,tone,thickness=4,finish='brushed') {
  rim(c,p,thickness,tone);
  const g=c.createLinearGradient(-105,-145,110,130);
  [0,.31,.47,.74,1].forEach((stop,i)=>g.addColorStop(stop,tone[i]));
  // Radial machining catches the light in opposing bands on turned parts.
  if(finish==='turned') {
    const sheen=c.createConicGradient(-.85,0,0);
    [3,1,0,2,4,1,3,1,0,2,4,1,3].forEach((shade,i)=>sheen.addColorStop(i/12,tone[shade]));
    c.fillStyle=sheen;
  } else c.fillStyle=g;
  c.fill(p,'evenodd');
  c.save();
  c.clip(p,'evenodd');
  if(finish==='turned') {
    for(let r=1;r<85;r+=.9) {
      c.strokeStyle=r%2<1?'#ffffff1a':'#21160118';
      c.lineWidth=.27;
      c.stroke(circle(0,0,r));
    }
  } else if(finish==='waves') {
    const bands=c.createRadialGradient(0,0,0,0,0,165);
    for(let i=0;i<9;i++) {
      bands.addColorStop(i/9,'#20313560');
      bands.addColorStop((i+.4)/9,'#fdfcf630');
      bands.addColorStop((i+.98)/9,'#ffffff75');
    }
    c.fillStyle=bands;
    c.fillRect(-170,-170,340,340);
  } else if(finish==='stripes') {
    for(let x=-275;x<220;x+=26) {
      const gradient=c.createLinearGradient(x,0,x+26,0);
      [[0,'#0b14175e'],[.13,'#18202035'],[.53,'#fcfff528'],[.89,'#ffffff58'],[1,'#d0d8d642']].forEach(([s,color])=>gradient.addColorStop(s,color));
      c.fillStyle=gradient; c.fillRect(x,-180,26,360);
      for(let i=0;i<26;i+=.8) line(c,x+i,-180,x+i+14,180,i%3<1?'#f9fff54a':'#1e28251e',.35);
    }
  } else if(finish==='perlage') {
    for(let y=-190;y<180;y+=13) {
      for(let x=-190+(y%2)*7;x<185;x+=17) {
        const grad=c.createConicGradient(-.3,x,y);
        ['#10202760','#ffffff85','#11202355','#f7ffff88','#10202760'].forEach((color,i)=>grad.addColorStop(i/4,color));
        c.fillStyle=grad; c.fill(circle(x,y,11));
        c.lineWidth=.55;c.strokeStyle='#f0f4e144';c.stroke(circle(x,y,9));
      }
    }
  } else if(finish==='brushed') {
    for(let y=-182;y<181;y+=.95) {
      const a=(Math.sin(y*18.15)*.5+.5);
      c.fillStyle=a>.47?'#f9fff614':'#1d251c14';
      c.fillRect(-215,y,430,.22+a*.22);
    }
  }
  c.restore();
  const bevel=c.createLinearGradient(-30,-35,5,10);
  [0,3,2,0,3].forEach((shade,i)=>bevel.addColorStop(i/4,tone[shade]));
  c.lineWidth=finish==='plain'?.85:1.65;
  c.strokeStyle=bevel;c.stroke(p);
  c.lineWidth=.34;c.strokeStyle='#fffcea';c.stroke(p);
}
function label(c,text,x,y,size=12,color='#273029',angle=0) {
  c.save();c.translate(x,y);c.rotate(angle);
  c.textAlign='center';c.textBaseline='middle';c.font=`600 ${size}px Georgia, serif`;
  c.fillStyle='#f6f9e784';c.fillText(text,.65,1.2);
  c.fillStyle=color;c.fillText(text,0,0);
  c.restore();
}
function screw(c,x,y,r=6,tone=steel,angle=.5) {
  c.fillStyle='#212b28'; c.fill(circle(x,y,r+1.8));
  c.save();
  c.translate(x,y);
  metal(c,circle(0,0,r),tone,1,'plain');
  const finish=c.createConicGradient(angle-.3,0,0);
  [3,1,0,4,3,1,0,4,3].forEach((shade,i)=>finish.addColorStop(i/8,tone[shade]));
  c.fillStyle=finish;
  c.fill(circle(0,0,r*.88));
  c.restore();
  const dx=Math.cos(angle)*r*.78,dy=Math.sin(angle)*r*.78;
  line(c,x-dx,y-dy,x+dx,y+dy,'#121c24',1.7);
}
function jewel(c,x,y,r=5) {
  metal(c,circle(x,y,r+2.2),steel,2,'plain');
  const gem=c.createRadialGradient(x-r*.34,y-r*.45,.1,x,y,r);
  ['#fff3fa','#f9497c','#680024','#ed1456','#4b081f'].forEach((color,i)=>gem.addColorStop(i/4,color));
  c.fillStyle=gem;
  c.fill(circle(x,y,r));
  c.fillStyle='#301627';c.fill(circle(x,y,r*.29));
}
function gearPath(x,y,r,teeth,holes=0) {
  const p=new Path2D();
  const pitch=TAU/teeth;
  const root=r*(teeth-2.3)/(teeth+2);
  for(let i=0;i<teeth;i++) {
    for(const [offset,radius] of [[-.5,root],[-.31,root],[-.14,r],[.14,r],[.31,root]]) {
      const angle=(i+offset)*pitch;
      p.lineTo(x+radius*Math.cos(angle),y+radius*Math.sin(angle));
    }
  }
  p.closePath();
  for(let i=0;i<holes;i++) {
    const a=i*TAU/holes,b=(i+1)*TAU/holes;
    p.moveTo(x+r*.79*Math.cos(a+.07),y+r*.79*Math.sin(a+.07));
    p.arc(x,y,r*.79,a+.07,b-.07);
    p.arc(x,y,r*.24,b-.22,a+.22,true);
    p.closePath();
  }
  return p;
}
function gear(c,x,y,r,teeth=32,holes=4,tone=brass) {
  c.save();
  c.translate(x,y);
  metal(c,gearPath(0,0,r,teeth,holes),tone,2,'turned');
  metal(c,circle(0,0,r*.18),tone,2,'plain');
  screw(c,0,0,Math.max(1.6,r*.095),steel,-.45);
  c.restore();
}
function spiral(c,x,y,r,turns,color,width=1.7) {
  c.beginPath();
  for(let i=0;i<=220;i++) {
    const t=i/220,a=t*TAU*turns,rad=r*(.1+.9*t);
    const px=x+Math.cos(a)*rad,py=y+Math.sin(a)*rad;
    if(i===0)c.moveTo(px,py);else c.lineTo(px,py);
  }
  c.lineWidth=width;c.strokeStyle=color;c.stroke();
}
function barrel(c,x,y,r,teeth=54) {
  c.save();
  c.translate(x,y);
  metal(c,gearPath(0,0,r,teeth),brass,4,'turned');
  c.restore();
  metal(c,circle(x,y,r*.86),dark,1,'plain');
  spiral(c,x,y,r*.79,6.4,'#222c2c',3.2);
  spiral(c,x,y,r*.79,6.4,'#d6dbcd',1.6);
  screw(c,x,y,r*.12,steel);
}
function balance(c,x,y,r,tone=brass) {
  c.save();
  c.translate(x,y);
  metal(c,ring(0,0,r,r*.84),tone,4,'turned');
  for(let i=0;i<6;i++) {
    c.rotate(TAU/6);
    screw(c,0,r*.92,1.65,steel);
  }
  c.restore();
  for(let i=0;i<3;i++) {
    const a=i*TAU/3;
    line(c,x,y,x+Math.cos(a)*r*.91,y+Math.sin(a)*r*.91,'#dfbf7c',4);
  }
  spiral(c,x,y,r*.67,5.4,'#9cbebb',1.2);
  jewel(c,x,y,4.5);
}
function star(x,y,r) {
  const p=new Path2D();
  for(let i=0;i<10;i++) {
    const a=-Math.PI/2+i*Math.PI/5,d=i%2?r*.44:r;
    if(!i)p.moveTo(x+d*Math.cos(a),y+d*Math.sin(a));else p.lineTo(x+d*Math.cos(a),y+d*Math.sin(a));
  }
  p.closePath();return p;
}
function rotor(c,id) {
  const zenith=id==='zenith', tone=palette[id];
  if(zenith) {
    const weight=path('M -158 4 A 158 158 0 0 0 158 4 Q 130 3 101 15 Q 77 26 57 -2 Q 20 -48 -18 -37 Q -40 -31 -63 0 Q -76 20 -105 12 Q -133 3 -158 4 Z');
    metal(c,weight,steel,9,'brushed');
    const panel=path('M -136 23 A 138 138 0 0 0 136 23 Q 78 48 56 18 Q 0 82 -56 18 Q -80 43 -136 23 Z');
    metal(c,panel,silver,2,'plain');
    c.save();
    c.clip(panel);
    for(let x=-140;x<144;x+=6) {
      for(let y=12;y<145;y+=14) {
        const weave=path(`M ${x} ${y} q 6 7 0 14 q -6 -7 0 -14`);
        c.strokeStyle='#474f56';c.lineWidth=.85;c.stroke(weave);
        c.strokeStyle='#ffffffa0';c.lineWidth=.3;c.stroke(weave);
      }
    }
    c.restore();
    metal(c,path('M -46 78 h 92 v 19 h -92 Z'),silver,1,'plain');
    c.fillStyle='#3a4042';c.fill(star(0,63,10));
    label(c,'ZENITH',0,88,16);
    label(c,'Elite',0,114,14);
    for(const offset of [-10,0,10])screw(c,offset,offset?7:-9,5,steel,.3);
    return;
  }
  const blade=path('M -159 13 C -159 -76 -95 -156 -3 -157 C 75 -159 136 -112 155 -38 L 110 -24 Q 83 -65 46 -37 Q 21 -6 18 14 Q -4 34 -27 13 Q -43 -20 -71 -26 Q -111 -38 -126 16 Z');
  blade.addPath(path('M -72 -52 Q -42 -89 13 -84 Q 53 -81 75 -59 Q 35 -48 14 -21 Q -5 -6 -23 -18 Q -45 -45 -72 -52 Z'));
  metal(c,blade,tone,10,'stripes');
  const edge=path('M -160 11 C -160 -79 -94 -156 -5 -157 C 68 -159 132 -118 154 -47 L 140 -44 C 119 -108 62 -142 -7 -143 C -82 -142 -142 -75 -145 7 Z');
  metal(c,edge,nickel,5,'brushed');
  metal(c,circle(0,0,26),tone,6);
  metal(c,ring(0,0,18,12),dark,3,'plain');
  for(let i=0;i<8;i++) {
    const a=i*TAU/8;c.fillStyle='#d8ddd2';c.fill(circle(Math.cos(a)*14.9,Math.sin(a)*14.9,2.15));
  }
  screw(c,0,0,7,steel);
  label(c,'SELLITA',-65,-99,15,'#3e4843',-.32);
  label(c,'SW 200-1  •  SWISS MADE',64,-96,10,'#41483d',.36);
}
function automatic(c,id) {
  const zenith=id==='zenith';
  const bridge=path(zenith
    ? 'M -114 -46 Q -124 -68 -105 -80 L -58 -101 Q -21 -112 5 -92 L 31 -67 Q 51 -78 83 -68 Q 111 -58 108 -30 L 93 -12 Q 80 0 66 -7 L 35 -25 Q 13 -32 2 -10 L -13 28 Q -28 51 -53 38 L -78 18 Z'
    : 'M -127 -31 Q -116 -70 -65 -78 L -14 -92 Q 8 -99 29 -80 L 50 -66 Q 85 -80 107 -51 Q 129 -28 104 -8 Q 86 9 59 -1 L 18 -23 Q 3 -30 -17 -5 L -38 26 Q -63 49 -82 28 Z');
  bridge.addPath(circle(-39,-43,15));bridge.addPath(circle(5,-52,12));
  gear(c,-39,-39,23,31,0,brass);gear(c,7,-49,23,31,0,brass);
  metal(c,bridge,palette[id],7,zenith?'waves':'stripes');
  jewel(c,-39,-43,5);jewel(c,5,-52,5);
  screw(c,-98,-33,7,zenith?steel:blue);screw(c,78,-36,7,zenith?steel:blue,-.8);screw(c,-54,15,6,zenith?steel:blue);
}
function mechanicalBridges(c,id) {
  const zenith=id==='zenith',oris=id==='oris',tone=palette[id];
  const bridge=path(oris
    ? 'M -145 26 Q -155 -29 -127 -82 Q -101 -132 -45 -143 Q 52 -165 115 -97 Q 150 -63 151 -10 Q 147 14 124 16 L 87 9 Q 58 6 41 35 L 17 75 Q 5 98 -23 91 L -54 81 Q -80 73 -97 85 L -121 91 Q -139 85 -145 26 Z'
    : zenith
      ? 'M -147 32 Q -148 -7 -122 -46 Q -88 -96 -35 -106 Q 13 -116 54 -88 Q 76 -70 108 -77 Q 133 -78 144 -58 Q 159 -24 128 -8 L 80 6 Q 64 10 47 43 Q 33 74 9 64 Q -10 55 -29 53 Q -49 49 -74 76 Q -99 98 -130 79 Q -143 68 -147 32 Z'
      : 'M -140 30 Q -151 -34 -115 -76 Q -76 -124 -36 -115 L 9 -101 Q 27 -92 53 -105 Q 78 -115 95 -100 L 132 -66 Q 153 -43 137 -18 Q 125 -1 98 3 L 47 4 Q 36 8 25 31 L 5 64 Q -7 79 -29 73 L -52 67 Q -80 61 -93 85 Q -117 109 -131 82 Z');
  const bearings=layouts[id].train.filter(([,y])=>y<55).map(([x,y])=>[x,y,9]);
  for(const [x,y,r] of bearings)bridge.addPath(circle(x,y,r));
  metal(c,bridge,tone,8,oris?'brushed':zenith?'waves':'stripes');
  for(const [x,y,r] of bearings) {
    c.save();
    c.translate(x,y);
    metal(c,circle(0,0,r),steel,1,'turned');
    jewel(c,0,0,5.4);
    c.restore();
  }
  [[-96,-44],[-124,58],[100,-48],[oris?65:-102,-9]].forEach(([x,y],i)=>screw(c,x,y,6.3,id==='sellita'?blue:steel,.4+i*.9));
  const [bx,by,br]=layouts[id].balance;
  balance(c,bx,by,br,oris?nickel:brass);
  const cock=path(`M ${bx-26} ${by-37} q 14 -9 25 4 l 22 24 q 9 15 -4 22 q -9 7 -19 -2 l -30 -28 q -10 -12 6 -20 z`);
  metal(c,cock,tone,4,oris?'brushed':zenith?'waves':'stripes');
  jewel(c,bx+3,by+2,5);screw(c,bx-22,by-27,5,id==='sellita'?blue:steel,.2);
  label(c,oris?'ORIS   /   CAL. 473':zenith?'ELITE 685':'TWENTY-SIX JEWELS',0,-70,oris?13:10,zenith?'#9f641c':'#424a40',-.15);
}
function mainPlate(c,id) {
  const seiko=id==='seiko', tone=palette[id];
  const plate=path(seiko
    ? 'M -157 -22 Q -158 -93 -104 -122 L -32 -142 Q 17 -162 75 -127 L 103 -111 Q 155 -101 157 -48 L 153 48 Q 151 104 108 115 L 65 122 Q 12 151 -43 134 L -103 117 Q -151 103 -154 57 Z'
    : 'M -159 -15 C -160 -83 -108 -150 -32 -156 Q 16 -162 61 -145 L 76 -130 Q 114 -117 131 -85 L 149 -70 L 148 -42 Q 166 -1 154 36 L 137 59 Q 131 105 84 133 L 46 145 L 26 156 Q -57 170 -116 112 Q -140 92 -148 60 L -161 39 Z');
  [[-123,-16,11],[107,-71,11],[104,73,10],[-30,117,13],[-98,86,9],[25,-117,8]].forEach(([x,y,r])=>plate.addPath(circle(x,y,r)));
  metal(c,plate,tone,11,seiko?'brushed':id==='oris'?'brushed':'perlage');
  [[-125,-45],[-116,73],[121,12],[64,-104],[-17,135]].forEach(([x,y],i)=>screw(c,x,y,6,id==='sellita'?blue:steel,i*.81));
  if(seiko) {
    gear(c,-47,-21,35,44,4);gear(c,4,3,24,30,4);gear(c,39,41,27,30,4);
    gear(c,74,8,23,25,4);gear(c,104,-36,23,32,0,steel);
    spiral(c,-43,-18,13,4.2,'#e6e9d8',1.25);
    label(c,'9F82',-53,-86,17,'#53432b');
    return;
  }
  const coords=layouts[id];
  barrel(c,...coords.barrel);
  if(coords.second)barrel(c,...coords.second);
  coords.train.forEach(([x,y,r],i)=>{
    gear(c,x,y,r,45-i*6,4);
    if(id==='zenith'&&i===1)gear(c,x,y,19,24,3,steel);
  });
  gear(c,...coords.escape,17,3,id==='oris'?dark:steel);
  drawFork(c,coords,0);
}
function calendar(c,id) {
  const oris=id==='oris';
  const r=oris?135:149;
  if(!oris) {
    metal(c,ring(0,0,r,r-25),ivory,5);
    for(let j=0;j<31;j++){
      const a=TAU*j/31-Math.PI/2;
      label(c,String(j+1),Math.cos(a)*(r-12.5),Math.sin(a)*(r-12.5),12,'#27302b',a+Math.PI/2);
    }
  } else {
    const carrier=path('M -116 17 A 116 116 0 0 1 50 -104 L 59 -87 A 97 97 0 0 0 -96 22 Z');
    metal(c,carrier,steel,4,'brushed');
  }
  gear(c,0,0,35,46,4,id==='seiko'?gold:brass);
  gear(c,49,35,25,36,0,nickel);
  gear(c,79,58,17,30,3);
  const lever=path('M -60 62 Q -14 75 30 60 L 74 41 L 101 41 L 93 50 L 76 51 Q -1 97 -66 71 Z');
  metal(c,lever,steel,3,'plain');
  screw(c,-55,67,5,steel);
}
function hand(c,x,y,length,width,angle,tone,tip=false) {
  const a=angle*Math.PI/180,dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx;
  const p=new Path2D();
  p.moveTo(x-dx*12-nx*width*.52,y-dy*12-ny*width*.52);
  p.lineTo(x+dx*length*.78-nx*width,y+dy*length*.78-ny*width);
  p.lineTo(x+dx*length,y+dy*length);
  p.lineTo(x+dx*length*.78+nx*width,y+dy*length*.78+ny*width);
  p.lineTo(x-dx*12+nx*width*.52,y-dy*12+ny*width*.52);
  p.closePath();
  metal(c,p,tone,2,'plain');
  if(tip) {
    c.strokeStyle='#ac503b';c.lineWidth=4;c.beginPath();c.arc(x+dx*(length-6),y+dy*(length-6),6,a-1.55,a+1.55);c.stroke();
  }
}
function hands(c,id) {
  hand(c,0,0,75,6.5,-147,steel);
  hand(c,0,0,108,4.5,-38,steel);
  gear(c,0,0,12,23,0);
  if(id==='zenith'){
    hand(c,-82,0,31,2.3,-105,blue);screw(c,-82,0,3,steel);
    hand(c,66,-55,30,2.1,-49,blue);screw(c,66,-55,3,steel);
  } else if(id==='oris'){
    hand(c,0,0,140,2.2,50,blue,true);
    hand(c,0,83,28,2.1,98,blue);screw(c,0,83,3,steel);
  } else {
    hand(c,0,0,129,1.65,69,id==='seiko'?steel:blue);
  }
  metal(c,circle(0,0,5.5),steel,2,'plain');
}
function reserve(c) {
  const frame=path('M -76 5 A 76 76 0 0 1 76 5 L 59 5 A 59 59 0 0 0 -59 5 Z');
  metal(c,frame,steel,5);
  for(let i=0;i<=10;i++){
    const a=Math.PI+i*Math.PI/10,s=i%2===0;
    line(c,Math.cos(a)*69,Math.sin(a)*69,Math.cos(a)*(s?63:66),Math.sin(a)*(s?63:66),'#495349',1.65);
  }
  label(c,'0',-68,0,9);label(c,'60',0,-67,9);label(c,'120',68,0,9);
  hand(c,0,4,63,2.7,-66,blue);screw(c,0,4,5,steel);
}
function battery(c) {
  metal(c,circle(-67,-28,67),dark,15);
  metal(c,circle(-67,-28,64),silver,11);
  metal(c,ring(-67,-28,61,56),silver,2,'plain');
  label(c,'+',-67,-52,23,'#4e5551');
  label(c,'SILVER OXIDE',-67,-16,11,'#4e5551');
  label(c,'CELL',-67,1,9,'#4e5551');
  const clip=path('M 15 -76 L 77 -90 Q 88 -90 94 -75 L 97 -50 L 79 -48 L 74 -64 L 33 -52 L 31 -37 L 14 -40 Z');
  metal(c,clip,gold,4);
  screw(c,77,-77,6,steel);
}
function circuit(c) {
  const board=path('M -126 2 Q -141 -39 -111 -66 L -63 -88 Q -10 -116 43 -83 L 88 -53 Q 107 -36 99 -11 L 85 34 Q 79 56 51 58 L -12 51 Q -33 48 -49 23 L -72 4 Q -91 -5 -110 9 Z');
  metal(c,board,dark,6);
  for(let i=0;i<6;i++){
    const y=-54+i*10;
    line(c,-89,y,-36,y,'#b2a269',1.4);
    line(c,-36,y,16,y+22,'#b2a269',1.4);
    line(c,16,y+22,77,y+22,'#b2a269',1.4);
  }
  const ic=path('M -19 -53 H 30 V -10 H -19 Z');
  metal(c,ic,dark,5,'brushed');label(c,'IC',5,-31,13,'#d8dfd2');
  metal(c,path('M -104 -43 H -50 A 10 10 0 0 1 -50 -23 H -104 Z'),silver,5);
  for(let i=0;i<23;i++) {
    metal(c,path(`M ${38+i*3} 21 q 4 -3 6 0 v 40 q -3 5 -6 0 z`),copper,2,'plain');
  }
  screw(c,-99,-5,5,steel);screw(c,65,-46,5,steel);
}
function shield(c) {
  const plate=path('M -150 -52 Q -133 -102 -77 -121 Q -47 -126 -37 -108 Q -29 -85 -50 -74 Q -95 -51 -85 -3 Q -77 45 -30 58 Q 20 68 45 27 Q 59 7 49 -26 Q 44 -47 66 -61 Q 89 -84 123 -62 Q 149 -45 153 9 Q 154 60 117 91 Q 81 121 30 126 L -43 112 Q -78 107 -112 81 Q -160 46 -150 -52 Z');
  plate.addPath(circle(87,-27,10));plate.addPath(circle(82,58,7));plate.addPath(circle(-102,47,7));
  metal(c,plate,gold,8,'brushed');
  [[87,-27],[82,58],[-102,47],[18,94]].forEach(([x,y],i)=>screw(c,x,y,6,steel,i*.6));
  label(c,'GRAND SEIKO',6,88,14,'#584326');
  label(c,'9F82   /   JAPAN',7,109,9,'#584326');
}

function paintLayer(c,id,index) {

  if(index===0){
    if(id==='seiko')battery(c);
    else {
      if(id==='zenith') c.rotate(-Math.PI/2);
      rotor(c,id);
    }
  }
  if(index===1){ if(id==='seiko')circuit(c);else if(id==='oris')reserve(c);else automatic(c,id); }
  if(index===2){ if(id==='seiko')shield(c);else mechanicalBridges(c,id); }
  if(index===3)mainPlate(c,id);
  if(index===6) {
    metal(c,ring(0,0,111,83),steel,4,'perlage');
    gear(c,49,-70,37,46,5);
    gear(c,49,-70,19,26,3,steel);
    gear(c,78,-39,23,31,4);
    gear(c,59,-12,17,22,3);
    gear(c,67,14,16,21,3,steel);
  }
  if(index===4)calendar(c,id);
  if(index===5)hands(c,id);
}

// Rasterize each assembly once at print-like density, including its polished edges.
function buildLayer(id,index) {
  const canvas=document.createElement('canvas');
  const density=3;
  canvas.width=480*density;
  canvas.height=185*density;
  const c=canvas.getContext('2d');
  c.scale(density,density);
  c.transform(1,0,-.185,.40,240,91);
  paintLayer(c,id,index);
  return canvas;
}

function imageFor(id,index) {
  const key=id+index;
  if(!cache.has(key)) {
    if(cache.size>=6)cache.delete(cache.keys().next().value);
    cache.set(key,buildLayer(id,index));
  }
  return cache.get(key);
}

export function drawDiagram(canvas,{id,layer,feature,spread,layers,small=false}) {
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return [];
  const ratio=Math.min(devicePixelRatio||1,3);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  }
  const c=canvas.getContext('2d');
  c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);
  const margin=small?24:w<480?40:66;
  const amount=spread/100;
  const assemblyScale=Math.min(w/(small?335:410),h/(small?145:240),1.65);
  const scale=Math.min(assemblyScale, (h-margin)/((layers.length-1)*amount*68+135));
  const gap=(amount*68+4)*scale;
  const cy=h/2+(small?0:w<480?12:-3);
  const cx=w/2;
  const pos=layers.map(([index],i)=>({index,x:cx+(i-(layers.length-1)/2)*gap*.32,y:cy+(i-(layers.length-1)/2)*gap}));
  const instance=id==='oris'?150:145;
  if(amount>.2){
    c.save();c.setLineDash([3,5]);
    for(const offset of [-instance,0,instance]) {
      const start=pos[0],end=pos.at(-1);
      line(c,start.x+offset*scale,start.y-18*scale,end.x+offset*scale,end.y+21*scale,offset?'#b4cbb44d':'#c4dcbd72');
    }
    c.restore();
  }
  c.save();
  c.imageSmoothingQuality='high';
  c.shadowColor='#020908ad';
  c.shadowBlur=9*ratio;
  c.shadowOffsetY=6*ratio;
  const order=[...pos].reverse();
  if(amount>.25 && layer!==null)order.sort((a,b)=>Number(a.index===layer)-Number(b.index===layer));
  for(const item of order){
    const show=layer===null||layer===item.index||amount<.18;
    const art=imageFor(id,item.index);
    c.globalAlpha=show?1:.53;
    c.drawImage(art,item.x-240*scale,item.y-91*scale,480*scale,185*scale);
  }
  c.restore();
  const current=pos.find(item=>item.index===layer);
  if(current && amount>.22 && feature) {
    const coords=layouts[id];
    const targets={barrel:coords.barrel,train:coords.train[1],escape:coords.escape,balance:coords.balance,hands:[0,0,43],date:[89,91,25]};
    const [tx,ty,r]=targets[feature];
    c.strokeStyle='#ffe5a0';c.lineWidth=1.2;c.setLineDash([4,3]);
    c.beginPath();c.ellipse(current.x+(tx-.185*ty)*scale,current.y+.4*ty*scale,(r+6)*scale,(r*.4+5)*scale,0,0,TAU);c.stroke();c.setLineDash([]);
  }
  if(small||amount<.25)return [];
  return pos.map((item,i)=>{
    const right=i%2===1;
    const edge=item.x+(right?1:-1)*Math.min(135*scale,w*.31);
    const tx=right?w- (w<480?8:19):(w<480?8:19);
    const endpoint=right?tx-43:tx+43;
    const y=item.y+(right?-7:3);
    if((right&&endpoint>edge)||(!right&&endpoint<edge)){
      line(c,edge,item.y,endpoint,y,layer===item.index?'#ead298':'#a0ba9e80');
      c.fillStyle=layer===item.index?'#ead298':'#a0ba9e';c.fill(circle(edge,item.y,2));
    }
    return {index:item.index,y,right};
  });
}

export { steel, brass, blue, gold, silver, copper, dark, palette, circle, ring, path,
  metal, line, label, gear, barrel, screw, spiral, jewel, hand, paintLayer };

export function drawFork(c,layout,angle) {
  const [x,y]=layout.fork;
  const [ex,ey,r]=layout.escape;
  const length=Math.hypot(ex-x,ey-y)-r*.78;
  c.save();
  c.translate(x,y);
  c.rotate(Math.atan2(ey-y,ex-x)+angle);
  const fork=path(`M -25 -8 L -15 -3 H 3 L ${length} -13 l 4 4 L 9 0 L ${length+4} 9 l -4 4 L 3 3 H -15 L -25 8 L -26 5 L -19 0 L -26 -5 Z`);
  metal(c,fork,steel,2,'plain');
  jewel(c,0,0,3);
  c.fillStyle='#e8275b';
  for(const side of [-1,1])c.fillRect(length-3,side*10-2,8,5);
  c.restore();
}
