const root = document.documentElement;
const canvas = document.querySelector('#network');
const ctx = canvas.getContext('2d');
const hero = canvas.parentElement;
const button = document.querySelector('#motion');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let override = null;
try { override = localStorage.getItem('portfolio-motion'); } catch {}
let paused, width = 0, height = 0, frame, last = 0, phase = 0, visible = true;
const nodes = [[.01,.23],[.13,.09],[.27,.2],[.39,.04],[.49,.27],[.60,.1],[.70,.27],[.82,.07],[.98,.17],[.06,.85],[.24,.94],[.40,.79],[.55,.92],[.67,.75],[.83,.91],[.99,.72]];
const edges = [[0,1],[1,2],[2,3],[2,4],[3,4],[4,5],[5,6],[6,7],[7,8],[9,10],[10,11],[11,12],[12,13],[13,14],[14,15],[4,11],[6,13]];
function draw() {
  if (!ctx) return;
  ctx.clearRect(0,0,width,height);
  for (const [i,j] of edges) {
    const [x,y] = nodes[i], [u,v] = nodes[j];
    ctx.strokeStyle = '#86e8c22b';
    ctx.beginPath(); ctx.moveTo(x*width,y*height); ctx.lineTo(u*width,v*height); ctx.stroke();
    if (i%2===0) {
      const t = (phase*.16+i*.23)%1;
      ctx.fillStyle = '#a1f9bd99';
      ctx.beginPath(); ctx.arc((x+(u-x)*t)*width,(y+(v-y)*t)*height,2,0,Math.PI*2); ctx.fill();
    }
  }
}
function tick(now) {
  phase += last ? Math.min(now-last,80)/1000 : 0;
  last = now; draw(); frame = requestAnimationFrame(tick);
}
function sync() {
  cancelAnimationFrame(frame); last = 0;
  paused = override ? override==='off' : preference.matches;
  root.toggleAttribute('data-paused',paused);
  root.toggleAttribute('data-motion-enabled',override==='on');
  button.textContent = paused ? 'Play motion' : 'Pause motion';
  button.setAttribute('aria-label','Pause animations');
  button.setAttribute('aria-pressed',String(paused));
  draw();
  if (ctx && !paused && visible && !document.hidden) frame = requestAnimationFrame(tick);
}
new ResizeObserver(() => {
  width = canvas.clientWidth; height = canvas.clientHeight;
  const scale = Math.min(devicePixelRatio,2);
  canvas.width = Math.round(width*scale); canvas.height = Math.round(height*scale);
  ctx?.setTransform(scale,0,0,scale,0,0); draw();
}).observe(hero);
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(hero);
const arrivals = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) {
    if (!paused) entry.target.classList.add('arrive');
    arrivals.unobserve(entry.target);
  }
});
document.querySelectorAll('main .block').forEach(section => arrivals.observe(section));
button.onclick = () => {
  override = paused ? 'on' : 'off';
  try { localStorage.setItem('portfolio-motion',override); } catch {}
  sync();
};
button.hidden = false;
preference.addEventListener('change',sync);
document.addEventListener('visibilitychange',sync);
sync();
