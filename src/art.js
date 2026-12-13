// Every picture in Emberline Ascent is drawn here as inline SVG: the keeper,
// the tide-wraiths, card emblems, map icons and the tower backdrops. No image
// files, so the game stays a handful of text files that load offline.

const AMBER = '#ffb347';
const EMBER = '#ff7a3c';
const PALE = '#f4e9d8';
const BRINE = '#57c7a3';
const FOG = '#9fb8c4';
const INK = '#0a1e28';

function svg(viewBox, inner, cls = '') {
  return `<svg class="${cls}" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
}

// ---- the keeper -------------------------------------------------------------
// Wren, hooded, lantern raised. Drawn once, reused at several sizes.

export function keeperSvg(cls = 'keeper-art') {
  return svg('0 0 200 260', `
    <ellipse cx="100" cy="248" rx="62" ry="10" fill="#000" opacity="0.35"/>
    <path d="M100 34 C70 40 58 74 60 112 L52 238 Q100 252 148 238 L140 112 C142 74 130 40 100 34Z" fill="#17394a"/>
    <path d="M100 34 C70 40 58 74 60 112 L56 200 Q100 214 144 200 L140 112 C142 74 130 40 100 34Z" fill="#1e4a5f"/>
    <path d="M100 44 C80 48 72 72 74 100 Q100 112 126 100 C128 72 120 48 100 44Z" fill="#0d2735"/>
    <circle cx="88" cy="82" r="4.5" fill="${AMBER}"/>
    <circle cx="112" cy="82" r="4.5" fill="${AMBER}"/>
    <path d="M64 150 Q100 164 136 150 L138 176 Q100 190 62 176Z" fill="#12303f"/>
    <rect x="92" y="158" width="16" height="12" rx="2" fill="${AMBER}"/>
    <path d="M132 118 Q162 104 168 76" stroke="#1e4a5f" stroke-width="15" fill="none" stroke-linecap="round"/>
    <circle class="lamp-glow" cx="170" cy="70" r="34" fill="${AMBER}" opacity="0.16"/>
    <circle class="lamp-glow" cx="170" cy="70" r="20" fill="${AMBER}" opacity="0.22"/>
    <g stroke="#2b1c10" stroke-width="3">
      <path d="M158 48 h24 M160 48 v6 M180 48 v6" fill="none"/>
      <rect x="156" y="54" width="28" height="34" rx="4" fill="#3a2a18"/>
    </g>
    <rect x="161" y="59" width="18" height="24" rx="3" fill="#ffd98a"/>
    <path d="M170 64 q6 8 0 14 q-6 -6 0 -14Z" fill="${EMBER}"/>
    <path d="M68 122 Q46 140 44 172" stroke="#17394a" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M44 172 l-4 26 M52 170 l2 26" stroke="${FOG}" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
  `, cls);
}

// ---- wraiths ------------------------------------------------------------------
// Each wraith is a silhouette with two lit eyes and one readable prop, so it
// reads at card-table distance. `art` keys come from data.js ENEMIES.

const WRAITHS = {
  imp: `
    <ellipse cx="100" cy="188" rx="46" ry="8" fill="#000" opacity="0.35"/>
    <path d="M100 52 C72 52 58 84 62 118 Q64 160 52 184 Q100 196 148 184 Q136 160 138 118 C142 84 128 52 100 52Z" fill="#1d4a4a"/>
    <path d="M64 74 Q40 52 30 24 Q58 34 74 58Z" fill="#2a6363"/>
    <path d="M136 74 Q160 52 170 24 Q142 34 126 58Z" fill="#2a6363"/>
    <circle cx="84" cy="98" r="6" fill="#b8ffd9"/><circle cx="116" cy="98" r="6" fill="#b8ffd9"/>
    <path d="M82 128 Q100 140 118 128" stroke="#0c2b2b" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M92 132 l4 10 l4 -10 M104 134 l4 10 l4 -10" fill="${PALE}"/>
    <path d="M100 52 q-4 -22 10 -34 q2 20 -10 34Z" fill="${BRINE}"/>`,
  crawler: `
    <ellipse cx="100" cy="190" rx="72" ry="9" fill="#000" opacity="0.35"/>
    <path d="M28 168 Q34 104 100 96 Q166 104 172 168 Q100 186 28 168Z" fill="#274b3a"/>
    <path d="M44 140 Q100 118 156 140 M52 116 Q100 98 148 116" stroke="#173325" stroke-width="6" fill="none"/>
    <circle cx="74" cy="128" r="7" fill="#d8ffb0"/><circle cx="100" cy="120" r="7" fill="#d8ffb0"/><circle cx="126" cy="128" r="7" fill="#d8ffb0"/>
    <path d="M36 168 l-16 18 M64 176 l-8 16 M136 176 l8 16 M164 168 l16 18" stroke="#1c3a2c" stroke-width="8" stroke-linecap="round"/>
    <path d="M84 158 q16 10 32 0" stroke="#0e2418" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  husk: `
    <ellipse cx="100" cy="196" rx="56" ry="9" fill="#000" opacity="0.35"/>
    <path d="M100 26 C64 30 50 70 54 116 L46 190 Q100 202 154 190 L146 116 C150 70 136 30 100 26Z" fill="#33566b"/>
    <path d="M100 26 C78 30 68 58 70 92 Q100 104 130 92 C132 58 122 30 100 26Z" fill="#162e3d"/>
    <circle cx="86" cy="70" r="5" fill="#aee6ff"/><circle cx="114" cy="70" r="5" fill="#aee6ff"/>
    <path d="M60 130 Q100 146 140 130 M58 158 Q100 174 142 158" stroke="#22404f" stroke-width="7" fill="none"/>
    <path d="M54 110 Q26 128 22 162 M146 110 Q174 128 178 162" stroke="#33566b" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M78 190 q4 -26 -6 -40 M122 190 q-4 -26 6 -40" stroke="${BRINE}" stroke-width="4" fill="none" opacity="0.8"/>`,
  gull: `
    <ellipse cx="100" cy="192" rx="50" ry="8" fill="#000" opacity="0.35"/>
    <path d="M100 78 C76 78 64 104 68 134 Q70 168 58 188 Q100 198 142 188 Q130 168 132 134 C136 104 124 78 100 78Z" fill="#8fa8b5"/>
    <path d="M70 96 Q30 78 14 34 Q58 44 82 78Z" fill="#c7d6de"/>
    <path d="M130 96 Q170 78 186 34 Q142 44 118 78Z" fill="#c7d6de"/>
    <circle cx="100" cy="62" r="24" fill="#dbe7ed"/>
    <path d="M100 66 L138 76 L100 84Z" fill="${AMBER}"/>
    <circle cx="92" cy="58" r="4.5" fill="${INK}"/>
    <path d="M84 40 q16 -12 32 0" stroke="#5d7684" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M76 150 q24 12 48 0" stroke="#5d7684" stroke-width="5" fill="none"/>`,
  nun: `
    <ellipse cx="100" cy="196" rx="52" ry="9" fill="#000" opacity="0.35"/>
    <path d="M100 20 C66 24 54 62 58 108 L48 192 Q100 204 152 192 L142 108 C146 62 134 24 100 20Z" fill="#3d4a63"/>
    <path d="M100 20 C76 24 66 54 68 88 Q100 100 132 88 C134 54 124 24 100 20Z" fill="#e8e2d2"/>
    <ellipse cx="100" cy="66" rx="17" ry="22" fill="#101c2c"/>
    <circle cx="93" cy="62" r="3.5" fill="#cfe8ff"/><circle cx="107" cy="62" r="3.5" fill="#cfe8ff"/>
    <path d="M100 108 v44 M84 124 h32" stroke="${AMBER}" stroke-width="5" stroke-linecap="round"/>
    <path d="M58 120 Q34 140 34 170 M142 120 Q166 140 166 170" stroke="#3d4a63" stroke-width="14" fill="none" stroke-linecap="round"/>
    <circle cx="34" cy="176" r="7" fill="#e8e2d2"/><circle cx="166" cy="176" r="7" fill="#e8e2d2"/>`,
  eater: `
    <ellipse cx="100" cy="198" rx="64" ry="10" fill="#000" opacity="0.4"/>
    <path d="M100 40 C58 44 42 88 48 132 L40 192 Q100 206 160 192 L152 132 C158 88 142 44 100 40Z" fill="#4a2c33"/>
    <ellipse cx="100" cy="104" rx="34" ry="40" fill="#1d0f14"/>
    <path d="M72 76 l8 16 l8 -14 l8 16 l8 -16 l8 14 l8 -16" fill="${PALE}"/>
    <path d="M74 134 l8 -14 l8 12 l8 -14 l8 14 l8 -12 l8 14" fill="${PALE}"/>
    <circle cx="100" cy="104" r="13" fill="${AMBER}" opacity="0.9"/>
    <path d="M100 92 q8 12 0 24 q-8 -12 0 -24Z" fill="${EMBER}"/>
    <circle cx="66" cy="58" r="5" fill="#ffd98a"/><circle cx="134" cy="58" r="5" fill="#ffd98a"/>
    <path d="M48 128 Q18 142 14 176 M152 128 Q182 142 186 176" stroke="#4a2c33" stroke-width="17" fill="none" stroke-linecap="round"/>`,
  choir: `
    <ellipse cx="100" cy="198" rx="66" ry="10" fill="#000" opacity="0.4"/>
    <path d="M52 84 a30 34 0 0 1 60 0 l6 26 h-72Z" fill="#6b5a2e"/>
    <path d="M96 66 a34 40 0 0 1 68 0 l7 30 h-82Z" fill="#8a743a"/>
    <path d="M30 120 a24 28 0 0 1 48 0 l5 20 h-58Z" fill="#54451f"/>
    <circle cx="82" cy="118" r="7" fill="#2e2410"/><circle cx="130" cy="104" r="8" fill="#2e2410"/><circle cx="54" cy="146" r="6" fill="#2e2410"/>
    <circle cx="72" cy="86" r="4" fill="#ffe9a8"/><circle cx="92" cy="86" r="4" fill="#ffe9a8"/>
    <circle cx="120" cy="70" r="4.5" fill="#ffe9a8"/><circle cx="142" cy="70" r="4.5" fill="#ffe9a8"/>
    <path d="M44 168 q56 22 112 0 l-4 24 q-52 16 -104 0Z" fill="#2c3542"/>
    <path d="M100 26 v-14 M60 50 l-8 -12 M140 50 l8 -12" stroke="#54451f" stroke-width="6" stroke-linecap="round"/>`,
  bell: `
    <ellipse cx="100" cy="204" rx="78" ry="11" fill="#000" opacity="0.45"/>
    <path d="M100 18 C56 24 38 76 44 128 L32 176 Q100 196 168 176 L156 128 C162 76 144 24 100 18Z" fill="#5d4a26"/>
    <path d="M100 18 C66 24 52 66 56 112 L50 160 Q100 176 150 160 L144 112 C148 66 134 24 100 18Z" fill="#7d6534"/>
    <path d="M44 140 Q100 160 156 140" stroke="#3d2f14" stroke-width="8" fill="none"/>
    <ellipse cx="100" cy="172" rx="30" ry="12" fill="#241a08"/>
    <circle cx="100" cy="186" r="13" fill="#2e2410"/>
    <circle cx="78" cy="84" r="6" fill="#ffe9a8"/><circle cx="122" cy="84" r="6" fill="#ffe9a8"/>
    <path d="M70 112 Q100 126 130 112" stroke="#3d2f14" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M100 18 q-6 -14 6 -22 M100 18 q6 -14 -6 -22" stroke="#3d2f14" stroke-width="6" fill="none"/>
    <path d="M52 60 q-14 30 -8 62 M148 60 q14 30 8 62" stroke="${BRINE}" stroke-width="4" fill="none" opacity="0.75"/>
    <circle cx="40" cy="196" r="4" fill="${FOG}" opacity="0.7"/><circle cx="160" cy="196" r="4" fill="${FOG}" opacity="0.7"/>`,
};

