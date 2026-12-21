// J3 Spirits catalogue — data from j3spirits.com (WooCommerce store, Dec 2026) and J3's labels.
// Each product groups its sizes; every variant is one SKU (18 in total).
//
// LEGAL (ZZUZIS 15, pregled 12. 12. 2026): every drink here except Lemon Crown Limonce (14,5 % vol.) is above
// 15 % vol., so nothing on these pages may advertise it. Limonce is described by label facts only too, and is
// never called a "liker" (that name starts at 15 % vol., Uredba 2019/787). Product texts are label facts only: name, legal type, volume, % vol., producer, origin,
// contents of a set. No taste notes, no serving tips, no "gift" or lifestyle copy. Where a fact is not on a
// label we have (allergens, for example), the field is null and the page says the producer will confirm it.
// Open items for J3 are listed in ZA-POTRDITEV.md.

export const CATEGORIES = [
  {
    id: 'gin', no: '01', name: 'Gin',
    title: 'Štirje gini.',
    text: 'J3GIN Classic, Ruby (malina), Azure (robida) in Amber (pasijonka). 40 % vol., 0,7 L in 100 ml.',
  },
  {
    id: 'viljamovka', no: '02', name: 'Viljamovka',
    title: 'Viljamovka.',
    text: 'J3 Viljamovka (40 % vol.) in Medeni liker iz hrušk viljamovk (25 % vol.). 0,7 L in 100 ml.',
  },
  {
    id: 'likerji', no: '03', name: 'Zeliščni likerji',
    title: 'Zeliščni likerji.',
    text: 'Zlati J3 Pelinkov’c in J3 Herbi. 0,7 L in 100 ml.',
  },
  {
    id: 'limonce', no: '04', name: 'Limonce',
    title: 'Limonce.',
    text: 'Lemon Crown Limonce. 14,5 % vol., 0,7 L.',
  },
  {
    id: 'darila', no: '05', name: 'Darilni paketi',
    title: 'Darilni paketi.',
    text: 'Kompleti treh 100 ml stekleničk in lesena škatla z J3 Viljamovko 0,7 L. Za podjetja: tisk logotipa na škatlo.',
  },
];

export const PRODUCER = 'JAKŠIČ CENTER d.o.o., Pot čez gmajno 109, 1000 Ljubljana';
// Shown wherever a label fact is missing; never invented.
export const TBC = 'Podatek potrdi proizvajalec';
// Shown wherever a price is missing (variant.price === null): no add-to-cart, an enquiry instead.
export const PRICE_TBC = 'Cena po potrditvi proizvajalca';

const IMG_COUNT = {
  'j3-darilna-lesena-skatla-viljamovka-07l': 3, 'j3-medeni-liker-iz-hrusk-viljamovk-100ml': 3, 'j3-viljamovka-100ml': 3,
  'j3gin-amber-100ml': 3, 'j3gin-azure-100ml': 3, 'j3gin-ruby-100ml': 4, 'j3-zlati-pelinkovec-100ml': 4,
  'j3-zlati-pelinkovec-07l': 3, 'j3-herbi-07l': 3, 'j3-darilni-paket-zanjo-for-her': 4, 'j3-darilni-paket-zanj-for-him': 4,
  'j3gin-ruby-07l': 3, 'j3gin-azure-07l': 3, 'j3gin-amber': 3, 'j3gin-classic': 3, 'j3-viljamovka': 3, 'j3-medena-viljamovka': 3,
  'j3-lemon-crown-limonce-07l': 1,
};
const img = slug => Array.from({ length: IMG_COUNT[slug] || 2 }, (_, i) => `assets/products/${slug}__${i}.webp`);
// bottle on the bar counter (Blender render) — first photo for the 0,7 L gins; cards use the __bar-sm size
const withBar = slug => [`assets/products/${slug}__bar.webp`, ...img(slug)];
// full-bleed pictures (bar photo or the 3D model in the dark studio): no stone tile, no multiply blend
export const isScene = src => /(__bar(-sm)?|\/3d\/[^/]+)\.webp$/.test(src || '');
// picture of the 3D model, 720x900; pages fall back to the photo when the file is missing
export const shot3d = sku => `assets/products/3d/${sku}.webp`;

