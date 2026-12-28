import V from './veri.js';
import GUNLUK from './gunluk.js';
import * as M from './mantik.js';
import { cerceve, cicekCiz, baslik, ayrac, SIMGE } from './susleme.js';

const ANAHTAR = 'kuran-arapcasi';
const SURUM = '1.0';
const app = document.getElementById('app');
const kac = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ar = (s) => `<span lang="ar" dir="rtl">${s}</span>`;
const simdi = () => new Date();
const bugun = () => M.gunYaz(simdi());

// --- kayıt
let kayitVar = true;
let d = (() => {
  try { return M.temizle(JSON.parse(localStorage.getItem(ANAHTAR))); } catch { return M.bos(); }
})();
function kaydet() {
  try { localStorage.setItem(ANAHTAR, JSON.stringify(d)); kayitVar = true; } catch { kayitVar = false; }
}
let girisPuani = '';
function gunuAc() {
  if (d.hazir && M.puanVer(d, bugun(), 'giris')) { girisPuani = bugun(); kaydet(); }
}

// --- ortak parçalar
const boyUygula = () => { document.documentElement.dataset.boy = d.boy; };
const ust = (baslikYazi, geri, etiket = 'h1') => `<header class="ust-satir">${geri ? `<a href="${geri}" aria-label="Geri dön">${SIMGE.geri}</a>` : '<span></span>'}<${etiket}>${baslikYazi}</${etiket}><button type="button" class="aplus" data-is="boy" aria-label="Yazıyı büyüt, şu an ${d.boy + 1}. kademe">A+</button></header>`;
const menu = (secili) => `<nav class="menu">${[['#/', 'kitap', "Kur'an"], ['#/gunluk', 'sohbet', 'Günlük Arapça']].map(([u, s, a], i) => `<a href="${u}"${i === secili ? ' aria-current="page"' : ''}>${SIMGE[s]}${a}</a>`).join('')}</nav>`;
const sureAdi = (no) => V.sureler.find((s) => s.no === no)?.ad;
const SURE_ADLARI = { 2: 'Bakara', 12: 'Yûsuf', 14: 'İbrâhîm', 15: 'Hicr', 16: 'Nahl', 18: 'Kehf', 19: 'Meryem', 20: 'Tâhâ', 21: 'Enbiyâ', 23: "Mü'minûn", 26: 'Şuarâ', 31: 'Lokmân', 36: 'Yâsîn', 37: 'Sâffât', 38: 'Sâd', 42: 'Şûrâ', 43: 'Zuhruf', 50: 'Kâf', 52: 'Tûr', 53: 'Necm', 54: 'Kamer', 55: 'Rahmân', 56: 'Vâkıa', 64: 'Tegâbün', 69: 'Hâkka', 70: 'Meâric', 74: 'Müddessir', 75: 'Kıyâme', 78: "Nebe'", 79: 'Nâziât', 80: 'Abese', 81: 'Tekvîr', 82: 'İnfitâr', 84: 'İnşikâk', 85: 'Bürûc', 87: "A'lâ", 88: 'Gâşiye', 90: 'Beled', 92: 'Leyl', 93: 'Duhâ', 94: 'İnşirâh', 96: 'Alak', 97: 'Kadr', 99: 'Zilzâl', 100: 'Âdiyât', 10: 'Yûnus' };
const yer = (r) => { const [s, a] = r.split(':').map(Number); return `${sureAdi(s) ?? SURE_ADLARI[s] ?? s + '. sure'}, ${a}. ayet`; };
const vurgula = (meal, ifade) => {
  const i = ifade ? meal.indexOf(ifade) : -1;
  return i < 0 ? kac(meal) : `${kac(meal.slice(0, i))}<strong class="v">${kac(ifade)}</strong>${kac(meal.slice(i + ifade.length))}`;
};
// renkli(i, w): kelimenin renkli olup olmayacağı. Metin parçalanır ama harfi harfine aynı kalır.
function ayetYaz(r, renkli, { ifade, bosluk } = {}) {
  const a = V.ayetler[r], t = a.m.split(' ').slice(a.b);
  const ic = t.map((x, n) => { const i = n + a.b; return bosluk === i ? `<span class="bos" role="img" aria-label="boşluk">${x}</span>` : renkli(i, a.w[i]) ? `<span class="v">${x}</span>` : x; }).join(' ');
  return `<div class="ayet${t.length > 9 ? ' uzunA' : ''}"><p lang="ar" dir="rtl">${ic}</p><p class="meal">${vurgula(a.t, ifade)}</p><p class="yer">${yer(r)}</p></div>`;
}
const kartMi = (id) => (_, w) => w.split('+')[0] === id;
const ekMi = (id) => (_, w) => (w.split('+')[1] ?? '').split(',').includes(id);
const buyuk = (s) => `<h1 class="buyuk${s.replace(/[\u064b-\u0670]/g, '').length > 4 ? ' uzun' : ''}" lang="ar" dir="rtl">${s}</h1>`;

