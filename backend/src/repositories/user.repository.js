const { User } = require('../models/User');

class UserRepository {
  async findByEmail(email) {
    const doc = await User.findOne({ email: email.toLowerCase().trim() }).populate(
      'tenantId',
      'name slug'
    );
    if (!doc) return null;
    const safe = doc.toSafeObject();
    return {
      ...safe,
      passwordHash: doc.passwordHash,
    };
  }

  async findById(id) {
    const doc = await User.findById(id).populate('tenantId', 'name slug');
    if (!doc) return null;
    return doc.toSafeObject();
  }

  async create({ name, email, passwordHash, role = 'USER', tenantId }) {
    const doc = await User.create({
      name,
      email: email.toLowerCase().trim(),
      passwordHash,
      role,
      tenantId,
    });
    await doc.populate('tenantId', 'name slug');
    return doc.toSafeObject();
  }
}

module.exports = UserRepository;
