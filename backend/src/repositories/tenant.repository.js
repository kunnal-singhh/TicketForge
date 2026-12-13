const { Tenant } = require('../models/Tenant');

function toPlainTenant(doc) {
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    isActive: doc.isActive,
    createdAt: doc.createdAt,
  };
}

class TenantRepository {
  async findBySlug(slug) {
    const doc = await Tenant.findOne({ slug: slug.trim().toLowerCase() }).lean();
    return toPlainTenant(doc);
  }

  async findOrCreateBySlug({ slug = 'default', name }) {
    const normalizedSlug = slug.trim().toLowerCase();
    const displayName = (name && name.trim()) || (normalizedSlug === 'default' ? 'Default Workspace' : normalizedSlug);

    const doc = await Tenant.findOneAndUpdate(
      { slug: normalizedSlug },
      {
        $setOnInsert: {
          name: displayName,
          slug: normalizedSlug,
          isActive: true,
        },
      },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    return toPlainTenant(doc);
  }
}

module.exports = TenantRepository;