// --- giriş
function giris() {
  const g = bugun(), k = M.gununKelimesi(g), { sayfa, yaprak } = M.cicek(d.puan);
  const bitti = d.gunler[g]?.ders, suren = d.ders;
  const ad = M.hitapla(d);
  return `<section class="ekran giris">${cerceve()}
<div><h1 class="lit">${M.selam(simdi().getHours())}${ad ? '<br>' + kac(ad) : ''}</h1>${girisPuani === g ? '<p class="bugun">Bugün geldin, +5 puan</p>' : bitti ? '<p class="bugun">Bugünkü dersin tamam</p>' : ''}</div>
<a class="cicekD" href="#/gelisme" aria-label="Gelişmeni gör. Bu sayfada 12 yapraktan ${yaprak} tanesi altın.">${cicekCiz(sayfa, yaprak, 'canli')}${ar(k.ar)}</a>
<div><p class="gk">Günün kelimesi</p><p class="lit ga">${kac(k.tr.replaceAll(';', ','))}</p></div>
<div style="width:100%"><button type="button" class="ana" data-is="ders">${suren ? 'Derse devam et' : bitti ? 'Tekrar yap' : 'Bugünkü derse başla'}</button>
<a class="ikinci" href="#/gelisme" style="display:inline-flex;align-items:center">${d.puan} puan, gelişmeni gör</a></div>
</section>${menu(0)}`;
}

// --- ilk açılış
let adim = 0, sIdx = 0, sBil = [];
function ilkAcilis() {
  if (adim === 0) return `<section class="ekran ders">${ust("Kur'an Arapçası", '', 'p')}<div class="sayfa">${baslik()}<h1 class="lit" style="font-size:1.8rem;margin-top:.6rem">Hoş geldin</h1>
<form class="form" data-form="ad"><label class="ad">Adın<input type="text" name="ad" maxlength="24" autocomplete="given-name" enterkeyhint="done" value="${kac(d.ad)}"></label>
<fieldset><legend>Sana nasıl hitap edelim?</legend>${[['bey', 'Bey'], ['hanim', 'Hanım'], ['', 'Yalnız adımla']].map(([v, a]) => `<label class="sec"><input type="radio" name="hitap" value="${v}"${d.hitap === v ? ' checked' : ''}>${a}</label>`).join('')}</fieldset>
<button class="ana">Devam et</button></form><p class="not">Bu bilgiler yalnızca bu telefonda durur.</p></div></section>`;
  if (adim === 1) return `<section class="ekran ders">${ust('Seviye tespiti', '', 'p')}<div class="sayfa orta">${baslik()}<div class="kalan"><h1 class="lit" style="font-size:1.8rem">Hangi kelimeleri biliyorsun?</h1><p>Sana ${M.SEVIYE.length} kelime göstereceğiz. Bildiklerini derste baştan öğretmeyiz, arada bir sorarız.</p></div></div>
<div class="alt"><button type="button" class="ana" data-is="seviye">Başla</button><button type="button" class="ikinci" data-is="bitirKur">Atla, baştan başla</button></div></section>`;
  const k = M.KELIME[M.SEVIYE[sIdx]];
  return `<section class="ekran ders">${ust(`${M.SEVIYE.length} kelimeden ${sIdx + 1}.`, '', 'p')}<div class="sayfa orta">${baslik()}<div class="kalan">${buyuk(k.ar)}<p>Bu kelimenin anlamını biliyor musun?</p></div></div>
<div class="alt iki"><button type="button" class="ana sade" data-is="sBilmiyor">Bilmiyorum</button><button type="button" class="ana" data-is="sBiliyor">Biliyorum</button></div><button type="button" class="ikinci" data-is="bitirKur">Kalanını atla</button></section>`;
}
function kurBitir() {
  sBil.forEach((id, i) => M.zatenBiliyor(d, id, bugun(), i));
  d.hazir = true; adim = 0; gunuAc(); kaydet();
  navigator.storage?.persist?.().catch(() => {});
  git('#/');
}

