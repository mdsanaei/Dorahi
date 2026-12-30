// Case list and helpers. Presentation mode and notes below come from the AIBasicsTraining project.
// Only cases that are ready go in this list; `next` is the same dilemma in tomorrow's world.
window.COURSE = (function () {
  const chapters = [
    { t: "آدم‌ها و اختیار", d: "سپردن کار، اعتماد، و رفتار با نیروهای توانا.", lessons: [
      { id: "01", t: "کمک می‌کند یا خفه می‌کند؟", d: "مدیرعامل می‌خواهد به مدیر تازه‌اش کمک کند؛ مدیر تازه همین کمک را بی‌اعتمادی می‌بیند.", next: "سپردن کار به ایجنت هوش مصنوعی", src: "«مدیر مداخله‌جو»، گزیده مدیریت ۴۲", file: "cases/01-micromanager.html", min: 25 },
      { id: "02", t: "ستاره‌ای که همه را می‌رنجاند", d: "بهترین فروشنده نتیجه می‌آورد، ولی رفتارش همکاران را فراری می‌دهد.", next: "ارزش فردی وقتی هوش مصنوعی خروجی یک نفر را چند برابر می‌کند", src: "«لایق، اما بدعنق»، گزیده مدیریت ۱۳", file: "cases/02-star.html", min: 25 }
    ]},
    { t: "سنجش و پاداش", d: "عددی که برایش پاداش می‌دهیم، و کاری که آدم‌ها برای آن عدد می‌کنند.", lessons: [
      { id: "03", t: "همهٔ چراغ‌ها سبز است", d: "هزینه‌ها کم شده و شاخص‌ها عالی است، ولی مشتری ناراضی است و محصول تازه به بازار نرسیده.", next: "سنجش خودکار کار آدم‌ها با هوش مصنوعی", src: "«ناب‌ترین شیوه‌های انگیزش»، گزیده مدیریت ۲۶", file: "cases/03-green-lights.html", min: 25 }
    ]},
    { t: "تغییر", d: "بردن آدم‌ها از راه قدیم به راه تازه، بی‌آنکه جا بمانند.", lessons: [
      { id: "04", t: "همه گفتند چشم، ولی کاری پیش نرفت", d: "مدیرعامل تازه چند تغییر بزرگ را با هم شروع کرده است. کسی مخالفت نمی‌کند، ولی کارها هم جلو نمی‌رود.", next: "آوردن هوش مصنوعی به کار روزانهٔ تیم", src: "«استقبال از گسترش شرکت…»، گزیده مدیریت ۲۴", file: "cases/04-everyone-said-yes.html", min: 25 }
    ]}
  ];
  const all = chapters.flatMap((c, ci) => c.lessons.map(l => ({ ...l, ci })));
  const fa = n => String(n).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const KEY = "mcc-progress-v1";
  const load = () => window.AIB.store.get(KEY) || {};
  const save = p => window.AIB.store.set(KEY, p);
  const isDone = id => !!load()[id];
  const setDone = (id, v) => { const p = load(); if (v) p[id] = 1; else delete p[id]; save(p); };
  return { chapters, all, fa, isDone, setDone };
})();

// Prompts look like the message box of a chat app. The buttons are only a picture, so screen readers skip them.
{
  const ico = (c, d) => { const i = document.createElement("span"); i.className = "ci " + c; i.setAttribute("aria-hidden", "true"); i.innerHTML = `<svg viewBox="0 0 24 24" width="19" height="19">${d}</svg>`; return i; };
  document.querySelectorAll(".ask").forEach(a => {
    const box = document.createElement("div"), txt = document.createElement("div");
    box.className = "composer"; txt.className = "ctext";
    txt.append(...a.childNodes); box.append(txt); a.append(box); a.classList.add("sim");
  });
  document.querySelectorAll(".composer").forEach(b => {
    b.prepend(ico("add", '<path d="M12 5v14M5 12h14"/>'));
    b.append(ico("mic", '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>'),
      ico("go", '<path d="M12 19V5M6 11l6-6 6 6"/>'));
  });
}

// Every name in the story wears its own colour, and its job in brackets the first time it comes up on a slide.
// <body data-people="نام:pa:مدیر_فروش نام:pb"> names them once (_ is a space, the job is optional); text that
// the boxes draw later is handled too. Copyable text and links are left alone.
{
  const main = document.querySelector("main"), who = {}, job = {};
  (document.body.dataset.people || "").split(/\s+/).filter(Boolean).forEach(x => { const [n, c, j] = x.split(":"); who[n] = c; if (j) job[n] = j.replace(/_/g, " "); });
  const names = Object.keys(who);
  if (main && names.length) {
    const re = new RegExp(`(?<![\\p{L}\\p{M}\\u200c])(?:${names.join("|")})(?![\\p{L}\\p{M}\\u200c])`, "gu");
    const skip = "pre,textarea,script,style,a,.role,.nm,b.pa,b.pb,b.pc,b.pd,b.pe";
    const paint = root => {
      if (root.nodeType === 1 && root.closest(skip)) return;
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), hit = [];
      for (let t = root.nodeType === 3 ? root : w.nextNode(); t; t = root.nodeType === 3 ? null : w.nextNode()) {
        if (t.parentElement && !t.parentElement.closest(skip) && t.data.search(re) >= 0) hit.push(t); // search and matchAll never share lastIndex
      }
      hit.forEach(t => {
        const f = document.createDocumentFragment(); let at = 0;
        for (const m of t.data.matchAll(re)) {
          const s = document.createElement("span");
          s.className = "nm " + who[m[0]]; s.textContent = m[0];
          f.append(t.data.slice(at, m.index), s); at = m.index + m[0].length;
        }
        f.append(t.data.slice(at)); t.replaceWith(f);
      });
    };
    // The job goes after the first mention on the slide, a heading only if there is no other. Not inside someone's own
    // words, and not on the slide whose text already introduces the person,
    // nor on one marked data-nojob (where the job does not fit yet, or adds nothing).
    const noJob = ".kick,.ptabs,.ends,.sides,.split,.w,.bub:not(b),.pbox p,pre,a";
    const quoted = (el, block) => {
      const r = document.createRange(); r.setStart(block, 0); r.setEndBefore(el);
      const t = r.toString(); return t.lastIndexOf("«") > t.lastIndexOf("»") || (el.closest(".qs") && t.includes(":"));
    };
    const jobs = slide => "nojob" in slide.dataset || Object.keys(job).forEach(n => {
      if (slide.querySelector(`.role[data-n="${n}"]`)) return;
      const all = [...slide.querySelectorAll(".nm,b.pa,b.pb,b.pc,b.pd,b.pe")].filter(x => x.textContent === n)
        .map(x => ({ x, b: x.closest("p,li,button,label,h1,h2,.bub,.key,.must,.week > div") || x.parentElement }));
      if (all.some(o => o.b.textContent.includes(job[n]))) return;
      const ok = all.filter(o => !(o.x.closest(".bub") ? !o.x.closest(".bub > b") : o.x.closest(noJob)) && !quoted(o.x, o.b));
      const at = ok.find(o => !o.x.closest("h1,h2")) || ok[0];
      if (!at) return;
      const s = document.createElement("span");
      s.className = "role"; s.dataset.n = n; s.textContent = ` (${job[n]})`;
      at.x.after(s);
    });
    paint(main);
    main.querySelectorAll(".slide").forEach(jobs);
    new MutationObserver(l => {
      const dirty = new Set();
      l.forEach(m => m.addedNodes.forEach(n => {
        if (!n.isConnected || (n.nodeType !== 1 && n.nodeType !== 3)) return;
        paint(n);
        const s = m.target.closest(".slide"); if (s) dirty.add(s);
      }));
      dirty.forEach(jobs);
    }).observe(main, { childList: true, subtree: true });
  }
}

