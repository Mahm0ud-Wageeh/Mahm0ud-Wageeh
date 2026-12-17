// Rebuild the self-contained, animated README artwork with node art/draw.mjs.
import { writeFileSync } from 'node:fs';
const save = (name, markup) => writeFileSync(new URL('../assets/' + name + '.svg', import.meta.url), markup + '\n');
let seed = 273;
const rand = (a,b) => a + Math.floor(((seed = seed * 16807 % 2147483647) / 2147483647) * (b-a+1));
const pick = a => a[rand(0,a.length-1)];
let shapes = [], colors = new Map();
function box(x,y,w,h,c) {
  if (w <= 0 || h <= 0) return;
  colors.set(c, (colors.get(c) || '') + `M${x} ${y}h${w}v${h}h-${w}Z`);
}
function flush() {
  for (const [c,d] of colors) shapes.push(`<path fill="${c}" d="${d}"/>`);
  colors.clear();
}
function add(s) { flush(); shapes.push(s); }
function group(extra, draw) {
  add(`<g ${extra}>`);
  draw();
  add('</g>');
}
function disc(cx,cy,r,c) {
  for(let y=-r;y<=r;y++) {
    let dx = Math.round(Math.sqrt(r*r-y*y));
    box(cx-dx,cy+y,dx*2+1,1,c);
  }
}
function line(x,y,x1,y1,c,w=1) {
  const steps = Math.max(Math.abs(x1-x),Math.abs(y1-y),1);
  for(let i=0;i<=steps;i++) box(Math.round(x+(x1-x)*i/steps),Math.round(y+(y1-y)*i/steps),w,w,c);
}
function star(x,y,c,r=2) {
  box(x-r,y,2*r+1,1,c); box(x,y-r,1,2*r+1,c);
}
function gradient(id, stops) {
  return `<linearGradient id="${id}" x2="0" y2="1">${stops.map(([p,c])=>`<stop offset="${p}%" stop-color="${c}"/>`).join('')}</linearGradient>`;
}
const motion = `
@keyframes blink{0%,100%{opacity:.42}50%{opacity:1}}
@keyframes ripples{0%,100%{transform:translateX(-3px);opacity:.5}50%{transform:translateX(3px);opacity:1}}
@keyframes glide{0%{transform:translateX(-40px)}100%{transform:translateX(25px)}}
@keyframes cross{0%{transform:translateX(-215px)}100%{transform:translateX(510px)}}
@keyframes meteor{0%,72%,87%,100%{opacity:0}73%,82%{opacity:1}72%{transform:translate(0,0)}87%,100%{transform:translate(-86px,43px)}}
@media (prefers-reduced-motion:no-preference){
.a{animation:blink 3.1s steps(7) infinite}.b{animation:blink 4.2s steps(8) -2s infinite}
.wave{animation:ripples 3s steps(6) infinite}.other{animation-delay:-1.4s}
.train{animation:cross 19s linear -12s infinite}
.meteor{animation:meteor 10s linear -2s infinite}
.cloud{animation:glide 65s steps(65) infinite alternate}
}`;
const sky=gradient('sky',[[0,'#121037'],[26,'#293373'],[48,'#7554a1'],[65,'#d36ba3'],[82,'#ff956c'],[100,'#ffd885']]);
const water=gradient('water',[[0,'#da6899'],[18,'#7956a2'],[60,'#303574'],[100,'#121838']]);
const light='#fff1bd', ink='#0b0d29', deep='#15143b';
box(0,0,480,147,'url(#sky)');
box(0,144,480,56,'url(#water)');
add('<ellipse cx="336" cy="105" rx="180" ry="115" fill="url(#glow)"/>');
for (const phase of ['a','b','']) group(`class="${phase}"`,()=>{
  for(let i=0;i<56;i++) {
    const x=rand(3,478),y=rand(2,83);
    if(x<224 && y>24)continue;
    box(x,y,1,1,pick(['#807bbc','#8f81b5','#b1bdf3','#ffe5cb']));
  }
});
group('class="a"',()=>{for(const [x,y] of [[18,21],[202,14],[286,40],[428,26],[234,76]]) star(x,y,light)});
group('class="b"',()=>{for(const [x,y] of [[73,12],[376,32],[456,54],[236,29]]) star(x,y,'#a5dcff',1)});
group('class="meteor" opacity="0"',()=>{
  for(let i=0;i<19;i++)box(337+i*2,16-i,2,1,i<4?'#fff5de':i<10?'#b6c1ff':'#7469a7');
  star(337,16,light,1);
});
disc(334,103,40,'url(#sun)');
flush();
for(const [y,w] of [[101,82],[108,79],[115,77],[122,72],[129,60]])box(334-Math.ceil(w/2),y,w,y>114?2:1,'#ffac78');
function cloud(x,y,w,c,edge) {
  for(let i=0;i<7;i++){
    const len=rand(8,w>>1), dx=rand(0,w-len),h=rand(1,5);
    box(x+dx,y-h,len,h,c);
  }
  box(x,y,w,1,c);
  box(x+rand(1,7),y+1,w-14,1,edge);
  box(x-10,y+3,rand(8,20),1,edge);
}
group('class="cloud"',()=>{
  for (const [x,y,w] of [[-5,65,46],[223,61,66],[264,72,48],[428,57,85],[382,81,48],[212,86,63]])
    cloud(x,y,w,'#8d619d','#e885ae');
});
for(const [x,y,w] of [[-4,96,36],[177,115,77],[245,99,66],[291,95,34],[356,91,85],[414,103,77]])
  cloud(x,y,w,'#e77a96','#ffbe91');