// --- ders
let ac = false, secim = null, bilgi = '', yanlis = null, kokAcik = false, kilit = false;
const temizEkran = () => { ac = false; secim = null; bilgi = ''; yanlis = null; kokAcik = false; kilit = false; };
const dersUst = (yazi) => ust(yazi, '#/', 'p');
const cerceveli = (ustYazi, ic, alt, sinif = '') => `<section class="ekran ders">${dersUst(ustYazi)}<div class="sayfa ${sinif}">${baslik()}${ic}</div><div class="alt">${alt}</div></section>`;

function kelimeIci(k) {
  const aile = k.aile ?? [];
  return `${buyuk(k.ar)}<p class="lit anlam">${kac(k.tr)}</p>
${k.form ? `<div class="ic formlar"><h2>Sonuna ek gelince</h2><ul>${k.form.map(([a, g, e]) => `<li><p lang="ar" dir="rtl">${a}</p><p>${g}<span class="v">${e}</span></p></li>`).join('')}</ul></div>` : ''}
${ayetYaz(k.ayet, kartMi(k.id), { ifade: k.ifade })}
${k.kok ? `<div class="ic kokler">${kokAcik ? `<h2>Kök ailesi</h2><p>${ar(k.kok)}<br>Bu kökten kelimeler Kur'an'da ${k.kokSay} kez geçer.</p>${aile.length ? `<dl>${aile.map((i) => `<div><dt lang="ar" dir="rtl">${M.KELIME[i].ar}</dt><dd>${kac(M.KELIME[i].tr)}</dd></div>`).join('')}</dl>` : ''}` : '<button type="button" class="ikinci" data-is="kok">Kök ailesi</button>'}</div>` : ''}`;
}
function ekstraIci(e) {
  const [tur, id] = e.split(':');
  if (tur === 'ek') {
    const x = M.EK[id];
    return `${buyuk(x.ar)}<p class="lit anlam">${x.anlam}</p><p class="aciklama">${x.cumle}</p>${ayetYaz(x.ayet, ekMi(id), { ifade: x.ifade })}`;
  }
  const t = V.tanidik.find((x) => x.id === id);
  return `<h2 class="lit" style="font-size:1.4rem;margin-top:.7rem">Tanıdık ama farklı</h2>${buyuk(t.ar)}<p class="aciklama">Türkçede akla gelen: ${t.akla}</p><p class="lit anlam" style="font-size:1.6rem">Bu ayette: ${t.burada}</p>${ayetYaz(t.ayet, (i) => t.i.includes(i), { ifade: t.ifade })}`;
}
function dersEkrani() {
  const s = d.ders;
  if (!s) return sonOzet ? sonEkrani() : giris();
  if (s.asama === 'tekrar') {
    const k = M.KELIME[s.tekrar[s.i]];
    return cerceveli(`Tekrar, ${s.tekrar.length} kelimeden ${s.i + 1}.`, `<div class="kalan">${buyuk(k.ar)}${ac ? `<p class="lit anlam">${kac(k.tr)}</p>${ayetYaz(k.ayet, kartMi(k.id), { ifade: k.ifade })}` : '<p>Anlamını hatırla, sonra bak.</p>'}</div>`,
      ac ? '<div class="alt iki" style="margin:0"><button type="button" class="ana sade" data-is="bilemedim">Bilemedim</button><button type="button" class="ana" data-is="biliyordum">Biliyordum</button></div>' : '<button type="button" class="ana" data-is="ac">Anlamına bak</button>', 'orta');
  }
  if (s.asama === 'yeni') return cerceveli(`${s.yeni.length} kelimeden ${s.i + 1}.`, kelimeIci(M.KELIME[s.yeni[s.i]]), '<button type="button" class="ana" data-is="ogrendim">Öğrendim, devam et</button>');
  if (s.asama === 'ekstra') return cerceveli(s.ekstra.startsWith('ek:') ? 'Küçük bir ek' : 'Bir kelimeye dikkat', ekstraIci(s.ekstra), '<button type="button" class="ana" data-is="ekstraTamam">Anladım, devam et</button>');
  if (s.asama === 'oyun') return s.oyun === 'esle' ? esleme(s) : bosluk(s);
  if (s.asama === 'ayet') return cerceveli('Günün ayeti', `<div class="kalan"><p>Bugünkü kelimeler renkli.</p>${ayetYaz(s.ayet, (_, w) => s.oyunK.includes(w.split('+')[0]))}</div>`, '<button type="button" class="ana" data-is="bitir">Dersi bitir</button>', 'orta');
  return giris();
}
function esleme(s) {
  const sol = M.karistir(s.oyunK, s.gun + 'a'), sag = M.karistir(s.oyunK, s.gun + 'b'), adlar = Object.fromEntries(M.kisalar(s.oyunK).map((a, i) => [s.oyunK[i], a]));
  const tas = (id, y, ic, dil) => { const oldu = s.tamam.includes(id); return `<button type="button" class="tas${oldu ? ' oldu' : ''}${yanlis === id ? ' goster' : ''}"${dil} data-is="tas" data-id="${id}" data-yan="${y}" aria-pressed="${secim?.id === id && secim.yan === y}"${oldu ? ' disabled' : ''}>${ic}</button>`; };
  const hepsi = s.tamam.length === s.oyunK.length;
  return cerceveli('Anlamıyla eşleştir', `<div class="esle"><div>${sag.map((i) => tas(i, 'tr', kac(adlar[i]), '')).join('')}</div><div>${sol.map((i) => tas(i, 'ar', M.KELIME[i].ar, ' lang="ar" dir="rtl"')).join('')}</div></div><p class="bilgi" role="status">${hepsi ? 'Hepsi yerini buldu.' : bilgi || 'Önce birine, sonra eşine dokun.'}</p>`,
    `<button type="button" class="ana${hepsi ? '' : ' gizli'}" data-is="ileri"${hepsi ? '' : ' disabled'}>Devam et</button>`);
}
function bosluk(s) {
  const q = M.boslukSorusu(s), k = M.KELIME[q.id], cevap = secim;
  return cerceveli('Boşluğa hangisi gelir?', `<div class="kalan">${ayetYaz(k.ayet, (i) => cevap && i === q.i, { ifade: k.ifade, bosluk: cevap ? -1 : q.i })}</div>
<div class="secenek">${q.secenek.map((x) => `<button type="button" lang="ar" dir="rtl" class="tas${cevap && x.id === q.id ? ' oldu' : ''}" data-is="sec" data-id="${x.id}"${cevap ? ' disabled' : ''}>${x.yazi}</button>`).join('')}</div><p class="bilgi" role="status">${cevap ? (cevap === q.id ? 'Doğru yerine kondu.' : `Buraya ${ar(k.ar)} gelir: ${kac(k.tr)}.`) : 'Mealdeki renkli yer sana yol gösterir.'}</p>`,
    `<button type="button" class="ana${cevap ? '' : ' gizli'}" data-is="ileri"${cevap ? '' : ' disabled'}>Devam et</button>`);
}
let sonOzet = null;
function sonEkrani() {
  const { sayfa, yaprak } = M.cicek(d.puan), o = sonOzet, sayfaBitti = M.cicek(d.puan - o.puan).sayfa < sayfa;
  return `<section class="ekran giris">${cerceve()}<div><h1 class="lit">${o.tekrar ? 'Tekrarın tamam' : 'Bugünkü ders tamam'}</h1>${o.puan ? `<p class="bugun">+${o.puan} puan</p>` : ''}</div><div class="cicekD">${cicekCiz(sayfa, yaprak, 'canli')}<span class="orta-simge">${SIMGE.tamam}</span></div>
<p>${sayfaBitti ? 'Bir tezhip sayfasını tamamladın. Yenisi başladı.' : o.yeni ? `Bugün ${o.yeni} yeni kelime öğrendin.<br>Yarın kısaca hatırlatacağız.` : 'Kelimelerin tazelendi.'}</p>
<div style="width:100%"><a class="ana" href="#/" style="text-decoration:none">Tamam</a><a class="ikinci" href="#/sure/${o.sure}" style="display:inline-flex;align-items:center">${sureAdi(o.sure)} suresini oku</a></div></section>${menu(0)}`;
}
function dersBaslat() {
  temizEkran(); sonOzet = null;
  if (!d.ders) {
    d.ders = M.dersKur(d, simdi());
    if (d.gunler[bugun()]?.ders) { // Tekrar yap: yeni kelime eklemeden, bilinenlerden
      const t = Object.keys(d.kart).filter((i) => M.KELIME[i]);
      const once = [...new Set([...M.vadesi(d, bugun()), ...t.sort((a, b) => d.kart[a].k - d.kart[b].k || (d.kart[a].g < d.kart[b].g ? 1 : -1))])].slice(0, 10);
      Object.assign(d.ders, { asama: 'tekrar', tekrar: once, yeni: [], ekstra: null, oyunK: once.slice(0, 5), yalniz: true, ayet: M.kelimeAyetleri(once)[0].r });
    }
    kaydet();
  }
  git('#/ders');
}
function ilerle() {
  const s = d.ders, onceki = s.asama;
  temizEkran();
  M.sonraki(s);
  if (onceki === 'tekrar' && s.asama !== 'tekrar') s.kazanc = (s.kazanc ?? 0) + M.puanVer(d, M.dersGunu(s, simdi()), 'tekrar');
  if (s.yalniz && s.asama === 'ayet') return dersBitir();
  kaydet(); ciz();
}
function dersBitir() {
  const s = d.ders, gun = M.dersGunu(s, simdi());
  let puan = s.kazanc ?? 0;
  if (!s.yalniz) { puan += M.puanVer(d, gun, 'ders'); d.dersNo++; }
  const sureNo = Number(s.ayet.split(':')[0]);
  sonOzet = { puan, yeni: s.yeni.length, tekrar: !!s.yalniz, sure: sureAdi(sureNo) ? sureNo : 1 };
  d.ders = null; temizEkran(); kaydet(); ciz();
}

