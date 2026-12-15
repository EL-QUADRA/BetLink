(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    BetLinkAccountNav.renderAccountNav("listings");
    render();
  });

  function render() {
    var root = document.getElementById("listings-root");
    if (!root) return;

    if (!BetLinkAuth.isLoggedIn()) {
      root.innerHTML =
        '<div class="empty-state"><h2>Log in to manage your listings</h2>' +
        '<a class="btn btn-primary" href="login.html">Log In</a></div>';
      return;
    }

    var user = BetLinkAuth.getCurrentUser();
    var listings = BetLinkProperties.getMyProperties(user.id);

    if (!listings.length) {
      root.innerHTML =
        '<div class="empty-state"><h2>No listings yet</h2>' +
        "<p>Add a rental property to manage it here.</p>" +
        '<a class="btn btn-primary" href="add-property.html">Add Property</a></div>';
      return;
    }

    root.innerHTML =
      '<div class="data-table-wrap"><table class="data-table"><thead><tr>' +
      "<th>Property</th><th>Type</th><th>Rent</th><th>Status</th><th>Actions</th>" +
      "</tr></thead><tbody>" +
      listings
        .map(function (property) {
          return (
            "<tr>" +
            "<td><strong>" +
            BetLinkCards.escapeHtml(property.title) +
            "</strong><br><small>" +
            BetLinkCards.escapeHtml(property.location) +
            "</small></td>" +
            "<td>" +
            BetLinkProperties.typeLabel(property.type) +
            "</td>" +
            "<td>" +
            BetLinkProperties.formatRent(property.rent) +
            "</td>" +
            '<td><span class="status-pill status-pill--' +
            property.status +
            '">' +
            property.status +
            "</span></td>" +
            '<td class="table-actions">' +
            '<a class="btn btn-secondary" href="property-details.html?id=' +
            encodeURIComponent(property.id) +
            '">View</a>' +
            '<a class="btn btn-secondary" href="edit-property.html?id=' +
            encodeURIComponent(property.id) +
            '">Edit</a>' +
            '<button type="button" class="btn btn-danger" data-delete="' +
            BetLinkCards.escapeHtml(property.id) +
            '">Delete</button>' +
            "</td>" +
            "</tr>"
          );
        })
        .join("") +
      "</tbody></table></div>";

    root.querySelectorAll("[data-delete]").forEach(function (button) {
      button.addEventListener("click", function () {
        var id = button.getAttribute("data-delete");
        var confirmed = window.confirm(
          "Delete this demo listing? This only updates local prototype data."
        );
        if (!confirmed) return;
        BetLinkProperties.deleteProperty(id);
        render();
      });
    });
  }
})();
