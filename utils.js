// ============================================================================
// UTILITAIRES
// ============================================================================
const $ = id => document.getElementById(id);
const DEG = Math.PI / 180;
const round = n => Math.round(n * 1000) / 1000;

// Helper pour mettre à jour MathJax après modification du DOM
function updateMath() {
  if(window.MathJax && MathJax.typesetPromise) {
    MathJax.typesetPromise();
  }
}

function styleCanvas(ctx, w, h) {
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, w, h);
  
  // Grid
  ctx.strokeStyle = 'rgba(74, 158, 255, 0.08)';
  ctx.lineWidth = 1;
  for(let x = 0; x < w; x += 40) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for(let y = 0; y < h; y += 40) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
}

function arrow(ctx, x1, y1, x2, y2, color = '#4a9eff', width = 2.5, label = '') {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.sqrt(dx*dx + dy*dy);
  if(len < 2) return;
  
  const ux = dx/len, uy = dy/len;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  
  // Arrow head
  ctx.fillStyle = color;
  const hs = 12;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - hs*ux - hs/2*uy, y2 - hs*uy + hs/2*ux);
  ctx.lineTo(x2 - hs*ux + hs/2*uy, y2 - hs*uy - hs/2*ux);
  ctx.closePath();
  ctx.fill();
  
  if(label) {
    ctx.fillStyle = color;
    ctx.font = 'bold 14px Inconsolata, monospace';
    ctx.fillText(label, (x1+x2)/2 + uy*15, (y1+y2)/2 - ux*15);
  }
}

function point(ctx, x, y, r = 5, color = '#00d4ff', label = '') {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2*Math.PI);
  ctx.fillStyle = color;
  ctx.fill();
  if(label) {
    ctx.fillStyle = color;
    ctx.font = 'bold 14px Inconsolata, monospace';
    ctx.fillText(label, x + 10, y - 10);
  }
}

function rightAngle(ctx, x, y, angle, size = 15) {
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + size*Math.cos(angle), y + size*Math.sin(angle));
  ctx.lineTo(x + size*Math.cos(angle) + size*Math.cos(angle + Math.PI/2), y + size*Math.sin(angle) + size*Math.sin(angle + Math.PI/2));
  ctx.lineTo(x + size*Math.cos(angle + Math.PI/2), y + size*Math.sin(angle + Math.PI/2));
  ctx.stroke();
}

