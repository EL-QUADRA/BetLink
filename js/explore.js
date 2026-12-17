(function () {
  "use strict";

  var PAGE_SIZE = 8;
  var state = {
    page: 1,
    location: "",
    minPrice: "",
    maxPrice: "",
    types: [],
    sort: "newest",
    searchText: ""
  };

  document.addEventListener("DOMContentLoaded", function () {
    var params = new URLSearchParams(window.location.search);
    state.searchText = params.get("location") || params.get("q") || "";
    state.location = String(params.get("city") || "").trim().toLowerCase();

    var form = document.querySelector(".filter-form");
    var sortSelect = document.getElementById("sort");
    var locationSelect = document.getElementById("location");

    if (state.location && locationSelect) {
      locationSelect.value = state.location;
    } else if (state.searchText && locationSelect) {
      var matched = matchExactCity(state.searchText);
      if (matched) {
        locationSelect.value = matched;
        state.location = matched;
        state.searchText = "";
      }
    }

    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        readFilters(form);
        state.page = 1;
        render();
      });

      form.addEventListener("reset", function () {
        window.setTimeout(function () {
          state.location = "";
          state.minPrice = "";
          state.maxPrice = "";
          state.types = [];
          state.searchText = "";
          state.page = 1;
          render();
        }, 0);
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", function () {
        state.sort = sortSelect.value;
        state.page = 1;
        render();
      });
    }

    Promise.resolve(BetLinkFavorites.refreshIds())
      .catch(function () {})
      .finally(render);
  });

  function readFilters(form) {
    var locationSelect = form.querySelector("#location");
    var minInput = form.querySelector('[name="min-price"]');
    var maxInput = form.querySelector('[name="max-price"]');
    var typeInputs = form.querySelectorAll('[name="property-type"]:checked');

    state.location = locationSelect ? locationSelect.value : "";
    state.minPrice = minInput && minInput.value !== "" ? Number(minInput.value) : "";
    state.maxPrice = maxInput && maxInput.value !== "" ? Number(maxInput.value) : "";
    state.types = Array.prototype.map.call(typeInputs, function (input) {
      return input.value;
    });
  }

  function matchExactCity(text) {
    var value = String(text || "").trim().toLowerCase();
    var map = {
      "addis ababa": "addis-ababa",
      hawassa: "hawassa",
      adama: "adama",
      "dire dawa": "dire-dawa",
      mekelle: "mekelle",
      oromia: "oromia",
      "bahir dar": "bahir-dar"
    };
    return map[value] || "";
  }

  function hasActiveFilters() {
    return !!(
      state.location ||
      state.minPrice !== "" ||
      state.maxPrice !== "" ||
      state.types.length ||
      state.searchText
    );
  }

  function render() {
    var grid = document.getElementById("property-grid");
    var resultsText = document.getElementById("results-count");
    var pagination = document.getElementById("pagination");
    if (!grid) return;

    grid.innerHTML = BetLinkUI.loading("Loading properties…");

    var params = {
      page: state.page,
      limit: PAGE_SIZE,
      sort: state.sort,
      city: state.location,
      minRent: state.minPrice,
      maxRent: state.maxPrice,
      type: state.types.join(","),
      q: state.searchText
    };

    BetLinkProperties.listFeed(params)
      .then(function (data) {
        var pageItems = data.items || [];
        var total = data.pagination ? data.pagination.total : pageItems.length;
        var totalPages = data.pagination ? data.pagination.totalPages : 1;

        if (!pageItems.length) {
          grid.innerHTML = BetLinkUI.empty({
            icon: "search",
            wide: true,
            title: hasActiveFilters() ? "No matching properties" : "No properties yet",
            message: hasActiveFilters()
              ? "Try adjusting your filters or searching another location."
              : "When people publish rentals, they will appear here.",
            actionHref: hasActiveFilters() ? "explore.html" : "add-property.html",
            actionLabel: hasActiveFilters() ? "Clear filters" : "List a property"
          });
        } else {
          grid.innerHTML = pageItems
            .map(function (property) {
              return BetLinkCards.renderPropertyCard(property, { fromPages: true });
            })
            .join("");
          BetLinkCards.bindFavoriteButtons(grid);
        }

        if (resultsText) {
          if (!total) {
            resultsText.innerHTML = "Showing <strong>0</strong> properties";
          } else {
            var start = (state.page - 1) * PAGE_SIZE;
            var end = Math.min(start + PAGE_SIZE, total);
            resultsText.innerHTML =
              "Showing <strong>" +
              (start + 1) +
              "–" +
              end +
              "</strong> of <strong>" +
              total +
              " properties</strong>";
          }
        }

        if (pagination) {
          pagination.innerHTML = "";
          for (var i = 1; i <= totalPages; i += 1) {
            pagination.appendChild(createPageButton(i, String(i), i === state.page));
          }
          if (totalPages > 1) {
            var next = createPageButton(Math.min(totalPages, state.page + 1), "›", false);
            next.setAttribute("aria-label", "Next page");
            pagination.appendChild(next);
          }
        }
      })
      .catch(function (error) {
        grid.innerHTML = BetLinkUI.error({
          title: "Could not load properties",
          message: error.message || "Please try again shortly."
        }).replace('class="empty-state', 'class="empty-state empty-state--wide');
      });
  }

  function createPageButton(pageNumber, label, isActive) {
    var button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    if (isActive) {
      button.classList.add("active");
      button.setAttribute("aria-current", "page");
    }
    button.addEventListener("click", function () {
      state.page = pageNumber;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    return button;
  }
})();
