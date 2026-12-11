const express = require('express');
const router = express.Router();
const { chatWithAI, getStatus } = require('../controllers/aiController');

router.get('/status', getStatus);
router.post('/chat', chatWithAI);

module.exports = router;
