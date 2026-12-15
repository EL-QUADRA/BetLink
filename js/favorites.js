(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", render);
  document.addEventListener("betlink:favorite-changed", render);

  function render() {
    var root = document.getElementById("favorites-root");
    if (!root) return;

    var properties = BetLinkFavorites.getFavoriteProperties();
    if (!properties.length) {
      root.innerHTML =
        '<div class="empty-state">' +
        "<h2>No favorites yet</h2>" +
        "<p>Browse Explore and tap the heart on homes you like.</p>" +
        '<a class="btn btn-primary" href="explore.html">Explore Properties</a>' +
        "</div>";
      return;
    }

    root.innerHTML =
      '<div class="property-grid favorites-grid">' +
      properties
        .map(function (property) {
          return BetLinkCards.renderPropertyCard(property, { fromPages: true });
        })
        .join("") +
      "</div>";

    BetLinkCards.bindFavoriteButtons(root, function () {
      render();
    });
  }
})();