// Shared lesson behaviour: section nav, presentation mode, quiz, done-marker, prev/next.
{
  const C = window.COURSE, fa = C.fa;
  const body = document.body;
  const id = body.dataset.lesson;
  const slides = [...document.querySelectorAll(".slide")];
  if (id) {

  // Prev / next lessons
  const i = C.all.findIndex(l => l.id === id);
  const pn = document.getElementById("pn");
  if (pn && i >= 0) {
    const cell = (l, cls, label) => !l ? "<span></span>" : l.file
      ? `<a class="${cls}" href="../${l.file}"><small>${label}</small><b>مورد ${fa(+l.id)}: ${l.t}</b></a>`
      : `<div class="${cls}"><small>${label} · به‌زودی</small><b>مورد ${fa(+l.id)}: ${l.t}</b></div>`;
    pn.innerHTML = cell(C.all[i - 1], "pv", "مورد قبلی") + cell(C.all[i + 1], "nx", "مورد بعدی");
  }

  // Done marker
  const db = document.getElementById("doneBtn");
  const paintDone = () => { if (!db) return; const d = C.isDone(id);
    db.innerHTML = (db.dataset.k ? `<i class="kn" aria-hidden="true">${fa(db.dataset.k)}</i>` : "") + (d ? "✓ این مورد را خوانده‌اید (برداشتن علامت)" : "این مورد را خواندم");
    db.classList.toggle("y", !d); };
  if (db) { db.addEventListener("click", () => { C.setDone(id, !C.isDone(id)); paintDone(); }); paintDone(); }

  // Quiz
  const quiz = [...document.querySelectorAll(".q")];
  const scoreEl = document.getElementById("score");
  const paintScore = () => {
    if (!scoreEl) return;
    const done = quiz.filter(q => q.classList.contains("answered"));
    const right = done.filter(q => q.dataset.ok === "1").length;
    scoreEl.textContent = done.length ? `${fa(right)} پاسخ موردت از ${fa(quiz.length)} پرسش` : "";
  };
  quiz.forEach(q => {
    const ans = +q.dataset.a;
    q.querySelectorAll("button.o").forEach((b, k) => b.addEventListener("click", () => {
      if (q.classList.contains("answered")) return;
      q.classList.add("answered");
      q.dataset.ok = k === ans ? "1" : "0";
      b.classList.add(k === ans ? "right" : "wrong");
      q.querySelectorAll("button.o")[ans].classList.add("right");
      paintScore();
    }));
  });

  // Side menu: the lesson's sections, beside the text and beside the slides
  const S = window.AIB.store, SIDE = "mcc-side-v1", GO = "mcc-go-v1", MODE = "mcc-mode-v1";
  const L = C.all[i], prevL = C.all[i - 1], nextL = C.all[i + 1];
  const pbar = document.querySelector(".pbar");
  // sections = slides with data-nav; the slides after one belong to it
  const secs = [];
  slides.forEach((s, k) => { if (s.dataset.nav || !secs.length) secs.push({ t: s.dataset.nav || "", id: s.id, from: k, n: 0 }); secs[secs.length - 1].n++; });
  const secOf = k => { let r = 0; secs.forEach((x, m) => { if (x.from <= k) r = m; }); return r; };
  const side = document.createElement("aside");
  side.className = "side"; side.id = "side"; side.setAttribute("aria-label", "بخش‌های مورد");
  const HOME = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 8.5 9 2.5l7 6M4 7.5V15.5h10V7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  side.innerHTML = `<a class="btn all" href="../index.html#toc">${HOME}صفحهٔ اصلی</a>
    <div class="sh"><small>بخش ${fa(L.ci + 1)}: ${C.chapters[L.ci].t}</small><b>مورد ${fa(+id)}: ${L.t}</b></div>
    <ol>${secs.map((x, m) => `<li><a href="#${x.id}" data-sec="${m}">${x.t}<em></em></a></li>`).join("")}</ol>`;
  document.body.append(side);
  const ICON = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 4h14M2 9h14M2 14h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const mkBtn = () => { const b = document.createElement("button"); b.type = "button"; b.className = "btn sbtn"; b.title = "بخش‌های مورد (کلید M)";
    b.setAttribute("aria-controls", "side"); b.innerHTML = ICON + "<span>بخش‌ها</span>"; b.addEventListener("click", () => openSide(side.hidden, true)); return b; };
  // the way back to the front page: always in sight, in both modes
  const mkHome = () => { const a = document.createElement("a"); a.className = "btn hbtn"; a.href = "../index.html#toc"; a.title = "بازگشت به صفحهٔ اصلی";
    a.setAttribute("aria-label", "صفحهٔ اصلی"); a.innerHTML = HOME + "<span>صفحهٔ اصلی</span>"; return a; };
  const wide = () => innerWidth >= 1100;
  const openSide = (v, user) => {
    side.hidden = !v; body.classList.toggle("side-on", v);
    document.querySelectorAll(".sbtn").forEach(b => b.setAttribute("aria-expanded", v));
    if (user && wide()) S.set(SIDE, v ? 1 : 0);
    if (v) keepInView();
  };
  const keepInView = () => { const a = side.querySelector("[aria-current]"); if (a) side.scrollTop = Math.max(0, a.offsetTop - side.clientHeight / 2); };
  const topBar = document.querySelector(".top .wrap");
  if (topBar) topBar.prepend(mkHome(), mkBtn());
  const where = document.createElement("div");
  where.className = "where";
  if (pbar) pbar.prepend(mkHome(), mkBtn(), where);
  let marked = -1;
  const mark = k => {
    if (k === marked) return; marked = k;
    const m = secOf(k);
    side.querySelectorAll("[data-sec]").forEach((a, q) => {
      a.classList.toggle("past", q < m);
      if (q === m) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      a.querySelector("em").textContent = q === m && secs[m].n > 1 ? `${fa(k - secs[m].from + 1)} از ${fa(secs[m].n)}` : "";
    });
    where.innerHTML = `<b>مورد ${fa(+id)}: ${L.t}</b><small>${secs[m].t}</small>`;
    if (!side.hidden) keepInView();
  };
  const nearest = () => { const y = innerHeight * 0.35; let k = 0; slides.forEach((s, q) => { if (s.getBoundingClientRect().top <= y) k = q; }); return k; };
  side.addEventListener("click", e => {
    const a = e.target.closest("[data-sec]"); if (!a) return;
    if (body.classList.contains("present")) { e.preventDefault(); show(secs[+a.dataset.sec].from); }
    if (!wide()) openSide(false);
  });
  document.addEventListener("click", e => { if (!wide() && !side.hidden && !side.contains(e.target) && !e.target.closest(".sbtn")) openSide(false); });
  let tick = 0;
  addEventListener("scroll", () => { if (tick || body.classList.contains("present")) return; tick = requestAnimationFrame(() => { tick = 0; if (!body.classList.contains("present")) mark(nearest()); }); }, { passive: true });
  let wasWide = wide();
  addEventListener("resize", () => { if (wide() !== wasWide) { wasWide = wide(); openSide(wasWide && S.get(SIDE) !== 0); } });

  // Presentation mode
  let cur = 0;
  const cnt = document.getElementById("pcnt"), bar = document.getElementById("ptrack");
  const nextB = document.getElementById("pnext"), prevB = document.getElementById("pprev");
  const show = n => {
    cur = Math.max(0, Math.min(slides.length - 1, n));
    slides.forEach((s, k) => s.classList.toggle("on", k === cur));
    if (cnt) cnt.textContent = `${fa(cur + 1)} از ${fa(slides.length)}`;
    if (bar) bar.style.width = ((cur + 1) / slides.length * 100) + "%";
    const last = cur === slides.length - 1, nx = nextL && nextL.file, pv = prevL && prevL.file;
    if (nextB) {
      nextB.textContent = !last ? "بعدی" : nx ? `مورد ${fa(+nextL.id)}` : "فهرست موردها";
      nextB.title = !last ? "" : nx ? `رفتن به مورد ${fa(+nextL.id)}: ${nextL.t}` : "مورد بعدی هنوز آماده نیست";
    }
    if (prevB) { prevB.textContent = cur || !pv ? "قبلی" : `مورد ${fa(+prevL.id)}`; prevB.disabled = !cur && !pv; }
    mark(cur);
    pin(); label();
    window.scrollTo(0, 0);
    // the address follows the slide, so a reload or a shared link opens the same one
    try { history.replaceState(history.state, "", "#" + slides[cur].id); } catch (e) {}
    document.dispatchEvent(new CustomEvent("slidechange"));
  };
  // Hold the slide's top edge where it first appears, so an answer that opens below never moves what is above it.
  const pin = () => {
    const s = slides[cur], w = s && s.querySelector(".wrap");
    if (!w || !body.classList.contains("present")) return;
    const room = innerHeight - 88, least = Math.min(56, Math.max(20, innerHeight * 0.04));
    const grow = s.querySelector(".why[hidden]") || s.querySelector(".quiz") ? 110 : s.querySelector(".demo,details") ? 40 : 0;
    s.style.setProperty("--pin", Math.max(least, (room - w.offsetHeight - grow) / 2) + "px");
  };
  addEventListener("resize", pin);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(pin);

  // A box with several cases or tabs: the bar's buttons walk through it first, then leave the slide.
  const PV = "[data-pv],#pkPrev,#dgPrev,#prPrev,#gPrev", NX = "[data-nx],#pkNext,#dgNext,#prNext,#gNext";
  const seen = b => b && !b.disabled && !b.closest("[hidden]");
  // the button inside the current slide that this step should press, or null when the box is at its end
  const inner = d => {
    const s = slides[cur], pv = s.querySelector(PV), nx = s.querySelector(NX);
    if (nx) return d > 0 ? (nx.textContent.trim() === "از اول" ? null : nx) : (seen(pv) ? pv : null);
    const go = s.querySelector("#mNext");
    if (d > 0 && seen(go)) return go;
    const t = [...s.querySelectorAll(".ptabs button")], at = t.findIndex(b => b.getAttribute("aria-pressed") === "true");
    return at < 0 ? null : t[at + d] || null;
  };
  const press = b => { const f = document.activeElement; b.click(); if (f && f.isConnected && f !== document.activeElement) f.focus({ preventScroll: true }); };
  const rewind = d => { for (let k = 0, b; k < 60 && (b = inner(d)); k++) press(b); };
  const label = () => {
    if (!nextB || !slides[cur].querySelector(NX + ",.ptabs")) return;
    if (inner(1)) { nextB.textContent = slides[cur].querySelector(NX) ? "ادامه" : "بعدی"; nextB.title = ""; }
    else if (cur < slides.length - 1) nextB.textContent = "بعدی";
    if (prevB) prevB.textContent = inner(-1) && slides[cur].querySelector(PV) ? "قبلی" : "قبلی";
  };
  document.addEventListener("click", () => { if (body.classList.contains("present")) label(); });
  // Past the last slide: the next lesson, still presenting. Before the first: the end of the previous lesson.
  const goLesson = (l, at) => {
    S.set(GO, { l: l.id, at, fs: !!document.fullscreenElement, t: Date.now() });
    location.href = "../" + l.file;
  };
  const step = d => {
    const b = inner(d);
    if (b) { press(b); label(); return; }
    if (d > 0 && cur === slides.length - 1) { if (nextL && nextL.file) goLesson(nextL, "first"); else location.href = "../index.html#toc"; }
    else if (d < 0 && cur === 0) { if (prevL && prevL.file) goLesson(prevL, "last"); }
    else {
      show(cur + d);
      if (slides[cur].querySelector(NX + ",.ptabs")) { rewind(-d); pin(); label(); }
    }
  };
  // Touch: the page follows the finger. As in a Persian book, dragging to the right brings the next page.
  {
    const main = document.querySelector("main"), calm = matchMedia("(prefers-reduced-motion:reduce)");
    let t0 = null, dx = 0, live = false;
    const page = () => slides[cur].querySelector(".wrap");
    const back = () => { const w = page(); w.style.transform = w.style.opacity = ""; };
    const zoomed = () => window.visualViewport && visualViewport.scale > 1.05;
    main.addEventListener("touchstart", e => {
      if (live) back();
      t0 = null; live = false; dx = 0;
      if (!body.classList.contains("present") || e.touches.length !== 1 || zoomed() || e.target.closest("input,textarea,select")) return;
      if (!wide() && !side.hidden) return;
      const t = e.touches[0];
      // the edges of the screen belong to the phone's own back gesture
      if (t.clientX < 20 || t.clientX > innerWidth - 20) return;
      t0 = { x: t.clientX, y: t.clientY, at: Date.now() };
    }, { passive: true });
    main.addEventListener("touchmove", e => {
      if (!t0) return;
      if (e.touches.length !== 1) { t0 = null; if (live) back(); live = false; return; }
      const x = e.touches[0].clientX - t0.x, y = e.touches[0].clientY - t0.y;
      if (!live) {
        if (Math.abs(y) > 12 && Math.abs(y) >= Math.abs(x)) { t0 = null; return; }
        if (Math.abs(x) < 12 || Math.abs(x) < Math.abs(y) * 1.3) return;
        live = true;
      }
      dx = x;
      if (!calm.matches) { const w = page(); w.style.transform = `translateX(${dx * 0.6}px)`; w.style.opacity = Math.max(0.35, 1 - Math.abs(dx) / 500); }
    }, { passive: true });
    const end = e => {
      const go = live && e.type === "touchend" && (Math.abs(dx) > 70 || (Math.abs(dx) > 35 && Date.now() - t0.at < 260));
      if (live) back();
      t0 = null; live = false;
      if (!go) return;
      const d = dx > 0 ? 1 : -1;
      step(d);
      if (!calm.matches) page().animate([{ transform: `translateX(${-d * 50}px)`, opacity: 0.3 }, { transform: "none", opacity: 1 }], { duration: 180, easing: "ease-out" });
    };
    main.addEventListener("touchend", end); main.addEventListener("touchcancel", end);
    const tip = document.createElement("p");
    tip.className = "thint"; tip.textContent = "برای رفتن به صفحهٔ بعد، صفحه را با انگشت به راست بکشید. برای برگشتن، به چپ بکشید.";
    slides[0].querySelector(".wrap").append(tip);
  }
  // Presenting is the default. Leaving it is remembered as the reader's choice, until they turn it on again.
  const enter = () => { S.set(MODE, "present"); const k = nearest(); body.classList.add("present"); show(k); };
  const leave = () => {
    const s = slides[cur];
    S.set(MODE, "read");
    body.classList.remove("present");
    try { history.replaceState(history.state, "", location.pathname + location.search); } catch (e) {}
    slides.forEach(x => x.classList.remove("on"));
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
    if (s) s.scrollIntoView();
  };
  const fs = () => {
    try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {}
  };
  document.querySelectorAll("[data-present]").forEach(b => b.addEventListener("click", enter));
  const on = (sel, fn) => { const el = document.getElementById(sel); if (el) el.addEventListener("click", fn); };
  on("pnext", () => step(1));
  on("pprev", () => step(-1));
  on("pexit", leave);
  const exitB = document.getElementById("pexit");
  if (exitB) { exitB.innerHTML = "<span>حالت</span> خواندن"; exitB.title = "دیدن همه‌ی مورد در یک صفحه"; }
  on("pfs", fs);
  // some browsers also send the page the Esc that closed full screen; that one must not leave the lesson
  let fsOff = 0;
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) fsOff = Date.now(); });
  document.addEventListener("keydown", e => {
    // Esc leaves a text box, so the arrow keys move the slides again
    if (e.key === "Escape" && e.target.matches("main textarea, main input")) { e.preventDefault(); e.target.blur(); return; }
    if (e.target.closest("input,textarea,select")) return;
    if (e.code === "KeyM" && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); openSide(side.hidden, true); return; }
    if (e.key === "Escape" && !wide() && !side.hidden) { openSide(false); return; }
    if (!body.classList.contains("present")) return;
    const k = e.key;
    if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      // 1 to 9 (Latin or Persian digits) press the button that shows that number
      const n = Math.max("123456789".indexOf(k), "۱۲۳۴۵۶۷۸۹".indexOf(k)) + 1;
      const b = n && !e.repeat && slides[cur].querySelector(`[data-k="${n}"]`);
      if (b && seen(b)) { e.preventDefault(); press(b); label(); return; }
      if (k === "Enter" && !e.target.closest("a,button,summary")) {
        const t = slides[cur].querySelector("textarea");
        if (t) { e.preventDefault(); t.focus(); return; }
      }
    }
    // a held key must not run through into the next lesson
    if (k === "ArrowLeft" || k === "PageDown" || k === " ") { e.preventDefault(); if (!e.repeat || cur < slides.length - 1) step(1); }
    else if (k === "ArrowRight" || k === "PageUp" || k === "Backspace") { e.preventDefault(); if (!e.repeat || cur > 0) step(-1); }
    else if (k === "Home") show(0);
    else if (k === "End") show(slides.length - 1);
    else if (k === "Escape") {
      // first Esc: out of full screen, same slide; the next one: back to the list of lessons
      if (document.fullscreenElement) fs();
      else if (!e.repeat && Date.now() - fsOff > 500) location.href = "../index.html#toc";
    }
    else if (k === "f" || k === "F" || k === "ف") fs();
  });

  openSide(wide() && S.get(SIDE) !== 0);
  mark(nearest());
  // Arrived from another lesson's presentation: carry on presenting. Browsers drop full screen on a page change
  // and give it back only on a click or key press, so ask again at the first one.
  const hashed = () => slides.findIndex(s => "#" + s.id === location.hash);
  const go = S.get(GO);
  if (go) S.set(GO, null);
  if (go && go.l === id && Date.now() - go.t < 30000) {
    body.classList.add("present"); show(go.at === "last" ? slides.length - 1 : 0);
    if (go.fs) {
      const again = e => {
        if (e.key === "Escape") return;
        removeEventListener("pointerup", again, true); removeEventListener("keydown", again, true);
        if (body.classList.contains("present") && !document.fullscreenElement && !(e.target.closest && e.target.closest("#pexit,#pfs"))) fs();
      };
      addEventListener("pointerup", again, true); addEventListener("keydown", again, true);
    }
  } else if (S.get(MODE) !== "read" && slides.length) {
    body.classList.add("present"); show(Math.max(0, hashed()));
  }
  // the lesson's own script fills its boxes after this one, so measure the open slide again
  addEventListener("load", () => { if (body.classList.contains("present")) { pin(); label(); } });
  addEventListener("hashchange", () => { const k = hashed(); if (k >= 0 && body.classList.contains("present")) show(k); });
  }
}

