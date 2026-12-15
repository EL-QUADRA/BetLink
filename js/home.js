/**
 * Homepage interactions: compact search + featured listings.
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var trigger = document.getElementById("search-trigger");
    var form = document.getElementById("search-form");
    var locationInput = document.getElementById("location");
    var featuredGrid = document.getElementById("featured-grid");

    if (trigger && form) {
      trigger.addEventListener("click", function () {
        var willShow = form.hasAttribute("hidden");
        if (willShow) {
          form.removeAttribute("hidden");
          if (locationInput) locationInput.focus();
        } else {
          form.setAttribute("hidden", "");
        }
      });

      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var value = locationInput ? locationInput.value.trim() : "";
        var url = "pages/explore.html";
        if (value) {
          url += "?location=" + encodeURIComponent(value);
        }
        window.location.href = url;
      });
    }

    if (featuredGrid && window.BetLinkProperties && window.BetLinkCards) {
      var featured = BetLinkProperties.getFeaturedProperties(4);
      featuredGrid.innerHTML = featured
        .map(function (property) {
          return BetLinkCards.renderFeaturedCard(property, { fromPages: false });
        })
        .join("");
    }
  });
})();
