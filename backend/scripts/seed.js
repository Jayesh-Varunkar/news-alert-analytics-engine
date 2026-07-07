const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = require('../config/db');
const NewsArticle = require('../models/NewsArticle');
const CategorySummary = require('../models/CategorySummary');
const { parseArticleTags } = require('../services/parserService');

const TEMPLATES = {
    Technology: [
        {
            title: 'Quantum CPU Benchmark Results Released',
            content: 'Researchers published a paper detailing new performance limits reached in quantum processors utilizing silicon circuits.',
            source: 'Tech Science Log'
        },
        {
            title: 'AI Agent Surpasses Human Logicians',
            content: 'A novel AI architecture successfully resolved logic problems with an accuracy rating of 99 percent.',
            source: 'Neural Weekly'
        },
        {
            title: 'Cloud Security Alert Issued',
            content: 'A software bug in widespread cloud virtualization tools has prompted patches across global cybersecurity systems.',
            source: 'SecAlert Online'
        },
        {
            title: 'Surgical Robot Breakthrough',
            content: 'Specialists successfully completed high-precision testing using a new automated robotic arm.',
            source: 'BioTech World'
        }
    ],
    Finance: [
        {
            title: 'Stock Market Rallies After Jobs Report',
            content: 'Wall Street indices climbed as unexpected stability in unemployment figures boosted trader confidence.',
            source: 'Wall Street News'
        },
        {
            title: 'Inflation Rate Drops to Yearly Low',
            content: 'Government financial departments announced the core index did not grow at expected monthly inflation rates.',
            source: 'FinToday'
        },
        {
            title: 'Bitcoin Hits Historic Peak Above Reserve Rates',
            content: 'Sustained capital inflows and retail activity drove major crypto coins past previous price peaks.',
            source: 'CoinPulse'
        },
        {
            title: 'Quarterly Bank Earnings Exceed Expectation',
            content: 'Higher interest margins and lower loan losses fueled elevated earnings records for major bank institutions.',
            source: 'Market Wire'
        }
    ],
    Health: [
        {
            title: 'Clinical Cancer Vaccine Trial Influx',
            content: 'A clinical study analyzing an antibody vaccine showed high margins of defense against tumor spread.',
            source: 'Lancet Review'
        },
        {
            title: 'WHO Announces Vaccine Target Mandates',
            content: 'Health ministers decided to update global campaign targets to reach ninety percent vaccine access rate.',
            source: 'WHO Bulletin'
        },
        {
            title: 'New Flu Mutation Detected in Clinics',
            content: 'Viruses tracking teams are checking a new genetic influenza mutation identified in outpatient reports.',
            source: 'MedNews Dispatch'
        },
        {
            title: 'Survey Ranks Workplace Stress Factors',
            content: 'Researchers checking wellness markers verified that flexible spacing rules decrease clinical burnouts.',
            source: 'Psychology Digest'
        }
    ],
    Sports: [
        {
            title: 'World Cup Finals Scheduled Alterations',
            content: 'Stadium operations issues led organizers to move key matches to alternative dates next week.',
            source: 'Sports Hub'
        },
        {
            title: 'Stadium Expansion Funding Approved',
            content: 'City council members voted to finance a large upgrade project adding seating to the local arena.',
            source: 'Metropolitan Post'
        },
        {
            title: 'Olympic Contender Sets National Record',
            content: 'An athlete sprinted to a new record timing during local track trials this afternoon.',
            source: 'Runner Daily'
        },
        {
            title: 'Final Securing Shot Wins Basketball Championship',
            content: 'A last-second shot clinched the trophy for the underdogs in a tight match atmosphere.',
            source: 'Championship Gazette'
        }
    ]
};

const seedDB = async () => {
    try {
        await connectDB();
        console.log('Database connected. Purging collections...');

        await NewsArticle.deleteMany({});
        await CategorySummary.deleteMany({});
        console.log('Previous articles and category summaries cleared.');

        const articlesToInsert = [];
        const categories = Object.keys(TEMPLATES);

        console.log('Generating ~200 mock articles...');
        for (let i = 0; i < 200; i++) {
            // Pick random category & template
            const category = categories[Math.floor(Math.random() * categories.length)];
            const templates = TEMPLATES[category];
            const template = templates[Math.floor(Math.random() * templates.length)];

            // Generate random timestamp over last 14 days
            const daysAgo = Math.random() * 14;
            const timestamp = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

            // Analyze tags via parser service
            const tags = parseArticleTags(template.title, template.content);

            articlesToInsert.push({
                title: `${template.title} (Mock #${i + 1})`,
                content: template.content,
                category,
                tags,
                source: template.source,
                timestamp
            });
        }

        // Insert articles
        const insertedArticles = await NewsArticle.insertMany(articlesToInsert);
        console.log(`Successfully populated ${insertedArticles.length} NewsArticles.`);

        // Tally summaries in memory and insert
        const tally = {};
        insertedArticles.forEach(art => {
            if (!tally[art.category]) {
                tally[art.category] = {
                    category: art.category,
                    count: 0,
                    lastUpdated: art.timestamp
                };
            }
            tally[art.category].count += 1;
            // Track latest article timestamp
            if (art.timestamp > tally[art.category].lastUpdated) {
                tally[art.category].lastUpdated = art.timestamp;
            }
        });

        const summariesToInsert = Object.values(tally);
        const insertedSummaries = await CategorySummary.insertMany(summariesToInsert);
        console.log(`Successfully initialized ${insertedSummaries.length} CategorySummaries.`);

        console.log('\n--- Seeding Summaries ---');
        insertedSummaries.forEach(s => {
            console.log(`Category: ${s.category} | Count: ${s.count} | Last Ingested: ${s.lastUpdated.toISOString()}`);
        });

        console.log('\nDatabase seeding finished successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Seed process failed:', error);
        process.exit(1);
    }
};

seedDB();
