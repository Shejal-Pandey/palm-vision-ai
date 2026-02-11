<h1 align="center">🔮 PalmVisionAI</h1>

<img width="1727" height="996" alt="Screenshot 2026-02-11 at 12 41 39 AM" src="https://github.com/user-attachments/assets/3849f34d-26a0-48ae-81c8-cb7ad0f9d10f" />



<p align="center">
  <strong>AI-Powered Palmistry • Soul Bond Reading • Mystical Intelligence</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React"/>
  <img src="https://img.shields.io/badge/FastAPI-0.115-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI"/>
  <img src="https://img.shields.io/badge/Groq_AI-LLaMA_4-FF6B35?style=for-the-badge&logo=meta&logoColor=white" alt="Groq AI"/>
  <img src="https://img.shields.io/badge/Vite-6.1-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite"/>
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python"/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-green?style=flat-square" alt="License"/>
  <img src="https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square" alt="PRs Welcome"/>
  <img src="https://img.shields.io/badge/version-2.0.0-blue?style=flat-square" alt="Version"/>
</p>

<br/>

<p align="center">
  <em>An immersive, AI-powered palm reading experience that combines ancient palmistry wisdom with cutting-edge artificial intelligence. Get hyper-personalized readings about your personality, love life, career, health, and destiny — all from a scan of your palm.</em>
</p>

---

## ✨ What is PalmVisionAI?

PalmVisionAI is a **full-stack web application** that uses your device's camera to capture an image of your palm, validates it with AI, and delivers a stunning, deeply personalized palmistry reading powered by **Meta's LLaMA 4 Scout** model via the **Groq API**.

It's not just a palm reader — it's an **AI Oracle** that tells you about *who you are*, your hidden strengths, your love destiny, career potential, and the secrets written in the lines of your hand.

<br/>

## 🚀 Features

### 🔮 Solo Palm Reading
> *Your personal AI Oracle session*

| Feature | Description |
|---------|------------|
| 📸 **Live Palm Scanning** | Real-time camera capture with guided hand placement overlay |
| 🤖 **AI Palm Validation** | Ensures the captured image is actually a human palm before analysis |
| 🧬 **Deep Personality Reading** | Reveals personality traits, temperament, and hidden qualities |
| ❤️ **Love & Relationship Insights** | Romantic compatibility, soulmate timing, and emotional patterns |
| 💼 **Career & Financial Forecast** | Best career paths, leadership potential, and money tendencies |
| 🏥 **Health & Vitality Analysis** | Physical constitution, stress patterns, and wellness advice |
| 🔮 **Destiny & Future Predictions** | Life turning points, lucky periods, and life purpose |
| ✨ **Hidden Secrets & Gifts** | Psychic abilities, past life influences, and unique talents |

### 💕 Compatibility / Soul Bond Reading
> *Discover your cosmic connection with another person*

| Feature | Description |
|---------|------------|
| 👥 **Dual Palm Scanning** | Scan both palms sequentially with individual profiles |
| 💕 **Soul Bond Score** | Overall compatibility percentage with detailed explanation |
| 🔥 **Passion & Chemistry Analysis** | Physical and emotional chemistry revealed through palm lines |
| 🤝 **Trust & Communication** | How well you can communicate and build trust together |
| ✨ **Shared Destiny** | What fate holds for you as a pair |

### 🌐 Bilingual Support
> *Experience your reading in English or Hindi*

| Feature | Description |
|---------|------------|
| 🇬🇧 **English** | Full reading in English |
| 🇮🇳 **हिंदी** | Complete Hindi translation (Devanagari script) — switchable anytime after reading |

### 🤖 Oracle Chat
> *Ask follow-up questions to the AI Oracle*

After your reading, engage in a **conversational follow-up** with the Oracle. Ask about specific areas — love, career, a particular line on your palm — and get deeply personal answers that reference your original reading.

### 🎨 Premium UI/UX