// ============================================================================
// SECTION 01 : PROJECTION ORTHOGONALE (6 configurations)
// ============================================================================
function drawProjection() {
  const theta = +$('proj-slider').value;
  const AB = +$('proj-ab').value;
  const AC = +$('proj-ac').value;
  const thetaRad = theta * DEG;
  
  $('proj-val').textContent = theta + '°';
  $('proj-ab-val').textContent = AB;
  $('proj-ac-val').textContent = AC;
  
  const cv = $('canvas-proj'), ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  styleCanvas(ctx, W, H);
  
  const ax = 120, ay = H/2;
  const bx = ax + AB * 60;
  const cx = ax + AC * 60 * Math.cos(-thetaRad);
  const cy = ay - AC * 60 * Math.sin(-thetaRad);
  const hx = cx; // Projection sur axe horizontal
  const hy = ay;
  
  // Determine configuration
  const t = theta % 360;
  let config, configName, configColor;
  
  if(t === 90) { config = 2; configName = "Configuration 2 : $\\theta = \\frac{\\pi}{2}$ (Orthogonalité)"; configColor = '#ffd166'; }
  else if(t === 270) { config = 5; configName = "Configuration 5 : $\\theta = \\frac{3\\pi}{2}$ (Orthogonalité)"; configColor = '#ffd166'; }
  else if((t > 0 && t < 90) || (t > 270 && t < 360)) { 
    config = (t > 0 && t < 90) ? 1 : 6; 
    configName = `Configuration ${config} : Produit scalaire positif`; 
    configColor = '#3ddc84'; 
  }
  else { 
    config = (t > 90 && t < 180) ? 3 : 4; 
    configName = `Configuration ${config} : Produit scalaire négatif`; 
    configColor = '#ff5252'; 
  }
  
  // Draw axis (AB)
  ctx.strokeStyle = 'rgba(74, 158, 255, 0.3)';
  ctx.setLineDash([5, 5]);
  ctx.beginPath(); ctx.moveTo(50, ay); ctx.lineTo(W-50, ay); ctx.stroke();
  ctx.setLineDash([]);
  
  // Draw vectors
  arrow(ctx, ax, ay, bx, ay, '#4a9eff', 3, 'B');
  arrow(ctx, ax, ay, cx, cy, '#00d4ff', 3, 'C');
  
  // Projection lines
  if(config !== 2 && config !== 5) {
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.6)';
    ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.setLineDash([]);
    
    // Draw right angle
    rightAngle(ctx, hx, hy, 0);
    
    // Point H
    point(ctx, hx, hy, 5, configColor, 'H');
    
    // Draw AH algebraic measure indicator
    if(Math.abs(hx - ax) > 5) {
      ctx.strokeStyle = configColor;
      ctx.lineWidth = 2;
      const yOff = cy < ay ? 30 : -30;
      ctx.beginPath();
      ctx.moveTo(ax, ay + yOff);
      ctx.lineTo(hx, ay + yOff);
      ctx.stroke();
      
      // Arrows
      const dir = hx > ax ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(hx, ay + yOff);
      ctx.lineTo(hx - dir*8, ay + yOff - 4);
      ctx.lineTo(hx - dir*8, ay + yOff + 4);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(ax, ay + yOff);
      ctx.lineTo(ax + dir*8, ay + yOff - 4);
      ctx.lineTo(ax + dir*8, ay + yOff + 4);
      ctx.fill();
      
      ctx.fillStyle = configColor;
      ctx.font = '12px Inconsolata';
      ctx.fillText('AH̄ = ' + round((hx-ax)/60), (ax+hx)/2 - 20, ay + yOff - 8);
    }
  } else {
    point(ctx, ax, ay, 5, configColor, 'H=A');
  }
  
  // Points
  point(ctx, ax, ay, 6, '#4a9eff', 'A');
  point(ctx, cx, cy, 6, '#00d4ff');
  
  // Angle arc
  ctx.strokeStyle = '#ff8c42';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(ax, ay, 40, -thetaRad, 0);
  ctx.stroke();
  ctx.fillStyle = '#ff8c42';
  ctx.fillText('θ', ax + 45, ay - 10);
  
  // Calculations
  const AH = ((hx - ax) / 60);
  const ps = AH * AB;
  const cosValue = Math.cos(thetaRad);
  
  $('proj-result').innerHTML = `
    <div class="res" style="border-left-color: ${configColor}">
      <strong style="font-size: 1.1em;">${configName}</strong><br>
      Mesure algébrique : <span style="color:${configColor}">$\\overline{AH} = ${round(AH)}$</span> (en unités où $AB = ${AB}$)<br>
      <span style="font-size: 1.1em; margin-top: 8px; display: block;">
        $$\\overrightarrow{AB} \\cdot \\overrightarrow{AC} = \\overline{AH} \\times AB = ${round(AH)} \\times ${AB} = \\mathbf{${round(ps)}}$$
      </span>
    </div>
    <div class="res formula-res">
      Vérification par le cosinus : $AB \\times AC \\times \\cos(\\theta) = ${AB} \\times ${AC} \\times ${round(cosValue)} = ${round(AB * AC * cosValue)}$
    </div>
  `;
  
  updateMath();
}

['proj-slider', 'proj-ab', 'proj-ac'].forEach(id => $(id).addEventListener('input', drawProjection));

