
async function testBackend() {
    try {
        console.log("Testing POST /api/analyze...");
        const response = await fetch('http://localhost:3000/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: "Insulin Injection" })
        });

        if (!response.ok) {
            console.error(`Status: ${response.status} ${response.statusText}`);
            const text = await response.text();
            // Try to find the error message in Next.js error page
            const match = text.match(/<pre[^>]*>([\s\S]*?)<\/pre>/) || text.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
            if (match) {
                console.error("Error extracted:", match[1].replace(/<[^>]*>/g, '').substring(0, 500));
            } else {
                console.error("Response (first 500 chars):", text.substring(0, 500));
            }
        } else {
            const data = await response.json();
            console.log("Success!");
            // Check if embedding exists and has data
            if (data.embedding && Array.isArray(data.embedding)) {
                console.log("Embedding length:", data.embedding.length);
            } else {
                console.log("No embedding returned or invalid format");
            }
            console.log("Model:", data.model);
        }
    } catch (err) {
        console.error("Fetch error:", err.message);
    }
}

testBackend();
