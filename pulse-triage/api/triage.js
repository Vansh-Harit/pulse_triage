module.exports = async (req, res) => {
    // Add CORS headers just in case it's called cross-origin
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Handle OPTIONS preflight requests
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    // Only allow POST requests
    if (req.method !== 'POST') {
        res.status(405).json({ error: 'Method not allowed' });
        return;
    }

    // Extract the user's input from the request body
    const { chatInput } = req.body || {};
    if (!chatInput) {
        res.status(400).json({ error: 'Missing chatInput in request body' });
        return;
    }

    // Fetch the secured webhook URL from Vercel Environment Variables
    const N8N_URL = process.env.N8N_WEBHOOK_URL;
    if (!N8N_URL) {
        console.error('CRITICAL ERROR: N8N_WEBHOOK_URL environment variable is not set!');
        res.status(500).json({ error: 'Server misconfiguration: Webhook URL is missing.' });
        return;
    }

    try {
        // Securely forward the request to the n8n backend
        const n8nResponse = await fetch(N8N_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chatInput })
        });

        if (!n8nResponse.ok) {
            const errorText = await n8nResponse.text();
            console.error(`n8n responded with error ${n8nResponse.status}: ${errorText}`);
            res.status(n8nResponse.status).json({ error: `n8n processing failed.` });
            return;
        }

        const data = await n8nResponse.json();
        // Return the exact data back to the frontend
        res.status(200).json(data);
    } catch (error) {
        console.error('Server fetch error:', error);
        res.status(500).json({ error: 'Internal server error.' });
    }
};
