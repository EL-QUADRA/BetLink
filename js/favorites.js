(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", render);
  document.addEventListener("betlink:favorite-changed", render);

  function render() {
    var root = document.getElementById("favorites-root");
    if (!root) return;

    if (!BetLinkAuth.isLoggedIn()) {
      root.innerHTML = BetLinkUI.empty({
        icon: "heart",
        title: "Log in to view favorites",
        message: "Save homes you like and find them here later.",
        actionHref: "login.html",
        actionLabel: "Log In"
      });
      return;
    }

    root.innerHTML = BetLinkUI.loading("Loading favorites…");
    BetLinkFavorites.getFavoriteProperties()
      .then(function (properties) {
        if (!properties.length) {
          root.innerHTML = BetLinkUI.empty({
            icon: "heart",
            title: "No favorites yet",
            message: "Browse Explore and tap the heart on homes you like.",
            actionHref: "explore.html",
            actionLabel: "Explore Properties"
          });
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
      })
      .catch(function (error) {
        root.innerHTML = BetLinkUI.error({
          title: "Could not load favorites",
          message: error.message || "Please try again."
        });
      });
  }
})();
