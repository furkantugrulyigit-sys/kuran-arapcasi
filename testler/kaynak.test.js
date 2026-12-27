// Uygulamadaki ayetler ve mealler kaynak dosyalarla karakter karakter aynı mı?
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import V from '../js/veri.js';
import GUNLUK from '../js/gunluk.js';
const oku = (y) => readFileSync(new URL('../kaynak/' + y, import.meta.url), 'utf8');
const tanzil = Object.fromEntries(oku('tanzil-simple-1.1.txt').split('\n').map((l) => l.replace(/\r$/, '').split('|')).filter((p) => p.length === 3).map(([s, a, m]) => [`${s}:${a}`, m]));
const meal = {};
for (const m of oku('turkish_shahin_v1.0.1.csv').matchAll(/^\d+,(\d+),(\d+),"((?:[^"]|"")*)"/gm)) meal[`${m[1]}:${m[2]}`] = m[3].replaceAll('""', '"');

test('kaynak dosyalar değişmemiş', () => {
  const ozet = JSON.parse(oku('ozet.json'));
  for (const [y, h] of Object.entries(ozet)) assert.equal(createHash('sha256').update(readFileSync(new URL('../kaynak/' + y, import.meta.url))).digest('hex'), h, y);
});
test('kaynaklar eksiksiz', () => { assert.equal(Object.keys(tanzil).length, 6236); assert.equal(Object.keys(meal).length, 6236); });
test('her ayet Tanzil ile, her meal QuranEnc ile birebir aynı', () => {
  const r = Object.keys(V.ayetler); assert.ok(r.length > 100);
  for (const x of r) { assert.equal(V.ayetler[x].m, tanzil[x], x); assert.equal(V.ayetler[x].t, meal[x], x); assert.equal(V.ayetler[x].m.split(' ').length, V.ayetler[x].w.length, x); }
});
test('surelerin bütün ayetleri var', () => { for (const s of V.sureler) { assert.equal(Object.keys(tanzil).filter((x) => x.startsWith(s.no + ':')).length, s.ayet); for (let a = 1; a <= s.ayet; a++) assert.ok(V.ayetler[`${s.no}:${a}`]); } });
test('her anlamın dayandığı ifade mealde geçiyor', () => { for (const k of [...V.kelimeler, ...V.ekler, ...V.tanidik]) assert.ok(meal[k.ayet].includes(k.ifade), k.id); });
test("ek almış haller Kur'an'da o ayette geçiyor", () => { for (const k of V.kelimeler) for (const [a, , , r] of k.form ?? []) assert.ok(tanzil[r].includes(a), k.id + ' ' + a); });
test('geçiş sayıları corpus ile aynı', () => {
  const satir = oku('quranic-corpus-morphology-0.4.txt').split('\n').filter((l) => l[0] === '(');
  assert.equal(new Set(satir.map((l) => l.split('\t')[0].split(':').slice(0, 3).join(':'))).size, V.toplam);
  const say = (lem) => satir.filter((l) => l.includes('STEM') && l.includes(`LEM:${lem}|`)).length;
  for (const [id, lem] of [['rab', 'rab~'], ['yevm', 'yawom'], ['kitab', 'kita`b'], ['kale', 'qaAla']]) assert.equal(V.kelimeler.find((k) => k.id === id).say, say(lem), id);
});
test('günlük kalıp sayısı 30', () => assert.equal(GUNLUK.flatMap((g) => g.satir).length, 30));
