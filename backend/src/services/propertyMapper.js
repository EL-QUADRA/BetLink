function mapProperty(row, extras) {
  extras = extras || {};
  return {
    id: row.id,
    title: row.title,
    location: row.location_label,
    city: row.city,
    rent: Number(row.rent_etb),
    type: row.property_type,
    bedrooms: Number(row.bedrooms),
    bathrooms: Number(row.bathrooms),
    area: Number(row.area_sqm),
    description: row.description,
    status: row.status,
    featured: !!row.is_featured,
    ownerId: row.owner_id,
    ownerName: row.owner_name || extras.ownerName || null,
    ownerEmail: row.owner_email || extras.ownerEmail || null,
    ownerPhone: row.owner_phone || extras.ownerPhone || null,
    images: extras.images || [],
    amenities: extras.amenities || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

module.exports = {
  mapProperty
};
