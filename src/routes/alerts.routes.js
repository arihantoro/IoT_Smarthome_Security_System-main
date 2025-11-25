const express = require('express');
const router = express.Router();
const alertsController = require('../controllers/alerts.controller');

// GET all alerts
router.get('/', alertsController.getAllAlerts);

// GET alert by ID
router.get('/:id', alertsController.getAlertById);

// GET alerts within time range
// contoh: /alerts/range?timeStart=1&timeEnd=24
router.get('/range/time', alertsController.getAlertsWithinRange);

// POST create new alert
router.post('/', alertsController.createAlert);

// DELETE alert by ID
router.delete('/:id', alertsController.deleteAlert);

module.exports = router;
