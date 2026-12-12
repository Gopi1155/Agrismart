const express = require('express');
const router = express.Router();
const { getStates, getDistricts, getMandals, getVillages, getAllIndiaLocations } = require('../controllers/locationController');

router.get('/states', getStates);
router.get('/districts', getDistricts);
router.get('/mandals', getMandals);
router.get('/villages', getVillages);
router.get('/all-india', getAllIndiaLocations);

module.exports = router;
