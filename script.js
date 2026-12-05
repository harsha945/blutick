(function () {
  "use strict";

  document.documentElement.classList.add("js-ready");

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // --------------------------------------------------------------------------
  // 1. Sticky Header & Mobile Navigation
  // --------------------------------------------------------------------------
  var header = document.getElementById("site-header");
  var navToggle = document.getElementById("nav-toggle");
  var primaryNav = document.getElementById("primary-nav");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));

  function setMenuOpen(isOpen) {
    if (!navToggle || !primaryNav) return;
    navToggle.setAttribute("aria-expanded", String(isOpen));
    primaryNav.classList.toggle("is-open", isOpen);
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", function () {
      var expanded = navToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!expanded);
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (
        navToggle.getAttribute("aria-expanded") === "true" &&
        !primaryNav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  function updateHeaderScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 18);
  }

  updateHeaderScroll();
  window.addEventListener("scroll", updateHeaderScroll, { passive: true });

  // Active nav highlight based on visible section
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  if ("IntersectionObserver" in window && sections.length > 0) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var activeId = "#" + entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle("is-active", link.getAttribute("href") === activeId);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach(function (sec) {
      sectionObserver.observe(sec);
    });
  }

  // --------------------------------------------------------------------------
  // 2. Scroll-Reveal Animations
  // --------------------------------------------------------------------------
  var revealElements = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  function revealAllImmediately() {
    revealElements.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
    revealAllImmediately();
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -48px 0px", threshold: 0.08 }
    );

    revealElements.forEach(function (el, index) {
      el.style.transitionDelay = Math.min((index % 4) * 55, 180) + "ms";
      revealObserver.observe(el);
    });
  }

  // --------------------------------------------------------------------------
  // 3. Hero Animated Market Canvas (Data Grid + Candlesticks + Analytical Curve)
  // --------------------------------------------------------------------------
  var canvas = document.getElementById("market-canvas");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var width = 0;
    var height = 0;
    var dpr = 1;
    var candles = [];
    var offset = 0;
    var animFrameId = null;
    var isHeroVisible = true;
    var candleStep = 22;

    // Deterministic pseudo-random series for clean, balanced institutional visuals
    function seedNoise(i) {
      var x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      return x - Math.floor(x);
    }

    function generateCandles(count) {
      var list = [];
      var base = 0.56;
      for (var i = 0; i < count; i++) {
        var wave = Math.sin(i * 0.16) * 0.07 + Math.cos(i * 0.065) * 0.05;
        var delta = (seedNoise(i) - 0.49) * 0.065;
        var open = Math.max(0.24, Math.min(0.78, base));
        var close = Math.max(0.22, Math.min(0.8, open + delta + wave * 0.18));
        var high = Math.min(0.88, Math.max(open, close) + 0.02 + seedNoise(i + 17) * 0.045);
        var low = Math.max(0.14, Math.min(open, close) - 0.02 - seedNoise(i + 31) * 0.045);
        var vol = 0.2 + seedNoise(i + 53) * 0.75;
        list.push({ open: open, close: close, high: high, low: low, vol: vol });
        base = close;
      }
      return list;
    }

    function resizeCanvas() {
      var rect = canvas.getBoundingClientRect();
      width = Math.max(rect.width, 300);
      height = Math.max(rect.height, 360);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      candleStep = width < 640 ? 18 : 24;
      var needed = Math.ceil(width / candleStep) + 12;
      candles = generateCandles(needed * 2);
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);

      // Subtle institutional coordinate grid
      var gridX = width < 640 ? 48 : 68;
      var gridY = 56;
      ctx.strokeStyle = "rgba(201, 162, 75, 0.065)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (var x = 0; x <= width; x += gridX) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (var y = 0; y <= height; y += gridY) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      // Secondary horizontal reference lines
      ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
      ctx.beginPath();
      ctx.moveTo(0, Math.round(height * 0.35) + 0.5);
      ctx.lineTo(width, Math.round(height * 0.35) + 0.5);
      ctx.moveTo(0, Math.round(height * 0.68) + 0.5);
      ctx.lineTo(width, Math.round(height * 0.68) + 0.5);
      ctx.stroke();

      var chartTop = height * 0.14;
      var chartHeight = height * 0.64;
      var volBase = height * 0.92;
      var volMaxH = height * 0.13;
      var candleW = Math.max(5, Math.floor(candleStep * 0.44));
      var visibleCount = Math.ceil(width / candleStep) + 4;
      var startIdx = Math.floor(offset / candleStep);
      var subShift = offset % candleStep;

      var maPoints = [];
      var maPointsSlow = [];

      for (var i = 0; i < visibleCount; i++) {
        var idx = (startIdx + i) % candles.length;
        var c = candles[idx];
        var px = i * candleStep - subShift;

        var yHigh = chartTop + (1 - c.high) * chartHeight;
        var yLow = chartTop + (1 - c.low) * chartHeight;
        var yOpen = chartTop + (1 - c.open) * chartHeight;
        var yClose = chartTop + (1 - c.close) * chartHeight;

        var isBull = c.close >= c.open;
        var bodyTop = Math.min(yOpen, yClose);
        var bodyH = Math.max(2, Math.abs(yClose - yOpen));

        // Subtle volume bar
        var vH = c.vol * volMaxH;
        ctx.fillStyle = isBull ? "rgba(201, 162, 75, 0.22)" : "rgba(148, 163, 184, 0.13)";
        ctx.fillRect(px - candleW / 2, volBase - vH, candleW, vH);

        // Wick
        ctx.strokeStyle = isBull ? "rgba(230, 198, 117, 0.46)" : "rgba(148, 163, 184, 0.3)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(px, yHigh);
        ctx.lineTo(px, yLow);
        ctx.stroke();

        // Candle body
        ctx.fillStyle = isBull ? "rgba(201, 162, 75, 0.38)" : "rgba(30, 58, 115, 0.64)";
        ctx.strokeStyle = isBull ? "rgba(230, 198, 117, 0.62)" : "rgba(148, 163, 184, 0.34)";
        ctx.fillRect(px - candleW / 2, bodyTop, candleW, bodyH);
        ctx.strokeRect(px - candleW / 2, bodyTop, candleW, bodyH);

        // Moving average points
        var avg = 0;
        var windowSize = 5;
        for (var k = 0; k < windowSize; k++) {
          var prev = candles[(idx - k + candles.length) % candles.length];
          avg += (prev.open + prev.close) * 0.5;
        }
        avg /= windowSize;
        maPoints.push({ x: px, y: chartTop + (1 - avg) * chartHeight });

        var slowAvg = 0;
        var slowWindow = 12;
        for (var s = 0; s < slowWindow; s++) {
          var prevS = candles[(idx - s + candles.length) % candles.length];
          slowAvg += (prevS.open + prevS.close) * 0.5;
        }
        slowAvg /= slowWindow;
        maPointsSlow.push({ x: px, y: chartTop + (1 - slowAvg) * chartHeight });
      }

      // Draw slower slate curve
      if (maPointsSlow.length > 1) {
        ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(maPointsSlow[0].x, maPointsSlow[0].y);
        for (var j = 1; j < maPointsSlow.length; j++) {
          ctx.lineTo(maPointsSlow[j].x, maPointsSlow[j].y);
        }
        ctx.stroke();
      }

      // Draw primary gold analytical curve with soft glow
      if (maPoints.length > 1) {
        var lineGrad = ctx.createLinearGradient(0, 0, width, 0);
        lineGrad.addColorStop(0, "rgba(201, 162, 75, 0.2)");
        lineGrad.addColorStop(0.5, "rgba(230, 198, 117, 0.72)");
        lineGrad.addColorStop(1, "rgba(201, 162, 75, 0.25)");

        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(maPoints[0].x, maPoints[0].y);
        for (var m = 1; m < maPoints.length; m++) {
          ctx.lineTo(maPoints[m].x, maPoints[m].y);
        }
        ctx.stroke();
      }
    }

    function stepAnimation() {
      if (prefersReducedMotion.matches || !isHeroVisible || document.visibilityState === "hidden") {
        animFrameId = null;
        return;
      }
      offset = (offset + 0.32) % (candles.length * candleStep);
      drawFrame();
      animFrameId = window.requestAnimationFrame(stepAnimation);
    }

    function startAnimationIfAllowed() {
      drawFrame();
      if (!prefersReducedMotion.matches && isHeroVisible && document.visibilityState !== "hidden" && !animFrameId) {
        animFrameId = window.requestAnimationFrame(stepAnimation);
      }
    }

    resizeCanvas();
    startAnimationIfAllowed();

    window.addEventListener("resize", function () {
      resizeCanvas();
      drawFrame();
    });

    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") {
        startAnimationIfAllowed();
      } else if (animFrameId) {
        window.cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
    });

    var heroEl = document.getElementById("hero");
    if ("IntersectionObserver" in window && heroEl) {
      var heroObserver = new IntersectionObserver(
        function (entries) {
          isHeroVisible = entries[0].isIntersecting;
          if (isHeroVisible) {
            startAnimationIfAllowed();
          } else if (animFrameId) {
            window.cancelAnimationFrame(animFrameId);
            animFrameId = null;
          }
        },
        { threshold: 0.05 }
      );
      heroObserver.observe(heroEl);
    }

    if (typeof prefersReducedMotion.addEventListener === "function") {
      prefersReducedMotion.addEventListener("change", function () {
        if (prefersReducedMotion.matches && animFrameId) {
          window.cancelAnimationFrame(animFrameId);
          animFrameId = null;
          drawFrame();
        } else {
          startAnimationIfAllowed();
        }
      });
    }
  }

  // --------------------------------------------------------------------------
  // 4. Client-Side Contact Form Handling (No Backend)
  // --------------------------------------------------------------------------
  var form = document.getElementById("contact-form");
  var successBox = document.getElementById("form-success");
  var successSummary = document.getElementById("success-summary");
  var resetBtn = document.getElementById("reset-form-btn");

  var fields = {
    name: {
      input: document.getElementById("contact-name"),
      error: document.getElementById("error-name"),
      validate: function (val) {
        return val.trim().length >= 2 ? "" : "Please enter your full name.";
      }
    },
    email: {
      input: document.getElementById("contact-email"),
      error: document.getElementById("error-email"),
      validate: function (val) {
        var trimmed = val.trim();
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
          ? ""
          : "Please enter a valid email address.";
      }
    },
    phone: {
      input: document.getElementById("contact-phone"),
      error: document.getElementById("error-phone"),
      validate: function (val) {
        var digits = val.replace(/\D/g, "");
        return digits.length >= 7 ? "" : "Please enter a valid phone number.";
      }
    },
    message: {
      input: document.getElementById("contact-message"),
      error: document.getElementById("error-message"),
      validate: function (val) {
        return val.trim().length >= 10
          ? ""
          : "Please provide a brief message (at least 10 characters).";
      }
    }
  };

  function validateField(key) {
    var item = fields[key];
    if (!item || !item.input || !item.error) return true;
    var errMsg = item.validate(item.input.value);
    item.error.textContent = errMsg;
    item.input.setAttribute("aria-invalid", errMsg ? "true" : "false");
    return !errMsg;
  }

  Object.keys(fields).forEach(function (key) {
    var item = fields[key];
    if (!item.input) return;
    item.input.addEventListener("blur", function () {
      validateField(key);
    });
    item.input.addEventListener("input", function () {
      if (item.input.getAttribute("aria-invalid") === "true") {
        validateField(key);
      }
    });
  });

  if (form && successBox) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var allValid = true;
      var firstInvalid = null;

      Object.keys(fields).forEach(function (key) {
        var valid = validateField(key);
        if (!valid) {
          allValid = false;
          if (!firstInvalid && fields[key].input) {
            firstInvalid = fields[key].input;
          }
        }
      });

      if (!allValid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var visitorName = fields.name.input ? fields.name.input.value.trim() : "";
      if (successSummary) {
        successSummary.textContent =
          "Thank you" +
          (visitorName ? ", " + visitorName : "") +
          ". Your message has been received on this static preview. For immediate assistance, please call +91 9000050444.";
      }

      form.hidden = true;
      successBox.hidden = false;
    });
  }

  if (resetBtn && form && successBox) {
    resetBtn.addEventListener("click", function () {
      form.reset();
      Object.keys(fields).forEach(function (key) {
        if (fields[key].error) fields[key].error.textContent = "";
        if (fields[key].input) fields[key].input.setAttribute("aria-invalid", "false");
      });
      successBox.hidden = true;
      form.hidden = false;
      if (fields.name.input) fields.name.input.focus();
    });
  }

  // --------------------------------------------------------------------------
  // 5. Footer Year
  // --------------------------------------------------------------------------
  var yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
