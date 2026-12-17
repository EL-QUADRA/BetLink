(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    BetLinkAccountNav.renderAccountNav("profile");
    var root = document.getElementById("profile-root");
    if (!BetLinkAuth.isLoggedIn()) {
      root.innerHTML = BetLinkUI.empty({
        icon: "users",
        title: "Log in to view your profile",
        message: "Manage your account details and activity summary.",
        actionHref: "login.html",
        actionLabel: "Log In"
      });
      return;
    }

    root.innerHTML = BetLinkUI.loading("Loading profile…");
    BetLinkApi.get("/api/profile")
      .then(function (result) {
        var user = result.data.user;
        var stats = result.data.stats || {};
        root.innerHTML =
          '<div class="stats-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">' +
          '<div class="stat-card"><span>Saved favorites</span><strong>' +
          (stats.favorites || 0) +
          "</strong></div>" +
          '<div class="stat-card"><span>Rental requests</span><strong>' +
          (stats.rentalRequests || 0) +
          "</strong></div>" +
          '<div class="stat-card"><span>My listings</span><strong>' +
          (stats.listings || 0) +
          "</strong></div>" +
          "</div>" +
          '<form class="form-card" id="profile-form" novalidate>' +
          '<div class="form-message" id="profile-message" hidden></div>' +
          '<div class="form-grid">' +
          '<div class="form-group"><label for="name">Full name</label>' +
          '<input id="name" name="name" type="text" value="' +
          BetLinkCards.escapeHtml(user.name) +
          '" required></div>' +
          '<div class="form-group"><label for="email">Email</label>' +
          '<input id="email" name="email" type="email" value="' +
          BetLinkCards.escapeHtml(user.email) +
          '" required></div>' +
          '<div class="form-group full-width"><label for="phone">Phone</label>' +
          '<input id="phone" name="phone" type="tel" value="' +
          BetLinkCards.escapeHtml(user.phone || "") +
          '"></div>' +
          "</div>" +
          '<button class="btn btn-primary" type="submit" style="margin-top:18px">Save Profile</button>' +
          "</form>";

        document.getElementById("profile-form").addEventListener("submit", function (event) {
          event.preventDefault();
          var form = event.target;
          BetLinkValidation.clearFormErrors(form);
          BetLinkAuth.updateProfile({
            name: form.elements.namedItem("name").value,
            email: form.elements.namedItem("email").value,
            phone: form.elements.namedItem("phone").value
          }).then(function (result) {
            BetLinkValidation.setFormMessage(
              document.getElementById("profile-message"),
              result.message,
              result.ok ? "success" : "error"
            );
            if (result.ok) BetLinkNav.enhanceNavigation();
          });
        });
      })
      .catch(function (error) {
        root.innerHTML =
          '<div class="empty-state"><h2>Could not load profile</h2><p>' +
          BetLinkCards.escapeHtml(error.message) +
          "</p></div>";
      });
  });
})();
