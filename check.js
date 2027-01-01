const fs = require('fs');
if (!fs.existsSync('public/audio.wav') || !fs.existsSync('src/timing.json')) {
  console.error('\nRun "npm run voice" first (it creates the voiceover). See README.txt.\n'); process.exit(1);
}
