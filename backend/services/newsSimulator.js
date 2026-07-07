const NewsArticle = require('../models/NewsArticle');
const CategorySummary = require('../models/CategorySummary');
const { parseArticleTags } = require('./parserService');

const TEMPLATE_ARTICLES = [
    {
        title: 'New AI Processor Released',
        content: 'A new chip utilizing silicon technology has been announced, boasting massive speed improvements for AI training.',
        category: 'Technology',
        source: 'Tech Daily'
    },
    {
        title: 'Federal Reserve Holds Interest Rates Steady',
        content: 'The Fed reported inflation figures are stable, keeping stock markets checking for future cuts.',
        category: 'Finance',
        source: 'Financial Times'
    },
    {
        title: 'Breakthrough Flu Vaccine Approved',
        content: 'The new vaccine showed outstanding results in clinical trials and is expected to resolve upcoming health issues.',
        category: 'Health',
        source: 'Medical News'
    },
    {
        title: 'Clash in the Basketball Championship Finals',
        content: 'Athletes put on an incredible performance at the stadium during tonight\'s match.',
        category: 'Sports',
        source: 'Global Sports Network'
    },
    {
        title: 'Cloud Technology Gains Adoption',
        content: 'More companies are shifting database operations into cloud systems to cut IT overhead.',
        category: 'Technology',
        source: 'Cloud Forum'
    },
    {
        title: 'Crypto Market Gains Value',
        content: 'Bitcoin and other crypto tokens hit new highs as retail interest surges once again.',
        category: 'Finance',
        source: 'CoinDesk'
    }
];

let timeoutId = null;

const generateMockArticle = async () => {
    try {
        const template = TEMPLATE_ARTICLES[Math.floor(Math.random() * TEMPLATE_ARTICLES.length)];

        // Scan keywords and extract relevant tags
        const tags = parseArticleTags(template.title, template.content);

        // Save directly to MongoDB
        const article = await NewsArticle.create({
            title: template.title,
            content: template.content,
            category: template.category,
            tags: tags,
            source: template.source,
            timestamp: new Date()
        });

        console.log(`[Simulator] NewsArticle created: "${article.title}" [category: ${article.category}, tags: ${JSON.stringify(article.tags)}]`);

        // Atomic increment update of CategorySummary
        const summary = await CategorySummary.findOneAndUpdate(
            { category: article.category },
            {
                $inc: { count: 1 },
                $set: { lastUpdated: article.timestamp }
            },
            { upsert: true, new: true }
        );

        console.log(`[Simulator] CategorySummary atomic update: "${summary.category}" count is now ${summary.count}`);
    } catch (error) {
        console.error('[Simulator] Error in simulation cycle:', error.message);
    }
};

const start = () => {
    if (timeoutId) return;

    console.log('[Simulator] Starting background news generator...');

    const tick = () => {
        const delay = Math.floor(Math.random() * 3000) + 2000; // 2 to 5 seconds
        timeoutId = setTimeout(async () => {
            await generateMockArticle();
            tick();
        }, delay);
    };

    tick();
};

const stop = () => {
    if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
        console.log('[Simulator] Background news generator stopped.');
    }
};

module.exports = {
    start,
    stop
};
