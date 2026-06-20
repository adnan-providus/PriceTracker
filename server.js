const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

function proxyPSXSymbol(symbol, res) {
  const safeSymbol = decodeURIComponent(symbol).trim().toUpperCase();

  if (!/^[A-Z0-9.-]{1,20}$/.test(safeSymbol)) {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end('Invalid symbol');
    return;
  }

  const targetUrl = `https://dps.psx.com.pk/company/${safeSymbol}`;

  https.get(targetUrl, (proxyRes) => {
    let data = '';
    proxyRes.on('data', chunk => data += chunk);
    proxyRes.on('end', () => {
      res.writeHead(proxyRes.statusCode || 200, {
        'Content-Type': proxyRes.headers['content-type'] || 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(data);
    });
  }).on('error', (err) => {
    res.writeHead(502, { 'Content-Type': 'text/plain' });
    res.end(`Proxy Error: ${err.message}`);
  });
}

const server = http.createServer((req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // 1. Proxy PSX Requests
  if (req.url.startsWith('/proxy/psx/')) {
    const symbol = req.url.replace('/proxy/psx/', '');
    proxyPSXSymbol(symbol, res);
    return;
  }

  if (req.url.startsWith('/api/psx/')) {
    const symbol = req.url.replace('/api/psx/', '');
    proxyPSXSymbol(symbol, res);
    return;
  }

  if (req.url.startsWith('/company/')) {
    const symbol = req.url.replace('/company/', '');
    proxyPSXSymbol(symbol, res);
    return;
  }

  // 2. Serve index.html
  if (req.url === '/' || req.url === '/index.html') {
    const filePath = path.join(__dirname, 'index.html');
    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500);
        res.end('Error loading index.html');
      } else {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(content);
      }
    });
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🚀 Tracker is LIVE! Open: http://localhost:${PORT}`);
  console.log(`======================================================\n`);
  
  if (process.env.OPEN_BROWSER === '1') {
    require('child_process').exec(`start http://localhost:${PORT}`);
  }
});
