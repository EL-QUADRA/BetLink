/**
 * Unified property store: seed data + local create/edit/delete/hide.
 */
(function (global) {
  "use strict";

  var Storage = global.BetLinkStorage;

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function getSeed() {
    return (global.BetLinkData && global.BetLinkData.properties) || [];
  }

  function getAllProperties() {
    var deleted = Storage.readJson(Storage.KEYS.deletedPropertyIds, []);
    var overrides = Storage.readJson(Storage.KEYS.propertyOverrides, {});
    var custom = Storage.readJson(Storage.KEYS.customProperties, []);
    var byId = {};

    getSeed().forEach(function (property) {
      if (deleted.indexOf(property.id) !== -1) return;
      byId[property.id] = Object.assign(clone(property), overrides[property.id] || {});
    });

    custom.forEach(function (property) {
      if (deleted.indexOf(property.id) !== -1) return;
      byId[property.id] = Object.assign(clone(property), overrides[property.id] || {});
    });

    return Object.keys(byId).map(function (id) {
      return byId[id];
    });
  }

  function getPropertyById(id) {
    return getAllProperties().find(function (property) {
      return property.id === id;
    }) || null;
  }

  function getOwnerName(ownerId) {
    var users = global.BetLinkAuth ? global.BetLinkAuth.getAllUsers() : [];
    var owner = users.find(function (user) {
      return user.id === ownerId;
    });
    return owner ? owner.name : "Property Owner";
  }

  function getOwner(ownerId) {
    var users = global.BetLinkAuth ? global.BetLinkAuth.getAllUsers() : [];
    return users.find(function (user) {
      return user.id === ownerId;
    }) || null;
  }

  /**
   * Public feed: active listings only.
   * If a user is logged in, their own listings are excluded
   * (those appear on My Listings instead).
   */
  function getFeedProperties(options) {
    options = options || {};
    var currentUser = global.BetLinkAuth ? global.BetLinkAuth.getCurrentUser() : null;
    var includeOwn = !!options.includeOwn;

    return getAllProperties().filter(function (property) {
      if (property.status !== "active") return false;
      if (currentUser && !includeOwn && property.ownerId === currentUser.id) return false;
      return true;
    });
  }

  function getMyProperties(userId) {
    return getAllProperties()
      .filter(function (property) {
        return property.ownerId === userId;
      })
      .sort(function (a, b) {
        return String(b.createdAt).localeCompare(String(a.createdAt));
      });
  }

  function getFeaturedProperties(limit) {
    var featured = getFeedProperties().filter(function (property) {
      return property.featured;
    });
    if (!featured.length) {
      featured = getFeedProperties();
    }
    return featured.slice(0, limit || 4);
  }

  function saveOverride(id, patch) {
    var overrides = Storage.readJson(Storage.KEYS.propertyOverrides, {});
    overrides[id] = Object.assign({}, overrides[id] || {}, patch);
    Storage.writeJson(Storage.KEYS.propertyOverrides, overrides);
  }

  function createProperty(data, ownerId) {
    var custom = Storage.readJson(Storage.KEYS.customProperties, []);
    var property = Object.assign({}, data, {
      id: "p" + Date.now(),
      ownerId: ownerId,
      status: data.status || "active",
      featured: false,
      createdAt: new Date().toISOString().slice(0, 10),
      images: data.images && data.images.length ? data.images : ["living-room.jpg"]
    });
    custom.push(property);
    Storage.writeJson(Storage.KEYS.customProperties, custom);
    return property;
  }

  function updateProperty(id, data) {
    var custom = Storage.readJson(Storage.KEYS.customProperties, []);
    var index = custom.findIndex(function (property) {
      return property.id === id;
    });

    if (index !== -1) {
      custom[index] = Object.assign({}, custom[index], data, { id: id });
      Storage.writeJson(Storage.KEYS.customProperties, custom);
      return custom[index];
    }

    if (!getPropertyById(id)) return null;
    saveOverride(id, data);
    return getPropertyById(id);
  }

  function deleteProperty(id) {
    var custom = Storage.readJson(Storage.KEYS.customProperties, []);
    var nextCustom = custom.filter(function (property) {
      return property.id !== id;
    });
    Storage.writeJson(Storage.KEYS.customProperties, nextCustom);

    var deleted = Storage.readJson(Storage.KEYS.deletedPropertyIds, []);
    if (deleted.indexOf(id) === -1) {
      deleted.push(id);
      Storage.writeJson(Storage.KEYS.deletedPropertyIds, deleted);
    }

    var overrides = Storage.readJson(Storage.KEYS.propertyOverrides, {});
    if (overrides[id]) {
      delete overrides[id];
      Storage.writeJson(Storage.KEYS.propertyOverrides, overrides);
    }
  }

  function setPropertyStatus(id, status) {
    return updateProperty(id, { status: status });
  }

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

  global.BetLinkProperties = {
    getAllProperties: getAllProperties,
    getPropertyById: getPropertyById,
    getFeedProperties: getFeedProperties,
    getMyProperties: getMyProperties,
    getFeaturedProperties: getFeaturedProperties,
    getOwnerName: getOwnerName,
    getOwner: getOwner,
    createProperty: createProperty,
    updateProperty: updateProperty,
    deleteProperty: deleteProperty,
    setPropertyStatus: setPropertyStatus,
    formatRent: formatRent,
    typeLabel: typeLabel
  };
})(window);