export function wraithSvg(art, cls = 'wraith-art') {
  return svg('0 0 200 210', WRAITHS[art] ?? WRAITHS.imp, cls);
}

// ---- card emblems -------------------------------------------------------------
// Small geometric scenes in a 120x84 window; strokes in pale/amber so they
// sit well on the tinted card art panels.

const MOTIFS = {
  spark: `<path d="M60 8 L38 48 h16 L46 78 L84 34 H66Z" fill="${AMBER}"/>`,
  shield: `<path d="M60 8 L94 20 V46 Q94 70 60 80 Q26 70 26 46 V20Z" fill="#7fb6c9"/><path d="M60 18 L84 27 V45 Q84 62 60 70 Q36 62 36 45 V27Z" fill="#a8d4e4"/>`,
  jab: `<path d="M24 66 Q56 58 84 22" stroke="${EMBER}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M84 22 l14 -8 l-4 16Z" fill="${AMBER}"/><circle cx="30" cy="70" r="6" fill="${AMBER}"/>`,
  arc: `<path d="M18 72 Q60 6 104 66" stroke="${EMBER}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="104" cy="66" r="8" fill="${AMBER}"/><circle cx="60" cy="30" r="5" fill="${AMBER}" opacity="0.8"/>`,
  twin: `<path d="M38 12 q14 22 0 44 q-14 -22 0 -44Z" fill="${EMBER}"/><path d="M82 12 q14 22 0 44 q-14 -22 0 -44Z" fill="${AMBER}"/><path d="M38 56 v18 M82 56 v18" stroke="${PALE}" stroke-width="4" stroke-linecap="round"/>`,
  lantern: `<rect x="42" y="18" width="36" height="48" rx="6" fill="#3a2a18"/><rect x="48" y="24" width="24" height="36" rx="4" fill="#ffd98a"/><path d="M60 32 q8 12 0 22 q-8 -10 0 -22Z" fill="${EMBER}"/><path d="M48 18 q12 -14 24 0" stroke="${PALE}" stroke-width="4" fill="none"/>`,
  blade: `<path d="M30 74 L88 14 l10 4 L48 76Z" fill="#cfe3ec"/><path d="M30 74 l-8 8 M40 62 l10 10" stroke="${AMBER}" stroke-width="6" stroke-linecap="round"/>`,
  sweep: `<path d="M14 58 Q60 30 106 58" stroke="${EMBER}" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="30" cy="66" r="6" fill="${AMBER}"/><circle cx="60" cy="60" r="6" fill="${AMBER}"/><circle cx="90" cy="66" r="6" fill="${AMBER}"/>`,
  wave: `<path d="M8 52 Q30 30 52 52 T96 52 T118 52" stroke="#7fb6c9" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M8 70 Q30 52 52 70 T96 70" stroke="#4d84a0" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  breath: `<path d="M20 34 h52 q14 0 14 -12 M14 52 h66 q16 0 16 14 M26 70 h40" stroke="${FOG}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  stoke: `<path d="M60 76 V40" stroke="#8a5a33" stroke-width="8" stroke-linecap="round"/><path d="M60 8 q18 24 6 40 q-6 8 -12 0 q-12 -16 6 -40Z" fill="${EMBER}"/><path d="M60 26 q8 12 0 22 q-8 -10 0 -22Z" fill="${AMBER}"/>`,
  frost: `<path d="M60 10 v64 M32 26 l56 36 M88 26 L32 62" stroke="#a8d4e4" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="42" r="7" fill="#d9f2fc"/>`,
  kindle: `<path d="M34 70 L86 30 M86 70 L34 30" stroke="#8a5a33" stroke-width="8" stroke-linecap="round"/><path d="M60 18 q12 16 0 30 q-12 -14 0 -30Z" fill="${AMBER}"/>`,
  burst: `<circle cx="60" cy="42" r="14" fill="${AMBER}"/><path d="M60 6 v16 M60 62 v16 M24 42 h16 M80 42 h16 M34 16 l12 12 M86 16 L74 28 M34 68 l12 -12 M86 68 L74 56" stroke="${EMBER}" stroke-width="6" stroke-linecap="round"/>`,
  bell: `<path d="M60 14 a26 30 0 0 1 26 30 l5 16 H29 l5 -16 a26 30 0 0 1 26 -30Z" fill="#c9a44e"/><circle cx="60" cy="70" r="8" fill="#8a743a"/><path d="M60 14 v-6" stroke="${PALE}" stroke-width="5" stroke-linecap="round"/>`,
  oil: `<path d="M48 14 h24 v10 l8 14 v36 a6 6 0 0 1 -6 6 H46 a6 6 0 0 1 -6 -6 V38 l8 -14Z" fill="#5d4a26"/><path d="M40 52 h40 v22 a6 6 0 0 1 -6 6 H46 a6 6 0 0 1 -6 -6Z" fill="${EMBER}"/>`,
  fan: `<path d="M60 76 L22 30 a48 48 0 0 1 76 0Z" fill="#a8442f"/><path d="M60 76 L36 24 M60 76 V18 M60 76 L84 24" stroke="${AMBER}" stroke-width="4"/>`,
  railing: `<path d="M16 22 h88 M16 62 h88" stroke="#9fb8c4" stroke-width="7" stroke-linecap="round"/><path d="M30 22 v40 M60 22 v40 M90 22 v40" stroke="#9fb8c4" stroke-width="7" stroke-linecap="round"/>`,
  wind: `<path d="M12 30 q44 -18 72 0 q14 8 4 20 M12 58 q52 -16 84 2" stroke="${BRINE}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  oath: `<circle cx="60" cy="42" r="30" fill="none" stroke="${AMBER}" stroke-width="6"/><path d="M60 22 q14 20 0 40 q-14 -20 0 -40Z" fill="${EMBER}"/>`,
  smoulder: `<ellipse cx="60" cy="64" rx="38" ry="12" fill="#3a2a18"/><circle cx="42" cy="60" r="7" fill="${EMBER}"/><circle cx="62" cy="56" r="9" fill="${AMBER}"/><circle cx="80" cy="61" r="6" fill="${EMBER}"/><path d="M48 44 q-6 -12 2 -22 M70 42 q-6 -12 2 -22" stroke="${FOG}" stroke-width="4" fill="none" opacity="0.8"/>`,
  gull: `<path d="M14 52 Q44 22 62 44 Q80 22 108 40" stroke="#dbe7ed" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="62" cy="46" r="6" fill="${AMBER}"/>`,
  salt: `<path d="M36 76 L60 18 L84 76Z" fill="#e8e2d2"/><path d="M60 18 L72 76 H48Z" fill="#cbbfa4"/><circle cx="92" cy="30" r="6" fill="${EMBER}"/>`,
  dawn: `<circle cx="60" cy="58" r="24" fill="${AMBER}"/><path d="M10 74 h100" stroke="${EMBER}" stroke-width="7" stroke-linecap="round"/><path d="M60 14 v12 M26 26 l8 10 M94 26 l-8 10" stroke="${AMBER}" stroke-width="6" stroke-linecap="round"/>`,
  brightwick: `<rect x="46" y="30" width="28" height="44" rx="5" fill="#3a2a18"/><rect x="51" y="35" width="18" height="34" rx="3" fill="#fff3cf"/><path d="M60 40 q9 14 0 26 q-9 -12 0 -26Z" fill="${EMBER}"/><path d="M30 30 l-10 -10 M90 30 l10 -10 M60 16 V4" stroke="${AMBER}" stroke-width="5" stroke-linecap="round"/>`,
  heart: `<path d="M60 76 C30 56 22 38 30 24 C38 12 56 14 60 28 C64 14 82 12 90 24 C98 38 90 56 60 76Z" fill="#c9452f"/><path d="M60 34 q10 14 0 28 q-10 -14 0 -28Z" fill="${AMBER}"/>`,
  pyre: `<path d="M28 76 L92 76 M36 64 h48 M44 52 h32" stroke="#8a5a33" stroke-width="8" stroke-linecap="round"/><path d="M60 6 q20 26 8 46 q-8 10 -16 0 q-12 -20 8 -46Z" fill="${EMBER}"/><path d="M60 26 q9 13 0 24 q-9 -11 0 -24Z" fill="${AMBER}"/>`,
  lastlight: `<circle cx="60" cy="42" r="17" fill="#ffd98a"/><circle cx="60" cy="42" r="30" fill="${AMBER}" opacity="0.25"/><path d="M60 4 v10 M60 70 v10 M22 42 H12 M108 42 H98 M33 15 l7 7 M87 15 l-7 7 M33 69 l7 -7 M87 69 l-7 -7" stroke="${AMBER}" stroke-width="5" stroke-linecap="round"/>`,
  storm: `<path d="M34 10 L22 44 h12 L26 74 L58 36 H44Z" fill="${AMBER}"/><path d="M78 10 L66 44 h12 L70 74 L102 36 H88Z" fill="${EMBER}"/>`,
};

export function motifSvg(motif) {
  return svg('0 0 120 84', MOTIFS[motif] ?? MOTIFS.spark, 'card-motif');
}

// ---- map + interface icons ------------------------------------------------------

const ICONS = {
  battle: `<path d="M14 44 L40 12 M46 44 L20 12" stroke="${PALE}" stroke-width="6" stroke-linecap="round"/><path d="M12 36 l8 8 M48 36 l-8 8" stroke="${AMBER}" stroke-width="6" stroke-linecap="round"/>`,
  elite: `<path d="M30 6 L38 22 L54 24 L42 36 L46 52 L30 43 L14 52 L18 36 L6 24 L22 22Z" fill="${EMBER}"/>`,
  rest: `<path d="M30 8 q16 22 6 38 q-6 8 -12 0 q-10 -16 6 -38Z" fill="${AMBER}"/><path d="M14 54 h32" stroke="#8a5a33" stroke-width="6" stroke-linecap="round"/>`,
  shop: `<path d="M10 22 h40 l-4 30 H14Z" fill="#7d6534"/><path d="M10 22 q5 -12 10 0 q5 -12 10 0 q5 -12 10 0 q5 -12 10 0" fill="#c9a44e"/><circle cx="30" cy="38" r="7" fill="${AMBER}"/>`,
  event: `<path d="M22 16 a10 10 0 1 1 14 8 c-5 2 -6 5 -6 10" stroke="${BRINE}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="30" cy="48" r="5" fill="${BRINE}"/>`,
  treasure: `<rect x="8" y="24" width="44" height="28" rx="4" fill="#6b4a2a"/><path d="M8 24 a22 14 0 0 1 44 0Z" fill="#8a5f36"/><rect x="25" y="30" width="10" height="12" rx="2" fill="${AMBER}"/>`,
  boss: `<path d="M30 8 a18 22 0 0 1 18 22 l4 12 H8 l4 -12 a18 22 0 0 1 18 -22Z" fill="#c9a44e"/><circle cx="30" cy="50" r="6" fill="#8a743a"/>`,
  heart: `<path d="M30 54 C12 40 8 28 14 18 C20 10 30 12 30 22 C30 12 40 10 46 18 C52 28 48 40 30 54Z" fill="#e05252"/>`,
  coin: `<circle cx="30" cy="30" r="20" fill="#e8b64c"/><circle cx="30" cy="30" r="14" fill="#f4cd72"/><path d="M30 20 v20 M24 26 q6 -5 12 0 q-6 5 -12 0" stroke="#a87c22" stroke-width="3.5" fill="none"/>`,
  deck: `<rect x="14" y="8" width="30" height="42" rx="4" fill="#1e4a5f" transform="rotate(-8 30 30)"/><rect x="18" y="8" width="30" height="42" rx="4" fill="#2a637f" transform="rotate(6 30 30)"/><path d="M33 20 q8 10 0 20 q-8 -10 0 -20Z" fill="${AMBER}"/>`,
  energy: `<circle cx="30" cy="30" r="22" fill="#12303f"/><path d="M33 12 L20 34 h9 L25 50 L42 26 h-10Z" fill="${AMBER}"/>`,
  ward: `<path d="M30 6 L50 14 V30 Q50 46 30 54 Q10 46 10 30 V14Z" fill="#7fb6c9"/><path d="M30 14 L42 19 V30 Q42 41 30 46 Q18 41 18 30 V19Z" fill="#cfeaf5"/>`,
  burn: `<path d="M30 6 q16 22 6 38 q-6 8 -12 0 q-10 -16 6 -38Z" fill="${EMBER}"/><path d="M30 26 q8 12 0 22 q-8 -10 0 -22Z" fill="${AMBER}"/>`,
  chill: `<path d="M30 6 v48 M12 18 l36 24 M48 18 L12 42" stroke="#a8d4e4" stroke-width="6" stroke-linecap="round"/>`,
  surge: `<path d="M34 6 L16 36 h11 L22 56 L46 24 H34Z" fill="#ffd34d"/>`,
  intentAttack: `<path d="M14 46 L44 10 M44 10 l-2 14 M44 10 L30 12" stroke="#ff6b5e" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  intentMulti: `<path d="M12 46 L36 14 M26 48 L50 16" stroke="#ff6b5e" stroke-width="6" stroke-linecap="round"/>`,
  intentBlock: `<path d="M30 6 L50 14 V30 Q50 46 30 54 Q10 46 10 30 V14Z" fill="#7fb6c9"/>`,
  intentBuff: `<path d="M30 52 V14 M16 28 L30 12 L44 28" stroke="${BRINE}" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  intentHex: `<circle cx="30" cy="30" r="17" fill="none" stroke="#b48ce8" stroke-width="6"/><circle cx="30" cy="30" r="6" fill="#b48ce8"/>`,
  intentDrain: `<path d="M30 6 q18 26 10 40 a12 12 0 1 1 -20 0 q-8 -14 10 -40Z" fill="#c9452f"/>`,
};

