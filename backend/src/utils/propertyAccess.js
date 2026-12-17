/**
 * Visibility rules for property detail access.
 * - active / rented: visible to everyone
 * - hidden: only the owner or an admin
 */
function canViewProperty(property, viewer) {
  if (!property) return false;
  if (property.status !== "hidden") return true;
  if (!viewer) return false;
  if (viewer.isAdmin) return true;
  return Number(viewer.id) === Number(property.ownerId);
}

module.exports = {
  canViewProperty
};
