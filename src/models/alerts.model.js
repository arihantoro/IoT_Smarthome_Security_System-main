const pool = require('./db');

// === Create Table (kalau belum ada) ===
const createAlertsTable = async () => {
    const query = `
        CREATE TABLE IF NOT EXISTS alerts (
            id SERIAL PRIMARY KEY,
            timestamp TIMESTAMPTZ DEFAULT NOW(),
            motion_detected BOOLEAN NOT NULL,
            message TEXT
        );
    `;
    try {
        await pool.query(query);
        console.log("Alerts table ready");
    } catch (err) {
        console.error("Error creating alerts table:", err);
    }
};
createAlertsTable();

// === Get all alerts ===
const getAllAlerts = async () => {
    try {
        const result = await pool.query('SELECT * FROM alerts ORDER BY timestamp DESC LIMIT 20');
        return result.rows;
    } catch (err) {
        throw new Error(err);
    }
};

// === Get alert by ID ===
const getAlertById = async (id) => {
    try {
        const result = await pool.query('SELECT * FROM alerts WHERE id = $1', [id]);
        return result.rows[0];
    } catch (err) {
        throw new Error(err);
    }
};

// === Create new alert ===
const createAlert = async (data) => {
    const query = `
        INSERT INTO alerts (motion_detected, message)
        VALUES ($1, $2) RETURNING *;
    `;
    const values = [data.motion_detected, data.message];

    try {
        const result = await pool.query(query, values);
        return result.rows[0];
    } catch (err) {
        throw new Error(err);
    }
};

// === Delete alert by ID ===
const deleteAlert = async (id) => {
    try {
        const query = 'DELETE FROM alerts WHERE id = $1 RETURNING *;';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    } catch (err) {
        throw new Error(err);
    }
};

module.exports = {
    getAllAlerts,
    getAlertById,
    createAlert,
    deleteAlert
};
