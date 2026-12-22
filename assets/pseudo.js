// Pseudospectrum of P(z) = z^2 I + z C + K (2x2), weights w(|z|) = 1 + |z| + |z|^2.
// Edit C and K to change the picture.
(() => {
  const C = [[0.4, 1.5], [0, 0.8]], K = [[1, 0.8], [0, 4]];
  const X0 = -2.4, X1 = 1.2, Y0 = -3, Y1 = 3, W = 360, H = 600;
  const cv = document.getElementById('ps'), slider = document.getElementById('eps');
  if (!cv) return;
  const g = cv.getContext('2d');
  cv.width = W; cv.height = H;

  // sigma_min(P(z)) / w(|z|), from the trace and determinant of P*P
  function f(x, y) {
    const zr = x * x - y * y, zi = 2 * x * y;
    let t = 0;
    const m = [];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const d = i === j ? 1 : 0;
      const re = d * zr + C[i][j] * x + K[i][j], im = d * zi + C[i][j] * y;
      m.push(re, im); t += re * re + im * im;
    }
    const [ar, ai, br, bi, cr, ci, dr, di] = m;
    const er = ar * dr - ai * di - (br * cr - bi * ci);
    const ei = ar * di + ai * dr - (br * ci + bi * cr);
    const det2 = er * er + ei * ei;
    // stable form of the smaller root
    const s2 = 2 * det2 / (t + Math.sqrt(Math.max(t * t - 4 * det2, 0)));
    const r = Math.hypot(x, y);
    return Math.sqrt(s2) / (1 + r + r * r);
  }
  const X = i => X0 + (X1 - X0) * i / (W - 1), Y = j => Y1 - (Y1 - Y0) * j / (H - 1);
  const px = x => (x - X0) / (X1 - X0) * (W - 1), py = y => (Y1 - y) / (Y1 - Y0) * (H - 1);
  const F = new Float64Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) F[j * W + i] = f(X(i), Y(j));

  // eigenvalues (C and K are upper triangular)
  const eig = [0, 1].flatMap(k => {
    const b = C[k][k], c = K[k][k], s = Math.sqrt(4 * c - b * b) / 2;
    return [[-b / 2, s], [-b / 2, -s]];
  });

  const rgb = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const hex = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));

  function draw() {
    const eps = Math.pow(10, +slider.value);
    const acc = hex(rgb('--accent')), bg = hex(rgb('--bg'));
    const img = g.createImageData(W, H);
    let best = null;
    for (let j = 0; j < H; j++) {
      let last = -1;
      for (let i = 0; i < W; i++) {
        const k = j * W + i, inside = F[k] <= eps;
        if (inside) last = i;
        const edge = i && j && i < W - 1 && j < H - 1 &&
          [k - 1, k + 1, k - W, k + W].some(n => (F[n] <= eps) !== inside);
        const a = edge ? 1 : inside ? 0.2 : 0;
        for (let c = 0; c < 3; c++) img.data[4 * k + c] = bg[c] + (acc[c] - bg[c]) * a;
        img.data[4 * k + 3] = 255;
      }
      if (last >= 0 && last < W - 1) {           // refine the boundary by bisection
        let lo = X(last), hi = X(last + 1);
        for (let n = 0; n < 30; n++) { const mid = (lo + hi) / 2; f(mid, Y(j)) <= eps ? lo = mid : hi = mid; }
        if (!best || lo > best[0]) best = [lo, Y(j)];
      }
    }
    g.putImageData(img, 0, 0);
    g.strokeStyle = rgb('--muted'); g.lineWidth = 1;
    g.beginPath(); g.moveTo(px(0), 0); g.lineTo(px(0), H); g.moveTo(0, py(0)); g.lineTo(W, py(0)); g.stroke();
    g.fillStyle = rgb('--fg');
    for (const [x, y] of eig) { g.beginPath(); g.arc(px(x), py(y), 3, 0, 7); g.fill(); }
    if (best) {
      g.strokeStyle = g.fillStyle = rgb('--mark');
      g.setLineDash([5, 4]); g.beginPath(); g.moveTo(px(best[0]), 0); g.lineTo(px(best[0]), H); g.stroke(); g.setLineDash([]);
      g.beginPath(); g.arc(px(best[0]), py(best[1]), 5, 0, 7); g.fill();
    }
    document.getElementById('epsv').textContent = eps.toFixed(3);
    document.getElementById('alpha').textContent = best ? best[0].toFixed(3) : '–';
  }
  slider.addEventListener('input', draw);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
  draw();
})();
