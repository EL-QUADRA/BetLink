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
        if (value) url += "?location=" + encodeURIComponent(value);
        window.location.href = url;
      });
    }

    if (!featuredGrid) return;

    featuredGrid.innerHTML = BetLinkUI.loading("Loading featured rentals…");
    BetLinkProperties.getFeaturedProperties(4)
      .then(function (featured) {
        if (!featured.length) {
          featuredGrid.innerHTML = BetLinkUI.empty({
            icon: "home",
            title: "No featured listings yet",
            message: "Published rentals will appear here for visitors to discover.",
            actionHref: "pages/explore.html",
            actionLabel: "Explore Properties"
          });
          return;
        }
        featuredGrid.innerHTML = featured
          .map(function (property) {
            return BetLinkCards.renderFeaturedCard(property, { fromPages: false });
          })
          .join("");
      })
      .catch(function (error) {
        featuredGrid.innerHTML = BetLinkUI.error({
          title: "Could not load listings",
          message: error.message || "Please try again."
        });
      });
  });
})();