// ============================================================================
// SECTION 02 : COSINUS
// ============================================================================
function drawCosinus() {
  const u = +$('cos-u').value;
  const v = +$('cos-v').value;
  const angle = +$('cos-angle').value;
  const rad = angle * DEG;
  
  $('cos-u-val').textContent = u;
  $('cos-v-val').textContent = v;
  $('cos-angle-val').textContent = angle + '°';
  
  const cv = $('canvas-cos'), ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  styleCanvas(ctx, W, H);
  
  const ox = 80, oy = H - 80;
  const scale = 40;
  
  // Vector u (horizontal)
  const ux = ox + u * scale;
  const uy = oy;
  arrow(ctx, ox, oy, ux, uy, '#4a9eff', 3, 'u⃗');
  
  // Vector v at angle
  const vx = ox + v * scale * Math.cos(-rad);
  const vy = oy - v * scale * Math.sin(-rad);
  arrow(ctx, ox, oy, vx, vy, '#00d4ff', 3, 'v⃗');
  
  // Angle arc
  ctx.strokeStyle = '#ff8c42';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(ox, oy, 30, -rad, 0);
  ctx.stroke();
  ctx.fillStyle = '#ff8c42';
  ctx.font = '13px Inconsolata';
  ctx.fillText(angle + '°', ox + 35, oy - 10);
  
  // Projection of v on u
  const projLen = v * Math.cos(rad);
  const px = ox + projLen * scale;
  
  if(Math.abs(projLen) > 0.1) {
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255, 255, 100, 0.5)';
    ctx.beginPath();
    ctx.moveTo(vx, vy);
    ctx.lineTo(px, oy);
    ctx.stroke();
    ctx.setLineDash([]);
    point(ctx, px, oy, 4, '#ffd166');
  }
  
  point(ctx, ox, oy, 5, '#fff', 'O');
  
  const ps = u * v * Math.cos(rad);
  const color = ps > 0 ? '#3ddc84' : ps < 0 ? '#ff5252' : '#ffd166';
  const interpret = ps > 0 ? 'angle aigu ($\\cos > 0$)' : ps < 0 ? 'angle obtus ($\\cos < 0$)' : 'orthogonalité ($\\cos = 0$)';
  
  $('cos-result').innerHTML = `
    <div class="res formula-res" style="border-left-color: ${color}">
      $$\\vec{u} \\cdot \\vec{v} = \\|\\vec{u}\\| \\times \\|\\vec{v}\\| \\times \\cos(\\theta) = ${u} \\times ${v} \\times \\cos(${angle}°)$$
      $$= ${u * v} \\times ${round(Math.cos(rad))} = \\mathbf{${round(ps)}}$$
      <span style="color: var(--muted); font-size: 0.9em; margin-top: 6px; display: block;">→ ${interpret}</span>
    </div>
  `;
  
  updateMath();
}

['cos-u', 'cos-v', 'cos-angle'].forEach(id => $(id).addEventListener('input', drawCosinus));

// ============================================================================
// SECTION 03 : COORDONNÉES
// ============================================================================
function drawCoords() {
  const ux = +$('c-ux').value, uy = +$('c-uy').value;
  const vx = +$('c-vx').value, vy = +$('c-vy').value;
  
  $('c-ux-val').textContent = ux;
  $('c-uy-val').textContent = uy;
  $('c-vx-val').textContent = vx;
  $('c-vy-val').textContent = vy;
  
  const cv = $('canvas-coord'), ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  styleCanvas(ctx, W, H);
  
  const ox = W/2, oy = H/2;
  const scale = 35;
  
  // Axes
  ctx.strokeStyle = 'rgba(74, 158, 255, 0.3)';
  ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(W, oy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ox, 0); ctx.lineTo(ox, H); ctx.stroke();
  
  // Vectors
  const x1 = ox + ux * scale, y1 = oy - uy * scale;
  const x2 = ox + vx * scale, y2 = oy - vy * scale;
  
  arrow(ctx, ox, oy, x1, y1, '#4a9eff', 2.5, 'u⃗');
  arrow(ctx, ox, oy, x2, y2, '#00d4ff', 2.5, 'v⃗');
  point(ctx, ox, oy, 4, '#fff');
  
  const ps = ux*vx + uy*vy;
  const nu = Math.sqrt(ux*ux + uy*uy);
  const nv = Math.sqrt(vx*vx + vy*vy);
  const ortho = Math.abs(ps) < 0.01;
  
  let angleCalc = '';
  if(nu > 0 && nv > 0 && !ortho) {
    const cosTheta = ps / (nu * nv);
    const theta = Math.acos(Math.max(-1, Math.min(1, cosTheta))) / DEG;
    angleCalc = `<div class="res">$$\\cos(\\theta) = \\frac{${round(ps)}}{${round(nu)} \\times ${round(nv)}} = ${round(cosTheta)} \\Rightarrow \\theta \\approx ${round(theta)}°$$</div>`;
  }
  
  $('coord-result').innerHTML = `
    <div class="res formula-res">
      $$\\vec{u} \\cdot \\vec{v} = xx' + yy' = (${ux}) \\times (${vx}) + (${uy}) \\times (${vy}) = ${ux*vx} + ${uy*vy} = \\mathbf{${ps}}$$
      ${ortho ? ' <span style="color: #ffd166">(vecteurs orthogonaux !)</span>' : ''}
    </div>
    <div class="res">$$\\|\\vec{u}\\| = \\sqrt{${ux}^2 + ${uy}^2} = ${round(nu)}$$</div>
    <div class="res">$$\\|\\vec{v}\\| = \\sqrt{${vx}^2 + ${vy}^2} = ${round(nv)}$$</div>
    ${angleCalc}
  `;
  
  updateMath();
}

