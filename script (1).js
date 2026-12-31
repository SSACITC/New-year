const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = $('sky'), x = cv.getContext('2d');
const colors = ['#ffffff','#ffc1dc','#ff5ca8','#ffd700','#c9a7ff'];
const pick = () => colors[Math.random()*colors.length|0];
let W, H, sparks = [], rockets = [], dots = [], audio = null, last = 0;

function size(){
  const r = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W*r; cv.height = H*r; x.setTransform(r,0,0,r,0,0);
}
size(); addEventListener('resize',size);

function boom(){
  if(!audio || document.hidden) return;
  const len = audio.sampleRate*.7, buf = audio.createBuffer(1,len,audio.sampleRate), d = buf.getChannelData(0);
  for(let i=0;i<len;i++) d[i] = (Math.random()*2-1)*Math.pow(1-i/len,3);
  const src = audio.createBufferSource(), low = audio.createBiquadFilter(), gain = audio.createGain();
  src.buffer = buf; low.type = 'lowpass'; low.frequency.value = 500+Math.random()*700; gain.gain.value = .5;
  src.connect(low).connect(gain).connect(audio.destination); src.start();
}
function burst(px = Math.random()*W, py = Math.random()*H*.6){
  if(calm || sparks.length > 1400) return;
  const c = pick(), ring = Math.random() < .35;
  for(let i=0;i<80;i++){
    const a = Math.random()*Math.PI*2, v = ring ? 4 : Math.random()*5+1;
    sparks.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,c});
  }
  boom();
}
function rocket(){
  if(!calm) rockets.push({x:W*(.08+Math.random()*.84),y:H+20,v:7+Math.random()*5,top:H*(.08+Math.random()*.4)});
}
function show(sec){ for(let i=0;i<sec*3;i++) setTimeout(rocket,i*330); }

function writeName(){
  if(calm) return;
  const o = document.createElement('canvas'); o.width = W; o.height = H;
  const c = o.getContext('2d');
  c.font = `700 ${Math.min(W/4.8,130)}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('WARINA', W/2, H*.11);
  const px = c.getImageData(0,0,o.width,o.height).data;
  dots = [];
  for(let y=0;y<H*.25;y+=4) for(let i=0;i<o.width;i+=4)
    if(px[(y*o.width+i)*4+3] > 128) dots.push({x:W/2,y:H,tx:i,ty:y,life:2,c:pick()});
}

function dot(p,r,a){ x.globalAlpha = Math.max(0,Math.min(a,1)); x.fillStyle = p.c; x.beginPath(); x.arc(p.x,p.y,r,0,7); x.fill(); }
function draw(t){
  const k = Math.min((t-last)/16.7 || 1, 3); last = t;
  x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1;
  x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(0,0,W,H);
  x.globalCompositeOperation = 'lighter';
  for(const r of rockets){
    r.y -= r.v*k; r.c = '#ffd700'; dot(r,3,1);
    if(r.y <= r.top) burst(r.x,r.y);
  }
  for(const p of sparks){
    p.x += p.vx*k; p.y += p.vy*k; p.vy += .05*k; p.vx *= Math.pow(.98,k); p.life -= .014*k; dot(p,2,p.life);
  }
  for(const d of dots){
    const e = 1-Math.pow(.93,k);
    d.x += (d.tx-d.x)*e; d.y += (d.ty-d.y)*e; d.life -= .005*k; dot(d,1.5,d.life);
  }
  rockets = rockets.filter(r=>r.y>r.top);
  sparks = sparks.filter(p=>p.life>0);
  dots = dots.filter(d=>d.life>0);
  requestAnimationFrame(draw);
}
if(!calm) requestAnimationFrame(draw);

function midnight(){ show(20); setTimeout(writeName,1200); }
const target = new Date(2027,0,1);
let wasBefore = Date.now() < target;
function tick(){
  const s = Math.ceil((target - Date.now())/1000);
  if(wasBefore && s <= 0){ wasBefore = false; midnight(); }
  $('count').innerHTML = s > 0
    ? [['din',s/86400|0],['ghonta',(s/3600|0)%24],['minute',(s/60|0)%60],['second',s%60]]
        .filter(([u,v])=>v || u!=='din')
        .map(([u,v])=>`<span><b>${String(v).padStart(2,'0')}</b>${u}</span>`).join('')
    : 'Notun bochor eshe geche!';
}
tick(); setInterval(tick,1000);

const wishes = [
  'Warina, notun bochor tomar jibone onek hashi ar anondo niye ashuk.',
  'Tomar shob shopno ek ek kore shotti hok.',
  'Shustho theko, bhalo theko, ar nijer moto jholmol koro.',
  'Kharap din ashleo mone rekho, tumi ager cheye onek shokto.'
];
let n = 0;
$('open').onclick = () => {
  const w = $('wish');
  w.textContent = wishes[n++ % wishes.length];
  w.classList.remove('show'); void w.offsetWidth; w.classList.add('show');
  $('open').querySelector('span').textContent = 'Arekta wish';
  for(let i=0;i<3;i++) setTimeout(()=>burst(),i*220);
};
$('again').onclick = midnight;
$('sound').onclick = () => {
  const on = !audio;
  if(on){ audio = new (window.AudioContext || window.webkitAudioContext)(); burst(); }
  else { audio.close(); audio = null; }
  $('sound').setAttribute('aria-pressed',on);
  $('sound').querySelector('span').textContent = on ? 'Shobdo bondho' : 'Shobdo chalu';
};
addEventListener('pointerdown',e=>{ if(!e.target.closest('button')) burst(e.clientX,e.clientY); });

let timer, p = 0;
const hold = $('hold');
function stop(){ clearInterval(timer); if(p<100){ p = 0; hold.style.setProperty('--p','0%'); } }
function start(){
  if(p>=100) return writeName();
  clearInterval(timer);
  timer = setInterval(()=>{
    p += 2; hold.style.setProperty('--p',p+'%');
    if(p>=100){
      clearInterval(timer);
      $('secret').hidden = false;
      hold.querySelector('span').textContent = 'Surprise khule geche';
      writeName(); show(6);
    }
  },30);
}
hold.onpointerdown = start;
hold.onpointerup = hold.onpointerleave = hold.onpointercancel = stop;
hold.onkeydown = e=>{ if((e.key==='Enter'||e.key===' ') && !e.repeat) start(); };
hold.onkeyup = stop;
hold.oncontextmenu = e=>e.preventDefault();

show(8);
setInterval(()=>{ if(!document.hidden && !dots.length) burst(); },2800);
