"""kaynak/ + tools/*.txt -> js/veri.js ve kontrol/kelimeler.csv
Ayet, meal, kök ve geçiş sayısı yalnızca kaynak dosyalardan gelir. Mealde bulunmayan ifade hata verir."""
import collections, csv, json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
yol = lambda *p: os.path.join(R, *p)
BW = {"'":'ء','>':'أ','&':'ؤ','<':'إ','}':'ئ','A':'ا','b':'ب','p':'ة','t':'ت','v':'ث','j':'ج','H':'ح','x':'خ','d':'د','*':'ذ','r':'ر','z':'ز','s':'س','$':'ش','S':'ص','D':'ض','T':'ط','Z':'ظ','E':'ع','g':'غ','f':'ف','q':'ق','k':'ك','l':'ل','m':'م','n':'ن','h':'ه','w':'و','Y':'ى','y':'ي','F':'ً','N':'ٌ','K':'ٍ','a':'َ','u':'ُ','i':'ِ','~':'ّ','o':'ْ','^':'ٓ','#':'ٔ','`':'ٰ','{':'ا'}
hata = []
# --- kaynaklar
W = collections.OrderedDict()
for l in open(yol('kaynak/quranic-corpus-morphology-0.4.txt'), encoding='utf8'):
    if l.startswith('('):
        loc, f, t, feat = l.rstrip('\n').split('\t')
        s, a, x, g = map(int, loc[1:-1].split(':'))
        W.setdefault((s, a, x), []).append((f, t, feat))
S = {}
for l in open(yol('kaynak/tanzil-simple-1.1.txt'), encoding='utf8'):
    p = l.rstrip('\n').split('|')
    if len(p) == 3: S[int(p[0]), int(p[1])] = p[2]
M = {}
for r in csv.reader(open(yol('kaynak/turkish_shahin_v1.0.1.csv'), encoding='utf8')):
    if len(r) >= 4 and r[0].isdigit(): M[int(r[1]), int(r[2])] = r[3]
N = collections.Counter(k[:2] for k in W)
def al(seg, ad):
    m = re.search(ad + r':([^|]+)', seg[2]); return m and m[1]
def govde(k): return next((s for s in W[k] if 'STEM' in s[2]), None)
sade = lambda q: re.sub(r'^([^aiuo])~', r'\1', q)  # vasıl şeddesi: m~u'min = mu'min
def anahtar(k):
    s = govde(k); return sade(al(s, 'LEM') or '?' + s[0]) + '/' + s[1]
AYRI = re.compile(r'^\?(huwa|hiya|>anaA|>anta|>anti|>antum|naHonu|humaA)')
def ekZamiri(k):
    """li+hum gibi: gövdesi, edata bitişik zamir olan kelime"""
    s = govde(k); segs = W[k]; i = segs.index(s)
    return s[1] == 'PRON' and not al(s, 'LEM') and not AYRI.match('?' + s[0]) and i > 0 and segs[i-1][1] == 'P'
kisi = lambda feat: (re.search(r'(?:PRON:|\|)([123](?:[MF])?[SDP])\b', feat) or [None, None])[1]
harf = lambda t: re.sub('[^\u0621-\u064a]', '', t)
def tokenlar(k):
    """Tanzil Simple kelimeleri -> corpus kelime no (0: baştaki besmele)"""
    ts = S[k].split(); pre = 4 if k[1] == 1 and k[0] not in (1, 9) else 0
    out = []; n = c = 0; birlesik = False
    for t in ts:
        if not harf(t): out.append((t, None)); continue
        c += 1
        if c <= pre: out.append((t, 0)); continue
        if not birlesik: n += 1
        out.append((t, n)); birlesik = harf(t) in ('يا', 'ويا')
    return out if n == N[k] else None
def satirlar(ad):
    for l in open(yol('tools', ad), encoding='utf8'):
        if l.strip() and not l.startswith('#'): yield [x.strip() for x in l.rstrip('\n').split(' | ')]
ref = lambda r: tuple(map(int, r.split(':')))
# --- sayımlar
sayac = collections.Counter(anahtar(k) for k in W if not ekZamiri(k))
yerler = collections.defaultdict(list)
for k in W:
    if not ekZamiri(k): yerler[anahtar(k)].append(k)
kokSay = collections.Counter(al(govde(k), 'ROOT') for k in W)
# --- ekler
EK = []; onEk = {}; sonEk = {}
for id_, tur, suz, ar, anlam, cumle, kn in satirlar('ekler.txt'):
    a, ifade = kn.split('=')
    EK.append(dict(id=id_, tur=tur, ar=ar, anlam=anlam, cumle=cumle, ayet=a, ifade=ifade))
    for f in suz.split(','): (onEk if tur == 'on' else sonEk)[f] = id_
