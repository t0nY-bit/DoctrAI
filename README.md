Agentic AI Web App

This project is a full-stack web application with a React frontend and a Node.js backend designed to integrate with n8n agentic AI workflows.

Project Structure

/
|-- backend/
|   |-- package.json
|   `-- server.js        # Node.js/Express backend
|-- frontend/
|   |-- package.json
|   |-- public/
|   |   `-- index.html     # HTML shell with Tailwind CSS
|   `-- src/
|       |-- App.jsx        # All React components in this one file
|       `-- index.js       # React entry point
|-- package.json           # Root package.json to run both servers
`-- README.md              # This file


How It Works

Frontend (React): The user interacts with the React app (running on http://localhost:3000).

Backend (Node.js): When the user submits a form, the React frontend sends the data to your Node.js backend (running on http://localhost:3001).

n8n Integration: Your backend server receives the data and is set up to trigger your n8n webhooks.

IMPORTANT: n8n Webhook Setup

You must edit the backend/server.js file and replace the placeholder n8n URLs with your actual webhook URLs.

Look for these constants at the top of backend/server.js:

const N8N_USER_INFO_WEBHOOK = '[https://n8n.example.com/webhook/user-info](https://n8n.example.com/webhook/user-info)';
const N8N_PAST_MED_RECORDS_WEBHOOK = '[https://n8n.example.com/webhook/pastmedrecords](https://n8n.example.com/webhook/pastmedrecords)';
const N8N_VULNERABILITY_FOOD_WEBHOOK = '[https://n8n.example.com/webhook/vulnerabilityfood](https://n8n.example.com/webhook/vulnerabilityfood)';
const N8N_PRECAUTIONS_WEBHOOK = '[https://n8n.example.com/webhook/precautions](https://n8n.example.com/webhook/precautions)';
const N8N_CHAT_WEBHOOK = '[https://n8n.example.com/webhook/chat-automation](https://n8n.example.com/webhook/chat-automation)';


Setup & Running the App

You will need Node.js installed.

1. Install Dependencies:

Install dependencies for all three package.json files (root, backend, and frontend).

# In the root project folder (installs 'concurrently')
npm install

# In the backend folder
cd backend
npm install

# In the frontend folder
cd ../frontend
npm install
cd ..


2. Run the App:

From the root project folder, run the following command. This will start both the backend server (port 3001) and the frontend React app (port 3000) at the same time.

npm start


Your app will be available at http://localhost:3000.
