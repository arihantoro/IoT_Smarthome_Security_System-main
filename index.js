const express = require('express');
const mqtt = require('mqtt');
const app = express();
const port = 3000;
const http = require('http');
const server = http.createServer(app);
const path = require('path');
const { Server } = require("socket.io");
const io = new Server(server);
const routes = require('./src/routes');
const sensorModel = require('./src/models/sensors.model');
const alertModel = require('./src/models/alerts.model');
const alertService = require('./src/services/alerts.services');
// const axios = require('axios');   // <--- Tambahan buat request ke Blynk

// --- Konfigurasi Blynk ---
// const BLYNK_TOKEN = "ISI_DENGAN_TOKEN_BLYNK_KAMU";
// const BLYNK_URL = `https://blynk.cloud/external/api`;

// Set EJS as templating engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'public/'));

let sensorBuffer = [];

// Middleware
app.use(express.json());

// API Routes
app.use('/api', routes);

// MQTT setup
const mqttClient = mqtt.connect('mqtt://localhost:1883');
mqttClient.on('connect', () => {
    console.log('Connected to MQTT broker');

    mqttClient.subscribe('home/sensors/data');
    mqttClient.subscribe('home/security/alert');
});

// MQTT Message Handler
mqttClient.on('message', async (topic, message) => {
    const payloadStr = message.toString();
    console.log(`${topic} : ${payloadStr}`);

    if (topic === 'home/sensors/data') {
        const sensorData = convert_payload_str_to_obj(payloadStr);

        // kirim ke client (web) via socket.io
        io.emit('sensorData', sensorData);

        // simpan rata-rata ke DB
        save_avg_sensor_data(sensorData);

        // kirim ke Blynk
        // sendToBlynk(sensorData);
    }

    if (topic === 'home/security/alert') {
        const alertData = {
            type: "motion",
            message: payloadStr,
            created_at: new Date()
        };

        io.emit('alert', alertData);

        try {
            await alertModel.createAlert(alertData);
            console.log("Alert saved:", alertData);
        } catch (err) {
            console.error("Failed to save alert:", err);
        }

        // kirim alert juga ke Blynk
        // sendAlertToBlynk(alertData.message);
    }
});

// Routes
app.get('/', (req, res) => {
    res.status(200).send('Smart Home Security Server is Running...');
});

app.get('/graph', (req, res) => {
    res.sendFile(__dirname + '/public/graph.html');
});

app.get('/detail', async (req, res) => {
    try {
        const data = await sensorModel.getAllSensorData();
        const alerts = await alertService.getAllAlerts();
        res.render('detail', { data, alerts });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error retrieving data');
    }
});

// Socket.IO
io.on('connection', (socket) => {
    console.log('Client connected to Socket.IO');

    socket.on('checkBoxData', (checkBoxData) => {
        console.log(`Checkbox to MQTT: ${checkBoxData}`);
        mqttClient.publish('home/sensors/data', checkBoxData);
    });

    socket.on('searchTimeRange', async (searchTime) => {
        const returnData = await sensorModel.getSensorDataWithinRange(searchTime);
        socket.emit('recRange', returnData);
    });
});

// --- Helper Functions ---
function convert_payload_str_to_obj(payload_str) {
    try {
        const obj = JSON.parse(payload_str);

        return {
            pir: obj.pir !== undefined ? obj.pir : null,
            lpg: obj.lpg !== undefined ? parseFloat(obj.lpg) : null,
            co: obj.co !== undefined ? parseFloat(obj.co) : null,
            smoke: obj.smoke !== undefined ? parseFloat(obj.smoke) : null,
            temperature: obj.temperature !== undefined ? parseFloat(obj.temperature) : null,
            humidity: obj.humidity !== undefined ? parseFloat(obj.humidity) : null
        };
    } catch (err) {
        console.error("Invalid JSON payload:", payload_str);
        return {};
    }
}

async function save_avg_sensor_data(data) {
    sensorBuffer.push(data);

    if (sensorBuffer.length >= 5) {
        const avg = (key) =>
            sensorBuffer.reduce((sum, d) => sum + d[key], 0) / sensorBuffer.length;

        const dataObj = {
            lpg: avg('lpg').toFixed(2),
            co: avg('co').toFixed(2),
            smoke: avg('smoke').toFixed(2),
            temperature: avg('temperature').toFixed(2),
            humidity: avg('humidity').toFixed(2)
        };

        const returnData = await sensorModel.createSensorData(dataObj);
        console.log("Sensor data saved:", returnData);

        sensorBuffer = [];
    }
}

// --- Blynk Helper ---
// async function sendToBlynk(sensorData) {
//     try {
//         await axios.get(`${BLYNK_URL}/update?token=${BLYNK_TOKEN}&V0=${sensorData.lpg}`);
//         await axios.get(`${BLYNK_URL}/update?token=${BLYNK_TOKEN}&V1=${sensorData.co}`);
//         await axios.get(`${BLYNK_URL}/update?token=${BLYNK_TOKEN}&V2=${sensorData.smoke}`);
//         await axios.get(`${BLYNK_URL}/update?token=${BLYNK_TOKEN}&V3=${sensorData.temperature}`);
//         await axios.get(`${BLYNK_URL}/update?token=${BLYNK_TOKEN}&V4=${sensorData.humidity}`);

//         console.log("Data sent to Blynk:", sensorData);
//     } catch (err) {
//         console.error("Failed to send to Blynk:", err.message);
//     }
// }

// async function sendAlertToBlynk(message) {
//     try {
//         await axios.get(`${BLYNK_URL}/notify?token=${BLYNK_TOKEN}&message=${encodeURIComponent(message)}`);
//         console.log("Alert sent to Blynk:", message);
//     } catch (err) {
//         console.error("Failed to send alert to Blynk:", err.message);
//     }
// }

server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