sonEk['3MD'] = sonEk.get('3MD')
def ekleri(k):
    o = []
    for f, t, feat in W[k]:
        p = feat.split('|')
        if p[0] == 'PREFIX' and p[1] in onEk: o.append(onEk[p[1]])
        elif 'SUFFIX' in p[0] or (ekZamiri(k) and 'STEM' in p[0]):
            z = sonEk.get(kisi(feat))
            # fiilin öznesi olan ekler (-tu, -û) bu listedeki ekler değildir
            if z and re.search({'hu': 'h', 'ha': 'h', 'hum': 'h', 'ke': 'k', 'kum': 'k', 'na': 'n', 'i': 'y|Y'}[z], f): o.append(z)
    return o
# --- kelimeler
def goster(lem):
    l = re.sub(r'^(.)~', r'\1', lem)
    l = l.replace("'aA", 'آ').replace('A^', 'آ' if l.startswith('A^') else 'ا')
    if not re.search(r'r~?aHoma`n|<ila`h|ha`\*aA|\*a`lik|>uwla`', lem): l = re.sub(r'Y`', 'ى\u0670', l); l = re.sub('a`', 'aA', l)
    l = l.replace('Y`', 'ى\u0670').replace('w`p', 'اة').replace('a`', 'aـ`').replace('^', '')
    y = ''.join(BW.get(c, c) for c in l)
    return re.sub('\u0649(?=\u0652)|(?<=\u0650)\u0649', '\u064a', y)
# Sözlük biçiminin sonu okunur olsun diye; hepsi aşağıda Tanzil metninde aranır
OZEL = {'allah': 'اللَّه', 'auzu': 'أَعُوذُ', 'imrae': 'امْرَأَة', 'raa': 'رَأَىٰ', 'inne': 'إِنَّ', 'enne': 'أَنَّ', 'summe': 'ثُمَّ', 'lealle': 'لَعَلَّ', 'lem': 'لَمْ', 'min': 'مِنْ', 'an': 'عَنْ', 'men': 'مَنْ', 'in': 'إِنْ', 'en': 'أَنْ', 'kad': 'قَدْ', 'ev': 'أَوْ', 'lev': 'لَوْ', 'bel': 'بَلْ', 'em': 'أَمْ', 'iz': 'إِذْ', 'inde': 'عِندَ', 'mea': 'مَعَ', 'beyne': 'بَيْنَ', 'keyfe': 'كَيْفَ', 'zalike': 'ذَٰلِكَ', 'ulaike': 'أُولَـٰئِكَ', 'eb': 'أَب', 'nahare': 'انْحَرْ', 'ene': 'أَنَا', 'cinne': 'جِنَّة', 'ilaf': 'إِيلَاف'}
KEL = []; kartNo = {}
for id_, anah, anlam, kn in satirlar('kelimeler.txt'):
    keys = list(dict.fromkeys(sade(q) for q in anah.split(','))); kn = [x.split('=') for x in kn.split(';')]
    kullan = [q for q in keys if sayac[q]]
    if not kullan: hata.append(f'{id_}: corpusta yok {anah} yakın: ' + str([q for q in sayac if q[:4] == anah[:4]][:9]))
    for q in keys:
        if q in kartNo: hata.append(f'çift anahtar {q}')
        kartNo[q] = id_
    for a, ifade in kn:
        if ifade not in M[ref(a)]: hata.append(f'{id_} {a}: "{ifade}" mealde yok -> {M[ref(a)]}')
        if not any(anahtar(k) in keys for k in W if k[:2] == ref(a) ): hata.append(f'{id_}: kelime {a} ayetinde yok')
    kokler = [al(govde(yerler[q][0]), 'ROOT') for q in kullan]
    kok = next((r for r in kokler if r), None)
    KEL.append(dict(id=id_, keys=keys, ar=goster(keys[0].split('/')[0].lstrip('?')), anlam=anlam, ayet=kn[0][0], ifade=kn[0][1], kanit=kn, say=sum(sayac[q] for q in keys), kok=kok))
byId = {k['id']: k for k in KEL}
# gösterim: işaretçi/zamir ve lafzın yazımı Tanzil'deki yalın geçişten; fiil sözlük biçimi corpus lemmasından
SADE = {'istean': None}
tok = {}
def tk(k):
    if k not in tok: tok[k] = tokenlar(k)
    return tok[k]
