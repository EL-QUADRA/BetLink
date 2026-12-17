/**
 * Reusable property card rendering.
 */
(function (global) {
  "use strict";

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderPropertyCard(property, options) {
    options = options || {};
    var fromPages =
      typeof options.fromPages === "boolean"
        ? options.fromPages
        : global.BetLinkStorage.isPagesContext();

    var imageFile = (property.images && property.images[0]) || "living-room.jpg";
    var imageSrc = global.BetLinkStorage.imagePath(imageFile, fromPages);
    var detailsHref = global.BetLinkStorage.pagePath(
      "property-details.html?id=" + encodeURIComponent(property.id),
      fromPages
    );
    var favorited = global.BetLinkFavorites.isFavorite(property.id);
    var rent = global.BetLinkProperties.formatRent(property.rent);

    return (
      '<article class="property-card" data-property-id="' + escapeHtml(property.id) + '">' +
        '<div class="property-image">' +
          '<a href="' + escapeHtml(detailsHref) + '">' +
            '<img src="' + escapeHtml(imageSrc) + '" alt="' + escapeHtml(property.title) + '">' +
          "</a>" +
          '<span class="rent-badge">For Rent</span>' +
          '<button type="button" class="favorite-btn' + (favorited ? " is-active" : "") + '" ' +
            'data-favorite-id="' + escapeHtml(property.id) + '" ' +
            'aria-label="' + (favorited ? "Remove from favorites" : "Add to favorites") + '" ' +
            'aria-pressed="' + (favorited ? "true" : "false") + '">' +
            (favorited ? "♥" : "♡") +
          "</button>" +
        "</div>" +
        '<div class="property-info">' +
          "<h3><a href=\"" + escapeHtml(detailsHref) + "\">" + escapeHtml(property.title) + "</a></h3>" +
          '<p class="property-location">📍 ' + escapeHtml(property.location) + "</p>" +
          '<p class="property-price"><strong>' + escapeHtml(rent) + "</strong> / month</p>" +
          '<div class="property-features">' +
            "<span>▤ " + escapeHtml(property.bedrooms) + " Beds</span>" +
            "<span>♧ " + escapeHtml(property.bathrooms) + " Baths</span>" +
            "<span>□ " + escapeHtml(property.area) + " m²</span>" +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function renderFeaturedCard(property, options) {
    options = options || {};
    var fromPages =
      typeof options.fromPages === "boolean" ? options.fromPages : false;

    var imageFile = (property.images && property.images[0]) || "living-room.jpg";
    var imageSrc = global.BetLinkStorage.imagePath(imageFile, fromPages);
    var detailsHref = global.BetLinkStorage.pagePath(
      "property-details.html?id=" + encodeURIComponent(property.id),
      fromPages
    );
    var rent = global.BetLinkProperties.formatRent(property.rent);

    return (
      '<article class="property-card" data-property-id="' + escapeHtml(property.id) + '">' +
        '<a href="' + escapeHtml(detailsHref) + '">' +
          '<img src="' + escapeHtml(imageSrc) + '" alt="' + escapeHtml(property.title) + '">' +
        "</a>" +
        '<div class="property-info">' +
          "<h3><a href=\"" + escapeHtml(detailsHref) + "\">" + escapeHtml(property.title) + "</a></h3>" +
          "<p>" + escapeHtml(property.location) + "</p>" +
          "<p>Monthly Rent: " + escapeHtml(rent) + "</p>" +
        "</div>" +
      "</article>"
    );
  }

  function bindFavoriteButtons(root, onToggle) {
    var scope = root || document;
    scope.querySelectorAll("[data-favorite-id]").forEach(function (button) {
      if (button.dataset.boundFavorite === "true") return;
      button.dataset.boundFavorite = "true";
      button.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();

        if (!global.BetLinkAuth.isLoggedIn()) {
          global.BetLinkNav.requireLogin("Please log in to save favorites.");
          return;
        }

        var id = button.getAttribute("data-favorite-id");
        button.disabled = true;
        global.BetLinkFavorites.toggleFavorite(id)
          .then(function (active) {
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", active ? "true" : "false");
            button.setAttribute(
              "aria-label",
              active ? "Remove from favorites" : "Add to favorites"
            );
            button.textContent = active ? "♥" : "♡";
            if (typeof onToggle === "function") onToggle(id, active);
            document.dispatchEvent(
              new CustomEvent("betlink:favorite-changed", {
                detail: { id: id, active: active }
              })
            );
          })
          .catch(function (error) {
            window.alert(error.message || "Could not update favorite.");
          })
          .finally(function () {
            button.disabled = false;
          });
      });
    });
  }

  global.BetLinkCards = {
    escapeHtml: escapeHtml,
    renderPropertyCard: renderPropertyCard,
    renderFeaturedCard: renderFeaturedCard,
    bindFavoriteButtons: bindFavoriteButtons
  };
})(window);
