const express = require('express');
const router = express.Router();
const prescripcionController = require('../controllers/prescripcionController');

router.post('/calcular', prescripcionController.calcular);

module.exports = router;
