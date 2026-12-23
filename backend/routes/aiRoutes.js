const express = require('express');
const aiController = require('../controllers/aiController');

const router = express.Router();

router.post('/generate', aiController.generate);
router.post('/fix', aiController.fix);

module.exports = router;
