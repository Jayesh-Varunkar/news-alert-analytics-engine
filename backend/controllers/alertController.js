const AlertRule = require('../models/AlertRule');
const NewsArticle = require('../models/NewsArticle');
const Joi = require('joi');
const AppError = require('../utils/appError');

const configureAlertSchema = Joi.object({
    category: Joi.string().trim().lowercase().valid('technology', 'finance', 'health', 'sports').required(),
    threshold: Joi.number().integer().min(1).required(),
    windowMinutes: Joi.number().integer().min(1).required()
});

const configureAlert = async (req, res, next) => {
    try {
        const { category, threshold, windowMinutes } = req.body;

        // Normalize category to standard capitalized case (e.g. 'Finance')
        const normalizedCategory = category.charAt(0).toUpperCase() + category.slice(1).toLowerCase();

        const rule = await AlertRule.findOneAndUpdate(
            { category: normalizedCategory },
            { threshold, windowMinutes },
            { upsert: true, new: true, runValidators: true }
        );

        res.status(200).json({
            status: 'success',
            message: 'Alert rule configured successfully',
            data: rule
        });
    } catch (err) {
        next(new AppError('Failed to configure alert rule', 500, 'DATABASE_ERROR', err.message));
    }
};

const getAlertStatus = async (req, res, next) => {
    try {
        const rules = await AlertRule.find({});
        const triggeredAlerts = [];

        for (const rule of rules) {
            const cutoffTime = new Date(Date.now() - rule.windowMinutes * 60 * 1000);

            // Normalize existing rule categories (supports legacy lowercase records)
            const normalizedCat = rule.category.charAt(0).toUpperCase() + rule.category.slice(1).toLowerCase();

            console.log(`[AlertCheck] Evaluating rule: category="${rule.category}" (normalized: "${normalizedCat}"), threshold=${rule.threshold}, window=${rule.windowMinutes}m, cutoff=${cutoffTime.toISOString()}`);

            const count = await NewsArticle.countDocuments({
                category: normalizedCat,
                timestamp: { $gte: cutoffTime }
            });

            console.log(`[AlertCheck] Found ${count} matching articles | Threshold met: ${count >= rule.threshold}`);

            if (count >= rule.threshold) {
                triggeredAlerts.push({
                    category: normalizedCat,
                    currentCount: count,
                    threshold: rule.threshold,
                    windowMinutes: rule.windowMinutes,
                    triggered: true
                });
            }
        }

        res.status(200).json({
            status: 'success',
            triggeredAlertsCount: triggeredAlerts.length,
            alertStatus: triggeredAlerts.length > 0 ? 'triggered' : 'clear',
            triggeredAlerts
        });
    } catch (err) {
        next(new AppError('Failed to check alert status', 500, 'DATABASE_ERROR', err.message));
    }
};

module.exports = {
    configureAlert,
    configureAlertSchema,
    getAlertStatus
};
