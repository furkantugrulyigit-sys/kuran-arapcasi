// Tezhip süslemeleri. Köşe, çiçek ve başlık çizimleri onaylı tasarımdan; diğer motifler aynı dilde.
const KOSE = '<path d="M0 0H92C78 8 70 20 58 24C50 40 40 50 24 58C20 70 8 78 0 92Z" fill="#1D3A7A" stroke="#E6BC5C" stroke-width="1.4"/><path d="M10 10C30 12 40 22 42 42C22 40 12 30 10 10Z" fill="#E6BC5C"/><path d="M44 8C56 6 66 9 74 6C68 16 56 20 44 8ZM8 44C6 56 9 66 6 74C16 68 20 56 8 44Z" fill="#C8473A"/><circle cx="25" cy="25" r="4.5" fill="#12224A"/>';
export const kose = (c) => `<svg class="kose ${c}" aria-hidden="true" viewBox="-1 -1 94 94">${KOSE}</svg>`;
export const cerceve = () => `<div class="cerceve" aria-hidden="true">${['ust sol', 'ust sag', 'alt sol', 'alt sag'].map(kose).join('')}</div>`;

// Her sayfa farklı motif: dış yaprak, iç dolgu, ara yaprak
const MOTIF = [
  ['M0 -86C24 -98 26 -122 0 -150C-26 -122 -24 -98 0 -86Z', 'M0 -96C10 -105 10 -118 0 -132C-10 -118 -10 -105 0 -96Z', 'M0 -70C15 -80 15 -96 0 -110C-15 -96 -15 -80 0 -70Z', '#C8473A', '#23509A'],
  ['M0 -84C30 -92 30 -118 14 -132C8 -138 4 -142 0 -151C-4 -142 -8 -138 -14 -132C-30 -118 -30 -92 0 -84Z', 'M0 -94C12 -100 14 -114 0 -126C-14 -114 -12 -100 0 -94Z', 'M0 -70L11 -92L0 -112L-11 -92Z', '#23509A', '#C8473A'],
  ['M0 -84C14 -92 34 -100 30 -120C27 -136 10 -134 0 -150C-10 -134 -27 -136 -30 -120C-34 -100 -14 -92 0 -84Z', 'M0 -92C8 -98 18 -106 14 -116C10 -124 4 -122 0 -130C-4 -122 -10 -124 -14 -116C-18 -106 -8 -98 0 -92Z', 'M0 -70C9 -84 9 -98 0 -114C-9 -98 -9 -84 0 -70Z', '#C8473A', '#2F6B5B'],
  ['M0 -84C20 -90 32 -106 24 -124C18 -126 10 -132 0 -151C-10 -132 -18 -126 -24 -124C-32 -106 -20 -90 0 -84Z', 'M0 -92L10 -108L0 -128L-10 -108Z', 'M0 -70C17 -84 13 -94 0 -110C-13 -94 -17 -84 0 -70Z', '#2F6B5B', '#23509A'],
];
export function cicekCiz(sayfa, yaprak, sinif = '') {
  const [dis, ic, ara, renk, araRenk] = MOTIF[sayfa % MOTIF.length];
  const don = (n, o, f) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${(i * 360) / n + o})">${f(i)}</g>`).join('');
  return `<svg class="cicek ${sinif}" aria-hidden="true" viewBox="-156 -156 312 312">${
    don(12, 0, (i) => (i < yaprak
      ? `<path d="${dis}" fill="#E6BC5C" stroke="#E6BC5C" stroke-width="1.6"/><path d="${ic}" fill="${renk}"/><circle cy="-112" r="3.4" fill="#FFFDF6"/>`
      : `<path d="${dis}" fill="none" stroke="#E6BC5C" stroke-width="1.6" stroke-dasharray="4 4"/>`))
  }${don(12, 15, () => `<path d="${ara}" fill="${araRenk}" stroke="#E6BC5C" stroke-width="1.4"/><circle cy="-90" r="4.5" fill="#F2D48C"/>`)
  }<circle r="77" fill="#FFFDF6" stroke="#E6BC5C" stroke-width="5"/><circle r="70" fill="none" stroke="#C8473A" stroke-width="1.2"/></svg>`;
}
export const baslik = () => '<svg class="baslik" aria-hidden="true" viewBox="0 0 356 62" preserveAspectRatio="xMidYMin meet"><path d="M0 0H356V20C330 20 318 34 292 34C268 34 256 24 236 28C214 32 200 44 178 60C156 44 142 32 120 28C100 24 88 34 64 34C38 34 26 20 0 20Z" fill="#1D3A7A" stroke="#E6BC5C" stroke-width="2.5"/><g fill="#E6BC5C"><path d="M178 8C190 18 190 32 178 46C166 32 166 18 178 8Z"/><path d="M150 12C140 6 124 6 112 14C126 22 140 22 150 12ZM206 12C216 6 232 6 244 14C230 22 216 22 206 12Z"/><path d="M86 14C76 8 62 8 50 16C62 24 76 24 86 14ZM270 14C280 8 294 8 306 16C294 24 280 24 270 14Z"/></g><g fill="#C8473A"><path d="M178 18C183 24 183 30 178 36C173 30 173 24 178 18Z"/><circle cx="99" cy="14" r="5"/><circle cx="257" cy="14" r="5"/><circle cx="34" cy="10" r="4"/><circle cx="322" cy="10" r="4"/></g></svg>';
export const ayrac = () => '<svg class="ayrac" aria-hidden="true" viewBox="0 0 200 20"><path d="M0 10H78M122 10H200" stroke="#D2A748" stroke-width="1.5"/><path d="M100 1C110 7 110 13 100 19C90 13 90 7 100 1Z" fill="#E6BC5C"/><path d="M100 6C104 9 104 11 100 14C96 11 96 9 100 6Z" fill="#C8473A"/><path d="M88 10C84 6 80 6 76 10C80 14 84 14 88 10ZM112 10C116 6 120 6 124 10C120 14 116 14 112 10Z" fill="#1D3A7A"/></svg>';
const c = (d, k = 1.8) => `<svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
export const SIMGE = {
  geri: c('M15 5l-7 7l7 7', 2.4), ileri: c('M9 5l7 7l-7 7', 2.2), kapat: c('M6 6l12 12M18 6L6 18', 2.2), tamam: c('M5 12.5l4.500 4.500L19 7.500', 2.6),
  kitap: c("M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1c3-2 6-2 9-1V5c-3-1-6-1-9 1ZM12 6v14"), sohbet: c('M4 5h16v11H11l-5 4v-4H4ZM8 9h8M8 12h5'),
  ses: c('M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11', 2),
};
