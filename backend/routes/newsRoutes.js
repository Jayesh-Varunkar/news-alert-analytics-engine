const express = require('express');
const { getNews, getNewsSchema, getNewsSources } = require('../controllers/newsController');
const validate = require('../middlewares/validate');

const router = express.Router();

router.get('/', validate(getNewsSchema, 'query'), getNews);
router.get('/sources', getNewsSources);

module.exports = router;