// --- gelişme
const yuzdeYaz = (y) => '%' + y.toLocaleString('tr-TR', { maximumFractionDigits: 1, minimumFractionDigits: y && y < 10 ? 1 : 0 });
function gelisme() {
  const o = M.ozet(d), { sayfa, yaprak } = M.cicek(d.puan);
  return `<section class="ekran liste-ekran menulu">${ust('Gelişmen', '#/')}<div class="icerik">
<div class="sayi"><p><strong>${o.sayi}</strong>kelime öğrendin</p><p><strong>${yuzdeYaz(o.yuzde)}</strong>Kur'an'daki kelimelerin bu kadarını tanıyorsun<small>${o.toplam.toLocaleString('tr-TR')} kelimenin ${o.gecis.toLocaleString('tr-TR')} tanesi. Kelimeyi tanımak, ayeti bütünüyle anlamak demek değildir.</small></p></div>
<div><h2>Sureler</h2><ul class="satirlar">${V.sureler.map((s) => { const x = M.sureDurumu(d, s.no); return `<li><a href="#/sure/${s.no}"><b>${s.ad}</b><small>${x.toplam} kelimeden ${x.bilinen} tanesi tanıdık</small><span class="cubuk" aria-hidden="true"><i style="width:${(100 * x.bilinen) / x.toplam}%"></i></span>${SIMGE.ileri}</a></li>`; }).join('')}</ul></div>
<div><h2>Tezhip sayfaları</h2><div class="sayfalar">${Array.from({ length: Math.min(sayfa, 24) }, (_, i) => sayfa - 1 - i).reverse().map((i) => `<div>${cicekCiz(i, 12)}${i + 1}. sayfa</div>`).join('')}<div>${cicekCiz(sayfa, yaprak)}${yaprak}/12 yaprak</div></div><p style="margin-top:.7rem">${sayfa ? `${sayfa} sayfa tamamlandı. ` : ''}${M.YAPRAK - (d.puan % M.YAPRAK)} puan sonra bir yaprak daha altın olacak.</p></div>
<ul class="satirlar"><li><a href="#/diger"><b>Yedek, ad ve kaynaklar</b>${SIMGE.ileri}</a></li></ul>
</div></section>${menu(0)}`;
}