def metin(k): return ' '.join(t for t, n in tk(k[:2]) or [] if n == k[2])
# --- ek almış halleri: yalnızca Kur'an'da birebir geçen biçimler
OZ = {'NOM': 0, 'ACC': 1, 'GEN': 2}
for sat in satirlar('formlar.txt'):
    k = byId[sat[0]]; k['form'] = []
    for p in sat[1:]:
        z, tr = p.split('='); ad = []
        for q in k['keys']:
            for y in yerler[q]:
                segs = W[y]
                if len(segs) == 2 and 'STEM' in segs[0][2] and 'SUFFIX' in segs[1][2] and kisi(segs[1][2]) == z and not re.search(r'\|(FP|MP|MD|FD|P)\b', segs[0][2]):
                    m = metin(y)
                    if not m or re.match('.\u0651', m) or m.endswith('يَهْ'): continue
                    ad.append((next((v for c, v in OZ.items() if c in segs[0][2]), 3), y, re.sub('[\u06d6-\u06ed]', '', m)))
        if not ad: hata.append(f'{sat[0]}: {z} biçimi yok'); continue
        c = min(ad); g, e = tr.split('+'); k['form'].append([c[2], g, e, '%d:%d' % c[1][:2]])
# --- ayetler
SURE = [(1,'Fâtiha'),(105,'Fîl'),(106,'Kureyş'),(107,'Mâûn'),(108,'Kevser'),(109,'Kâfirûn'),(110,'Nasr'),(111,'Tebbet'),(112,'İhlâs'),(113,'Felak'),(114,'Nâs')]
AY = {}
def ayet(r, tam=False):
    k = ref(r)
    if r in AY: return
    w = []
    for i, (t, n) in enumerate(tk(k)):
        if n is None: w.append(''); continue
        y = (1, 1, i + 1) if n == 0 else k + (n,)
        ks = '' if ekZamiri(y) else kartNo.get(anahtar(y), '')
        es = ekleri(y)
        if harf(t) in ('يا', 'ويا'): ks, es = '', ['ya']
        elif 'ya' in es: es.remove('ya')
        if tam and not ks and not es: hata.append(f'{r} {t}: kart yok {anahtar(y)}')
        w.append(ks + ('+' + ','.join(es) if es else ''))
    AY[r] = dict(m=S[k], t=M[k], w=w, b=4 if k[1] == 1 and k[0] not in (1, 9) else 0)
for s, _ in SURE:
    for a in range(1, max(x[1] for x in S if x[0] == s) + 1): ayet(f'{s}:{a}', True)
for k in KEL:
    ayet(k['ayet'])
    if k['id'] not in [w.split('+')[0] for w in AY[k['ayet']]['w'][AY[k['ayet']]['b']:]]: hata.append(f"{k['id']}: {k['ayet']} içinde işaretlenmedi")
for e in EK:
    ayet(e['ayet'])
    if e['ifade'] not in M[ref(e['ayet'])]: hata.append(f"ek {e['id']}: ifade yok: {M[ref(e['ayet'])]}")
    if not any(e['id'] in (w.split('+') + [''])[1].split(',') for w in AY[e['ayet']]['w'][AY[e['ayet']]['b']:]): hata.append(f"ek {e['id']}: {e['ayet']} içinde yok {AY[e['ayet']]['w']}")
    e['say'] = sum(e['id'] in ekleri(k) for k in W)
    # tek başına kelime sayılan (lehum gibi) geçişler: yüzde hesabına girer
    e['kel'] = sum(1 for k in W if ekZamiri(k) and sonEk.get(kisi(govde(k)[2])) == e['id'])
TAN = []
for ad, q, akla, burada, kn in satirlar('tanidik.txt'):
    q = sade(q)
    a, ifade = kn.split('=')
    ys = [y for y in yerler[q] if y[:2] == ref(a)]
    if not ys: hata.append(f'tanıdık {ad}: {a} içinde yok'); continue
    if ifade not in M[ref(a)]: hata.append(f'tanıdık {ad}: ifade yok {M[ref(a)]}')
    ayet(a); TAN.append(dict(id=ad, ar=goster(q.split('/')[0]), akla=akla, burada=burada, ayet=a, ifade=ifade, i=[i for i, (t, n) in enumerate(tk(ref(a))) if n in [y[2] for y in ys]]))
# --- sıra: Fâtiha, kısa sureler, sonra sıklık
sira = []
for s in (1, 112, 113, 114, 108, 110, 109, 111, 107, 106, 105):
    for r in [r for r in AY if r.startswith(f'{s}:')]:
        for w in AY[r]['w'][AY[r]['b']:]:
            c = w.split('+')[0]
            if c and c not in sira: sira.append(c)
