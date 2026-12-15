(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    BetLinkAccountNav.renderAccountNav("dashboard");
    BetLinkRequests.ensureInitialized();

    var root = document.getElementById("dashboard-root");
    if (!BetLinkAuth.isLoggedIn()) {
      root.innerHTML =
        '<div class="empty-state"><h2>Log in to open your dashboard</h2>' +
        '<a class="btn btn-primary" href="login.html">Log In</a></div>';
      return;
    }

    var user = BetLinkAuth.getCurrentUser();
    var listings = BetLinkProperties.getMyProperties(user.id);
    var active = listings.filter(function (item) { return item.status === "active"; }).length;
    var rented = listings.filter(function (item) { return item.status === "rented"; }).length;
    var pending = BetLinkRequests.getRequestsForUser(user.id).filter(function (item) {
      return item.ownerId === user.id && item.status === "pending";
    }).length;

    root.innerHTML =
      '<div class="stats-grid">' +
      '<div class="stat-card"><span>Total listings</span><strong>' + listings.length + "</strong></div>" +
      '<div class="stat-card"><span>Active listings</span><strong>' + active + "</strong></div>" +
      '<div class="stat-card"><span>Pending inquiries</span><strong>' + pending + "</strong></div>" +
      '<div class="stat-card"><span>Rented / unavailable</span><strong>' + rented + "</strong></div>" +
      "</div>" +
      '<div class="table-actions" style="margin-bottom:22px">' +
      '<a class="btn btn-primary" href="add-property.html">Add New Property</a>' +
      '<a class="btn btn-secondary" href="my-properties.html">Manage My Listings</a>' +
      '<a class="btn btn-secondary" href="rental-requests.html">View Requests</a>' +
      "</div>" +
      (listings.length
        ? '<div class="data-table-wrap"><table class="data-table"><thead><tr>' +
          "<th>Property</th><th>Rent</th><th>Status</th><th>Actions</th>" +
          "</tr></thead><tbody>" +
          listings
            .slice(0, 5)
            .map(function (property) {
              return (
                "<tr>" +
                "<td>" + BetLinkCards.escapeHtml(property.title) + "<br><small>" +
                BetLinkCards.escapeHtml(property.location) + "</small></td>" +
                "<td>" + BetLinkProperties.formatRent(property.rent) + "</td>" +
                '<td><span class="status-pill status-pill--' + property.status + '">' +
                property.status + "</span></td>" +
                '<td class="table-actions">' +
                '<a class="btn btn-secondary" href="edit-property.html?id=' +
                encodeURIComponent(property.id) +
                '">Edit</a>' +
                "</td>" +
                "</tr>"
              );
            })
            .join("") +
          "</tbody></table></div>"
        : '<div class="empty-state"><h2>No listings yet</h2>' +
          "<p>When you publish a home, it appears here and on My Listings — not in your Explore feed.</p>" +
          '<a class="btn btn-primary" href="add-property.html">Add Property</a></div>');
  });
})();
