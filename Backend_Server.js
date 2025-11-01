const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const axios = require('axios'); // To call n8n webhooks

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());

// --- 🛑 IMPORTANT: REPLACE WITH YOUR N8N WEBHOOK URLS ---
const N8N_USER_INFO_WEBHOOK = 'https://n8n.example.com/webhook/user-info';
const N8N_PAST_MED_RECORDS_WEBHOOK = 'https://n8n.example.com/webhook/pastmedrecords';
const N8N_VULNERABILITY_FOOD_WEBHOOK = 'https://n8n.example.com/webhook/vulnerabilityfood';
const N8N_PRECAUTIONS_WEBHOOK = 'https://n8n.example.com/webhook/precautions';
const N8N_CHAT_WEBHOOK = 'https://n8n.example.com/webhook/chat-automation';
// ---

// 1. User Info Webhook
app.post('/api/submit-user-info', async (req, res) => {
  const userInfo = req.body;
  console.log('Received user info:', userInfo);

  try {
    // Trigger the n8n webhook with the user's info
    const n8nResponse = await axios.post(N8N_USER_INFO_WEBHOOK, userInfo);

    // Assuming n8n returns data like { "healthId": "..." }
    const healthId = n8nResponse.data?.healthId || `mock-health-id-${Date.now()}`;
    console.log('n8n user-info response:', n8nResponse.data);

    // Send the health ID back to the frontend
    res.json({ success: true, healthId: healthId });
  } catch (error) {
    console.error('Error triggering user-info webhook:', error.message);
    // Send a mock ID even if n8n fails, so the app can continue
    res.status(500).json({
      success: false,
      message: 'Error contacting AI agent, using mock data.',
      healthId: `mock-health-id-error-${Date.now()}`
    });
  }
});

// 2. Medical History Webhook
app.post('/api/submit-medical-history', async (req, res) => {
  const medicalHistory = req.body;
  console.log('Received medical history:', medicalHistory);

  try {
    // 1. Trigger the past medical records webhook
    await axios.post(N8N_PAST_MED_RECORDS_WEBHOOK, medicalHistory);
    console.log('Triggered pastmedrecords webhook.');

    // 2. Trigger and get data from vulnerabilityfood webhook
    const foodResponse = await axios.post(N8N_VULNERABILITY_FOOD_WEBHOOK, medicalHistory);
    const vulnerableFoods = foodResponse.data?.vulnerableFoods || ['Mock: Peanuts', 'Mock: Shellfish'];
    console.log('Received vulnerable foods:', vulnerableFoods);

    // 3. Trigger and get data from precautions webhook
    const precautionsResponse = await axios.post(N8N_PRECAUTIONS_WEBHOOK, medicalHistory);
    const precautions = precautionsResponse.data?.precautions || ['Mock: Carry EpiPen', 'Mock: Read labels'];
    console.log('Received precautions:', precautions);

    // Send the fetched data back to the frontend
    res.json({
      success: true,
      vulnerableFoods: vulnerableFoods,
      precautions: precautions
    });
  } catch (error) {
    console.error('Error triggering medical webhooks:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error contacting AI agents, using mock data.',
      vulnerableFoods: ['Mock Error: Peanuts', 'Mock Error: Shellfish'],
      precautions: ['Mock Error: Carry EpiPen', 'Mock Error: Read labels']
    });
  }
});

// 3. Dashboard Chat Webhook
app.post('/api/chat', async (req, res) => {
  const { message, history, healthId } = req.body;
  console.log('Received chat message:', message);

  try {
    // Trigger the n8n chat automation webhook
    const chatResponse = await axios.post(N8N_CHAT_WEBHOOK, {
      message,
      history,
      healthId
    });

    // Assuming n8n returns a response like { "reply": "..." }
    const aiReply = chatResponse.data?.reply || 'This is a mock response from the AI agent.';
    console.log('Received AI reply:', aiReply);

    res.json({ success: true, reply: aiReply });
  } catch (error) {
    console.error('Error triggering chat webhook:', error.message);
    res.status(500).json({
      success: false,
      reply: 'Sorry, I am unable to connect to the AI agent right now.'
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running at http://localhost:${PORT}`);
});