| Feature | Description |
|---------|------------|
| 🌌 **Animated Starfield Background** | Dynamic cosmic particle system |
| 💎 **Liquid Glassmorphism** | Frosted glass UI elements with neon glow effects |
| 🎭 **Dual Theme Support** | Cosmic Dark & Mystic Ethereal themes |
| 🔊 **Text-to-Speech** | Listen to your reading with built-in voice synthesis |
| 📥 **PDF Download** | Save your reading as a beautifully formatted PDF |
| 📚 **Reading History** | All past readings saved locally in your browser |
| 📱 **Responsive Design** | Full mobile, tablet, and desktop support |

---

## 🏗️ Architecture

```
palm-vision-ai/
├── 🐍 backend/                   # Python FastAPI Server
│   ├── main.py                   # API routes & AI integration
│   ├── requirements.txt          # Python dependencies
│   └── .env                      # API keys (not committed)
│
├── ⚛️ frontend/                   # React + Vite Frontend
│   ├── src/
│   │   ├── App.jsx               # Main orchestrator component
│   │   ├── main.jsx              # React entry point
│   │   ├── index.css             # Global styles & design system
│   │   └── components/
│   │       ├── Background.jsx         # Animated starfield canvas
│   │       ├── Navbar.jsx             # Navigation with glassmorphism
│   │       ├── ModeSelector.jsx       # Solo / Compatibility mode picker
│   │       ├── ProgressStepper.jsx    # Step progress indicator
│   │       ├── UserInfoStep.jsx       # Name, age, DOB input
│   │       ├── GenderStep.jsx         # Gender selection
│   │       ├── CameraStep.jsx         # Camera capture with palm overlay
│   │       ├── ResultStep.jsx         # Reading display + language toggle
│   │       ├── CompatibilityReading.jsx  # Full compatibility flow
│   │       ├── OracleChat.jsx         # Follow-up chat with Oracle
│   │       ├── CosmicProfile.jsx      # User's cosmic profile card
│   │       ├── ReadingHistory.jsx     # Past readings & PDF export
│   │       └── ThemeSwitcher.jsx      # Theme toggle component
│   ├── package.json
│   └── vite.config.js
│
└── .venv/                        # Python virtual environment
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check — returns service status |
| `POST` | `/api/validate-palm` | AI validation — confirms image is a palm |
| `POST` | `/api/analyze-palm` | Full palm reading with personality insights |
| `POST` | `/api/compatibility-reading` | Dual-palm compatibility analysis |
| `POST` | `/api/oracle-chat` | Follow-up conversation with the Oracle |

---

## ⚡ Tech Stack

<table>
  <tr>
    <th>Layer</th>
    <th>Technology</th>
    <th>Purpose</th>
  </tr>
  <tr>
    <td><strong>Frontend</strong></td>
    <td>React 18, Vite 6, Framer Motion</td>
    <td>UI components, animations, state management</td>
  </tr>
  <tr>
    <td><strong>Styling</strong></td>
    <td>Custom CSS, Glassmorphism, CSS Variables</td>
    <td>Premium dark theme with neon accents</td>
  </tr>
  <tr>
    <td><strong>Backend</strong></td>
    <td>Python, FastAPI, Uvicorn</td>
    <td>REST API, request handling, CORS</td>
  </tr>
  <tr>
    <td><strong>AI Model</strong></td>
    <td>Meta LLaMA 4 Scout 17B (via Groq)</td>
    <td>Vision + language model for palm analysis</td>
  </tr>
  <tr>
    <td><strong>Camera</strong></td>
    <td>WebRTC / getUserMedia API</td>
    <td>Real-time camera access and capture</td>
  </tr>
  <tr>
    <td><strong>Voice</strong></td>
    <td>Web Speech Synthesis API</td>
    <td>Text-to-speech for readings</td>
  </tr>
</table>

---

## 🛠️ Installation & Setup

### Prerequisites

- **Node.js** ≥ 18.x
- **Python** ≥ 3.10
- **Groq API Key** — Get one free at [console.groq.com](https://console.groq.com)

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/Shejal-Pandey/palm-vision-ai.git
cd palm-vision-ai
```

