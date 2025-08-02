const puppeteer = require('puppeteer');

async function scrapeThairath() {
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();

  try {
    await page.goto('https://www.thairath.co.th/news', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.css-1g20a2a a.css-1b6l7vc', { timeout: 5000 }); // รอข่าวโหลด

    const articles = await page.evaluate(() => {
      const nodes = document.querySelectorAll('.css-1g20a2a a.css-1b6l7vc');
      return Array.from(nodes).map(el => ({
        title: el.innerText.trim(),
        link: el.href,
      }));
    });

    console.log('ข่าวที่ดึงได้:', articles);
  } catch (err) {
    console.error('❌ Error scraping:', err);
  } finally {
    await browser.close();
  }
}

scrapeThairath();
