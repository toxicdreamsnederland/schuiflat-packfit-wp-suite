// Schuiflat & Rekensnip — <8KB Zero-Dependency Embeddable Before/After Slider + Safe Whitelist ROI Calculator
// NO eval(), NO external CDN, 100% CSP-safe standalone bundle.

export function evalSafeFormula(expr, vars = {}) {
  // Whitelist tokenizer: numbers, identifiers, + - * / ( ) , min, max, round
  const clean = String(expr || '').trim();
  if (!/^[a-zA-Z0-9_+\-*/().,\s]+$/.test(clean)) throw new Error('Disallowed character in formula');
  const tokens = clean.match(/[a-zA-Z_][a-zA-Z0-9_]*|\d+(?:\.\d+)?|[+\-*/(),]/g) || [];
  let pos = 0;

  function parseExpr() {
    let left = parseTerm();
    while (tokens[pos] === '+' || tokens[pos] === '-') {
      const op = tokens[pos++];
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }
  function parseTerm() {
    let left = parseFactor();
    while (tokens[pos] === '*' || tokens[pos] === '/') {
      const op = tokens[pos++];
      const right = parseFactor();
      left = op === '*' ? left * right : (right === 0 ? 0 : left / right);
    }
    return left;
  }
  function parseFactor() {
    const t = tokens[pos++];
    if (t === '-') return -parseFactor();
    if (t === '(') {
      const v = parseExpr();
      if (tokens[pos] === ')') pos++;
      return v;
    }
    if (/^\d/.test(t)) return Number(t);
    if (t === 'min' || t === 'max' || t === 'round') {
      if (tokens[pos] === '(') pos++;
      const args = [parseExpr()];
      while (tokens[pos] === ',') { pos++; args.push(parseExpr()); }
      if (tokens[pos] === ')') pos++;
      if (t === 'min') return Math.min(...args);
      if (t === 'max') return Math.max(...args);
      return Math.round(args[0]);
    }
    if (Object.prototype.hasOwnProperty.call(vars, t)) return Number(vars[t]) || 0;
    throw new Error(`Unknown identifier or unexpected token: ${t}`);
  }
  const val = parseExpr();
  if (pos !== tokens.length) throw new Error(`Unexpected trailing token: ${tokens[pos]}`);
  return Number.isFinite(val) ? Number(val.toFixed(2)) : 0;
}

export function mountSchuiflat(container, opts = {}) {
  const before = opts.beforeLabel || 'Voor';
  const after = opts.afterLabel || 'Na';
  const bColor = opts.beforeColor || '#334155';
  const aColor = opts.afterColor || '#0f766e';
  container.innerHTML = `<div style="position:relative;overflow:hidden;border-radius:12px;height:240px;user-select:none;font-family:system-ui,sans-serif">
    <div style="position:absolute;inset:0;background:${aColor};color:#fff;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:800">${after}</div>
    <div class="sl-over" style="position:absolute;inset:0;width:50%;overflow:hidden;border-right:3px solid #fff;background:${bColor};color:#fff;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:800">${before}</div>
    <input type="range" min="5" max="95" value="50" style="position:absolute;bottom:12px;left:12px;right:12px;width:calc(100% - 24px);cursor:ew-resize"/>
  </div>`;
  const rng = container.querySelector('input');
  const ov = container.querySelector('.sl-over');
  rng.oninput = () => { ov.style.width = `${rng.value}%`; };
}
