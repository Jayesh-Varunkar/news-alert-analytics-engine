const mongoose = require('mongoose');

const categorySummarySchema = new mongoose.Schema({
    category: {
        type: String,
        required: [true, 'Category is required'],
        unique: true, // Unique index makes query-and-upsert fast and prevents duplicate count summaries
        trim: true,
    },
    count: {
        type: Number,
        required: true,
        default: 0,
    },
    lastUpdated: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});

const CategorySummary = mongoose.model('CategorySummary', categorySummarySchema);

module.exports = CategorySummary;
