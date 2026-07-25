// IMPORTANT: Relative endpoint /api/triage handled by local server.py to bypass all CORS and proxy issues!
const WEBHOOK_URL = '/api/triage';

document.getElementById('triage-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const symptoms = document.getElementById('symptoms').value;
    const submitBtn = document.getElementById('submit-btn');
    const resultCard = document.getElementById('result-card');
    
    // UI Loading State
    submitBtn.disabled = true;
    submitBtn.classList.add('loading');
    resultCard.classList.add('hidden');

    try {
        const response = await fetch(WEBHOOK_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ chatInput: symptoms })
        });

        if (!response.ok) {
            throw new Error('Network response was not ok');
        }

        const data = await response.json();
        
        // Extract data (n8n returns an array or object depending on configuration)
        // Adjust this depending on exactly how n8n returns the data, usually it's inside the first element if array.
        let result = Array.isArray(data) ? data[0] : data;
        
        // The Agent output might be nested inside 'output' or 'text'
        if (result.output) {
            result = typeof result.output === 'string' ? JSON.parse(result.output) : result.output;
        }

        displayResult(result);
    } catch (error) {
        console.error('Error:', error);
        alert(`We couldn't connect to the medical AI server right now.\n\nPlease try again in a few moments.`);
    } finally {
        submitBtn.disabled = false;
        submitBtn.classList.remove('loading');
    }
});

function displayResult(data) {
    // n8n often returns an array of items [ { ... } ]. If so, grab the first item!
    if (Array.isArray(data)) {
        data = data[0];
    }

    // n8n also often wraps the actual object in a "json" property
    if (data && data.json) {
        data = data.json;
    }
    
    const resultCard = document.getElementById('result-card');
    const categoryEl = document.getElementById('res-category');
    const urgencyEl = document.getElementById('res-urgency');
    const reasoningEl = document.getElementById('res-reasoning');

    // Check for both the raw AI output keys and the Google Sheets capitalized column names
    const category = data.triage_category || data['Triage Category'] || 'UNKNOWN';
    const urgency = data.urgency_score || data['Urgency Score'] || '-';
    const reasoning = data.reasoning || data['Reasoning'] || 'No reasoning provided.';
    const assignedDoctor = data.assigned_doctor || data['Assigned Doctor'] || 'Unassigned';

    categoryEl.innerText = category;
    urgencyEl.innerText = urgency;
    reasoningEl.innerText = reasoning;

    // Set Assigned Doctor directly
    const doctorEl = document.getElementById('res-doctor');
    if (doctorEl) {
        doctorEl.innerText = assignedDoctor;
    }

    // Style the category badge
    categoryEl.className = 'value badge';
    if (category === 'EMERGENCY') categoryEl.classList.add('emergency');
    else if (category === 'GENERAL') categoryEl.classList.add('general');
    else if (category === 'MENTAL_HEALTH') categoryEl.classList.add('mental');

    resultCard.classList.remove('hidden');
}
