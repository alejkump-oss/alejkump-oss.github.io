/* Sestavite po korakih. Nič se ne shrani in nič ne pošlje samo: na koncu se odpre SMS ali e-pošta z napisanim sporočilom.
   Cene morajo biti enake kot v cene.html, dodatki.html in marketing.html. */
(function () {
  'use strict';
  var MK = document.body.dataset.vrsta === 'marketing';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var eur = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '.') + ' €'; };
  var form = $('#f'), steps = $$('.step'), cur = 0, foto = '';

  var I = {
    gostilna: '<path d="M14 8v14a6 6 0 0 0 12 0V8M20 8v48M44 8c-7 4-8 14-8 24h8m0-24v48"/>',
    obrt: '<path d="M10 54l26-26M32 14l18 18M28 18l8-8 20 20-8 8zM8 56l6-10 6 6z"/>',
    avto: '<path d="M8 40V30l8-14h32l8 14v10M8 40h48M8 40v8h8v-8M48 40v8h8v-8M14 30h36"/><circle cx="17" cy="35" r="2"/><circle cx="47" cy="35" r="2"/>',
    lepota: '<circle cx="18" cy="46" r="8"/><circle cx="46" cy="46" r="8"/><path d="M23 40L44 8M41 40L20 8"/>',
    nastanitev: '<path d="M8 30L32 10l24 20M14 26v28h36V26M26 54V38h12v16"/>',
    trgovina: '<path d="M10 20h44l-4 34H14zM22 26v-8a10 10 0 0 1 20 0v8"/>',
    drugo: '<rect x="8" y="20" width="48" height="32" rx="4"/><path d="M24 20v-8h16v8M8 34h48"/>'
  };
  var T = {
    gostilna: { h: 'Pri nas je miza že pogrnjena.', s: 'Jedilnik', i: ['Malice', 'Jedi po naročilu', 'Sladice'], v: ['Kaj danes diši iz kuhinje?', 'Prej prazen krožnik, zdaj malica.', 'To je ekipa za šankom.', 'Kdaj rezervirati mizo?', 'Ta teden v ponudbi.'] },
    obrt: { h: 'Delo, ki ostane.', s: 'Kaj delamo', i: ['Izdelava po meri', 'Montaža', 'Popravila'], v: ['Tako nastane izdelek po meri.', 'Prej in potem, isti prostor.', 'To smo mi, v delavnici.', 'Kaj izmeriti pred naročilom?', 'Prosti termini ta mesec.'] },
    avto: { h: 'Vaš avto v pravih rokah.', s: 'Storitve', i: ['Servis', 'Diagnostika', 'Pnevmatike'], v: ['Kaj vse pogledamo na servisu?', 'Prej in potem, isti avto.', 'To smo mi, v delavnici.', 'Kdaj zamenjati olje?', 'Prosti termini ta teden.'] },
    lepota: { h: 'Vzemite si uro zase.', s: 'Storitve', i: ['Striženje', 'Barvanje', 'Nega'], v: ['Kako poteka prvi obisk?', 'Prej in potem, ista stranka.', 'To smo mi, v salonu.', 'Kako negovati doma?', 'Prosti termini ta teden.'] },
    nastanitev: { h: 'Pridite in ostanite še en dan.', s: 'Sobe', i: ['Soba za dva', 'Družinska soba', 'Apartma'], v: ['Poglejte sobo v 20 sekundah.', 'Prej prazna soba, zdaj vaša.', 'Kdo vas pričaka?', 'Kaj videti v okolici?', 'Prosti termini ta mesec.'] },
    trgovina: { h: 'Pridite pogledat, kaj je novega.', s: 'Ponudba', i: ['Novosti', 'Darila', 'Po naročilu'], v: ['Kaj je novega na polici?', 'Prej škatla, zdaj darilo.', 'Kdo vam svetuje?', 'Kako izbrati pravo velikost?', 'Ta teden v ponudbi.'] },
    drugo: { h: 'Povejte, kaj potrebujete.', s: 'Storitve', i: ['Svetovanje', 'Izvedba', 'Podpora'], v: ['Kaj pravzaprav delamo?', 'Prej in potem.', 'To smo mi.', 'Najpogostejše vprašanje strank.', 'Prosti termini ta mesec.'] }
  };

  /* ---------- spletna stran ---------- */
  var P = { osnovna: ['Osnovna', 450, 0, 0], lokalni: ['Lokalni posel', 690, 1, 100], premium: ['Premium', 990, 4, 150], trg15: ['Spletna trgovina, do 15 izdelkov', 1300, 0, 0], trgvec: ['Spletna trgovina, več kot 15 izdelkov', 1500, 0, 0, 'od '] };
  var TRG = function (k) { return k === 'trg15' || k === 'trgvec'; };
  /* vprašalnik s cenami, 2. del: ključ: [ime, cena, vprašanje, enota pri več kosih] */
  var SK = [
    ['Vsebina in videz', { podstran: ['Dodatna podstran', 40, 'Koliko dodatnih podstrani želite?', 'stran'], jezik: ['Dodaten jezik', 90, 'Katere jezike potrebujete poleg slovenščine?', 'jezik'], besedila: ['Pisanje besedil', 25, 'Imate besedila ali naj jih napišem jaz?', 'stran'], fotke: ['Fotografije / AI slike in obdelava', 40, 'Imate svoje fotografije ali potrebujete AI slike?'], logo: ['Logotip', 90, 'Že imate logotip ali ga potrebujete na novo?'], video: ['Video v ozadju', 50, 'Imate posnetek ali naj ga pripravim jaz?'], anim: ['Premium animacije in 3D učinki', 90, 'Želite dodatne gibljive učinke?'], galerija: ['Galerija s filtri', 50, 'Katere kategorije naj ima galerija?'], prej: ['Drsnik prej/potem', 30, 'Imate slike za prikaz prej in potem?'], cenik: ['Interaktiven meni / cenik / katalog', 30, 'Imate cenik ali katalog že pripravljen?'], ocene: ['Prikaz Google ocen', 30, 'Imate Google profil podjetja z ocenami?'], faq: ['Pogosta vprašanja', 20, 'Kaj vas stranke najpogosteje vprašajo?'], ekipa: ['Predstavitev ekipe', 30, 'Želite na strani predstaviti svojo ekipo?'], mnenja: ['Mnenja strank in primeri', 30, 'Imate mnenja ali primere, ki jih lahko uporabim?'], sprehod: ['360° virtualni sprehod', 50, 'Imate že posnet 360° sprehod po prostoru?'], omrezja: ['Prikaz družbenih omrežij', 30, 'Želite na strani prikazovati svoje objave?'] }],
    ['Iskanje in merjenje', { blog: ['Blog / novice', 90, 'Boste redno objavljali novice?'], cms: ['Urejanje vsebine sami', 120, 'Želite besedila in slike urejati sami?'], analitika: ['Napredna analitika', 60, 'Boste uporabljali oglase Meta ali Google? Obiski brez piškotkov so že vključeni.'], prenos: ['Prenos stare strani in preusmeritve', 40, 'Naj staro stran ugasnem in preusmerim na novo?'] }],
    ['Poslovna orodja', { termin: ['Naročanje na termin / rezervacije', 150, 'Že uporabljate kakšen sistem? Povezava nanj je brezplačna.'], kartica: ['Spletna plačila s kartico', 90, 'Potrebujete plačila s kartico na strani?'], boni: ['Darilni boni', 120, 'Prodajate darilne bone?'], kalkulator: ['Kalkulator cene / ponudbe', 150, 'Je vašo ceno mogoče izračunati po pravilih?'], obrazci: ['Napredni obrazci', 70, 'Katere podatke morajo stranke oddati?'], ai: ['AI klepetalnik', 180, 'Želite samodejne odgovore na pogosta vprašanja?'], emaili: ['Avtomatski e-maili', 60, 'Katera sporočila naj se pošiljajo sama?'], pwa: ['Aplikacija za telefon', 180, 'Želite, da si stranke stran namestijo kot aplikacijo?'], koledar: ['Koledar dogodkov s prijavami', 90, 'Organizirate dogodke, na katere se ljudje prijavljajo?'], novice: ['Prijava na e-novice', 50, 'Uporabljate orodje za e-novice?'], okna: ['Pojavna okna in zbiranje kontaktov', 50, 'Želite zbirati kontakte obiskovalcev?'], klepet: ['Klepet v živo', 30, 'Želite, da vam stranke pišejo v klepetu?'], gumba: ['Gumba WhatsApp in Viber', 20, 'Uporabljate WhatsApp ali Viber s strankami?'] }],
    ['Napredni sistemi', { racuni: ['Uporabniški računi / prijava', 180, 'Potrebujejo obiskovalci svoj račun?'], portal: ['Portal za stranke', 390, 'Kaj naj stranke vidijo v svojem portalu?'], clani: ['Članska cona / spletni tečaji', 300, 'Želite prodajati dostop do vsebine ali tečajev?'], imenik: ['Oglasnik / imenik', 390, 'Kaj naj vsebuje in kdo ga ureja?'], plosca: ['Interna nadzorna plošča', 390, 'Katere podatke bi radi spremljali?'] }],
    ['Povezave in avtomatizacija', { api: ['Povezava z drugim sistemom', 120, 'S katerimi sistemi naj se stran poveže?', 'povezava'], avto: ['Avtomatizacija opravil', 120, 'Katero ponavljajoče se opravilo bi radi avtomatizirali?'] }],
    ['Dostopnost in oglaševanje', { dostop: ['Dostopnost', 50, 'Potrebujete večje črke in kontrast za slabovidne?'], pristajalna: ['Pristajalna stran za oglase', 90, 'Boste oglaševali točno določeno akcijo ali izdelek?', 'stran'] }],
    ['Dodatki k spletni trgovini', { dostava: ['Povezava z dostavo', 60, 'Kateri dostavni sistem uporabljate?'], popust: ['Kode za popust', 40, 'Želite ponujati kode za popust?'], kosarica: ['Opomnik za zapuščeno košarico', 60, 'Želite samodejni opomnik, če nakup ni zaključen?'], zaloga: ['Sinhronizacija zaloge', 180, 'Kje zdaj vodite zalogo?'], narocnine: ['Naročnine / članstva', 250, 'Želite ponujati naročniške pakete?'], zelje: ['Seznam želja, ocene, podobni izdelki', 60, 'Želite, da stranke ocenjujejo izdelke?'], razlicice: ['Različice izdelkov', 40, 'Imajo izdelki različne velikosti ali barve?'], uvoz: ['Množični uvoz izdelkov iz Excela', 50, 'Imate seznam izdelkov že v Excelu?'], pravni: ['Pravni teksti trgovine', 60, 'Imate že pripravljene pogoje in pravila vračil?'], blagajna: ['Povezava z davčno blagajno / računovodstvom', 120, 'Kateri program uporabljate?'] }]
  ];
  /* funkcije, ki so v paketu že vključene (ne porabijo dodatkov po izbiri) */
  var F0 = ['gumba', 'faq'], F1 = F0.concat(['cenik', 'galerija', 'mnenja', 'ocene', 'ekipa', 'omrezja']);
  var FT = F0.concat(['kartica', 'popust', 'razlicice', 'pravni']);
  var F = { osnovna: F0, lokalni: F1, premium: F1.concat(['besedila', 'fotke', 'prej', 'video', 'anim', 'prenos', 'dostop']), trg15: FT, trgvec: FT };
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

  function dark(hex) { var n = parseInt(hex.slice(1), 16), f = function (c) { c /= 255; return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }; return .2126 * f(n >> 16) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255) > .18; }
  function icon(t) { return '<svg class="ic" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + I[t] + '</svg>'; }

  var scr = $('.scr'), lastParts = null, lastP = '', auto = {};
  function ul(a) { return '<ul>' + a.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>'; }
  function names(a) { return a.map(function (k) { return A[k][0]; }); }
  function stDod(n) { return n + (n === 1 ? ' funkcijo' : n === 2 ? ' funkciji' : n < 5 ? ' funkcije' : ' funkcij'); }
  /* ob menjavi paketa: vključene funkcije so že izbrane, ostale se razdelijo na »brez doplačila« in »za doplačilo« */
  function arrange(p) {
    lastP = p; lastParts = null;
    Object.keys(A).forEach(function (k) {
      var row = $('.row[data-k="' + k + '"]', form), b = $('input', row), n = inn(k, p), free = !n && P[p][2] && A[k][1] <= P[p][3];
      if (n && !b.checked) { b.checked = true; auto[k] = 1; } else if (!n && auto[k]) { b.checked = false; delete auto[k]; }
      (n ? $('#d-in .rows') : $((free ? '#d-free' : '#d-pay') + ' [data-g="' + b.dataset.g + '"] .rows')).appendChild(row);
    });
    $('#d-in .lbl').textContent = 'Že v paketu ' + P[p][0]; $('#d-free').hidden = !P[p][2];
    $('#d-free .lbl').textContent = 'Izberite še ' + stDod(P[p][2]) + ' brez doplačila';
    $('#d-pay .lbl').textContent = 'Za doplačilo'; $$('#d-pay .grp').forEach(function (g, i) { g.open = !P[p][2] && !i; });
    $('#vse').innerHTML = '<h3>' + P[p][0] + ': vse to je v ceni</h3><div class="kaj"><div><h4>Stran</h4>' + ul(OBS[p].concat(OB)) + '</div><div><h4>Funkcije</h4>' + ul(names(F[p]).concat(P[p][2] ? ['<b>+ ' + stDod(P[p][2]).replace('funkcijo', 'funkcija') + ' po vaši izbiri</b> (do ' + eur(P[p][3]) + (P[p][2] > 1 ? ' vsaka' : '') + ')'] : [])) + '<p class="small">Te funkcije bi posebej stale ' + eur(vr(p)) + '.</p></div></div><p class="small">Ni v ceni: gostovanje in vzdrževanje od drugega meseca (' + (TRG(p) ? 50 : 30) + ' € na mesec, neobvezno), podaljšanje domene po prvem letu in funkcije, ki jih dodate zraven.</p>';
    $('#deli').textContent = p === 'osnovna' ? 'Ti deli so že v ceni. V paketu Osnovna so vsi na eni strani.' : TRG(p) ? 'Ti deli so že v ceni, poleg izdelkov.' : 'Ti deli so že v ceni. Razporedim jih na največ 5 podstrani.';
  }
  function drawWeb() {
    if (val('paket') !== lastP) arrange(val('paket'));
    var t = val('dejavnost'), x = T[t], ime = val('ime') || 'Vaše podjetje', kraj = val('kraj'), add = many('dodatek').filter(function (k) { return ok(k, val('paket')); }), del = many('del'), a = val('barva'), slog = val('slog');
    var S = { temen: ['#121214', '#f4f1ea', '#222226', 'rgba(255,255,255,.16)', 'var(--disp)', 800, '17cqw', 'uppercase', '2.5cqw'], svetel: ['#ffffff', '#15171a', '#eef0f2', 'rgba(0,0,0,.13)', 'var(--body)', 700, '12cqw', 'none', '6cqw'], topel: ['#f4eadb', '#2d2018', '#e6d6bf', 'rgba(60,35,15,.2)', '"Instrument Serif",Georgia,serif', 400, '15cqw', 'none', '1cqw'] }[slog];
    var css = { '--pb': S[0], '--pi': S[1], '--pc': S[2], '--pl': S[3], '--pf': S[4], '--pw': S[5], '--ps': S[6], '--pt': S[7], '--pr': S[8], '--pf2': 'var(--body)', '--pa': a, '--po': dark(a) ? '#0b0b0c' : '#fff' };
    var has = function (k) { return add.indexOf(k) >= 0; }, o = [];
    var sec = function (k, h, b) { o.push('<section data-k="' + k + '"><h4>' + h + '</h4>' + b + '</section>'); };
    var li = function (a) { return a.map(function (r) { return '<div class="li"><span>' + r[0] + '</span><span>' + (r[1] || '') + '</span></div>'; }).join(''); };
    var trg = TRG(val('paket'));
    var ph = function (a) { return '<div class="g">' + a.map(function (r) { return '<i>' + r + '</i>'; }).join('') + '</div>'; };
    var bg = foto ? 'linear-gradient(180deg,rgba(0,0,0,.1),rgba(0,0,0,.72)),url(' + foto + ')' : 'radial-gradient(80% 60% at 85% 15%,' + a + '55,transparent),' + S[2];
    var head = '<div class="n"><span>' + (has('logo') ? '◆ ' : '') + esc(ime) + '</span>' + (has('jezik') ? '<small>SL · EN</small>' : '') + (trg ? '<small>Košarica (0)</small>' : '') + '<u></u></div><div class="h' + (foto ? ' foto' : '') + '" data-k="video">' + (foto ? '' : icon(t)) + (has('video') ? '<small>▶ video v ozadju</small>' : '') + '<h3>' + esc(val('stavek') || x.h) + '</h3>' + (kraj ? '<span>' + esc(kraj) + '</span>' : '') + '<span class="bt">' + (has('termin') ? 'Naročite se' : 'Pokličite') + '</span></div>';
    if (trg) sec('trg', 'Izdelki', ph(['izdelek<br>cena', 'izdelek<br>cena', 'izdelek<br>cena', 'izdelek<br>cena']) + '<br><span class="bt">V košarico</span>');
    if (del.indexOf('storitve') >= 0) sec('storitve', x.s, li(x.i.map(function (n) { return [n, has('cenik') ? 'cena' : '']; })));
    else if (has('cenik')) sec('cenik', 'Cenik', li(x.i.map(function (n) { return [n, 'cena']; })));
    if (del.indexOf('onas') >= 0) sec('onas', 'O nas', '<p>Tukaj bo vaša zgodba: kdo ste in zakaj ljudje pridejo k vam.</p>');
    if (del.indexOf('slike') >= 0) sec('slike', 'Fotografije', ph(['vaša slika', 'vaša slika', 'vaša slika', 'vaša slika']));
    if (has('galerija')) sec('galerija', 'Galerija', '<p style="margin-bottom:3cqw">Vse · ' + x.i.join(' · ') + '</p>' + ph(['vaše delo', 'vaše delo']));
    if (has('prej')) sec('prej', 'Prej in potem', ph(['prej', 'potem']));
    if (has('ekipa')) sec('ekipa', 'Ekipa', ph(['ime in slika', 'ime in slika']));
    if (has('mnenja')) sec('mnenja', 'Mnenja strank', '<p>Tukaj bodo prava mnenja vaših strank.</p>');
    if (has('termin')) sec('termin', 'Naročite se', li([['Izberite dan', '›'], ['Izberite uro', '›']]));
    if (has('faq')) sec('faq', 'Vprašanja', li([['Kako se naročim?', '+'], ['Kje parkiram?', '+']]));
    if (del.indexOf('cas') >= 0) sec('cas', 'Delovni čas', li([['Pon–pet', 'vaš čas'], ['Sobota', 'vaš čas']]));
    if (del.indexOf('kje') >= 0) sec('kje', 'Kje smo', '<div class="map">●</div><p style="margin-top:3cqw">' + (esc(kraj) || 'Vaš naslov') + '</p>');
    if (del.indexOf('obrazec') >= 0) sec('obrazec', 'Pišite nam', li([['Ime', ''], ['Sporočilo', '']]) + '<br><span class="bt">Pošljite</span>');
    var G = { fotke: ['Fotografije', ph(['urejena slika', 'urejena slika'])], ocene: ['Google ocene', '<p>Tukaj bo vaša prava ocena z Googla.</p>'], sprehod: ['Sprehod 360°', '<div class="map">360°</div>'], omrezja: ['Zadnje objave', ph(['vaša objava', 'vaša objava'])], blog: ['Novice', li([['Vaša zadnja novica', '›'], ['Prejšnja novica', '›']])], kartica: ['Plačilo', '<span class="bt">Plačajte s kartico</span>'], boni: ['Darilni bon', '<span class="bt">Podarite bon</span>'], kalkulator: ['Izračunajte ceno', li([['Količina', '−  1  +'], ['Cena', 'izračun']])], obrazci: ['Povpraševanje', li([['1. korak', '✓'], ['2. korak', '›'], ['Priložite datoteko', '+']])], ai: ['Pomočnik', '<p>Pozdravljeni, kaj vas zanima?</p>'], koledar: ['Dogodki', li([['Vaš dogodek', 'Prijava']])], novice: ['E-novice', li([['Vaš e-naslov', '›']])], okna: ['Ne zamudite', '<span class="bt">Pustite kontakt</span>'], klepet: ['Klepet v živo', '<span class="bt">Pišite nam</span>'], racuni: ['Moj račun', '<span class="bt">Prijava</span>'], portal: ['Portal za stranke', li([['Moja naročila', '›'], ['Moji dokumenti', '›']])], clani: ['Za člane', li([['Tečaj 1', '›'], ['Tečaj 2', '›']])], imenik: ['Imenik', li([['Iskanje', '⌕'], ['Vnos v imeniku', '›']])], dostava: ['Dostava', '<p>Izbira dostave ob nakupu.</p>'], popust: ['Koda za popust', li([['Vpišite kodo', '›']])], razlicice: ['Velikost in barva', li([['Velikost', 'S  M  L'], ['Barva', '● ○ ○']])], zelje: ['Podobni izdelki', ph(['izdelek', 'izdelek'])], narocnine: ['Naročnina', '<span class="bt">Naročite se</span>'], pravni: ['Pogoji in vračila', li([['Splošni pogoji', '›'], ['Odstop od pogodbe', '›']])] };
    Object.keys(G).forEach(function (k) { if (has(k) && !(k === 'fotke' && del.indexOf('slike') >= 0)) sec(k, G[k][0], G[k][1]); });
    if (has('gumba')) sec('gumba', 'Hiter stik', '<span class="bt">WhatsApp</span> <span class="bt">Viber</span>');
    var top = scr.scrollTop;
    scr.innerHTML = '<div class="pv">' + head + o.join('') + '<div class="ft">© ' + esc(ime) + '</div></div>';
    var pv = scr.firstChild; Object.keys(css).forEach(function (k) { pv.style.setProperty(k, css[k]); }); $('.h', pv).style.backgroundImage = bg;
    if (!foto) $('.h', pv).style.background = bg;
    scr.scrollTop = top;
    var parts = del.concat(add), nw = lastParts && parts.filter(function (k) { return lastParts.indexOf(k) < 0; })[0];
    if (nw) { var el = $('[data-k="' + (nw === 'cenik' && del.indexOf('storitve') >= 0 ? 'storitve' : nw) + '"]', pv); if (el) { scr.scrollTop = el.offsetTop - 30; el.classList.add('hit'); } else scr.scrollTop = 0; }
    lastParts = parts;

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

  var capI = 0, capKey = '';
  function drawMk(force) {
    var t = val('dejavnost'), x = T[t], c = mkCost(), th = many('tema'); if (!th.length) th = ['0'];
    var line = x.v[+th[capI % th.length]], key = [t, line, val('ime')].join('|');
    var L = ['zgoraj', 0], w = line.split(' '), mid = w.reduce(function (m, s, i) { return s.length > w[m].length ? i : m; }, 0);
    var tl = [], v = c.p[3] + c.v, o = c.p[4] + c.o, ad = c.p[5], tot = v + o + ad, n = Math.max(28, Math.ceil(tot / 7) * 7);
    for (var i = 0; i < n; i++) tl.push('');
    var bag = []; for (i = 0; i < Math.max(v, o, ad); i++) { if (i < v) bag.push('a'); if (i < o) bag.push('o'); if (i < ad) bag.push('ad'); }
    bag.forEach(function (b, j) { tl[Math.floor(j * n / bag.length)] = b; });
    var html = '<div class="bar"><i></i></div><div class="who">' + esc(val('ime') || 'Vaše podjetje') + '</div><div class="cap">' + w.map(function (s, i) { return '<span style="--i:' + i + '"' + (i === mid ? ' class="k"' : '') + '>' + esc(s) + '</span>'; }).join('') + '</div>';
    if (!$('.mk', scr)) scr.innerHTML = '<div class="mk"><div class="v"></div><div class="m"></div></div>';
    if (force || key !== capKey) { $('.mk .v', scr).innerHTML = icon(t) + html; capKey = key; }
    var forms = function (n, a) { var r = n % 100; return n + ' ' + (r === 1 ? a[0] : r === 2 ? a[1] : r === 3 || r === 4 ? a[2] : a[3]); };
    $('.mk .m', scr).innerHTML = '<b>' + (c.p[2] ? 'Vaš mesec' : 'Kaj dobite') + '</b><div class="tl">' + tl.map(function (b) { return '<i class="' + b + '">' + ({ a: '▶', o: '▢', ad: '€' }[b] || '') + '</i>'; }).join('') + '</div><div class="lg">' + (v ? '<span>▶ ' + forms(v, ['video', 'videa', 'videi', 'videov']) + '</span>' : '') + (o ? '<span>▢ ' + forms(o, ['objava', 'objavi', 'objave', 'objav']) + '</span>' : '') + (ad ? '<span>€ ' + forms(ad, ['oglas', 'oglasa', 'oglasi', 'oglasov']) + '</span>' : '') + '</div>';
    $('.mk', scr).style.setProperty('--ma', '#ff4b2b88');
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
      r.push(['V ceni paketa', OBS[pk].concat(OB).join(', '), 1], ['Funkcije v paketu', names(vp).join(', ') || 'brez']);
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
    $('#dod').innerHTML = '<div id="d-in"><p class="lbl"></p><p class="small">Odznačite, česar ne potrebujete.</p><div class="rows"></div></div><div id="d-free"><p class="lbl"></p>' + grps() + '</div><div id="d-pay"><p class="lbl"></p>' + grps() + '</div>';
    $('#d-in .rows').innerHTML = SK.map(function (g) { return rowsHtml(g[1], 'dodatek'); }).join('');
    SK.forEach(function (g, i) { Object.keys(g[1]).forEach(function (k) { $('#d-in input[value="' + k + '"]').dataset.g = i; }); });
    $('#mes').innerHTML = rowsHtml(ME, 'mesec'); }
  form.addEventListener('change', function (e) { var k = e.target.closest('.row') && $('.kos', e.target.closest('.row')); if (k) k.hidden = !e.target.checked; });
  $$('[data-q]').forEach(function (b) { b.addEventListener('click', function () { var k = b.dataset.q.slice(0, -1); kos[k] = Math.min(20, Math.max(1, (kos[k] || 1) + (b.dataset.q.slice(-1) === '+' ? 1 : -1))); $('output', b.parentNode).textContent = kos[k]; draw(); }); });

  form.addEventListener('input', function (e) { if (e.target.type === 'file') return; if (e.target.name === 'cilj') mkPacks(); if (e.target.name === 'ime') $('#err').textContent = ''; draw(); });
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
  var fi = $('#foto'); if (fi) fi.addEventListener('change', function () { if (foto) URL.revokeObjectURL(foto); foto = fi.files[0] ? URL.createObjectURL(fi.files[0]) : ''; scr.scrollTop = 0; draw(); });

  var q = (location.search.match(/[?&]paket=([a-z]+)/) || [])[1];
  if (MK) { var cz = q && Object.keys(CILJ).filter(function (k) { return CILJ[k].indexOf(q) >= 0; })[0]; if (cz) $('input[name=cilj][value=' + cz + ']').checked = true; mkPacks(); if (cz) $('input[name=paket][value=' + q + ']').checked = true; setInterval(function () { if (document.hidden) return; capI++; drawMk(true); }, 3600); }
  else if (P[q]) $('input[name=paket][value=' + q + ']').checked = true;
  show(0); draw(); $('#app').hidden = false;
})();
