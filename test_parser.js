const fs = require('fs');
const html = fs.readFileSync('psx_mebl.html', 'utf-8');

function parsePSXHtml(html, symbol) {
  let price = null;
  let change = 0;

  try {
    const pricePatterns = [
      /quote__close[^>]*>\s*(?:Rs\.?\s*)?([0-9,]+\.?\d*)/i,
      /Current\s*Price[^>]*>\s*([0-9,]+\.?\d*)/i,
      /class="[^"]*price[^"]*"[^>]*>\s*([0-9,]+\.?\d*)/i,
      /Rs\.?\s*([0-9,]+\.?\d*)/i,
      /PKR\s*([0-9,]+\.?\d*)/i,
      /<(?:span|div|td)[^>]*>\s*([0-9]{2,5}\.\d{2})\s*<\//i,
    ];

    for (const pattern of pricePatterns) {
      const match = html.match(pattern);
      if (match) {
        price = parseFloat(match[1].replace(/,/g, ''));
        if (price > 0 && price < 100000) break;
      }
    }

    const changePatterns = [
      /quote__change[^>]*>[^(]*\(([+-]?\d+\.?\d*)%\)/i,
      /Change[^>]*>[^(]*\(([+-]?\d+\.?\d*)%\)/i,
      /([+-]\d+\.?\d*)%/i,
    ];

    for (const pattern of changePatterns) {
      const match = html.match(pattern);
      if (match) {
        change = parseFloat(match[1]);
        break;
      }
    }
  } catch (e) {
    console.warn(`Parse error for ${symbol}:`, e);
  }

  if (!price || isNaN(price)) {
    return { price: null, change: 0, error: true };
  }
  return { price, change };
}

console.log(parsePSXHtml(html, 'MEBL'));
