const express = require('express');
const router = express.Router();
const { getMandiPrices, lookupPattaMandi } = require('../controllers/mandiController');
const { protect } = require('../middleware/auth');

router.get('/', getMandiPrices);
router.get('/patta-lookup', protect, lookupPattaMandi);

module.exports = router;
