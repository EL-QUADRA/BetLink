(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    BetLinkAccountNav.renderAccountNav("admin");
    var root = document.getElementById("admin-root");

    if (!BetLinkAuth.isLoggedIn()) {
      root.innerHTML = BetLinkUI.empty({
        icon: "shield",
        title: "Admin login required",
        message: "Sign in with an administrator account to moderate BetLink.",
        actionHref: "login.html",
        actionLabel: "Log In"
      });
      return;
    }

    var user = BetLinkAuth.getCurrentUser();
    if (!user.isAdmin) {
      root.innerHTML = BetLinkUI.empty({
        icon: "shield",
        title: "Admin access required",
        message: "This page is protected by backend admin authorization.",
        actionHref: "login.html",
        actionLabel: "Log In"
      });
      return;
    }

    render();
  });

  function render() {
    var root = document.getElementById("admin-root");
    var currentUser = BetLinkAuth.getCurrentUser();
    root.innerHTML = BetLinkUI.loading("Loading admin data…");

    Promise.all([
      BetLinkApi.get("/api/admin/overview"),
      BetLinkApi.get("/api/admin/listings"),
      BetLinkApi.get("/api/admin/users"),
      BetLinkApi.get("/api/admin/contacts")
    ])
      .then(function (results) {
        var overview = results[0].data;
        var listings = results[1].data.items || [];
        var users = results[2].data.items || [];
        var contacts = results[3].data.items || [];

        root.innerHTML =
          '<div class="stats-grid">' +
          '<div class="stat-card"><span>Users</span><strong>' + overview.users + "</strong></div>" +
          '<div class="stat-card"><span>Listings</span><strong>' + overview.listings + "</strong></div>" +
          '<div class="stat-card"><span>Active</span><strong>' + overview.activeListings + "</strong></div>" +
          '<div class="stat-card"><span>Featured</span><strong>' + (overview.featuredListings || 0) + "</strong></div>" +
          "</div>" +
          "<h2 style=\"font-family:var(--font-heading);color:var(--primary-color);margin:8px 0 14px\">Listings moderation</h2>" +
          (listings.length
            ? '<div class="data-table-wrap" style="margin-bottom:28px"><table class="data-table"><thead><tr>' +
              "<th>Property</th><th>Owner</th><th>Rent</th><th>Status</th><th>Featured</th><th>Actions</th>" +
              "</tr></thead><tbody>" +
              listings
                .map(function (property) {
                  return (
                    "<tr>" +
                    "<td>" + BetLinkCards.escapeHtml(property.title) + "</td>" +
                    "<td>" + BetLinkCards.escapeHtml(property.ownerName || "") + "</td>" +
                    "<td>" + BetLinkProperties.formatRent(property.rent) + "</td>" +
                    '<td><span class="status-pill status-pill--' + property.status + '">' +
                    property.status + "</span></td>" +
                    "<td>" + (property.featured ? "Yes" : "No") + "</td>" +
                    '<td class="table-actions">' +
                    (property.status === "hidden"
                      ? '<button type="button" class="btn btn-primary" data-action="status" data-status="active" data-id="' +
                        property.id +
                        '">Unhide</button>'
                      : '<button type="button" class="btn btn-secondary" data-action="status" data-status="hidden" data-id="' +
                        property.id +
                        '">Hide</button>') +
                    (property.featured
                      ? '<button type="button" class="btn btn-secondary" data-action="featured" data-featured="false" data-id="' +
                        property.id +
                        '">Unfeature</button>'
                      : '<button type="button" class="btn btn-secondary" data-action="featured" data-featured="true" data-id="' +
                        property.id +
                        '">Feature</button>') +
                    '<button type="button" class="btn btn-danger" data-action="delete" data-id="' +
                    property.id +
                    '">Delete</button>' +
                    "</td>" +
                    "</tr>"
                  );
                })
                .join("") +
              "</tbody></table></div>"
            : BetLinkUI.empty({
                icon: "home",
                title: "No listings yet",
                message: "When users publish rentals, they will appear here for moderation."
              })) +
          "<h2 style=\"font-family:var(--font-heading);color:var(--primary-color);margin:8px 0 14px\">Users</h2>" +
          (users.length
            ? '<div class="data-table-wrap" style="margin-bottom:28px"><table class="data-table"><thead><tr>' +
              "<th>Name</th><th>Email</th><th>Phone</th><th>Listings</th><th>Admin</th><th>Status</th><th>Actions</th>" +
              "</tr></thead><tbody>" +
              users
                .map(function (item) {
                  var isSelf = currentUser && Number(currentUser.id) === Number(item.id);
                  return (
                    "<tr>" +
                    "<td>" + BetLinkCards.escapeHtml(item.name) + "</td>" +
                    "<td>" + BetLinkCards.escapeHtml(item.email) + "</td>" +
                    "<td>" + BetLinkCards.escapeHtml(item.phone || "—") + "</td>" +
                    "<td>" + item.listings + "</td>" +
                    "<td>" + (item.isAdmin ? "Yes" : "No") + "</td>" +
                    "<td>" + (item.isActive ? "Active" : "Deactivated") + "</td>" +
                    '<td class="table-actions">' +
                    (isSelf
                      ? "<span class=\"message-meta\">Current admin</span>"
                      : item.isActive
                        ? '<button type="button" class="btn btn-danger" data-action="user-active" data-active="false" data-id="' +
                          item.id +
                          '">Deactivate</button>'
                        : '<button type="button" class="btn btn-primary" data-action="user-active" data-active="true" data-id="' +
                          item.id +
                          '">Reactivate</button>') +
                    "</td>" +
                    "</tr>"
                  );
                })
                .join("") +
              "</tbody></table></div>"
            : BetLinkUI.empty({
                icon: "users",
                title: "No users yet",
                message: "Registered accounts will appear here."
              })) +
          "<h2 style=\"font-family:var(--font-heading);color:var(--primary-color);margin:8px 0 14px\">Contact form submissions</h2>" +
          (contacts.length
            ? '<div class="data-table-wrap"><table class="data-table"><thead><tr>' +
              "<th>Name</th><th>Email</th><th>Subject</th><th>Message</th>" +
              "</tr></thead><tbody>" +
              contacts
                .map(function (item) {
                  return (
                    "<tr>" +
                    "<td>" + BetLinkCards.escapeHtml(item.name) + "</td>" +
                    "<td>" + BetLinkCards.escapeHtml(item.email) + "</td>" +
                    "<td>" + BetLinkCards.escapeHtml(item.subject) + "</td>" +
                    "<td>" + BetLinkCards.escapeHtml(item.message) + "</td>" +
                    "</tr>"
                  );
                })
                .join("") +
              "</tbody></table></div>"
            : BetLinkUI.empty({
                icon: "inbox",
                title: "No contact messages yet",
                message: "Messages submitted from the Contact page will show up here."
              }));

        root.querySelectorAll("[data-action]").forEach(function (button) {
          button.addEventListener("click", function () {
            var action = button.getAttribute("data-action");
            var id = button.getAttribute("data-id");
            var request;

            if (action === "status") {
              request = BetLinkApi.patch("/api/admin/listings/" + id + "/status", {
                status: button.getAttribute("data-status")
              });
            } else if (action === "featured") {
              request = BetLinkApi.patch("/api/admin/listings/" + id + "/featured", {
                featured: button.getAttribute("data-featured") === "true"
              });
            } else if (action === "delete") {
              if (!window.confirm("Permanently delete this listing?")) return;
              request = BetLinkApi.del("/api/admin/listings/" + id);
            } else if (action === "user-active") {
              var nextActive = button.getAttribute("data-active") === "true";
              if (
                !nextActive &&
                !window.confirm("Deactivate this user? Their session will stop working immediately.")
              ) {
                return;
              }
              request = BetLinkApi.patch("/api/admin/users/" + id + "/active", {
                isActive: nextActive
              });
            }

            if (!request) return;
            request
              .then(render)
              .catch(function (error) {
                window.alert(error.message || "Admin action failed.");
              });
          });
        });
      })
      .catch(function (error) {
        root.innerHTML = BetLinkUI.error({
          title: "Could not load admin data",
          message: error.message || "Please try again."
        });
      });
  }
})();