['c-ux', 'c-uy', 'c-vx', 'c-vy'].forEach(id => $(id).addEventListener('input', drawCoords));

// ============================================================================
// SECTION 04 : NORMES
// ============================================================================
function drawNorms() {
  const u = +$('n-u').value;
  const v = +$('n-v').value;
  const angle = +$('n-angle').value;
  const rad = angle * DEG;
  
  $('n-u-val').textContent = u;
  $('n-v-val').textContent = v;
  $('n-angle-val').textContent = angle + '°';
  
  const cv = $('canvas-norm'), ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  styleCanvas(ctx, W, H);
  
  const ox = W/2 - 80, oy = H/2 + 50;
  const scale = 25;
  
  // Vectors
  const ux = ox + u * scale;
  const uy = oy;
  const vx = ox + v * scale * Math.cos(-rad);
  const vy = oy - v * scale * Math.sin(-rad);
  
  // u+v
  const sumX = ox + (u + v*Math.cos(rad)) * scale;
  const sumY = oy - v*Math.sin(rad) * scale;
  
  arrow(ctx, ox, oy, ux, uy, '#4a9eff', 2.5, 'u⃗');
  arrow(ctx, ox, oy, vx, vy, '#00d4ff', 2.5, 'v⃗');
  arrow(ctx, ox, oy, sumX, sumY, '#3ddc84', 3, 'u⃗+v⃗');
  
  // Parallelogram
  ctx.strokeStyle = 'rgba(255, 140, 66, 0.3)';
  ctx.setLineDash([3, 3]);
  ctx.beginPath(); ctx.moveTo(ux, uy); ctx.lineTo(sumX, sumY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(sumX, sumY); ctx.stroke();
  ctx.setLineDash([]);
  
  point(ctx, ox, oy, 4, '#fff', 'O');
  
  const ps = u * v * Math.cos(rad);
  const normSum2 = u*u + v*v + 2*ps;
  const normDiff2 = u*u + v*v - 2*ps;
  
  $('norm-result').innerHTML = `
    <div class="res formula-res">$$\\|\\vec{u}+\\vec{v}\\|^2 = ${u}^2 + ${v}^2 + 2 \\times ${round(ps)} = \\mathbf{${round(normSum2)}} \\Rightarrow \\|\\vec{u}+\\vec{v}\\| = ${round(Math.sqrt(normSum2))}$$</div>
    <div class="res">$$\\|\\vec{u}-\\vec{v}\\|^2 = ${u}^2 + ${v}^2 - 2 \\times ${round(ps)} = ${round(normDiff2)} \\Rightarrow \\|\\vec{u}-\\vec{v}\\| = ${round(Math.sqrt(normDiff2))}$$</div>
    <div class="res" style="border-left-color: var(--orange)">
      $$\\vec{u} \\cdot \\vec{v} = \\frac{1}{4}\\left(\\|\\vec{u}+\\vec{v}\\|^2 - \\|\\vec{u}-\\vec{v}\\|^2\\right) = \\frac{1}{4}(${round(normSum2)} - ${round(normDiff2)}) = \\mathbf{${round(ps)}} \\checkmark$$
    </div>
  `;
  
  updateMath();
}

['n-u', 'n-v', 'n-angle'].forEach(id => $(id).addEventListener('input', drawNorms));

// ============================================================================
// SECTION 05 : AL-KASHI
// ============================================================================
function drawAlKashi() {
  const c = +$('ak-c').value; // AB
  const b = +$('ak-b').value; // AC
  const A = +$('ak-a').value; // angle at A
  
  $('ak-c-val').textContent = c;
  $('ak-b-val').textContent = b;
  $('ak-a-val').textContent = A + '°';
  
  const rad = A * DEG;
  const a2 = b*b + c*c - 2*b*c*Math.cos(rad);
  const a = Math.sqrt(a2);
  
  // Calculate other angles
  const cosB = (c*c + a2 - b*b) / (2*c*a);
  const cosC = (b*b + a2 - c*c) / (2*b*a);
  const B = Math.acos(Math.max(-1, Math.min(1, cosB))) / DEG;
  const C = 180 - A - B;
  
  const cv = $('canvas-alkashi'), ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  styleCanvas(ctx, W, H);
  
  // Triangle coordinates
  const ax = 150, ay = H - 100;
  const bx = ax + c * 40;
  const by = ay;
  const cx = ax + b * 40 * Math.cos(-rad);
  const cy = ay - b * 40 * Math.sin(-rad);
  
  // Draw triangle
  ctx.strokeStyle = '#4a9eff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  ctx.strokeStyle = '#00d4ff';
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(cx, cy); ctx.stroke();
  ctx.strokeStyle = '#ff8c42';
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(cx, cy); ctx.stroke();
  
  // Points
  point(ctx, ax, ay, 6, '#4a9eff', 'A');
  point(ctx, bx, by, 6, '#4a9eff', 'B');
  point(ctx, cx, cy, 6, '#00d4ff', 'C');
  
  // Angle arc at A
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(ax, ay, 30, -rad, 0); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.fillText(A + '°', ax + 35, ay - 10);
  
  // Labels
  ctx.fillStyle = '#4a9eff';
  ctx.fillText('c=' + c, (ax+bx)/2, ay + 20);
  ctx.fillStyle = '#00d4ff';
  ctx.fillText('b=' + b, (ax+cx)/2 - 30, (ay+cy)/2);
  ctx.fillStyle = '#ff8c42';
  ctx.fillText('a=' + round(a), (bx+cx)/2 + 10, (by+cy)/2);
  
  $('alkashi-result').innerHTML = `
    <div class="res formula-res">
      $$a^2 = b^2 + c^2 - 2bc\\cos(\\hat{A}) = ${b}^2 + ${c}^2 - 2 \\times ${b} \\times ${c} \\times \\cos(${A}°)$$
      $$= ${b*b} + ${c*c} - ${round(2*b*c*Math.cos(rad))} = \\mathbf{${round(a2)}}$$
    </div>
    <div class="res">$$a = BC = \\mathbf{${round(a)}}$$</div>
    <div class="res" style="border-left-color: var(--orange)">
      Angles : $\\hat{B} \\approx ${round(B)}°$, $\\hat{C} \\approx ${round(C)}°$ (Vérification : $${round(A)}+${round(B)}+${round(C)} = 180°$)
    </div>
  `;
  
  updateMath();
}

['ak-c', 'ak-b', 'ak-a'].forEach(id => $(id).addEventListener('input', drawAlKashi));

// ============================================================================
// SECTION 06 : CERCLE DE THALÈS (MA·MB)
// ============================================================================
let animRunning = true;
let animId;

function drawThales() {
  const AB = +$('th-ab').value;
  $('th-ab-val').textContent = AB;
  
  const cv = $('canvas-thales'), ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  styleCanvas(ctx, W, H);
  
  const ix = W/2, iy = H/2;
  const R = AB * 25;
  
  // Circle (Thales circle)
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(ix, iy, R, 0, 2*Math.PI); ctx.stroke();
  
  // Diameter AB
  const ax = ix - R, ay = iy;
  const bx = ix + R, by = iy;
  
  ctx.strokeStyle = '#4a9eff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  
  // Point M moving on circle
  const time = Date.now() / 1000;
  const angle = animRunning ? time : Math.PI/4;
  const mx = ix + R * Math.cos(angle);
  const my = iy - R * Math.sin(angle);
  
  // Vectors MA and MB
  arrow(ctx, mx, my, ax, ay, '#00d4ff', 2, 'MA⃗');
  arrow(ctx, mx, my, bx, by, '#ff8c42', 2, 'MB⃗');
  
  // Points
  point(ctx, ax, ay, 5, '#4a9eff', 'A');
  point(ctx, bx, by, 5, '#4a9eff', 'B');
  point(ctx, ix, iy, 4, '#7a8fa8', 'I');
  point(ctx, mx, my, 6, '#ffd166', 'M');
  
  // Right angle at M when on circle
  const MA = {x: ax-mx, y: ay-my};
  const MB = {x: bx-mx, y: by-my};
  const ps = MA.x*MB.x + MA.y*MB.y;
  
  if(Math.abs(ps) < 500) {
    ctx.strokeStyle = '#3ddc84'; ctx.lineWidth = 2;
    const s = 12;
    const a = Math.atan2(MA.y, MA.x);
    const b = Math.atan2(MB.y, MB.x);
    ctx.beginPath();
    ctx.arc(mx, my, s, a, b, true);
    ctx.stroke();
  }
  
  const MI2 = (AB/2)*(AB/2);
  
  $('thales-result').innerHTML = `
    <div class="res">
      $$\\overrightarrow{MA} \\cdot \\overrightarrow{MB} = MI^2 - \\frac{AB^2}{4} = ${round(AB/2)}^2 - \\frac{${AB}^2}{4} = ${round(MI2)} - ${round(MI2)} = \\mathbf{0}$$
    </div>
    <div class="res formula-res" style="border-left-color: #ffd166">
      $M$ est sur le cercle de diamètre $[AB]$ $\\Rightarrow$ angle $\\widehat{AMB} = 90°$ $\\Rightarrow$ $\\overrightarrow{MA} \\perp \\overrightarrow{MB}$
    </div>
  `;
  
  updateMath();
  
  if(animRunning) animId = requestAnimationFrame(drawThales);
}

function toggleAnimation() {
  animRunning = !animRunning;
  if(animRunning) drawThales();
  else cancelAnimationFrame(animId);
}

$('th-ab').addEventListener('input', () => { if(!animRunning) drawThales(); });

// ============================================================================
// SECTION 07 : QCM
// ============================================================================
const questions = [
  {
    q: "Soient $A$, $B$, $C$ avec $H$ projeté de $C$ sur $(AB)$. Si $\\overline{AH} = -2$ et $AB = 3$, alors $\\overrightarrow{AB}\\cdot\\overrightarrow{AC} = $",
    options: ["$-6$", "$6$", "$0$", "On ne peut pas savoir"],
    ans: 0,
    exp: "Par définition : $\\overrightarrow{AB}\\cdot\\overrightarrow{AC} = \\overline{AH} \\times AB = -2 \\times 3 = -6$ (configuration 3 ou 4)."
  },
  {
    q: "Si $\\vec{u}\\cdot\\vec{v} = 0$ avec $\\vec{u}, \\vec{v}$ non nuls, alors :",
    options: ["$\\vec{u} = \\vec{v}$", "$\\vec{u} \\perp \\vec{v}$", "$\\|\\vec{u}\\| = \\|\\vec{v}\\|$", "$\\vec{u} = -\\vec{v}$"],
    ans: 1,
    exp: "Le produit scalaire est nul si et seulement si les vecteurs sont orthogonaux (ou l'un est nul)."
  },
  {
    q: "Dans une base orthonormée, $\\vec{u}=(2;3)$ et $\\vec{v}=(-3;2)$. Le produit scalaire vaut :",
    options: ["$0$", "$12$", "$-6$", "$13$"],
    ans: 0,
    exp: "$\\vec{u}\\cdot\\vec{v} = 2\\times(-3) + 3\\times 2 = -6 + 6 = 0$. Ces vecteurs sont orthogonaux !"
  },
  {
    q: "Dans un triangle $ABC$ avec $AB=3$, $AC=4$ et $\\hat{A}=60°$, alors $BC^2 = $",
    options: ["$25$", "$13$", "$37$", "$12$"],
    ans: 1,
    exp: "Al-Kashi : $BC^2 = AB^2 + AC^2 - 2\\cdot AB\\cdot AC\\cdot\\cos(60°) = 9 + 16 - 24\\times 0,5 = 25 - 12 = 13$."
  },
  {
    q: "L'ensemble des points $M$ tels que $\\overrightarrow{MA}\\cdot\\overrightarrow{MB} = 0$ est :",
    options: ["Une droite", "Le cercle de diamètre $[AB]$", "Une ellipse", "L'ensemble vide"],
    ans: 1,
    exp: "C'est le cercle de Thalès de diamètre $[AB]$ (théorème de la réduction)."
  },
  {
    q: "$\\|\\vec{u}+\\vec{v}\\|^2$ est égal à :",
    options: ["$\\|\\vec{u}\\|^2 + \\|\\vec{v}\\|^2$", "$\\|\\vec{u}\\|^2 + 2\\vec{u}\\cdot\\vec{v} + \\|\\vec{v}\\|^2$", "$(\\vec{u}\\cdot\\vec{v})^2$", "$\\|\\vec{u}\\|^2 - \\|\\vec{v}\\|^2$"],
    ans: 1,
    exp: "C'est l'identité remarquable : $(\\vec{u}+\\vec{v})^2 = \\vec{u}^2 + 2\\vec{u}\\cdot\\vec{v} + \\vec{v}^2$."
  },
  {
    q: "Si $\\|\\vec{u}\\| = 2$, $\\|\\vec{v}\\| = 3$ et l'angle vaut $120°$, alors $\\vec{u}\\cdot\\vec{v} = $",
    options: ["$6$", "$-3$", "$-6$", "$3$"],
    ans: 1,
    exp: "$\\vec{u}\\cdot\\vec{v} = 2\\times 3\\times\\cos(120°) = 6\\times(-0,5) = -3$."
  },
  {
    q: "La mesure algébrique $\\overline{AH}$ est positive quand :",
    options: ["$H$ est entre $A$ et $B$", "$H$ est sur la demi-droite $[AB)$", "$H$ est sur la droite $(AB)$", "$H$ est n'importe où"],
    ans: 1,
    exp: "$\\overline{AH} > 0$ quand $H$ est sur la demi-droite $[AB)$ mais pas forcément entre $A$ et $B$ (configurations 1 et 6)."
  }
];

let currentQ = 0;
let score = 0;
let answered = false;

function loadQuestion() {
  const q = questions[currentQ];
  $('q-num').textContent = currentQ + 1;
  $('q-text').innerHTML = q.q;
  $('q-options').innerHTML = '';
  $('q-exp').classList.remove('show');
  $('q-exp').innerHTML = '<strong>Explication :</strong> ' + q.exp;
  answered = false;
  
  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'qcm-option';
    btn.innerHTML = opt;
    btn.onclick = () => checkAnswer(i);
    $('q-options').appendChild(btn);
  });
  
  updateMath();
  $('btn-next').textContent = currentQ < questions.length - 1 ? 'Question suivante →' : 'Voir le résultat';
}

