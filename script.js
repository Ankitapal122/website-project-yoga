// GPU-Accelerated Smooth Cursor (60fps via requestAnimationFrame)
var crsr = document.querySelector("#cursor");
var blur = document.querySelector("#cursor-blur");

if (crsr && blur) {
  var mouseX = -500;
  var mouseY = -500;
  var rafPending = false;

  function renderCursor() {
    rafPending = false;
    var offset = crsr.classList.contains("cursor-active") ? 22 : 9;
    crsr.style.transform = "translate3d(" + (mouseX - offset) + "px, " + (mouseY - offset) + "px, 0)";
    blur.style.transform = "translate3d(" + (mouseX - 180) + "px, " + (mouseY - 180) + "px, 0)";
  }

  document.addEventListener("mousemove", function(dets) {
    mouseX = dets.clientX;
    mouseY = dets.clientY;
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(renderCursor);
    }
  }, { passive: true });

  var interactiveLinks = document.querySelectorAll("#nav a, .join-btn, .hero-btn-primary, .hero-btn-secondary, .hero-dot");
  interactiveLinks.forEach(function(elem) {
    elem.addEventListener("mouseenter", function() {
      crsr.classList.add("cursor-active");
    });
    elem.addEventListener("mouseleave", function() {
      crsr.classList.remove("cursor-active");
    });
  });
}

var joinBtns = document.querySelectorAll(".join-btn");
joinBtns.forEach(function(btn) {
  btn.addEventListener("click", function() {
    if (!btn.getAttribute("href")) {
      window.open("https://forms.google.com", "_blank");
    }
  });
});

// Sticky Navbar Scroll Behavior & Active Link Highlight
var navEl = document.querySelector("#nav");
var navItems = document.querySelectorAll("#nav .nav-item[data-section]");
var heroDots = document.querySelectorAll(".hero-dot");
var scrollTicking = false;

function updateStickyNavbar() {
  scrollTicking = false;
  if (!navEl) return;

  var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
  if (scrollTop > 30) {
    navEl.classList.add("nav-scrolled");
  } else {
    navEl.classList.remove("nav-scrolled");
  }

  var page1 = document.getElementById("page1");
  var page2 = document.getElementById("page2");
  var page3 = document.getElementById("page3");
  var page4 = document.getElementById("page4");

  var navThreshold = 130;
  var currentSection = "page1";
  var activeDotIdx = 0;

  if (page4 && page4.getBoundingClientRect().top <= navThreshold) {
    currentSection = "page4";
    activeDotIdx = 3;
    navEl.classList.remove("nav-theme-light");
  } else {
    navEl.classList.remove("nav-theme-light");
    if (page3 && page3.getBoundingClientRect().top <= navThreshold) {
      currentSection = "page2";
      activeDotIdx = 2;
    } else if (page2 && page2.getBoundingClientRect().top <= navThreshold) {
      currentSection = "page2";
      activeDotIdx = 1;
    } else if (page1) {
      currentSection = "page1";
      activeDotIdx = 0;
    }
  }

  if (navItems.length > 0) {
    navItems.forEach(function(item) {
      if (item.getAttribute("data-section") === currentSection) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });
  }

  if (heroDots.length > 0) {
    heroDots.forEach(function(dot, idx) {
      if (idx === activeDotIdx) {
        dot.classList.add("active");
      } else {
        dot.classList.remove("active");
      }
    });
  }
}

window.addEventListener("scroll", function() {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(updateStickyNavbar);
  }
}, { passive: true });
updateStickyNavbar();

// Fast, Smooth GSAP Scroll Animations (No laggy scrub, instant clean reveals)
if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);

  gsap.from("#about-us img, #about-us-in", {
    y: 35,
    opacity: 0,
    duration: 0.65,
    stagger: 0.15,
    ease: "power2.out",
    clearProps: "transform,opacity",
    scrollTrigger: {
      trigger: "#about-us",
      start: "top 85%",
      once: true
    }
  });

  gsap.from(".card", {
    y: 35,
    scale: 0.94,
    opacity: 0,
    duration: 0.6,
    stagger: 0.12,
    ease: "power2.out",
    clearProps: "transform,opacity",
    scrollTrigger: {
      trigger: "#cards-container",
      start: "top 85%",
      once: true
    }
  });

  gsap.from("#colon1", {
    y: -35,
    x: -35,
    opacity: 0,
    duration: 0.6,
    ease: "power2.out",
    clearProps: "transform,opacity",
    scrollTrigger: {
      trigger: "#page3",
      start: "top 75%",
      once: true
    }
  });

  gsap.from("#colon2", {
    y: 35,
    x: 35,
    opacity: 0,
    duration: 0.6,
    ease: "power2.out",
    clearProps: "transform,opacity",
    scrollTrigger: {
      trigger: "#page3",
      start: "top 75%",
      once: true
    }
  });

  gsap.from("#page4 h1", {
    y: 30,
    opacity: 0,
    duration: 0.55,
    ease: "power2.out",
    clearProps: "transform,opacity",
    scrollTrigger: {
      trigger: "#page4",
      start: "top 88%",
      once: true
    }
  });

  gsap.from(".class-card", {
    y: 30,
    opacity: 0,
    duration: 0.55,
    stagger: 0.12,
    ease: "power2.out",
    clearProps: "transform,opacity",
    scrollTrigger: {
      trigger: "#page4",
      start: "top 85%",
      once: true
    }
  });
}
