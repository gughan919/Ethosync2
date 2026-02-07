# 🚀 Quick Start Demo Guide

## Step 1: Get Your Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or use existing)
3. Enable these APIs:
   - **Maps JavaScript API**
   - **Places API**
   - **Maps Embed API**
4. Go to "Credentials" → "Create Credentials" → "API Key"
5. Copy your API key

## Step 2: Configure the Application

1. Open `.env.local` in the project root
2. Replace the empty value with your API key:
   ```
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSy...your_key_here
   ```
3. Save the file
4. Restart the dev server if it's already running

## Step 3: Test the Application

### Page 1: Shipper (http://localhost:3000/shipper)

Try these sample packages to see different priority levels:

**Critical Priority Examples:**
- Product: `Insulin Injection`
- Destination: `Massachusetts General Hospital, Boston`

- Product: `Emergency Medical Supplies`
- Destination: `Mount Sinai Hospital, New York`

**High Priority Examples:**
- Product: `Legal Court Documents`
- Destination: `Supreme Court, Washington DC`

- Product: `Fresh Organ Transport`
- Destination: `Mayo Clinic, Rochester`

**Medium Priority Examples:**
- Product: `Fresh Groceries`
- Destination: `123 Main Street, San Francisco`

- Product: `Perishable Food`
- Destination: `Central Park, New York`

**Standard/Low Priority Examples:**
- Product: `Electronics Package`
- Destination: `Times Square, New York`

- Product: `Clothing Order`
- Destination: `Golden Gate Bridge, San Francisco`

### Page 2: Carrier (http://localhost:3000/carrier)

1. View the **Carrier Insights** panel showing package statistics
2. Toggle between **Traditional View** (FIFO) and **Ethical View**
3. Notice how the order changes based on ethical scores
4. See the handling recommendations

### Page 3: Last-Mile (http://localhost:3000/last-mile)

1. Toggle **Ethical Mode** ON to see optimized grouping
2. View the **Before vs After Metrics**:
   - Trips Reduced
   - Distance Saved
   - Critical Packages Accelerated
3. Click on different route groups to highlight them on the map
4. See color-coded routes with numbered stops
5. Each route is assigned to a delivery partner

## 🎯 Demo Flow for Presentation

1. **Start at Shipper Page**
   - Add 5-7 packages with varying priorities
   - Point out the automatic ethical analysis
   - Highlight the "Why This Matters" section
   - Show the ethical scores and explanations

2. **Move to Carrier Page**
   - Show the insights dashboard
   - **Toggle between views** to demonstrate the difference
   - Explain how traditional FIFO doesn't consider ethics

3. **Finish at Last-Mile Page**
   - Turn ON Ethical Mode
   - **Show the metrics** - this is your "wow" moment
   - Click through different routes
   - Explain the grouping logic
   - Highlight that critical packages are in early routes

## 💡 Key Talking Points

- **Minimal Input, Maximum Intelligence**: Shippers only enter name and location
- **Transparent AI**: Every decision is explained
- **Real-World Impact**: Show the metrics proving efficiency gains
- **Ethical Constraints**: Critical packages are never delayed
- **Partner Integration**: Each route assigned to a delivery partner
- **Orchestro Alignment**: Decision intelligence framework in action

## 🎤 Final Pitch

"Traditional delivery systems use FIFO - first in, first out. But what if a life-saving insulin delivery is stuck behind a clothing order? EthoSync uses ethical AI to automatically prioritize packages based on human impact, while still optimizing for efficiency. The result? Faster critical deliveries, reduced costs, and alignment with human values."

---

**Pro Tip**: Have multiple browser tabs open showing all three pages simultaneously during your demo to show the complete workflow!
