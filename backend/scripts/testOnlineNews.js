const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = require('../config/db');
const onlineNewsService = require('../services/onlineNewsService');
const NewsArticle = require('../models/NewsArticle');
const CategorySummary = require('../models/CategorySummary');

const test = async () => {
    try {
        console.log('Connecting to database...');
        await connectDB();

        console.log('Clearing NewsArticle and CategorySummary templates to isolate checks...');
        await NewsArticle.deleteMany({});
        await CategorySummary.deleteMany({});

        console.log('Triggering onlineNewsService.fetchOnce()...');
        await onlineNewsService.fetchOnce();

        console.log('\nChecking NewsArticle counts in DB...');
        const count = await NewsArticle.countDocuments();
        console.log(`Total NewsArticles stored: ${count}`);

        const samples = await NewsArticle.find({}).limit(5);
        console.log('Sample Articles registered:');
        samples.forEach((art, idx) => {
            console.log(`[${idx + 1}] Title: "${art.title}"`);
            console.log(`    Category: ${art.category}`);
            console.log(`    Source: ${art.source}`);
            console.log(`    Tags: ${JSON.stringify(art.tags)}`);
            console.log(`    Timestamp: ${art.timestamp}`);
        });

        console.log('\nCategorySummaries aggregated:');
        const summaries = await CategorySummary.find({});
        summaries.forEach(s => {
            console.log(`- Category: "${s.category}", Count: ${s.count}, LastUpdated: ${s.lastUpdated}`);
        });

        console.log('\nTest completed successfully.');
        process.exit(0);
    } catch (err) {
        console.error('Test execution failed:', err);
        process.exit(1);
    }
};

test();
