// GEÇİCİ tanı betiği: GOG giveaway bölümünün metni ve sınıf adları. İşi bitince silinecek.
import { writeFile } from 'node:fs/promises';
const UA = 'Mozilla/5.0 (X11; Linux x86_64; rv:130.0) Gecko/20100101 Firefox/130.0';
const out = [];
const log = (...a) => out.push(a.join(' '));
try {
  const r = await fetch('https://www.gog.com/en', { headers: { 'user-agent': UA, 'accept-language': 'en-US,en;q=0.9' } });
  const h = (await r.text()).replace(/<style[\s\S]*?<\/style>/g, '');
  const start = h.indexOf('id="giveaway"');
  log('başlangıç', start);
  // Bölümün sonu: sonraki üst düzey bölüm (id="...") ya da 12000 karakter
  const rest = h.slice(start);
  const nextSection = rest.slice(60).search(/<div[^>]*selenium-id="[a-zA-Z]*Section"/);
  const section = rest.slice(0, nextSection > 0 ? nextSection + 60 : 12000);
  log('bölüm uzunluğu', section.length);
  log('sınıf adları:', [...new Set([...section.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)))].filter((c) => /giveaway|title|timer|count|claim|free|button|price/i.test(c)).join(' '));
  log('selenium-id değerleri:', [...new Set([...section.matchAll(/selenium-id="([^"]+)"/g)].map((m) => m[1]))].join(' '));
  const clean = section.replace(/<picture[\s\S]*?<\/picture>/g, ' ').replace(/<script[\s\S]*?<\/script>/g, ' ');
  log('\n--- resim ve script çıkarılmış ham HTML (ilk 2800):\n' + clean.replace(/\s+/g, ' ').replace(/ _ngcontent-[\w-]+=""/g, '').replace(/ _nghost-[\w-]+=""/g, '').slice(0, 2800));
  log('\n--- düz metin:\n' + clean.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 700));
  log('\n--- bölümdeki tüm bağlantılar:', [...section.matchAll(/href="([^"]+)"/g)].map((m) => m[1]).slice(0, 12).join(' | '));
  log('--- img alt:', [...section.matchAll(/alt="([^"]*)"/g)].map((m) => m[1]).slice(0, 5).join(' | '));
} catch (e) { log('HATA: ' + e.message); }
await writeFile('free-games/debug.txt', out.join('\n') + '\n');
console.log(out.join('\n'));
