const KEYWORDS_MAPPING = {
    finance: ['finance', 'stock', 'market', 'fed', 'inflation', 'bank', 'economy', 'crypto', 'shares', 'revenue', 'earnings'],
    technology: ['ai', 'technology', 'software', 'gadget', 'chip', 'silicon', 'robot', 'quantum', 'cybersecurity', 'cloud', 'blockchain'],
    health: ['health', 'vaccine', 'medical', 'virus', 'biotech', 'clinical', 'therapy', 'pharmaceutical', 'wellness', 'cancer'],
    sports: ['football', 'basketball', 'olympics', 'stadium', 'athlete', 'championship', 'tournament']
};

/**
 * Scan title and content for keywords to assign tags
 * @param {string} title 
 * @param {string} content 
 * @returns {string[]} Unique matching category/tags
 */
const parseArticleTags = (title = '', content = '') => {
    const textToScan = `${title} ${content}`.toLowerCase();
    const tags = new Set();

    for (const [tag, keywords] of Object.entries(KEYWORDS_MAPPING)) {
        for (const keyword of keywords) {
            if (textToScan.includes(keyword)) {
                tags.add(tag);
                break; // Match found for current tag, step to next tag dictionary
            }
        }
    }

    return Array.from(tags);
};

module.exports = {
    parseArticleTags
};
