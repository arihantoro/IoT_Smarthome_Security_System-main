const alertModel = require('../models/alerts.model');

// === Get all alerts ===
exports.getAllAlerts = async () => {
    try {
        return await alertModel.getAllAlerts();
    } catch (err) {
        throw new Error(err);
    }
};

// === Get alert by ID ===
exports.getAlertById = async (id) => {
    try {
        return await alertModel.getAlertById(id);
    } catch (err) {
        throw new Error(err);
    }
};

// === Create new alert (dari PIR sensor) ===
exports.createAlert = async (data) => {
    try {
        /** 
         * Data yang dikirim dari ESP8266/ESP32 (PIR):
         * {
         *   motion_detected: true/false,
         *   message: "Gerakan terdeteksi di ruang tamu"
         * }
         */
        return await alertModel.createAlert({
            motion_detected: data.motion_detected,
            message: data.message
        });
    } catch (err) {
        throw new Error(err);
    }
};

// === Delete alert by ID ===
exports.deleteAlert = async (id) => {
    try {
        return await alertModel.deleteAlert(id);
    } catch (err) {
        throw new Error(err);
    }
};
