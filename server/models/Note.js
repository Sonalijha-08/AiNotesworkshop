const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
    title: {
        type: String,
        default: 'Untitled Note'
    },
    content: {
        type: String,
        default: ''
    },
    tags: [{
        type: String,
        trim: true
    }],
    category: {
        type: String,
        default: 'General'
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    isPublic: {
        type: Boolean,
        default: false
    },
    shareToken: {
        type: String,
        unique: true,
        sparse: true
    },
    aiMetadata: {
        summary: String,
        actionItems: [String],
        suggestedTitle: String
    },
    lastEdited: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

module.exports = mongoose.model('Note', noteSchema);
