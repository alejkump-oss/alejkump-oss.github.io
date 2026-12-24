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
    title: 'Pet ginov.',
    text: 'J3GIN Classic, malina, robida, pasijonka in pomaranča. 40 % vol., 0,7 L in 100 ml.',
  },
  {
    id: 'viljamovka', no: '02', name: 'Viljamovka',
    title: 'Viljamovka.',
    text: 'King Williams viljamovka (40 % vol.) in Medena, medeni liker iz viljamovke (25 % vol.).',
  },
  {
    id: 'likerji', no: '03', name: 'Zeliščni likerji',
    title: 'Zeliščni likerji.',
    text: 'Pelinkov’c J3 Golden Edition in Pelinkov’c. 28 % vol.',
  },
  {
    id: 'limonce', no: '04', name: 'Limonce',
    title: 'Limonce.',
    text: 'Lemon Crown Limonce. 14,5 % vol., 0,7 L.',
  },
  {
    id: 'darila', no: '05', name: 'Darilca',
    title: 'J3 darilca.',
    text: 'Sestavite sami z malimi ali velikimi steklenicami. Dostava daril samo v okolici Ljubljane, drugod osebni prevzem.',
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
export const isScene = src => /(__bar(-sm)?|__sank(-z)?|\/3d\/[^/]+)\.webp$/.test(src || '');
// picture of the 3D model, 720x900; pages fall back to the photo when the file is missing
export const shot3d = sku => `assets/products/3d/${sku}.webp`;

// `flavour` + `labelName`: the bottles say "z okusom Maline / Robide / Pasijonke / Pomaranče"; fullName(p) = "J3GIN · malina".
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
    id: 'ruby', category: 'gin', name: 'J3GIN', flavour: 'malina', labelName: 'J3GIN z okusom maline', note: 'Gin z okusom maline', abv: 40, tint: '#e0407e',
    kind: 'Gin z okusom maline',
    label: 'J3GIN. Gin z okusom maline, 40 % vol. Slovenski proizvod. Proizvedeno v Sloveniji za JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [
      { sku: 'j3gin-ruby-07l', size: '0,7 L', price: 29.9, images: withBar('j3gin-ruby-07l') },
      { sku: 'j3gin-ruby-100ml', size: '100 ml', price: 5.9, images: img('j3gin-ruby-100ml') },
    ],
  },
  {
    id: 'azure', category: 'gin', name: 'J3GIN', flavour: 'robida', labelName: 'J3GIN z okusom robide', note: 'Gin z okusom robide', abv: 40, tint: '#5b45d6',
    kind: 'Gin z okusom robide',
    label: 'J3GIN. Gin z okusom robide, 40 % vol. Slovenski proizvod. Proizvedeno v Sloveniji za JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [
      { sku: 'j3gin-azure-07l', size: '0,7 L', price: 29.9, images: withBar('j3gin-azure-07l') },
      { sku: 'j3gin-azure-100ml', size: '100 ml', price: 5.9, images: img('j3gin-azure-100ml') },
    ],
  },
  {
    id: 'amber', category: 'gin', name: 'J3GIN', flavour: 'pasijonka', labelName: 'J3GIN z okusom pasijonke', note: 'Gin z okusom pasijonke', abv: 40, tint: '#f2b200',
    kind: 'Gin z okusom pasijonke',
    label: 'J3GIN. Gin z okusom pasijonke, 40 % vol. Slovenski proizvod. Proizvedeno v Sloveniji za JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [
      { sku: 'j3gin-amber', size: '0,7 L', price: 29.9, images: withBar('j3gin-amber') },
      { sku: 'j3gin-amber-100ml', size: '100 ml', price: 5.9, images: img('j3gin-amber-100ml') },
    ],
  },
  {
    id: 'orange', category: 'gin', name: 'J3GIN', flavour: 'pomaranča', labelName: 'J3GIN z okusom pomaranče', note: 'Gin z okusom pomaranče', abv: 40, tint: '#e8761c',
    kind: 'Gin z okusom pomaranče',
    label: 'J3GIN. Gin z okusom pomaranče, 40 % vol. Slovenski proizvod. Proizvedeno v Sloveniji za JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [
      { sku: 'j3gin-pomaranca-07l', size: '0,7 L', price: 29.9, images: ['assets/products/j3gin-pomaranca-07l__0.webp'] },
      { sku: 'j3gin-pomaranca-100ml', size: '100 ml', price: 5.9, images: ['assets/products/j3gin-pomaranca-100ml__0.webp'] },
    ],
  },
  // ---- viljamovka: text from J3's new labels (Neoprint, 23. 12. 2026)
  {
    id: 'williams', category: 'viljamovka', name: 'King Williams', sub: 'viljamovka', note: 'Naravni destilat iz hruške viljamovke', abv: 40, tint: '#d9c9a0',
    kind: 'Viljamovka',
    label: 'King Williams. Naravni destilat iz hruške viljamovke, 40 % vol. Proizvedeno v Sloveniji za JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [{ sku: 'j3-king-williams-07l', size: '0,7 L', price: 29.9, images: ['assets/products/j3-king-williams-07l__0.webp'] }],
  },
  {
    id: 'medeni', category: 'viljamovka', name: 'Medena', sub: 'Medeni Viljam', note: 'Medeni liker iz viljamovke', abv: 25, tint: '#e9b949',
    kind: 'Medeni liker iz hrušk viljamovk',
    label: 'Medena, Medeni Viljam. Medeni liker iz viljamovke z dodatkom slovenskega medu, 25 % vol. Proizvajalec: JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [
      { sku: 'j3-medena-viljamovka', size: '0,7 L', price: 29.9, images: ['assets/products/j3-medena-viljamovka__n.webp'] },
      { sku: 'j3-medeni-liker-iz-hrusk-viljamovk-100ml', size: '100 ml', price: 5.9, images: img('j3-medeni-liker-iz-hrusk-viljamovk-100ml') },
    ],
  },
  // ---- zeliščni likerji
  {
    // name as printed on the label ("Zlati J3 PELINKOV’C"); % vol. 28 read from the label photo (3. 12. 2026),
    // the old web shop said 25: J3 confirms (ZA-POTRDITEV.md). No GI certificate is claimed here.
    id: 'pelinkovec', category: 'likerji', name: 'Pelinkov’c J3', sub: 'Golden Edition', note: 'Zeliščni liker s pelinom', abv: 28, tint: '#1f6b5e',
    kind: 'Zeliščni liker',
    label: 'Pelinkov’c J3 Golden Edition. Zeliščni liker s pelinom, 28 % vol. Slovenski proizvod. Proizvajalec: JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [
      { sku: 'j3-zlati-pelinkovec-07l', size: '0,7 L', price: 23.9, images: img('j3-zlati-pelinkovec-07l') },
      { sku: 'j3-zlati-pelinkovec-100ml', size: '100 ml', price: 5.5, images: img('j3-zlati-pelinkovec-100ml') },
    ],
  },
  {
    id: 'pelinkovc', category: 'likerji', name: 'Pelinkov’c', sub: 'Herby', note: 'Grenčica slovenskega izvora', abv: 28, tint: '#2fbf6a',
    kind: 'Zeliščni liker',
    label: 'Herby Pelinkov’c. Grenčica slovenskega izvora, ima vonj in okus po pelinkovcu, 28 % vol. Proizvajalec: JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [{ sku: 'j3-pelinkovc-07l', size: '0,7 L', price: 23.9, images: ['assets/products/j3-pelinkovc-07l__0.webp'] }],
  },
  // ---- limonce: label facts only (J3's print labels, Neoprint, 23. 12. 2026). Ingredients, allergens
  // and price are not on the label, J3 confirms.
  {
    id: 'limonce', category: 'limonce', name: 'Lemon Crown Limonce', note: 'Limonce', abv: 14.5, tint: '#e3c84a',
    kind: 'Limonce',
    label: 'Lemon Crown Limonce, 14,5 % vol., 0,70 L. Proizvedeno v Sloveniji za JAKŠIČ CENTER d.o.o., Ljubljana.',
    warning: 'Minister za zdravje opozarja: Prekomerno pitje alkohola škoduje zdravju!',
    allergens: null, caps: ['Spredaj', 'Etiketa'],
    variants: [{ sku: 'j3-lemon-crown-limonce-07l', size: '0,7 L', price: null, images: ['assets/products/j3-lemon-crown-limonce-07l__n.webp'] }],
  },
  // ---- darilca
  {
    id: 'zanj', category: 'darila', name: 'Darilni paket Zanj', sub: 'For Him', note: 'Medeni liker · Zlati J3 Pelinkov’c · J3GIN pomaranča', tint: '#2b2b2b',
    kind: 'Darilni paket, 3 × 100 ml',
    label: 'Vsebina: Medeni liker iz hrušk viljamovk 100 ml (25 % vol.), Zlati J3 Pelinkov’c 100 ml (28 % vol.), J3GIN z okusom pomaranče 100 ml (40 % vol.). Proizvajalec: JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [{ sku: 'j3-darilni-paket-zanj-for-him', size: '3 × 100 ml', price: 29.9, images: ['assets/products/j3-darilni-paket-zanj-for-him__0.webp'] }],
  },
  {
    id: 'zanjo', category: 'darila', name: 'Darilni paket Zanjo', sub: 'For Her', note: 'J3GIN robida · malina · pasijonka', tint: '#e48ad0',
    kind: 'Darilni paket, 3 × 100 ml',
    label: 'Vsebina: J3GIN z okusom robide 100 ml, J3GIN z okusom maline 100 ml in J3GIN z okusom pasijonke 100 ml (vsi 40 % vol.). Proizvajalec: JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [{ sku: 'j3-darilni-paket-zanjo-for-her', size: '3 × 100 ml', price: 29.9, images: img('j3-darilni-paket-zanjo-for-her') }],
  },
  {
    // price of the box and hazelnuts not known yet: enquiry instead of cart
    id: 'skatla', category: 'darila', name: 'Mala lesena škatla', sub: 'z lešniki', note: 'Dve steklenički in obliti lešniki', tint: '#c89d62',
    kind: 'Mala lesena škatla: steklenice po izbiri in obliti lešniki',
    label: 'Vsebina: vsaj 2 steklenici po izbiri in obliti lešniki v mali leseni škatli. Vsebuje lešnike (oreški). Proizvajalec: JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: 'lešniki (oreški)',
    variants: [{ sku: 'j3-mala-lesena-skatla', size: 'po izbiri', price: null, images: [] }],
  },
  {
    id: 'skatla-ena', category: 'darila', name: 'Lesena škatla', sub: 'za eno steklenico', note: 'Ena velika steklenica po izbiri', tint: '#c89d62',
    kind: 'Lesena škatla z drsnim pokrovom za eno veliko steklenico',
    label: 'Vsebina: ena 0,7 L steklenica po izbiri v leseni škatli. Proizvajalec: JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [{ sku: 'j3-lesena-skatla-ena', size: 'po izbiri', price: null, images: [] }],
  },
  {
    id: 'skatla-velika', category: 'darila', name: 'Velika lesena škatla', sub: 'za tri steklenice', note: 'Tri velike steklenice po izbiri', tint: '#c89d62',
    kind: 'Velika lesena škatla za tri velike steklenice',
    label: 'Vsebina: tri 0,7 L steklenice po izbiri v leseni škatli. Proizvajalec: JAKŠIČ CENTER d.o.o., Ljubljana.',
    allergens: null,
    variants: [{ sku: 'j3-velika-lesena-skatla', size: 'po izbiri', price: null, images: [] }],
  },
];

// every product: two pictures on the bar counter, front and back (orodja/sank.sh), then the packshots
PRODUCTS.forEach(p => p.variants.forEach(v => {
  const back = /darilni|skatla/.test(v.sku) ? [] : [`assets/products/${v.sku}__sank-z.webp`];   // gift packs and boxes: front only
  v.images = [`assets/products/${v.sku}__sank.webp`, ...back, ...v.images.filter(src => !/__bar/.test(src))];
}));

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
  'Darila dostavljamo samo v okolici Ljubljane, drugod osebni prevzem',
  'Naročila potrdimo ročno, vsak dan med 7. in 21. uro',
  'Cene vključujejo DDV',
];
