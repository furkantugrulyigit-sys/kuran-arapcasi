// kontrol/gunluk.csv dosyasını üretir: node tools/gunluk-tablo.mjs
import { writeFileSync } from 'node:fs';
import G from '../js/gunluk.js';
const h = (s) => `"${s.replaceAll('"', '""')}"`;
const s = [['Konu', 'Arapça', 'Türkçe', 'Doğru mu?', 'Düzeltme'], ...G.flatMap((g) => g.satir.map(([a, t]) => [g.ad, a, t, '', '']))];
writeFileSync(new URL('../kontrol/gunluk.csv', import.meta.url), '\ufeff' + s.map((x) => x.map(h).join(';')).join('\r\n') + '\r\n');
