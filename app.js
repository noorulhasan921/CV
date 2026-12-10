// React app (no build step). Components below read their content from data.js.
(function () {
  var h = React.createElement, useState = React.useState, useEffect = React.useEffect, useRef = React.useRef;
  var CV = window.CV;

  function Nav() {
    var s = useState(false), open = s[0], setOpen = s[1];
    return h('header', { className: 'nav' }, h('div', { className: 'wrap' },
      h('a', { className: 'logo', href: '#top' }, CV.logo[0] + ' ', h('span', null, CV.logo[1])),
      h('button', { className: 'burger', type: 'button', 'aria-label': 'Open menu', 'aria-expanded': open, onClick: function () { setOpen(!open); } }, '☰'),
      h('ul', { className: 'menu' + (open ? ' open' : '') }, CV.nav.map(function (n, i) {
        return h('li', { key: n.id }, h('a', { href: '#' + n.id, className: i === CV.nav.length - 1 ? 'cta' : null, onClick: function () { setOpen(false); } }, n.label));
      }))));
  }

  // geodesic orb drawn on a canvas
  function Orb() {
    var ref = useRef(null);
    useEffect(function () {
      var cv = ref.current, ctx = cv.getContext('2d'), raf = 0;
      var t = (1 + Math.sqrt(5)) / 2;
      var V = [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]];
      var F = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
      function norm(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
      V = V.map(norm);
      var cache = {};
      function mid(a, b) {
        var k = a < b ? a + '_' + b : b + '_' + a;
        if (cache[k] === undefined) { V.push(norm([(V[a][0] + V[b][0]) / 2, (V[a][1] + V[b][1]) / 2, (V[a][2] + V[b][2]) / 2])); cache[k] = V.length - 1; }
        return cache[k];
      }
      var F2 = [];
      F.forEach(function (f) { var a = mid(f[0], f[1]), b = mid(f[1], f[2]), c = mid(f[2], f[0]); F2.push([f[0], a, c], [f[1], b, a], [f[2], c, b], [a, b, c]); });
      var seen = {}, E = [];
      F2.forEach(function (f) { for (var i = 0; i < 3; i++) { var a = f[i], b = f[(i + 1) % 3], k = a < b ? a + '_' + b : b + '_' + a; if (!seen[k]) { seen[k] = 1; E.push([a, b]); } } });

      var w = 0, h2 = 0, ang = 0.6, last = 0, reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      function size() {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = cv.clientWidth; h2 = cv.clientHeight;
        cv.width = Math.round(w * dpr); cv.height = Math.round(h2 * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      function draw() {
        ctx.clearRect(0, 0, w, h2);
        var cx = w / 2, cy = h2 / 2, R = w * 0.30;
        [1.5, 1.38, 1.22].forEach(function (k, i) {
          ctx.beginPath(); ctx.arc(cx, cy, R * k, 0, 6.2832);
          ctx.strokeStyle = i === 0 ? 'rgba(17,100,102,0.55)' : 'rgba(209,232,226,' + (0.1 + i * 0.05) + ')';
          ctx.lineWidth = i === 0 ? w * 0.05 : 1; ctx.stroke();
        });
        var g = ctx.createRadialGradient(cx - R * 0.45, cy - R * 0.2, 0, cx - R * 0.45, cy - R * 0.2, R * 1.1);
        g.addColorStop(0, 'rgba(255,203,154,0.55)'); g.addColorStop(0.5, 'rgba(217,176,140,0.18)'); g.addColorStop(1, 'rgba(217,176,140,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.fill();
        var g2 = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.9);
        g2.addColorStop(0, 'rgba(17,100,102,0)'); g2.addColorStop(0.55, 'rgba(17,100,102,0.28)'); g2.addColorStop(1, 'rgba(17,100,102,0)');
        ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(cx, cy, R * 1.9, 0, 6.2832); ctx.fill();
        var ca = Math.cos(ang), sa = Math.sin(ang), tilt = 0.45, ct = Math.cos(tilt), st = Math.sin(tilt);
        var P = V.map(function (v) {
          var x = v[0] * ca + v[2] * sa, z = -v[0] * sa + v[2] * ca, y = v[1];
          return [cx + x * R, cy + (y * ct - z * st) * R, y * st + z * ct];
        });
        [false, true].forEach(function (front) {
          E.forEach(function (e) {
            var a = P[e[0]], b = P[e[1]], z = (a[2] + b[2]) / 2;
            if ((z >= 0) !== front) return;
            var d = (z + 1) / 2;
            ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
            if (front) {
              ctx.strokeStyle = 'rgba(209,232,226,' + (0.25 + d * 0.75) + ')'; ctx.lineWidth = 1.1 + d * 0.9;
              ctx.shadowColor = a[0] < cx ? '#FFCB9A' : '#D1E8E2'; ctx.shadowBlur = 8 * d;
            } else {
              ctx.strokeStyle = 'rgba(217,176,140,' + (0.1 + d * 0.25) + ')'; ctx.lineWidth = 0.8; ctx.shadowBlur = 0;
            }
            ctx.stroke();
          });
        });
        ctx.shadowBlur = 0;
        P.forEach(function (p) { if (p[2] > 0.2) { ctx.beginPath(); ctx.arc(p[0], p[1], 1.4 + p[2] * 1.4, 0, 6.2832); ctx.fillStyle = 'rgba(209,232,226,' + (0.4 + p[2] * 0.6) + ')'; ctx.fill(); } });
      }
      function loop(ts) { ang += Math.min((ts - last) / 1000, 0.1) * 0.22; last = ts; draw(); raf = requestAnimationFrame(loop); }
      function onResize() { size(); draw(); }
      size(); draw();
      window.addEventListener('resize', onResize);
      if (!reduce) raf = requestAnimationFrame(function (ts) { last = ts; loop(ts); });
      return function () { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
    }, []);
    return h('div', { className: 'orb' }, h('canvas', { ref: ref, 'aria-label': 'Rotating geodesic sphere' }));
  }

  function Hero() {
    var d = CV.hero;
    return h('section', { className: 'hero' }, h('div', { className: 'wrap' },
      h('div', { className: 'hero-copy' },
        h('div', { className: 'avatar' }, h('img', { src: CV.photo, alt: 'Portrait of ' + d.name })),
        h('span', { className: 'label' }, 'Welcome'),
        h('h1', null, h('span', { className: 'a' }, d.name), d.lines.map(function (l) { return h('span', { className: 'b', key: l }, l); })),
        h('p', null, d.intro),
        h('ul', { className: 'badges' }, d.badges.map(function (b) { return h('li', { key: b }, b); })),
        h('a', { className: 'btn', href: '#experience' }, 'Discover'),
        h('a', { className: 'btn ghost', href: '#contact' }, 'Contact')),
      h(Orb)));
  }

  function Section(p) {
    return h('section', { className: 'block', id: p.id }, h('div', { className: 'wrap' },
      h('div', { className: 'head' }, h('span', { className: 'label' }, p.label), h('h2', null, p.title)),
      p.children));
  }

  function About() {
    var a = CV.about;
    return h(Section, { id: 'about', label: 'Profile', title: 'About Me' }, h('div', { className: 'about' },
      h('div', null,
        a.paragraphs.map(function (t, i) { return h('p', { key: i }, t); }),
        h('figure', { className: 'photo' }, h('img', { src: CV.photoBw, alt: 'Black and white photograph of Noor Ul Hasan in a dark suit', loading: 'lazy' }))),
      h('ul', { className: 'facts' }, a.facts.map(function (f) { return h('li', { key: f[0] }, h('span', null, f[0]), h('span', null, f[1])); }))));
  }

  function Experience() {
    return h(Section, { id: 'experience', label: 'Career', title: 'Experience' }, h('div', { className: 'timeline' }, CV.experience.map(function (e) {
      return h('article', { className: 'item', key: e.title + e.org },
        h('span', { className: 'when' }, e.when), h('h3', null, e.title), h('p', { className: 'org' }, e.org),
        h('ul', null, e.points.map(function (p, i) { return h('li', { key: i }, p); })));
    })));
  }

  function Education() {
    return h(Section, { id: 'education', label: 'Learning', title: 'Education' },
      h('div', { className: 'grid' }, CV.education.map(function (e) {
        return h('div', { className: 'panel edu', key: e.title }, h('span', { className: 'when' }, e.when), h('h3', null, e.title), h('p', null, e.org));
      })),
      h('h3', { className: 'sub' }, 'Professional Registration'),
      h('div', { className: 'grid' }, CV.registrations.map(function (r) {
        return h('div', { className: 'panel reg', key: r.number }, h('h3', null, r.body), h('p', { className: 'num' }, r.number),
          h('dl', null, r.rows.map(function (row) { return [h('dt', { key: row[0] + 't' }, row[0]), h('dd', { key: row[0] + 'd' }, row[1])]; })),
          h('a', { href: r.link, rel: 'noopener' }, r.linkText),
          r.doc ? h('a', { className: 'doclink', href: r.doc, target: '_blank', rel: 'noopener' }, 'Register extract (PDF)') : null);
      })));
  }

  function Research() {
    return h(Section, { id: 'research', label: 'Publications 2025–26', title: 'Research' }, h('div', { className: 'pub' }, CV.publications.map(function (p) {
      return h('article', { key: p.doi }, h('span', { className: 'role' }, p.role),
        h('div', null, h('h3', null, p.title), h('a', { href: 'https://doi.org/' + p.doi, rel: 'noopener' }, 'doi.org/' + p.doi)));
    })));
  }

  function Skills() {
    return h(Section, { id: 'skills', label: 'Toolkit', title: 'Skills' }, h('div', { className: 'grid' }, CV.skills.map(function (g) {
      return h('div', { className: 'panel', key: g.title }, h('h3', null, g.title),
        h('ul', { className: 'chips' }, g.items.map(function (i) { return h('li', { key: i }, i); })),
        g.note ? h('p', { style: { margin: '0.9rem 0 0', color: 'var(--muted)', fontSize: '0.9rem' } }, g.note) : null);
    })));
  }

  // each certificate image has a matching PDF in docs/ with the same name
  function pdfOf(c) { return c.img.replace('img/', 'docs/').replace('.jpg', '.pdf'); }

  // One certificate card. If the certificate image is missing or fails to load,
  // it falls back to a labelled placeholder (and hides the PDF links) instead of a blank box.
  function CertCard(p) {
    var c = p.c, s = useState(false), failed = s[0], setFailed = s[1];
    var hasFile = c.img && !failed;
    return h('article', { className: 'panel cert' + (hasFile ? '' : ' noimg') },
      hasFile
        ? h('a', { className: 'thumb', href: pdfOf(c), target: '_blank', rel: 'noopener', 'aria-label': 'Open certificate PDF: ' + c.title }, h('img', { src: c.img, alt: 'Certificate: ' + c.title, loading: 'lazy', onError: function () { setFailed(true); } }), h('span', null, 'Open PDF'))
        : h('div', { className: 'ph' }, h('span', { className: 'ph-tag' }, c.placeholder || 'Certificate'), h('span', { className: 'ph-title' }, c.title)),
      h('div', { className: 'body' }, h('span', { className: 'when' }, c.when), h('h3', null, c.title), h('p', null, c.text),
        hasFile ? h('a', { className: 'open', href: pdfOf(c), target: '_blank', rel: 'noopener' }, 'Open PDF') : null));
  }

  function Certificates() {
    return h(Section, { id: 'certificates', label: 'Conferences, seminars and workshops', title: 'Certificates' }, h('div', { className: 'grid' }, CV.certificates.map(function (c) {
      return h(CertCard, { c: c, key: c.title });
    })));
  }

  function Copy(p) {
    var s = useState(false), done = s[0], setDone = s[1];
    return h('button', { className: 'copy', type: 'button', onClick: function () {
      try { navigator.clipboard.writeText(p.text).then(function () { setDone(true); setTimeout(function () { setDone(false); }, 1400); }, function () {}); } catch (e) {}
    } }, done ? 'Copied' : 'Copy');
  }

  function Rows(p) {
    return h('div', { className: 'panel' }, p.rows.map(function (r) {
      return h('div', { className: 'row', key: r.k }, h('span', { className: 'k' }, r.k),
        r.href ? h('a', { className: 'v', href: r.href, rel: 'noopener' }, r.v) : h('span', { className: 'v' }, r.v),
        r.copy ? h(Copy, { text: r.v }) : null);
    }));
  }

  function Contact() {
    return h(Section, { id: 'contact', label: 'Get in touch', title: 'Contact' },
      h('div', { className: 'contact' }, h(Rows, { rows: CV.contact.left }), h(Rows, { rows: CV.contact.right })),
      h('h3', { className: 'sub' }, 'Curriculum Vitae'),
      h('div', { className: 'grid' }, CV.documents.map(function (d) {
        return h('a', { className: 'panel docbtn', key: d.file, href: d.file, target: '_blank', rel: 'noopener' },
          h('span', { className: 'when' }, 'Open PDF'), h('strong', null, d.title), h('span', null, d.text));
      })));
  }

  function App() {
    return h(React.Fragment, null,
      h(Nav),
      h('main', { id: 'top' }, h(Hero), h(About), h(Experience), h(Education), h(Research), h(Skills), h(Certificates), h(Contact)),
      h('footer', null, h('span', { className: 'label' }, CV.hero.name), CV.footer));
  }

  ReactDOM.createRoot(document.getElementById('root')).render(h(App));
})();
