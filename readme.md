# AgroMate: Weather & Crop Advisor

> A smart, weather-driven crop recommendation and management system powered by advanced AI to optimize agricultural productivity and protect soil health.

AgroMate is a modern web application designed for farmers, agronomists, and home gardeners to make informed, data-driven agricultural decisions. By combining real-time weather data, soil analysis, spatial mapping, and generative AI models, AgroMate helps optimize crop yield, manage seasonal rotations, and diagnose plant health issues.

---

## 🌟 Key Features

### 1. Smart Crop Recommendation Engine
* **Precision Suggestions**: Recommends optimal crops tailored specifically to your regional soil type, pH, NPK levels, and microclimate.
* **Risk Avoidance**: Highlights worst-performing crops to prevent failure, crop-loss, or severe soil degradation.
* **Deep Agronomical Insights**: For every recommended crop, AgroMate details exact planting times, harvesting seasons, estimated yields, and comprehensive agronomical explanations.

### 2. Crop Comparison Dashboard
* **Side-by-Side Analysis**: Compare up to 3 crops simultaneously inside an interactive tabular matrix.
* **Key Metric Mapping**: Side-by-side comparison of estimated yields, optimal pH tolerance, minimum/maximum temperature requirements, water demand index, and harvest cycles.

### 3. Visual Crop Calendar & Seasonal Planning
* **Year-Round Scheduling**: Custom recommendations mapped to Spring, Summer, Autumn, and Winter.
* **Visual Timelines**: Displays clear planting and harvesting windows paired with high-quality crop visual identifiers.

### 4. Interactive Location & Mapping Setup
* **Precise Geospatial Search**: Integrated search bar and responsive custom-styled maps (Leaflet) to pin your exact field coordinates.
* **Microclimate Telemetry**: Pulls latitude, longitude, and active elevation parameters to deliver accurate climate forecasting.

### 5. Multi-Day Weather Trends
* **Climate Forecasting**: Monitors active temperature fluctuations, moisture, relative humidity, and overall climate stability indicators.
* **Advanced Charting**: Visualizes 7-day temperature trends with interactive Area charts (Recharts) to capture sudden frost or heatwave alerts.

### 6. Land Management & Soil Health Tracking
* **Persistent History Logging**: Keeps track of current and historical crop rotations synced directly to your secure user account.
* **Visual NPK/pH Chronological Line Charts**: Tracks fluctuations in Nitrogen (N), Phosphorus (P), Potassium (K), and pH levels across consecutive seasons.

### 7. AI Plant & Soil Health Detection
* **Real-Time Camera & Upload Options**: Diagnose plant diseases or abnormal leaf patterns using live webcam snaps or device file uploads.
* **Smart Analysis**: Instant diagnostic alerts with localized symptoms, severity assessments, and sustainable organic recovery recommendations.

### 8. Dedicated AI Agronomist Chatbot
* **Virtual Assistant overlay**: Converse with an expert virtual agronomist right from the dashboard.
* **Context-Aware Assistance**: Interprets recommendations, suggests companion planting combinations, and answers highly localized agricultural queries.

---

## 🛠️ Tech Stack & Architecture

* **Frontend Framework**: [React 19](https://react.dev/) & [TypeScript](https://www.typescriptlang.org/)
* **Build Tooling**: [Vite](https://vite.dev/)
* **Database & Auth**: [Firebase (Firestore & Authentication)](https://firebase.google.com/)
* **AI Model Integration**: [Gemini SDK (`@google/genai`)](https://www.npmjs.com/package/@google/genai)
* **Data Visualizations**: [Recharts](https://recharts.org/)
* **Interactive Maps**: [Leaflet](https://leafletjs.com/) & [React-Leaflet](https://react-leaflet.js.org/)
* **Animations**: [Motion](https://motion.dev/) (Framer Motion)
* **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)

---

## 📁 Project Structure

```text
├── .env.example                  # Template for required environment variables
├── firebase-blueprint.json       # Blueprint for Firestore database collections
├── firestore.rules               # Firestore security and validation rules
├── metadata.json                 # Core application configuration and permissions
├── package.json                  # Dependencies and execution scripts
├── src
│   ├── App.tsx                   # Main layout, router, and application dashboard
│   ├── components
│   │   ├── AIChatbot.tsx         # Responsive AI overlay agronomist chatbot
│   │   ├── AdminDashboard.tsx    # Management, rotation logs, and history tracking
│   │   ├── Auth.tsx              # Secure Email/Password & Google Sign-In system
│   │   ├── Badge.tsx             # Semantic visual indicators (Success, Warning, Info)
│   │   ├── CameraCapture.tsx     # Device camera stream controller for health analysis
│   │   ├── Card.tsx              # Modern bento-grid styled containers
│   │   ├── DrivePicker.tsx       # Resource asset file picker
│   │   ├── SoilHealthTrends.tsx  # Dynamic Soil health tracking visualizations
│   │   └── WeatherRadar.tsx      # Integrated micro-weather visualizer
│   ├── firebase.ts               # Firebase App initialization and configurations
│   ├── index.css                 # Global stylesheets and custom Tailwind theme configurations
│   ├── main.tsx                  # React application entry-point
│   └── services
│       └── geminiService.ts      # LLM connection protocols, prompts, and schema validation
```

---

## ⚙️ Installation & Local Setup

### 📋 Prerequisites
Ensure you have the following installed locally on your system:
* [Node.js](https://nodejs.org/) (v18.0.0 or higher recommended)
* [npm](https://www.npmjs.com/) (v9.0.0 or higher)

### 🚀 Getting Started

1. **Clone the Repository**
   ```bash
   git clone <your-repository-url>
   cd react-example
   ```

2. **Install Project Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the root directory by copying the `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Open the `.env` file and input your active service credentials:
   ```env
   GEMINI_API_KEY="your_actual_gemini_api_key_here"
   APP_URL="http://localhost:3000"
   ```

4. **Add Your Firebase Configurations**
   Ensure you have a `firebase-applet-config.json` file in your root folder with your project's Firebase details:
   ```json
   {
     "apiKey": "your-api-key",
     "authDomain": "your-auth-domain",
     "projectId": "your-project-id",
     "storageBucket": "your-storage-bucket",
     "messagingSenderId": "your-sender-id",
     "appId": "your-app-id",
     "firestoreDatabaseId": "(default)"
   }
   ```

5. **Start Development Server**
   Launch the application in local environment (configured to bind automatically to port `3000`):
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your web browser to view the application.

6. **Build for Production**
   Compile the production-ready static assets:
   ```bash
   npm run build
   ```

---

## 🔒 Security & Data Integrity

* **Secured Firebase Rules**: Standard validation is enforced in `firestore.rules` preventing unauthorized user edits. All users are sandboxed, meaning logs, location pins, and NPK trends are completely private to individual authenticated profiles.
* **Server-Safe Secrets**: To avoid key exposure in public repository commits, API tokens are safely pulled exclusively from isolated environment configs.
