---
description: How to run and demo the EthoSync application
---

# Running EthoSync

## Prerequisites

1. Ensure you have a Google Maps API Key configured in `.env.local`
2. Make sure all dependencies are installed (`npm install`)

## Starting the Development Server

// turbo
```bash
npm run dev
```

The application will be available at http://localhost:3000

## Testing the Application

### Step 1: Add Packages (Shipper Page)

Navigate to http://localhost:3000/shipper and add sample packages:

**Critical Priority:**
- Product: "Insulin Injection"
- Destination: "Massachusetts General Hospital, Boston"

**High Priority:**
- Product: "Legal Court Documents"  
- Destination: "Supreme Court, Washington DC"

**Medium Priority:**
- Product: "Fresh Groceries"
- Destination: "123 Main Street, San Francisco"

### Step 2: View Carrier Insights

Navigate to http://localhost:3000/carrier

- Toggle between Traditional and Ethical views
- Observe how package ordering changes
- Review the insights dashboard

### Step 3: Optimize Routes

Navigate to http://localhost:3000/last-mile

- Enable Ethical Mode
- Review the Before/After metrics
- Click on different route groups
- Observe the map visualization

## Building for Production

```bash
npm run build
npm start
```

## Troubleshooting

### Google Maps Not Loading

1. Check `.env.local` has the API key
2. Verify the API key has the required APIs enabled:
   - Maps JavaScript API
   - Places API
   - Maps Embed API
3. Restart the development server after adding the key

### Port Already in Use

If port 3000 is busy:
```bash
npm run dev -- -p 3001
```

## Demo Presentation Tips

1. **Start with the problem**: Traditional FIFO doesn't consider human impact
2. **Show the solution**: Automatic ethical analysis
3. **Prove the value**: Before/after metrics
4. **Highlight innovation**: Orchestro-aligned decision intelligence

## Key Features to Demonstrate

- ✅ Minimal shipper input
- ✅ Automatic ethical inference
- ✅ Explainable AI decisions
- ✅ Visual comparison (Traditional vs Ethical)
- ✅ Route optimization with constraints
- ✅ Measurable impact metrics
