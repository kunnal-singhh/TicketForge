const ApiError = require('../utils/ApiError');

function createAuthMiddleware({ tokenService, userRepository }) {
  return async (req, _res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new ApiError(401, 'Authentication required. No token provided.'));
      }

      const token = authHeader.slice(7).trim();
      if (!token) {
        return next(new ApiError(401, 'Authentication required. No token provided.'));
      }

      const decoded = tokenService.verify(token);
      const user = await userRepository.findById(decoded.sub);
      if (!user) {
        return next(new ApiError(401, 'User associated with token no longer exists.'));
      }

      const headerTenantId = req.headers['x-tenant-id'];
      if (headerTenantId && user.tenantId && String(headerTenantId).trim() !== user.tenantId) {
        return next(new ApiError(403, 'Forbidden. Cross-tenant access denied.'));
      }

      const headerTenantSlug = req.headers['x-tenant-slug'];
      if (
        headerTenantSlug &&
        user.tenantSlug &&
        String(headerTenantSlug).trim().toLowerCase() !== user.tenantSlug
      ) {
        return next(new ApiError(403, 'Forbidden. Cross-tenant access denied.'));
      }

      req.user = user;
      if (user.tenantId) {
        req.tenantId = user.tenantId;
      }
      return next();
    } catch (_err) {
      return next(new ApiError(401, 'Invalid or expired token.'));
    }
  };
}

function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, 'Forbidden. Insufficient permissions.'));
    }
    return next();
  };
}

module.exports = {
  createAuthMiddleware,
  requireRole,
};
