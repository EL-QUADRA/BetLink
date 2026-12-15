/**
 * Favorites stored as property ID arrays in localStorage.
 */
(function (global) {
  "use strict";

  var Storage = global.BetLinkStorage;

  function favoritesKey(userId) {
    return Storage.KEYS.favorites + "_" + (userId || "guest");
  }

  function getFavoriteIds(userId) {
    var current = global.BetLinkAuth ? global.BetLinkAuth.getCurrentUser() : null;
    var id = userId || (current && current.id) || "guest";
    return Storage.readJson(favoritesKey(id), []);
  }

  function setFavoriteIds(ids, userId) {
    var current = global.BetLinkAuth ? global.BetLinkAuth.getCurrentUser() : null;
    var id = userId || (current && current.id) || "guest";
    Storage.writeJson(favoritesKey(id), ids);
  }

  function isFavorite(propertyId) {
    return getFavoriteIds().indexOf(propertyId) !== -1;
  }

  function toggleFavorite(propertyId) {
    var ids = getFavoriteIds();
    var index = ids.indexOf(propertyId);
    if (index === -1) {
      ids.push(propertyId);
    } else {
      ids.splice(index, 1);
    }
    setFavoriteIds(ids);
    return isFavorite(propertyId);
  }

  function getFavoriteProperties() {
    return getFavoriteIds()
      .map(function (id) {
        return global.BetLinkProperties.getPropertyById(id);
      })
      .filter(Boolean);
  }

  global.BetLinkFavorites = {
    getFavoriteIds: getFavoriteIds,
    isFavorite: isFavorite,
    toggleFavorite: toggleFavorite,
    getFavoriteProperties: getFavoriteProperties
  };
})(window);
