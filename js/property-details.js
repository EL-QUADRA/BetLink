(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var id = BetLink.getQueryParam("id");
    var root = document.getElementById("details-root");
    if (!id || !root) {
      root.innerHTML =
        '<div class="empty-state"><h2>Property not found</h2>' +
        '<a class="btn btn-primary" href="explore.html">Back to Explore</a></div>';
      return;
    }

    root.innerHTML = BetLinkUI.loading("Loading property…");

    Promise.all([
      BetLinkProperties.getPropertyById(id),
      BetLinkFavorites.refreshIds().catch(function () { return []; })
    ])
      .then(function (results) {
        renderProperty(results[0], root);
      })
      .catch(function () {
        root.innerHTML =
          '<div class="empty-state"><h2>Property not found</h2>' +
          "<p>This listing may have been removed or hidden.</p>" +
          '<a class="btn btn-primary" href="explore.html">Back to Explore</a></div>';
      });
  });

  function renderProperty(property, root) {
    var owner = BetLinkProperties.getOwner(property);
    var images = property.images && property.images.length
      ? property.images
      : ["living-room.jpg"];
    var favorited = BetLinkFavorites.isFavorite(property.id);

    root.innerHTML =
      '<a class="back-link" href="explore.html">← Back to Explore</a>' +
      '<div class="details-layout">' +
        '<div>' +
          '<img class="gallery-main" id="gallery-main" src="' +
            BetLinkStorage.imagePath(images[0], true) +
            '" alt="' + BetLinkCards.escapeHtml(property.title) + '">' +
          '<div class="gallery-thumbs" id="gallery-thumbs"></div>' +
          '<div class="details-copy" style="margin-top:18px">' +
            "<h2>About this home</h2>" +
            "<p>" + BetLinkCards.escapeHtml(property.description) + "</p>" +
          "</div>" +
          '<div class="amenities-list" style="margin-top:18px">' +
            "<h2>Amenities</h2>" +
            "<ul>" +
              (property.amenities || [])
                .map(function (item) {
                  return "<li>" + BetLinkCards.escapeHtml(item) + "</li>";
                })
                .join("") +
            "</ul>" +
          "</div>" +
          '<div class="location-panel" style="margin-top:18px">' +
            "<h2>Location</h2>" +
            "<p><strong>" + BetLinkCards.escapeHtml(property.location) + "</strong></p>" +
            "<p>Exact map pin is not shown. Contact the owner for directions.</p>" +
          "</div>" +
        "</div>" +
        '<aside>' +
          '<div class="details-panel">' +
            "<h1>" + BetLinkCards.escapeHtml(property.title) + "</h1>" +
            '<p class="details-meta">📍 ' + BetLinkCards.escapeHtml(property.location) + "</p>" +
            '<p class="details-price">' + BetLinkProperties.formatRent(property.rent) + " / month</p>" +
            '<div class="facts-row">' +
              "<span>" + property.bedrooms + " Beds</span>" +
              "<span>" + property.bathrooms + " Baths</span>" +
              "<span>" + property.area + " m²</span>" +
              "<span>" + BetLinkProperties.typeLabel(property.type) + "</span>" +
            "</div>" +
            '<div class="action-stack">' +
              '<button type="button" class="btn btn-primary" id="request-btn">Request to Rent</button>' +
              '<button type="button" class="btn btn-secondary" id="message-btn">Send Message</button>' +
              '<button type="button" class="btn btn-secondary" id="call-btn">Call Owner</button>' +
              '<button type="button" class="btn btn-accent" id="favorite-detail-btn" aria-pressed="' +
                (favorited ? "true" : "false") + '">' +
                (favorited ? "♥ Saved" : "♡ Save Favorite") +
              "</button>" +
            "</div>" +
          "</div>" +
          '<div class="owner-card" style="margin-top:18px">' +
            "<h2>Owner</h2>" +
            '<p class="owner-name">' + BetLinkCards.escapeHtml((owner && owner.name) || "Property Owner") + "</p>" +
            "<p>Property Owner</p>" +
            "<p>" + BetLinkCards.escapeHtml((owner && owner.email) || "") + "</p>" +
            "<p>" + BetLinkCards.escapeHtml((owner && owner.phone) || "") + "</p>" +
          "</div>" +
        "</aside>" +
      "</div>";

    var thumbs = document.getElementById("gallery-thumbs");
    var main = document.getElementById("gallery-main");
    thumbs.innerHTML = images
      .map(function (file, index) {
        return (
          '<button type="button" data-image="' +
          BetLinkCards.escapeHtml(file) +
          '" class="' +
          (index === 0 ? "is-active" : "") +
          '" aria-label="Show image ' +
          (index + 1) +
          '">' +
          '<img src="' +
          BetLinkStorage.imagePath(file, true) +
          '" alt="">' +
          "</button>"
        );
      })
      .join("");

    thumbs.addEventListener("click", function (event) {
      var button = event.target.closest("button[data-image]");
      if (!button) return;
      main.src = BetLinkStorage.imagePath(button.getAttribute("data-image"), true);
      thumbs.querySelectorAll("button").forEach(function (el) {
        el.classList.toggle("is-active", el === button);
      });
    });

    document.getElementById("favorite-detail-btn").addEventListener("click", function () {
      var btn = this;
      if (!BetLinkAuth.isLoggedIn()) {
        BetLinkNav.requireLogin("Please log in to save favorites.");
        return;
      }
      BetLinkFavorites.toggleFavorite(property.id).then(function (active) {
        btn.textContent = active ? "♥ Saved" : "♡ Save Favorite";
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
    });

    document.getElementById("call-btn").addEventListener("click", function () {
      var phone = (owner && owner.phone) || "Not provided";
      openModal("Call Owner", "Owner phone number: " + phone);
    });

    document.getElementById("message-btn").addEventListener("click", function () {
      if (!BetLinkAuth.isLoggedIn()) {
        BetLinkNav.requireLogin("Please log in to send a message.");
        return;
      }
      openComposer("message", property, owner);
    });

    document.getElementById("request-btn").addEventListener("click", function () {
      if (!BetLinkAuth.isLoggedIn()) {
        BetLinkNav.requireLogin("Please log in to send a rental request.");
        return;
      }
      var user = BetLinkAuth.getCurrentUser();
      if (user.id === property.ownerId) {
        openModal(
          "This is your listing",
          "You cannot request to rent your own property. Manage it from My Listings."
        );
        return;
      }
      openComposer("request", property, owner);
    });
  }

  function openComposer(mode, property, owner) {
    var title = mode === "request" ? "Request to Rent" : "Send Message";
    var body =
      '<div class="form-group">' +
      '<label for="composer-message">Message</label>' +
      '<textarea id="composer-message" placeholder="Write a short message..."></textarea>' +
      "</div>" +
      '<div class="table-actions" style="margin-top:14px">' +
      '<button type="button" class="btn btn-primary" id="composer-submit">' +
      (mode === "request" ? "Submit Request" : "Send Message") +
      "</button>" +
      '<button type="button" class="btn btn-secondary" id="composer-cancel">Cancel</button>' +
      "</div>";
    openModal(title, body, true);

    document.getElementById("composer-cancel").addEventListener("click", closeModal);
    document.getElementById("composer-submit").addEventListener("click", function () {
      var text = document.getElementById("composer-message").value.trim();
      if (!text) {
        BetLinkValidation.showFieldError(
          document.getElementById("composer-message"),
          "Please enter a message."
        );
        return;
      }

      var action =
        mode === "request"
          ? BetLinkRequests.createRequest({
              propertyId: property.id,
              message: text
            })
          : BetLinkMessages.startOrContinue(
              null,
              property.ownerId,
              property.id,
              text
            );

      action
        .then(function (result) {
          closeModal();
          if (mode === "request") {
            openModal(
              "Request submitted",
              "Your rental request was sent to the property owner."
            );
            return;
          }
          var conversation = result;
          var conversationId = conversation && conversation.id;
          openModal(
            "Message sent",
            'Your message was delivered.' +
              (conversationId
                ? ' <a class="btn btn-primary" href="messages.html?c=' +
                  encodeURIComponent(conversationId) +
                  '">Open conversation</a>'
                : ' <a class="btn btn-primary" href="messages.html">Open Messages</a>'),
            true
          );
        })
        .catch(function (error) {
          openModal("Something went wrong", error.message || "Request failed.");
        });
    });
  }

  function openModal(title, body, htmlBody) {
    var backdrop = document.getElementById("modal-backdrop");
    var titleEl = document.getElementById("modal-title");
    var bodyEl = document.getElementById("modal-body");
    titleEl.textContent = title;
    if (htmlBody) bodyEl.innerHTML = body;
    else {
      bodyEl.innerHTML =
        "<p>" +
        BetLinkCards.escapeHtml(body) +
        '</p><button type="button" class="btn btn-primary" id="modal-close">Close</button>';
    }
    backdrop.hidden = false;
    var closeBtn = document.getElementById("modal-close");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
  }

  function closeModal() {
    document.getElementById("modal-backdrop").hidden = true;
  }

  document.addEventListener("click", function (event) {
    if (event.target && event.target.id === "modal-backdrop") closeModal();
  });
})();
