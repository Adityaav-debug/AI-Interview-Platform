const express = require('express');
const router = express.Router();
const multer = require('multer');
const { parseResume } = require('../controllers/resumeController');

const upload = multer({ dest: 'uploads/' });

router.post('/upload', upload.single('resume'), parseResume);

module.exports = router;
