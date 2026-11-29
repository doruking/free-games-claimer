// GEÇİCİ tanı betiği: GOG katalog yanıtlarının gerçek yapısını özetler. İşi bitince silinecek.
import { writeFile } from 'node:fs/promises';
const UA = 'Mozilla/5.0 (X11; Linux x86_64; rv:130.0) Gecko/20100101 Firefox/130.0';
const out = [];
const log = (...a) => out.push(a.join(' '));
const base = 'https://catalog.gog.com/v1/catalog?limit=48&page=1&countryCode=TR&locale=en-US&currencyCode=USD';
const tests = [
  ['mevcut sorgu (indirimli + fiyat 0)', `${base}&order=desc%3Atrending&productType=in%3Agame%2Cpack&price=between%3A0%2C0&discounted=eq%3Atrue`],
  ['indirimli, en ucuzdan', `${base}&order=asc%3Aprice&productType=in%3Agame%2Cpack&discounted=eq%3Atrue`],
  ['fiyat 0 (indirimsiz dahil)', `${base}&order=desc%3Atrending&productType=in%3Agame%2Cpack&price=between%3A0%2C0`],
];
for (const [name, url] of tests) {
  try {
    const r = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/json' } });
    const j = await r.json();
    const ps = j.products ?? [];
    log(`\nGOG [${name}] HTTP ${r.status} productCount=${j.productCount} dönen=${ps.length} alanlar=${Object.keys(j).join(',')}`);
    if (ps[0]) log('   ürün alanları:', Object.keys(ps[0]).join(','), '\n   ilk ürün fiyat:', JSON.stringify(ps[0].price).slice(0, 400));
    for (const p of ps.slice(0, 10)) log('   -', p.id, '|', p.title, '|', JSON.stringify(p.price?.final ?? p.price?.finalMoney), '| base', JSON.stringify(p.price?.base ?? p.price?.baseMoney), '| indirim', p.price?.discount ?? '?');
  } catch (e) { log(`GOG [${name}] HATA: ${e.message}`); }
}
// Ana sayfada "giveaway" var mı?
try {
  const r = await fetch('https://www.gog.com/en', { headers: { 'user-agent': UA, 'accept-language': 'en-US,en;q=0.9' } });
  const h = await r.text();
  const m = [...h.matchAll(/giveaway/gi)];
  log(`\nGOG ana sayfa HTTP ${r.status}, uzunluk ${h.length}, "giveaway" geçen yer: ${m.length}`);
  for (const x of m.slice(0, 3)) log('   ...', h.slice(Math.max(0, x.index - 200), x.index + 250).replace(/\s+/g, ' '));
} catch (e) { log('GOG ana sayfa HATA: ' + e.message); }
await writeFile('free-games/debug.txt', out.join('\n') + '\n');
console.log(out.join('\n'));
