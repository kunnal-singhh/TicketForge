const { User } = require('../models/User');

class UserRepository {
  async findByEmail(email) {
    const doc = await User.findOne({ email: email.toLowerCase().trim() });
    if (!doc) return null;
    return {
      id: doc._id.toString(),
      name: doc.name,
      email: doc.email,
      passwordHash: doc.passwordHash,
      role: doc.role,
      createdAt: doc.createdAt,
    };
  }

  async findById(id) {
    const doc = await User.findById(id);
    if (!doc) return null;
    return doc.toSafeObject();
  }

  async create({ name, email, passwordHash, role = 'USER' }) {
    const doc = await User.create({
      name,
      email: email.toLowerCase().trim(),
      passwordHash,
      role,
    });
    return doc.toSafeObject();
  }
}

module.exports = UserRepository;
