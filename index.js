const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const Groq = require('groq-sdk');
const fs = require('fs');
const path = require('path');

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const dataset = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'dataset.json'), 'utf8'));

const PORT = process.env.PORT || 3000;

const STAGES = {
    PREGNANCY: ['Week 1–12', 'Week 13–24', 'Week 25–40'],
    BABY: ['0–3 months', '3–6 months', '6–12 months']
};

function getStage(input) {
    if (input.type === 'pregnancy') {
        const week = parseInt(input.week);
        if (isNaN(week)) return null;
        if (week >= 1 && week <= 12) return 'Week 1–12';
        if (week >= 13 && week <= 24) return 'Week 13–24';
        if (week >= 25 && week <= 40) return 'Week 25–40';
    } else if (input.type === 'baby') {
        const age = input.age;
        if (['0-3 months', '3-6 months', '6-12 months'].includes(age)) {
            // Normalize to match dataset keys if needed, but here they are mostly similar
            return age === '0-3 months' ? '0–3 months' : 
                   age === '3-6 months' ? '3–6 months' : 
                   age === '6-12 months' ? '6–12 months' : age;
        }
    }
    return null;
}

app.post('/guide', async (req, res) => {
    const { type, week, age } = req.body;
    const stage = getStage({ type, week, age });

    if (!stage) {
        return res.json("I don't know");
    }

    // Filter dataset for current stage
    const stageProducts = dataset.filter(p => p.stage === stage || p.stage === '0–12 months');

    if (stageProducts.length === 0) {
        return res.json("I don't know");
    }

    const prompt = `
    You are an AI assistant for Mumzworld helping mothers.
    Based on the stage: "${stage}", recommend 3-5 products from the provided dataset ONLY.
    
    Dataset for this stage:
    ${JSON.stringify(stageProducts, null, 2)}
    
    Task:
    1. Select 3-5 products from the list above.
    2. Provide a reason for each recommendation.
    3. Provide 2-3 care tips for this stage.
    4. Provide the response in English, and add a full Arabic translation at the end.
    
    Output Format (STRICT JSON ONLY):
    {
      "stage": "${stage}",
      "products": [
        {
          "name": "Product Name (MUST be in English)",
          "reason": "Why this is recommended for this stage (MUST be in English)"
        }
      ],
      "tips": ["Tip 1 in English", "Tip 2 in English"],
      "arabic_version": "A complete and natural Arabic translation of the stage name, recommended products with their reasons, and care tips. Ensure it is culturally appropriate and sounds natural."
    }
    
    Constraints:
    - ONLY use products from the provided JSON.
    - If you cannot find at least 3 products, use what is available.
    - The stage, products array, and tips array MUST be written entirely in English.
    - The arabic_version must be strictly in Modern Standard Arabic (العربية الفصحى). Do NOT use Urdu, Persian, or any other language that shares the Arabic script.
    - The arabic_version must be a single string containing the translated information in a readable format.
    - Return ONLY the JSON object. No preamble or postamble.
    `;

    try {
        const chatCompletion = await groq.chat.completions.create({
            messages: [
                { role: 'system', content: 'You are a helpful AI assistant that provides guidance for mothers in JSON format.' },
                { role: 'user', content: prompt }
            ],
            model: 'llama-3.3-70b-versatile',
            response_format: { type: 'json_object' }
        });

        let result = JSON.parse(chatCompletion.choices[0].message.content);
        res.json(result);
    } catch (error) {
        console.error('Error calling Groq:', error);
        res.status(500).json({ error: 'Failed to generate guide' });
    }
});

// Serve frontend in production
app.use(express.static(path.join(__dirname, 'frontend', 'dist')));

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'dist', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
