(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    BetLinkAccountNav.renderAccountNav("requests");
    BetLinkRequests.ensureInitialized();
    render();
  });

  function render() {
    var root = document.getElementById("requests-root");
    if (!root) return;

    if (!BetLinkAuth.isLoggedIn()) {
      root.innerHTML =
        '<div class="empty-state"><h2>Log in to view rental requests</h2>' +
        '<a class="btn btn-primary" href="login.html">Log In</a></div>';
      return;
    }

    var user = BetLinkAuth.getCurrentUser();
    var requests = BetLinkRequests.getRequestsForUser(user.id);

    if (!requests.length) {
      root.innerHTML =
        '<div class="empty-state"><h2>No rental requests yet</h2>' +
        "<p>Request a home from a property page, or wait for inquiries on your listings.</p>" +
        '<a class="btn btn-primary" href="explore.html">Explore Properties</a></div>';
      return;
    }

    root.innerHTML = requests
      .map(function (request) {
        var property = BetLinkProperties.getPropertyById(request.propertyId);
        var renter = BetLinkAuth.getAllUsers().find(function (item) {
          return item.id === request.renterId;
        });
        var isOwner = request.ownerId === user.id;
        var title = property ? property.title : "Unknown property";

        return (
          '<article class="request-card" data-request-id="' + request.id + '">' +
          "<h3>" + BetLinkCards.escapeHtml(title) + "</h3>" +
          "<p>" +
          (isOwner
            ? "From " + BetLinkCards.escapeHtml((renter && renter.name) || "Renter")
            : "Sent to listing owner") +
          " · " +
          BetLink.formatDate(request.createdAt) +
          "</p>" +
          "<p>" + BetLinkCards.escapeHtml(request.message) + "</p>" +
          '<p><span class="status-pill status-pill--' +
          request.status +
          '">' +
          request.status +
          "</span></p>" +
          (isOwner
            ? '<div class="table-actions">' +
              '<button type="button" class="btn btn-secondary" data-status="pending">Pending</button>' +
              '<button type="button" class="btn btn-primary" data-status="accepted">Accept</button>' +
              '<button type="button" class="btn btn-danger" data-status="declined">Decline</button>' +
              "</div>"
            : "") +
          "</article>"
        );
      })
      .join("");

    root.querySelectorAll("[data-status]").forEach(function (button) {
      button.addEventListener("click", function () {
        var card = button.closest("[data-request-id]");
        var id = card.getAttribute("data-request-id");
        BetLinkRequests.updateRequestStatus(id, button.getAttribute("data-status"));
        render();
      });
    });
  }
})();
