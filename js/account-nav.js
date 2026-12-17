(function (global) {
  "use strict";

  function renderAccountNav(active) {
    var nav = document.getElementById("account-nav");
    if (!nav) return;

    var user = global.BetLinkAuth.getCurrentUser();
    var links = [
      { href: "dashboard.html", label: "Dashboard", key: "dashboard" },
      { href: "my-properties.html", label: "My Listings", key: "listings" },
      { href: "add-property.html", label: "Add Property", key: "add" },
      { href: "rental-requests.html", label: "Rental Requests", key: "requests" },
      { href: "messages.html", label: "Messages", key: "messages" },
      { href: "favorites.html", label: "Favorites", key: "favorites" },
      { href: "profile.html", label: "Profile", key: "profile" }
    ];

    if (user && user.isAdmin) {
      links.push({ href: "admin-dashboard.html", label: "Admin Panel", key: "admin" });
    }

    nav.innerHTML = links
      .map(function (link) {
        return (
          '<a href="' +
          link.href +
          '" class="' +
          (link.key === active ? "active" : "") +
          '">' +
          link.label +
          "</a>"
        );
      })
      .join("");
  }

  global.BetLinkAccountNav = {
    renderAccountNav: renderAccountNav
  };
})(window);
