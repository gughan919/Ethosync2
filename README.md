# EthoSync - Ethical-Aware Delivery Network

![EthoSync Banner](https://img.shields.io/badge/EthoSync-Ethical%20AI-blue?style=for-the-badge)

## 🎯 Project Objective

**Redesigning delivery workflows to align with human ethical values, not just operational efficiency.**

EthoSync enables automatic ethical inference, transparent prioritization, optimized grouping, and explainable last-mile delivery routes—fully aligned with Orchestro-style decision intelligence.

---

## ✨ Key Features

### 🟢 Page 1: Shipper Order & Ethical Analysis
- **Minimal Input Required**: Product name and destination
- **Google Maps Autocomplete**: Real-time location suggestions with coordinate capture
- **Automatic NLP + BERT Processing**:
  - Domain Classification (Medical, Emergency, Legal, Food, etc.)
  - HMRS (Human Moral Risk Score) - potential harm if delayed
  - CBS (Contextual Benefit Score) - benefit of early delivery
  - Final Ethical Score (0-100)
- **Explainable AI**: Clear reasoning for each priority assignment
- **Interactive Tooltips**: Educational content about ethical AI

### 🟡 Page 2: Carrier View & Package Labeling
- **Package Insights Dashboard**: Statistics on Critical/High/Medium packages
- **Handling Recommendations**: AI-suggested best practices
- **View Comparison Toggle**:
  - **Traditional View**: FIFO (First In, First Out) ordering
  - **Ethical View**: Sorted by ethical score
- **Visual Demonstration**: Shows how Orchestro changes decision-making

### 🔵 Page 3: Last-Mile Delivery & Route Optimization
- **Ethical Mode Toggle**: Switch between traditional and optimized routing
- **Distance-Based Grouping**:
  - Packages within 3-5 km grouped together
  - Max 4-6 packages per group
  - Critical packages never delayed
- **Partner Assignment**: One delivery partner per route
- **Google Maps Visualization**:
  - Custom dark theme styling
  - Color-coded routes
  - Interactive markers and polylines
- **Before/After Metrics**:
  - Total distance reduced
  - Trips saved
  - Critical deliveries accelerated

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ (Note: Next.js 14 is used for compatibility)
- npm or yarn
- Google Maps API Key

### Installation

1. **Clone the repository**:
   ```bash
   cd /path/to/EthoSync
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.local.example .env.local
   ```
   
   Edit `.env.local` and add your Google Maps API key:
   ```
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_actual_api_key_here
   ```

4. **Get a Google Maps API Key**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing
   - Enable these APIs:
     - Maps JavaScript API
     - Places API
     - Maps Embed API
   - Create credentials (API Key)
   - Copy the key to your `.env.local`

5. **Run the development server**:
   ```bash
   npm run dev
   ```

6. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

---

## 🏗️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: JavaScript
- **Styling**: Vanilla CSS with CSS Modules
- **Animations**: Framer Motion
- **Maps**: Google Maps JavaScript API
- **Icons**: Lucide React
- **Font**: Outfit (Google Fonts)

---

## 📁 Project Structure

```
EthoSync/
├── src/
│   ├── app/
│   │   ├── layout.js              # Root layout with StepTracker
│   │   ├── page.js                # Redirects to /shipper
│   │   ├── globals.css            # Global styles and design system
│   │   ├── shipper/
│   │   │   ├── page.js            # Shipper input & analysis
│   │   │   └── page.module.css
│   │   ├── carrier/
│   │   │   ├── page.js            # Carrier view & comparison
│   │   │   └── page.module.css
│   │   └── last-mile/
│   │       ├── page.js            # Route optimization & map
│   │       └── page.module.css
│   ├── components/
│   │   ├── StepTracker.js         # Progress indicator
│   │   ├── StepTracker.module.css
│   │   └── GooglePlacesAutocomplete.js
│   └── utils/
│       ├── ethicalAnalysis.js     # NLP/BERT simulation
│       └── routeOptimization.js   # Grouping & routing algorithms
├── .env.local.example
├── package.json
└── README.md
```

---

## 🧠 How It Works

### Ethical Analysis Engine

The system uses a simulated NLP + BERT model to analyze packages:

1. **Domain Classification**: Keyword matching to identify package type
2. **HMRS Calculation**: Scores potential human harm if delivery is delayed
3. **CBS Calculation**: Scores contextual benefits of early delivery
4. **Priority Assignment**: Combines HMRS + CBS into ethical score
5. **Explanation Generation**: Provides human-readable reasoning

### Route Optimization

The optimization engine uses:

1. **Haversine Formula**: Calculate distances between coordinates
2. **Ethical Sorting**: Prioritize high-score packages first
3. **Proximity Grouping**: Group packages within 5km radius
4. **Nearest Neighbor**: Optimize stop order within each group
5. **Constraint Handling**: Never delay critical packages

---

## 🎨 Design Philosophy

- **Glassmorphism**: Modern, premium aesthetic with backdrop blur
- **Dark Mode**: Reduces eye strain, looks professional
- **Gradient Accents**: Blue-to-violet gradients for visual interest
- **Micro-animations**: Smooth transitions and hover effects
- **Responsive**: Works on desktop and tablet devices

---

## 🏆 Why This Wins

✅ **Ethical AI**: Demonstrates human-value alignment  
✅ **Explainable Decisions**: Transparent reasoning for every choice  
✅ **Real-World Constraints**: Handles actual logistics challenges  
✅ **Partner-Level Optimization**: Practical implementation  
✅ **Visual Clarity**: Beautiful, intuitive interface  
✅ **Orchestro Alignment**: Decision intelligence framework  
✅ **Measurable Impact**: Before/after metrics prove value  

---

## 🎤 Pitch Line

> "We built an ethical-aware delivery network where shippers give minimal input, Orchestro infers human value, carriers act intelligently, and last-mile delivery is optimized without sacrificing ethics or efficiency."

---

## 📝 License

This project is created for educational and demonstration purposes.

---

## 🙏 Acknowledgments

- Google Maps Platform for mapping services
- Framer Motion for smooth animations
- Lucide for beautiful icons
- Next.js team for the amazing framework

---

**Built with ❤️ for ethical AI and human-centered design**
