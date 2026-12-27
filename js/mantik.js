// Ekrandan bağımsız kurallar: tarih, tekrar, puan, ders kurma, yedek.
import V from './veri.js';

export const ARALIK = [1, 3, 7, 14, 30];
export const YENI = 5;
export const TEKRAR_SINIR = 20;
export const YAPRAK = 80;
export const SAYFA = 960;
export const PUAN = { giris: 5, ders: 20, tekrar: 10 };
export const KELIME = Object.fromEntries(V.kelimeler.map((k) => [k.id, k]));
export const EK = Object.fromEntries(V.ekler.map((e) => [e.id, e]));
export const SEVIYE = ['rab', 'yevm', 'kitab', 'nas', 'rahmet', 'ard', 'sema', 'kale', 'nar', 'azab', 'kalb', 'abd', 'rasul', 'kavm', 'nefs', 'sebil', 'halaka', 'alime', 'cae', 'beyt', 'kull', 'illa', 'inde', 'lealle'];

// Ders içinde beş kelimenin ardından gelen tek kart: ekler, arada "tanıdık ama farklı"
export const EKSTRA = (() => {
  const e = V.ekler.map((x) => 'ek:' + x.id), t = V.tanidik.map((x) => 'tanidik:' + x.id), s = [];
  while (e.length || t.length) { s.push(...e.splice(0, 2)); if (t.length) s.push(t.shift()); }
  return s;
})();

const iki = (n) => String(n).padStart(2, '0');
export const gunYaz = (d) => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
export function gunEkle(g, n) {
  const [y, a, k] = g.split('-').map(Number);
  return gunYaz(new Date(y, a - 1, k + n, 12));
}
export const gunNo = (g) => Math.round(Date.UTC(...g.split('-').map((x, i) => (i === 1 ? x - 1 : +x))) / 864e5);

export const bos = () => ({ surum: 1, ad: '', hitap: '', hazir: false, boy: 0, kart: {}, ekstra: [], puan: 0, gunler: {}, dersNo: 0, ders: null });

// Yarım kalan ders gece yarısını geçerse, sabah dörde kadar başladığı günün dersi sayılır.
export function dersGunu(ders, simdi) {
  const bugun = gunYaz(simdi);
  return ders && ders.gun === gunEkle(bugun, -1) && simdi.getHours() < 4 ? ders.gun : bugun;
}

export function puanVer(d, gun, tur) {
  const g = (d.gunler[gun] ??= {});
  if (g[tur]) return 0;
  g[tur] = 1;
  d.puan += PUAN[tur];
  return PUAN[tur];
}

export const vadesi = (d, gun) =>
  Object.keys(d.kart).filter((i) => KELIME[i] && d.kart[i].g <= gun)
    .sort((a, b) => (d.kart[a].g < d.kart[b].g ? -1 : d.kart[a].g > d.kart[b].g ? 1 : d.kart[a].k - d.kart[b].k));

export function ogren(d, id, gun) {
  if (!d.kart[id]) d.kart[id] = { k: 0, g: gunEkle(gun, ARALIK[0]) };
}
export function cevapla(d, id, bildi, gun) {
  const k = d.kart[id] ?? { k: 0 };
  const kutu = bildi ? Math.min(k.k + 1, ARALIK.length - 1) : 0;
  d.kart[id] = { k: kutu, g: gunEkle(gun, ARALIK[kutu]) };
}
// Seviye tespitinde bilinenler derse girmez, 7-30 gün arasına dağılarak sorulur.
export function zatenBiliyor(d, id, gun, sira) {
  d.kart[id] = { k: 3, g: gunEkle(gun, 7 + ((sira * 5) % 24)) };
}

export function kelimeAyetleri(idler) {
  const s = new Set(idler);
  // Besmelenin meali kelimeleri tek tek göstermediği için günün ayeti olmaz
  return Object.keys(V.ayetler).filter((r) => r !== '1:1').map((r) => {
    const a = V.ayetler[r];
    const n = new Set(a.w.slice(a.b).map((w) => w.split('+')[0]).filter((x) => s.has(x))).size;
    return { r, n, uz: a.w.length - a.b };
  }).filter((x) => x.n).sort((a, b) => b.n - a.n || a.uz - b.uz);
}