function checkAnswer(idx) {
  if(answered) return;
  answered = true;
  
  const q = questions[currentQ];
  const opts = document.querySelectorAll('.qcm-option');
  
  opts[q.ans].classList.add('correct');
  if(idx !== q.ans) {
    opts[idx].classList.add('wrong');
  } else {
    score++;
  }
  
  opts.forEach(o => o.classList.add('disabled'));
  $('q-score').textContent = score;
  $('q-exp').classList.add('show');
  updateMath();
}

function nextQuestion() {
  if(!answered && currentQ < questions.length) {
    alert('Veuillez sélectionner une réponse');
    return;
  }
  
  currentQ++;
  if(currentQ >= questions.length) {
    showFinal();
  } else {
    loadQuestion();
  }
}

function showFinal() {
  $('q-text').innerHTML = `<h3 style="text-align: center; color: var(--cyan); margin-bottom: 20px; font-size: 1.5em;">QCM terminé !</h3><p style="text-align: center; font-size: 1.3em;">Votre score : ${score}/${questions.length}</p>`;
  $('q-options').innerHTML = '';
  $('q-exp').classList.remove('show');
  $('btn-next').style.display = 'none';
  updateMath();
}

function restartQCM() {
  currentQ = 0;
  score = 0;
  $('q-score').textContent = '0';
  $('btn-next').style.display = 'block';
  loadQuestion();
}

// ============================================================================
// INITIALISATION
// ============================================================================
window.addEventListener('load', () => {
  // Attendre que MathJax soit prêt
  if(window.MathJax) {
    MathJax.startup.promise.then(() => {
      drawProjection();
      drawCosinus();
      drawCoords();
      drawNorms();
      drawAlKashi();
      drawThales();
      loadQuestion();
    });
  } else {
    // Fallback si MathJax n'est pas chargé
    drawProjection();
    drawCosinus();
    drawCoords();
    drawNorms();
    drawAlKashi();
    drawThales();
    loadQuestion();
  }
  
  // Intersection Observer for fade-in
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if(e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1 });
  
  document.querySelectorAll('.fade-in').forEach(el => obs.observe(el));
  
  // Active nav link
  const sections = document.querySelectorAll('.section[id]');
  const navLinks = document.querySelectorAll('.sticky-nav-links a');
  
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      if(pageYOffset >= sectionTop - 200) current = section.getAttribute('id');
    });
    
    navLinks.forEach(link => {
      link.classList.remove('active');
      if(link.getAttribute('href') === '#' + current) link.classList.add('active');
    });
  });
});