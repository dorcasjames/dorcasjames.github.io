(function () {
  var $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Product demo (sample data only)
  var demos = {
    inbox: { title: 'Inbox triage', note: 'Sample data. Press run to watch a messy inbox get sorted.', before: 'Unread', btn: 'Run triage',
      items: [['Client: can we move Friday?', 'Urgent'], ['Invoice from supplier', 'Filed'], ['Newsletter: 10 growth tips', 'Archived'], ['New enquiry from website', 'Reply drafted']] },
    calendar: { title: 'Calendar', note: 'Sample week with requests waiting for a slot.', before: 'Pending', btn: 'Schedule all',
      items: [['Discovery call', 'Mon 10:00'], ['Team check-in', 'Tue 09:30'], ['Client review', 'Thu 14:00'], ['Focus block', 'Fri 11:00']] },
    content: { title: 'Content workflow', note: 'Sample content calendar moving from idea to scheduled.', before: 'Idea', btn: 'Move forward',
      items: [['Product photo set', 'Edited'], ['Launch caption', 'Drafted'], ['Weekend story', 'Scheduled'], ['Monthly recap deck', 'Ready']] },
    security: { title: 'File safety check', note: 'A simulation of the checks behind my security projects. No real scan runs.', before: 'Queued', btn: 'Run check',
      items: [['invoice.pdf: embedded script', 'Flagged'], ['report.docx', 'Clean'], ['Login page: SQL injection try', 'Blocked'], ['USB device connected', 'Logged']] }
  };
  var screen = $('#screen'), current = 'inbox', timers = [];
  function render(key) {
    current = key; timers.forEach(clearTimeout); timers = [];
    var d = demos[key];
    screen.innerHTML = '<h3>' + d.title + '</h3><p>' + d.note + '</p>' +
      d.items.map(function (it, i) { return '<div class="item" style="animation-delay:' + i * 70 + 'ms"><span>' + it[0] + '</span><span class="chip">' + d.before + '</span></div>'; }).join('') +
      '<button class="btn main sm run" type="button">' + d.btn + '</button>';
    screen.querySelector('.run').onclick = function () {
      var b = this; b.disabled = true; b.textContent = 'Working…';
      screen.querySelectorAll('.chip').forEach(function (c, i) {
        timers.push(setTimeout(function () {
          c.textContent = d.items[i][1]; c.classList.add('done');
          if (i === d.items.length - 1) { b.textContent = 'Done. Replay'; b.disabled = false; b.onclick = function () { render(current); }; }
        }, still ? 0 : 450 * (i + 1)));
      });
    };
  }
  all('.tabs button').forEach(function (t) {
    t.onclick = function () {
      all('.tabs button').forEach(function (x) { x.setAttribute('aria-selected', x === t); });
      render(t.dataset.demo);
    };
  });
  render('inbox');

  // Plan builder: writes the enquiry for the visitor
  function update() {
    var picked = all('.opt[aria-pressed=true]').map(function (o) { return o.textContent; });
    $('#planList').innerHTML = picked.length ? picked.map(function (p) { return '<li>✓ ' + p.replace('&', '&amp;') + '</li>'; }).join('') : '<li>Tap a task to add it.</li>';
    var msg = 'Hi Dorcas, I saw your website' + (picked.length ? ' and I need help with: ' + picked.join(', ') + '.' : ' and would like to talk about support.');
    $('#waPlan').href = 'https://wa.me/2348134538338?text=' + encodeURIComponent(msg);
    $('#mailPlan').href = 'mailto:tszibiah@gmail.com?subject=' + encodeURIComponent('Support enquiry') + '&body=' + encodeURIComponent(msg);
  }
  all('.opt').forEach(function (o) {
    o.onclick = function () { o.setAttribute('aria-pressed', o.getAttribute('aria-pressed') !== 'true'); update(); };
  });
  update();

  // Project filters
  all('.filters button').forEach(function (f) {
    f.onclick = function () {
      all('.filters button').forEach(function (x) { x.setAttribute('aria-pressed', x === f); });
      all('.proj').forEach(function (p) { p.hidden = f.dataset.f !== 'all' && p.dataset.cat !== f.dataset.f; if (!p.hidden) p.classList.add('in'); });
    };
  });

  // Reveal and count-up
  function count(el) {
    var end = +el.dataset.count, suffix = el.dataset.suffix || '', t0;
    if (still) return;
    requestAnimationFrame(function step(t) {
      t0 = t0 || t; var p = Math.min((t - t0) / 1200, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in'); e.target.querySelectorAll('[data-count]').forEach(count); io.unobserve(e.target);
      });
    }, { threshold: 0.1 });
    all('.reveal').forEach(function (el) { io.observe(el); });
  } else all('.reveal').forEach(function (el) { el.classList.add('in'); });

  // Progress bar and phone CTA
  addEventListener('scroll', function () {
    var h = document.documentElement;
    $('.bar').style.width = h.scrollTop / (h.scrollHeight - h.clientHeight) * 100 + '%';
    $('.sticky').classList.toggle('show', h.scrollTop > 500);
  }, { passive: true });

  // Demo tilts with the mouse (laptop only)
  var demo = $('.demo');
  if (!still && matchMedia('(hover:hover)').matches) {
    demo.onmousemove = function (e) {
      var r = demo.getBoundingClientRect();
      demo.style.transform = 'perspective(1200px) rotateY(' + ((e.clientX - r.left) / r.width - .5) * 4 + 'deg) rotateX(' + (.5 - (e.clientY - r.top) / r.height) * 4 + 'deg)';
    };
    demo.onmouseleave = function () { demo.style.transform = ''; };
  }

  // Moving network behind the hero
  var cv = $('#net'), x = cv.getContext('2d'), dots = [], W, H;
  function size() {
    W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight;
    dots = []; for (var i = 0; i < Math.min(70, W / 14); i++) dots.push([Math.random() * W, Math.random() * H, Math.random() - .5, Math.random() - .5]);
  }
  function draw() {
    x.clearRect(0, 0, W, H);
    dots.forEach(function (a, i) {
      a[0] = (a[0] + a[2] * .4 + W) % W; a[1] = (a[1] + a[3] * .4 + H) % H;
      x.fillStyle = '#2DD4BF'; x.fillRect(a[0], a[1], 2, 2);
      for (var j = i + 1; j < dots.length; j++) {
        var b = dots[j], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (d < 110) { x.strokeStyle = 'rgba(139,92,246,' + (1 - d / 110) * .5 + ')'; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
      }
    });
    if (!still) requestAnimationFrame(draw);
  }
  var lastW = innerWidth;
  addEventListener('resize', function () { if (innerWidth !== lastW) { lastW = innerWidth; size(); if (still) draw(); } });
  size(); draw();
})();
