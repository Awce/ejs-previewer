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

// Fallback mock data with valid 1x1 JPEG base64 images
const sampleImg = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
const fallbackData = {
  templatevalues: {
    directvalues: {
      '{{d_name}}': 'John Inspector',
      '{{d_date}}': '12/04/2026',
      '{{d_wo}}': 'WO-998877',
      '{{d_spec}}': 'SPEC-101',
      '{{d_contr}}': 'HRCM Contractors',
      '{{d_weather}}': 'Clear 72F',
      '{{d_proj}}': 'HRCM-ELR',
      '{{d_sect}}': 'Section A',
      '{{d_loc}}': 'Honor Rancho',
      '{{m_image1}}': sampleImg, '{{m_comment1}}': 'Photo 1: Trench inspection completed.',
      '{{m_image2}}': sampleImg, '{{m_comment2}}': 'Photo 2: Coating check.',
      '{{m_image3}}': sampleImg, '{{m_comment3}}': 'Photo 3: Pipe bend verification.',
      '{{m_image4}}': sampleImg, '{{m_comment4}}': 'Photo 4: Backfill sand pad.',
      '{{d_notes}}': 'Daily work summary line 1.\nDaily work summary line 2.',
      '{{d_inspby}}': 'John Inspector', '{{d_inspdate}}': '12/04/2026',
      '{{d_insptitle}}': 'Inspector', '{{d_inspcompy}}': 'E2 Consulting',
      '{{d_revby}}': 'Jane Reviewer', '{{d_revdate}}': '12/04/2026',
      '{{d_revtitle}}': 'Chief Inspector', '{{d_revcompy}}': 'Sempra'
    },
    array: [{
      values: [
        { '{{r_labor}}': 'Foreman', '({{r_lbqty}})': '(1)', '{{r_lbhrs}}': '8', '{{r_lbinout}}': '07:00 - 15:30', '{{r_equip}}': 'Excavator', '{{r_eqqty}}': '1', '{{r_eqhrs}}': '8' }
      ]
    }]
  }
};

// Home: Auto-list all .ejs files in /templates and .json files in /payloads
app.get('/', (req, res) => {
  const ejsFiles = fs.readdirSync(TEMPLATES_DIR).filter(f => f.endsWith('.ejs'));
  const jsonFiles = fs.readdirSync(PAYLOADS_DIR).filter(f => f.endsWith('.json'));

  const listItems = ejsFiles.length
    ? ejsFiles.map(file => {
        const encodedFile = encodeURIComponent(file);
        const payloadLinks = jsonFiles.map(j =>
          `<a href="/preview?tpl=${encodedFile}&data=${encodeURIComponent(j)}" style="margin-left:8px; font-size:12px; color:#2563eb;">[con ${j}]</a>`
        ).join('');
        return `<li style="margin: 10px 0;">
          <a href="/preview?tpl=${encodedFile}" style="font-weight:bold; font-size:15px; color:#111;">📄 ${file}</a>
          ${payloadLinks}
        </li>`;
      }).join('')
    : '<p style="color:#666;">No hay archivos .ejs todavía. Pega tus plantillas dentro de la carpeta <b>templates/</b> y recarga esta página.</p>';

  res.send(`
    <div style="font-family: system-ui, sans-serif; max-width: 720px; margin: 40px auto; padding: 20px;">
      <h2>EJS Report Previewer</h2>
      <p style="color:#555; font-size:14px;">Carpeta de plantillas: <code>${TEMPLATES_DIR}</code><br>
      Carpeta de payloads JSON (opcional): <code>${PAYLOADS_DIR}</code></p>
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
      return res.status(404).send('Template no encontrado en la carpeta templates/');
    }

    let jsonData = fallbackData;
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
    res.status(500).send(`<pre style="color:red; padding:20px;">Error en EJS:\n${err.stack}</pre>`);
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Abre http://localhost:${PORT} en tu navegador`);
});