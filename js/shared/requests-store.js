(function (global) {
  "use strict";

  async function getRequestsForUser() {
    var result = await global.BetLinkApi.get("/api/requests");
    return result.data.items || [];
  }

  async function createRequest(details) {
    var result = await global.BetLinkApi.post("/api/requests", {
      propertyId: details.propertyId,
      message: details.message
    });
    return result.data.request;
  }

  async function updateRequestStatus(id, status) {
    var result = await global.BetLinkApi.patch("/api/requests/" + id + "/status", {
      status: status
    });
    return result.data.request;
  }

  global.BetLinkRequests = {
    getRequestsForUser: getRequestsForUser,
    createRequest: createRequest,
    updateRequestStatus: updateRequestStatus,
    ensureInitialized: function () {}
  };
})(window);
