const mongoose = require('mongoose');

const newsArticleSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
    },
    content: {
        type: String,
        required: [true, 'Content is required'],
    },
    category: {
        type: String,
        required: [true, 'Category is required'],
        trim: true,
        index: true, // Indexing category allows O(log N) query filtering by category
    },
    tags: {
        type: [String],
        default: [],
    },
    timestamp: {
        type: Date,
        default: Date.now,
        index: true, // Indexing timestamp speeds up chrono retrieval and time-window operations
    },
    source: {
        type: String,
        required: [true, 'Source is required'],
        trim: true,
    },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});

// Compound index to optimize window-based queries filtering by category in descending order of time
newsArticleSchema.index({ category: 1, timestamp: -1 });

const NewsArticle = mongoose.model('NewsArticle', newsArticleSchema);

module.exports = NewsArticle;
