// GEÇİCİ tanı betiği: GOG ana sayfasındaki giveaway bölümünün gerçek yapısı. İşi bitince silinecek.
import { writeFile } from 'node:fs/promises';
const UA = 'Mozilla/5.0 (X11; Linux x86_64; rv:130.0) Gecko/20100101 Firefox/130.0';
const out = [];
const log = (...a) => out.push(a.join(' '));
const strip = (t) => t.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
try {
  const r = await fetch('https://www.gog.com/en', { headers: { 'user-agent': UA, 'accept-language': 'en-US,en;q=0.9' } });
  const h = await r.text();
  const noStyle = h.replace(/<style[\s\S]*?<\/style>/g, '');
  log(`HTTP ${r.status}, uzunluk ${h.length}, stilsiz ${noStyle.length}`);
  const tags = [...noStyle.matchAll(/<[a-z][^>]*giveaway[^>]*>/gi)];
  log(`giveaway içeren etiket: ${tags.length}`);
  for (const t of tags.slice(0, 8)) log('   etiket:', t[0].slice(0, 260));
  const first = tags[0];
  if (first) {
    const i = noStyle.indexOf(first[0]);
    log('\n--- ilk etiketten sonraki 2500 karakter (ham):\n' + noStyle.slice(i, i + 2500).replace(/\s+/g, ' '));
    log('\n--- aynı bölgenin metni:\n' + strip(noStyle.slice(i, i + 6000)).slice(0, 700));
  }
  const links = [...noStyle.matchAll(/href="([^"]*\/game\/[^"]*)"/g)].map((m) => m[1]);
  log('\n/game/ bağlantı sayısı:', links.length, '(ilk 10):', [...new Set(links)].slice(0, 10).join(' | '));
  const jsonLd = [...noStyle.matchAll(/giveaway[^<]{0,300}/gi)].slice(0, 6).map((m) => m[0].replace(/\s+/g, ' ').slice(0, 200));
  log('\n"giveaway" geçen metin parçaları:'); jsonLd.forEach((x) => log('   ', x));
} catch (e) { log('HATA: ' + e.message); }
await writeFile('free-games/debug.txt', out.join('\n') + '\n');
console.log(out.join('\n'));
