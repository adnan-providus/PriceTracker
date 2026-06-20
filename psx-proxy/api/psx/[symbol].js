const https = require('https');

module.exports = function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Accept, Content-Type, Authorization, X-Requested-With');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'GET') {
    res.status(405).send('Method not allowed');
    return;
  }

  const symbol = String(req.query.symbol || '').trim().toUpperCase();
  if (!/^[A-Z0-9.-]{1,20}$/.test(symbol)) {
    res.status(400).send('Invalid symbol');
    return;
  }

  https.get(`https://dps.psx.com.pk/company/${symbol}`, (proxyRes) => {
    let body = '';

    proxyRes.setEncoding('utf8');
    proxyRes.on('data', chunk => {
      body += chunk;
    });

    proxyRes.on('end', () => {
      res.setHeader('Content-Type', proxyRes.headers['content-type'] || 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=120');
      res.status(proxyRes.statusCode || 200).send(body);
    });
  }).on('error', (err) => {
    res.status(502).send(`Proxy Error: ${err.message}`);
  });
};
