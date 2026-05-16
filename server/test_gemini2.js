require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function test() {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const prompt = `Analyze the following note content and provide:
        1. A concise summary.
        2. A list of action items.
        3. A suggested catchy title.
        
        Content: This is a test note about learning React and Node.js. I need to complete the tutorial by tomorrow and practice building a small project.
        
        Format the response as JSON with keys: summary, actionItems (array), suggestedTitle.`;

        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" }
        });
        const response = await result.response;
        const text = response.text();
        console.log("Raw text length:", text.length);
        console.log("Raw text:", text);
        
        // Parse JSON
        const aiData = JSON.parse(text);
        console.log("Successfully parsed JSON:", Object.keys(aiData));
    } catch(e) {
        console.error("Error:", e);
    }
}
test();
