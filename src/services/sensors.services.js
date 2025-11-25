const sensorModel = require('../models/sensors.model');

// === Get all sensor data ===
exports.getAllSensorData = async () => {
    try {
        return await sensorModel.getAllSensorData();
    } catch (err) {
        throw new Error(err);
    }
};

// === Get sensor data by ID ===
exports.getSensorDataById = async (id) => {
    try {
        return await sensorModel.getSensorDataById(id);
    } catch (err) {
        throw new Error(err);
    }
};

// === Get sensor data within time range ===
exports.getSensorDataWithinRange = async (time) => {
    try {
        return await sensorModel.getSensorDataWithinRange(time);
    } catch (err) {
        throw new Error(err);
    }
};

// === Create new sensor data ===
exports.createSensorData = async (data) => {
    try {
        /** 
         * Data yang dikirim dari ESP8266/ESP32 via MQTT/REST API:
         * {
         *   lpg: <number>,
         *   co: <number>,
         *   smoke: <number>,
         *   temperature: <number>,
         *   humidity: <number>
         * }
         */
        return await sensorModel.createSensorData({
            lpg: data.lpg,
            co: data.co,
            smoke: data.smoke,
            temperature: data.temperature,
            humidity: data.humidity
        });
    } catch (err) {
        throw new Error(err);
    }
};

// === Delete sensor data by ID ===
exports.deleteSensorData = async (id) => {
    try {
        return await sensorModel.deleteSensorData(id);
    } catch (err) {
        throw new Error(err);
    }
};
