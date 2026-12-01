/*! Tro Do Way - widget juridische teksten (voorwaarden, privacy, cookies). Concept 1-12-2026.
 *  Zoekt <div class="tdw-jur" data-doc="voorwaarden|privacy|cookies"> en zet de tekst uit
 *  teksten/<doc>.<taal>.md erin. Taal = data-lang, anders <html lang>. Ontbreekt die taal: Nederlandse tekst + korte melding.
 *  Geen cookies, geen localStorage, geen tracking, geen externe bibliotheken.
 */
(function () {
  'use strict';
  if (window.tdwJur) { window.tdwJur.scan(); return; }

  var me = document.currentScript;
  var BASE = (me && me.getAttribute('data-base')) || 'https://trodoway.github.io/trodoway-juridisch/';
  var V = (me && me.getAttribute('data-v')) || '';
  var STD = 'nl';
  var DOCS = { voorwaarden: 1, privacy: 1, cookies: 1 };

  var T = {
    nl: { inhoud: 'Inhoud', bijg: 'Laatst bijgewerkt', versie: 'Versie', print: 'Afdrukken / pdf', laad: 'De tekst wordt geladen…',
      fout: 'Deze tekst kan nu even niet geladen worden.', ruw: 'Lees hem als tekstbestand', mail: 'of mail naar',
      vert: 'Deze tekst is nog niet vertaald. Hieronder lees je de Nederlandse versie.', top: 'Naar boven' },
    fr: { inhoud: 'Sommaire', bijg: 'Dernière mise à jour', versie: 'Version', print: 'Imprimer / pdf', laad: 'Chargement du texte…',
      fout: 'Ce texte ne peut pas être chargé pour le moment.', ruw: 'Lire la version texte', mail: 'ou écrivez à',
      vert: 'Ce texte n’est pas encore traduit. Voici la version néerlandaise.', top: 'Haut de page' },
    en: { inhoud: 'Contents', bijg: 'Last updated', versie: 'Version', print: 'Print / pdf', laad: 'Loading…',
      fout: 'This text cannot be loaded right now.', ruw: 'Read the plain-text version', mail: 'or email',
      vert: 'This text has not been translated yet. Below is the Dutch version.', top: 'Back to top' },
    de: { inhoud: 'Inhalt', bijg: 'Zuletzt aktualisiert', versie: 'Version', print: 'Drucken / pdf', laad: 'Text wird geladen…',
      fout: 'Dieser Text kann gerade nicht geladen werden.', ruw: 'Als Textdatei lesen', mail: 'oder schreiben Sie an',
      vert: 'Dieser Text ist noch nicht übersetzt. Unten finden Sie die niederländische Fassung.', top: 'Nach oben' }
  };

  var CSS = [
    '.tdw-jur{--g:#22693b;--gd:#1a522e;--ink:#1f2a22;--mut:#66736a;--lijn:#d5ded7;--zacht:#f3f7f3;--geel:#f0b429;color:var(--ink);font-family:inherit;line-height:1.6;max-width:1100px;margin:0 auto;padding:16px;min-height:40vh}',
    '.tdw-jur *{box-sizing:border-box}',
    '.tdw-jur .tj-kop{border-bottom:1px solid var(--lijn);padding-bottom:12px;margin-bottom:16px}',
    '.tdw-jur h1{font-size:1.75rem;line-height:1.25;margin:0 0 4px}',
    '.tdw-jur .tj-sub{margin:0 0 6px;color:var(--mut);font-size:1rem}',
    '.tdw-jur .tj-meta{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;margin:0;font-size:.88rem;color:var(--mut)}',
    '.tdw-jur .tj-knop{background:none;border:1px solid var(--lijn);border-radius:8px;padding:6px 12px;font:inherit;font-size:.85rem;color:var(--g);cursor:pointer}',
    '.tdw-jur .tj-knop:hover{border-color:var(--g)}',
    '.tdw-jur .tj-let{background:#fff8e6;border-left:4px solid var(--geel);border-radius:8px;padding:10px 14px;margin:0 0 16px;font-size:.95rem}',
    '.tdw-jur .tj-toc{background:var(--zacht);border-radius:12px;padding:4px 16px;margin:0 0 20px}',
    '.tdw-jur .tj-toc summary{cursor:pointer;font-weight:600;padding:10px 0;list-style-position:inside}',
    '.tdw-jur .tj-toc ol{list-style:none;margin:0 0 12px;padding:0}',
    '.tdw-jur .tj-toc li{margin:0;border-top:1px solid #e3e9e4}',
    '.tdw-jur .tj-toc a{display:block;padding:8px 0;color:var(--ink);text-decoration:none;font-size:.93rem}',
    '.tdw-jur .tj-toc a:hover,.tdw-jur .tj-toc a:focus{color:var(--g);text-decoration:underline}',
    '.tdw-jur .tj-tekst{max-width:72ch;min-width:0}',
    '.tdw-jur .tj-tekst h2{font-size:1.3rem;margin:32px 0 10px;scroll-margin-top:110px}',
    '.tdw-jur .tj-tekst h3{font-size:1.08rem;margin:22px 0 8px;scroll-margin-top:110px}',
    '.tdw-jur .tj-tekst p{margin:0 0 12px}',
    '.tdw-jur .tj-tekst ol,.tdw-jur .tj-tekst ul{margin:0 0 14px;padding-left:1.5em}',
    '.tdw-jur .tj-tekst li{margin:0 0 8px}',
    '.tdw-jur .tj-tekst a{color:var(--g);text-decoration:underline;overflow-wrap:anywhere}',
    '.tdw-jur .tj-tabel{overflow-x:auto;margin:0 0 16px;border:1px solid var(--lijn);border-radius:10px}',
    '.tdw-jur table{border-collapse:collapse;width:100%;font-size:.92rem}',
    '.tdw-jur th,.tdw-jur td{text-align:left;vertical-align:top;padding:8px 10px;border-bottom:1px solid #e3e9e4}',
    '.tdw-jur th{background:var(--zacht);font-weight:600}',
    '.tdw-jur tr:last-child td{border-bottom:0}',
    '.tdw-jur .tj-top{display:inline-block;margin-top:24px;font-size:.88rem;color:var(--g)}',
    '.tdw-jur .tj-laad{color:var(--mut)}',
    '@media (min-width:960px){.tdw-jur .tj-romp{display:grid;grid-template-columns:260px minmax(0,1fr);gap:40px;align-items:start}',
    '.tdw-jur .tj-toc{position:sticky;top:100px;max-height:calc(100vh - 120px);overflow:auto;margin:0}',
    '.tdw-jur .tj-toc summary{pointer-events:none;list-style:none}.tdw-jur .tj-toc summary::-webkit-details-marker{display:none}',
    '.tdw-jur h1{font-size:2.1rem}}',
    '@media print{body:has(.tdw-jur) #wrapwrap>header,body:has(.tdw-jur) #wrapwrap>footer,body:has(.tdw-jur) header#top,body:has(.tdw-jur) footer#bottom,body:has(.tdw-jur) #o_cookies_bar,body:has(.tdw-jur) .o_cookies_discrete,',
    '.tdw-jur .tj-toc,.tdw-jur .tj-knop,.tdw-jur .tj-top{display:none!important}',
    '.tdw-jur{max-width:none;padding:0;font-size:11pt;color:#000}.tdw-jur .tj-romp{display:block}.tdw-jur .tj-tekst{max-width:none}',
    '.tdw-jur .tj-tekst h2,.tdw-jur .tj-tekst h3{break-after:avoid}.tdw-jur li,.tdw-jur tr{break-inside:avoid}',
    '.tdw-jur .tj-tekst a{color:#000}.tdw-jur .tj-tabel{overflow:visible;border:0}}'
  ].join('\n');

  function taalVan(el) {
    var l = (el.getAttribute('data-lang') || document.documentElement.lang || STD).slice(0, 2).toLowerCase();
    return /^[a-z]{2}$/.test(l) ? l : STD;
  }
  function tt(l) { return T[l] || T.en; }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function veiligeUrl(u) {
    u = u.replace(/&amp;/g, '&');
    return /^(https?:|mailto:|tel:|#|\/)/i.test(u) ? u : '#';
  }
  function slug(s, gebruikt) {
    var b = s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'deel';
    var id = b, n = 2;
    while (gebruikt[id] || document.getElementById(id)) id = b + '-' + n++;
    gebruikt[id] = 1;
    return id;
  }

  // ---- lichte Markdown-renderer (koppen, alinea's, lijsten, tabellen, vet, cursief, links, harde regeleinden) ----
  function inline(s) {
    var h = esc(s);
    h = h.replace(/`([^`]+)`/g, '<code>$1</code>');
    h = h.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, tekst, url) {
      var u = veiligeUrl(url);
      var extern = /^https?:/i.test(u) && !/^https?:\/\/(www\.)?trodoway\.be/i.test(u);
      return '<a href="' + esc(u) + '"' + (extern ? ' target="_blank" rel="noopener"' : '') + '>' + tekst + '</a>';
    });
    h = h.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
    h = h.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<em>$2</em>');
    return h;
  }
  function frontMatter(md) {
    var m = md.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
    var fm = {};
    if (!m) return { fm: fm, body: md };
    m[1].split(/\r?\n/).forEach(function (r) {
      var k = r.match(/^([A-Za-z_]+):\s*(.*)$/);
      if (k) fm[k[1]] = k[2].replace(/^["']|["']$/g, '');
    });
    return { fm: fm, body: md.slice(m[0].length) };
  }
  function render(body, toc, gebruikt) {
    var r = body.replace(/\r/g, '').split('\n'), i = 0, out = [];
    function isLijst(s) { return /^\s*(\d+\.|[-*+])\s+/.test(s); }
    while (i < r.length) {
      var l = r[i];
      if (!l.trim()) { i++; continue; }
      var h = l.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/);
      if (h) {
        var niv = Math.min(Math.max(h[1].length, 2), 4), inh = inline(h[2]), id = slug(h[2], gebruikt);
        if (niv === 2) toc.push({ id: id, html: inh });
        out.push('<h' + niv + ' id="' + id + '">' + inh + '</h' + niv + '>');
        i++; continue;
      }
      if (/^(-{3,}|\*{3,})\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
      if (/^\s*\|/.test(l) && r[i + 1] && /^\s*\|?\s*:?-{3,}/.test(r[i + 1])) {
        var cellen = function (s) { return s.trim().replace(/\\\|/g, '\u0000').replace(/^\||\|$/g, '').split('|').map(function (c) { return inline(c.trim().replace(/\u0000/g, '|')); }); };
        var kop = cellen(l), rijen = [];
        i += 2;
        while (i < r.length && /^\s*\|/.test(r[i])) rijen.push(cellen(r[i++]));
        out.push('<div class="tj-tabel"><table><thead><tr>' + kop.map(function (c) { return '<th scope="col">' + c + '</th>'; }).join('') +
          '</tr></thead><tbody>' + rijen.map(function (rw) { return '<tr>' + rw.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>');
        continue;
      }
      if (isLijst(l)) {
        var geord = /^\s*\d+\./.test(l), start = geord ? parseInt(l, 10) : 1, items = [];
        while (i < r.length && (isLijst(r[i]) || (r[i].trim() && /^\s{2,}/.test(r[i]) && items.length))) {
          if (isLijst(r[i])) items.push(r[i].replace(/^\s*(\d+\.|[-*+])\s+/, ''));
          else items[items.length - 1] += '\n' + r[i].trim();
          i++;
        }
        out.push((geord ? '<ol' + (start !== 1 ? ' start="' + start + '"' : '') + '>' : '<ul>') +
          items.map(function (it) { return '<li>' + inline(it).replace(/\n/g, ' ') + '</li>'; }).join('') + (geord ? '</ol>' : '</ul>'));
        continue;
      }
      var p = [r[i++]];
      while (i < r.length && r[i].trim() && !/^#{1,6}\s/.test(r[i]) && !isLijst(r[i]) && !/^\s*\|/.test(r[i])) p.push(r[i++]);
      out.push('<p>' + p.map(function (s, j) { return inline(s.replace(/\s+$/, '')) + (j < p.length - 1 ? (/ {2,}$|\\$/.test(s) ? '<br>' : ' ') : ''); }).join('') + '</p>');
    }
    return out.join('\n');
  }
  function datum(iso, l) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return esc(iso || '');
    try {
      return new Intl.DateTimeFormat(l === 'nl' ? 'nl-BE' : l, { day: 'numeric', month: 'long', year: 'numeric' })
        .format(new Date(+m[1], +m[2] - 1, +m[3]));
    } catch (e) { return m[3] + '-' + m[2] + '-' + m[1]; }
  }

  function haal(doc, taal) {
    return fetch(BASE + 'teksten/' + doc + '.' + taal + '.md' + (V ? '?v=' + encodeURIComponent(V) : ''), { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); });
  }

  function toon(el, md, tekstTaal, paginaTaal, vertaalMelding) {
    var t = tt(paginaTaal), d = frontMatter(md), fm = d.fm, toc = [], gebruikt = {};
    var tekst = render(d.body, toc, gebruikt);
    var metTitel = el.getAttribute('data-titel') !== 'nee';
    var kopId = slug('tdw-jur-' + (fm.doc || el.getAttribute('data-doc')), gebruikt);
    var h = '<article class="tj-art" lang="' + esc(tekstTaal) + '" aria-labelledby="' + kopId + '">';
    h += '<div class="tj-kop">' +
      (metTitel ? '<h1 id="' + kopId + '">' + inline(fm.titel || '') + '</h1>' : '<span id="' + kopId + '" hidden>' + inline(fm.titel || '') + '</span>') +
      (fm.ondertitel ? '<p class="tj-sub">' + inline(fm.ondertitel) + '</p>' : '') +
      '<p class="tj-meta" lang="' + esc(paginaTaal) + '">' +
      (fm.bijgewerkt ? '<span>' + t.bijg + ': <time datetime="' + esc(fm.bijgewerkt) + '">' + datum(fm.bijgewerkt, paginaTaal) + '</time></span>' : '') +
      (fm.versie ? '<span>' + t.versie + ': ' + esc(fm.versie) + '</span>' : '') +
      '<button type="button" class="tj-knop" data-tj="print">' + t.print + '</button></p></div>';
    if (vertaalMelding) h += '<p class="tj-let" role="note" lang="' + esc(paginaTaal) + '">' + t.vert + '</p>';
    h += '<div class="tj-romp">';
    if (toc.length > 1) {
      h += '<nav class="tj-toc" aria-label="' + t.inhoud + '" lang="' + esc(paginaTaal) + '"><details' + (window.matchMedia('(min-width:960px)').matches ? ' open' : '') + '><summary>' + t.inhoud + '</summary><ol>' +
        toc.map(function (x) { return '<li><a href="#' + x.id + '">' + x.html + '</a></li>'; }).join('') + '</ol></details></nav>';
    }
    h += '<div class="tj-tekst">' + tekst + '<a class="tj-top" href="#' + kopId + '" lang="' + esc(paginaTaal) + '">↑ ' + t.top + '</a></div></div></article>';
    el.innerHTML = h;
    el.setAttribute('data-klaar', '1');
    el.querySelector('[data-tj="print"]').addEventListener('click', function () {
      window.print();
    });
    // inhoudsopgave op mobiel dichtklappen na een keuze
    var det = el.querySelector('.tj-toc details');
    if (det) det.addEventListener('click', function (e) {
      if (e.target.closest('a') && !window.matchMedia('(min-width:960px)').matches) det.open = false;
    });
    if (location.hash) {
      var doel = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (doel && el.contains(doel)) setTimeout(function () { doel.scrollIntoView(); }, 0);
    }
  }

  function fout(el, doc, l) {
    var t = tt(l), ruw = BASE + 'teksten/' + doc + '.' + STD + '.md';
    el.innerHTML = '<p class="tj-let" role="alert">' + t.fout + ' <a href="' + esc(ruw) + '">' + t.ruw + '</a> ' + t.mail +
      ' <a href="mailto:info@trodoway.be">info@trodoway.be</a>.</p>';
    el.setAttribute('data-klaar', 'fout');
  }

  function laad(el) {
    if (el.getAttribute('data-tj-bezig')) return;
    el.setAttribute('data-tj-bezig', '1');
    var doc = el.getAttribute('data-doc'), l = taalVan(el);
    if (!DOCS[doc]) { el.textContent = ''; return; }
    if (!el.getAttribute('data-klaar')) el.innerHTML = '<p class="tj-laad">' + tt(l).laad + '</p>';
    haal(doc, l).then(function (md) { toon(el, md, l, l, false); }, function () {
      if (l === STD) throw 0;
      return haal(doc, STD).then(function (md) { toon(el, md, STD, l, true); });
    }).catch(function () { fout(el, doc, l); });
  }

  function scan() { [].forEach.call(document.querySelectorAll('.tdw-jur[data-doc]'), laad); }

  if (!document.getElementById('tdw-jur-css')) {
    var st = document.createElement('style'); st.id = 'tdw-jur-css'; st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }
  window.tdwJur = { scan: scan, render: render, versie: V };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
})();
