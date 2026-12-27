import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../js/mantik.js';
import V from '../js/veri.js';
const t = (g, s = 9) => new Date(...g.split('-').map((x, i) => (i === 1 ? x - 1 : +x)), s);

test('tekrar aralıkları 1, 3, 7, 14, 30; bilinmeyen ertesi gün', () => {
  const d = M.bos(); let g = '2027-01-01';
  M.ogren(d, 'rab', g); const ara = [];
  for (let i = 0; i < 5; i++) { ara.push(M.gunNo(d.kart.rab.g) - M.gunNo(g)); g = d.kart.rab.g; M.cevapla(d, 'rab', true, g); }
  assert.deepEqual(ara, [1, 3, 7, 14, 30]);
  M.cevapla(d, 'rab', false, g); assert.equal(d.kart.rab.g, M.gunEkle(g, 1));
});
test('puanlar günde bir kez; saat geri alınsa da tekrar verilmez', () => {
  const d = M.bos();
  assert.equal(M.puanVer(d, '2027-01-02', 'giris'), 5); assert.equal(M.puanVer(d, '2027-01-02', 'giris'), 0);
  M.puanVer(d, '2027-01-01', 'giris'); assert.equal(M.puanVer(d, '2027-01-02', 'giris'), 0); assert.equal(d.puan, 10);
});
test('80 puan bir yaprak, 960 puan bir sayfa', () => {
  assert.deepEqual([79, 80, 959, 960, 1040].map((p) => Object.values(M.cicek(p))), [[0, 0], [0, 1], [0, 11], [1, 0], [1, 1]]);
});
test('gece yarısını geçen ders başladığı günün, daha geç dönülen ders o günün', () => {
  const s = { gun: '2027-01-31' };
  assert.equal(M.dersGunu(s, t('2027-02-01', 0)), '2027-01-31');
  assert.equal(M.dersGunu(s, t('2027-02-01', 8)), '2027-02-01');
  assert.equal(M.dersGunu(s, t('2027-02-05', 1)), '2027-02-05');
});
test('200 günlük kullanım: her ders kurulur, bütün kelimeler girer, gün atlamak bir şey silmez', () => {
  const d = M.bos(); let g = '2027-01-01', oyun = new Set();
  M.SEVIYE.slice(0, 6).forEach((i, n) => M.zatenBiliyor(d, i, g, n));
  for (let n = 0; n < 200; n++) {
    const once = Object.keys(d.kart).length; g = M.gunEkle(g, n % 9 === 8 ? 12 : 1);
    d.ders = M.dersKur(d, t(g)); const s = d.ders; let kor = 0;
    assert.ok(M.temizle(JSON.parse(JSON.stringify(d))).ders, 'yarım ders kayıttan dönmeli');
    while (s.asama !== 'son') {
      assert.ok(++kor < 60);
      if (s.asama === 'tekrar') M.cevapla(d, s.tekrar[s.i], (n + s.i) % 5 > 0, g);
      if (s.asama === 'yeni') { assert.ok(!d.kart[s.yeni[s.i]]); M.ogren(d, s.yeni[s.i], g); }
      if (s.asama === 'ekstra') d.ekstra.push(s.ekstra);
      if (s.asama === 'oyun') { oyun.add(s.oyun); assert.equal(s.oyunK.length, 5); if (s.oyun === 'esle') assert.equal(new Set(M.kisalar(s.oyunK)).size, 5, M.kisalar(s.oyunK).join()); }
      M.sonraki(s);
    }
    d.dersNo++; d.ders = null; assert.ok(Object.keys(d.kart).length >= once);
  }
  assert.equal(Object.keys(d.kart).length, V.kelimeler.length); assert.equal(d.ekstra.length, M.EKSTRA.length); assert.equal(oyun.size, 2);
  const o = M.ozet(d); assert.ok(o.yuzde > 55 && o.yuzde < 65); for (const s of V.sureler) { const x = M.sureDurumu(d, s.no); assert.equal(x.bilinen, x.toplam, s.ad); }
});
test('boşluk sorusu her kelimede üç farklı seçenek, biri doğru', () => {
  for (const k of V.kelimeler) { const q = M.boslukSorusu({ gun: '2027-01-01', oyunK: [k.id], i: 0 }); assert.equal(new Set(q.secenek.map((x) => x.yazi)).size, 3, k.id); assert.equal(q.secenek.filter((x) => x.id === k.id).length, 1); }
});
test('yedek gider gelir; yabancı veya bozuk dosya reddedilir', () => {
  const d = M.bos(); d.ad = 'Örnek'; d.hazir = true; d.puan = 640; M.ogren(d, 'rab', '2027-01-01'); M.puanVer(d, '2027-01-01', 'ders'); d.ders = M.dersKur(d, t('2027-01-02'));
  assert.deepEqual(M.yedekOku(M.yedekYaz(d)), JSON.parse(JSON.stringify(d)));
  for (const b of ['x', '{}', 'null', '{"uygulama":"baska","veri":{"kart":{}}}']) assert.throws(() => M.yedekOku(b));
  for (const b of [null, 5, { kart: { rab: 1 }, ders: { asama: 'x' }, puan: 'a' }]) assert.equal(M.temizle(b).puan, 0);
});
