/* Theme toggle, mobile nav, active-section highlight, "Show more" toggles. */
(function () {
  "use strict";
  var root = document.documentElement;

  /* Theme */
  var themeBtn = document.querySelector(".theme-toggle");
  var darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function currentTheme() {
    var t = root.getAttribute("data-theme");
    if (t) return t;
    return darkQuery && darkQuery.matches ? "dark" : "light";
  }
  function syncThemeButton() {
    var next = currentTheme() === "dark" ? "light" : "dark";
    themeBtn.setAttribute("aria-label", "Switch to " + next + " theme");
  }
  if (themeBtn) {
    themeBtn.hidden = false;
    syncThemeButton();
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      syncThemeButton();
    });
    if (darkQuery && darkQuery.addEventListener) {
      darkQuery.addEventListener("change", syncThemeButton);
    }
  }

  /* Mobile nav */
  var menuBtn = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  if (menuBtn && nav) {
    menuBtn.hidden = false;
    menuBtn.addEventListener("click", function () {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  /* Active section highlight */
  var links = nav ? Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]')) : [];
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
  var targets = Object.keys(byId)
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && targets.length) {
    var visible = {};
    var current = null;
    var update = function () {
      var activeId = null;
      // At the very bottom the footer can't reach the band, so highlight the last link.
      var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) activeId = targets[targets.length - 1].id;
      for (var i = 0; !activeId && i < targets.length; i++) {
        if (visible[targets[i].id]) activeId = targets[i].id;
      }
      if (activeId === current) return;
      current = activeId;
      links.forEach(function (a) {
        var on = a === byId[activeId];
        a.classList.toggle("active", on);
        if (on) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
      update();
    }, { rootMargin: "-30% 0px -60% 0px" });
    targets.forEach(function (t) { io.observe(t); });
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { ticking = false; update(); });
    }, { passive: true });
  }

  /* Show more / Read more. Items beyond the visible count carry class "more" in the HTML.
     CSS hides them only when JS is running (html.js), so the page reads fully without JS. */
  var blocks = document.querySelectorAll("[data-collapse]");
  Array.prototype.forEach.call(blocks, function (block) {
    var hidden = block.querySelectorAll(":scope > .more").length;
    if (!hidden || !block.id) return;
    var isWriteup = block.getAttribute("data-collapse") === "0";
    var closedLabel = isWriteup ? "Read more" : "Show " + hidden + " more";
    var openLabel = isWriteup ? "Read less" : "Show less";

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "toggle";
    btn.setAttribute("aria-controls", block.id);
    btn.setAttribute("aria-expanded", "false");
    btn.appendChild(document.createTextNode(closedLabel));
    if (isWriteup) {
      var title = block.parentNode.querySelector("h3");
      if (title) {
        var hint = document.createElement("span");
        hint.className = "visually-hidden";
        hint.textContent = ": " + title.textContent;
        btn.appendChild(hint);
      }
    }
    block.insertAdjacentElement("afterend", btn);

    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      block.classList.toggle("expanded", !open);
      btn.setAttribute("aria-expanded", String(!open));
      btn.firstChild.nodeValue = open ? closedLabel : openLabel;
    });
  });
})();
