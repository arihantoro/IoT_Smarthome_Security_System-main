const pool = require('./db');

// === Create Table (kalau belum ada) ===
const createSensorDataTable = async () => {
    const query = `
        CREATE TABLE IF NOT EXISTS sensor_data (
            id SERIAL PRIMARY KEY,
            pir INT,
            lpg FLOAT,
            co FLOAT,
            smoke FLOAT,
            temperature FLOAT,
            humidity FLOAT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `;
    try {
        await pool.query(query);
        console.log("✅ sensor_data table ready");
    } catch (err) {
        console.error("❌ Error creating sensor_data table:", err);
    }
};
createSensorDataTable();

// === Get All Sensor Data ===
const getAllSensorData = async () => {
    try {
        const result = await pool.query('SELECT * FROM sensor_data ORDER BY created_at DESC LIMIT 20');
        return result.rows;
    } catch (err) {
        throw new Error(err);
    }
};

// === Get Sensor Data by ID ===
const getSensorDataById = async (id) => {
    try {
        const result = await pool.query('SELECT * FROM sensor_data WHERE id = $1', [id]);
        return result.rows[0];
    } catch (err) {
        throw new Error(err);
    }
};

// === Get Sensor Data Within Range ===
const getSensorDataWithinRange = async (time) => {
    try {
        const querySpecificTimeRange = `
            SELECT *
            FROM sensor_data
            WHERE created_at BETWEEN NOW() - INTERVAL '${time.timeEnd} hours' 
            AND NOW() - INTERVAL '${time.timeStart} hours'
            ORDER BY created_at DESC;
        `;
        const result = await pool.query(querySpecificTimeRange);
        return result.rows;
    } catch (err) {
        throw new Error(err);
    }
};

// === Create Sensor Data ===
const createSensorData = async (rawData) => {
    try {
        // Pastikan data yang masuk sudah JSON object
        const data = typeof rawData === "string" ? JSON.parse(rawData) : rawData;

        // Validasi agar tidak NaN/null
        const pir = Number.isFinite(Number(data.pir)) ? Number(data.pir) : 0;
        const lpg = Number.isFinite(parseFloat(data.lpg)) ? parseFloat(data.lpg) : 0;
        const co = Number.isFinite(parseFloat(data.co)) ? parseFloat(data.co) : 0;
        const smoke = Number.isFinite(parseFloat(data.smoke)) ? parseFloat(data.smoke) : 0;
        const temperature = Number.isFinite(parseFloat(data.temperature)) ? parseFloat(data.temperature) : 0;
        const humidity = Number.isFinite(parseFloat(data.humidity)) ? parseFloat(data.humidity) : 0;

        const query = `
            INSERT INTO sensor_data (pir, lpg, co, smoke, temperature, humidity)
            VALUES ($1, $2, $3, $4, $5, $6) RETURNING *;
        `;

        const values = [pir, lpg, co, smoke, temperature, humidity];

        const result = await pool.query(query, values);
        console.log("✅ Data berhasil disimpan:", result.rows[0]);
        return result.rows[0];
    } catch (err) {
        console.error("❌ Error saving sensor data:", err);
        throw new Error(err);
    }
};

// === Delete Sensor Data by ID ===
const deleteSensorData = async (id) => {
    try {
        const query = 'DELETE FROM sensor_data WHERE id = $1 RETURNING *;';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    } catch (err) {
        throw new Error(err);
    }
};

module.exports = {
    getAllSensorData,
    getSensorDataById,
    getSensorDataWithinRange,
    createSensorData,
    deleteSensorData
};
