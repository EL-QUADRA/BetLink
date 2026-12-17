(function (global) {
  "use strict";

  var cacheIds = null;

  async function refreshIds() {
    if (!global.BetLinkAuth.isLoggedIn()) {
      cacheIds = [];
      return cacheIds;
    }
    var result = await global.BetLinkApi.get("/api/favorites");
    cacheIds = result.data.ids || [];
    return cacheIds;
  }

  function getFavoriteIds() {
    return cacheIds || [];
  }

  function isFavorite(propertyId) {
    return getFavoriteIds().indexOf(Number(propertyId)) !== -1 ||
      getFavoriteIds().indexOf(propertyId) !== -1;
  }

  async function toggleFavorite(propertyId) {
    if (!global.BetLinkAuth.isLoggedIn()) {
      throw new Error("Please log in to save favorites.");
    }

    var id = Number(propertyId);
    var active = isFavorite(id);
    if (active) {
      await global.BetLinkApi.del("/api/favorites/" + id);
    } else {
      await global.BetLinkApi.post("/api/favorites/" + id, {});
    }
    await refreshIds();
    return isFavorite(id);
  }

  async function getFavoriteProperties() {
    if (!global.BetLinkAuth.isLoggedIn()) return [];
    var result = await global.BetLinkApi.get("/api/favorites");
    cacheIds = result.data.ids || [];
    return result.data.items || [];
  }

  global.BetLinkFavorites = {
    refreshIds: refreshIds,
    getFavoriteIds: getFavoriteIds,
    isFavorite: isFavorite,
    toggleFavorite: toggleFavorite,
    getFavoriteProperties: getFavoriteProperties
  };

  document.addEventListener("DOMContentLoaded", function () {
    if (global.BetLinkAuth && global.BetLinkAuth.isLoggedIn()) {
      refreshIds().catch(function () {
        cacheIds = [];
      });
    }
  });
})(window);