// Boxes shared by the cases. Every one works without a mouse: the arrow keys walk through data-pv / data-nx,
// and the number keys press the button whose data-k is that number.
window.KIT = (function () {
  const fa = window.COURSE.fa;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const kn = n => `<i class="kn" aria-hidden="true">${fa(n)}</i>`;
  const hint = t => `<p class="khint">${t}</p>`;
  const $ = id => document.getElementById(id);
  const inside = el => el.contains(document.activeElement);

  const tabs = (el, names, body) => {
    const draw = k => {
      el.innerHTML = `<div class="ptabs">${names.map((n, i) => `<button type="button" aria-pressed="${i === k}">${n}</button>`).join("")}</div><div aria-live="polite">${body(k)}</div>`;
      el.querySelectorAll(".ptabs button").forEach((b, i) => b.addEventListener("click", e => { draw(i); el.querySelectorAll(".ptabs button")[i].focus({ preventScroll: true, focusVisible: !e.detail }); }));
    };
    draw(0);
  };

  // choose `max` questions; each one opens what its answer would tell you
  const ask = (el, Q, max) => {
    const got = [];
    const draw = () => {
      el.innerHTML = `<div class="dh"><b>${got.length < max ? `${fa(max - got.length)} پرسش مانده` : `${fa(max)} پرسش شما`}</b>${got.length ? `<button class="btn" type="button" data-re data-k="9">${kn(9)}از اول</button>` : ""}</div><div class="qs">${Q.map((q, i) => { const on = got.includes(i); return !on && got.length >= max ? "" : `<button type="button" data-q="${i}" data-k="${i + 1}" class="${on ? "on" : ""}">${kn(i + 1)}${q[0]}${on ? `<small>${q[1]}</small>` : ""}</button>`; }).join("")}</div>${hint("انتخاب با کلیدهای عددی هم ممکن است.")}`;
    };
    el.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      const had = inside(el), q = b.dataset.q;
      if ("re" in b.dataset) got.length = 0;
      else if (!got.includes(+q) && got.length < max) got.push(+q);
      draw();
      if (had && q != null) el.querySelector(`[data-q="${q}"]`).focus({ preventScroll: true });
    });
    draw();
  };

  // Four views, two pages each: first the view at its most convincing, then what it does not see.
  // L = [{ t: who, say: the answer in one line, why: [[label, text]…], miss: [[label, text]…] }]
  const lens = (el, L, ready, back) => {
    let skip = false;
    const n = L.length * 2;
    const rows = a => a.map(r => `<p><b>${r[0]}</b> ${r[1]}</p>`).join("");
    const draw = p => {
      const k = p >> 1, x = L[k], down = p % 2, end = p === n - 1, had = inside(el);
      el.innerHTML = `<div class="ptabs">${L.map((y, i) => `<button type="button" aria-pressed="${i === k}">${y.t}</button>`).join("")}</div>
        <p class="big">${x.say}</p>
        ${down ? `<div class="blind long" role="status"><b class="bt">این نگاه چه چیزی را نمی‌بیند؟</b>${rows(x.miss)}</div>` : `<div class="view">${rows(x.why)}</div><button class="blind" type="button" data-nx><i>؟</i><span><b>این نگاه چه چیزی را نمی‌بیند؟</b>اول خودتان حدس بزنید، بعد اینجا را بزنید.</span></button>`}
        ${down ? `<div class="pnav"><button class="btn" type="button" data-pv>برگشت به استدلال</button>${end ? "" : '<button class="btn y" type="button" data-nx>نگاه بعدی</button>'}</div>` : p ? '<button type="button" data-pv style="display:none"></button>' : ""}${end ? '<button type="button" data-nx style="display:none">از اول</button>' : ""}`;
      el.querySelectorAll(".ptabs button").forEach((b, i) => b.onclick = e => { draw(i * 2); el.querySelectorAll(".ptabs button")[i].focus({ preventScroll: true, focusVisible: !e.detail }); });
      const nx = el.querySelector("[data-nx]"), pv = el.querySelector("[data-pv]");
      if (nx && !end) nx.onclick = () => draw(p + 1);
      if (pv) pv.onclick = () => draw(p - 1);
      if (had) el.querySelector(`.ptabs [aria-pressed=true]`).focus({ preventScroll: true });
      if (document.body.classList.contains("present")) window.scrollTo(0, 0);
    };
    const start = () => {
      if (ready() || skip) return draw(0);
      el.innerHTML = `<p style="margin:0"><b>هنوز نظر خودتان را ثبت نکرده‌اید.</b> بهتر است اول نظر خودتان را بنویسید تا نظر دیگران رویش اثر نگذارد.</p><div class="ctl"><button class="btn y" type="button" data-back data-k="1">${kn(1)}می‌روم نظرم را ثبت کنم</button><button class="btn" type="button" data-skip data-k="2">${kn(2)}بدون ثبت نظر ادامه می‌دهم</button></div>`;
      el.querySelector("[data-back]").onclick = () => { if (document.body.classList.contains("present")) location.hash = back; else $(back).scrollIntoView(); };
      el.querySelector("[data-skip]").onclick = () => { skip = true; start(); };
    };
    start();
    return start;
  };

  // practice: items = [text, index of our choice, reason, better version (optional; o.fix is its label)]. Next and previous move between items, answered or not.
  const sorter = (el, o) => {
    const n = o.items.length;
    let k = 0, got = [];
    el.classList.add("sort");
    const pips = () => `<span class="pips" aria-hidden="true">${o.items.map((x, i) => `<i class="${got[i] == null ? "" : got[i] === x[1] ? "same" : "diff"}${i === k ? " at" : ""}"></i>`).join("")}</span>`;
    const go = d => { const had = inside(el); k += d; draw(); if (had) { const b = el.querySelector("[data-o]:not(:disabled),[data-go],[data-redo]"); if (b) b.focus({ preventScroll: true }); } };
    const draw = () => {
      if (k >= n) {
        const did = got.filter(x => x != null).length, same = got.filter((x, i) => x === o.items[i][1]).length;
        const diff = o.items.filter((x, i) => got[i] != null && got[i] !== x[1]);
        el.innerHTML = `<div class="dh"><b>نتیجه</b>${pips()}</div><p class="big">${did ? `${fa(same)} از ${fa(did)} جواب شما مثل جواب ما بود` : "هنوز به هیچ‌کدام جواب نداده‌اید"}</p>${o.end}${diff.length ? `<details><summary>${fa(diff.length)} موردی که نظر دیگری داشتید</summary><ul>${diff.map(x => `<li>${x[0]}: انتخاب ما «${o.opts[x[1]]}» بود.</li>`).join("")}</ul></details>` : ""}<div class="ctl"><button class="btn" type="button" data-redo data-k="1">${kn(1)}دوباره تمرین می‌کنم</button></div><button type="button" data-pv style="display:none"></button><button type="button" data-nx style="display:none">از اول</button>`;
        el.querySelector("[data-pv]").onclick = () => go(-1);
        el.querySelector("[data-redo]").onclick = () => { got = []; k = 0; go(0); };
        return;
      }
      const x = o.items[k], c = got[k], did = c != null;
      el.innerHTML = `<div class="dh"><b>${o.unit} ${fa(k + 1)} از ${fa(n)}</b>${pips()}</div><p class="item">${x[0]}</p>
        <div class="opts">${o.opts.map((t, i) => `<button type="button" data-o="${i}" data-k="${i + 1}"${did ? " disabled" : ""} class="${!did ? "" : i === x[1] ? "best" : i === c ? "miss" : ""}">${kn(i + 1)}${t}</button>`).join("")}</div>
        <div class="why" tabindex="-1" aria-live="polite"${did ? "" : " hidden"}>${did ? `<b>${c === x[1] ? "ما هم همین را انتخاب کردیم." : "انتخاب ما گزینهٔ سبز بود."}</b>${x[2]}${x[3] ? `<div class="fix"><b>${o.fix}</b>${x[3]}</div>` : ""}` : ""}</div>
        ${hint("با کلیدهای عددی انتخاب کنید و با کلیدهای چپ و راست جلو و عقب بروید.")}
        <div class="pnav"><button class="btn" type="button" data-pv${k ? "" : " disabled"}>قبلی</button><button class="btn y" type="button" data-nx>${k + 1 < n ? `${o.unit} بعدی` : "نتیجه"}</button></div>`;
      el.querySelectorAll("[data-o]").forEach(b => b.onclick = () => { got[k] = +b.dataset.o; draw(); el.querySelector(".why").focus({ preventScroll: true }); });
      el.querySelector("[data-pv]").onclick = () => go(-1);
      el.querySelector("[data-nx]").onclick = () => go(1);
    };
    draw();
  };

  // a decision and its reason. The second time (o.first is set), D's third text says how to soften that choice's flaw.
  // o = { D: [[title, text, flaw and remedy]…], st, pk, wk, ph, first: key of the earlier choice, changed }
  const choose = (el, o) => {
    const { D, st, pk, wk } = o;
    el.innerHTML = `<div class="pick">${D.map((d, i) => `<button type="button" data-d="${i}" data-k="${i + 1}">${kn(i + 1)}<b>${d[0]}</b><br>${d[1]}</button>`).join("")}</div>
      <label style="display:block;font-weight:700;margin:14px 0 6px" for="${wk}">${o.ph}</label><textarea id="${wk}" style="min-height:64px">${esc(st[wk])}</textarea>${hint("انتخاب با کلیدهای عددی؛ نوشتن با Enter و بازگشت با Esc.")}<div class="why" data-tip hidden></div><p data-x style="margin:8px 0 0" aria-live="polite"></p>`;
    const paint = () => {
      el.querySelectorAll("[data-d]").forEach(b => b.setAttribute("aria-pressed", st[pk] === +b.dataset.d));
      const was = o.first && st[o.first], tip = o.first && st[pk] != null && D[st[pk]][2], box = el.querySelector("[data-tip]");
      box.hidden = !tip; box.innerHTML = tip ? `<b>ایراد این تصمیم را چطور کم کنیم؟</b>${tip}` : "";
      if (o.first) el.querySelector("[data-x]").textContent = was == null ? "" : `بار اول گفته بودید: «${D[was][0]}».` + (st[pk] == null ? "" : was === st[pk] ? " نظرتان همان است." : " نظرتان عوض شده است.");
    };
    el.querySelectorAll("[data-d]").forEach(b => b.addEventListener("click", () => { st[pk] = +b.dataset.d; paint(); o.changed(true); }));
    el.querySelector("textarea").addEventListener("input", e => { st[wk] = e.target.value; o.changed(false); });
    paint();
  };

  // labelled text boxes bound to an array in the reader's saved state
  const fields = (el, names, arr, changed) => {
    const id = el.id + "-f";
    el.innerHTML = names.map((m, i) => `<label style="display:block;font-weight:700;margin:${i ? 14 : 0}px 0 6px" for="${id}${i}">${m}</label><textarea id="${id}${i}" style="min-height:60px">${esc(arr[i] || "")}</textarea>`).join("") + hint("با Enter نوشتن را شروع کنید و با Esc به اسلایدها برگردید.");
    names.forEach((_, i) => $(id + i).addEventListener("input", e => { arr[i] = e.target.value; changed(); }));
  };

  document.querySelectorAll("[data-copy]").forEach(b => { const t0 = b.innerHTML; b.addEventListener("click", async () => {
    const t = $(b.dataset.copy).textContent; let ok = true;
    try { await navigator.clipboard.writeText(t); }
    catch (e) { const a = document.createElement("textarea"); a.value = t; document.body.append(a); a.select(); ok = document.execCommand("copy"); a.remove(); }
    b.textContent = ok ? "کپی شد" : "کپی نشد؛ متن را دستی انتخاب کنید"; setTimeout(() => b.innerHTML = t0, 1800);
  }); });

  return { esc, kn, hint, tabs, ask, lens, sorter, choose, fields };
})();

