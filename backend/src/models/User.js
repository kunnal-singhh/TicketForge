const mongoose = require('mongoose');

const ROLES = ['USER', 'ADMIN'];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ROLES,
      default: 'USER',
      required: true,
    },
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.methods.toSafeObject = function toSafeObject() {
  const populatedTenant =
    this.tenantId && typeof this.tenantId === 'object' && this.tenantId._id;

  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    role: this.role,
    tenantId: populatedTenant
      ? this.tenantId._id.toString()
      : this.tenantId
      ? this.tenantId.toString()
      : null,
    ...(populatedTenant
      ? {
          tenantSlug: this.tenantId.slug,
          tenantName: this.tenantId.name,
        }
      : {}),
    createdAt: this.createdAt,
  };
};

const User = mongoose.model('User', userSchema);

module.exports = { User, ROLES };
