/**
 * Rental request store for local prototype state.
 */
(function (global) {
  "use strict";

  var Storage = global.BetLinkStorage;

  function getSeed() {
    return (global.BetLinkData && global.BetLinkData.requests) || [];
  }

  function getAllRequests() {
    var stored = Storage.readJson(Storage.KEYS.requests, null);
    if (stored) return stored;
    return JSON.parse(JSON.stringify(getSeed()));
  }

  function saveAll(requests) {
    Storage.writeJson(Storage.KEYS.requests, requests);
  }

  function ensureInitialized() {
    if (!localStorage.getItem(Storage.KEYS.requests)) {
      saveAll(getAllRequests());
    }
  }

  function getRequestById(id) {
    return getAllRequests().find(function (request) {
      return request.id === id;
    }) || null;
  }

  function getRequestsForUser(userId) {
    return getAllRequests()
      .filter(function (request) {
        return request.renterId === userId || request.ownerId === userId;
      })
      .sort(function (a, b) {
        return String(b.createdAt).localeCompare(String(a.createdAt));
      });
  }

  function createRequest(details) {
    ensureInitialized();
    var requests = getAllRequests();
    var request = {
      id: "r" + Date.now(),
      propertyId: details.propertyId,
      renterId: details.renterId,
      ownerId: details.ownerId,
      message: String(details.message || "").trim(),
      status: "pending",
      createdAt: new Date().toISOString().slice(0, 10)
    };
    requests.unshift(request);
    saveAll(requests);
    return request;
  }

  function updateRequestStatus(id, status) {
    ensureInitialized();
    var requests = getAllRequests();
    var updated = null;
    requests = requests.map(function (request) {
      if (request.id === id) {
        updated = Object.assign({}, request, { status: status });
        return updated;
      }
      return request;
    });
    saveAll(requests);
    return updated;
  }

  global.BetLinkRequests = {
    getAllRequests: getAllRequests,
    getRequestById: getRequestById,
    getRequestsForUser: getRequestsForUser,
    createRequest: createRequest,
    updateRequestStatus: updateRequestStatus,
    ensureInitialized: ensureInitialized
  };
})(window);