// Slide notes: write a note on the slide in view, then copy every note as one text to hand to Claude.
{
  const C = window.COURSE, fa = C.fa, S = window.AIB.store;
  const KEY = "mcc-notes-v1", DRAFT = "mcc-notes-draft-v1";
  const load = () => { const v = S.get(KEY); return Array.isArray(v) ? v : []; };
  const save = a => S.set(KEY, a);
  const lesson = document.body.dataset.lesson || "";
  const slides = [...document.querySelectorAll(".slide")];
  const lessonName = id => { const l = C.all.find(x => x.id === id); return l ? `مورد ${fa(+id)}: ${l.t}` : "صفحه‌ی اصلی"; };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const titleOf = s => ([...(s.querySelector("h1,h2") || { childNodes: [] }).childNodes].filter(x => x.className !== "role").map(x => x.textContent).join("") || s.dataset.nav || s.id).trim().replace(/\s+/g, " ");
  const pad = n => String(n).padStart(2, "0");
  const stamp = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();

  const current = () => {
    if (!slides.length) return null;
    let s = slides.find(x => x.classList.contains("on"));
    if (!s) {
      const y = innerHeight * 0.35;
      s = slides[0];
      for (const x of slides) if (x.getBoundingClientRect().top <= y) s = x;
    }
    return { s: s.id, n: slides.indexOf(s) + 1, t: titleOf(s) };
  };

  const exportText = () => {
    const a = load();
    if (!a.length) return "";
    const by = {};
    a.forEach(x => { (by[x.l] = by[x.l] || []).push(x); });
    let out = `یادداشت‌های دوراهی — ${fa(a.length)} یادداشت — ${stamp()}\n`;
    Object.keys(by).sort().forEach(l => {
      out += `\n## ${lessonName(l)} [lesson ${l || "home"}]\n`;
      by[l].sort((p, q) => p.n - q.n || String(p.at).localeCompare(String(q.at)))
        .forEach(x => { out += `- اسلاید ${fa(x.n)} «${x.t}» [${x.s}]: ${x.x.replace(/\s*\n+\s*/g, " / ")}\n`; });
    });
    return out;
  };

  const btn = document.createElement("button");
  btn.className = "nbtn"; btn.type = "button"; btn.id = "nBtn";
  btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "nPan");
  btn.title = "یادداشت روی همین اسلاید (کلید N)";
  btn.innerHTML = 'یادداشت <kbd aria-hidden="true">N</kbd><b id="nCnt"></b>';
  const pan = document.createElement("div");
  pan.className = "npan"; pan.id = "nPan"; pan.hidden = true;
  pan.setAttribute("role", "dialog"); pan.setAttribute("aria-label", "یادداشت‌ها");
  pan.innerHTML = `
    <div class="nhd"><div><b id="nWhere"></b><small id="nSub"></small></div><button class="nx" type="button" id="nClose" aria-label="بستن">×</button></div>
    <div id="nWrite">
      <ul class="nlist" id="nList"></ul>
      <label class="small muted" for="nText">یادداشت تازه برای همین اسلاید</label>
      <textarea id="nText" rows="3" placeholder="نظر، اشکال یا پیشنهادتان را بنویسید…"></textarea>
      <div class="nrow"><button class="btn main" type="button" id="nSave">ثبت یادداشت</button><span class="small muted">یا Ctrl + Enter: ثبت و بستن</span></div>
      <hr>
    </div>
    <div class="nrow">
      <button class="btn y" type="button" id="nQuick">کپی همه‌ی یادداشت‌ها</button>
      <button class="btn" type="button" id="nAll">دیدن متن</button>
      <button class="btn" type="button" id="nClear">پاک کردن همه</button>
    </div>
    <div id="nExp" hidden>
      <p class="small" style="margin:10px 0 0">این متن را کپی کنید و در گفتگو با Claude بچسبانید.</p>
      <textarea id="nOut" rows="8" readonly></textarea>
      <div class="nrow">
        <button class="btn y" type="button" id="nCopy">کپی متن</button>
        <button class="btn" type="button" id="nDl">ذخیره در فایل</button>
      </div>
    </div>
    <p class="small muted" id="nMsg" aria-live="polite" style="margin:8px 0 0"></p>`;
  document.body.append(btn, pan);
  const $ = id => document.getElementById(id);
  if (inFrame) $("nDl").hidden = true; // downloads are blocked inside the claude.ai viewer

  let target = null, armed = 0;
  const paint = () => {
    const a = load();
    $("nCnt").textContent = a.length ? fa(a.length) : "";
    $("nClear").hidden = !a.length;
    $("nQuick").hidden = !a.length;
    $("nQuick").textContent = `کپی همه‌ی یادداشت‌ها (${fa(a.length)})`;
    if (!armed) $("nClear").textContent = `پاک کردن همه (${fa(a.length)})`;
    if (!target) {
      $("nWrite").hidden = true;
      $("nWhere").textContent = "یادداشت‌های شما";
      $("nSub").textContent = a.length ? `${fa(a.length)} یادداشت در همه‌ی موردها` : "هنوز یادداشتی ثبت نشده؛ در هر مورد، روی هر اسلاید می‌توانید بنویسید.";
      return;
    }
    $("nWrite").hidden = false;
    $("nWhere").textContent = `اسلاید ${fa(target.n)} از ${fa(slides.length)}: ${target.t}`;
    $("nSub").textContent = lessonName(lesson);
    const mine = a.map((x, i) => ({ ...x, i })).filter(x => x.l === lesson && x.s === target.s);
    $("nList").innerHTML = mine.map(x => `<li><div>${esc(x.x)}<small>${esc(fa(x.at))}</small></div><span class="nact"><button type="button" data-edit="${x.i}">ویرایش</button><button type="button" data-del="${x.i}">حذف</button></span></li>`).join("");
  };
  const refreshOut = () => { $("nOut").value = exportText() || "هنوز یادداشتی ثبت نشده است."; };
  const open = v => {
    pan.hidden = !v; btn.setAttribute("aria-expanded", v);
    if (v) {
      target = current();
      const d = S.get(DRAFT);
      $("nText").value = d && target && d.l === lesson && d.s === target.s ? d.x : "";
      paint();
      if (!$("nExp").hidden) refreshOut();
      if (target) $("nText").focus();
    }
  };

  btn.addEventListener("click", () => open(pan.hidden));
  $("nClose").addEventListener("click", () => { open(false); btn.focus(); });
  $("nText").addEventListener("input", () => { if (target) S.set(DRAFT, { l: lesson, s: target.s, x: $("nText").value }); });
  const add = close => {
    const x = $("nText").value.trim();
    if (!x || !target) return;
    const a = load();
    a.push({ l: lesson, s: target.s, n: target.n, t: target.t, x, at: stamp() });
    save(a); S.set(DRAFT, null);
    $("nText").value = ""; $("nMsg").textContent = ""; paint();
    if (!$("nExp").hidden) refreshOut();
    if (close) {
      open(false); btn.classList.add("saved"); btn.focus();
      setTimeout(() => btn.classList.remove("saved"), 1600);
    } else $("nText").focus();
  };
  $("nSave").addEventListener("click", () => add(false));
  // Ctrl/Cmd + Enter: save and close the panel
  $("nText").addEventListener("keydown", e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); add(true); } });
  // edit in place: the note turns into a text box with its own save and cancel
  const editing = () => $("nList").querySelector("textarea");
  const startEdit = b => {
    paint();
    const i = +b.dataset.edit, x = load()[i], li = $("nList").querySelector(`[data-edit="${i}"]`).closest("li");
    if (!x) return;
    li.className = "ned"; li.dataset.i = i;
    li.innerHTML = `<textarea rows="4" aria-label="ویرایش یادداشت"></textarea><div class="nrow"><button class="btn main" type="button" data-ok>ذخیره‌ی تغییر</button><button class="btn" type="button" data-no>انصراف</button></div>`;
    const t = li.querySelector("textarea");
    t.value = x.x; t.focus(); t.setSelectionRange(t.value.length, t.value.length);
  };
  const endEdit = keep => {
    const t = editing(); if (!t) return;
    const i = +t.closest("li").dataset.i, v = t.value.trim();
    if (keep) { if (!v) { t.focus(); return; } const a = load(); if (a[i]) { a[i].x = v; save(a); } }
    paint();
    if (!$("nExp").hidden) refreshOut();
    const back = $("nList").querySelector(`[data-edit="${i}"]`); if (back) back.focus();
  };
  $("nList").addEventListener("keydown", e => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && e.target.matches("textarea")) { e.preventDefault(); endEdit(true); }
  });
  $("nList").addEventListener("click", e => {
    const ed = e.target.closest("[data-edit]");
    if (ed) { startEdit(ed); return; }
    if (e.target.closest("[data-ok]")) { endEdit(true); return; }
    if (e.target.closest("[data-no]")) { endEdit(false); return; }
    const b = e.target.closest("[data-del]");
    if (!b) return;
    const a = load(); a.splice(+b.dataset.del, 1); save(a); paint();
    if (!$("nExp").hidden) refreshOut();
  });
  $("nAll").addEventListener("click", () => { const h = !$("nExp").hidden; $("nExp").hidden = h; if (!h) refreshOut(); });
  // copy: the Clipboard API is often blocked inside the claude.ai viewer, so fall back to a selected textarea + execCommand
  const legacyCopy = t => {
    const ta = document.createElement("textarea");
    ta.value = t; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
    document.body.append(ta); ta.select(); ta.setSelectionRange(0, t.length);
    let ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove(); return ok;
  };
  const copyAll = async () => {
    const t = exportText();
    if (!t) { $("nMsg").textContent = "یادداشتی برای کپی نیست."; return; }
    let ok = false;
    try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { ok = legacyCopy(t); }
    if (ok) { $("nMsg").textContent = `${fa(load().length)} یادداشت کپی شد. حالا در گفتگو با Claude بچسبانید؛ بعد از فرستادن، با «پاک کردن همه» جعبه را خالی کنید.`; return; }
    $("nExp").hidden = false; refreshOut(); $("nOut").focus(); $("nOut").select();
    $("nMsg").textContent = "مرورگر اجازه‌ی کپی خودکار نداد؛ متن انتخاب شد، با Ctrl + C کپی کنید.";
  };
  $("nQuick").addEventListener("click", copyAll);
  $("nCopy").addEventListener("click", copyAll);
  $("nDl").addEventListener("click", () => {
    const t = exportText();
    if (!t) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([t], { type: "text/markdown;charset=utf-8" }));
    a.download = `notes-${stamp().replace(/[: ]/g, "-")}.md`;
    document.body.append(a); a.click(); a.remove();
    $("nMsg").textContent = "فایل ذخیره شد؛ می‌توانید آن را در پوشه‌ی پروژه بگذارید یا در گفتگو بفرستید.";
  });
  $("nClear").addEventListener("click", () => {
    if (!load().length) return;
    if (Date.now() - armed > 4000) { armed = Date.now(); $("nClear").textContent = "مطمئنید؟ دوباره بزنید"; setTimeout(() => { armed = 0; paint(); }, 4000); return; }
    save([]); armed = 0; paint(); refreshOut();
    $("nMsg").textContent = "همه‌ی یادداشت‌ها پاک شد.";
  });

  // keys: N (or the same key on a Persian keyboard) opens; Esc closes before it can leave presentation mode
  window.addEventListener("keydown", e => {
    if (e.key === "Escape" && !pan.hidden) { e.stopPropagation(); e.preventDefault(); if (editing()) { endEdit(false); return; } open(false); btn.focus(); return; }
    if (e.target.closest("input,textarea,select,[contenteditable]")) return;
    if ((e.code === "KeyN" || e.key === "n" || e.key === "N" || e.key === "د") && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); open(pan.hidden); }
  }, true);
  document.addEventListener("slidechange", () => {
    if (pan.hidden || $("nText").value.trim() || editing()) return;
    target = current(); paint();
  });
  document.addEventListener("click", e => { if (e.isTrusted && !pan.hidden && !e.composedPath().includes(pan) && !btn.contains(e.target) && !e.target.closest(".pbar")) open(false); });
  paint();
}

