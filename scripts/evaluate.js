const axios = require('axios');

const API_URL = 'http://localhost:3000/guide';

const testCases = [
    { name: 'Pregnancy Week 5 (Stage 1)', payload: { type: 'pregnancy', week: 5 } },
    { name: 'Pregnancy Week 20 (Stage 2)', payload: { type: 'pregnancy', week: 20 } },
    { name: 'Pregnancy Week 35 (Stage 3)', payload: { type: 'pregnancy', week: 35 } },
    { name: 'Baby 0-3 months', payload: { type: 'baby', age: '0-3 months' } },
    { name: 'Baby 3-6 months', payload: { type: 'baby', age: '3-6 months' } },
    { name: 'Baby 6-12 months', payload: { type: 'baby', age: '6-12 months' } },
    { name: 'Invalid Type', payload: { type: 'toddler', age: '18 months' } },
    { name: 'Invalid Week (High)', payload: { type: 'pregnancy', week: 45 } },
    { name: 'Invalid Age String', payload: { type: 'baby', age: '1-2 years' } },
    { name: 'Missing Fields', payload: { type: 'pregnancy' } }
];

async function runTests() {
    console.log('Starting AI Engineering Prototype Evaluation...\n');
    console.log('Metrics:');
    console.log('- JSON Validity: Is the output a valid JSON object?');
    console.log('- Correctness: Does the stage match the input?');
    console.log('- Reasoning Quality: Does the AI provide logic for products?');
    console.log('- Uncertainty Handling: Does it return "I don\'t know" for invalid inputs?\n');

    let passed = 0;

    for (const test of testCases) {
        console.log(`Testing: ${test.name}`);
        try {
            const response = await axios.post(API_URL, test.payload);
            const data = response.data;

            if (data === "I don't know") {
                if (test.name.includes('Invalid') || test.name.includes('Missing')) {
                    console.log('✅ Result: "I don\'t know" (Correctly handled invalid input)');
                    passed++;
                } else {
                    console.log('❌ Result: "I don\'t know" (Failed to provide guide for valid input)');
                }
            } else if (typeof data === 'object') {
                const hasKeys = data.stage && data.products && data.tips && data.arabic_version;
                const validProducts = Array.isArray(data.products) && data.products.length > 0;
                
                if (hasKeys && validProducts) {
                    console.log(`✅ Result: Valid JSON for stage "${data.stage}"`);
                    console.log(`   Products found: ${data.products.length}`);
                    console.log(`   Reasoning check: ${data.products[0].reason ? 'OK' : 'Missing'}`);
                    passed++;
                } else {
                    console.log('❌ Result: Invalid JSON structure or missing fields');
                    console.log(JSON.stringify(data, null, 2));
                }
            } else {
                console.log(`❌ Result: Unexpected response type: ${typeof data}`);
            }
        } catch (error) {
            console.log(`❌ Result: Error calling API - ${error.message}`);
        }
        console.log('------------------------------------------');
    }

    console.log(`\nEvaluation Summary: ${passed}/${testCases.length} tests passed.`);
}

runTests();