// `flavour` + `labelName`: the bottles say "z okusom Maline / Robide / Pasijonke", the shop says Ruby / Azure / Amber.
// fullName(p) shows both ("J3GIN Ruby · malina"); the product names themselves stay as they are.
// Facts per product. `kind` = legal / label name of the drink. `label` = the sentence on the product page,
// built from label facts only. `allergens` null = not on the label we have (J3 confirms).
export const PRODUCTS = [
  // ---- gin (types as printed on J3's vector labels, assets/NoveStvari/nalepke, Dec 2026)
  {
    id: 'classic', category: 'gin', name: 'J3GIN Classic', note: 'Klasični gin', abv: 40, tint: '#cdb695',
    kind: 'Klasični gin',
    label: 'J3GIN Classic. Klasični gin, 40 % vol. Slovenski proizvod. Proizvedeno v Sloveniji za JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [{ sku: 'j3gin-classic', size: '0,7 L', price: 29.9, images: withBar('j3gin-classic') }],
  },
  {
    id: 'ruby', category: 'gin', name: 'J3GIN Ruby', flavour: 'malina', labelName: 'J3GIN z okusom maline', note: 'Gin z okusom maline', abv: 40, tint: '#e0407e',
    kind: 'Gin z okusom maline',
    label: 'J3GIN Ruby. Gin z okusom maline, 40 % vol. Slovenski proizvod. Proizvedeno v Sloveniji za JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [
      { sku: 'j3gin-ruby-07l', size: '0,7 L', price: 29.9, images: withBar('j3gin-ruby-07l') },
      { sku: 'j3gin-ruby-100ml', size: '100 ml', price: 5.9, images: img('j3gin-ruby-100ml') },
    ],
  },
  {
    id: 'azure', category: 'gin', name: 'J3GIN Azure', flavour: 'robida', labelName: 'J3GIN z okusom robide', note: 'Gin z okusom robide', abv: 40, tint: '#5b45d6',
    kind: 'Gin z okusom robide',
    label: 'J3GIN Azure. Gin z okusom robide, 40 % vol. Slovenski proizvod. Proizvedeno v Sloveniji za JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [
      { sku: 'j3gin-azure-07l', size: '0,7 L', price: 29.9, images: withBar('j3gin-azure-07l') },
      { sku: 'j3gin-azure-100ml', size: '100 ml', price: 5.9, images: img('j3gin-azure-100ml') },
    ],
  },
  {
    id: 'amber', category: 'gin', name: 'J3GIN Amber', flavour: 'pasijonka', labelName: 'J3GIN z okusom pasijonke', note: 'Gin z okusom pasijonke', abv: 40, tint: '#f2b200',
    kind: 'Gin z okusom pasijonke',
    label: 'J3GIN Amber. Gin z okusom pasijonke, 40 % vol. Slovenski proizvod. Proizvedeno v Sloveniji za JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [
      { sku: 'j3gin-amber', size: '0,7 L', price: 29.9, images: withBar('j3gin-amber') },
      { sku: 'j3gin-amber-100ml', size: '100 ml', price: 5.9, images: img('j3gin-amber-100ml') },
    ],
  },
  // ---- viljamovka (names and % vol. from j3spirits.com; label text to be confirmed by J3)
  {
    id: 'viljamovka', category: 'viljamovka', name: 'J3 Viljamovka', note: 'Sadno žganje iz hrušk viljamovk', abv: 40, tint: '#d8c98f',
    kind: 'Viljamovka (sadno žganje)',
    label: 'J3 Viljamovka. Sadno žganje iz hrušk viljamovk, 40 % vol. Slovenski proizvod. Proizvajalec: JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [
      { sku: 'j3-viljamovka', size: '0,7 L', price: 29.9, images: img('j3-viljamovka') },
      { sku: 'j3-viljamovka-100ml', size: '100 ml', price: 5.9, images: img('j3-viljamovka-100ml') },
    ],
  },
  {
    id: 'medeni', category: 'viljamovka', name: 'Medeni liker', sub: 'iz hrušk viljamovk', note: 'Liker, hruška viljamovka in med', abv: 25, tint: '#e9b949',
    kind: 'Medeni liker iz hrušk viljamovk',
    label: 'Medeni liker iz hrušk viljamovk, 25 % vol. Sestavine po etiketi: destilat iz hrušk viljamovk, slovenski cvetlični med, suhi krhlji hrušk. Proizvajalec: JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [
      { sku: 'j3-medena-viljamovka', size: '0,7 L', price: 29.9, images: img('j3-medena-viljamovka') },
      { sku: 'j3-medeni-liker-iz-hrusk-viljamovk-100ml', size: '100 ml', price: 5.9, images: img('j3-medeni-liker-iz-hrusk-viljamovk-100ml') },
    ],
  },
  // ---- zeliščni likerji
  {
    // name as printed on the label ("Zlati J3 PELINKOV’C"); % vol. 28 read from the label photo (3. 12. 2026),
    // the old web shop said 25: J3 confirms (ZA-POTRDITEV.md). No GI certificate is claimed here.
    id: 'pelinkovec', category: 'likerji', name: 'Zlati J3 Pelinkov’c', note: 'Zeliščni liker s pelinom', abv: 28, tint: '#1f6b5e',
    kind: 'Zeliščni liker',
    label: 'Zlati J3 Pelinkov’c. Zeliščni liker s pelinom, 28 % vol. Slovenski proizvod. Proizvajalec: JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [
      { sku: 'j3-zlati-pelinkovec-07l', size: '0,7 L', price: 23.9, images: img('j3-zlati-pelinkovec-07l') },
      { sku: 'j3-zlati-pelinkovec-100ml', size: '100 ml', price: 5.5, images: img('j3-zlati-pelinkovec-100ml') },
    ],
  },
  {
    // % vol. 35 read from the label photo; J3 confirms
    id: 'herby', category: 'likerji', name: 'J3 Herbi', note: 'Zeliščni liker', abv: 35, tint: '#6f9a2e',
    kind: 'Zeliščni liker',
    label: 'J3 Herbi. Zeliščni liker, 35 % vol. Sestavine po etiketi potrdi proizvajalec. Proizvajalec: JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [{ sku: 'j3-herbi-07l', size: '0,7 L', price: 23.9, images: img('j3-herbi-07l') }],
  },
  // ---- limonce: label facts only (owner's photo of the bottle, 3. 12. 2026). Legal name, ingredients, origin
  // and price are not known yet, J3 confirms.
  {
    id: 'limonce', category: 'limonce', name: 'Lemon Crown Limonce', note: 'Limonce', abv: 14.5, tint: '#e3c84a',
    kind: 'Limonce', kindFact: null, origin: null,
    label: 'Lemon Crown Limonce, 14,5 % vol., 0,7 L. Vrsto pijače, sestavine in poreklo po etiketi potrdi proizvajalec.',
    warning: 'Minister za zdravje opozarja: Prekomerno pitje alkohola škoduje zdravju!',
    allergens: null, caps: ['Spredaj', 'Etiketa'],
    variants: [{ sku: 'j3-lemon-crown-limonce-07l', size: '0,7 L', price: null, images: img('j3-lemon-crown-limonce-07l') }],
  },
  // ---- darilni paketi (contents as listed in J3's store; no gift copy, see the legal note above)
  {
    id: 'zanj', category: 'darila', name: 'Darilni paket Zanj', sub: 'For Him', note: 'Medeni liker · Zlati J3 Pelinkov’c · Viljamovka', tint: '#2b2b2b',
    kind: 'Darilni paket, 3 × 100 ml',
    label: 'Vsebina: Medeni liker iz hrušk viljamovk 100 ml (25 % vol.), Zlati J3 Pelinkov’c 100 ml (28 % vol.), J3 Viljamovka 100 ml (40 % vol.). Proizvajalec: JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [{ sku: 'j3-darilni-paket-zanj-for-him', size: '3 × 100 ml', price: 29.9, images: img('j3-darilni-paket-zanj-for-him') }],
  },
  {
    id: 'zanjo', category: 'darila', name: 'Darilni paket Zanjo', sub: 'For Her', note: 'J3GIN Azure (robida) · Ruby (malina) · Amber (pasijonka)', tint: '#e48ad0',
    kind: 'Darilni paket, 3 × 100 ml',
    label: 'Vsebina: J3GIN Azure (robida) 100 ml, J3GIN Ruby (malina) 100 ml in J3GIN Amber (pasijonka) 100 ml (vsi 40 % vol.). Proizvajalec: JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [{ sku: 'j3-darilni-paket-zanjo-for-her', size: '3 × 100 ml', price: 29.9, images: img('j3-darilni-paket-zanjo-for-her') }],
  },
  {
    id: 'skatla', category: 'darila', name: 'Lesena darilna škatla', note: 'J3 Viljamovka 0,7 L', abv: 40, tint: '#c89d62',
    kind: 'Lesena škatla z J3 Viljamovko 0,7 L',
    label: 'Vsebina: J3 Viljamovka 0,7 L (40 % vol.) v leseni škatli z žgano oznako J3. Za podjetja je na škatlo mogoče natisniti logotip ali grafiko (izdelek po naročilu, brez pravice do odstopa). Proizvajalec: JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    logo: true,
    variants: [{ sku: 'j3-darilna-lesena-skatla-viljamovka-07l', size: '0,7 L', price: 42.9, images: img('j3-darilna-lesena-skatla-viljamovka-07l') }],
  },
];

