(function () {
  "use strict";

  var IMAGE_OPTIONS = [
    "living-room.jpg",
    "outside.jpg",
    "one-story.jpg",
    "itssunnyoutside.jpg",
    "glass-with-lights.jpg"
  ];

  var CITY_OPTIONS = [
    { value: "addis-ababa", label: "Addis Ababa" },
    { value: "hawassa", label: "Hawassa" },
    { value: "adama", label: "Adama" },
    { value: "dire-dawa", label: "Dire Dawa" },
    { value: "mekelle", label: "Mekelle" },
    { value: "oromia", label: "Oromia" },
    { value: "bahir-dar", label: "Bahir Dar" }
  ];

  document.addEventListener("DOMContentLoaded", function () {
    var isEdit = /edit-property\.html/i.test(window.location.pathname);
    BetLinkAccountNav.renderAccountNav(isEdit ? "listings" : "add");

    var root = document.getElementById("property-form-root");
    if (!BetLinkAuth.isLoggedIn()) {
      root.innerHTML =
        '<div class="empty-state"><h2>Log in to manage listings</h2>' +
        '<a class="btn btn-primary" href="login.html">Log In</a></div>';
      return;
    }

    if (!isEdit) {
      mountForm(null, root);
      return;
    }

    var id = BetLink.getQueryParam("id");
    root.innerHTML = BetLinkUI.loading("Loading listing…");
    BetLinkProperties.getPropertyById(id)
      .then(function (property) {
        var user = BetLinkAuth.getCurrentUser();
        if (!property || property.ownerId !== user.id) {
          root.innerHTML =
            '<div class="empty-state"><h2>Listing not found</h2>' +
            "<p>You can only edit your own listings.</p>" +
            '<a class="btn btn-primary" href="my-properties.html">My Listings</a></div>';
          return;
        }
        mountForm(property, root);
      })
      .catch(function () {
        root.innerHTML =
          '<div class="empty-state"><h2>Listing not found</h2>' +
          '<a class="btn btn-primary" href="my-properties.html">My Listings</a></div>';
      });
  });

  function mountForm(property, root) {
    root.innerHTML = buildForm(property || {});
    var form = document.getElementById("property-form");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      BetLinkValidation.clearFormErrors(form);
      var data = collectData(form);
      if (!validate(form, data)) return;

      var action = property && property.id
        ? BetLinkProperties.updateProperty(property.id, data)
        : BetLinkProperties.createProperty(data);

      BetLinkValidation.setFormMessage(
        document.getElementById("property-message"),
        "Saving…",
        "info"
      );

      action
        .then(function (saved) {
          var files = form.querySelector("#photo-upload");
          var fileList = files && files.files ? Array.prototype.slice.call(files.files) : [];
          if (!fileList.length) return saved;

          var formData = new FormData();
          fileList.forEach(function (file) {
            formData.append("photos", file);
          });
          return BetLinkApi.upload(
            "/api/properties/" + encodeURIComponent(saved.id) + "/images",
            formData
          ).then(function () {
            return saved;
          });
        })
        .then(function () {
          BetLinkValidation.setFormMessage(
            document.getElementById("property-message"),
            property && property.id
              ? "Listing updated successfully."
              : "Listing published. It now appears on Explore for other users.",
            "success"
          );
          window.setTimeout(function () {
            window.location.href = "my-properties.html";
          }, 600);
        })
        .catch(function (error) {
          BetLinkValidation.setFormMessage(
            document.getElementById("property-message"),
            error.message || "Could not save listing.",
            "error"
          );
        });
    });
  }

  function buildForm(property) {
    var selectedAmenities = property.amenities || [];
    var selectedImage = (property.images && property.images[0]) || IMAGE_OPTIONS[0];

    return (
      '<form class="form-card" id="property-form" novalidate>' +
      '<div class="form-message" id="property-message" hidden></div>' +
      '<div class="form-grid">' +
      field("title", "Title", "text", property.title || "") +
      fieldSelect("city", "City / region", CITY_OPTIONS, property.city || "addis-ababa") +
      field("location", "Location label", "text", property.location || "") +
      field("rent", "Monthly rent (ETB)", "number", property.rent || "") +
      fieldSelect(
        "type",
        "Property type",
        [
          { value: "apartment", label: "Apartment" },
          { value: "house", label: "House" },
          { value: "studio", label: "Studio" },
          { value: "other", label: "Other" }
        ],
        property.type || "apartment"
      ) +
      field("bedrooms", "Bedrooms", "number", property.bedrooms || "") +
      field("bathrooms", "Bathrooms", "number", property.bathrooms || "") +
      field("area", "Area (m²)", "number", property.area || "") +
      fieldSelect(
        "status",
        "Status",
        [
          { value: "active", label: "Active" },
          { value: "rented", label: "Rented" },
          { value: "hidden", label: "Hidden" }
        ],
        property.status || "active"
      ) +
      fieldSelect(
        "image",
        "Gallery preset (optional)",
        IMAGE_OPTIONS.map(function (file) {
          return { value: file, label: file };
        }),
        selectedImage
      ) +
      '<div class="form-group full-width">' +
      '<label for="photo-upload">Upload photos</label>' +
      '<input id="photo-upload" name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple>' +
      "<small>JPEG, PNG, or WebP up to 5MB each. Uploads require configured cloud image storage in production.</small>" +
      "</div>" +
      '<div class="form-group full-width"><label for="description">Description</label>' +
      '<textarea id="description" name="description" required>' +
      BetLinkCards.escapeHtml(property.description || "") +
      "</textarea></div>" +
      '<div class="form-group full-width"><span class="filter-label">Amenities</span>' +
      amenityChecks(selectedAmenities) +
      "</div>" +
      "</div>" +
      '<button class="btn btn-primary" type="submit" style="margin-top:18px">' +
      (property.id ? "Save Changes" : "Publish Listing") +
      "</button>" +
      "</form>"
    );
  }

  function field(name, label, type, value) {
    return (
      '<div class="form-group">' +
      '<label for="' + name + '">' + label + "</label>" +
      '<input id="' + name + '" name="' + name + '" type="' + type + '" value="' +
      BetLinkCards.escapeHtml(value) +
      '" ' +
      (type === "number" ? 'min="0" ' : "") +
      "required>" +
      "</div>"
    );
  }

  function fieldSelect(name, label, options, selected) {
    return (
      '<div class="form-group">' +
      '<label for="' + name + '">' + label + "</label>" +
      '<select id="' + name + '" name="' + name + '" required>' +
      options
        .map(function (option) {
          return (
            '<option value="' +
            option.value +
            '"' +
            (option.value === selected ? " selected" : "") +
            ">" +
            option.label +
            "</option>"
          );
        })
        .join("") +
      "</select></div>"
    );
  }

  function amenityChecks(selected) {
    var amenities = [
      "Parking",
      "Wi-Fi ready",
      "Balcony",
      "Security",
      "Water tank",
      "Garden",
      "Furnished",
      "Elevator"
    ];
    return (
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px">' +
      amenities
        .map(function (item, index) {
          var id = "amenity-" + index;
          var checked = selected.indexOf(item) !== -1 ? " checked" : "";
          return (
            '<label class="checkbox-row" for="' +
            id +
            '"><input type="checkbox" id="' +
            id +
            '" name="amenities" value="' +
            BetLinkCards.escapeHtml(item) +
            '"' +
            checked +
            "> " +
            BetLinkCards.escapeHtml(item) +
            "</label>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function fieldEl(form, name) {
    return form.elements.namedItem(name);
  }

  function collectData(form) {
    var amenities = Array.prototype.map.call(
      form.querySelectorAll('[name="amenities"]:checked'),
      function (input) {
        return input.value;
      }
    );

    return {
      title: fieldEl(form, "title").value.trim(),
      city: fieldEl(form, "city").value,
      location: fieldEl(form, "location").value.trim(),
      rent: Number(fieldEl(form, "rent").value),
      type: fieldEl(form, "type").value,
      bedrooms: Number(fieldEl(form, "bedrooms").value),
      bathrooms: Number(fieldEl(form, "bathrooms").value),
      area: Number(fieldEl(form, "area").value),
      status: fieldEl(form, "status").value,
      description: fieldEl(form, "description").value.trim(),
      amenities: amenities,
      images: [fieldEl(form, "image").value]
    };
  }

  function validate(form, data) {
    var valid = true;
    var messageBox = document.getElementById("property-message");

    [
      ["title", data.title, "Title"],
      ["location", data.location, "Location"],
      ["description", data.description, "Description"]
    ].forEach(function (item) {
      var error = BetLinkValidation.required(item[1], item[2]);
      if (error) {
        BetLinkValidation.showFieldError(fieldEl(form, item[0]), error);
        valid = false;
      }
    });

    ["rent", "bedrooms", "bathrooms", "area"].forEach(function (name) {
      var error = BetLinkValidation.isPositiveNumber(fieldEl(form, name).value, name);
      if (error) {
        BetLinkValidation.showFieldError(fieldEl(form, name), error);
        valid = false;
      }
    });

    if (!valid) {
      BetLinkValidation.setFormMessage(messageBox, "Please fix the highlighted fields.", "error");
    }
    return valid;
  }
})();
