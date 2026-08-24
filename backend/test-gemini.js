require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
async function test() {
    try {
        const url = 'https://generativelanguage.googleapis.com/v1beta/models?key=' + process.env.GEMINI_API_KEY;
        const res = await fetch(url);
        const data = await res.json();
        console.log(data.models.map(m => m.name));
    } catch(e) {
        console.log('ERROR:', e.message);
    }
}
test();
