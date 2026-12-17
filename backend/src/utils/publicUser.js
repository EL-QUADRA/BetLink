function publicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone || "",
    isAdmin: !!row.is_admin,
    createdAt: row.created_at
  };
}

module.exports = publicUser;
