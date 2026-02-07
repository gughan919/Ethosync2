/**
 * EthoSync Ethical Importance & Priority Score (EIPS) Engine
 * Integrated with NLP-First ETHOS-Logic Fusion
 */

import { scoringEngine } from './ethosLogic.js';

export const PRIORITIES = {
    CRITICAL: 'Critical',
    HIGH: 'High',
    MEDIUM: 'Medium',
    STANDARD: 'Standard',
    LOW: 'Low',
};

const ARCHETYPE_NAMES = [
    "Life-Critical Impact",
    "Health & Safety Impact",
    "Economic / Livelihood Impact",
    "Operational / Business Impact",
    "Low / Convenience Impact"
];

const ARCHETYPE_TO_DOMAIN = {
    "Life-Critical Impact": "Medical / Life-Saving",
    "Health & Safety Impact": "Health & Safety",
    "Economic / Livelihood Impact": "Economic / Essential",
    "Operational / Business Impact": "Operational",
    "Low / Convenience Impact": "General / Convenience"
};

function cosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB) return 0;
    return vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
}

const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

/**
 * Main analysis function - Processes through BERT + ETHOS-Logic Fusion
 */
export async function analyzePackage(productName, location, coordinates) {
    try {
        // 1. Get Semantic Context via Local BERT
        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: productName })
        });

        if (!response.ok) throw new Error('Failed to fetch embeddings');
        const data = await response.json();

        let similarities;
        if (data.simulated) {
            console.info('[EthoSync] Using High-Fidelity Ethical Simulation (BERT Unavailable)');
            similarities = data.scores;
        } else {
            const { embedding, scenarioEmbeddings } = data;
            // 2. Initial Archetype Similarity
            similarities = scenarioEmbeddings.map(sEmbed => cosineSimilarity(embedding, sEmbed));
        }

        // 3. FUSE context using the new NLP-First Scoring Engine
        const fusionResult = scoringEngine.calculateFinal(
            productName,
            location,
            10, // distance
            2,  // timeWindow
            similarities
        );

        const eips = fusionResult.eips;
        const priority = determinePriority(eips);

        // 4. Map best archetype for UI labeling
        const topArchetypeIndex = similarities.indexOf(Math.max(...similarities));
        const topArchetype = ARCHETYPE_NAMES[topArchetypeIndex];

        // 5. Generate Enhanced Explanation
        const explanation = generateNLPExplanation(fusionResult, productName, location, topArchetype);

        return {
            productName,
            location,
            coordinates,
            ethicalScore: eips,
            eips,
            priority,
            domain: ARCHETYPE_TO_DOMAIN[topArchetype],
            topArchetype,
            explanation,
            timestamp: new Date().toISOString(),
            // Mapping for UI components
            multipliers: { tsm: 1, lrm: 1, hsm: 1 }, // Legacy placeholders
            hmrs: Math.round(fusionResult.baseSemantic / 2),
            cbs: Math.round(eips / 2),
            fusion_data: fusionResult
        };
    } catch (error) {
        console.error('EIPS Analysis Error:', error);
        return fallbackAnalysis(productName, location, coordinates);
    }
}

function determinePriority(score) {
    if (score >= 80) return PRIORITIES.CRITICAL;
    if (score >= 60) return PRIORITIES.HIGH;
    if (score >= 40) return PRIORITIES.MEDIUM;
    if (score >= 20) return PRIORITIES.STANDARD;
    return PRIORITIES.LOW;
}

function generateNLPExplanation(result, product, location, type) {
    const multiplier = result.multiplier;
    const base = Math.round(result.baseSemantic);

    return `[NLP-ENGINE] ${product} has been semantically matched to "${type}" (Base Impact: ${base}). Ethical fusion applied a ${multiplier}x context boost for the final EIPS of ${result.eips}/100.`;
}

function fallbackAnalysis(productName, location, coordinates) {
    return {
        productName,
        location,
        coordinates,
        ethicalScore: 10,
        eips: 10,
        priority: PRIORITIES.LOW,
        domain: 'General',
        topArchetype: 'Low / Convenience Impact',
        explanation: 'Simplified analysis due to service unavailability.',
        timestamp: new Date().toISOString(),
        hmrs: 5,
        cbs: 5,
    };
}

export { ARCHETYPE_NAMES as DOMAINS };
