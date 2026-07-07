const NewsArticle = require('../models/NewsArticle');
const Joi = require('joi');
const AppError = require('../utils/appError');

const getNewsSchema = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    category: Joi.string().trim().optional(),
    source: Joi.string().trim().optional()
});

const getNews = async (req, res, next) => {
    try {
        const { page, limit, category, source } = req.query;
        const filter = {};
        if (category) filter.category = category;
        if (source) filter.source = source;

        const skip = (page - 1) * limit;
        const total = await NewsArticle.countDocuments(filter);
        const articles = await NewsArticle.find(filter)
            .sort({ timestamp: -1 })
            .skip(skip)
            .limit(limit);

        res.status(200).json({
            status: 'success',
            data: articles,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (err) {
        next(new AppError('Failed to retrieve news articles', 500, 'DATABASE_ERROR', err.message));
    }
};

const getNewsSources = async (req, res, next) => {
    try {
        const sources = await NewsArticle.distinct('source');
        res.status(200).json({
            status: 'success',
            data: sources.filter(Boolean)
        });
    } catch (err) {
        next(new AppError('Failed to retrieve news sources', 500, 'DATABASE_ERROR', err.message));
    }
};

module.exports = {
    getNews,
    getNewsSchema,
    getNewsSources
};
