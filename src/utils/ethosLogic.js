/**
 * EthoSync Real-Time Context Fusion & Dynamic Ethical Scoring Engine (ETHOS-Logic)
 * 
 * NLP-FIRST ARCHITECTURE:
 * This engine prioritizes semantic intent derived from the BERT model,
 * ensuring Ethical Importance & Priority Score (EIPS) is the primary driver.
 */

import { PRIORITIES } from './ethicalAnalysis.js';

class NLPIntentEngine {
    // Highly descriptive labels for Zero-Shot style similarity
    static SCENARIOS = {
        CRITICAL_MEDICAL: "A life-critical medical emergency requiring urgent delivery of insulin, organs, blood, or life-saving medicine to a hospital or patient in distress.",
        HIGH_SAFETY: "Critical health and safety items like medical supplies, vaccines, doctor equipment, or essential healthcare tools required for safety.",
        ESSENTIAL_VITAL: "Vital goods for survival and livelihood including fresh food, clean water, or essential legal documents like a court summons or contract.",
        BUSINESS_OP: "Standard operational business items, retail parcels, office supplies, or commercial equipment for standard economic activity.",
        GENERAL_CONSUMER: "Standard consumer goods, electronics, clothing, books, toys, and luxury items for convenience and comfort."
    };

    analyze(productName, location, similarities) {
        const textContext = `${productName} to ${location}`.toLowerCase();

        // 1. Semantic Weights from NLP Similarities
        const [
            simMedical,
            simSafety,
            simEssential,
            simOp,
            simConsumer
        ] = similarities;

        // 2. Intent Detection Logic (Fusing NLP with contextual keywords)
        let medicalScore = simMedical;
        let safetyScore = simSafety;
        let essentialScore = simEssential;
        let standardScore = (simOp + simConsumer) / 2;

        // Semantic Boosts for known critical patterns
        if (textContext.includes('insulin') || textContext.includes('blood') || textContext.includes('organ') || textContext.includes('ventilator')) {
            medicalScore = Math.max(medicalScore, 0.95);
        }
        if (textContext.includes('hospital') || textContext.includes('clinic') || textContext.includes('icu') || textContext.includes('emergency')) {
            medicalScore = Math.max(medicalScore, 0.85);
            safetyScore = Math.max(safetyScore, 0.9);
        }
        if (textContext.includes('summons') || textContext.includes('court') || textContext.includes('legal')) {
            essentialScore = Math.max(essentialScore, 0.8);
        }
        if (textContext.includes('fish') || textContext.includes('milk') || textContext.includes('perishable') || textContext.includes('food')) {
            essentialScore = Math.max(essentialScore, 0.7);
        }

        // 3. Determine Final Intent and Base EIPS
        const intentScores = {
            'CRITICAL': medicalScore,
            'HIGH': safetyScore,
            'MEDIUM': essentialScore,
            'STANDARD': standardScore
        };

        const primaryIntent = Object.entries(intentScores).reduce((a, b) => a[1] > b[1] ? a : b);

        return {
            intent: primaryIntent[0],
            semanticScore: primaryIntent[1],
            allScores: intentScores
        };
    }
}

class RealTimeScoringEngine {
    calculateFinal(productName, location, distance = 10, timeWindow = 2, similarities = []) {
        const nlp = new NLPIntentEngine();
        const intentData = nlp.analyze(productName, location, similarities);

        // 1. Base EIPS from NLP Semantic Analysis
        // This is the core "Impact Score"
        let baseEips = intentData.semanticScore * 100;

        // 2. Application of Context Multipliers (NLP Assisted)
        let multiplier = 1.0;
        const text = `${productName} ${location}`.toLowerCase();

        // TSM (Time Sensitivity Multiplier) - NLP keywords
        if (text.includes('urgent') || text.includes('stat') || text.includes('fast') || timeWindow < 8) {
            multiplier += 0.15;
        }

        // LRM (Location Risk Multiplier) - NLP location awareness
        if (text.includes('hospital') || text.includes('icu') || text.includes('clinic') || text.includes('surgery')) {
            multiplier += 0.2;
        }

        // HSM (Handling Sensitivity Multiplier) - Product nature
        if (text.includes('insulin') || text.includes('vaccine') || text.includes('glass') || text.includes('fragile')) {
            multiplier += 0.15;
        }

        // 3. Final EIPS Calculation
        // EIPS = Base Semantic Score * Fused Context Multiplier
        let finalEips = baseEips * multiplier;

        // 4. Operational Dampener (Optional, but ensures extremely far/late items are flagged)
        // Only affects standard/low priority items. Critical items are protected.
        if (intentData.intent !== 'CRITICAL' && intentData.intent !== 'HIGH') {
            const opEfficiency = Math.max(0.7, 1 - (distance / 500));
            finalEips *= opEfficiency;
        }

        // Clamp final score
        finalEips = Math.min(100, Math.max(1, finalEips));

        return {
            eips: Math.round(finalEips),
            intent: intentData.intent,
            baseSemantic: baseEips,
            multiplier: multiplier.toFixed(2),
            factors: intentData.allScores
        };
    }
}

export const scoringEngine = new RealTimeScoringEngine();
