# 🏛️ NagrikSeva AI — Civic Guardian
> **See a Problem? AI Handles the Rest.** An autonomous citizen-empowerment portal that transforms civic reporting into action using Gemini Vision and AI agents.

[![GCP Live Deploy](https://img.shields.io/badge/GCP_Hosting-Live-blue?style=for-the-badge&logo=google-cloud&logoColor=white)](https://nagrikseva-ai.web.app)
[![Vite](https://img.shields.io/badge/Vite-v8.1.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Gemini](https://img.shields.io/badge/Gemini_AI-1.5_Flash-4285F4?style=for-the-badge&logo=google-gemini&logoColor=white)](https://deepmind.google/technologies/gemini/)

### 🌐 Live Link: [https://nagrikseva-ai.web.app](https://nagrikseva-ai.web.app)

---

## 🌟 Overview

**NagrikSeva AI** simplifies civic issue reporting for citizens and automates triage for local authorities (like BBMP). Instead of filling out complex forms, citizens simply upload a photo of the issue. The autonomous Gemini-powered agent instantly:
1. **Analyzes the image** to extract the issue type, severity, and description.
2. **Detects duplicate reports** in the nearby area to prevent redundancy.
3. **Generates a formal complaint letter** addressed to the department.
4. **Calculates the societal and infrastructure impact index** for prioritizing action.

---

## 🚀 Key Features

*   **📸 AI-Powered Reporting:** Upload an image of any civic issue (pothole, garbage, leaking pipe) and let the AI agent auto-analyze and draft details in real-time.
*   **🗺️ Interactive Live Map:** View nearby reports plotted on a Leaflet-based dark map, with clustering, severity markers, and filtering (by category/status/severity).
*   **📊 Live Analytics Dashboard:** Real-time metrics showing report statistics, department performance charts, severity breakdowns, and AI-generated insights.
*   **🏆 Gamified Leaderboard:** Earn points for submitting valid reports (+10 pts) and verifying other citizens' issues (+5 pts). Level up and earn badges.
*   **📋 Issue Details & AI Chat:** View comprehensive timelines, verified records, and discuss resolutions with the integrated Gemini chat assistant for any specific issue.
*   **⚙️ Settings Control:** Manage your user profile, upload an avatar, and paste your own Gemini API key for running the agent on demand.

---

## 🛠️ Technology Stack

*   **Frontend:** Vanilla HTML5, CSS3 (variables, animations, glassmorphism, responsive grids), and JavaScript (ES Modules).
*   **Build Tool:** Vite (for fast module bunding and optimization).
*   **Mapping:** Leaflet.js with CartoDB dark tiles.
*   **AI Engine:** Google `@google/genai` (Gemini 1.5 Flash).
*   **Hosting & CDN:** GCP (Firebase Hosting).

---

## 🤖 AI Agent Architecture

The application runs a multi-tool autonomous agent loop using Gemini. The agent makes decisions by executing the following **10 tools**:

1.  `analyze_issue_image`: Vision analysis of the uploaded photo.
2.  `categorize_issue`: Department routing (e.g., Water & Sewage, Waste Management).
3.  `assess_severity`: Hazard level check (Critical, High, Medium, Low).
4.  `check_duplicates`: Geospatial comparison to merge similar reports.
5.  `generate_report`: Auto-drafting formal government notification.
6.  `calculate_community_impact`: Computes priority metrics.
7.  `get_nearby_issues`: Checks vicinity for active reports.
8.  `predict_hotspots`: Uses clustering to flag warning zones.
9.  `suggest_resolution`: Recommends actionable technical resolutions.
10. `get_statistics`: Compiles real-time dashboard trends.

---

## 🏃 Getting Started Locally

### Prerequisites
*   Node.js (v18+)
*   npm

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/nagrikseva-ai.git
   cd nagrikseva-ai
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173/](http://localhost:5173/) in your browser.

4. Add your **Gemini API Key**:
   *   Go to the **Settings** view in the web app.
   *   Paste your key in the API Key input and click **Save**.

---

## ☁️ Deployment on GCP (Firebase Hosting)

To deploy updates to Firebase Hosting:

1. Build the production package:
   ```bash
   npm run build
   ```
   This compiles optimized assets into the `dist/` directory.

2. Authenticate the Firebase CLI:
   ```bash
   firebase login
   ```

3. Deploy to the live website:
   ```bash
   firebase deploy --only hosting
   ```

---

## 📂 Project Structure

```
nagrikseva-ai/
├── firebase.json            # Firebase Hosting configuration
├── .firebaserc              # Firebase project settings
├── index.html               # Main HTML structure
├── package.json             # NPM dependencies & scripts
├── vite.config.js           # Vite development server settings
└── src/
    ├── main.js              # SPA Hash-based Router
    ├── styles/              # CSS Modules (variables, base, layouts, animations)
    ├── agent/               # Gemini AI agent loop, tools, and prompts
    ├── store/               # In-memory LocalStorage store & seed data
    ├── utils/               # Geolocation & math helper utilities
    ├── components/          # Reusable Toast & Header UI
    └── views/               # Page templates (Home, Report, Map, Dashboard, Detail, Leaderboard, Settings)
```

---

## 📜 License
Distributed under the MIT License. See `LICENSE` for more information.