export function dersKur(d, simdi) {
  const gun = gunYaz(simdi);
  const yeni = V.kelimeler.filter((k) => !d.kart[k.id]).slice(0, YENI).map((k) => k.id);
  const tekrar = vadesi(d, gun).slice(0, TEKRAR_SINIR);
  const oyunK = [...yeni];
  // Yeni kelime azaldıysa oyunu bilinenlerle tamamla
  for (const i of [...tekrar, ...Object.keys(d.kart).sort((a, b) => d.kart[a].k - d.kart[b].k)]) if (oyunK.length < YENI && KELIME[i] && !oyunK.includes(i)) oyunK.push(i);
  return {
    gun, asama: tekrar.length ? 'tekrar' : yeni.length ? 'yeni' : 'oyun', i: 0, tekrar, yeni,
    ekstra: EKSTRA.find((e) => !d.ekstra.includes(e)) ?? null,
    oyun: d.dersNo % 2 ? 'bosluk' : 'esle', oyunK, tamam: [], ayet: kelimeAyetleri(oyunK)[0]?.r ?? '1:1',
  };
}

const SIRA = ['tekrar', 'yeni', 'ekstra', 'oyun', 'ayet', 'son'];
export function sonraki(ders) {
  const uz = { tekrar: ders.tekrar.length, yeni: ders.yeni.length, oyun: ders.oyun === 'bosluk' ? Math.min(3, ders.oyunK.length) : 1 }[ders.asama] ?? 1;
  if (++ders.i < uz) return ders;
  ders.i = 0;
  do ders.asama = SIRA[SIRA.indexOf(ders.asama) + 1];
  while ((ders.asama === 'yeni' && !ders.yeni.length) || (ders.asama === 'ekstra' && !ders.ekstra));
  return ders;
}

export const kisa = (k) => k.tr.replace(/\s*\([^)]*\)\s*/g, ' ').split(/[;,]/)[0].trim();
export function kisalar(idler) {
  const a = idler.map((i) => kisa(KELIME[i]));
  return idler.map((i, n) => (a.indexOf(a[n]) !== a.lastIndexOf(a[n]) ? KELIME[i].tr : a[n]));
}

