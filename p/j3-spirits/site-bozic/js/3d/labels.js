// Velikosti etiket v mm. Teksture: assets/labels/<kljuc>-<front|back>.webp in ...-mr.webp (G hrapavost, B kovina).
// Gini, pelinkovec in medeni: obrez tiskovnih PDF-jev. Viljamovka, herbi in limonce nimajo PDF-ja: mere so ocenjene s fotografij.
// Napis je v teksturi na etiketi, kot jo gledas (u levo -> desno, v spodaj -> zgoraj).
const L = () => ({ front: { w: 60, h: 170 }, back: { w: 60, h: 100 } });
const S = () => ({ front: { w: 30, h: 85 }, back: { w: 30, h: 85 } });
export const LABELS = {
  'classic-07': L(), 'ruby-07': L(), 'azure-07': L(), 'amber-07': L(), 'pelinkovec-07': L(),
  'orange-07': L(),
  // nove etikete (23. 12. 2026): nepravokotna sprednja (alfa), turn = kot sredine etikete od sprednje strani (ime v rombu je naprej)
  ...Object.fromEntries(['williams', 'medeni', 'zeleni', 'limonce'].map(k => [`${k}-07`, { front: { w: 163, h: 111, turn: 40 }, back: { w: 49.6, h: 80.4, turn: 40 } }])),
  'classic-01': S(), 'ruby-01': S(), 'azure-01': S(), 'amber-01': S(), 'pelinkovec-01': S(), 'medeni-01': S(), 'viljamovka-01': S(), 'orange-01': S(),
};
