const express = require('express');
const { configureAlert, configureAlertSchema, getAlertStatus } = require('../controllers/alertController');
const validate = require('../middlewares/validate');

const router = express.Router();

router.post('/configure', validate(configureAlertSchema, 'body'), configureAlert);
router.get('/status', getAlertStatus);

module.exports = router;
