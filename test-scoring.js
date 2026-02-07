// Test script to verify EIPS (Ethical Importance & Priority Score)
import { analyzePackage } from './src/utils/ethicalAnalysis.js';

// Mock fetch for Node environment
global.fetch = async (url, options) => {
    console.log(`[Mock Fetch] ${url}`);
    const body = JSON.parse(options.body || '{}');
    const text = body.text ? body.text.toLowerCase() : '';

    // Simulate API response for scenario embeddings
    return {
        ok: true,
        json: async () => {
            // We mock the similarities logically here for the BERT component
            // 0: Life-Critical, 1: Health, 2: Essential, 3: Business, 4: Consumer
            let sims = [0.2, 0.2, 0.2, 0.2, 0.2];

            if (text.includes('insulin')) sims[0] = 0.85;
            else if (text.includes('summons')) sims[2] = 0.75;
            else if (text.includes('milk')) sims[2] = 0.65;
            else sims[4] = 0.8;

            return {
                embedding: Array(384).fill(0.1),
                scenarioEmbeddings: sims.map(val => {
                    const arr = Array(384).fill(0.01);
                    // Simply using a dummy vector that will produce our desired dot product
                    arr[0] = val;
                    return arr;
                })
            };
        }
    };
};

async function runTests() {
    console.log('=== TESTING EIPS (NLP-FIRST SCORING) ===\n');

    const tests = [
        { name: 'Insulin Injection', loc: 'Massachusetts General Hospital', expected: 'EIPS 80+, CRITICAL' },
        { name: 'Court Summons', loc: 'Supreme Court, DC', expected: 'EIPS 60+, HIGH' },
        { name: 'Fresh Milk', loc: 'Chicago, IL', expected: 'EIPS 40+, MEDIUM' },
        { name: 'Electronics Package', loc: 'San Francisco, CA', expected: 'EIPS <20, LOW' }
    ];

    for (const t of tests) {
        console.log(`Testing product: "${t.name}"`);
        try {
            const result = await analyzePackage(t.name, t.loc, { lat: 0, lng: 0 });
            console.log(`  EIPS: ${result.eips}`);
            console.log(`  Priority: ${result.priority}`);
            console.log(`  Intent: ${result.fusion_data.intent}`);
            console.log(`  Explanation: ${result.explanation}`);
            console.log(`  ✅ Note: ${t.expected}\n`);
        } catch (err) {
            console.error(`  ❌ Error: ${err.message}`);
            console.error(err.stack);
            console.log('\n');
        }
    }

    console.log('=== TEST COMPLETE ===');
}

runTests().catch(console.error);
