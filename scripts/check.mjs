import { access } from 'node:fs/promises';
import { login, editor, privacy, notFound } from '../lib/pages.mjs';
import assert from 'node:assert/strict';
for(const render of [login,editor,privacy,notFound]) {
 const html=render();for(const marker of ['<title>','name="description"','property="og:image"','rel="icon"'])assert.ok(html.includes(marker));
}
for(const file of ['public/assets/style.css','public/assets/fonts/RobotoMono.ttf','public/assets/fonts/OFL.txt','public/assets/preferences-init.js','public/assets/preferences.js','public/assets/translations.js','public/assets/login.js','public/assets/editor.js','public/assets/model.js','public/og-image.png','public/favicon.ico','public/apple-touch-icon.png','public/icon-192.png','public/icon-512.png'])await access(file);
console.log('Build checks passed: pages, metadata, and assets. No dependencies required.');
