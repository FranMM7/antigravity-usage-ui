# Antigravity Usage Dashboard 🚀

A premium web-based dashboard to track your Antigravity model quota and usage in real-time.

## 🌟 Core Component
This dashboard is powered by the excellent **[antigravity-usage](https://github.com/skainguyen1412/antigravity-usage)** CLI tool created by **skainguyen1412**. 

### 🎗️ Honorable Mention
This project and the underlying CLI tool were inspired by **[ccusage](https://github.com/ryoppippi/ccusage)** by **ryoppippi**. We honor the original work that paved the way for tracking AI model quotas efficiently.

## 🛠️ How it Works
The dashboard uses a Node.js backend to bridge the CLI data to a React frontend:
1. **CLI**: Fetches data from your local IDE or Google Cloud.
2. **Backend**: An Express server executes the CLI and serves the JSON data.
3. **Frontend**: A React/Vite app with a glassmorphism design for a premium monitoring experience.

## 🚀 Getting Started
1. **Run the Backend**:
   ```bash
   node server.js
   ```
2. **Run the Dashboard**:
   ```bash
   npm run dev
   ```
3. Open **[http://localhost:5173](http://localhost:5173)** in your browser.

## 🔐 Authentication
The dashboard automatically detects your account through the `antigravity-usage` CLI. It connects to your active IDE session or uses the tokens from your last `antigravity-usage login`.
