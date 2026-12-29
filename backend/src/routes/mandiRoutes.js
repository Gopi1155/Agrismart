const express = require('express');
const router = express.Router();
const { getMandiPrices, lookupPattaMandi } = require('../controllers/mandiController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getMandiPrices);
router.get('/patta-lookup', lookupPattaMandi);

module.exports = router;
