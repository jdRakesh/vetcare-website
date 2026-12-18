/* =========================================================
   VetCare Animal Hospital – front-end interactions
   ========================================================= */
(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const photo = (id, w = 640) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const inr = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

  /* ---------------- Data (edit these to update the site). Prices are in rupees. ---------------- */
  const services = [
    { name: "Wellness Exam", category: "preventive", icon: "i-steth", price: 500, rating: 4.9, reviews: 320, tag: "Most booked",
      desc: "Complete nose-to-tail physical exam with personalised preventive-care advice.",
      image: photo("photo-1628009368231-7bb7cfcb0def"), keywords: "checkup general consultation health exam" },
    { name: "Vaccination", category: "preventive", icon: "i-syringe", price: 600, rating: 4.8, reviews: 280, tag: "30% off",
      desc: "Core and lifestyle vaccines for puppies, kittens and adult pets on a tailored schedule.",
      image: photo("photo-1583337130417-3346a1be7dee"), keywords: "vaccine shots puppy kitten rabies" },
    { name: "Surgery", category: "treatment", icon: "i-scalpel", price: 5000, rating: 4.9, reviews: 140,
      desc: "Spay/neuter, soft-tissue and orthopaedic procedures with advanced anaesthesia monitoring.",
      image: photo("photo-1576201836106-db1758fd1c97"), keywords: "operation spay neuter orthopedic" },
    { name: "Dental Care", category: "treatment", icon: "i-tooth", price: 2500, rating: 4.7, reviews: 110,
      desc: "Ultrasonic scaling, polishing and extractions for healthy teeth and gums.",
      image: photo("photo-1543466835-00a7907e9de1"), keywords: "teeth tooth cleaning oral dentistry" },
    { name: "Lab & Diagnostics", category: "diagnostics", icon: "i-flask", price: 1200, rating: 4.8, reviews: 95,
      desc: "In-house blood work, digital X-ray and ultrasound with same-day reports.",
      image: photo("photo-1579154204601-01588f351e67"), keywords: "blood test xray x-ray ultrasound scan lab" },
    { name: "Emergency Care", category: "treatment", icon: "i-ambulance", price: 1500, rating: 5.0, reviews: 190, tag: "24/7",
      desc: "Round-the-clock critical care for accidents, poisoning and sudden illness.",
      image: photo("photo-1548199973-03cce0bbc87b"), keywords: "urgent accident critical night" },
    { name: "Grooming & Spa", category: "wellness", icon: "i-scissors", price: 800, rating: 4.8, reviews: 260,
      desc: "Bathing, trimming, nail clipping and ear cleaning by gentle, certified groomers.",
      image: photo("photo-1516734212186-a967f81ad0d7"), keywords: "bath haircut nails grooming" },
    { name: "Nutrition Consult", category: "preventive", icon: "i-leaf", price: 400, rating: 4.7, reviews: 70,
      desc: "Diet plans for weight management, allergies and every life stage.",
      image: photo("photo-1589924691995-400dc9ecc119"), keywords: "diet food weight allergy" },
  ];

  const doctors = [
    { name: "Dr. Arjun Mehta", spec: "Chief Veterinary Surgeon", exp: 18, rating: 4.9, available: true },
    { name: "Dr. Sara Thomas", spec: "Feline Medicine Specialist", exp: 9, rating: 4.9, available: true },
    { name: "Dr. Kavya Rao", spec: "Dermatology & Allergy", exp: 11, rating: 4.8, available: false },
    { name: "Dr. Neil Fernandes", spec: "Veterinary Dentistry", exp: 7, rating: 4.8, available: true },
  ];

  /* ---------------- Services: render + filter ---------------- */
  const grid = $("#serviceGrid");
  const searchInput = $("#serviceSearchInput");
  let activeFilter = "all";

  const stars = (r) => Array.from({ length: 5 }, (_, i) =>
    `<svg style="opacity:${i < Math.round(r) ? 1 : .3}"><use href="#i-star"/></svg>`).join("");

  function renderServices() {
    const q = searchInput.value.trim().toLowerCase();
    const list = services.filter((s) =>
      (activeFilter === "all" || s.category === activeFilter) &&
      (!q || `${s.name} ${s.desc} ${s.keywords}`.toLowerCase().includes(q)));

    grid.innerHTML = list.map((s, i) => `
      <article class="service-card" style="animation-delay:${i * 50}ms">
        <div class="sc-media">
          <div class="sc-media-clip"><img src="${s.image}" alt="${esc(s.name)}" loading="lazy" /></div>
          ${s.tag ? `<span class="sc-tag">${esc(s.tag)}</span>` : ""}
          <span class="sc-icon"><svg><use href="#${s.icon}"/></svg></span>
        </div>
        <div class="sc-body">
          <h3>${esc(s.name)}</h3>
          <p>${esc(s.desc)}</p>
          <div class="sc-foot">
            <div>
              <div class="price"><small>from</small>${inr(s.price)}</div>
              <div class="rating">${stars(s.rating)}<span>${s.rating} (${s.reviews})</span></div>
            </div>
            <a href="#appointment" class="book-link" data-book-service="${esc(s.name)}" aria-label="Book ${esc(s.name)}">Book <svg><use href="#i-arrow"/></svg></a>
          </div>
        </div>
      </article>`).join("");

    $("#noResults").hidden = list.length > 0;
  }

  function setFilter(filter) {
    activeFilter = filter;
    $$(".chip").forEach((c) => {
      const on = c.dataset.filter === filter;
      c.classList.toggle("active", on);
      c.setAttribute("aria-selected", on);
    });
    renderServices();
  }

  $$(".chip").forEach((c) => c.addEventListener("click", () => setFilter(c.dataset.filter)));
  $$(".dropdown a[data-filter]").forEach((a) => a.addEventListener("click", () => setFilter(a.dataset.filter)));

  let searchTimer;
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(renderServices, 150);
  });
  $("#clearSearch").addEventListener("click", () => { searchInput.value = ""; setFilter("all"); });

  /* ---------------- Doctors ---------------- */
  $("#doctorGrid").innerHTML = doctors.map((d) => {
    const initials = d.name.replace(/^Dr\.\s*/, "").split(" ").map((p) => p[0]).join("");
    return `
      <article class="doctor reveal">
        <div class="doc-top">
          <span class="avail ${d.available ? "" : "busy"}">${d.available ? "Available today" : "Next: tomorrow"}</span>
          <div class="doc-avatar" aria-hidden="true">${initials}</div>
        </div>
        <div class="doc-body">
          <h3>${esc(d.name)}</h3>
          <p class="spec">${esc(d.spec)}</p>
          <div class="doc-meta">
            <span><svg><use href="#i-award"/></svg>${d.exp}+ yrs</span>
            <span><svg><use href="#i-star"/></svg>${d.rating} rating</span>
          </div>
          <a href="#appointment" class="btn btn-outline btn-sm" data-book-doctor="${esc(d.name)}">Book Appointment</a>
        </div>
      </article>`;
  }).join("");

  /* ---------------- Header / navigation ---------------- */
  const header = $("#siteHeader");
  const hamburger = $("#hamburger");
  const navLinks = $("#navLinks");
  const dropdownLi = $(".has-dropdown");
  const backToTop = $("#backToTop");

  function closeMenu() {
    navLinks.classList.remove("open");
    hamburger.classList.remove("active");
    hamburger.setAttribute("aria-expanded", "false");
    dropdownLi.classList.remove("open");
    $(".dropdown-toggle").setAttribute("aria-expanded", "false");
  }

  hamburger.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    hamburger.classList.toggle("active", open);
    hamburger.setAttribute("aria-expanded", open);
  });

  $(".dropdown-toggle").addEventListener("click", (e) => {
    e.stopPropagation();
    const open = dropdownLi.classList.toggle("open");
    e.currentTarget.setAttribute("aria-expanded", open);
  });

  document.addEventListener("click", (e) => {
    if (!dropdownLi.contains(e.target)) dropdownLi.classList.remove("open");
    if (!header.contains(e.target)) closeMenu();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
  $$(".nav-links a").forEach((a) => a.addEventListener("click", closeMenu));

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 40);
    backToTop.classList.toggle("show", y > 700);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // Highlight the nav link of the section in view
  const navTargets = ["home", "about", "services", "doctors", "faq", "contact"];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      $$(".nav-links > li > a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${en.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  navTargets.forEach((id) => { const el = document.getElementById(id); if (el) spy.observe(el); });

  /* ---------------- Stat counters ---------------- */
  const fmt = (n) => (n >= 1000 ? `${Math.round(n / 1000)}K` : String(n));
  const counterObs = new IntersectionObserver((entries, obs) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const target = +el.dataset.count;
      const suffix = el.dataset.suffix || "";
      const start = performance.now();
      const dur = 1800;
      const tick = (now) => {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - p, 3)))) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { threshold: .5 });

  /* ---------------- Reveal on scroll ---------------- */
  const revealObs = new IntersectionObserver((entries, obs) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); obs.unobserve(en.target); }
    });
  }, { threshold: .12, rootMargin: "0px 0px -40px 0px" });

  /* ---------------- FAQ: one open at a time ---------------- */
  const faqs = $$(".accordion details");
  faqs.forEach((d) => d.addEventListener("toggle", () => {
    if (d.open) faqs.forEach((o) => { if (o !== d) o.open = false; });
  }));

  /* ---------------- Booking form ---------------- */
  const form = $("#bookingForm");
  const serviceSelect = $("#serviceSelect");
  const doctorSelect = $("#doctorSelect");
  const dateInput = $("#dateInput");
  const apptCard = $(".appt-card");

  serviceSelect.insertAdjacentHTML("beforeend", services.map((s) => `<option>${esc(s.name)}</option>`).join(""));
  doctorSelect.insertAdjacentHTML("beforeend", doctors.map((d) => `<option>${esc(d.name)}</option>`).join(""));

  const toISO = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateInput.min = toISO(new Date());

  // Any "book" link pre-fills the form, then the browser scrolls to #appointment
  document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-book-service], [data-book-doctor]");
    if (!link) return;
    showForm();
    if (link.dataset.bookService) serviceSelect.value = link.dataset.bookService;
    if (link.dataset.bookDoctor) doctorSelect.value = link.dataset.bookDoctor;
    apptCard.classList.remove("highlight-pulse");
    void apptCard.offsetWidth; // restart animation
    apptCard.classList.add("highlight-pulse");
    setTimeout(() => $("input[name=owner]", form).focus({ preventScroll: true }), 700);
  });

  function showForm() {
    $("#bookingFormWrap").hidden = false;
    $("#bookingSuccess").hidden = true;
  }

  form.addEventListener("input", (e) => {
    if (e.target.classList.contains("invalid") && e.target.checkValidity()) e.target.classList.remove("invalid");
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    $$("input, select, textarea", form).forEach((f) => {
      const valid = f.checkValidity() && (!f.required || f.value.trim() !== "");
      f.classList.toggle("invalid", !valid);
      if (!valid) ok = false;
    });
    $("#formError").hidden = ok;
    if (!ok) { $(".invalid", form)?.focus(); return; }

    const data = Object.fromEntries(new FormData(form));
    const when = new Date(`${data.date}T00:00`).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

    // Front end only: stored in the browser until a backend is connected.
    try {
      const saved = JSON.parse(localStorage.getItem("vetcare-bookings") || "[]");
      saved.push({ ...data, createdAt: new Date().toISOString() });
      localStorage.setItem("vetcare-bookings", JSON.stringify(saved));
    } catch { /* storage unavailable */ }

    $("#successMsg").textContent =
      `Thank you, ${data.owner}. ${data.pet}'s ${data.service.toLowerCase()} is requested for ${when} at ${data.time}` +
      `${data.doctor ? ` with ${data.doctor}` : ""}. We'll call ${data.phone} shortly to confirm.`;
    $("#bookingFormWrap").hidden = true;
    $("#bookingSuccess").hidden = false;
    form.reset();
  });

  $("#bookAnother").addEventListener("click", () => { showForm(); $("input", form).focus(); });

  /* ---------------- Newsletter ---------------- */
  $("#newsletterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#newsletterEmail");
    const valid = input.checkValidity() && input.value.trim() !== "";
    input.classList.toggle("invalid", !valid);
    if (!valid) { toast("Please enter a valid email address."); input.focus(); return; }
    input.value = "";
    toast("Thanks for subscribing! Check your inbox soon.");
  });

  /* ---------------- Toast ---------------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2800);
  }

  /* ---------------- Image fallback ---------------- */
  document.addEventListener("error", (e) => {
    if (e.target.tagName === "IMG") e.target.classList.add("img-fallback");
  }, true);

  /* ---------------- WhatsApp widget ---------------- */
  // Set the clinic's WhatsApp number here (country code, digits only).
  const WHATSAPP_NUMBER = "911231231234";
  const WHATSAPP_TAG = "[VetCare website] ";
  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_TAG + "Hi")}`;

  const waChat = $("#waChat");
  const waBtn = $("#waBtn");
  const waBadge = $("#waBadge");
  const waTyping = $("#waTyping");
  const waBubble = $("#waBubble");
  const isPhone = () => window.matchMedia("(max-width: 768px)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let waTimers = [];

  waBtn.href = waLink;
  $("#waStart").href = waLink;

  const waLater = (fn, ms) => waTimers.push(setTimeout(fn, reduceMotion ? 0 : ms));
  const waClearTimers = () => { waTimers.forEach(clearTimeout); waTimers = []; };

  function waClose({ badge = false } = {}) {
    waClearTimers();
    waChat.classList.remove("open");
    waChat.setAttribute("aria-hidden", "true");
    waBadge.classList.toggle("show", badge);
  }

  function waOpen() {
    waChat.classList.add("open");
    waChat.setAttribute("aria-hidden", "false");
    waBtn.classList.remove("nudge");
    void waBtn.offsetWidth;
    waBtn.classList.add("nudge");
    waTyping.classList.add("show");
    waBubble.classList.remove("show");
    waLater(() => {
      waTyping.classList.remove("show");
      waBubble.classList.add("show");
      // On phones, fold the card back into the button and show the unread badge.
      if (isPhone()) waLater(() => waClose({ badge: true }), 5000);
    }, 1600);
  }

  waLater(waOpen, 2000);
  $("#waClose").addEventListener("click", () => waClose());
  $("#waStart").addEventListener("click", () => waClose());
  waBtn.addEventListener("click", () => waClose());

  /* ---------------- Init ---------------- */
  renderServices();
  $$("[data-count]").forEach((el) => counterObs.observe(el));
  $$(".reveal").forEach((el) => revealObs.observe(el));
  $("#year").textContent = new Date().getFullYear();
  onScroll();
})();
