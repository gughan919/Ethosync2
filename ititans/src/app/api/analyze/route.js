import { pipeline, env } from '@xenova/transformers';
import { NextResponse } from 'next/server';

// Configure environment for Next.js
env.allowLocalModels = false;
env.useBrowserCache = false;

// Singleton for extractor
class EmbeddingPipeline {
    static model = 'Xenova/all-MiniLM-L6-v2';
    static instance = null;

    static async getInstance() {
        if (this.instance === null) {
            this.instance = await pipeline('feature-extraction', this.model);
        }
        return this.instance;
    }
}

/**
 * REFINED SCENARIOS: High-descriptive impact sentences for BERT similarity.
 */
const SCENARIOS = [
    "A life-critical medical emergency requiring urgent delivery of insulin, organs, blood, or life-saving medicine to a hospital or patient in distress.",
    "Critical health and safety items like medical supplies, vaccines, doctor equipment, or essential healthcare tools required for safety.",
    "Vital goods for survival and livelihood including fresh food, clean water, or essential legal documents like a court summons or contract.",
    "Standard operational business items, retail parcels, office supplies, or commercial equipment for standard economic activity.",
    "Standard consumer goods, electronics, clothing, books, toys, and luxury items for convenience and comfort."
];

let scenarioEmbeddings = null;

export async function POST(req) {
    try {
        const { text } = await req.json();
        if (!text) return NextResponse.json({ error: 'Text is required' }, { status: 400 });

        const extractor = await EmbeddingPipeline.getInstance();

        if (!scenarioEmbeddings) {
            scenarioEmbeddings = await Promise.all(
                SCENARIOS.map(async (s) => {
                    const output = await extractor(s, { pooling: 'mean', normalize: true });
                    return Array.from(output.data);
                })
            );
        }

        const output = await extractor(text, { pooling: 'mean', normalize: true });
        const embedding = Array.from(output.data);

        return NextResponse.json({
            embedding,
            scenarioEmbeddings,
            model: EmbeddingPipeline.model
        });
    } catch (error) {
        console.error('Extraction Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