export const SKUS = Object.fromEntries(
  PRODUCTS.flatMap(p => p.variants.map(v => [v.sku, { ...v, images: v.images.filter(src => !isScene(src)), product: p }])) // cart/order thumbs: packshots only
);

export const productUrl = (id, i = 0) => `izdelek.html?p=${id}${i ? `&s=${i}` : ''}`;

export const fullName = p => (p.flavour ? `${p.name} ·\u00a0${p.flavour}` : p.name) /* no-break: never a lone dot at the line end */;
export const abvText = p => (p.abv ? `${String(p.abv).replace('.', ',')} % vol.` : '');
// only products with a confirmed price can be put in the cart
export const canBuy = sku => typeof SKUS[sku]?.price === 'number';
export const priceText = v => (typeof v.price === 'number' ? eur.format(v.price) : PRICE_TBC);

export const eur = new Intl.NumberFormat('sl-SI', { style: 'currency', currency: 'EUR' });

// The sale conditions every page repeats (ZOPA 7, 10, 11; ZVPot-1 132/5). One source, so the words never drift.
export const CONDITIONS = [
  'Prodaja samo polnoletnim: ob prevzemu ali dostavi preverimo osebni dokument',
  'Dostava samo v Sloveniji (ali prevzem v Ljubljani)',
  'Naročila potrdimo ročno, vsak dan med 7. in 21. uro',
  'Cene vključujejo DDV',
];
