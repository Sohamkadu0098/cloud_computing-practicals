import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(express.urlencoded({ extended: true })); // Reads standard HTML form data
app.use(express.static(path.join(__dirname, 'dist')));

const readData = () => {
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
};

app.get('/api/data', (req, res) => {
  res.json(readData());
});

app.post('/api/data', (req, res) => {
  const data = readData();
  data.push(req.body);
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  res.redirect('/'); // Reloads the page so the new data appears
});

app.listen(3000, '0.0.0.0', () => {
  console.log('Server running on port 3000');
});