// --- sure okuma
let acik = null;
function sure(no) {
  const s = V.sureler.find((x) => x.no === no);
  if (!s) return gelisme();
  const kel = (r, i, t, w) => `<button type="button" class="k${M.taniyor(d, w) ? ' bil' : ''}" data-is="kelime" data-r="${r}" data-i="${i}">${t}</button>`;
  let g = '';
  for (let a = 1; a <= s.ayet; a++) {
    const r = `${no}:${a}`, y = V.ayetler[r], t = y.m.split(' ');
    if (y.b) g += `<p class="besmele" lang="ar" dir="rtl">${t.slice(0, y.b).join(' ')}</p>`;
    g += `<div class="a"><p lang="ar" dir="rtl">${t.map((x, i) => (i < y.b ? '' : (i === t.length - 1 ? '<span class="son">' : '') + (y.w[i] ? kel(r, i, x, y.w[i]) : x))).filter(Boolean).join(' ')} <span class="no">${a}</span></span></p><p>${kac(y.t)}</p></div>`;
  }
  return `<section class="ekran sureEkran">${ust(`${s.ad} suresi`, '#/gelisme')}<div class="sayfa">${baslik()}<p class="aciklama">Tanıdığın kelimeler <strong class="v">renkli</strong>. Anlamı için kelimeye dokun.</p><div class="oku">${g}</div>${no === 114 ? '<p class="not">Kaynak mealde 1. ve 3. ayetin karşılıkları (Rab, ilâh) yer değiştirmiş görünüyor. Metne dokunmadık.</p>' : ''}</div></section>${acik ? kelimeOrtu() : ''}`;
}
function kelimeOrtu() {
  const y = V.ayetler[acik.r], [k, e] = y.w[acik.i].split('+'), c = M.KELIME[k];
  const ekler = e ? e.split(',').map((x) => M.EK[x]) : [];
  return `<aside class="ortu" role="dialog" aria-label="Kelimenin anlamı"><p lang="ar" dir="rtl">${y.m.split(' ')[acik.i]}</p>${c ? `<p class="lit">${kac(c.tr)}</p>` : ''}${ekler.length ? `<ul>${ekler.map((x) => `<li>${ar(x.ar)}<span>${x.anlam}</span></li>`).join('')}</ul>` : ''}<button type="button" class="ikinci" data-is="ortuKapat">Kapat</button></aside>`;
}

