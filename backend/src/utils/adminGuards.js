const ApiError = require("./ApiError");

/**
 * Prevent an admin from disabling their own account.
 */
function assertNotSelfDeactivation(actorId, targetUserId, nextActiveState) {
  if (Number(actorId) === Number(targetUserId) && !nextActiveState) {
    throw new ApiError(400, "You cannot deactivate your own admin account");
  }
}

/**
 * Prevent an admin from removing their own admin flag.
 */
function assertNotSelfAdminRemoval(actorId, targetUserId, nextIsAdmin) {
  if (Number(actorId) === Number(targetUserId) && nextIsAdmin === false) {
    throw new ApiError(400, "You cannot remove your own admin access");
  }
}

module.exports = {
  assertNotSelfDeactivation,
  assertNotSelfAdminRemoval
};
