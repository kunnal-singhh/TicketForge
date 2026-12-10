const express = require('express');
const createAuthRouter = require('./auth.routes');
const createEventRouter = require('./event.routes');

function createApiRouter({ authController, eventController, authenticate }) {
  const router = express.Router();

  router.get('/health', (_req, res) => {
    res.status(200).json({ success: true, message: 'SpotLock API is healthy.' });
  });

  router.use('/auth', createAuthRouter({ authController, authenticate }));
  router.use('/events', createEventRouter({ eventController, authenticate }));

  return router;
}

module.exports = createApiRouter;
