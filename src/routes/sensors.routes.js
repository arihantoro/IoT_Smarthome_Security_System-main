const express = require('express');
const router = express.Router();
const sensorsController = require('../controllers/sensors.controller');

// GET all sensor data
router.get('/', sensorsController.getAllSensorData);

// GET sensor data by ID
router.get('/:id', sensorsController.getSensorDataById);

// GET sensor data within time range
// contoh: /sensors/range/time?timeStart=1&timeEnd=24
router.get('/range/time', sensorsController.getSensorDataWithinRange);

// POST create new sensor data
router.post('/', sensorsController.createSensorData);

// DELETE sensor data by ID
router.delete('/:id', sensorsController.deleteSensorData);

module.exports = router;
