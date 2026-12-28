# Kur'an Arapçası

Kur'an'ı okuyan ama anlamını kısmen bilenler için, günde yaklaşık 10 dakikalık kelime dersi. Telefonda çalışır, internetsiz açılır. Üyelik ve sunucu yoktur; ilerleme yalnızca telefonda durur.

Sürüm 1.0

## Kaynaklar

- **Ayet metni:** Tanzil Quran Text (Simple 1.1), © Tanzil Project, https://tanzil.net, CC BY 3.0. Metin değiştirilmeden kullanılır.
- **Meal:** Ali Özek ve diğerleri, https://quranenc.com (turkish_shahin, sürüm 1.0.1). Değiştirilmeden kullanılır.
- **Kök, kelime çözümlemesi ve geçiş sayısı:** Quranic Arabic Corpus 0.4, © 2011 Kais Dukes, GNU GPL, http://corpus.quran.com. Dosya https://github.com/q-ran/quran deposundaki kopyadan aynen alındı; lisans metni dosyanın başındadır.
- **Kelime anlamları:** Mealdeki karşılıklardan çıkarıldı. Her birinin dayandığı ayet `kontrol/kelimeler.csv` içindedir.
- **Günlük konuşmalar:** Bu uygulama için yazıldı, `kontrol/gunluk.csv`.
- **Yazı tipleri:** Amiri, Literata, Atkinson Hyperlegible Next. SIL Open Font License, metinleri `fonts/` içindedir.

## Geliştirme

- `python3 tools/uret.py`: `kaynak/` ve `tools/*.txt` dosyalarından `js/veri.js` ile kontrol tablosunu üretir.
- `npm test`: ayetleri ve mealleri kaynaklarla karakter karakter karşılaştırır, ders kurallarını dener.
- Yayınlarken `sw.js` içindeki sürümü artırın.

Yayınlanan sürüm, günlük açılış sayısını kişisel veri göndermeden, anonim olarak sayar.