export function iconSvg(name, cls = 'icon') {
  return svg('0 0 60 60', ICONS[name] ?? ICONS.event, cls);
}

const RELIC_ICONS = {
  wick: `<path d="M30 54 V30" stroke="#c9a44e" stroke-width="7" stroke-linecap="round"/><path d="M30 6 q14 18 4 30 q-4 6 -8 0 q-10 -12 4 -30Z" fill="${AMBER}"/>`,
  feather: `<path d="M44 6 Q16 18 16 48 Q40 44 46 18Z" fill="#dbe7ed"/><path d="M18 52 Q30 30 44 10" stroke="#8fa8b5" stroke-width="4" fill="none"/>`,
  guard: `<path d="M8 26 Q30 8 52 26 L46 34 Q30 22 14 34Z" fill="#9fb8c4"/><path d="M30 34 v18" stroke="#9fb8c4" stroke-width="6" stroke-linecap="round"/>`,
  lens: `<circle cx="26" cy="26" r="17" fill="#a8d4e4" opacity="0.55"/><circle cx="26" cy="26" r="17" fill="none" stroke="#c9a44e" stroke-width="5"/><path d="M38 38 L52 52" stroke="#c9a44e" stroke-width="7" stroke-linecap="round"/><path d="M26 16 q8 10 0 20 q-8 -10 0 -20Z" fill="${EMBER}"/>`,
  heart: `<path d="M30 54 C12 40 8 28 14 18 C20 10 30 12 30 22 C30 12 40 10 46 18 C52 28 48 40 30 54Z" fill="#e8e2d2"/><path d="M20 26 h20 M24 36 h12" stroke="#b8a888" stroke-width="4" stroke-linecap="round"/>`,
  kettle: `<path d="M14 30 a16 14 0 0 1 32 0 l2 18 H12Z" fill="#33566b"/><path d="M46 32 q12 -2 10 -14 M14 32 q-10 0 -10 8" stroke="#33566b" stroke-width="6" fill="none"/><path d="M24 12 q4 -6 0 -10 M36 12 q4 -6 0 -10" stroke="${FOG}" stroke-width="4" fill="none" opacity="0.8"/>`,
  purse: `<path d="M20 14 h20 l4 10 q8 22 -14 28 q-22 -6 -14 -28Z" fill="#7d6534"/><path d="M18 24 h24" stroke="#c9a44e" stroke-width="5"/><circle cx="30" cy="38" r="6" fill="${AMBER}"/>`,
  glass: `<path d="M20 6 h20 l-4 18 a8 8 0 0 1 0 12 l4 18 H20 l4 -18 a8 8 0 0 0 0 -12Z" fill="#a8d4e4" opacity="0.5"/><path d="M24 44 h12 l2 10 H22Z" fill="${AMBER}"/>`,
  'flask-red': `<path d="M26 6 h8 v12 l10 16 a12 12 0 1 1 -28 0 l10 -16Z" fill="#c9452f"/><path d="M20 40 h20" stroke="#ffd98a" stroke-width="4"/>`,
  'flask-blue': `<path d="M26 6 h8 v12 l10 16 a12 12 0 1 1 -28 0 l10 -16Z" fill="#4d84a0"/><path d="M20 40 h20" stroke="#d9f2fc" stroke-width="4"/>`,
  'flask-amber': `<path d="M26 6 h8 v12 l10 16 a12 12 0 1 1 -28 0 l10 -16Z" fill="#e8a33c"/><path d="M20 40 h20" stroke="#fff3cf" stroke-width="4"/>`,
  'flask-white': `<path d="M26 6 h8 v12 l10 16 a12 12 0 1 1 -28 0 l10 -16Z" fill="#e8e2d2"/><path d="M20 40 h20" stroke="${AMBER}" stroke-width="4"/>`,
};

