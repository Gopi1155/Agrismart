const express = require('express');
const router = express.Router();
const { matchGovtSchemes } = require('../controllers/schemesController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/match', matchGovtSchemes);
router.get('/match', matchGovtSchemes);

module.exports = router;
