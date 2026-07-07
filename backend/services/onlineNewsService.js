const NewsArticle = require('../models/NewsArticle');
const CategorySummary = require('../models/CategorySummary');
const { parseArticleTags } = require('./parserService');

let fetchTimeoutId = null;


const mapCategory = (apiCategories, title, content) => {
    if (apiCategories && Array.isArray(apiCategories)) {
        for (const cat of apiCategories) {
            const lowerCat = cat.toLowerCase();
            if (lowerCat === 'technology' || lowerCat === 'tech' || lowerCat === 'science') return 'Technology';
            if (lowerCat === 'business' || lowerCat === 'finance' || lowerCat === 'economy') return 'Finance';
            if (lowerCat === 'health' || lowerCat === 'medical') return 'Health';
            if (lowerCat === 'sports' || lowerCat === 'sport') return 'Sports';
        }
    }

    // Keyword lookup fallback
    const parsedTags = parseArticleTags(title, content);
    if (parsedTags.length > 0) {
        const tag = parsedTags[0];
        return tag.charAt(0).toUpperCase() + tag.slice(1);
    }

    // Default random category from design schema
    const categories = ['Technology', 'Finance', 'Health', 'Sports'];
    return categories[Math.floor(Math.random() * categories.length)];
};

/**
 * Fetches news from NewsData.io API and registers unique articles in MongoDB.
 */
const fetchOnce = async () => {
    try {
        const apiKey = process.env.NEWS_API_KEY;
        if (!apiKey) {
            console.warn('[OnlineNews] Fetch aborted: NEWS_API_KEY environment variable is missing.');
            return;
        }

        // We fetch default English news matching our core subjects
        const url = `https://newsdata.io/api/1/latest?apikey=${apiKey}&language=en&category=technology,business,health,sports`;

        console.log(`[OnlineNews] Querying NewsData.io: ${url.replace(apiKey, 'HIDDEN_KEY')}`);

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP network error: status ${response.status}`);
        }

        const data = await response.json();
        if (data.status !== 'success' || !data.results) {
            throw new Error(`API returned unsuccessful payload: ${JSON.stringify(data)}`);
        }

        console.log(`[OnlineNews] Loaded ${data.results.length} articles from NewsData.io.`);

        let newArticlesCount = 0;

        for (const articleInfo of data.results) {
            const { title, description, content, source_id, category, pubDate } = articleInfo;

            if (!title) continue;

            // Check if title is already fetched to avoid duplication
            const exists = await NewsArticle.exists({ title });
            if (exists) {
                continue;
            }

            const normalizedCategory = mapCategory(category, title, description || content);
            const source = source_id ? (source_id.charAt(0).toUpperCase() + source_id.slice(1)) : 'Online News';
            const tags = parseArticleTags(title, (description || '') + ' ' + (content || ''));
            const timestamp = pubDate ? new Date(pubDate) : new Date();

            // Store in Mongo database
            const article = await NewsArticle.create({
                title,
                content: description || content || 'No article content provided.',
                category: normalizedCategory,
                source,
                tags,
                timestamp
            });

            console.log(`[OnlineNews] Registered article: "${article.title}" [Category: ${article.category}, Source: ${article.source}]`);
            newArticlesCount++;

            // Atomic update of category aggregates
            const summary = await CategorySummary.findOneAndUpdate(
                { category: article.category },
                {
                    $inc: { count: 1 },
                    $set: { lastUpdated: article.timestamp }
                },
                { upsert: true, new: true }
            );
            console.log(`[OnlineNews] Atomic updated aggregate "${summary.category}" to count ${summary.count}`);
        }

        console.log(`[OnlineNews] Fetch cycle finished. Registered ${newArticlesCount} new articles.`);
    } catch (e) {
        console.error('[OnlineNews] Fetch execution error:', e.message);
    }
};

/**
 * Starts continuous background fetch cycle.
 */
const start = () => {
    if (fetchTimeoutId) return;

    console.log('[OnlineNews] Starting online news background service...');

    // Fetch immediately on startup
    fetchOnce();

    const interval = parseInt(process.env.NEWS_API_FETCH_INTERVAL, 10) || 60000;

    const runFetchSequence = () => {
        fetchTimeoutId = setTimeout(async () => {
            await fetchOnce();
            runFetchSequence();
        }, interval);
    };

    runFetchSequence();
};

/**
 * Stops continuous background fetch cycle.
 */
const stop = () => {
    if (fetchTimeoutId) {
        clearTimeout(fetchTimeoutId);
        fetchTimeoutId = null;
        console.log('[OnlineNews] Online news background service stopped.');
    }
};

module.exports = {
    fetchOnce,
    start,
    stop
};
