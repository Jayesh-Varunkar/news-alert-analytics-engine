require('dotenv').config();
const connectDB = require('./config/db');
const AlertRule = require('./models/AlertRule');
const NewsArticle = require('./models/NewsArticle');

const run = async () => {
    await connectDB();
    const rules = await AlertRule.find({});
    console.log('--- Configured Rules ---');
    console.log(JSON.stringify(rules, null, 2));

    const cutoff = new Date(Date.now() - 10 * 60 * 1000);
    console.log('--- Tech Count in last 10m ---');
    const count = await NewsArticle.countDocuments({
        category: 'Technology',
        timestamp: { $gte: cutoff }
    });
    console.log('Count:', count);

    const counts = await NewsArticle.aggregate([
        { $match: { timestamp: { $gte: cutoff } } },
        { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    console.log('--- Counts per category in last 10m ---');
    console.log(JSON.stringify(counts, null, 2));

    process.exit(0);
};

run().catch(console.error);
