const sensorService = require('../services/sensors.services');

// === GET all sensor data ===
exports.getAllSensorData = async (req, res) => {
    try {
        const data = await sensorService.getAllSensorData();
        res.status(200).json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// === GET sensor data by ID ===
exports.getSensorDataById = async (req, res) => {
    const { id } = req.params;
    try {
        const data = await sensorService.getSensorDataById(id);
        if (!data) {
            return res.status(404).json({ message: "Sensor data not found" });
        }
        res.status(200).json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// === GET sensor data within range ===
exports.getSensorDataWithinRange = async (req, res) => {
    const { timeStart, timeEnd } = req.query;
    try {
        const data = await sensorService.getSensorDataWithinRange({ timeStart, timeEnd });
        res.status(200).json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// === POST create new sensor data ===
exports.createSensorData = async (req, res) => {
    const { lpg, co, smoke, temperature, humidity } = req.body;

    try {
        const newData = await sensorService.createSensorData({
            lpg,
            co,
            smoke,
            temperature,
            humidity
        });
        res.status(201).json(newData);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// === DELETE sensor data ===
exports.deleteSensorData = async (req, res) => {
    const { id } = req.params;
    try {
        const deleted = await sensorService.deleteSensorData(id);
        if (!deleted) {
            return res.status(404).json({ message: "Sensor data not found" });
        }
        res.status(200).json({ message: "Deleted successfully", deleted });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
