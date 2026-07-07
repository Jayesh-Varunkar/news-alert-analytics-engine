const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = require('../config/db');
const NewsArticle = require('../models/NewsArticle');
const CategorySummary = require('../models/CategorySummary');

const query = async () => {
    try {
        await connectDB();

        const articles = await NewsArticle.find({}).sort({ timestamp: -1 }).limit(5);
        console.log('\n--- Latest 5 Articles ---');
        articles.forEach(a => {
            console.log(`[${a.timestamp.toISOString()}] Category: ${a.category} | Tags: ${JSON.stringify(a.tags)} | Title: "${a.title}"`);
        });

        const summaries = await CategorySummary.find({});
        console.log('\n--- Category Summaries ---');
        summaries.forEach(s => {
            console.log(`Category: ${s.category} | Count: ${s.count} | Last Updated: ${s.lastUpdated.toISOString()}`);
        });

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

query();
