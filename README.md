<div align="center">
  <img src="./public/logo.svg" alt="TalkingAI Logo" width="120" />
</div>

# 🚀 TalkingAI

[![Next.js](https://img.shields.io/badge/Next.js-15+-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?style=flat&logo=react)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![Convex](https://img.shields.io/badge/Convex-Backend-orange?style=flat)](https://www.convex.dev/)
[![OpenAI](https://img.shields.io/badge/OpenAI-Integrated-412991?style=flat&logo=openai)](https://openai.com/)
[![AssemblyAI](https://img.shields.io/badge/AssemblyAI-Transcription-blue?style=flat)](https://www.assemblyai.com/)
[![StackAuth](https://img.shields.io/badge/StackAuth-Security-green?style=flat)](https://stackauth.com/)

> **Master your communication, language, and interview skills with AI-powered coaching, real-time transcriptions, and interactive sessions.**

TalkingAI is a comprehensive web and communication platform designed to help users prepare for interviews, master a new language, practice mindfulness, and get live feedback using advanced AI logic in real-time.

---

## ✨ Features & Walkthrough

We've designed TalkingAI to be beautifully intuitive. Below is a walkthrough of our core features:

### 1. Seamless Authentication
A secure and quick onboarding experience allows users to log in using GitHub, Google, or Email/Password powered by StackAuth.
<p align="center">
  <img src="docs/login.png" alt="Login Screen" width="800" style="border-radius: 8px; border: 1px solid #eaeaea;"/>
</p>

### 2. Interactive Workspace & Dashboard
Access personalized workspaces where you can jump straight into a **Lecture**, **Mock Interview**, **Q&A Prep**, **Language Skill** practice, or **Meditation**. Quickly resume from previous lectures and view personalized feedback right from your dashboard.
<p align="center">
  <img src="docs/dashboard.png" alt="Dashboard" width="800" style="border-radius: 8px; border: 1px solid #eaeaea;"/>
</p>

### 3. Customized AI Coaching Options
Tailor your session before it starts! Enter a topic of your choice and select an AI coaching expert that matches your learning style (e.g., Joanna, Sallie, or Matthew).
<p align="center">
  <img src="docs/setup-lecture.png" alt="Setup Lecture Modal" width="800" style="border-radius: 8px; border: 1px solid #eaeaea;"/>
</p>

### 4. Live Sessions with Real-time Transcription
Immerse yourself in active sessions where you talk over voice. Real-time transcription is provided side-by-side with an interactive chat section, mimicking a real video call environment. Feedback and notes wait for you at the end!
<p align="center">
  <img src="docs/active-session.png" alt="Active Session Experience" width="800" style="border-radius: 8px; border: 1px solid #eaeaea;"/>
</p>

---

## 🛠️ Tech Stack

- **Frontend:** Next.js (App Router), React 19, Tailwind CSS 4
- **UI Components:** Shadcn UI, Radix UI, Motion (Framer Motion)
- **Backend & Database:** Convex
- **Authentication:** Stackframe / Stack
- **AI & Integrations:**
  - **OpenAI:** Core conversational engine and coaching logic.
  - **AssemblyAI:** Real-time speech-to-text transcriptions.
- **Audio Handling:** `node-record-lpcm16`, `recordrtc`

---

## ⚡ Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) and `npm` installed on your machine.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/talkingai.git
   cd talkingai
   ```

2. **Install dependencies:**
   ```bash
   npm install
   # or yarn install / pnpm install
   ```

3. **Set up Environment Variables:**
   Rename `.env.example` to `.env.local` (or create a new `.env.local` file) and configure your API keys:
   ```env
   # Stack Auth
   NEXT_PUBLIC_STACK_PROJECT_ID=your_stack_id
   NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY=your_stack_client_key
   STACK_SECRET_SERVER_KEY=your_stack_server_key

   # Convex
   CONVEX_DEPLOYMENT=your_convex_deployment
   NEXT_PUBLIC_CONVEX_URL=your_convex_url

   # AI Integrations
   OPENAI_API_KEY=your_openai_api_key
   ASSEMBLYAI_API_KEY=your_assemblyai_api_key
   ```

4. **Run the Development Server:**
   ```bash
   npm run dev
   ```

5. **Open the Application:**
   Navigate to [http://localhost:3000](http://localhost:3000) in your web browser.

---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/your-username/talkingai/issues).

## 📝 License
This project is [MIT](LICENSE) licensed.