sureKart = len(sira)
sira += sorted((k['id'] for k in KEL if k['id'] not in sira), key=lambda i: -byId[i]['say'])
# --- en sık 100 kelime kapsanıyor mu
kapsam = [(q, n) for q, n in sayac.most_common(100) if q not in kartNo]
if kapsam: hata.append(f'ilk 100 içinde eksik: {kapsam}')
for q in OZEL: byId[q]['ar'] = OZEL[q]
byId['istean']['ar'] = metin((1, 5, 4))
for x in KEL + TAN: x['ar'] = re.sub('([\u064b-\u0650])\u0651', '\u0651\\1', x['ar'])  # Tanzil sırası: önce şedde
# okuyuşta kaynaşmadan gelen ilk harf şeddesi (er-Rahmân, me'kûl) yazılış farkı sayılmaz
TUM = re.sub('(ال.|(?<= ).)\u0651', r'\1', '\n'.join(S.values())) + '\n'.join(S.values())
for k in KEL:
    if k['ar'] not in TUM: hata.append(f"yazılış Tanzil'de geçmiyor: {k['id']} {k['ar']}")
for t in TAN:
    if t['ar'] not in TUM: hata.append(f"yazılış Tanzil'de geçmiyor: {t['id']} {t['ar']}")
kokYaz = lambda r: ' '.join('أ' if c == 'A' else BW[c] for c in r)  # corpus kökte hemzeyi A yazar
aile = collections.defaultdict(list)
for k in KEL:
    if k['kok']: aile[k['kok']].append(k['id'])
cik = []
for i in sira:
    k = byId[i]; d = dict(id=i, ar=k['ar'], tr=k['anlam'], say=k['say'], ayet=k['ayet'], ifade=k['ifade'])
    if k['kok']: d['kok'] = kokYaz(k['kok']); d['kokSay'] = kokSay[k['kok']]; d['aile'] = [x for x in aile[k['kok']] if x != i]
    if k.get('form'): d['form'] = k['form']
    cik.append(d)
if hata: print('\n'.join(hata)); sys.exit(1)
veri = dict(toplam=len(W), sureKart=sureKart, kelimeler=cik, ekler=[{a: b for a, b in e.items()} for e in EK], tanidik=TAN, ayetler=AY, sureler=[dict(no=s, ad=a, ayet=sum(1 for r in AY if r.startswith(f'{s}:') and ref(r) in S)) for s, a in SURE])
for s in veri['sureler']: s['ayet'] = max(x[1] for x in S if x[0] == s['no'])
bas = '''// tools/uret.py tarafından üretildi, elle değiştirmeyin.
// Ayet metni: Tanzil Quran Text (Simple, Version 1.1), Copyright (C) 2007-2026 Tanzil Project, CC BY 3.0, https://tanzil.net
// Kök, kelime türü ve sayılar: Quranic Arabic Corpus 0.4, Copyright (C) 2011 Kais Dukes, GNU GPL, http://corpus.quran.com
// Meal: Ali Özek ve diğerleri, QuranEnc.com, turkish_shahin v1.0.1, https://quranenc.com
'''
os.makedirs(yol('js'), exist_ok=True); os.makedirs(yol('kontrol'), exist_ok=True)
open(yol('js/veri.js'), 'w', encoding='utf8').write(bas + 'export default ' + json.dumps(veri, ensure_ascii=False, separators=(',', ':')) + ';\n')
with open(yol('kontrol/kelimeler.csv'), 'w', encoding='utf-8-sig', newline='') as f:
    c = csv.writer(f, delimiter=';'); c.writerow(['Sıra','Kelime','Verilen anlam','Kök',"Kur'an'da geçiş",'Dayandığı ayetler ve mealdeki ifade','Ek almış halleri','Doğru mu?','Düzeltme'])
    for n, i in enumerate(sira, 1):
        k = byId[i]; c.writerow([n, k['ar'], k['anlam'], kokYaz(k['kok'] or ''), k['say'], ' / '.join(f'{a}: "{b}"' for a, b in k['kanit']), ' / '.join(f'{a} = {g}{e}' for a, g, e, _ in k.get('form', [])), '', ''])
    for e in EK: c.writerow(['ek', e['ar'], e['anlam'], '', e['say'], f"{e['ayet']}: \"{e['ifade']}\"", e['cumle'], '', ''])
    for t in TAN: c.writerow(['tanıdık', t['ar'], f"Türkçede: {t['akla']} / Ayette: {t['burada']}", '', '', f"{t['ayet']}: \"{t['ifade']}\"", '', '', ''])
bil = sum(k['say'] for k in KEL) + sum(e['kel'] for e in EK)
print(len(sira), 'kelime,', sureKart, 'tanesi sureler;', len(EK), 'ek; kapsam %', round(100 * bil / len(W), 1), '; ayet', len(AY))
print(' '.join(byId[i]['ar'] + '=' + i for i in sira))
for k in KEL:
    if k.get('form'): print(k['id'], k['form'])
