/* Sestavite po korakih. Nič se ne shrani in nič ne pošlje samo: na koncu se odpre SMS ali e-pošta z napisanim sporočilom.
   Cene morajo biti enake kot v cene.html, dodatki.html in marketing.html. */
(function () {
  'use strict';
  var MK = document.body.dataset.vrsta === 'marketing';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var eur = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '.') + ' €'; };
  var form = $('#f'), steps = $$('.step'), cur = 0;

  /* ---------- spletna stran ---------- */
  var P = { osnovna: ['Osnovna', 450, 0, 0], lokalni: ['Lokalni posel', 690, 1, 100], premium: ['Premium', 990, 4, 150], trg15: ['Spletna trgovina, do 15 izdelkov', 1300, 0, 0], trgvec: ['Spletna trgovina, več kot 15 izdelkov', 1500, 0, 0, 'od '] };
  var TRG = function (k) { return k === 'trg15' || k === 'trgvec'; };
  /* vprašalnik s cenami, 2. del: ključ: [ime, cena, vprašanje, enota pri več kosih] */
  var SK = [
    ['Vsebina in videz', { podstran: ['Dodatna podstran', 40, 'Koliko dodatnih podstrani želite?', 'stran'], jezik: ['Dodaten jezik', 90, 'Katere jezike potrebujete poleg slovenščine?', 'jezik'], besedila: ['Pisanje besedil', 25, 'Imate besedila ali naj jih napišem jaz?', 'stran'], fotke: ['Fotografije / AI slike in obdelava', 40, 'Imate svoje fotografije ali potrebujete AI slike?'], logo: ['Logotip', 90, 'Že imate logotip ali ga potrebujete na novo?'], video: ['Video v ozadju', 50, 'Imate posnetek ali naj ga pripravim jaz?'], anim: ['Premium animacije in 3D učinki', 90, 'Želite dodatne gibljive učinke?'], galerija: ['Galerija s filtri', 0, 'Katere kategorije naj ima galerija?'], prej: ['Drsnik prej/potem', 0, 'Imate slike za prikaz prej in potem?'], cenik: ['Interaktiven meni / cenik / katalog', 0, 'Imate cenik ali katalog že pripravljen?'], ocene: ['Prikaz Google ocen', 0, 'Imate Google profil podjetja z ocenami?'], faq: ['Pogosta vprašanja', 0, 'Kaj vas stranke najpogosteje vprašajo?'], ekipa: ['Predstavitev ekipe', 0, 'Želite na strani predstaviti svojo ekipo?'], mnenja: ['Mnenja strank in primeri', 0, 'Imate mnenja ali primere, ki jih lahko uporabim?'], sprehod: ['360° virtualni sprehod', 0, 'Imate že posnet 360° sprehod po prostoru?'], omrezja: ['Prikaz družbenih omrežij', 0, 'Želite na strani prikazovati svoje objave?'] }],
    ['Iskanje in merjenje', { blog: ['Blog / novice', 90, 'Boste redno objavljali novice?'], cms: ['Urejanje vsebine sami', 120, 'Želite besedila in slike urejati sami?'], analitika: ['Napredna analitika', 60, 'Boste uporabljali oglase Meta ali Google? Obiski brez piškotkov so že vključeni.'], prenos: ['Prenos stare strani in preusmeritve', 0, 'Naj staro stran ugasnem in preusmerim na novo?'] }],
    ['Poslovna orodja', { termin: ['Naročanje na termin / rezervacije', 150, 'Že uporabljate kakšen sistem? Povezava nanj je brezplačna.'], kartica: ['Spletna plačila s kartico', 90, 'Potrebujete plačila s kartico na strani?'], boni: ['Darilni boni', 120, 'Prodajate darilne bone?'], kalkulator: ['Kalkulator cene / ponudbe', 150, 'Je vašo ceno mogoče izračunati po pravilih?'], obrazci: ['Napredni obrazci', 70, 'Katere podatke morajo stranke oddati?'], ai: ['AI klepetalnik', 180, 'Želite samodejne odgovore na pogosta vprašanja?'], emaili: ['Avtomatski e-maili', 60, 'Katera sporočila naj se pošiljajo sama?'], pwa: ['Aplikacija za telefon', 180, 'Želite, da si stranke stran namestijo kot aplikacijo?'], koledar: ['Koledar dogodkov s prijavami', 90, 'Organizirate dogodke, na katere se ljudje prijavljajo?'], novice: ['Prijava na e-novice', 0, 'Uporabljate orodje za e-novice?'], okna: ['Pojavna okna in zbiranje kontaktov', 0, 'Želite zbirati kontakte obiskovalcev?'], klepet: ['Klepet v živo', 0, 'Želite, da vam stranke pišejo v klepetu?'], gumba: ['Gumba WhatsApp in Viber', 0, 'Uporabljate WhatsApp ali Viber s strankami?'] }],
    ['Napredni sistemi', { racuni: ['Uporabniški računi / prijava', 180, 'Potrebujejo obiskovalci svoj račun?'], portal: ['Portal za stranke', 390, 'Kaj naj stranke vidijo v svojem portalu?'], clani: ['Članska cona / spletni tečaji', 300, 'Želite prodajati dostop do vsebine ali tečajev?'], imenik: ['Oglasnik / imenik', 390, 'Kaj naj vsebuje in kdo ga ureja?'], plosca: ['Interna nadzorna plošča', 390, 'Katere podatke bi radi spremljali?'] }],
    ['Povezave in avtomatizacija', { api: ['Povezava z drugim sistemom', 120, 'S katerimi sistemi naj se stran poveže?', 'povezava'], avto: ['Avtomatizacija opravil', 120, 'Katero ponavljajoče se opravilo bi radi avtomatizirali?'] }],
    ['Dostopnost in oglaševanje', { dostop: ['Dostopnost', 0, 'Potrebujete večje črke in kontrast za slabovidne?'], pristajalna: ['Pristajalna stran za oglase', 90, 'Boste oglaševali točno določeno akcijo ali izdelek?', 'stran'] }],
    ['Dodatki k spletni trgovini', { dostava: ['Povezava z dostavo', 60, 'Kateri dostavni sistem uporabljate?'], popust: ['Kode za popust', 0, 'Želite ponujati kode za popust?'], kosarica: ['Opomnik za zapuščeno košarico', 60, 'Želite samodejni opomnik, če nakup ni zaključen?'], zaloga: ['Sinhronizacija zaloge', 180, 'Kje zdaj vodite zalogo?'], narocnine: ['Naročnine / članstva', 250, 'Želite ponujati naročniške pakete?'], zelje: ['Seznam želja, ocene, podobni izdelki', 60, 'Želite, da stranke ocenjujejo izdelke?'], razlicice: ['Različice izdelkov', 0, 'Imajo izdelki različne velikosti ali barve?'], uvoz: ['Množični uvoz izdelkov iz Excela', 0, 'Imate seznam izdelkov že v Excelu?'], pravni: ['Pravni teksti trgovine', 0, 'Imate že pripravljene pogoje in pravila vračil?'], blagajna: ['Povezava z davčno blagajno / računovodstvom', 120, 'Kateri program uporabljate?'] }]
  ];
  /* funkcije, ki so v paketu že vključene (ne porabijo dodatkov po izbiri) */
  /* 30. 12. 2026 (Alej): vse male funkcije so v ceni vsakega paketa; doplača se samo, kjer je dela res več */
  var F0 = ['gumba', 'faq', 'cenik', 'galerija', 'mnenja', 'ocene', 'ekipa', 'omrezja', 'prej', 'sprehod', 'novice', 'okna', 'klepet', 'prenos', 'dostop'];
  var FT = F0.concat(['kartica', 'popust', 'razlicice', 'pravni', 'uvoz']);
  var F = { osnovna: F0, lokalni: F0, premium: F0.concat(['besedila', 'fotke', 'video', 'anim']), trg15: FT, trgvec: FT };
  /* v ceni, a ne označene vnaprej: ne potrebuje jih vsak */
  var IZB = ['prej', 'sprehod', 'novice', 'okna', 'klepet', 'prenos', 'dostop', 'uvoz'];
  var OB = ['Prilagojena za telefon in računalnik', 'Obrazec za sporočilo in gumb za klic', 'Zemljevid do vas', 'Osnovna ureditev za iskanje na Googlu', 'Varna povezava (https)', 'Štetje obiskov brez piškotkov', 'Povezava na vaš sistem za naročanje, če ga že imate', 'Domena za prvo leto, na vaše ime', 'Prvi mesec gostovanja in vzdrževanja', 'Brezplačen predogled pred naročilom'];
  var OBS = { osnovna: ['1 stran, razdeljena na dele', '1 krog popravkov'], lokalni: ['Do 5 podstrani', '2 kroga popravkov'], premium: ['Do 5 podstrani', '2 kroga popravkov'], trg15: ['Do 15 izdelkov'], trgvec: ['Več kot 15 izdelkov'] };
  function inn(k, p) { return F[p].indexOf(k) >= 0; }
  function vr(p) { return F[p].reduce(function (n, k) { return n + A[k][1] * (k === 'besedila' ? 5 : 1); }, 0); }
  /* 4. del, mesečno; gostovanje 30 € po odločitvi 22. 11. in 27. 12. 2026, pri spletni trgovini 50 € (29. 12. 2026) */
  var ME = { gost: ['Gostovanje in vzdrževanje', 30, 'Prvi mesec je vključen v ceno strani.'], vsebina: ['Posodabljanje vsebine', 30, 'Boste vsebino spreminjali redno?'], trgovina: ['Upravljanje spletne trgovine', 100, 'Naj izdelke urejam jaz?'] };
  /* 3. del, dodatki k marketingu: zadnji podatek 1 = mesečno */
  var MD = { oglasni: ['Oglasni video', 79, '1 video in 3 različice besedila', 'kos', 0], grafika: ['Grafika', 39, 'plakat, letak ali objava', 'kos', 0], nastavitev: ['Nastavitev oglasov', 150, 'ena kampanja v vašem Meta računu', '', 0], enovice: ['E-novice', 60, 'Imate bazo e-naslovov? Pošiljanje enkrat na mesec.', '', 1], seo: ['SEO mesečno s poročilom', 99, 'Želite tekoče delo za iskalnike?', '', 1], komentarji: ['Upravljanje komentarjev in sporočil', 79, 'Kdo zdaj odgovarja na omrežjih?', '', 1] };
  var A = {}; SK.forEach(function (g) { Object.keys(g[1]).forEach(function (k) { A[k] = g[1][k]; }); });
  var kos = {};
  var D = { onas: 'O nas', storitve: 'Storitve', slike: 'Fotografije', cas: 'Delovni čas', kje: 'Kje smo', obrazec: 'Pišite nam' };
  /* ---------- marketing: ime, cena, mesečno?, videi, objave, oglasi, vrstice ---------- */
  var M = {
    mini: ['MINI', 59, 1, 2, 0, 0, ['2 kratka videa', 'opisi s ključniki']], video: ['VIDEO', 99, 1, 4, 0, 0, ['4 kratki videi', 'opisi s ključniki']],
    start: ['START', 189, 1, 6, 6, 0, ['6 videov in 6 objav', 'mesečni načrt objav']], rast: ['RAST', 349, 1, 10, 10, 2, ['10 videov in 10 objav', '2 oglasa', 'poročilo in posvet na mesec']],
    premium: ['PREMIUM', 590, 1, 16, 12, 4, ['16 videov in 12 objav', '4 oglasi z vodenjem', 'tedensko poročilo']], partner: ['PARTNER', 990, 1, 25, 20, 6, ['25 videov in 20 objav', '6 oglasov z vodenjem', 'tedenski posvet']],
    akcija: ['AKCIJA / DOGODEK', 149, 0, 3, 3, 1, ['3 videi in 3 objave', '1 oglas']], oglasi: ['OGLASI', 249, 1, 0, 0, 4, ['vodenje ene kampanje', '4 oglasi na mesec', 'tedensko poročilo']],
    profil: ['ZAGON PROFILA', 249, 0, 3, 6, 0, ['opis profila in ikone', 'prvih 9 objav, od tega 3 videi']], prvi: ['Prvi video', 0, 0, 1, 0, 0, ['preizkus, brez obveznosti']],
    en: ['1 video', 49, 0, 1, 0, 0, ['brez naročnine']], tri: ['Paket 3 videov', 119, 0, 3, 0, 0, ['brez naročnine']], deset: ['Paket 10 videov', 349, 0, 10, 0, 0, ['brez naročnine']]
  };
  var VS = {
    mini: ['2 kratka videa', 'Opisi s ključniki'], video: ['4 kratki videi', 'Opisi s ključniki'],
    start: ['6 kratkih videov', '6 objav (slika ali vrtiljak)', 'Mesečni načrt objav', 'Opisi s ključniki'],
    rast: ['10 kratkih videov', '10 objav', '2 oglasa, vsak s 3 različicami besedila', 'Predlog, komu oglas pokazati', 'Mesečni načrt objav', 'Opisi s ključniki', 'Mesečno poročilo', '30-minutni posvet na mesec'],
    premium: ['16 kratkih videov', '12 objav', '4 oglasi', 'Vodenje oglasov v vašem Meta računu', 'Mesečni načrt objav', 'Opisi s ključniki', 'Tedensko poročilo', '30-minutni posvet na mesec', 'Rok 2 delovna dneva'],
    partner: ['25 kratkih videov', '20 objav', '6 oglasov', 'Vodenje oglasov', 'Mesečni in četrtletni načrt', 'Opisi s ključniki', 'Tedensko poročilo', '30-minutni posvet vsak teden', 'Rok 1 delovni dan'],
    akcija: ['3 videi', '3 objave', '1 oglas'], oglasi: ['Vodenje ene kampanje v vašem Meta računu', '4 oglasi na mesec', 'Tedensko poročilo'],
    profil: ['Opis profila', 'Ikone za poudarke', 'Prvih 9 objav, od tega 3 videi', 'Navodila za ureditev Instagrama in Facebooka'],
    prvi: ['1 kratek video'], en: ['1 kratek video'], tri: ['3 kratki videi'], deset: ['10 kratkih videov']
  };
  var CILJ = { redno: ['mini', 'video', 'start', 'rast', 'premium', 'partner'], preizkus: ['prvi', 'en', 'tri', 'deset'], akcija: ['akcija'], oglasi: ['oglasi'], profil: ['profil'] };
  var PRIP = { redno: 'start', preizkus: 'prvi', akcija: 'akcija', oglasi: 'oglasi', profil: 'profil' };
  var cnt = { v: 0, o: 0 };

  function val(n) { var e = form.elements[n]; if (e && e.type === 'checkbox') return e.checked ? e.value : ''; return e ? (e.value || '').trim() : ''; }
  function many(n) { return $$('input[name="' + n + '"]:checked', form).map(function (e) { return e.value; }); }
  function text(n) { var e = $('input[name="' + n + '"]:checked', form); return e ? e.dataset.t || e.value : ''; }

  function units(list) { var u = []; list.forEach(function (k) { for (var i = 0; i < (A[k][3] ? kos[k] || 1 : 1); i++) u.push(k); }); return u; }
  function webCost(p, add) {
    var free = P[p][2], lim = P[p][3], inc = {}, sum = val('skupaj3') && p === 'lokalni' ? 1190 : P[p][1];
    units(add).filter(function (k) { return ok(k, p) && !inn(k, p); }).sort(function (a, b) { return A[b][1] - A[a][1]; }).forEach(function (k) { if (free && A[k][1] <= lim) { inc[k] = (inc[k] || 0) + 1; free--; } else sum += A[k][1]; });
    return { sum: sum, inc: inc, left: free };
  }
  function ok(k, p) { return !(k in SK[6][1]) || TRG(p); }
  function mes() { return many('mesec').filter(function (k) { return k !== 'trgovina' || TRG(val('paket')); }); }
  function mesSum() { return mes().reduce(function (n, k) { return n + mc(k); }, 0); }
  function mc(k) { return k === 'gost' && TRG(val('paket')) ? 50 : ME[k][1]; }
  function mkCost() {
    var k = val('paket'), p = M[k], monthly = CILJ.redno.indexOf(k) >= 0, vod = monthly && many('vodenje').length && ['premium', 'partner'].indexOf(k) < 0;
    var v = monthly ? cnt.v : 0, o = monthly ? cnt.o : 0;
    var pm = p[1] + v * 25 + o * 15 + (vod ? 149 : 0), en = p[2] ? 0 : pm, me = p[2] ? pm : 0;
    many('dodatek').forEach(function (d) { var q = MD[d][3] ? kos[d] || 1 : 1; if (MD[d][4]) me += MD[d][1]; else en += MD[d][1] * q; });
    return { k: k, p: p, monthly: monthly, vod: vod, v: v, o: o, sum: pm, en: en, me: me };
  }

  var lastP = '', auto = {};
  function ul(a) { return '<ul>' + a.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>'; }
  function names(a) { return a.map(function (k) { return A[k][0]; }); }
  function stDod(n) { return n + (n === 1 ? ' funkcijo' : n === 2 ? ' funkciji' : n < 5 ? ' funkcije' : ' funkcij'); }
  /* ob menjavi paketa: vključene funkcije so že izbrane, ostale se razdelijo na »brez doplačila« in »za doplačilo« */
  function arrange(p) {
    lastP = p;
    Object.keys(A).forEach(function (k) {
      var row = $('.row[data-k="' + k + '"]', form), b = $('input', row), n = inn(k, p), free = !n && P[p][2] && A[k][1] <= P[p][3];
      if (n && !b.checked && IZB.indexOf(k) < 0) { b.checked = true; auto[k] = 1; } else if (!n && auto[k]) { b.checked = false; delete auto[k]; }
      (n ? $('#d-in .rows') : $((free ? '#d-free' : '#d-pay') + ' [data-g="' + b.dataset.g + '"] .rows')).appendChild(row);
    });
    $('#d-in .lbl').textContent = 'Že v paketu ' + P[p][0]; $('#d-free').hidden = !P[p][2];
    $('#d-free .lbl').textContent = 'Izberite še ' + stDod(P[p][2]) + ' brez doplačila';
    $('#d-pay .lbl').textContent = 'Za doplačilo'; $$('#d-pay .grp').forEach(function (g, i) { g.open = !P[p][2] && !i; });
    $('#vse').innerHTML = '<h3>' + P[p][0] + ': vse to je v ceni</h3><div class="kaj"><div><h4>Stran</h4>' + ul(OBS[p].concat(OB)) + '</div><div><h4>Funkcije</h4>' + ul(names(F[p]).concat(P[p][2] ? ['<b>+ ' + stDod(P[p][2]).replace('funkcijo', 'funkcija') + ' po vaši izbiri</b> (do ' + eur(P[p][3]) + (P[p][2] > 1 ? ' vsaka' : '') + ')'] : [])) + (p === 'premium' ? '<p class="small">Besedila, slike, video in 3D učinki bi posebej stali ' + eur(vr(p)) + '.</p>' : '') + '</div></div><p class="small">Ni v ceni: gostovanje in vzdrževanje od drugega meseca (' + (TRG(p) ? 50 : 30) + ' € na mesec, neobvezno), podaljšanje domene po prvem letu in funkcije, ki jih dodate zraven.</p>';
    $('#deli').textContent = p === 'osnovna' ? 'Ti deli so že v ceni. V paketu Osnovna so vsi na eni strani.' : TRG(p) ? 'Ti deli so že v ceni, poleg izdelkov.' : 'Ti deli so že v ceni. Razporedim jih na največ 5 podstrani.';
  }
  function drawWeb() {
    if (val('paket') !== lastP) arrange(val('paket'));
    var add = many('dodatek').filter(function (k) { return ok(k, val('paket')); }), trg = TRG(val('paket'));
    var has = function (k) { return add.indexOf(k) >= 0; };
    var pk = val('paket'), c = webCost(pk, add);
    $('#znesek').textContent = (P[pk][4] || '') + eur(c.sum);
    $('#opomba').textContent = (val('skupaj3') && pk === 'lokalni' ? 'Stran + 3 mesece marketinga' : P[pk][0]) + ', enkratno';
    $('#mesecna').textContent = mesSum() ? '+ ' + eur(mesSum()) + ' / mesec' : '';
    $$('.row[data-k]', form).forEach(function (r) {
      var k = r.dataset.k, a = A[k]; if (!a) return; r.hidden = !ok(k, pk);
      var i = $('i', r), n = inn(k, pk), f = c.inc[k] || 0, q = a[3] ? kos[k] || 1 : 1, on = has(k), z = n || (on && f >= q), pr = !on && !n && c.left && a[1] <= P[pk][3];
      if ($('.kos', r)) $('.kos', r).hidden = !on || n;
      i.textContent = z ? 'v paketu' : pr ? 'brez doplačila' : '+ ' + eur(on ? a[1] * (q - f) : a[1]) + (a[3] && !on ? ' / ' + a[3] : ''); i.className = z || pr ? 'inc' : '';
    });
    $$('.grp').forEach(function (g) { var n = $$('input:checked', g).length; $('summary small', g).textContent = n ? 'izbrano: ' + n : ''; g.hidden = !$$('.row', g).some(function (r) { return !r.hidden; }); });
    $('#m-trgovina').hidden = !trg; $('#m-gost i').textContent = '+ ' + eur(mc('gost')) + ' / mesec'; $('#combo').hidden = pk !== 'lokalni';
    $('#prosto').textContent = P[pk][2] ? (c.left ? 'Brez doplačila izberete še ' + stDod(c.left) + '.' : 'Vse funkcije brez doplačila ste izbrali. Naslednje se prištejejo.') : 'Zgoraj je vse, kar je že v paketu. Drugo dodate po želji.';
    var ord = ['osnovna', 'lokalni', 'premium'], best = !trg && !val('skupaj3') && ord.slice(ord.indexOf(pk) + 1).filter(function (k) { return webCost(k, add).sum <= c.sum; })[0];
    tip(best && 'Za isti izbor je paket ' + P[best][0] + ' ugodnejši ali enak: ' + eur(webCost(best, add).sum) + '.', best);
  }
  function tip(t, k) { var b = $('#namig'); b.hidden = !t; if (t) { $('span', b).textContent = t; $('button', b).dataset.k = k; } }

  function drawMk() {
    var c = mkCost(), v = c.p[3] + c.v, o = c.p[4] + c.o, ad = c.p[5];
    var forms = function (n, a) { var r = n % 100; return n + ' ' + (r === 1 ? a[0] : r === 2 ? a[1] : r === 3 || r === 4 ? a[2] : a[3]); };
    $('#kaj').textContent = [v && forms(v, ['video', 'videa', 'videi', 'videov']), o && forms(o, ['objava', 'objavi', 'objave', 'objav']), ad && forms(ad, ['oglas', 'oglasa', 'oglasi', 'oglasov'])].filter(Boolean).join(' · ');
    $('#znesek').innerHTML = c.me ? eur(c.me) + ' <small>/ mesec</small>' : eur(c.en);
    $('#opomba').textContent = c.p[0] + (c.p[2] ? ', brez vezave' : c.me ? ' in dodatki' : ', enkratno');
    $('#mesecna').textContent = c.me && c.en ? '+ ' + eur(c.en) + ' enkratno' : '';
    $$('.row[data-k]', form).forEach(function (r) { var d = MD[r.dataset.k]; if (d) $('i', r).textContent = '+ ' + eur(d[1] * (d[3] && $('input', r).checked ? kos[r.dataset.k] || 1 : 1)) + (d[4] ? ' / mesec' : ''); });
    $('#mesecno').hidden = !c.monthly; var vk = ['premium', 'partner'].indexOf(c.k) >= 0; $('#vod').classList.toggle('vk', vk); $('#vod input').disabled = vk; $('#vod i').textContent = vk ? 'v paketu' : '+ 149 € / mesec';
    $('#vse').innerHTML = '<h3>' + c.p[0] + ': vse to je v ceni</h3>' + ul(VS[c.k].concat(c.k === 'oglasi' ? [] : ['Montaža, napisi in glasba pri vsakem videu', 'Vse datoteke po e-pošti, objavite jih sami'])) + '<p class="small">Ni v ceni: ' + (c.p[5] ? 'denar za oglase, ki ga plačate neposredno Meti, in ' : '') + 'dodatki, ki jih izberete zraven.</p>';
    $('#nv').textContent = cnt.v; $('#no').textContent = cnt.o;
    var r = CILJ.redno, best = c.monthly && r.slice(r.indexOf(c.k) + 1).filter(function (k) { var q = M[k]; return q[3] >= v && q[4] >= o && q[1] + (c.vod && ['premium', 'partner'].indexOf(k) < 0 ? 149 : 0) <= c.sum; })[0];
    tip(best && 'Paket ' + M[best][0] + ' ima vsaj toliko vsebine za ' + eur(M[best][1] + (c.vod && ['premium', 'partner'].indexOf(best) < 0 ? 149 : 0)) + ' na mesec.', best);
  }
  function mkPacks() {
    var c = val('cilj'), box = $('#mpak');
    box.innerHTML = CILJ[c].map(function (k) { var p = M[k]; return '<label class="opt pack"><input type="radio" name="paket" value="' + k + '"' + (k === PRIP[c] ? ' checked' : '') + '><span class="c"><b>' + p[0] + '</b><span class="pr" style="display:block">' + eur(p[1]) + (p[2] ? ' <small>/ mesec</small>' : '') + '</span><ul>' + p[6].map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul></span></label>'; }).join('');
    cnt.v = cnt.o = 0;
  }

  function rows() {
    var r = [['Podjetje', val('ime') + (val('kraj') ? ', ' + val('kraj') : '')], ['Dejavnost', text('dejavnost')]];
    if (MK) {
      var c = mkCost();
      r.push(['Cilj', text('cilj')], ['Paket', c.p[0] + ', ' + eur(c.p[1]) + (c.p[2] ? ' na mesec' : '')], ['V ceni paketa', VS[c.k].join(', '), 1], ['Teme', many('tema').map(function (i) { return $('input[name=tema][value="' + i + '"]').dataset.t; }).join(', ') || 'po dogovoru'], ['Snemanje', text('snema')]);
      var e = []; if (c.v) e.push('dodatni videi: ' + c.v + ' (' + eur(c.v * 25) + ')'); if (c.o) e.push('dodatne objave: ' + c.o + ' (' + eur(c.o * 15) + ')'); if (c.vod) e.push('vodenje oglasov (149 €)'); if (e.length) r.push(['Dodatki', e.join(', ')]);
      var md = many('dodatek'); if (md.length) r.push(['Še zraven', md.map(function (k) { var q = MD[k][3] ? kos[k] || 1 : 1; return MD[k][0] + (q > 1 ? ' × ' + q : '') + ' (' + eur(MD[k][1] * q) + (MD[k][4] ? ' na mesec' : '') + ')'; }).join(', ')]);
      if (many('foto').length) r.push(['Fotografiranje', 'na lokaciji, po dogovoru']);
      if (c.me) r.push(['Mesečno', eur(c.me)]); if (c.en || !c.me) r.push(['Enkratno', eur(c.en)]);
    } else {
      var pk = val('paket'), add = many('dodatek').filter(function (k) { return ok(k, pk); }), w = webCost(pk, add), cb = val('skupaj3') && pk === 'lokalni', od = P[pk][4] || '';
      if (val('stara')) r.push(['Sedanja stran', val('stara')]);
      r.push(['Paket', cb ? 'Lokalni posel + 3 mesece START, 1.190 €' : P[pk][0] + ', ' + od + eur(P[pk][1])], ['Videz', text('slog') + ', ' + text('barva')]);
      if (val('stavek')) r.push(['Glavni stavek', val('stavek')]);
      r.push(['Deli strani', many('del').map(function (k) { return D[k]; }).join(', ') || 'po dogovoru']);
      var vp = add.filter(function (k) { return inn(k, pk); }), dd = add.filter(function (k) { return !inn(k, pk); });
      var opis = function (k) { var q = A[k][3] ? kos[k] || 1 : 1, f = w.inc[k] || 0; return A[k][0] + (q > 1 ? ' × ' + q : '') + (f >= q ? '' : ' (' + eur(A[k][1] * (q - f)) + ')'); };
      var br = dd.filter(function (k) { return (w.inc[k] || 0) >= (A[k][3] ? kos[k] || 1 : 1); }), pl = dd.filter(function (k) { return br.indexOf(k) < 0; });
      r.push(['V ceni paketa', OBS[pk].concat(OB).join(', '), 1], ['Želene funkcije iz paketa', names(vp).join(', ') || 'brez']);
      if (P[pk][2]) r.push(['Izbrano brez doplačila', br.map(opis).join(', ') || 'še nič']);
      if (pl.length) r.push(['Za doplačilo', pl.map(opis).join(', ')]);
      r.push(['Enkratno', od + eur(w.sum)]);
      r.push(['Mesečno', mes().map(function (k) { return ME[k][0] + ' ' + eur(mc(k)) + (k === 'gost' ? ' (prvi mesec vključen)' : ''); }).join(', ') || 'brez']);
      r.push(['Plačilo', text('placilo')]); if (val('rok')) r.push(['Želeni rok', val('rok')]);
    }
    return r;
  }
  function msg() { return 'Pozdravljeni, ' + (MK ? 'to je moj izbor za marketing.' : 'to je moja stran po korakih. Prosim za brezplačen predogled.') + '\n\n' + rows().filter(function (r) { return !r[2]; }).map(function (r) { return r[0] + ': ' + r[1]; }).join('\n') + '\nKontakt: ' + (val('kontakt') || '-'); }
  function review() {
    $('#pregled').innerHTML = rows().map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');
    links();
  }
  function links() {
    var m = msg();
    $('#sms').href = 'sms:+38670479188?&body=' + encodeURIComponent(m);
    $('#mail').href = 'mailto:alej.kump@gmail.com?subject=' + encodeURIComponent((MK ? 'MARKETING - ' : 'STRAN - ') + (val('ime') || 'izbor po korakih')) + '&body=' + encodeURIComponent(m.replace(/\n/g, '\r\n'));
  }
  function draw() { MK ? drawMk() : drawWeb(); if (cur === steps.length - 1) links(); }

  function go(n, quiet) {
    if (n > 0 && !val('ime')) { n = 0; quiet = false; show(0); $('#err').textContent = 'Najprej vpišite ime podjetja.'; form.elements.ime.focus(); return; }
    show(n); if (n === steps.length - 1) review();
    if (!quiet) { var h = $('h2', steps[n]); h.focus({ preventScroll: true }); $('.prog').scrollIntoView({ block: 'start' }); }
  }
  function show(n) {
    cur = n; $('#err').textContent = '';
    steps.forEach(function (s, i) { s.hidden = i !== n; });
    $$('.prog button').forEach(function (b, i) { b.classList.toggle('done', i < n); i === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
    $('#nazaj').hidden = n === 0; $('#naprej').hidden = n === steps.length - 1;
  }

  function rowsHtml(o, name) {
    return Object.keys(o).map(function (k) { var a = o[k]; return '<div class="row" data-k="' + k + '"' + (name === 'mesec' ? ' id="m-' + k + '"' : '') + '><label class="opt" style="display:block"><input type="checkbox" name="' + name + '" value="' + k + '"' + (k === 'gost' ? ' checked' : '') + '><span class="c"><span>' + a[0] + '<small>' + a[2] + '</small></span><i>+ ' + eur(a[1]) + (name === 'mesec' ? ' / mesec' : '') + '</i></span></label>' + (a[3] ? '<div class="kos" hidden><button type="button" data-q="' + k + '-" aria-label="Manj: ' + a[0] + '">−</button><output>1</output><button type="button" data-q="' + k + '+" aria-label="Več: ' + a[0] + '">+</button></div>' : '') + '</div>'; }).join('');
  }
  if (MK) $('#dod').innerHTML = rowsHtml(MD, 'dodatek');
  else {
    var grps = function () { return SK.map(function (g, i) { return '<details class="grp" data-g="' + i + '"' + (i ? '' : ' open') + '><summary>' + g[0] + ' <small></small></summary><div class="rows"></div></details>'; }).join(''); };
    $('#dod').innerHTML = '<div id="d-in"><p class="lbl"></p><p class="small">Vse to je v ceni. Označite, kar potrebujete.</p><div class="rows"></div></div><div id="d-free"><p class="lbl"></p>' + grps() + '</div><div id="d-pay"><p class="lbl"></p>' + grps() + '</div>';
    $('#d-in .rows').innerHTML = SK.map(function (g) { return rowsHtml(g[1], 'dodatek'); }).join('');
    SK.forEach(function (g, i) { Object.keys(g[1]).forEach(function (k) { $('#d-in input[value="' + k + '"]').dataset.g = i; }); });
    $('#mes').innerHTML = rowsHtml(ME, 'mesec'); }
  form.addEventListener('change', function (e) { var k = e.target.closest('.row') && $('.kos', e.target.closest('.row')); if (k) k.hidden = !e.target.checked; });
  $$('[data-q]').forEach(function (b) { b.addEventListener('click', function () { var k = b.dataset.q.slice(0, -1); kos[k] = Math.min(20, Math.max(1, (kos[k] || 1) + (b.dataset.q.slice(-1) === '+' ? 1 : -1))); $('output', b.parentNode).textContent = kos[k]; draw(); }); });

  form.addEventListener('input', function (e) { if (e.target.name === 'cilj') mkPacks(); if (e.target.name === 'ime') $('#err').textContent = ''; draw(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); if (cur < steps.length - 1) go(cur + 1); });
  $('#nazaj').addEventListener('click', function () { go(cur - 1); });
  $$('.prog button').forEach(function (b, i) { b.addEventListener('click', function () { go(i); }); });
  $('#namig button').addEventListener('click', function () { var r = $('input[name=paket][value="' + this.dataset.k + '"]'); if (MK) { var had = mkCost(), q = M[this.dataset.k]; cnt.v = Math.max(0, had.p[3] + had.v - q[3]); cnt.o = Math.max(0, had.p[4] + had.o - q[4]); } r.checked = true; draw(); });
  $('#kopiraj').addEventListener('click', function () {
    var b = this, ok = function () { b.textContent = 'Kopirano'; setTimeout(function () { b.textContent = 'Kopirajte besedilo'; }, 2500); };
    var old = function () { var a = document.createElement('textarea'); a.value = msg(); document.body.appendChild(a); a.select(); try { document.execCommand('copy') && ok(); } catch (e) {} a.remove(); };
    navigator.clipboard ? navigator.clipboard.writeText(msg()).then(ok, old) : old();
  });
  $$('.send a').forEach(function (a) { a.addEventListener('click', function (e) { if (!val('kontakt')) { e.preventDefault(); $('#err').textContent = 'Vpišite še telefon ali e-pošto, da vas dosežem.'; form.elements.kontakt.focus(); } }); });
  $$('[data-n]').forEach(function (b) { b.addEventListener('click', function () { var k = b.dataset.n[0]; cnt[k] = Math.min(20, Math.max(0, cnt[k] + (b.dataset.n[1] === '+' ? 1 : -1))); draw(); }); });

  var q = (location.search.match(/[?&]paket=([a-z]+)/) || [])[1];
  if (MK) { var cz = q && Object.keys(CILJ).filter(function (k) { return CILJ[k].indexOf(q) >= 0; })[0]; if (cz) $('input[name=cilj][value=' + cz + ']').checked = true; mkPacks(); if (cz) $('input[name=paket][value=' + q + ']').checked = true; }
  else if (P[q]) $('input[name=paket][value=' + q + ']').checked = true;
  show(0); draw(); $('#app').hidden = false;
})();
