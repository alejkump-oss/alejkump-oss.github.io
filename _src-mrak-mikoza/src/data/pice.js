// Jedilni list – pice. Prepisano z jedilnega lista, ki ga je gost fotografiral septembra 2026
// (Google Zemljevidi, zavihek Meni, 2 strani "Jedilni list / PIZZA"). Cene v EUR: mala, srednja, velika, družinska.
// null = te velikosti ni na listu (Calzone). Glej VIR.txt.
export const SIZES = [
  { key: 'mala', label: 'Mala', short: 'M', scale: 0.62 },
  { key: 'srednja', label: 'Srednja', short: 'S', scale: 0.76 },
  { key: 'velika', label: 'Velika', short: 'V', scale: 0.88 },
  { key: 'druzinska', label: 'Družinska', short: 'D', scale: 1 },
];

export const PICE = [
  // stran 1
  { id: 'margerita', name: 'Margerita', ing: 'pelati, sir, origano', p: [5.7, 6.6, 8.6, 19] },
  { id: 'park', name: 'Park', ing: 'pelati, sir, šunka, gobe, jajce, origano', p: [6.1, 7.1, 10, 20] },
  { id: 'amigo', name: 'Amigo', ing: 'pelati, sir, šunka, gobe, jajce, svež paradižnik, origano', p: [6.4, 7.7, 10, 22] },
  { id: '4siri', name: '4 siri', ing: 'pelati, sir, gorgonzola, skuta, origano', p: [6.4, 7.7, 10, 20] },
  { id: 'gorenjka', name: 'Gorenjka', ing: 'pelati, sir, šunka, gobe, klobasa, origano', p: [6.3, 7.9, 10, 20] },
  { id: 'domaca', name: 'Domača', ing: 'pelati, sir, klobasa, panceta, olive, origano', p: [6.3, 7.9, 10, 20] },
  { id: 'calzone', name: 'Calzone', note: 'prepognjena', ing: 'pelati, sir, šunka, skuta, gobe, origano', p: [null, 7.7, 10, null] },
  { id: 'pikantna', name: 'Pikantna', ing: 'pelati, sir, šunka, gobe, pikantna salama, pekoči feferoni, origano', p: [6.5, 7.9, 10, 20] },
  { id: 'tuna', name: 'Tuna', ing: 'pelati, sir, tuna, čebula, olive, origano', p: [6, 7, 10, 20] },
  { id: 'morska', name: 'Morska', ing: 'pelati, sir, morski sadeži, tržaška omaka, olive, origano', p: [6.5, 7.9, 12, 22] },
  { id: 'ribiska', name: 'Ribiška', ing: 'pelati, sir, šunka, gobe, kalamari, origano', p: [6.5, 7.9, 12, 22] },
  { id: 'vegetariana', name: 'Vegetariana', ing: 'pelati, sir, artičoke, sladki feferoni, koruza, paprika, gobe, bučke, origano', p: [6.5, 7.9, 10, 20] },
  // stran 2
  { id: 'kraska', name: 'Kraška', ing: 'pelati, sir, pršut, olive, origano', p: [6.5, 7.4, 10, 21] },
  { id: 'gozdna', name: 'Gozdna', ing: 'pelati, sir, surov pršut, sladka smetana, origano', p: [6.5, 7.9, 10, 22] },
  { id: 'kmecka', name: 'Kmečka', ing: 'pelati, sir, zašink, gobe, olive, origano', p: [6.5, 7.9, 10, 22] },
  { id: 'kompanja', name: 'Kompanja', ing: 'pelati, gorgonzola, mozzarella, pikantna salama, panceta, jajce, tatarska omaka, origano', p: [7, 9, 12, 22] },
  { id: 'jagrova', name: 'Jagrova', ing: 'pelati, sir, ogrska salama, gorgonzola, kisla smetana, kisle kumarice, origano', p: [7, 9, 12, 22] },
  { id: 'sneznik', name: 'Snežnik', ing: 'pelati, sir, šunka, gorgonzola, gobe, olive, panceta, surov pršut, origano', p: [7, 9, 12, 22] },
  { id: 'feta', name: 'Feta', ing: 'pelati, sir, šunka, olive, feta sir, paprika, origano', p: [7, 9, 12, 22] },
  { id: 'vrazja', name: 'Vražja', ing: 'pelati, sir, pikantna salama, ogrska salama, pekoči feferoni, paprika, origano', p: [7, 9, 12, 22] },
  { id: 'zrakci', name: 'Z rakci', ing: 'pelati, sir, kozice, parmezan, tržaška omaka, origano', p: [7, 9, 12, 22] },
  { id: 'mexico', name: 'Mexico', ing: 'pelati, sir, pikantna salama, pekoči feferoni, koruza, poper, origano', p: [7, 9, 12, 22] },
  { id: 'pomlad', name: 'Pomlad', ing: 'pelati, sir, olive, bučke, paprika, svež paradižnik, origano', p: [7, 9, 12, 22] },
];

export const DODATKI = [
  { what: 'Mozzarella, pršut, klobase, panceta, pikantna salama, rakci', price: 2 },
  { what: 'Sir, šunka, olive, artičoke, gorgonzola, kalamari, morski sadeži, skuta', price: 1.5 },
  { what: 'Gobe, jajce, tuna, koruza, parmezan, smetana, feferoni, sveža paprika, svež paradižnik, čebula, tatarska omaka, tržaška omaka', price: 1.3 },
  { what: 'Hlebček testa', price: 1.7 },
  { what: 'Pelati, kečap', price: 1 },
  { what: 'Embalaža', price: 0.6 },
];

export const ALERGENI = 'Moka – gluten. Sir, smetana, skuta – mlečni proizvod, laktoza. Morski sadeži, kalamari, kozice, tuna, jajca.';

export const eur = (n) => (n == null ? '–' : n.toFixed(2).replace('.', ','));

// Za risbo pice: katere dodatke narišemo glede na sestavine.
export function toppings(ing) {
  const t = [];
  if (/salam|klobas|pancet|zašink|pršut|šunk/.test(ing)) t.push('meat');
  if (/gobe/.test(ing)) t.push('mush');
  if (/oliv/.test(ing)) t.push('olive');
  if (/paprik|feferon|paradižnik/.test(ing)) t.push('pepper');
  if (/feta|skuta|gorgonzola|mozzarella/.test(ing)) t.push('white');
  if (/bučk|artičok|koruz/.test(ing)) t.push('veg');
  if (/tuna|morski|kalamar|kozic|rakc/.test(ing)) t.push('sea');
  if (/jajce/.test(ing)) t.push('egg');
  return t;
}
