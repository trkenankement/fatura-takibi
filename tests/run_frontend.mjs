// Browser regression, using only synthetic data and a loopback HTTP server.
import { createServer } from 'node:http';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const routes = new Map([
  ['/tests/frontend-overview.html', ['tests/frontend-overview.html', 'text/html; charset=utf-8']],
  ['/custom_components/fatura/frontend/panel.js', ['custom_components/fatura/frontend/panel.js', 'application/javascript; charset=utf-8']],
  ...['source-sans-3-latin-wght-normal.woff2', 'source-sans-3-latin-ext-wght-normal.woff2'].map(name => [
    `/custom_components/fatura/frontend/${name}`, [`custom_components/fatura/frontend/${name}`, 'font/woff2']]),
]);
const choices = process.platform === 'win32' ? [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
] : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/opt/google/chrome/chrome'];
const browser = process.env.FATURA_TEST_BROWSER || choices.find(existsSync);
if (!browser) throw new Error('A locally installed Chromium browser is required for the frontend regression.');
const server = createServer(async (request, response) => {
  const file = routes.get(new URL(request.url, 'http://127.0.0.1').pathname);
  if (!file) { response.writeHead(404).end(); return; }
  try { response.writeHead(200, { 'Content-Type': file[1] }).end(await readFile(join(root, file[0]))); }
  catch { response.writeHead(500).end(); }
});
await new Promise((done, fail) => { server.once('error', fail); server.listen(0, '127.0.0.1', done); });
const url = `http://127.0.0.1:${server.address().port}/tests/frontend-overview.html`;
const profiles = [];
async function test(width, height, label) {
  const profile = await mkdtemp(join(tmpdir(), 'fatura-ui-'));
  profiles.push(profile);
  const flags = ['--headless=new','--disable-gpu','--disable-background-networking','--disable-dev-shm-usage',
    '--disable-extensions','--no-first-run','--no-default-browser-check','--hide-scrollbars','--force-device-scale-factor=1',
    `--window-size=${width},${height}`, `--user-data-dir=${profile}`, '--virtual-time-budget=6000', '--dump-dom'];
  if (process.platform !== 'win32' && process.getuid?.() === 0) flags.push('--no-sandbox');
  if (label==='desktop' && process.env.FATURA_TEST_SCREENSHOT) flags.push(`--screenshot=${resolve(process.env.FATURA_TEST_SCREENSHOT)}`);
  const child = spawn(browser,[...flags,url],{windowsHide:true,stdio:['ignore','pipe','pipe']});
  let out='',err='';child.stdout.on('data',b=>out+=b);child.stderr.on('data',b=>err+=b);
  const timer=setTimeout(()=>child.kill(),45000);
  const code=await new Promise((done,fail)=>{child.once('error',fail);child.once('close',done)}).finally(()=>clearTimeout(timer));
  const result=out.match(/<body[^>]*data-result="pass"[^>]*data-checks="(\d+)"/i);
  if(code!==0||!result)throw new Error(`${label}: browser regression failed ${out.match(/<body[^>]*data-result[^>]*>/i)?.[0]||''} ${err.slice(-800)}`);
  console.log(`${label}: ${result[1]} frontend checks passed`);
}
try { await test(1440,1200,'desktop'); await test(390,850,'mobile'); }
finally {
  server.close();
  for (const profile of profiles) {
    const rel=relative(resolve(tmpdir()),resolve(profile));
    if (!isAbsolute(rel)&&rel.startsWith('fatura-ui-')&&!rel.includes('..')) {
      try{await rm(profile,{recursive:true,force:true,maxRetries:2})}catch{ /* browser may still be closing */ }
    }
  }
}