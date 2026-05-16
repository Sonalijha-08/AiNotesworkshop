const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Note = require('../models/Note');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Create Note
router.post('/', auth, async (req, res) => {
    try {
        const { title, content, tags, category } = req.body;
        const note = new Note({
            title,
            content,
            tags,
            category,
            owner: req.user.id
        });
        await note.save();
        res.status(201).json(note);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get All Notes for User
router.get('/', auth, async (req, res) => {
    try {
        const notes = await Note.find({ owner: req.user.id }).sort({ updatedAt: -1 });
        res.json(notes);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get Single Note
router.get('/:id', auth, async (req, res) => {
    try {
        const note = await Note.findOne({ _id: req.params.id, owner: req.user.id });
        if (!note) return res.status(404).json({ message: 'Note not found' });
        res.json(note);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update Note
router.put('/:id', auth, async (req, res) => {
    try {
        const { title, content, tags, category, isPublic } = req.body;
        const note = await Note.findOneAndUpdate(
            { _id: req.params.id, owner: req.user.id },
            { title, content, tags, category, isPublic, lastEdited: Date.now() },
            { new: true }
        );
        if (!note) return res.status(404).json({ message: 'Note not found' });
        res.json(note);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Delete Note
router.delete('/:id', auth, async (req, res) => {
    try {
        const note = await Note.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
        if (!note) return res.status(404).json({ message: 'Note not found' });
        res.json({ message: 'Note deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Generate AI Summary & Action Items
router.post('/:id/ai', auth, async (req, res) => {
    try {
        const note = await Note.findOne({ _id: req.params.id, owner: req.user.id });
        if (!note) return res.status(404).json({ message: 'Note not found' });

        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
             // Mock AI response if key is missing
             note.aiMetadata = {
                summary: "This is a mock summary because no API key was provided.",
                actionItems: ["Item 1 (Mock)", "Item 2 (Mock)"],
                suggestedTitle: note.title + " (AI Suggested)"
            };
            await note.save();
            return res.json(note);
        }

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const prompt = `Analyze the following note content and provide:
        1. A concise summary.
        2. A list of action items.
        3. A suggested catchy title.
        
        Content: ${note.content}
        
        Format the response as JSON with keys: summary, actionItems (array), suggestedTitle.`;

        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" }
        });
        const response = await result.response;
        const text = response.text();
        
        // Parse JSON
        const aiData = JSON.parse(text);

        note.aiMetadata = aiData;
        await note.save();

        res.json(note);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'AI generation failed', error: err.message });
    }
});

// Public Share Page (No Auth)
router.get('/public/:id', async (req, res) => {
    try {
        const note = await Note.findById(req.params.id).populate('owner', 'name');
        if (!note || !note.isPublic) return res.status(404).json({ message: 'Note not found or private' });
        res.json(note);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
