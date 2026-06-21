require('dotenv').config();
const app = require('./src/app');
const { MODEL_NAME } = require('./src/services/aiService');

console.log(`\n-----------------------------------------`);
console.log(`🚀 ARIA SERVER VERSION: 2.2`);
console.log(`🤖 TARGET MODEL: ${MODEL_NAME}`);
console.log(`📊 LIMIT: 10 QUESTIONS STRICT`);
console.log(`⏱️  TIMING LOGS: ENABLED`);
console.log(`-----------------------------------------\n`);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 ARIA Interview Platform running at http://localhost:${PORT}`);
  console.log(`📡 API endpoints ready`);
  console.log(`🤖 Using Ollama Model: ${MODEL_NAME}`);
  console.log(`📡 Make sure Ollama is running at http://localhost:11434\n`);
});
