(() => {
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const get = (path) => path.split(".").reduce((o, k) => (o ? o[k] : undefined), S);
  const rub = (n) => n.toLocaleString("ru-RU").replace(/,/g, " ") + " ₽";
  const wa = (text) => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(text)}`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- привязка текстов и ссылок ---------- */
  $$("[data-bind]").forEach((el) => { const v = get(el.dataset.bind); if (v != null) el.textContent = v; });
  if (S.logoHtml) $(".logo").innerHTML = S.logoHtml;
  const hrefs = {
    tel: `tel:${S.phoneRaw}`,
    wa: wa(`Здравствуйте! Хочу узнать про тонировку или бронирование.`),
    waSchool: wa(S.school.wa),
    ig: `https://www.instagram.com/${S.instagram}/`,
    realSite: S.realSite,
    route: `https://yandex.ru/maps/?text=${encodeURIComponent(S.branches[0].city + ", " + S.branches[0].addr)}`,
  };
  $$("[data-href]").forEach((el) => { el.href = hrefs[el.dataset.href]; });

  const hero = $("#hero");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const img = $(".hero-video");
  if (matchMedia("(max-width: 760px)").matches) img.src = "media/hero-poster-m.jpg";
  hero.classList.add("lit");

  /* ---------- волна при нажатии на кнопки ---------- */
  const RIPPLE = ".btn, .chip, .opt, .quiz-back";
  const MIN_VISIBLE = 220, FADE = 320, MAX = 4;
  const spawn = (el, cx, cy) => {
    const r = el.getBoundingClientRect();
    const x = cx === undefined ? r.width / 2 : cx - r.left, y = cy === undefined ? r.height / 2 : cy - r.top;
    const reach = Math.max(Math.hypot(x, y), Math.hypot(r.width - x, y), Math.hypot(x, r.height - y), Math.hypot(r.width - x, r.height - y));
    const old = el.querySelectorAll(".rp"); if (old.length >= MAX) old[0].remove();
    const s = document.createElement("span");
    s.className = "rp"; s.setAttribute("aria-hidden", "true");
    s.style.left = x + "px"; s.style.top = y + "px"; s.style.setProperty("--s", (reach * 2) / 40);
    s._born = performance.now();
    el.appendChild(s);
    requestAnimationFrame(() => requestAnimationFrame(() => s.classList.add("on")));
    return s;
  };
  const release = (s) => {
    if (!s || s._gone) return; s._gone = true;
    const wait = Math.max(0, MIN_VISIBLE - (performance.now() - s._born));
    setTimeout(() => { s.classList.add("out"); setTimeout(() => s.remove(), FADE); }, wait);
  };
  const live = new Map();
  document.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const el = e.target.closest(RIPPLE); if (!el || el.disabled) return;
    live.set(e.pointerId, spawn(el, e.clientX, e.clientY));
  });
  const end = (e) => { release(live.get(e.pointerId)); live.delete(e.pointerId); };
  ["pointerup", "pointercancel"].forEach((t) => document.addEventListener(t, end));
  addEventListener("blur", () => { live.forEach(release); live.clear(); });
  document.addEventListener("keydown", (e) => {
    if (e.repeat || (e.key !== " " && e.key !== "Enter")) return;
    const el = e.target.closest && e.target.closest(RIPPLE); if (!el || el.disabled) return;
    release(spawn(el));
  });

  /* ---------- шапка и нижняя панель ---------- */
  const top = $(".top"), mbar = $(".mbar"), bar = $(".demo-bar");
  const setBar = () => document.documentElement.style.setProperty("--bar", bar.offsetHeight + "px");
  setBar(); addEventListener("resize", setBar);
  const onScroll = () => {
    const y = scrollY;
    top.classList.toggle("stuck", y > 60);
    mbar.classList.toggle("on", y > innerHeight * 0.8);
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- доверие, шаги, марки, обучение, вопросы ---------- */
  $("#trust").innerHTML = S.trust.map(([b, t]) => `<li><b>${esc(b)}</b><span>${esc(t)}</span></li>`).join("");
  $("#steps").innerHTML = S.steps.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join("");
  const br = S.brands.map((b) => `<span>${esc(b)}</span>`).join("");
  $("#brands").innerHTML = br + br;
  $("#schoolPoints").innerHTML = S.school.points.map((p) => `<li>${esc(p)}</li>`).join("");
  $("#faqList").innerHTML = S.faq.map(([q, a], i) => `<details${i ? "" : " open"}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");
  $("#packPrice").textContent = rub(S.pack.price);
  $("#packList").innerHTML = S.pack.items.map((t) => `<li>${esc(t)}</li>`).join("");

  /* ---------- карточки услуг: фото из рилсов, фильтр, «показать ещё» ---------- */
  const catName = Object.fromEntries(S.cats);
  const FIRST = 6;
  const priceHtml = (s) => s.price ? `<span class="price">от ${rub(s.price)}${s.unit ? `<small>${esc(s.unit)}</small>` : ""}</span>` : `<span class="price">Цена<small>${esc(s.unit)}</small></span>`;
  $("#cards").innerHTML = S.services.map((s) => `
    <article class="card" data-cat="${s.cat}">
      <img class="card-img" src="${s.img}" alt="" loading="lazy" width="536" height="670">
      <div class="card-top">
        <p class="tag">${esc(catName[s.cat])} · ${esc(s.time)}</p>
        <h3>${esc(s.name)}</h3>
        <p class="desc">${esc(s.desc)}</p>
      </div>
      <div class="card-foot">
        ${priceHtml(s)}
        ${s.price
          ? `<a class="card-go" href="#calc" data-pick="${s.id}" aria-label="Посчитать: ${esc(s.name)}">→</a>`
          : `<a class="card-go" href="#booking" data-service="${s.id}" aria-label="Записаться: ${esc(s.name)}">→</a>`}
      </div>
    </article>`).join("");
  const filter = $("#filter"), moreBtn = $("#moreBtn");
  let cat = "all", open = false;
  const applyCards = () => {
    let n = 0;
    $$(".card").forEach((c) => {
      const match = cat === "all" || c.dataset.cat === cat;
      c.hidden = !match || (cat === "all" && !open && n >= FIRST);
      if (match) n++;
    });
    moreBtn.parentElement.hidden = open || cat !== "all" || n <= FIRST;
  };
  filter.innerHTML = S.cats.map(([id, n], i) => `<button class="chip" role="tab" type="button" data-cat="${id}" aria-selected="${!i}">${esc(n)}</button>`).join("");
  filter.addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    $$(".chip", filter).forEach((c) => c.setAttribute("aria-selected", c === b));
    cat = b.dataset.cat; applyCards();
  });
  moreBtn.addEventListener("click", () => { open = true; applyCards(); });
  applyCards();

  /* ---------- светлая / тёмная тема ---------- */
  const themeBtn = $("#themeBtn");
  const setTheme = (t) => {
    if (t === "light") document.documentElement.dataset.theme = "light"; else delete document.documentElement.dataset.theme;
    themeBtn.setAttribute("aria-label", t === "light" ? "Тёмная тема" : "Светлая тема");
    document.querySelector('meta[name="theme-color"]').content = t === "light" ? "#f5f4f1" : "#060606";
    try { localStorage.setItem("theme", t); } catch (e) {}
  };
  setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
  themeBtn.addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light"));

  /* ---------- калькулятор ---------- */
  const state = { cls: S.classes[0].id, picked: {} };
  $("#classes").innerHTML = S.classes.map((c, i) => `<label><input type="radio" name="cls" value="${c.id}"${i ? "" : " checked"}><span>${esc(c.name)}</span></label>`).join("");
  const calcable = S.services.filter((s) => s.price);
  $("#checks").innerHTML = calcable.map((s) => `
    <label class="check">
      <input type="checkbox" value="${s.id}">
      <span class="nm">${esc(s.name)}</span>
      ${s.qty ? `<span class="qty"><button type="button" data-d="-1" aria-label="Меньше">−</button><output>1</output><button type="button" data-d="1" aria-label="Больше">+</button></span>` : ""}
      <span class="pr">от ${rub(s.price)}</span>
    </label>`).join("");
  const k = () => S.classes.find((c) => c.id === state.cls).k;
  const cost = (s, q = 1) => Math.round((s.noClass ? s.price : s.price * k()) / 100) * 100 * q;

  function render() {
    const lines = Object.entries(state.picked).map(([id, q]) => { const s = S.services.find((x) => x.id === id); return { s, q, sum: cost(s, q) }; });
    const total = lines.reduce((a, l) => a + l.sum, 0);
    $("#sum").textContent = total ? "от " + rub(total) : "0 ₽";
    $("#sumList").innerHTML = lines.length
      ? lines.map((l) => `<li><span>${esc(l.s.name)}${l.q > 1 ? " × " + l.q : ""}</span><b>${rub(l.sum)}</b></li>`).join("")
      : `<li class="empty">Отметьте услуги слева</li>`;
    // подсказка про комплекс
    const packParts = S.pack.ids.filter((id) => state.picked[id]);
    const hint = $("#sumHint");
    if (packParts.length >= 2) {
      const partSum = S.pack.ids.reduce((a, id) => a + cost(S.services.find((x) => x.id === id)), 0);
      hint.hidden = false;
      hint.innerHTML = `По отдельности — ${rub(partSum)}. ${esc(S.pack.name)} — ${rub(S.pack.price)}, и в него входит ещё ${esc(S.pack.extra)}.<br><button type="button" id="goPack">Посмотреть комплекс</button>`;
    } else hint.hidden = true;
    const text = lines.length
      ? `Здравствуйте! Посчитал на сайте:\nАвтомобиль: ${S.classes.find((c) => c.id === state.cls).name}\n` + lines.map((l) => `— ${l.s.name}${l.q > 1 ? " × " + l.q : ""}`).join("\n") + `\nИтого по калькулятору: от ${rub(total)}.\nПодскажите точную цену и ближайшее время.`
      : `Здравствуйте! Хочу узнать стоимость работ.`;
    $("#sendCalc").href = wa(text);
    const mb = $("#mbarCalc");
    if (total) { mb.textContent = "Итого от " + rub(total); mb.href = "#sum"; }
    else { mb.textContent = "Посчитать"; mb.href = "#calc"; }
  }
  $("#classes").addEventListener("change", (e) => { state.cls = e.target.value; render(); });
  $("#checks").addEventListener("change", (e) => {
    const id = e.target.value; if (!id) return;
    if (e.target.checked) state.picked[id] = 1; else delete state.picked[id];
    const out = e.target.closest(".check").querySelector("output"); if (out) out.textContent = 1;
    render();
  });
  $("#checks").addEventListener("click", (e) => {
    const b = e.target.closest(".qty button"); if (!b) return;
    e.preventDefault();
    const lab = b.closest(".check"), id = lab.querySelector("input").value;
    state.picked[id] = Math.max(1, Math.min(20, (state.picked[id] || 1) + +b.dataset.d));
    lab.querySelector("output").textContent = state.picked[id];
    render();
  });
  $("#sumHint").addEventListener("click", (e) => { if (e.target.id === "goPack") $("#pack").scrollIntoView(); });
  const pick = (id) => {
    const inp = $(`#checks input[value="${id}"]`); if (!inp || inp.checked) return;
    inp.checked = true; state.picked[id] = 1; render();
  };
  render();

  /* ---------- запись ---------- */
  const sel = $("#serviceSelect");
  sel.innerHTML = `<option value="">Пока не знаю, нужна консультация</option><option value="pack">${esc(S.pack.name)} — ${rub(S.pack.price)}</option>` +
    S.services.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join("");
  $("#branchSelect").innerHTML = S.branches.map((b) => `<option value="${b.id}">${esc(b.city)}, ${esc(b.addr)}</option>`).join("");
  const times = []; for (let h = 9; h <= 19; h++) times.push(`${String(h).padStart(2, "0")}:00`);
  $("#timeSelect").innerHTML = times.map((t) => `<option>${t}</option>`).join("");
  const dateIn = $('input[name="date"]');
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const tmr = new Date(); tmr.setDate(tmr.getDate() + 1);
  dateIn.min = iso(new Date()); dateIn.value = iso(tmr);

  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-service],[data-pick]"); if (!a) return;
    if (a.dataset.service) sel.value = a.dataset.service;
    if (a.dataset.pick) pick(a.dataset.pick);
  });

  $("#form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target, err = $("#formErr");
    const name = f.name.value.trim(), phone = f.phone.value.replace(/[^\d+]/g, "");
    f.name.setAttribute("aria-invalid", !name); f.phone.setAttribute("aria-invalid", phone.replace(/\D/g, "").length < 10);
    if (!name || phone.replace(/\D/g, "").length < 10) { err.hidden = false; err.textContent = "Укажите имя и телефон — мастер подтвердит время."; return; }
    err.hidden = true;
    const d = new Date(f.date.value + "T00:00").toLocaleDateString("ru-RU", { day: "numeric", month: "long", weekday: "short" });
    const svc = sel.options[sel.selectedIndex].text, br = S.branches.find((b) => b.id === f.branch.value);
    const text = `Здравствуйте! Хочу записаться.\nИмя: ${name}\nТелефон: ${phone}\nМашина: ${f.car.value.trim() || "—"}\nТочка: ${br.city}, ${br.addr}\nУслуга: ${svc}\nКогда: ${d}, ${f.time.value}`;
    window.open(wa(text), "_blank", "noopener");
  });

  /* ---------- точки и карта ---------- */
  const map = $("#map"), brWrap = $("#branches"), routeBtn = $("#routeBtn");
  let cur = 0, mapOn = false;
  const q = (b) => b.city + ", " + b.addr;
  const drawMap = () => {
    if (!mapOn) return;
    map.innerHTML = `<iframe title="Карта: ${esc(q(S.branches[cur]))}" loading="lazy" src="https://yandex.ru/map-widget/v1/?text=${encodeURIComponent(q(S.branches[cur]))}&z=16"></iframe>`;
  };
  const drawBranches = () => {
    brWrap.innerHTML = S.branches.map((b, i) => `<button type="button" class="branch" aria-pressed="${i === cur}" data-i="${i}"><b>${esc(b.city)}</b><span>${esc(b.addr)}</span></button>`).join("");
    routeBtn.href = `https://yandex.ru/maps/?text=${encodeURIComponent(q(S.branches[cur]))}`;
  };
  brWrap.addEventListener("click", (e) => { const b = e.target.closest(".branch"); if (!b) return; cur = +b.dataset.i; drawBranches(); drawMap(); });
  drawBranches();
  new IntersectionObserver((en, ob) => {
    if (!en[0].isIntersecting) return; ob.disconnect(); mapOn = true; drawMap();
  }, { rootMargin: "300px" }).observe(map);

  /* ---------- появление блоков ---------- */
  if (!reduce) {
    const io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: 0.12 });
    $$(".head, .card, .steps li, .ba, .pack-grid > *, .calc-grid > *, .school-grid > *, .booking-grid > *, .contacts-grid > *").forEach((el) => { el.classList.add("rv"); io.observe(el); });
  }
})();
