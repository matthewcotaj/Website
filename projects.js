/* ==========================================================================
   Shared "Projects" nav dropdown.

   To add a new project to the site: add ONE entry to the PROJECTS array
   below and create the page at /projects/<slug>/index.html. Nothing else
   needs to change -- every page that includes this file and calls
   ProjectsNav.init(basePath) will pick up the new entry automatically.

   Each page includes this once, near the end of <body>, then calls
   ProjectsNav.init(basePath), where basePath is the relative path back to
   the site root (e.g. '' from /index.html, '../../' from
   /projects/<slug>/index.html).
   ========================================================================== */

var PROJECTS = [
  {
    slug: 'topology',
    title: 'Topology',
    note: 'Live Chern number & Berry curvature explorer'
  },
  {
    slug: 'magnetism',
    title: 'Magnetic Ordering',
    note: 'Monte Carlo Heisenberg magnet & Curie temperature'
  },
  {
    slug: 'eus',
    title: 'EuS DFT',
    note: 'First-principles 4f magnetism & the Hubbard U'
  }
  /* Next project goes here, e.g.:
  { slug: 'my-new-project', title: 'My New Project', note: 'One line about it' },
  */
];

var ProjectsNav = (function () {

  function currentSlug() {
    var path = window.location.pathname;
    for (var i = 0; i < PROJECTS.length; i++) {
      if (path.indexOf('/projects/' + PROJECTS[i].slug) !== -1) return PROJECTS[i].slug;
    }
    return null;
  }

  function renderMenu(menuEl, basePath) {
    var active = currentSlug();
    menuEl.innerHTML = '';
    PROJECTS.forEach(function (p) {
      var a = document.createElement('a');
      /* point at the file directly, not the bare folder -- a folder-only
         link relies on the server defaulting to index.html for a directory
         request, which plain file:// browsing (and some static hosts)
         doesn't do, and falls back to a raw directory listing instead. */
      a.href = basePath + 'projects/' + p.slug + '/index.html';
      a.setAttribute('role', 'menuitem');
      if (p.slug === active) a.className = 'cur';

      var title = document.createElement('span');
      title.className = 'proj-title';
      title.textContent = p.title;
      a.appendChild(title);

      if (p.note) {
        var note = document.createElement('span');
        note.className = 'note';
        note.textContent = p.note;
        a.appendChild(note);
      }
      menuEl.appendChild(a);
    });
  }

  function wireDropdown(trigger, menu) {
    function close(){
      menu.classList.remove('open');
      trigger.setAttribute('aria-expanded', 'false');
    }
    function open(){
      menu.classList.add('open');
      trigger.setAttribute('aria-expanded', 'true');
    }
    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      if (menu.classList.contains('open')) close(); else open();
    });
    document.addEventListener('click', function (e) {
      if (!menu.contains(e.target) && e.target !== trigger) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
  }

  /* mobile: nav-links is hidden on narrow screens by default; this toggle
     reveals it as a stacked panel, tap-to-expand rather than hover. */
  function wireMobileToggle(toggle, links) {
    if (!toggle || !links) return;
    toggle.addEventListener('click', function () {
      var isOpen = links.classList.toggle('mobile-open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  /* Element 115 is a tile you can knock on: three quick clicks (or taps),
     typing "psi", or the old up-up-down-down code opens /quantum/. It is
     deliberately left out of PROJECTS above. */
  function wireQuantum(basePath) {
    var tile = document.querySelector('nav .tile');
    var target = basePath + 'quantum/index.html';
    var going = false;

    var css = document.createElement('style');
    css.textContent =
      '@keyframes q-collapse{0%{transform:none;box-shadow:0 0 0 0 rgba(143,227,255,0)}' +
      '35%{transform:scale(1.18) rotate(-4deg);box-shadow:0 0 0 6px rgba(143,227,255,.25),0 0 28px 8px rgba(199,155,255,.45)}' +
      '100%{transform:scale(.05) rotate(90deg);opacity:0;box-shadow:0 0 60px 30px rgba(143,227,255,0)}}' +
      '@keyframes q-fade{to{opacity:1}}' +
      '.q-collapse{animation:q-collapse .6s cubic-bezier(.5,0,.75,0) forwards}' +
      '.q-veil{position:fixed;inset:0;background:#03040a;opacity:0;z-index:999;pointer-events:none;animation:q-fade .45s ease .25s forwards}' +
      '.q-knock{animation:q-knock .22s ease}' +
      '@keyframes q-knock{50%{transform:scale(.92)}}';
    document.head.appendChild(css);

    function go() {
      if (going) return;
      going = true;
      if (tile) tile.classList.add('q-collapse');
      var veil = document.createElement('div');
      veil.className = 'q-veil';
      document.body.appendChild(veil);
      setTimeout(function () { window.location.href = target; }, 700);
    }

    if (tile) {
      var knocks = [];
      tile.addEventListener('click', function () {
        var now = Date.now();
        knocks = knocks.filter(function (t) { return now - t < 1200; });
        knocks.push(now);
        tile.classList.remove('q-knock'); void tile.offsetWidth; tile.classList.add('q-knock');
        if (knocks.length >= 3) go();
      });
    }

    var CODE = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
    var typed = [];
    document.addEventListener('keydown', function (e) {
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      typed.push((e.key || '').toLowerCase());
      if (typed.length > CODE.length) typed.shift();
      var tail = typed.join(',');
      if (tail.slice(-'p,s,i'.length) === 'p,s,i' || tail === CODE.join(',')) go();
    });
  }

  function init(basePath) {
    basePath = basePath || '';
    var trigger = document.getElementById('projects-trigger');
    var menu = document.getElementById('projects-menu');
    var toggle = document.getElementById('nav-toggle');
    var links = document.getElementById('nav-links-list');

    if (trigger && menu) {
      renderMenu(menu, basePath);
      wireDropdown(trigger, menu);
    }
    wireMobileToggle(toggle, links);
    wireQuantum(basePath);
  }

  return { init: init, PROJECTS: PROJECTS };
})();
