const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = require('../config/db');
const NewsArticle = require('../models/NewsArticle');
const CategorySummary = require('../models/CategorySummary');
const AlertRule = require('../models/AlertRule');

const runTest = async () => {
    try {
        // 1. Connect to Database (using Custom DB connection)
        await connectDB();
        console.log('Database connection initialized successfully.');

        // 2. Clear Existing Records in Test Database Table/Collection
        await NewsArticle.deleteMany({});
        await CategorySummary.deleteMany({});
        await AlertRule.deleteMany({});
        console.log('Collections cleared for testing.');

        // 3. Create Model Instantiations
        const article = await NewsArticle.create({
            title: 'Mongoose Integration Success',
            content: 'This proves that database schemas are correctly registered.',
            category: 'Analytics',
            tags: ['mongoose', 'mongodb', 'express'],
            source: 'Local Verification Suite'
        });
        console.log(`[Success] NewsArticle created: "${article.title}"`);

        const summary = await CategorySummary.create({
            category: 'Analytics',
            count: 1,
            lastUpdated: new Date()
        });
        console.log(`[Success] CategorySummary created: category "${summary.category}" with count ${summary.count}`);

        const rule = await AlertRule.create({
            category: 'Analytics',
            threshold: 5,
            windowMinutes: 10
        });
        console.log(`[Success] AlertRule created: category "${rule.category}" threshold ${rule.threshold}`);

        // Synchronize Indexes (Ensure MongoDB creates defined indexes)
        await NewsArticle.syncIndexes();
        await CategorySummary.syncIndexes();
        await AlertRule.syncIndexes();

        // 4. Retrieve Indexes to verify registrations
        const newsIndexes = await NewsArticle.collection.indexes();
        console.log('\n--- NewsArticle Indexes ---');
        console.log(JSON.stringify(newsIndexes, null, 2));

        const summaryIndexes = await CategorySummary.collection.indexes();
        console.log('\n--- CategorySummary Indexes ---');
        console.log(JSON.stringify(summaryIndexes, null, 2));

        const ruleIndexes = await AlertRule.collection.indexes();
        console.log('\n--- AlertRule Indexes ---');
        console.log(JSON.stringify(ruleIndexes, null, 2));

        console.log('\nValidation Successful: All schemas created, verified, and database indexes built correctly.');
        process.exit(0);
    } catch (error) {
        console.error('Mongoose model validation test failed:', error);
        process.exit(1);
    }
};

runTest();
