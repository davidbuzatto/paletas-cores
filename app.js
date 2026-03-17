// ─────────────────────────────────────────────
//  Utilitários de cor
// ─────────────────────────────────────────────

/** Converte hex → { h, s, l } (h: 0-360, s/l: 0-100) */
function hexToHsl(hex) {
  let r = parseInt(hex.slice(1, 3), 16) / 255;
  let g = parseInt(hex.slice(3, 5), 16) / 255;
  let b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

/** Converte { h, s, l } → hex */
function hslToHex(h, s, l) {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = n => {
    const k = (n + h / 30) % 12;
    const c = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * c).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/** Converte { h, s, l } → string "hsl(h, s%, l%)" */
function hsl(h, s, l) {
  return `hsl(${h}, ${s}%, ${l}%)`;
}

/** Percepção de luminosidade para decidir texto claro/escuro */
function isLight(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) > 160;
}

// ─────────────────────────────────────────────
//  Esquemas de cor
// ─────────────────────────────────────────────
//
//  Cada esquema devolve { accent, cta } como hex,
//  a partir da cor base (h, s, l).
//
//  O fundo (bg) SEMPRE usa o matiz base — preserva
//  a associação semântica da cor (verde = agricultura etc.)

const schemes = {
  mono: (h, s, l) => ({
    accent: hslToHex(h, s, l),
    cta:    hslToHex(h, s, l),
  }),

  complementar: (h, s, l) => ({
    accent: hslToHex((h + 180) % 360, s, l),
    cta:    hslToHex((h + 180) % 360, s, l),
  }),

  analogo: (h, s, l) => ({
    accent: hslToHex((h + 30)  % 360, s, l),
    cta:    hslToHex((h + 330) % 360, s, l),  // h - 30
  }),

  triadico: (h, s, l) => ({
    accent: hslToHex((h + 120) % 360, s, l),
    cta:    hslToHex((h + 240) % 360, s, l),
  }),
};

// ─────────────────────────────────────────────
//  Geração de paleta
// ─────────────────────────────────────────────

function generatePalette(hex, scheme = 'mono') {
  const { h, s, l } = hexToHsl(hex);

  const bgL    = Math.round(50 + l * 0.38);
  const brandL = bgL > 62 ? 22 : 90;

  const { accent, cta } = schemes[scheme](h, s, l);

  return {
    bg:       hsl(h, Math.min(s, 65),  bgL),
    surface:  hsl(h, Math.min(s, 30),  Math.round(80 + l * 0.15)),
    accent,
    title:    hsl(h, Math.min(s, 70),  14),
    text:     hsl(h, Math.min(s, 25),  38),
    muted:    hsl(h, Math.min(s, 15),  62),
    brand:    hsl(h, Math.min(s, 40),  brandL),
    ctaBg:    cta,
    ctaText:  isLight(cta) ? hsl(h, 60, 12) : '#ffffff',
    border:   hsl(h, Math.min(s, 12),  bgL > 62 ? 45 : 78),
  };
}

// ─────────────────────────────────────────────
//  Aplicar paleta no DOM
// ─────────────────────────────────────────────

const cards = document.querySelectorAll('.art-card');

const swatchDefs = [
  { key: 'accent',  label: 'Destaque'   },
  { key: 'ctaBg',   label: 'Botão'      },
  { key: 'bg',      label: 'Fundo'      },
  { key: 'surface', label: 'Superfície' },
  { key: 'title',   label: 'Título'     },
  { key: 'text',    label: 'Texto'      },
  { key: 'muted',   label: 'Suave'      },
  { key: 'brand',   label: 'Marca'      },
];

function applyPalette(palette) {
  const vars = {
    '--c-bg':       palette.bg,
    '--c-surface':  palette.surface,
    '--c-accent':   palette.accent,
    '--c-title':    palette.title,
    '--c-text':     palette.text,
    '--c-muted':    palette.muted,
    '--c-brand':    palette.brand,
    '--c-cta-bg':   palette.ctaBg,
    '--c-cta-text': palette.ctaText,
    '--c-border':   palette.border,
  };

  cards.forEach(card => {
    for (const [prop, value] of Object.entries(vars)) {
      card.style.setProperty(prop, value);
    }
  });
}

function renderSwatches(palette) {
  const container = document.getElementById('swatches');
  container.innerHTML = '';

  for (const { key, label } of swatchDefs) {
    const color = palette[key];
    const row = document.createElement('div');
    row.className = 'swatch-row';
    row.innerHTML = `
      <div class="swatch" style="background:${color}"></div>
      <span class="swatch-name">${label}</span>
    `;
    container.appendChild(row);
  }
}

// ─────────────────────────────────────────────
//  Estado e eventos
// ─────────────────────────────────────────────

const input    = document.getElementById('base-color');
const hexSpan  = document.getElementById('color-hex');
const schemeBtns = document.querySelectorAll('.scheme-btn');

let currentScheme = 'mono';
let currentPalette = null;

function update() {
  const hex = input.value;
  hexSpan.textContent = hex;
  currentPalette = generatePalette(hex, currentScheme);
  applyPalette(currentPalette);
  renderSwatches(currentPalette);
}

function exportJSON() {
  const schemeLabels = {
    mono: 'Monocromático',
    complementar: 'Complementar',
    analogo: 'Análogo',
    triadico: 'Triádico',
  };

  const tokenLabels = {
    bg:       'Fundo',
    surface:  'Superfície',
    accent:   'Destaque',
    title:    'Título',
    text:     'Texto',
    muted:    'Suave',
    brand:    'Marca',
    ctaBg:    'Botão (fundo)',
    ctaText:  'Botão (texto)',
    border:   'Borda',
  };

  const tokens = Object.fromEntries(
    Object.entries(currentPalette).map(([key, value]) => [
      key,
      { label: tokenLabels[key] ?? key, value },
    ])
  );

  const payload = {
    geradoEm: new Date().toISOString(),
    corBase:  input.value,
    esquema:  schemeLabels[currentScheme],
    tokens,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `paleta-${input.value.slice(1)}-${currentScheme}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

input.addEventListener('input', update);

schemeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    schemeBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentScheme = btn.dataset.scheme;
    update();
  });
});

document.getElementById('export-btn').addEventListener('click', exportJSON);

// Aplica estado inicial
update();
