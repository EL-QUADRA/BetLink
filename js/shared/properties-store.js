/**
 * Property store backed by the BetLink REST API.
 */
(function (global) {
  "use strict";

  function formatRent(amount) {
    return "ETB " + Number(amount || 0).toLocaleString("en-US");
  }

  function typeLabel(type) {
    var labels = {
      apartment: "Apartment",
      house: "House",
      studio: "Studio",
      other: "Other"
    };
    return labels[type] || "Property";
  }

  async function listFeed(params) {
    params = params || {};
    var query = new URLSearchParams();
    Object.keys(params).forEach(function (key) {
      if (params[key] !== undefined && params[key] !== null && params[key] !== "") {
        query.set(key, params[key]);
      }
    });
    var qs = query.toString();
    var result = await global.BetLinkApi.get("/api/properties" + (qs ? "?" + qs : ""));
    return result.data;
  }

  async function getFeaturedProperties(limit) {
    var result = await global.BetLinkApi.get(
      "/api/properties/featured?limit=" + (limit || 4)
    );
    return result.data.items || [];
  }

  async function getPropertyById(id) {
    var result = await global.BetLinkApi.get("/api/properties/" + encodeURIComponent(id));
    return result.data.property;
  }

  async function getMyProperties() {
    var result = await global.BetLinkApi.get("/api/properties/mine");
    return result.data.items || [];
  }

  async function createProperty(data) {
    var result = await global.BetLinkApi.post("/api/properties", data);
    return result.data.property;
  }

  async function updateProperty(id, data) {
    var result = await global.BetLinkApi.put("/api/properties/" + encodeURIComponent(id), data);
    return result.data.property;
  }

  async function deleteProperty(id) {
    await global.BetLinkApi.del("/api/properties/" + encodeURIComponent(id));
    return true;
  }

  function getOwnerName(property) {
    return (property && property.ownerName) || "Property Owner";
  }

  function getOwner(property) {
    if (!property) return null;
    return {
      id: property.ownerId,
      name: property.ownerName,
      email: property.ownerEmail,
      phone: property.ownerPhone
    };
  }

  global.BetLinkProperties = {
    listFeed: listFeed,
    getFeaturedProperties: getFeaturedProperties,
    getPropertyById: getPropertyById,
    getMyProperties: getMyProperties,
    createProperty: createProperty,
    updateProperty: updateProperty,
    deleteProperty: deleteProperty,
    getOwnerName: getOwnerName,
    getOwner: getOwner,
    formatRent: formatRent,
    typeLabel: typeLabel,
    // Compatibility stubs used by older pages during migration
    getFeedProperties: function () {
      return [];
    },
    getAllProperties: function () {
      return [];
    }
  };
})(window);
