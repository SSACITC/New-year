// Photo ashle ei list-e file-er naam boshbe, jemon 'photos/1.jpg'
let photos = [];
if(!photos.length) photos = Array.from({length:6},(_,i)=>'data:image/svg+xml,'+encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750"><rect width="600" height="750" fill="hsl(${320+i*9},65%,70%)"/><text x="300" y="390" font-size="56" font-family="sans-serif" text-anchor="middle" fill="#fff">Photo ${i+1}</text></svg>`));

(()=>{
  const box = $('album'), reel = $('reel'), grid = $('grid'), view = $('view'), no = $('no');
  let current = 0, wait, ac;
  const img = i => `<img src="${photos[i]}" alt="Photo ${i+1}">`;
  grid.innerHTML = photos.map((_,i)=>`<button data-i="${i}" aria-label="Photo ${i+1} boro koro">${img(i)}</button>`).join('');

  function openGrid(){ clearTimeout(wait); reel.hidden = view.hidden = true; grid.hidden = false; }
  $('yes').onclick = () => {
    box.showModal();
    if(calm) return openGrid();
    grid.hidden = view.hidden = true; reel.hidden = false;
    reel.innerHTML = '<div>'+photos.map((_,i)=>img(i)).join('')+'</div>';
    wait = setTimeout(openGrid,3200);
  };
  function open(i){
    current = i; grid.hidden = true; view.hidden = false;
    $('big').src = photos[i]; $('num').textContent = `${i+1} / ${photos.length}`;
  }
  grid.onclick = e => { const b = e.target.closest('button'); if(b) open(+b.dataset.i); };
  $('next').onclick = () => open((current+1)%photos.length);
  $('back').onclick = openGrid;
  $('close').onclick = () => box.close();
  box.onclose = () => clearTimeout(wait);

  // "um-hmm" er ulta: na-bodhok duita sur
  function ummhoo(){
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
    [[0,240,.18],[.24,160,.38]].forEach(([at,hz,len])=>{
      const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime+at;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(hz,t); o.frequency.linearRampToValueAtTime(hz*.85,t+len);
      f.type = 'lowpass'; f.frequency.value = 650;
      g.gain.setValueAtTime(.001,t); g.gain.exponentialRampToValueAtTime(.5,t+.04); g.gain.exponentialRampToValueAtTime(.001,t+len);
      o.connect(f).connect(g).connect(ac.destination); o.start(t); o.stop(t+len);
    });
  }
  function refuse(){
    ummhoo();
    if(navigator.vibrate) navigator.vibrate([120,60,200]);
    $('tease').textContent = 'Uhu, oita cholbe na. "Show" chapo!';
  }
  function dodge(e){
    if(e.pointerType !== 'mouse') return;
    const w = no.offsetWidth, h = no.offsetHeight;
    let nx, ny, tries = 0;
    do{
      nx = 10+Math.random()*(innerWidth-w-20); ny = 10+Math.random()*(innerHeight-h-20);
    } while(Math.hypot(nx+w/2-e.clientX, ny+h/2-e.clientY) < 180 && ++tries < 30);
    if(no.parentNode !== document.body) document.body.appendChild(no);
    Object.assign(no.style,{position:'fixed',left:nx+'px',top:ny+'px',zIndex:5});
    refuse();
  }
  no.addEventListener('pointerenter',dodge);
  no.onclick = refuse;
})();