// --- günlük arapça
let sesVar = null;
const synth = window.speechSynthesis;
const sesBul = () => { sesVar = synth?.getVoices().find((v) => /^ar\b/i.test(v.lang.replace('_', '-'))) ?? null; };
function gunluk() {
  return `<section class="ekran liste-ekran menulu">${ust('Günlük Arapça', '')}<div class="icerik"><p>Kısa konuşmalar. Birini seç.</p><ul class="satirlar">${GUNLUK.map((g, i) => `<li><a href="#/gunluk/${i + 1}"><b>${g.ad}</b><small>${kac(g.satir[0][1])}</small>${SIMGE.ileri}</a></li>`).join('')}</ul></div></section>${menu(1)}`;
}
function konusma(n) {
  const g = GUNLUK[n - 1];
  if (!g) return gunluk();
  return `<section class="ekran liste-ekran menulu">${ust(g.ad, '#/gunluk')}<div class="icerik"><ol class="konusma">${g.satir.map(([a, t], i) => `<li${sesVar ? '' : ' class="sessiz"'}><p lang="ar" dir="rtl">${a}</p><p>${kac(t)}</p>${sesVar ? `<button type="button" data-is="soyle" data-i="${i}" aria-label="Dinle: ${kac(t)}">${SIMGE.ses}</button>` : ''}</li>`).join('')}</ol></div></section>${menu(1)}`;
}

// --- diğer
let mesaj = '', bekleyen = null;
function diger() {
  const l = (u, a) => `<a href="${u}" target="_blank" rel="noopener">${a}</a>`;
  return `<section class="ekran liste-ekran menulu">${ust('Yedek, ad ve kaynaklar', '#/gelisme')}<div class="icerik">
<div class="yedek"><h2>Yedekle / Geri yükle</h2><p>İlerlemen yalnızca bu telefonda durur. Arada bir yedek al.</p>${mesaj ? `<p class="uyari" role="status">${kac(mesaj)}</p>` : ''}
${bekleyen ? `<p>Yedekte ${M.ozet(bekleyen).sayi} kelime ve ${bekleyen.puan} puan var. Şu anki ilerlemenin yerine geçecek.</p><button type="button" class="ana" data-is="yukleOnay">Yedeği geri yükle</button><button type="button" class="ikinci" data-is="yukleVazgec">Vazgeç</button>` : '<button type="button" class="ana" data-is="yedekle">Yedekle</button><button type="button" class="ana sade" data-is="yukle">Geri yükle</button>'}<input type="file" id="dosya" accept=".json,application/json,text/plain" hidden></div>
<ul class="satirlar"><li><button type="button" data-is="adDegis"><b>Adı ve hitabı değiştir</b><small>${kac(M.hitapla(d) || 'Ad yazılmadı')}</small>${SIMGE.ileri}</button></li></ul>
<div class="metin"><h2>Neler değişti</h2><p><strong>Sürüm ${SURUM}</strong></p><ul><li>Günlük ders: tekrar, 5 yeni kelime, küçük oyun ve bir ayet</li><li>Fâtiha ve Fîl'den Nâs'a kadar 10 kısa sure</li><li>Kur'an'da en sık geçen kelimeler</li><li>30 günlük konuşma kalıbı</li><li>Puanla altınlanan tezhip sayfaları</li></ul></div>
<div class="metin"><h2>Kaynaklar</h2><p>Ayet metni: ${l('https://tanzil.net', 'Tanzil Project')}, Simple 1.1. Metin değiştirilmeden kullanılır.</p><p>Meal: Ali Özek ve diğerleri, ${l('https://quranenc.com/tr/browse/turkish_shahin', 'QuranEnc.com')}, sürüm 1.0.1.</p><p>Kelime kökleri ve geçiş sayıları: ${l('http://corpus.quran.com', 'Quranic Arabic Corpus')} 0.4, Kais Dukes, GNU GPL.</p><p>Kelime anlamları bu mealdeki karşılıklardan çıkarıldı. Günlük konuşmalar bu uygulama için yazıldı.</p><p>Yazı tipleri: Amiri, Literata, Atkinson Hyperlegible Next (SIL Open Font License).</p></div>
</div></section>${menu(0)}`;
}
async function yedekle() {
  const ad = `kuran-arapcasi-yedek-${bugun()}.json`, dosya = new File([M.yedekYaz(d)], ad, { type: 'application/json' });
  try {
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [dosya] })) { await navigator.share({ files: [dosya], title: 'Yedek' }); mesaj = 'Yedek hazırlandı.'; return ciz(); }
  } catch (h) { if (h.name === 'AbortError') return; }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(dosya), download: ad });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
  mesaj = 'Yedek dosyası indirilenler klasörüne kaydedildi.'; ciz();
}