### 2️⃣ Setup Backend

```bash
# Create and activate virtual environment
python3 -m venv .venv
source .venv/bin/activate        # macOS/Linux
# .venv\Scripts\activate         # Windows

# Install dependencies
cd backend
pip install -r requirements.txt
```

### 3️⃣ Configure API Key

Create a `.env` file inside the `backend/` directory:

```env
GROQ_API_KEY=your_groq_api_key_here
```

> 🔑 Get your free API key from [Groq Console](https://console.groq.com/keys)

### 4️⃣ Setup Frontend

```bash
cd ../frontend
npm install
```

### 5️⃣ Run the Application

**Terminal 1 — Backend:**
```bash
cd backend
source ../.venv/bin/activate
python main.py
```
> Backend runs at `http://localhost:8000`

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```
> Frontend runs at `http://localhost:5173`

### 6️⃣ Open the App

Navigate to **[http://localhost:5173](http://localhost:5173)** in your browser and begin your palm reading! 🔮

---

## 🖼️ Screenshots

<details>
<summary><strong>📸 Click to view screenshots</strong></summary>
<br/>

> **Mode Selection** — Choose between Solo Reading and Compatibility
>
> **Palm Scanning** — AI-validated camera capture with hand placement guide
>
> **Reading Results** — Deeply personal insights with language toggle
>
> **Compatibility** — Soul Bond score between two people
>
> **Oracle Chat** — Ask follow-up questions about your reading

</details>

---

## 🔐 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GROQ_API_KEY` | ✅ Yes | Your Groq API key for LLaMA 4 access |

---

## 🌟 How It Works

```mermaid
graph LR
    A[📸 Capture Palm] --> B[🤖 AI Validates Palm]
    B -->|Valid| C[🔮 Oracle Analyzes]
    B -->|Invalid| A
    C --> D[📜 Personal Reading]
    D --> E[🌐 Hindi Translation]
    D --> F[💬 Oracle Chat]
    D --> G[📥 Download PDF]
    D --> H[📚 Save to History]
```

1. **Capture** — Your device camera captures your palm with a guided overlay
2. **Validate** — AI confirms the image is actually a human palm (rejects faces, objects, etc.)
3. **Analyze** — The AI Oracle examines your palm lines, mounts, and features
4. **Personalize** — Your name, age, DOB, and gender are used for numerological depth
5. **Deliver** — A rich, multi-section reading about your personality, love, career, health, and destiny
6. **Interact** — Switch to Hindi, chat with the Oracle, download PDF, or save to history

---

## 🔧 Troubleshooting

| Issue | Solution |
|-------|----------|
| **Backend won't start** | Make sure virtual environment is activated: `source .venv/bin/activate` |
| **Port already in use** | Kill existing processes: `lsof -ti:8000 \| xargs kill -9` |
| **Camera not working** | Allow camera permissions in browser; use HTTPS in production |
| **"API key not configured"** | Ensure `.env` file exists in `backend/` with your `GROQ_API_KEY` |
| **Frontend can't reach backend** | Check Vite proxy config; both servers must be running |
| **Hindi translation not working** | Ensure backend is restarted after recent changes |

---

## 🤝 Contributing

Contributions are welcome! Here's how:

1. **Fork** the repository
2. **Create** your feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

---

## 📝 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **[Groq](https://groq.com/)** — Ultra-fast AI inference
- **[Meta LLaMA 4](https://ai.meta.com/llama/)** — Advanced vision-language model
- **[React](https://react.dev/)** — Frontend framework
- **[FastAPI](https://fastapi.tiangolo.com/)** — Python API framework
- **[Vite](https://vitejs.dev/)** — Next-gen frontend tooling

---

<p align="center">
  <strong>Built with 🔮 mystical energy and ⚡ modern AI</strong>
</p>

<p align="center">
  <sub>If you found this project interesting, please consider giving it a ⭐ star!</sub>
</p>
