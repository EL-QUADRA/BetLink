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
      root.innerHTML = BetLinkUI.empty({
        icon: "home",
        title: "Log in to manage your listings",
        message: "Publish and edit your rental properties from here.",
        actionHref: "login.html",
        actionLabel: "Log In"
      });
      return;
    }

    root.innerHTML = BetLinkUI.loading("Loading your listings…");

    BetLinkProperties.getMyProperties()
      .then(function (listings) {
        if (!listings.length) {
          root.innerHTML = BetLinkUI.empty({
            icon: "home",
            title: "No listings yet",
            message: "Add a rental property to manage it here.",
            actionHref: "add-property.html",
            actionLabel: "Add Property"
          });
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
            var confirmed = window.confirm("Permanently delete this listing?");
            if (!confirmed) return;
            BetLinkProperties.deleteProperty(id)
              .then(render)
              .catch(function (error) {
                window.alert(error.message || "Could not delete listing.");
              });
          });
        });
      })
      .catch(function (error) {
        root.innerHTML = BetLinkUI.error({
          title: "Could not load listings",
          message: error.message || "Please try again."
        });
      });
  }
})();
