const express = require('express');
const validate = require('../middlewares/validate.middleware');
const { registerSchema, loginSchema } = require('../validators/auth.validator');

function createAuthRouter({ authController, authenticate }) {
  const router = express.Router();

  router.post('/register', validate(registerSchema), authController.register);
  router.post('/login', validate(loginSchema), authController.login);
  router.get('/me', authenticate, authController.me);

  return router;
}

module.exports = createAuthRouter;
