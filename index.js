const express = require('express');
const ejs = require('ejs');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

const TEMPLATES_DIR = path.join(__dirname, 'templates');
const PAYLOADS_DIR = path.join(__dirname, 'payloads');

// Ensure folders exist
if (!fs.existsSync(TEMPLATES_DIR)) fs.mkdirSync(TEMPLATES_DIR);
if (!fs.existsSync(PAYLOADS_DIR)) fs.mkdirSync(PAYLOADS_DIR);

// Home: Auto-list all .ejs files in /templates and .json files in /payloads
app.get('/', (req, res) => {
  const ejsFiles = fs.readdirSync(TEMPLATES_DIR).filter(f => f.endsWith('.ejs'));
  const jsonFiles = fs.readdirSync(PAYLOADS_DIR).filter(f => f.endsWith('.json'));

  const listItems = ejsFiles.length
    ? ejsFiles.map(file => {
        const encodedFile = encodeURIComponent(file);
        const payloadLinks = jsonFiles.map(j =>
          `<a href="/preview?tpl=${encodedFile}&data=${encodeURIComponent(j)}" style="margin-left:8px; font-size:12px; color:#2563eb;">[${j}]</a>`
        ).join('');
        return `<li style="margin: 10px 0;">
          <a href="/preview?tpl=${encodedFile}" style="font-weight:bold; font-size:15px; color:#111;">📄 ${file}</a>
          ${payloadLinks}
        </li>`;
      }).join('')
    : '<p style="color:#666;">No .ejs files found. Place your templates inside the <b>templates/</b> folder and reload this page.</p>';

  res.send(`
    <div style="font-family: system-ui, sans-serif; max-width: 720px; margin: 40px auto; padding: 20px;">
      <h2>EJS & HTML Previewer</h2>
      <p style="color:#555; font-size:14px;">Templates folder: <code>${TEMPLATES_DIR}</code><br>
      Payloads folder (optional): <code>${PAYLOADS_DIR}</code></p>
      <hr style="border:none; border-top:1px solid #e5e7eb; margin:20px 0;">
      <ul style="list-style:none; padding:0;">${listItems}</ul>
    </div>
  `);
});

// Render selected .ejs template
app.get('/preview', (req, res) => {
  try {
    const tplName = path.basename(req.query.tpl || '');
    const tplPath = path.join(TEMPLATES_DIR, tplName);

    if (!tplName || !fs.existsSync(tplPath)) {
      return res.status(404).send('Template not found in templates/ folder.');
    }

    let jsonData = {
      templatevalues: {
        directvalues: {},
        array: []
      }
    };

    const dataName = req.query.data ? path.basename(req.query.data) : null;
    if (dataName) {
      const dataPath = path.join(PAYLOADS_DIR, dataName);
      if (fs.existsSync(dataPath)) {
        const rawJson = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        jsonData = rawJson.json ? rawJson.json : rawJson;
      }
    }

    const tplContent = fs.readFileSync(tplPath, 'utf8');
    const html = ejs.render(tplContent, jsonData, { filename: tplPath });
    res.send(html);
  } catch (err) {
    res.status(500).send(`<pre style="color:red; padding:20px;">EJS Render Error:\n${err.stack}</pre>`);
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});