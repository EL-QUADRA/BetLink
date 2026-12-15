/**
 * Explore page: filter, sort, paginate, and favorite listings.
 */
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
    state.location = normalizeCity(params.get("city") || "");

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

    render();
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

  function normalizeCity(value) {
    return String(value || "").trim().toLowerCase();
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

  function getFiltered() {
    var list = BetLinkProperties.getFeedProperties();

    list = list.filter(function (property) {
      if (state.location && property.city !== state.location) return false;

      if (state.searchText) {
        var haystack = (
          property.title +
          " " +
          property.location +
          " " +
          property.city
        ).toLowerCase();
        if (haystack.indexOf(state.searchText.toLowerCase()) === -1) {
          return false;
        }
      }

      if (state.minPrice !== "" && property.rent < state.minPrice) return false;
      if (state.maxPrice !== "" && property.rent > state.maxPrice) return false;
      if (state.types.length && state.types.indexOf(property.type) === -1) return false;
      return true;
    });

    list.sort(function (a, b) {
      if (state.sort === "oldest") {
        return String(a.createdAt).localeCompare(String(b.createdAt));
      }
      if (state.sort === "price-low") return a.rent - b.rent;
      if (state.sort === "price-high") return b.rent - a.rent;
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });

    return list;
  }

  function render() {
    var grid = document.getElementById("property-grid");
    var resultsText = document.getElementById("results-count");
    var pagination = document.getElementById("pagination");
    if (!grid) return;

    var list = getFiltered();
    var total = list.length;
    var totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;

    var start = (state.page - 1) * PAGE_SIZE;
    var pageItems = list.slice(start, start + PAGE_SIZE);

    if (!pageItems.length) {
      grid.innerHTML =
        '<div class="empty-state" style="grid-column:1/-1">' +
        "<h2>No properties found</h2>" +
        "<p>Try adjusting your filters or search another location.</p>" +
        "</div>";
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
        var next = createPageButton(
          Math.min(totalPages, state.page + 1),
          "›",
          false
        );
        next.setAttribute("aria-label", "Next page");
        pagination.appendChild(next);
      }
    }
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
