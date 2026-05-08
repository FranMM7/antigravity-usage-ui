import express from 'express';
import { exec } from 'child_process';
import cors from 'cors';

const app = express();
const port = 3001;

app.use(cors());

app.get('/api/usage', (req, res) => {
  exec('antigravity-usage --json', (error, stdout, stderr) => {
    if (error) {
      console.error(`exec error: ${error}`);
      return res.status(500).json({ error: 'Failed to fetch usage data' });
    }
    try {
      const data = JSON.parse(stdout);
      res.json(data);
    } catch (parseError) {
      console.error(`parse error: ${parseError}`);
      res.status(500).json({ error: 'Failed to parse usage data' });
    }
  });
});

app.listen(port, () => {
  console.log(`Usage backend listening at http://localhost:${port}`);
});