// --- yönlendirme
const git = (h) => { if (location.hash === h || (h === '#/' && !location.hash)) ciz(true); else location.hash = h; };
let sonYol = '', cizilenGun = '';
function ciz(basa) {
  boyUygula();
  const yol = location.hash.slice(2), [bir, iki] = yol.split('/');
  if (yol !== sonYol) { acik = null; mesaj = ''; bekleyen = null; synth?.cancel(); if (sonYol === 'ders') sonOzet = null; }
  const y = scrollY, ayni = yol === sonYol && !basa;
  const ekran = !d.hazir ? ilkAcilis() : bir === 'ders' ? dersEkrani() : bir === 'gelisme' ? gelisme() : bir === 'sure' ? sure(+iki) : bir === 'gunluk' ? (iki ? konusma(+iki) : gunluk()) : bir === 'diger' ? diger() : giris();
  app.innerHTML = (kayitVar ? '' : '<p class="uyari" role="alert" style="padding:.6rem 1rem">Bu tarayıcı ilerlemeyi kaydedemiyor. Özel (gizli) sekmede olabilirsin.</p>') + ekran;
  if (ayni && sabit) app.querySelector('.ekran')?.style.setProperty('animation', 'none');
  if (ayni && sabit) { app.querySelector('.canli')?.classList.remove('canli'); scrollTo(0, y); } else scrollTo(0, 0);
  sabit = false; sonYol = yol; cizilenGun = bugun();
}
let sabit = false; // aynı ekranda küçük değişiklik: yerinde kal, yeniden süzülme
const yerinde = () => { sabit = true; ciz(); };