// Tohumlu karıştırma: ders yarıda kalıp açılınca oyun aynı düzende gelir
export function karistir(liste, tohum) {
  const a = [...liste];
  let x = 7;
  for (const c of String(tohum)) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  for (let i = a.length - 1; i > 0; i--) {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((x / 2 ** 32) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const DURAK = /[\u06d6-\u06ed]/g;
export function kelimeBicimi(id) {
  const a = V.ayetler[KELIME[id].ayet], i = a.w.findIndex((w, n) => n >= a.b && w.split('+')[0] === id);
  return { i, yazi: a.m.split(' ')[i].replace(DURAK, '') };
}
export function boslukSorusu(ders) {
  const id = ders.oyunK[ders.i], dogru = kelimeBicimi(id);
  const aday = karistir(V.kelimeler.map((k) => k.id), ders.gun + id)
    .filter((x) => x !== id && !V.ayetler[KELIME[id].ayet].w.some((w) => w.split('+')[0] === x) && kisa(KELIME[x]) !== kisa(KELIME[id]));
  const onceki = ders.oyunK.filter((x) => aday.includes(x));
  const yanlis = [];
  for (const x of [...karistir(onceki, id), ...aday]) {
    const y = kelimeBicimi(x).yazi;
    if (yanlis.length < 2 && y !== dogru.yazi && !yanlis.some((q) => q.yazi === y)) yanlis.push({ id: x, yazi: y });
  }
  return { id, i: dogru.i, secenek: karistir([{ id, yazi: dogru.yazi }, ...yanlis], ders.gun + id + 's') };
}

const taniyorMu = (d, w) => {
  const [k, e] = w.split('+');
  if (k) return !!d.kart[k];
  return !!e && e.split(',').every((x) => d.ekstra.includes('ek:' + x));
};
export const taniyor = taniyorMu;
export function ozet(d) {
  const ids = Object.keys(d.kart).filter((i) => KELIME[i]);
  let gecis = ids.reduce((t, i) => t + KELIME[i].say, 0);
  for (const e of V.ekler) if (d.ekstra.includes('ek:' + e.id)) gecis += e.kel;
  return { sayi: ids.length, gecis, toplam: V.toplam, yuzde: (100 * gecis) / V.toplam };
}
export function sureDurumu(d, no) {
  const w = Object.keys(V.ayetler).filter((r) => r.startsWith(no + ':')).flatMap((r) => V.ayetler[r].w.slice(V.ayetler[r].b)).filter(Boolean);
  return { bilinen: w.filter((x) => taniyorMu(d, x)).length, toplam: w.length };
}
export const cicek = (puan) => ({ sayfa: Math.floor(puan / SAYFA), yaprak: Math.floor((puan % SAYFA) / YAPRAK) });

export function gununKelimesi(gun) {
  const a = V.kelimeler.filter((k) => k.kok && k.say > 20 && k.ar.length <= 9);
  return a[(gunNo(gun) * 7) % a.length];
}
export function selam(saat) {
  return saat >= 4 && saat < 11 ? 'Hayırlı sabahlar' : saat >= 11 && saat < 17 ? 'Hayırlı günler' : saat >= 17 && saat < 22 ? 'Hayırlı akşamlar' : 'Hayırlı geceler';
}
export const hitapla = (d) => [d.ad, { bey: 'Bey', hanim: 'Hanım' }[d.hitap]].filter(Boolean).join(' ');

export const yedekYaz = (d) => JSON.stringify({ uygulama: 'kuran-arapcasi', veri: d });
const GUN = /^\d{4}-\d{2}-\d{2}$/;
export function yedekOku(metin) {
  let y;
  try { y = JSON.parse(metin); } catch { throw new Error('Bu dosya okunamadı.'); }
  const v = y?.veri;
  if (y?.uygulama !== 'kuran-arapcasi' || !v || typeof v !== 'object' || typeof v.kart !== 'object') throw new Error('Bu dosya bu uygulamanın yedeği değil.');
  if (v.surum > 1) throw new Error('Bu yedek daha yeni bir sürümden. Önce uygulamayı güncelle.');
  return temizle(v);
}
// Kayıt ne kadar eksik olursa olsun uygulama açılabilsin
export function temizle(v) {
  const d = bos();
  if (!v || typeof v !== 'object') return d;
  d.ad = String(v.ad ?? '').slice(0, 24);
  d.hitap = ['bey', 'hanim'].includes(v.hitap) ? v.hitap : '';
  d.hazir = !!v.hazir;
  d.boy = [0, 1, 2].includes(v.boy) ? v.boy : 0;
  d.puan = Number.isFinite(v.puan) && v.puan > 0 ? Math.floor(v.puan) : 0;
  d.dersNo = Number.isInteger(v.dersNo) && v.dersNo > 0 ? v.dersNo : 0;
  for (const [i, k] of Object.entries(v.kart ?? {})) if (k && GUN.test(k.g) && ARALIK[k.k]) d.kart[i] = { k: k.k, g: k.g };
  for (const [g, t] of Object.entries(v.gunler ?? {})) if (GUN.test(g) && t && typeof t === 'object') d.gunler[g] = Object.fromEntries(Object.keys(PUAN).filter((x) => t[x]).map((x) => [x, 1]));
  if (Array.isArray(v.ekstra)) d.ekstra = v.ekstra.filter((e) => EKSTRA.includes(e));
  const s = v.ders, liste = (a) => Array.isArray(a) && a.every((i) => KELIME[i]);
  if (s && GUN.test(s.gun) && SIRA.includes(s.asama) && Number.isInteger(s.i) && s.i >= 0 && liste(s.tekrar) && liste(s.yeni) && liste(s.oyunK) && liste(s.tamam) && V.ayetler[s.ayet] && (s.ekstra === null || EKSTRA.includes(s.ekstra)) && ['esle', 'bosluk'].includes(s.oyun)) d.ders = s;
  return d;
}
