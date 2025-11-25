const alertService = require('../services/alerts.services');

// === GET all alerts ===
exports.getAllAlerts = async (req, res) => {
    try {
        const data = await alertService.getAllAlerts();
        res.status(200).json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// === GET alert by ID ===
exports.getAlertById = async (req, res) => {
    const { id } = req.params;
    try {
        const data = await alertService.getAlertById(id);
        if (!data) {
            return res.status(404).json({ message: "Alert not found" });
        }
        res.status(200).json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// === GET alerts within range ===
exports.getAlertsWithinRange = async (req, res) => {
    const { timeStart, timeEnd } = req.query;
    try {
        const data = await alertService.getAlertsWithinRange({ timeStart, timeEnd });
        res.status(200).json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// === POST create new alert ===
exports.createAlert = async (req, res) => {
    const { alert } = req.body; // contoh: "Motion Detected" atau "No Motion"

    try {
        const newAlert = await alertService.createAlert({ alert });
        res.status(201).json(newAlert);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// === DELETE alert by ID ===
exports.deleteAlert = async (req, res) => {
    const { id } = req.params;
    try {
        const deleted = await alertService.deleteAlert(id);
        if (!deleted) {
            return res.status(404).json({ message: "Alert not found" });
        }
        res.status(200).json({ message: "Deleted successfully", deleted });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
