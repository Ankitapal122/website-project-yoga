(function () {
  function applySiteConfig(cfg) {
    if (!cfg || !cfg.success) return;
    var path = (window.location.pathname || "").toLowerCase();

    // 1. Apply Hero settings on Home page
    if (cfg.settings) {
      var s = cfg.settings;
      var eyebrowSpan = document.querySelector("#page1 .hero-eyebrow span");
      if (eyebrowSpan && s.heroEyebrow) eyebrowSpan.textContent = s.heroEyebrow;

      var heroH1 = document.querySelector("#page1 h1");
      if (heroH1 && s.heroTitle) {
        var sprig = heroH1.querySelector(".hero-leaf-sprig");
        heroH1.textContent = s.heroTitle + " ";
        if (sprig) heroH1.appendChild(sprig);
      }

      var heroP = document.querySelector("#page1 > p");
      if (heroP && s.heroSubtitle) heroP.textContent = s.heroSubtitle;

      // Update Footer contact details on all pages
      var contactItems = document.querySelectorAll(".yb-footer-contact-item");
      if (contactItems.length >= 4) {
        var addrSpan = contactItems[0].querySelector("span");
        if (addrSpan && s.address) addrSpan.textContent = s.address;
        var phoneA = contactItems[1].querySelector("a");
        if (phoneA && s.phone) {
          phoneA.textContent = s.phone;
          phoneA.href = "tel:" + s.phone.replace(/[^+\d]/g, "");
        }
        var emailA = contactItems[2].querySelector("a");
        if (emailA && s.email) {
          emailA.textContent = s.email;
          emailA.href = "mailto:" + s.email;
        }
        var hoursSpan = contactItems[3].querySelector("span");
        if (hoursSpan && (s.hoursWeekday || s.hoursWeekend)) {
          hoursSpan.innerHTML = (s.hoursWeekday || "") + "<br>" + (s.hoursWeekend || "");
        }
      }
    }

    // 2. Apply Classes updates on Home (#page4) and Classes (#classes-programs)
    if (Array.isArray(cfg.classes)) {
      var classCards = document.querySelectorAll(".programs .class-card");
      classCards.forEach(function (card, idx) {
        var c = cfg.classes[idx];
        if (!c) return;
        var img = card.querySelector("img");
        if (img && c.image) img.src = c.image;
        var badge = card.querySelector(".program-badge");
        if (badge && c.badge) badge.textContent = c.badge;
        var titleLink = card.querySelector("h2 a, h3 a");
        if (titleLink && c.title) titleLink.textContent = c.title;
        var metaRows = card.querySelectorAll(".program-meta-row span");
        if (metaRows[0] && c.time) metaRows[0].textContent = c.time;
        if (metaRows[1] && c.instructor) {
          metaRows[1].textContent = "Level: " + (c.level || "All Levels") + "  •  Instructor: " + c.instructor;
        }
        var desc = card.querySelector(".program-desc");
        if (desc && c.desc) desc.textContent = c.desc;
      });
    }

    // 3. Apply Workshops updates on workshops.html
    if (Array.isArray(cfg.workshops) && path.indexOf("workshops.html") !== -1) {
      var wsCards = document.querySelectorAll(".workshop-card");
      wsCards.forEach(function (card, idx) {
        var w = cfg.workshops[idx];
        if (!w) return;
        var img = card.querySelector(".card-img-wrap img");
        if (img && w.image) img.src = w.image;
        var badge = card.querySelector(".card-badge");
        if (badge && w.badge) badge.textContent = w.badge;
        var h3 = card.querySelector("h3");
        if (h3 && w.title) h3.textContent = w.title;
        var metas = card.querySelectorAll(".meta-item span");
        if (metas[0] && w.date) metas[0].textContent = w.date;
        if (metas[1] && w.time) metas[1].textContent = w.time;
        if (metas[2] && w.instructor) metas[2].textContent = w.instructor;
        var p = card.querySelector(".card-body > p");
        if (p && w.desc) p.textContent = w.desc;
      });
    }

    // 4. Apply Gallery image & caption updates (including added/deleted photos) on morning/evening/weekend pages
    if (cfg.galleries) {
      var galKey = null;
      if (path.indexOf("morning.html") !== -1) galKey = "morning";
      else if (path.indexOf("evening.html") !== -1) galKey = "evening";
      else if (path.indexOf("weekend.html") !== -1) galKey = "weekend";

      if (galKey && Array.isArray(cfg.galleries[galKey])) {
        var items = cfg.galleries[galKey];
        var grid = document.querySelector(".gallery-grid");
        if (grid) {
          grid.innerHTML = "";
          items.forEach(function (item) {
            var card = document.createElement("div");
            card.className = "gallery-item";
            card.onclick = function () {
              if (typeof window.openLightbox === "function") {
                window.openLightbox(item.image, item.title);
              }
            };
            card.innerHTML =
              '<img src="' + (item.image || "") + '" alt="' + (item.title || "Yoga") + '" loading="lazy">' +
              '<div class="gallery-overlay">' +
                '<h4>' + (item.title || "") + '</h4>' +
                '<span class="view-pill">View ' +
                  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>' +
                '</span>' +
              '</div>';
            grid.appendChild(card);
          });
        }
      }
    }
  }

  function initMobileNav() {
    var nav = document.querySelector("#nav, .workshop-nav, .contact-nav");
    if (!nav || nav.querySelector(".yb-mobile-toggle")) return;

    var toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "yb-mobile-toggle";
    toggleBtn.setAttribute("aria-label", "Toggle navigation menu");
    toggleBtn.setAttribute("aria-expanded", "false");
    toggleBtn.innerHTML =
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<line x1="3" y1="6" x2="21" y2="6"></line>' +
      '<line x1="3" y1="12" x2="21" y2="12"></line>' +
      '<line x1="3" y1="18" x2="21" y2="18"></line>' +
      '</svg>';
    nav.appendChild(toggleBtn);

    var drawer = document.createElement("div");
    drawer.className = "yb-mobile-drawer";

    var links = nav.querySelectorAll(".nav-links a");
    links.forEach(function (a) {
      var clone = document.createElement("a");
      clone.href = a.getAttribute("href");
      clone.textContent = a.textContent;
      if (a.classList.contains("active")) clone.classList.add("active");
      clone.addEventListener("click", function () {
        drawer.classList.remove("open");
        toggleBtn.setAttribute("aria-expanded", "false");
      });
      drawer.appendChild(clone);
    });

    var authWrap = document.createElement("div");
    authWrap.className = "yb-mobile-drawer-auth";
    authWrap.innerHTML =
      '<a href="login.html" class="drawer-login">Login</a>' +
      '<a href="admin-login.html" class="drawer-admin">Admin</a>';
    drawer.appendChild(authWrap);

    document.body.appendChild(drawer);

    toggleBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var isOpen = drawer.classList.toggle("open");
      toggleBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    document.addEventListener("click", function (e) {
      if (!drawer.contains(e.target) && !toggleBtn.contains(e.target)) {
        drawer.classList.remove("open");
        toggleBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  function initYogaBlissFooter() {
    initMobileNav();
    var forms = document.querySelectorAll(".yb-newsletter-form");
    forms.forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var input = form.querySelector(".yb-newsletter-input");
        var msg = form.parentElement.querySelector(".yb-newsletter-msg");
        if (!input || !msg) return;

        var email = input.value.trim();
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          msg.textContent = "Please enter a valid email address.";
          msg.style.color = "#ffb4a2";
          msg.classList.add("show");
          return;
        }

        msg.textContent = "Namaste! Thank you for subscribing — see you on the mat.";
        msg.style.color = "#c8f59b";
        msg.classList.add("show");
        input.value = "";
      });
    });

    // Integrate footer interactive elements with custom cursor if present
    var crsr = document.querySelector("#cursor");
    if (crsr) {
      var footerInteractives = document.querySelectorAll(
        ".yb-footer a, .yb-footer button, .yb-footer input"
      );
      footerInteractives.forEach(function (el) {
        el.addEventListener("mouseenter", function () {
          crsr.classList.add("cursor-active");
        });
        el.addEventListener("mouseleave", function () {
          crsr.classList.remove("cursor-active");
        });
      });
    }

    // Fetch live site config from Admin CMS
    fetch("/api/site-config")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) { if (data) applySiteConfig(data); })
      .catch(function () {});
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initYogaBlissFooter);
  } else {
    initYogaBlissFooter();
  }
})();
