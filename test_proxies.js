const https = require('https');

function testProxy(proxyUrl, targetUrl) {
  const fullUrl = proxyUrl + encodeURIComponent(targetUrl);
  console.log('Testing:', fullUrl);
  
  https.get(fullUrl, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      console.log(`[${proxyUrl}] Status: ${res.statusCode}`);
      console.log(`[${proxyUrl}] Length: ${data.length}`);
      if (data.includes('quote__close') || data.includes('Meezan')) {
        console.log(`[${proxyUrl}] SUCCESS!`);
      }
    });
  }).on('error', (err) => {
    console.error(`[${proxyUrl}] ERROR:`, err.message);
  });
}

const target = 'https://dps.psx.com.pk/company/MEBL';
testProxy('https://api.allorigins.win/raw?url=', target);
testProxy('https://api.codetabs.com/v1/proxy/?quest=', target);
testProxy('https://thingproxy.freeboard.io/fetch/', target);
// Just in case thingproxy needs unencoded:
testProxy('https://api.codetabs.com/v1/proxy/?quest=', 'https://dps.psx.com.pk/company/MEBL');