// Read-aloud: a button under the title of every page whose recording is in assets/audio/list.js (see tools/audio).
// With "go on by itself" ticked (the default) it plays like a podcast: page after page, skipping pages not recorded yet.
{
  const A = (window.AUDIO || {})[document.body.dataset.lesson];
  if (A) {
    const fa = window.COURSE.fa, S = window.AIB.store, AUTO = "mcc-autoplay-v1", GAP = 1200;
    const au = new Audio();
    au.preload = "none";
    let on = null, wait = 0; // the button whose recording is loaded; the short silence before the next page
    let auto = S.get(AUTO) !== 0;
    const slides = [...document.querySelectorAll(".slide")];
    const time = s => fa(Math.floor(s / 60)) + ":" + fa(String(Math.floor(s % 60)).padStart(2, "0"));
    // the four views are one slide with eight recordings: the open view, and its argument (a) or blind spot (b)
    const keyOf = s => {
      if (s.id !== "s-lens") return s.id;
      const t = [...s.querySelectorAll(".ptabs button")].findIndex(b => b.getAttribute("aria-pressed") === "true");
      return t < 0 ? "" : `s-lens-${t + 1}${s.querySelector(".blind.long") ? "b" : "a"}`;
    };
    const order = slides.flatMap(s => (s.id !== "s-lens" ? [s.id] : ["1a", "1b", "2a", "2b", "3a", "3b", "4a", "4b"].map(x => "s-lens-" + x)).map(k => ({ s, k })));
    const playing = () => on && (!au.paused || wait);
    const paint = b => {
      const p = A.pages[b.dataset.key], live = b === on, run = live && playing();
      b.closest(".say").hidden = !p;
      if (!p) return;
      b.innerHTML = `<i aria-hidden="true">${run ? "❚❚" : "▶"}</i>${run ? "مکث" : live && au.currentTime ? "ادامهٔ پخش" : "پخش صدا"}`;
      b.nextElementSibling.textContent = live && au.currentTime ? `${time(au.currentTime)} از ${time(p[0])}` : time(p[0]);
    };
    const halt = () => { const b = on; clearTimeout(wait); wait = 0; au.pause(); on = null; if (b) paint(b); };
    const start = b => {
      halt();
      on = b;
      au.src = `../assets/audio/${A.dir}/${b.dataset.key}.mp3?v=${A.pages[b.dataset.key][1]}`;
      au.play().catch(() => { if (on === b && au.paused) halt(); });
    };
    const toggle = b => {
      if (b !== on) start(b);
      else if (wait) halt();
      else if (au.paused) au.play().catch(halt);
      else au.pause();
    };
    const sync = b => {
      const k = keyOf(b.closest(".slide"));
      if (b.dataset.key === k) return;
      const go = b === on && playing() && auto;
      if (b === on) halt();
      b.dataset.key = k; paint(b);
      if (go && A.pages[k]) start(b);
    };
    const btnOf = s => s.querySelector(".say button");
    // open a page, and inside the four views the right one of the eight, then play it
    const go = ({ s, k }) => {
      halt();
      if (s.id === "s-lens") {
        const skip = s.querySelector("[data-skip]"); if (skip) skip.click();
        s.querySelectorAll(".ptabs button")[k[7] - 1].click();
        if (k.endsWith("b")) s.querySelector(".blind[data-nx]").click();
        sync(btnOf(s));
      }
      if (location.hash !== "#" + s.id) location.replace("#" + s.id);
      else if (!document.body.classList.contains("present")) s.scrollIntoView();
      start(btnOf(s));
    };
    const after = k => order.slice(order.findIndex(x => x.k === k) + 1).find(x => A.pages[x.k]);

    slides.filter(s => s.id === "s-lens" || A.pages[s.id]).forEach(s => {
      const w = document.createElement("div");
      w.className = "say";
      w.innerHTML = '<button type="button" title="پخش یا مکث صدا (کلید P)"></button><span></span><label><input type="checkbox">رفتن خودکار به صفحهٔ بعد</label><small>صدای هوش مصنوعی</small>';
      s.querySelector("h1,h2").after(w);
      const b = w.firstChild, c = w.querySelector("input");
      c.checked = auto;
      c.addEventListener("change", () => {
        auto = c.checked; S.set(AUTO, auto ? 1 : 0);
        document.querySelectorAll(".say input").forEach(x => x.checked = auto);
        if (!auto && wait) halt();
        c.blur(); // give the arrow keys back to the slides
      });
      b.dataset.key = keyOf(s);
      b.addEventListener("click", () => toggle(b));
      paint(b);
      if (s.id === "s-lens") new MutationObserver(() => sync(b)).observe(s.querySelector(".demo"), { childList: true });
    });

    ["play", "pause", "timeupdate"].forEach(e => au.addEventListener(e, () => on && paint(on)));
    au.addEventListener("error", halt);
    au.addEventListener("ended", () => {
      const n = on && auto && !document.activeElement.matches("main textarea") && after(on.dataset.key);
      if (!n) return halt();
      wait = setTimeout(() => go(n), GAP); paint(on);
    });
    // moved by hand while it plays: the voice moves along
    document.addEventListener("slidechange", () => {
      const s = document.querySelector(".slide.on");
      if (!on || s.contains(on)) return;
      const more = playing() && auto, b = btnOf(s);
      halt();
      if (more && b && A.pages[b.dataset.key]) start(b);
    });
    document.addEventListener("keydown", e => {
      if (e.code !== "KeyP" || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest("input,textarea,select")) return;
      const s = document.querySelector(".slide.on"), b = on || (s && btnOf(s));
      if (b && !b.closest(".say").hidden) { e.preventDefault(); toggle(b); }
    });
  }
}
