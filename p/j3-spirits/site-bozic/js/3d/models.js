// SKU -> async builder(kit) => THREE.Group standing on y = 0, centred on x/z = 0, front facing +z.
const round = sku => async kit => (await import('./round.js')).buildRound(sku, kit);
const small = key => async kit => (await import('./small.js')).buildSmall(key, kit);
const gift = id => async kit => (await import('./gifts.js')).buildGift(id, kit);
export const MODELS = {
  'j3gin-classic': round('classic'), 'j3gin-ruby-07l': round('ruby'), 'j3gin-azure-07l': round('azure'), 'j3gin-amber': round('amber'),
  'j3-king-williams-07l': round('williams'), 'j3-medena-viljamovka': round('medeni'), 'j3-pelinkovc-07l': round('zeleni'), 'j3gin-pomaranca-07l': round('orange'), 'j3-zlati-pelinkovec-07l': round('pelinkovec'),
  'j3-lemon-crown-limonce-07l': round('limonce'),
  'j3gin-ruby-100ml': small('ruby'), 'j3gin-azure-100ml': small('azure'), 'j3gin-amber-100ml': small('amber'),
  'j3gin-pomaranca-100ml': small('orange'), 'j3-medeni-liker-iz-hrusk-viljamovk-100ml': small('medeni'), 'j3-zlati-pelinkovec-100ml': small('pelinkovec'),
  'j3-darilni-paket-zanjo-for-her': gift('zanjo'), 'j3-mala-lesena-skatla': gift('skatla'), 'j3-darilni-paket-zanj-for-him': gift('zanj'), 'j3-lesena-skatla-ena': gift('skatla-ena'), 'j3-velika-lesena-skatla': gift('skatla-velika'),
};