const IS = {
  boy() { d.boy = (d.boy + 1) % 3; kaydet(); yerinde(); },
  ders: dersBaslat,
  seviye() { adim = 2; sIdx = 0; sBil = []; ciz(true); },
  sBiliyor() { sBil.push(M.SEVIYE[sIdx]); IS.sBilmiyor(); },
  sBilmiyor() { if (++sIdx >= M.SEVIYE.length) kurBitir(); else ciz(true); },
  bitirKur: kurBitir,
  ac() { ac = true; yerinde(); },
  kok() { kokAcik = true; yerinde(); },
  biliyordum() { tekrarCevap(true); },
  bilemedim() { tekrarCevap(false); },
  ogrendim() { M.ogren(d, d.ders.yeni[d.ders.i], M.dersGunu(d.ders, simdi())); ilerle(); },
  ekstraTamam() { if (!d.ekstra.includes(d.ders.ekstra)) d.ekstra.push(d.ders.ekstra); ilerle(); },
  ileri: ilerle,
  bitir: dersBitir,
  tas(el) {
    const { id, yan } = el.dataset;
    if (kilit) return;
    yanlis = null; bilgi = '';
    if (!secim || secim.yan === yan) { secim = secim?.id === id && secim.yan === yan ? null : { id, yan }; return yerinde(); }
    if (secim.id === id) d.ders.tamam.push(id);
    else {
      const a = secim.yan === 'ar' ? secim.id : id;
      yanlis = a; bilgi = `${ar(M.KELIME[a].ar)} kelimesinin anlamı: ${kac(M.kisa(M.KELIME[a]))}.`;
      if (d.kart[a]) M.cevapla(d, a, false, M.dersGunu(d.ders, simdi()));
    }
    secim = null; kaydet(); yerinde();
  },
  sec(el) {
    if (secim) return;
    secim = el.dataset.id;
    const id = d.ders.oyunK[d.ders.i];
    if (secim !== id && d.kart[id]) { M.cevapla(d, id, false, M.dersGunu(d.ders, simdi())); kaydet(); }
    yerinde();
  },
  kelime(el) { acik = { r: el.dataset.r, i: +el.dataset.i }; yerinde(); app.querySelector('.ortu button')?.focus({ preventScroll: true }); },
  ortuKapat() { acik = null; yerinde(); },
  soyle(el) {
    const s = GUNLUK[+location.hash.split('/')[2] - 1].satir[+el.dataset.i][0], u = new SpeechSynthesisUtterance(s);
    u.lang = sesVar.lang; u.voice = sesVar; u.rate = 0.8; synth.cancel(); synth.speak(u);
  },
  yedekle,
  yukle() { app.querySelector('#dosya').click(); },
  yukleOnay() { const boy = d.boy; d = bekleyen; d.boy = boy; d.hazir = true; bekleyen = null; gunuAc(); kaydet(); mesaj = kayitVar ? 'Yedek geri yüklendi.' : 'Yedek kaydedilemedi.'; yerinde(); },
  yukleVazgec() { bekleyen = null; yerinde(); },
  adDegis() { d.hazir = false; adim = 0; adDegisiyor = true; ciz(true); },
};
let adDegisiyor = false;
function tekrarCevap(bildi) {
  const s = d.ders, id = s.tekrar[s.i], gun = M.dersGunu(s, simdi());
  // Günü gelmemiş kelimeyi bilmek aralığı uzatmaz; bilememek başa alır
  if (!bildi || (d.kart[id]?.g ?? gun) <= gun) M.cevapla(d, id, bildi, gun);
  ilerle();
}
app.addEventListener('click', (e) => { const el = e.target.closest('[data-is]'); if (el && !el.disabled) IS[el.dataset.is]?.(el); });
app.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  d.ad = String(f.get('ad') ?? '').trim(); d.hitap = f.get('hitap') ?? '';
  if (adDegisiyor) { adDegisiyor = false; d.hazir = true; kaydet(); return ciz(true); }
  adim = 1; kaydet(); ciz(true);
});
app.addEventListener('change', async (e) => {
  if (e.target.id !== 'dosya' || !e.target.files[0]) return;
  try { bekleyen = M.yedekOku(await e.target.files[0].text()); mesaj = ''; } catch (h) { mesaj = h.message; }
  yerinde();
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && acik) IS.ortuKapat(); });
addEventListener('hashchange', () => { temizEkran(); if (!location.hash.startsWith('#/ders')) sonOzet = null; ciz(true); });
// Gece yarısı geçince veya uygulamaya geri dönünce gün yenilenir
const gunKontrol = () => { if (document.visibilityState !== 'visible' || !d.hazir || cizilenGun === bugun()) return; gunuAc(); if (!location.hash.startsWith('#/ders')) ciz(); };
document.addEventListener('visibilitychange', gunKontrol);
setInterval(gunKontrol, 30000);
sesBul();
synth?.addEventListener?.('voiceschanged', () => { const once = !!sesVar; sesBul(); if (!!sesVar !== once && location.hash.startsWith('#/gunluk/')) yerinde(); });
gunuAc();
ciz();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
{
// sayaç: yalnızca "+1" gönderir. Kimlik, çerez, kayıt ya da cihaz bilgisi yollanmaz; cihazda sadece son sayılan gün tutulur.
const say=ilk=>{if(!location.hostname.endsWith('.github.io')||navigator.webdriver)return;const g=new Date(Date.now()+108e5).toISOString().slice(0,10),yolla=k=>fetch(`https://abacus.jasoncameron.dev/hit/kuran-arapcasi-web/${k}-${g}`,{mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'}).catch(()=>{});
 let yeni=true;try{yeni=localStorage.getItem('kuran-sayac')!==g;localStorage.setItem('kuran-sayac',g)}catch{}if(ilk||yeni)yolla('giris');if(yeni)yolla('cihaz')};
say(true);document.addEventListener('visibilitychange',()=>{if(!document.hidden)say(false)});
}
