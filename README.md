# EJS & HTML Previewer

A lightweight local preview tool built to test and iterate on `.ejs` and HTML layouts using sample JSON payloads before deploying them to AWS S3 / Lambda.

## Setup & Usage

1. Install dependencies and start the local server:
   ```bash
   npm install
   npm start
Place your .ejs or HTML file inside the templates/ folder and your test JSON file inside the payloads/ folder.

Open http://localhost:3000 in your browser to preview layout, page breaks, and rendering locally.