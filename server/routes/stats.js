const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Note = require('../models/Note');

router.get('/', auth, async (req, res) => {
    try {
        const userId = req.user.id;
        
        const totalNotes = await Note.countDocuments({ owner: userId });
        
        const recentNotes = await Note.find({ owner: userId })
            .sort({ updatedAt: -1 })
            .limit(5);
            
        const allNotes = await Note.find({ owner: userId });
        
        // Tags usage
        const tagCounts = {};
        allNotes.forEach(note => {
            note.tags.forEach(tag => {
                tagCounts[tag] = (tagCounts[tag] || 0) + 1;
            });
        });
        
        const mostUsedTags = Object.entries(tagCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([name, count]) => ({ name, count }));

        // AI Usage statistics
        const aiUsedNotes = allNotes.filter(n => n.aiMetadata && n.aiMetadata.summary).length;

        // Weekly activity (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        
const mongoose = require('mongoose');
        
        const weeklyActivity = await Note.aggregate([
            {
                $match: {
                    owner: new mongoose.Types.ObjectId(userId),
                    updatedAt: { $gte: sevenDaysAgo }
                }
            },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$updatedAt" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        res.json({
            totalNotes,
            recentNotes,
            mostUsedTags,
            aiUsage: {
                total: totalNotes,
                aiGenerated: aiUsedNotes
            },
            weeklyActivity
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
