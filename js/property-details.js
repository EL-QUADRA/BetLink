/**
 * Property details: gallery, favorites, demo contact / request actions.
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var id = BetLink.getQueryParam("id") || "p1";
    var property = BetLinkProperties.getPropertyById(id);
    var root = document.getElementById("details-root");

    if (!property || !root) {
      root.innerHTML =
        '<div class="empty-state"><h2>Property not found</h2>' +
        "<p>This listing may have been removed or hidden.</p>" +
        '<a class="btn btn-primary" href="explore.html">Back to Explore</a></div>';
      return;
    }

    var owner = BetLinkProperties.getOwner(property.ownerId);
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
            "<p>This is a designed location panel for the prototype. A live map is not included.</p>" +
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
            "<p>" + BetLinkCards.escapeHtml((owner && owner.email) || "owner@example.com") + "</p>" +
            "<p>" + BetLinkCards.escapeHtml((owner && owner.phone) || "+251 900 000 000") + "</p>" +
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
      var active = BetLinkFavorites.toggleFavorite(property.id);
      this.textContent = active ? "♥ Saved" : "♡ Save Favorite";
      this.setAttribute("aria-pressed", active ? "true" : "false");
    });

    document.getElementById("call-btn").addEventListener("click", function () {
      var phone = (owner && owner.phone) || "+251 900 000 000";
      openModal(
        "Call Owner (demo)",
        "In a real product this would open a phone call to " +
          phone +
          ". This prototype only shows the contact number."
      );
    });

    document.getElementById("message-btn").addEventListener("click", function () {
      if (!BetLinkAuth.isLoggedIn()) {
        BetLinkNav.requireLogin("Please log in to send a demo message.");
        return;
      }
      openComposer("message");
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
      openComposer("request");
    });

    function openComposer(mode) {
      var title = mode === "request" ? "Request to Rent" : "Send Message";
      var body =
        '<p class="demo-note">Prototype only — nothing is emailed or delivered outside this browser.</p>' +
        '<div class="form-group">' +
        '<label for="demo-message">Message</label>' +
        '<textarea id="demo-message" placeholder="Write a short message..."></textarea>' +
        "</div>" +
        '<div class="table-actions" style="margin-top:14px">' +
        '<button type="button" class="btn btn-primary" id="demo-submit">' +
        (mode === "request" ? "Submit Request" : "Send Message") +
        "</button>" +
        '<button type="button" class="btn btn-secondary" id="demo-cancel">Cancel</button>' +
        "</div>";
      openModal(title, body, true);

      document.getElementById("demo-cancel").addEventListener("click", closeModal);
      document.getElementById("demo-submit").addEventListener("click", function () {
        var text = document.getElementById("demo-message").value.trim();
        if (!text) {
          BetLinkValidation.showFieldError(
            document.getElementById("demo-message"),
            "Please enter a message."
          );
          return;
        }

        var user = BetLinkAuth.getCurrentUser();
        if (mode === "request") {
          BetLinkRequests.createRequest({
            propertyId: property.id,
            renterId: user.id,
            ownerId: property.ownerId,
            message: text
          });
          closeModal();
          openModal(
            "Request saved locally",
            "Your rental request was stored in this browser for the prototype. It was not sent to a real inbox."
          );
        } else {
          BetLinkMessages.startOrContinue(user.id, property.ownerId, property.id, text);
          closeModal();
          openModal(
            "Message saved locally",
            "Your message was added to the local demo conversation. It was not delivered to another real user."
          );
        }
      });
    }
  });

  function openModal(title, body, htmlBody) {
    var backdrop = document.getElementById("modal-backdrop");
    var titleEl = document.getElementById("modal-title");
    var bodyEl = document.getElementById("modal-body");
    titleEl.textContent = title;
    if (htmlBody) bodyEl.innerHTML = body;
    else bodyEl.innerHTML = "<p>" + BetLinkCards.escapeHtml(body) + "</p>" +
      '<button type="button" class="btn btn-primary" id="modal-close">Close</button>';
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
