// Velikosti etiket v mm. Teksture: assets/labels/<kljuc>-<front|back>.webp in ...-mr.webp (G hrapavost, B kovina).
// Gini, pelinkovec in medeni: obrez tiskovnih PDF-jev. Viljamovka, herbi in limonce nimajo PDF-ja: mere so ocenjene s fotografij.
// Napis je v teksturi na etiketi, kot jo gledas (u levo -> desno, v spodaj -> zgoraj).
const L = () => ({ front: { w: 60, h: 170 }, back: { w: 60, h: 100 } });
const S = () => ({ front: { w: 30, h: 85 }, back: { w: 30, h: 85 } });
export const LABELS = {
  'classic-07': L(), 'ruby-07': L(), 'azure-07': L(), 'amber-07': L(), 'pelinkovec-07': L(),
  'medeni-07': { front: { w: 70, h: 150 }, back: { w: 70, h: 100 } },
  'viljamovka-07': { front: { w: 70, h: 157 }, back: { w: 70, h: 102 } },
  'herbi-07': { front: { w: 70, h: 160 }, back: { w: 70, h: 105 } },
  // limonce: nepravokotna etiketa (alfa v barvni teksturi: transparent ali alphaTest), ovija 186 stopinj valja s polmerom 44 mm;
  // turn = kot (stopinje) sredine etikete od sprednje strani, da je pogled tak kot na lastnikovi fotografiji. Hrbtne etikete ni.
  'limonce-07': { front: { w: 143, h: 124.5, alpha: true, turn: -18.8 } },
  'classic-01': S(), 'ruby-01': S(), 'azure-01': S(), 'amber-01': S(), 'pelinkovec-01': S(), 'medeni-01': S(), 'viljamovka-01': S(),
};
