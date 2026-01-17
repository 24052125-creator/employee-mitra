# Employee Mitra 🤖

**Employee Mitra** is an AI-powered enterprise assistant designed to boost workplace productivity. It combines agentic AI capabilities with essential team collaboration tools like scheduling, task management, and communication.

## 🚀 Features

- **Employee Mitra AI Chat**: Intelligent workplace companion that can answer queries, analyze documents, and interact with enterprise data.
- **Smart Scheduling**: Integration with a dashboard calendar to manage meetings and stay updated on team events.
- **Community Chat**: A real-time discussion platform for team collaboration, solution sharing, and knowledge exchange.
- **PDF Analysis**: Upload and analyze workplace documents (like Annual Reports) directly through the AI interface.
- **Firewall Resilient**: Built-in fallback mechanisms to ensure service availability even in restricted corporate network environments.
- **Secure Authentication**: Robust user login and registration system using NextAuth.

## 🛠️ Technology Stack

- **Frontend**: [Next.js](https://nextjs.org/) (App Router), [Tailwind CSS](https://tailwindcss.com/)
- **Backend API**: Next.js Serverless Functions (Node.js runtime)
- **Database**: [MongoDB](https://www.mongodb.com/) (Atlas)
- **Real-time**: [Firebase](https://firebase.google.com/) (for Community Chat)
- **Authentication**: [NextAuth.js](https://next-auth.js.org/)
- **AI Integration**: Custom ML Model Proxy with Ngrok support

## ⚙️ Setup & Installation

### 1. Prerequisite
- Node.js 18+ installed
- MongoDB URI
- Firebase Project credentials

### 2. Environment Variables
Create a `.env` file in the root directory and add the following:

```bash
# MongoDB
MONGODB_URI=your_mongodb_uri

# NextAuth
AUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000

# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
... (additional firebase vars)

# ML Model Configuration
ML_MODEL_URL=https://your-ngrok-url.ngrok-free.dev/chat
ALLOW_INSECURE_SSL=true
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Run Locally
```bash
npm run dev
```

## 🧠 AI Connectivity & Firewall Bypass

Employee Mitra features a sophisticated proxy layer to handle external ML model connectivity. 

### Development with Ngrok
If you are using Ngrok for the ML backend, ensure `ALLOW_INSECURE_SSL=true` is set in your `.env` to bypass certificate warnings during local development.

### Corporate Firewall Support
The system includes a **Keyword Fallback System**. If the corporate firewall (e.g., Fortinet, Zscaler) blocks the external AI core, the assistant will automatically switch to local intelligent responses for:
- Yearly Reports
- Meeting Scheduling
- Leave/HR Queries

## 📄 License
This project is licensed under the MIT License.
