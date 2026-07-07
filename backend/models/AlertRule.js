const mongoose = require('mongoose');

const alertRuleSchema = new mongoose.Schema({
    category: {
        type: String,
        required: [true, 'Category is required'],
        trim: true,
        index: true, // Indexed to query rules configured for a category quickly when processing articles
    },
    threshold: {
        type: Number,
        required: [true, 'Threshold is required'],
        min: [1, 'Threshold must be at least 1'],
    },
    windowMinutes: {
        type: Number,
        required: [true, 'Window minutes is required'],
        min: [1, 'Window minutes must be at least 1'],
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});

const AlertRule = mongoose.model('AlertRule', alertRuleSchema);

module.exports = AlertRule;
