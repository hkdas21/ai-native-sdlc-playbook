/* AI-native SDLC Playbook for GitHub: shared page parts and helpers.
 * Loaded once per page, before any page script. {{BP}} is the site base path, set at build time.
 *
 * Rendered automatically:
 *   [data-pb-stagenav]  sticky page navigation
 *   [data-pb-crumbs]    breadcrumb in the hero
 *   [data-pb-loop]      the six-stage loop, current stage lit, stages are links
 *   [data-pb-pager]     previous and next page
 *   [data-pb-tabs]      tabs: role=tablist with role=tab buttons and role=tabpanel panels
 *   [data-pb-steps]     step-through: .pb-step children, [data-pb-prev] [data-pb-next] [data-pb-play] [data-pb-goto] [data-pb-status]
 *   .pb-run             a step-through with swimlanes (data-lanes on the root, data-tok / data-lane / data-cap on each step)
 *   .pb-reveal          slides in once when scrolled into view
 *   .pb-code button     copies the code block
 * Helpers on window.PB: pages, stages, current, url(), reduced, inView(el, fn, threshold), wait(ms), tabs(root), stepper(root)
 */
(function () {
  'use strict';
  var BP = '{{BP}}';
  var PAGES = [
    { slug: '', title: 'Overview', short: 'Overview' },
    { slug: 'plan', title: 'Stage 1: Plan', short: 'Plan', stage: 1, plays: [[1, 'Capture intent as an issue and intent.md'], [2, 'Let agents triage the backlog']] },
    { slug: 'design', title: 'Stage 2: Design', short: 'Design', stage: 2, plays: [[3, 'Spec-driven design with Spec Kit'], [4, 'Architecture review before code']] },
    { slug: 'build', title: 'Stage 3: Build', short: 'Build', stage: 3, plays: [[5, 'Plan before code'], [6, 'The repository instructions file'], [7, 'Agent Skills as institutional knowledge'], [8, 'Custom agents and subagents'], [9, 'Hooks and a hardened agent environment'], [10, 'Delegate to Copilot cloud agent']] },
    { slug: 'test', title: 'Stage 4: Test', short: 'Test', stage: 4, plays: [[11, 'Give Copilot a feedback loop'], [12, 'Continuous evals']] },
    { slug: 'deploy', title: 'Stage 5: Deploy', short: 'Deploy', stage: 5, plays: [[13, 'Copilot in the pull request review loop'], [14, 'Rulesets, environments and approvals as gates'], [15, 'Agents inside CI/CD']] },
    { slug: 'maintain', title: 'Stage 6: Maintain', short: 'Maintain', stage: 6, plays: [[16, 'Close the loop with Azure SRE Agent'], [17, 'Continuous security with agentic autofix'], [18, 'Continuous AI for upkeep and on-call']] },
    { slug: 'toolkit', title: 'The GitHub toolkit', short: 'Toolkit' },
    { slug: 'roadmap', title: 'Your adoption roadmap', short: 'Roadmap' }
  ];
  var STAGES = PAGES.filter(function (p) { return p.stage; });
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var NS = 'http://www.w3.org/2000/svg';

  function url(p) { return BP + '/' + (p.slug ? p.slug + '/' : ''); }
  function current() {
    var path = location.pathname.replace(/index\.html$/, ''), hit = PAGES[0];
    PAGES.forEach(function (p) { if (p.slug && path.indexOf('/' + p.slug + '/') !== -1) hit = p; });
    return hit;
  }
  var cur = current();
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function svgEl(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function inView(el, fn, threshold) {
    if (reduced || !('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { io.disconnect(); fn(); }
    }, { threshold: threshold == null ? 0.25 : threshold });
    io.observe(el);
  }

  /* Page chrome */
  function renderStageNav(host) {
    host.classList.add('pb-stagenav');
    host.setAttribute('aria-label', 'Playbook pages');
    host.innerHTML = PAGES.map(function (p, i) {
      var sep = (p.slug === 'toolkit') ? '<span class="sep" aria-hidden="true"></span>' : '';
      return sep + '<a href="' + url(p) + '"' + (p === cur ? ' aria-current="page"' : '') + '>' +
        (p.stage ? '<i>' + p.stage + '</i>' : '') + esc(p.short) + '</a>';
    }).join('');
    var on = host.querySelector('[aria-current]');
    if (on && on.scrollIntoView && host.scrollWidth > host.clientWidth) host.scrollLeft = on.offsetLeft - 24;
  }
  function renderCrumbs(host) {
    host.classList.add('pb-crumbs');
    host.innerHTML = '<a href="' + BP + '/">AI-native SDLC Playbook</a>' +
      (cur.slug ? '<span aria-hidden="true">/</span><b>' + esc(cur.title) + '</b>' : '<span aria-hidden="true">/</span><b>Overview</b>');
  }
  function renderLoop(host) {
    var size = 380, c = size / 2, r = 134;
    var svg = svgEl('svg', { viewBox: '0 0 ' + size + ' ' + size, 'class': 'pb-loop-svg', role: 'img',
      'aria-label': 'The six stages as a loop: plan, design, build, test, deploy, maintain, and back to plan.' + (cur.stage ? ' You are on stage ' + cur.stage + ', ' + cur.short + '.' : '') });
    var defs = svgEl('defs', {}, svg);
    var g = svgEl('linearGradient', { id: 'pb-loop-grad', x1: '0', y1: '0', x2: '1', y2: '1' }, defs);
    svgEl('stop', { offset: '0', 'stop-color': '#d2a8ff' }, g);
    svgEl('stop', { offset: '.55', 'stop-color': '#79c0ff' }, g);
    svgEl('stop', { offset: '1', 'stop-color': '#56d364' }, g);
    svgEl('circle', { cx: c, cy: c, r: r, 'class': 'pb-loop-ring' }, svg);
    svgEl('circle', { cx: c, cy: c, r: r, 'class': 'pb-loop-flow' }, svg);
    STAGES.forEach(function (s, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / STAGES.length, x = c + r * Math.cos(a), y = c + r * Math.sin(a);
      var link = svgEl('a', { href: url(s), 'class': 'pb-loop-node' + (cur.stage === s.stage ? ' on' : ''), 'aria-label': s.title }, svg);
      link.style.setProperty('--d', (i * 90) + 'ms');
      svgEl('circle', { cx: x, cy: y, r: 31 }, link);
      svgEl('text', { x: x, y: y - 3, 'class': 'n' }, link).textContent = s.stage;
      svgEl('text', { x: x, y: y + 13, 'class': 't' }, link).textContent = s.short;
    });
    svgEl('text', { x: c, y: c - 8, 'class': 'pb-loop-mid' }, svg).textContent = 'AI-native';
    svgEl('text', { x: c, y: c + 15, 'class': 'pb-loop-mid' }, svg).textContent = 'SDLC';
    svgEl('text', { x: c, y: c + 36, 'class': 'pb-loop-sub' }, svg).textContent = 'ON GITHUB';
    host.appendChild(svg);
  }
  function renderPager(host) {
    var i = PAGES.indexOf(cur), prev = PAGES[i - 1], next = PAGES[i + 1];
    host.classList.add('pb-pager');
    host.innerHTML = (prev ? '<a class="prev" href="' + url(prev) + '"><small>Previous</small><b>' + esc(prev.title) + '</b></a>' : '<span></span>') +
      (next ? '<a class="next" href="' + url(next) + '"><small>Next</small><b>' + esc(next.title) + '</b></a>' : '<span></span>');
  }
  function markHeader() {
    var key = cur.slug === 'toolkit' ? 'toolkit' : cur.slug === 'roadmap' ? 'roadmap' : 'home';
    $$('.gh-nav [data-nav="' + key + '"]').forEach(function (a) { a.setAttribute('aria-current', 'page'); });
  }

  /* Scroll reveal */
  function reveal() {
    var items = $$('.pb-reveal');
    if (reduced || !('IntersectionObserver' in window)) { items.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    items.forEach(function (e) { io.observe(e); });
  }

  /* Tabs with arrow keys, Home and End */
  function tabs(root) {
    var list = root.querySelector('[role=tablist]') || root;
    var ts = $$('[role=tab]', list).filter(function (t) { return t.closest('[data-pb-tabs]') === root; });
    function pick(i, focus) {
      ts.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
      if (focus) ts[i].focus();
      root.dispatchEvent(new CustomEvent('pb:tab', { detail: i }));
    }
    ts.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(i); });
      t.addEventListener('keydown', function (e) {
        var n = ts.length, k = e.key;
        if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); pick((i + 1) % n, true); }
        else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); pick((i + n - 1) % n, true); }
        else if (k === 'Home') { e.preventDefault(); pick(0, true); }
        else if (k === 'End') { e.preventDefault(); pick(n - 1, true); }
      });
    });
    var start = ts.map(function (t) { return t.getAttribute('aria-selected') === 'true'; }).indexOf(true);
    if (ts.length) pick(start < 0 ? 0 : start);
    return { pick: pick };
  }

  /* Step-through */
  function stepper(root) {
    var steps = $$('.pb-step', root).filter(function (s) { return s.closest('[data-pb-steps]') === root; });
    var i = 0, timer = null, play = root.querySelector('[data-pb-play]'), status = root.querySelector('[data-pb-status]');
    var label = play ? play.innerHTML : '';
    function go(n) {
      i = Math.max(0, Math.min(steps.length - 1, n));
      steps.forEach(function (s, j) { s.classList.toggle('on', j === i); s.classList.toggle('done', j < i); });
      root.setAttribute('data-step', i);
      if (status) status.textContent = 'Step ' + (i + 1) + ' of ' + steps.length;
      var pv = root.querySelector('[data-pb-prev]'), nx = root.querySelector('[data-pb-next]');
      if (pv) pv.disabled = i === 0;
      if (nx) nx.disabled = i === steps.length - 1;
      root.dispatchEvent(new CustomEvent('pb:step', { detail: i }));
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } if (play) { play.innerHTML = label; play.setAttribute('aria-pressed', 'false'); } }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !root.contains(b)) return;
      if (b.hasAttribute('data-pb-prev')) { stop(); go(i - 1); }
      else if (b.hasAttribute('data-pb-next')) { stop(); go(i + 1); }
      else if (b.hasAttribute('data-pb-goto')) { stop(); go(+b.getAttribute('data-pb-goto')); }
      else if (b.hasAttribute('data-pb-play')) {
        if (timer) { stop(); return; }
        if (i === steps.length - 1) go(0);
        play.innerHTML = '&#10074;&#10074; Pause'; play.setAttribute('aria-pressed', 'true');
        timer = setInterval(function () { if (i >= steps.length - 1) stop(); else go(i + 1); }, reduced ? 3400 : 2600);
      }
    });
    root.addEventListener('keydown', function (e) {
      if (!e.target.closest('.pb-step')) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); stop(); go(i + 1); focusStep(); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); stop(); go(i - 1); focusStep(); }
    });
    function focusStep() { var b = steps[i].querySelector('button'); if (b) b.focus(); }
    go(0);
    return { go: go, stop: stop };
  }

  /* Swimlanes: artifacts move between the people, agents and systems involved */
  function swimlanes(root) {
    var lanes = JSON.parse(root.getAttribute('data-lanes') || '[]');
    var host = root.querySelector('.pb-lanes');
    if (!host || !lanes.length) return;
    root.classList.add('js');
    root.style.setProperty('--n', lanes.length);
    host.style.setProperty('--n', lanes.length);
    var laneEls = lanes.map(function (l) {
      var d = document.createElement('div');
      d.className = 'pb-lane';
      d.innerHTML = '<span class="pb-lane-h"><span class="pb-chip ' + esc(l[1] || 'old') + '">' + esc(l[0]) + '</span></span>';
      host.appendChild(d);
      return d;
    });
    laneEls[laneEls.length - 1].classList.add('end');
    var cap = document.createElement('div');
    cap.className = 'pb-lane-cap'; cap.hidden = true;
    host.appendChild(cap);
    var steps = $$('.pb-step', root), toks = {}, at = 0;
    function make(label, kind) {
      var el = document.createElement('div');
      el.className = 'pb-tok new';
      el.innerHTML = kind === 'file' ? '<span class="pb-file">' + esc(label) + '</span>' : '<span class="pb-chip plain ' + esc(kind) + '">' + esc(label) + '</span>';
      el.addEventListener('animationend', function () { el.classList.remove('new'); });
      host.appendChild(el);
      return el;
    }
    function layout(i) {
      at = i;
      var spec = JSON.parse(steps[i].getAttribute('data-tok') || '[]');
      var W = host.clientWidth, n = lanes.length, lw = W / n, slots = lanes.map(function () { return 0; }), seen = {};
      var top0 = 48;
      laneEls.forEach(function (l) { var h = l.querySelector('.pb-lane-h'); if (h) top0 = Math.max(top0, h.offsetHeight + 24); });
      spec.forEach(function (t) {
        var label = t[0], lane = Math.max(0, Math.min(n - 1, t[1])), kind = t[2] || 'file';
        var el = toks[label], fresh = !el;
        if (fresh) el = toks[label] = make(label, kind);
        el.classList.remove('out');
        var w = el.offsetWidth, x = (lane + 0.5) * lw - w / 2;
        x = Math.max(lane * lw + 6, Math.min(x, (lane + 1) * lw - w - 6));
        var y = top0 + slots[lane];
        slots[lane] += el.offsetHeight + 10;
        var tf = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
        if (fresh) { el.style.transition = 'none'; el.style.transform = tf; void el.offsetWidth; el.style.transition = ''; }
        else el.style.transform = tf;
        seen[label] = 1;
      });
      Object.keys(toks).forEach(function (k) { if (!seen[k]) toks[k].classList.add('out'); });
      var c = steps[i].getAttribute('data-cap') || '';
      cap.textContent = c; cap.hidden = !c;
      var need = top0 + Math.max.apply(null, slots) + (c ? cap.offsetHeight + 12 : 16);
      host.style.minHeight = Math.max(window.innerWidth < 640 ? 240 : 300, need) + 'px';
      var hot = steps[i].getAttribute('data-lane');
      laneEls.forEach(function (l, j) { l.classList.toggle('hot', hot !== null && +hot === j); });
    }
    root.addEventListener('pb:step', function (e) { layout(e.detail); });
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { layout(at); }, 120); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layout(at); });
  }

  /* Copy buttons on code panels */
  function copyButtons() {
    $$('.pb-code').forEach(function (box) {
      var b = box.querySelector('.pb-code-h button'), pre = box.querySelector('pre');
      if (!b || !pre) return;
      b.addEventListener('click', function () {
        var text = pre.innerText;
        var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
        else { var r = document.createRange(); r.selectNodeContents(pre); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
      });
    });
  }

  window.PB = {
    pages: PAGES, stages: STAGES, current: cur, url: url, reduced: reduced, esc: esc,
    inView: inView, tabs: tabs, stepper: stepper,
    wait: function (ms) { return new Promise(function (r) { setTimeout(r, reduced ? 0 : ms); }); }
  };

  function boot() {
    markHeader();
    $$('[data-pb-stagenav]').forEach(renderStageNav);
    $$('[data-pb-crumbs]').forEach(renderCrumbs);
    $$('[data-pb-loop]').forEach(renderLoop);
    $$('[data-pb-pager]').forEach(renderPager);
    $$('[data-pb-tabs]').forEach(tabs);
    $$('.pb-run[data-lanes]').forEach(swimlanes);
    $$('[data-pb-steps]').forEach(stepper);
    $$('.pb-hand').forEach(function (h) { inView(h, function () { h.classList.add('in'); }, 0.4); });
    copyButtons();
    reveal();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