flush();
for (let i=0;i<58;i++)box(rand(0,477),rand(103,130),rand(2,24),1,pick(['#ffb787','#ffa27e','#ffcc98']));
flush();
// Distant ridges and the three stepped silhouettes on the horizon.
for (const [x,y,h] of [[237,111,23],[279,102,31],[311,119,16]]){
  for(let j=0;j<h;j++){
    const w=Math.round(j*1.3);
    box(x-w,y+j,w*2+1,1,'#a55783');
    box(x+Math.round(j*.37),y+j,w-Math.round(j*.37)+1,1,'#f58c7c');
  }
  flush();
}
function city(bottom,min,max,body,face,lamps) {
  for(let x=-4;x<480;) {
    const w=rand(5,15),h=rand(min,max),y=bottom-h;
    box(x,y,w,h,body);
    box(x,y,rand(1,3),h,face);
    if(rand(0,3)) box(x+2,y-rand(1,3),w-4,3,body);
    if(!rand(0,3))box(x+2,y-6,1,7,body);
    for(let i=x+3;i<x+w-1;i+=3)
      for(let j=y+2;j<bottom-1;j+=3)
        if(rand(0,4)<2) box(i,j,rand(1,2),1,pick(lamps));
    x+=w;
  }
  flush();
}
city(146,10,22,'#794876','#aa597f',['#ffb890','#eda382']);
city(146,6,17,'#382859','#573464',['#fb9c83','#ffa777','#bc659b']);
// Cairo Tower, drawn as successive rows of a flared diamond lattice.
group('transform="translate(396 0)"',()=>{
  box(0,9,1,36,deep);box(-1,23,3,19,'#422851');box(-2,30,5,7,'#554478');
  for(const [y,w,h,c] of [[34,5,2,ink],[36,7,3,'#653b6f'],[39,9,2,deep],[41,9,2,'#ffbd79'],[43,11,2,ink],[45,10,4,'#463264'],[49,13,2,deep],[51,12,2,'#ffa87a'],[53,12,2,ink]])
    box(-w,y,2*w+1,h,c);
  flush();
  for(let i=-9;i<=9;i+=3)box(i,46,2,2,light);
  for(let i=-11;i<=12;i+=3)box(i,51,1,2,ink);
  for(let y=55;y<144;y++) {
    const w=5+Math.max(0,Math.round((76-y)/3.5),Math.round((y-122)/4));
    box(-w,y,2*w+1,1,'#271d4c');
    box(-w,y,1,1,'#ffbd78');
    for(let j=1-w;j<w;j++){
      if((y+j)%7===0 || (y-j)%7===0)box(j,y,1,1,j<=0?'#ff9976':'#a75883');
    }
  }
  group('class="b"',()=>star(0,9,'#ff8a6f',1));
});
for(const [x,y] of [[210,105],[225,108],[435,89],[448,98]]) {
  box(x-2,y+7,5,35,'#30204b');box(x-3,y+6,7,2,'#402657');box(x-1,y+1,3,6,'#402657');
  box(x,y-3,1,4,ink);box(x-1,y+9,1,6,'#faad71');
}
disc(217,132,11,'#452558'); box(217,117,1,7,'#372154');
city(147,4,11,'#1d1b45','#3b2857',['#f2907b','#ffce85','#9a80d7']);
for(let y=147;y<198;y+=2){
  let w=rand(9,37);
  box(336-rand(7,36),y,w,1,pick(['#fd937f','#ffe198','#eb7598']));
  for(let i=0;i<12;i++)box(rand(0,478),y,rand(1,14),1,pick(['#514585','#383b7a','#8a5095','#333875']));
}
flush();
for(let i=0;i<2;i++) group(`class="wave ${i?'other':''}"`,()=>{
  for(let n=0;n<60;n++){
    const x=pick([87,160,188,220,314,330,338,345,396,451]);
    box(x+rand(-7,6),rand(149,195),rand(2,10),1,pick(['#ffc27f','#fa8694','#fbae96']));
  }
});
// Bridge, viaduct and overhead lamps.
box(0,161,480,4,ink);box(0,160,480,1,'#b5688f');box(0,165,480,1,'#4a3162');
for(let x=5;x<514;x+=72) {
  box(x-4,165,8,13,ink);box(x-7,175,14,3,ink);box(x-10,165,20,3,ink);
  for(let j=0;j<8;j++)box(x-14+j,165+j,29-2*j,1,ink);
  box(x-8,180,16,2,'#28204d');
  box(x-12,184,17,1,deep);box(x-3,187,13,1,deep);
}
flush();
for(let x=0;x<480;x+=5) box(x,157,1,3,deep);
box(0,157,480,1,deep);
group('class="train"',()=>{
  for(let i=0;i<6;i++) {
    const x=1+i*35;
    box(x,149,34,9,'#db96ac');box(x+2,148,30,1,'#ffe6a9');
    box(x+4,147,7,1,'#292148');box(x,155,34,2,'#c04775');
    box(x,158,35,1,ink);box(x+3,159,6,1,ink);box(x+24,159,6,1,ink);
    box(x,150,34,5,'#312153');
    flush();
    for(let j=x+2;j<x+32;j+=5)box(j,151,4,3,pick([light,'#ffd68a','#ffad71']));
    box(x+11,153,2,1,'#7d526a');box(x+18,152,1,2,'#98586e');
    box(x+2,155,31,1,'#ff806f');
  }
  flush();
  for(let y=0;y<8;y++)box(209,150+y,Math.min(2+y,8),1,'#e9a9a2');
  box(209,151,4,3,deep);box(215,155,3,2,light);
});
for(let x=41;x<480;x+=72){
  box(x,143,1,18,ink);box(x,142,6,1,deep);box(x+3,143,4,1,light);
  add(`<circle cx="${x+5}" cy="143" r="7" fill="url(#halo)"/>`);
}
// Foreground fronds frame both ends.
function palm(x,y,s) {
  group(`transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})"`,()=>{
    for(let j=0;j<85;j++)box(-Math.floor(j*j/700)-1,j,3+Math.floor(j/26),1,ink);
    for(const [dx,dy,bend] of [[-30,12,11],[-27,-9,8],[-19,-14,6],[-6,-22,4],[16,-21,4],[34,-6,8],[37,11,12],[27,22,10],[9,26,6]]){
      for(let j=0;j<=18;j++){
        let t=j/18;
        const xx=Math.round(dx*t), yy=Math.round(dy*t-Math.sin(t*Math.PI)*bend);
        box(xx,yy,3,2,ink);
        if(j>2)line(xx,yy,xx+Math.sign(dx)*rand(1,4),yy+Math.round(7*Math.sin(t*Math.PI))+rand(-1,1),ink);
      }
    }
  });
}
palm(2,139,1);palm(468,112,-1.18);palm(446,151,-.7);
for(let i=0;i<246;i++){
  const x=rand(-3,480),y=rand(194,201)-Math.max(0,Math.floor((Math.abs(x-240)-160)/4));
  box(x,y,rand(3,14),200-y,ink);
}
flush();
// Hand-lettered pixel alphabet. Each row uses the low five bits.
const letters = {
 M:[17,27,31,21,17,17,17], a:[0,0,14,1,15,17,15],
 h:[16,16,30,17,17,17,17], m:[0,0,26,21,21,21,21],
 o:[0,0,14,17,17,17,14], u:[0,0,17,17,17,17,15],
 d:[1,1,15,17,17,17,15], W:[17,17,17,21,21,31,10],
 g:[0,0,15,17,17,17,15,1,14],e:[0,0,14,17,31,16,14],
};
function lettering(str,x,y,sz,c){
  for(const ch of str){
    letters[ch].forEach((bits,r)=>{
      for(let i=0;i<5;i++) if(bits & (16>>i))box(x+i*sz,y+r*sz,sz,sz,c);
    });
    x+=6*sz;
  }
  flush();
}
for(const [dx,dy,color] of [[2,3,'#2c184d'],[0,2,'#bb698c'],[0,0,'#fff2cf']]){
  lettering('Mahmoud',27+dx,24+dy,4,color);
  lettering('Wageeh',27+dx,60+dy,4,color);
}
add('<text x="27" y="112" font-family="Segoe UI,Arial,sans-serif" font-size="12.5" font-weight="700" fill="#251843" shape-rendering="geometricPrecision">Full-stack developer</text>');
save('cairo',`<svg viewBox="0 0 480 200" width="1440" height="600" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title desc">
<title id="title">Mahmoud Wageeh</title>
<desc id="desc">A train crosses the Nile under the Cairo Tower at sunset.</desc>
<defs>${sky}${water}
${gradient('sun',[[0,'#fff8ca'],[50,'#ffec9d'],[100,'#ffb170']])}
<radialGradient id="glow"><stop stop-color="#ffae66"/><stop offset="1" stop-color="#ff8457" stop-opacity="0"/></radialGradient>
<radialGradient id="halo"><stop stop-color="#fff7ac" stop-opacity=".76"/><stop offset="1" stop-color="#ffb969" stop-opacity="0"/></radialGradient>
<clipPath id="crop"><rect width="480" height="200" rx="7"/></clipPath>
</defs>
<style>${motion}</style>
<g clip-path="url(#crop)" shape-rendering="crispEdges">
${shapes.join('\n')}
</g></svg>`);
// The three project illustrations share a palette and a single pixel grid.
const projects = [
 ['apex','Apex Token Shield','Agent tools','#5641a5','#9379fc','#d8baff'],
 ['topova','Topova AI','Network design','#15517d','#35add2','#9df7f2'],
 ['ironpulse','IronPulse','Gym bookings','#873359','#ed696f','#ffc982']
];
for(const [name,title,detail,base,mid,bright] of projects){
  shapes=[];
  box(0,0,160,96,'url(#bg)');
  flush();
  for(let i=0;i<58;i++)box(rand(4,156),rand(1,54),1,1,pick([base,mid,'#504376']));
  for(let i=0;i<8;i++){
    const x=rand(0,135),y=rand(13,47);
    box(x,y,rand(7,21),1,base);
  }
  flush();
  for(const [x,y] of [[37,19],[115,35],[107,10],[47,40]]) star(x,y,bright,1);
  for(let x=0;x<160;x+=4){
    const h=rand(2,6)+Math.max(0,Math.round((Math.abs(x-80)-42)/3));
    box(x,56-h,4,h,deep);
    if(rand(0,2))box(x+1,58-h,2,1,mid);
  }
  box(0,56,160,40,deep);
  flush();
  for(const [y,w,c] of [[55,26,ink],[54,19,base],[53,14,mid],[52,7,bright]])box(80-w,y,w*2,1,c);
  flush();
  if(name==='apex'){
    for(let y=0;y<40;y++){
      const w=y<6?Math.round(y*3.4):y<22?17:Math.round(17*Math.sqrt(1-((y-21)/18)**1.4));
      box(80-w,y+7,2*w+1,1,bright);
      if(y>2 && w>2)box(82-w,y+7,2*w-3,1,mid);
      if(y>5 && w>5)box(85-w,y+7,2*w-9,1,base);
      if(y>5 && w>5)box(80,y+7,w-4,1,'#382778');
    }
    flush();
    for(let y=0;y<14;y++){
      const w=Math.floor(y*.66);
      box(79-w,y+18,3,1,'#ffedc0');box(79+w,y+18,3,1,'#ffedc0');
    }
    box(78,28,5,2,bright);star(96,13,light,3);star(66,29,light,1);
  } else if(name==='topova'){
    const node=(x,y,r)=>{
      for(let j=0;j<r;j++){
        const w=2*j;
        box(x-w,y+j,w*2+1,2*r-j,ink);
      }
      flush();
      for(let j=0;j<r*2-1;j++){
        const w=2*Math.min(j,2*r-2-j);
        box(x-w,y+3+j,2*w+1,1,base);
        box(x-w,y+j,2*w+1,1,j%3?mid:bright);
      }
      flush();
      box(x-2,y+r-2,5,3,light);box(x-5,y+r+4,2,1,light);
      flush();
    };
    for(const [x,y] of [[54,36],[80,42],[106,36]]){
      line(80,16,x,y,bright,2);
      line(80,16,x,y,mid);
      star(Math.floor((x+80)/2),Math.floor((y+16)/2),light,2);
    }
    node(80,6,7);node(54,30,5);node(106,30,5);node(80,36,5);
  } else {
    group('transform="rotate(-24 80 27)"',()=>{
      box(51,25,58,5,base);box(51,25,58,2,bright);box(51,27,58,1,mid);
      flush();
      for(const [x,h] of [[54,8],[61,14],[91,14],[98,8]]){
        box(x,27-h,7,2*h,ink);
        box(x,27-h,5,2*h-1,mid);
        box(x,27-h,5,5,bright);
        box(x,30,5,h-4,base);
        box(x,30+h-5,5,1,mid);
      }
    });
    star(91,11,light,2);star(61,30,light,1);
  }
  add(`<g text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" shape-rendering="geometricPrecision">
<text class="name" x="80" y="72" fill="#fff6e1" font-size="11.5" font-weight="700">${title}</text>
<text class="category" x="80" y="86" fill="${bright}" font-size="9">${detail}</text></g>`);
  save(name,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 96" width="480" height="288">
<title>${title}</title>
<style>@media(max-width:155px){.category{display:none}.name{font-size:14px;transform:translateY(8px)}}</style>
<defs>${gradient('bg',[[0,deep],[56,base]])}<clipPath id="corners"><rect width="160" height="96" rx="5"/></clipPath></defs>
<g clip-path="url(#corners)" shape-rendering="crispEdges">
${shapes.join('\n')}
</g></svg>`);
}