export function relicSvg(icon, cls = 'relic-icon') {
  return svg('0 0 60 60', RELIC_ICONS[icon] ?? RELIC_ICONS.wick, cls);
}

// ---- backdrops ------------------------------------------------------------------
// Layered silhouettes: flooded arches, a spiral stair, hanging chains, the
// lamp room above. `mood` tints the wash (combat teal, map indigo, boss ember).

export function backdropSvg(mood = 'combat') {
  const washes = {
    combat: ['#0d2b38', '#071a23', '#ffb347'],
    map: ['#14273d', '#08131f', '#7fb6c9'],
    warm: ['#2b2118', '#140f0a', '#ffb347'],
    boss: ['#33161d', '#160a10', '#ff7a3c'],
  };
  const [top, bottom, glow] = washes[mood] ?? washes.combat;
  let arches = '';
  for (let i = 0; i < 5; i++) {
    const x = 60 + i * 290;
    arches += `<path d="M${x} 800 V300 Q${x + 95} 190 ${x + 190} 300 V800" fill="none" stroke="#000" stroke-opacity="0.28" stroke-width="46"/>`;
  }
  let steps = '';
  for (let i = 0; i < 9; i++) {
    steps += `<rect x="${1080 - i * 26}" y="${120 + i * 72}" width="200" height="16" rx="4" fill="#000" opacity="0.22"/>`;
  }
  let embers = '';
  const spots = [[180, 620], [340, 520], [520, 660], [700, 470], [880, 600], [1020, 500], [1180, 640], [430, 380], [960, 340], [240, 300]];
  for (const [x, y] of spots) embers += `<circle cx="${x}" cy="${y}" r="3.2" fill="${glow}" opacity="0.55"/>`;
  return svg('0 0 1280 800', `
    <defs>
      <linearGradient id="bg-${mood}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/>
      </linearGradient>
      <radialGradient id="lamp-${mood}" cx="0.5" cy="0.16" r="0.55">
        <stop offset="0" stop-color="${glow}" stop-opacity="0.34"/>
        <stop offset="1" stop-color="${glow}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="800" fill="url(#bg-${mood})"/>
    ${arches}${steps}
    <rect width="1280" height="800" fill="url(#lamp-${mood})"/>
    <path d="M0 742 Q320 716 640 742 T1280 742 V800 H0Z" fill="#04141c" opacity="0.85"/>
    <path d="M0 742 Q320 716 640 742 T1280 742" fill="none" stroke="${glow}" stroke-opacity="0.35" stroke-width="3"/>
    ${embers}
  `, 'backdrop');
}
