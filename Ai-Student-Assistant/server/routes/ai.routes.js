const express = require('express');
const router = express.Router();
const aiController = require('../controllers/ai.controller');

// POST /api/ai/generate - Generate AI response
router.post('/generate', aiController.generateResponse);

module.exports = router;
