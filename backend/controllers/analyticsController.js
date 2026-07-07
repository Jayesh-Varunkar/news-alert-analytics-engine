const CategorySummary = require('../models/CategorySummary');
const AppError = require('../utils/appError');

const getAnalyticsSummary = async (req, res, next) => {
    try {
        const summaries = await CategorySummary.find({});
        const totalCount = summaries.reduce((sum, s) => sum + s.count, 0);

        const data = summaries.map(s => {
            const percentage = totalCount > 0 ? (s.count / totalCount) * 100 : 0;
            return {
                category: s.category,
                count: s.count,
                percentageShare: parseFloat(percentage.toFixed(2)),
                lastUpdated: s.lastUpdated
            };
        });

        res.status(200).json({
            status: 'success',
            totalCount,
            data
        });
    } catch (err) {
        next(new AppError('Failed to query analytics summaries', 500, 'DATABASE_ERROR', err.message));
    }
};

module.exports = {
    getAnalyticsSummary
};
