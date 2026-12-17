(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    BetLinkAccountNav.renderAccountNav("requests");
    render();
  });

  function render() {
    var root = document.getElementById("requests-root");
    if (!root) return;

    if (!BetLinkAuth.isLoggedIn()) {
      root.innerHTML = BetLinkUI.empty({
        icon: "inbox",
        title: "Log in to view rental requests",
        message: "Track inquiries you send and requests on your listings.",
        actionHref: "login.html",
        actionLabel: "Log In"
      });
      return;
    }

    root.innerHTML = BetLinkUI.loading("Loading requests…");
    var user = BetLinkAuth.getCurrentUser();

    BetLinkRequests.getRequestsForUser()
      .then(function (requests) {
        if (!requests.length) {
          root.innerHTML = BetLinkUI.empty({
            icon: "inbox",
            title: "No rental requests yet",
            message: "Request a home from a property page, or wait for inquiries on your listings.",
            actionHref: "explore.html",
            actionLabel: "Explore Properties"
          });
          return;
        }

        root.innerHTML = requests
          .map(function (request) {
            var isOwner = request.ownerId === user.id;
            return (
              '<article class="request-card" data-request-id="' + request.id + '">' +
              "<h3>" + BetLinkCards.escapeHtml(request.propertyTitle || "Property") + "</h3>" +
              "<p>" +
              (isOwner
                ? "From " + BetLinkCards.escapeHtml(request.renterName || "Renter")
                : "Sent to " + BetLinkCards.escapeHtml(request.ownerName || "Owner")) +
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
            BetLinkRequests.updateRequestStatus(id, button.getAttribute("data-status"))
              .then(render)
              .catch(function (error) {
                window.alert(error.message || "Could not update status.");
              });
          });
        });
      })
      .catch(function (error) {
        root.innerHTML = BetLinkUI.error({
          title: "Could not load requests",
          message: error.message || "Please try again."
        });
      });
  }
})();
