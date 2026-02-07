
const { pipeline, env } = require('@xenova/transformers');

console.log("Starting stand-alone model test (CJS)...");

// Same config as route.js
env.allowLocalModels = true;
env.useBrowserCache = false;

async function test() {
    try {
        console.log("Loading pipeline...");
        const extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
        console.log("Pipeline loaded successfully!");

        const output = await extractor("Test sentence", { pooling: 'mean', normalize: true });
        console.log("Embedding generated:", output.data.length);
    } catch (err) {
        console.error("FATAL ERROR:", err);
    }
}

test();
