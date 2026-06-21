const fs = require('fs');
const pdfParse = require('pdf-parse');
const { extractResumeInfo } = require('../services/resumeService');

exports.parseResume = async (req, res) => {
  try {
    console.log("=== RESUME ROUTE HIT ===");

    if (!req.file) {
      return res.status(400).json({
        error: 'No resume uploaded'
      });
    }

    console.log("FILE:", req.file);

    const dataBuffer = fs.readFileSync(req.file.path);
    console.log("READ FILE SUCCESS");

    const data = await pdfParse(dataBuffer);
    console.log("PDF PARSED");

    const text = data.text;
    console.log("TEXT LENGTH:", text.length);

    try {
      fs.unlinkSync(req.file.path);
    } catch (err) {
      console.warn("Temp file cleanup failed");
    }

    const extractedInfo = await extractResumeInfo(text);

    console.log("EXTRACTED INFO:", extractedInfo);

    res.json(extractedInfo);

  } catch (err) {
    console.error("RESUME ERROR:");
    console.error(err);
    console.error(err.stack);

    res.status(500).json({
      error: err.message
    });
  }
};