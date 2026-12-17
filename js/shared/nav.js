/**
 * Shared navigation enhancement: mobile toggle, active state, auth-aware actions.
 * Same experience for every user.
 */
(function (global) {
  "use strict";

  function enhanceNavigation() {
    var fromPages = global.BetLinkStorage.isPagesContext();
    var home = global.BetLinkStorage.homePath(fromPages);
    var page = function (name) {
      return global.BetLinkStorage.pagePath(name, fromPages);
    };

    document.querySelectorAll(".navbar").forEach(function (navbar) {
      if (navbar.dataset.navEnhanced === "true") return;
      navbar.dataset.navEnhanced = "true";

      if (!navbar.querySelector(".nav-toggle")) {
        var toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "nav-toggle";
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
        toggle.innerHTML = "<span></span><span></span><span></span>";
        navbar.insertBefore(toggle, navbar.querySelector(".nav-links"));

        toggle.addEventListener("click", function () {
          var open = navbar.classList.toggle("is-open");
          toggle.setAttribute("aria-expanded", open ? "true" : "false");
          toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        });
      }

      updateAuthActions(navbar, page, home);
      markActiveLinks(navbar);
    });

    document.querySelectorAll(".site-footer").forEach(function (footer) {
      ensureFooterLinks(footer, page, home);
    });
  }

  function updateAuthActions(navbar, page, home) {
    var actions = navbar.querySelector(".nav-actions");
    if (!actions) return;

    var user = global.BetLinkAuth.getCurrentUser();
    var favoriteLink = actions.querySelector(".favorite-link");
    if (favoriteLink) {
      favoriteLink.setAttribute("href", page("favorites.html"));
    } else {
      var fav = document.createElement("a");
      fav.href = page("favorites.html");
      fav.className = "favorite-link";
      fav.setAttribute("aria-label", "Favorites");
      fav.textContent = "♡";
      actions.insertBefore(fav, actions.firstChild);
    }

    actions.querySelectorAll(".login-btn, .signup-btn, .account-menu, .logout-btn, .dashboard-link").forEach(function (el) {
      el.remove();
    });

    if (user) {
      var dash = document.createElement("a");
      dash.href = page("dashboard.html");
      dash.className = "dashboard-link";
      dash.textContent = "Dashboard";
      actions.appendChild(dash);

      var account = document.createElement("a");
      account.href = page("profile.html");
      account.className = "login-btn account-menu";
      account.textContent = user.name.split(" ")[0];
      actions.appendChild(account);

      var logout = document.createElement("button");
      logout.type = "button";
      logout.className = "logout-btn";
      logout.textContent = "Log Out";
      logout.addEventListener("click", function () {
        Promise.resolve(global.BetLinkAuth.logout()).finally(function () {
          window.location.href = home;
        });
      });
      actions.appendChild(logout);
    } else {
      var login = document.createElement("a");
      login.href = page("login.html");
      login.className = "login-btn";
      login.textContent = "Log In";
      actions.appendChild(login);

      var signup = document.createElement("a");
      signup.href = page("register.html");
      signup.className = "signup-btn";
      signup.textContent = "Sign Up";
      actions.appendChild(signup);
    }

    // Ensure core nav destinations exist
    var links = navbar.querySelector(".nav-links");
    if (!links) return;

    setOrCreateLink(links, "Home", home);
    setOrCreateLink(links, "Explore", page("explore.html"));
    setOrCreateLink(links, "About", page("about.html"));
    setOrCreateLink(links, "Contact", page("contact.html"));
  }

  function setOrCreateLink(list, label, href) {
    var existing = Array.prototype.find.call(list.querySelectorAll("a"), function (anchor) {
      return anchor.textContent.trim().toLowerCase() === label.toLowerCase();
    });
    if (existing) {
      existing.setAttribute("href", href);
      return;
    }
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.href = href;
    a.textContent = label;
    li.appendChild(a);
    list.appendChild(li);
  }

  function markActiveLinks(navbar) {
    var path = window.location.pathname.replace(/\\/g, "/");
    var file = path.split("/").pop() || "index.html";
    navbar.querySelectorAll(".nav-links a").forEach(function (anchor) {
      var href = anchor.getAttribute("href") || "";
      var target = href.split("/").pop().split("?")[0];
      if (target === file || (file === "" && target === "index.html")) {
        anchor.classList.add("active");
      }
    });
  }

  function ensureFooterLinks(footer, page, home) {
    if (footer.querySelector(".footer-links")) return;

    var user = global.BetLinkAuth.getCurrentUser();
    var links = document.createElement("div");
    links.className = "footer-links";
    links.innerHTML =
      '<a href="' + home + '">Home</a>' +
      '<a href="' + page("explore.html") + '">Explore</a>' +
      '<a href="' + page("about.html") + '">About</a>' +
      '<a href="' + page("contact.html") + '">Contact</a>' +
      '<a href="' + page("my-properties.html") + '">My Listings</a>' +
      (user && user.isAdmin
        ? '<a href="' + page("admin-dashboard.html") + '">Admin</a>'
        : "");

    var brand = footer.querySelector(".footer-brand");
    if (brand && brand.nextSibling) {
      footer.insertBefore(links, brand.nextSibling);
    } else {
      footer.appendChild(links);
    }
  }

  function requireLogin(message) {
    if (global.BetLinkAuth.isLoggedIn()) return true;
    var fromPages = global.BetLinkStorage.isPagesContext();
    var loginUrl = global.BetLinkStorage.pagePath("login.html", fromPages);
    window.alert(message || "Please log in to continue.");
    window.location.href = loginUrl;
    return false;
  }

  global.BetLinkNav = {
    enhanceNavigation: enhanceNavigation,
    requireLogin: requireLogin
  };

  document.addEventListener("DOMContentLoaded", function () {
    var start = global.BetLinkAuth.ensureSession
      ? global.BetLinkAuth.ensureSession()
      : Promise.resolve(null);
    Promise.resolve(start).finally(enhanceNavigation);
  });
})(window);
