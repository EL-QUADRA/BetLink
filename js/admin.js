(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    BetLinkAccountNav.renderAccountNav("admin");
    BetLinkRequests.ensureInitialized();
    render();
  });

  function render() {
    var root = document.getElementById("admin-root");
    if (!root) return;

    var properties = BetLinkProperties.getAllProperties();
    var users = BetLinkAuth.getAllUsers();
    var requests = BetLinkRequests.getAllRequests();
    var active = properties.filter(function (item) { return item.status === "active"; }).length;
    var hidden = properties.filter(function (item) { return item.status === "hidden"; }).length;

    root.innerHTML =
      '<div class="demo-note">Admin Demo decisions for this prototype: overview metrics, listing visibility toggles, and a read-only users table. No secure access control.</div>' +
      '<div class="stats-grid">' +
      '<div class="stat-card"><span>Users</span><strong>' + users.length + "</strong></div>" +
      '<div class="stat-card"><span>Listings</span><strong>' + properties.length + "</strong></div>" +
      '<div class="stat-card"><span>Active</span><strong>' + active + "</strong></div>" +
      '<div class="stat-card"><span>Rental activity</span><strong>' + requests.length + "</strong></div>" +
      "</div>" +
      "<h2 style=\"font-family:var(--font-heading);color:var(--primary-color);margin:8px 0 14px\">Listings overview</h2>" +
      '<div class="data-table-wrap" style="margin-bottom:28px"><table class="data-table"><thead><tr>' +
      "<th>Property</th><th>Owner</th><th>Rent</th><th>Status</th><th>Moderation</th>" +
      "</tr></thead><tbody>" +
      properties
        .map(function (property) {
          var owner = BetLinkProperties.getOwnerName(property.ownerId);
          return (
            "<tr>" +
            "<td>" + BetLinkCards.escapeHtml(property.title) + "</td>" +
            "<td>" + BetLinkCards.escapeHtml(owner) + "</td>" +
            "<td>" + BetLinkProperties.formatRent(property.rent) + "</td>" +
            '<td><span class="status-pill status-pill--' + property.status + '">' +
            property.status + "</span></td>" +
            '<td class="table-actions">' +
            (property.status === "hidden"
              ? '<button type="button" class="btn btn-primary" data-show="' +
                property.id +
                '">Make Active</button>'
              : '<button type="button" class="btn btn-danger" data-hide="' +
                property.id +
                '">Hide</button>') +
            "</td>" +
            "</tr>"
          );
        })
        .join("") +
      "</tbody></table></div>" +
      "<h2 style=\"font-family:var(--font-heading);color:var(--primary-color);margin:8px 0 14px\">Users overview</h2>" +
      '<div class="data-table-wrap"><table class="data-table"><thead><tr>' +
      "<th>Name</th><th>Email</th><th>Phone</th><th>Listings</th>" +
      "</tr></thead><tbody>" +
      users
        .map(function (user) {
          var count = BetLinkProperties.getMyProperties(user.id).length;
          return (
            "<tr>" +
            "<td>" + BetLinkCards.escapeHtml(user.name) + "</td>" +
            "<td>" + BetLinkCards.escapeHtml(user.email) + "</td>" +
            "<td>" + BetLinkCards.escapeHtml(user.phone || "—") + "</td>" +
            "<td>" + count + "</td>" +
            "</tr>"
          );
        })
        .join("") +
      "</tbody></table></div>" +
      (hidden
        ? '<p style="margin-top:14px;color:var(--muted-color);font-size:13px">' +
          hidden +
          " listing(s) currently hidden from Explore.</p>"
        : "");

    root.querySelectorAll("[data-hide]").forEach(function (button) {
      button.addEventListener("click", function () {
        BetLinkProperties.setPropertyStatus(button.getAttribute("data-hide"), "hidden");
        render();
      });
    });

    root.querySelectorAll("[data-show]").forEach(function (button) {
      button.addEventListener("click", function () {
        BetLinkProperties.setPropertyStatus(button.getAttribute("data-show"), "active");
        render();
      });
    });
  }
})();
