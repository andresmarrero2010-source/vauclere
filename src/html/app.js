// Vauclère, plain-HTML build: the page's interactions without React.
// Works on the markup produced by the Next.js static export (see scripts/build-html.mjs).
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var SLUGS = ["ambre-de-sel", "vetiver-noir", "iris-de-craie"];

  // ------------------------------------------------------------------ carousels
  document.querySelectorAll('[aria-roledescription="carrusel"]').forEach(function (region) {
    var track = region.querySelector("ul");
    var prev = region.querySelector('button[aria-label="Anterior"]');
    var next = region.querySelector('button[aria-label="Siguiente"]');
    if (!track || !prev || !next) return;

    function update() {
      prev.disabled = track.scrollLeft <= 4;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    }
    function page(direction) {
      var first = track.querySelector("li");
      var step = first ? first.getBoundingClientRect().width : track.clientWidth * 0.8;
      var perView = Math.max(1, Math.floor(track.clientWidth / (step + 20)));
      track.scrollBy({ left: direction * perView * (step + 20), behavior: reduceMotion.matches ? "auto" : "smooth" });
    }
    prev.addEventListener("click", function () {
      page(-1);
    });
    next.addEventListener("click", function () {
      page(1);
    });
    track.addEventListener("scroll", update, { passive: true });
    if ("ResizeObserver" in window) new ResizeObserver(update).observe(track);
    update();
  });

  // ------------------------------------------------------------- story dialogs
  document.querySelectorAll('button[aria-haspopup="dialog"]').forEach(function (button) {
    var tile = button.closest("li");
    var dialog = tile && tile.querySelector("dialog");
    if (!dialog || typeof dialog.showModal !== "function") return;
    button.addEventListener("click", function () {
      dialog.showModal();
    });
    // Click on the backdrop closes; the close button is a native <form method="dialog">.
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", function () {
      button.focus();
    });
  });

  // ----------------------------------------------- close-up accordion and viewer
  var items = SLUGS.map(function (slug) {
    var root = document.getElementById(slug);
    if (!root) return null;
    var button = root.querySelector("button[aria-controls]");
    var panel = button && document.getElementById(button.getAttribute("aria-controls"));
    return button && panel ? { button: button, panel: panel } : null;
  });

  function setActive(index) {
    items.forEach(function (item, i) {
      if (!item) return;
      var open = i === index;
      item.button.setAttribute("aria-expanded", String(open));
      item.panel.setAttribute("data-open", String(open));
      if (open) item.panel.removeAttribute("inert");
      else item.panel.setAttribute("inert", "");
      var chevron = item.button.querySelector("svg:last-of-type");
      if (chevron) chevron.classList.toggle("-scale-y-100", open);
    });
    window.__vauclereActive = index;
    window.dispatchEvent(new CustomEvent("vauclere:fragrance", { detail: index }));
  }

  items.forEach(function (item, i) {
    if (item)
      item.button.addEventListener("click", function () {
        setActive(i);
      });
  });

  function syncHash() {
    var i = SLUGS.indexOf(window.location.hash.slice(1));
    if (i >= 0) setActive(i);
  }
  window.addEventListener("hashchange", syncHash);
  syncHash();

  // ------------------------------------- header scroll-spy (mirrors src/lib/enhance.ts)
  var spyList = document.querySelector("[data-scrollspy]");
  if (spyList) {
    var indicator = spyList.querySelector(".nav-indicator");
    var spyLinks = Array.prototype.slice.call(spyList.querySelectorAll('a[href^="#"]'));
    var spyTargets = spyLinks.map(function (a) {
      return document.getElementById(a.hash.slice(1));
    });
    var spyFrame = 0;
    var spyUpdate = function () {
      spyFrame = 0;
      var line = window.innerHeight * 0.35;
      var active = -1;
      spyTargets.forEach(function (target, i) {
        if (target && target.getBoundingClientRect().top <= line) active = i;
      });
      if (active >= 0 && spyTargets[active].getBoundingClientRect().bottom < line) active = -1;
      spyLinks.forEach(function (a, i) {
        if (i === active) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
      if (!indicator) return;
      if (active < 0) {
        indicator.style.opacity = "0";
        return;
      }
      var box = spyList.getBoundingClientRect();
      var link = spyLinks[active].getBoundingClientRect();
      indicator.style.transform = "translateX(" + (link.left - box.left) + "px) scaleX(" + link.width + ")";
      indicator.style.opacity = "1";
    };
    var spySchedule = function () {
      if (!spyFrame) spyFrame = requestAnimationFrame(spyUpdate);
    };
    window.addEventListener("scroll", spySchedule, { passive: true });
    window.addEventListener("resize", spySchedule);
    spyUpdate();
  }

  // ------------------------------------------- photo reveals (mirrors src/lib/enhance.ts)
  if (!reduceMotion.matches && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-reveal");
    var revealer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute("data-revealed", "");
          revealer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      revealer.observe(el);
    });
  }

  // ---------------------------------------------------- booking preselection
  var form = document.querySelector('form[aria-label="Pedir cita"]');
  var scentSelect = form && form.querySelector('select[name="scent"]');
  document.querySelectorAll("a[data-scent]").forEach(function (link) {
    link.addEventListener("click", function () {
      if (scentSelect) scentSelect.value = link.getAttribute("data-scent");
    });
  });

  // ------------------------------------------------------------ booking form
  if (!form) return;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function tomorrowISO() {
    var d = new Date();
    d.setDate(d.getDate() + 1);
    var pad = function (n) {
      return String(n).padStart(2, "0");
    };
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function field(name) {
    return form.querySelector('[name="' + name + '"]');
  }

  function clearErrors() {
    form.querySelectorAll("[data-error]").forEach(function (el) {
      el.remove();
    });
    ["name", "email", "date"].forEach(function (name) {
      var input = field(name);
      input.setAttribute("aria-invalid", "false");
      input.removeAttribute("aria-describedby");
    });
  }

  function showError(name, message) {
    var input = field(name);
    var error = document.createElement("p");
    error.id = input.id + "-error";
    error.className = "mt-2 text-sm text-danger";
    error.setAttribute("data-error", "");
    error.textContent = message;
    input.insertAdjacentElement("afterend", error);
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", error.id);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearErrors();
    var name = field("name").value.trim();
    var email = field("email").value.trim();
    var date = field("date").value;
    var invalid = [];
    if (!name) {
      showError("name", "Escribe tu nombre.");
      invalid.push("name");
    }
    if (!EMAIL_RE.test(email)) {
      showError("email", "Escribe un correo válido, por ejemplo nombre@dominio.com.");
      invalid.push("email");
    }
    if (!date) {
      showError("date", "Elige el día que prefieres.");
      invalid.push("date");
    } else if (date < tomorrowISO()) {
      showError("date", "Elige un día a partir de mañana.");
      invalid.push("date");
    }
    if (invalid.length) {
      field(invalid[0]).focus();
      return;
    }

    // This page is a demonstration: nothing is sent anywhere, and it says so.
    var status = document.createElement("div");
    status.setAttribute("role", "status");
    status.tabIndex = -1;
    status.className = "bg-surface p-6 outline-none sm:p-10";
    var title = document.createElement("h3");
    title.className = "t-heading";
    title.textContent = "Cita solicitada";
    var text = document.createElement("p");
    text.className = "mt-4 max-w-[46ch] text-muted";
    text.textContent =
      "Esta web es una demostración y no envía datos. En la tienda real te escribiríamos a " +
      email +
      " en las próximas 48 horas para confirmar la hora.";
    var again = document.createElement("button");
    again.type = "button";
    again.className = "link-quiet mt-8 min-h-11 text-ink";
    again.textContent = "Pedir otra cita";
    again.addEventListener("click", function () {
      status.remove();
      form.hidden = false;
      form.reset();
      field("name").focus();
    });
    status.append(title, text, again);
    form.hidden = true;
    form.insertAdjacentElement("afterend", status);
    status.focus();
  });
})();
