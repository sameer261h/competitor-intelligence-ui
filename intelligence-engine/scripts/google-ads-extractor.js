const { chromium } = require('playwright');
const fs = require('fs-extra');

(async () => {

  // Arguments
  const competitor = process.argv[2];
  const advertiser = process.argv[3];

  if (!competitor || !advertiser) {

    console.log(
      'Usage: node scripts/google-ads-extractor.js <competitor> <advertiser>'
    );

    process.exit(1);
  }

  // Dynamic paths
  const screenshotsDir =
    `outputs/${competitor}/google-ads/screenshots`;

  const dataDir =
    `outputs/${competitor}/google-ads/data`;

  // Create folders
  await fs.ensureDir(screenshotsDir);
  await fs.ensureDir(dataDir);

  // Launch browser
  const browser = await chromium.launch({
    headless: true
  });

  const page = await browser.newPage();

  console.log(
    `Searching Google Ads Transparency for: ${advertiser}`
  );

  // Open Google Ads Transparency
  await page.goto(
    'https://adstransparency.google.com/',
    {
      waitUntil: 'networkidle'
    }
  );

  // Wait for page load
  await page.waitForTimeout(4000);

  // Search input
  const input =
    page.locator('input').first();

  await input.fill(advertiser);

  await page.keyboard.press('Enter');

  console.log('Searching ads...');

  // Wait for results
  await page.waitForTimeout(8000);

  // Scroll several times
  for (let i = 0; i < 5; i++) {

    await page.mouse.wheel(0, 5000);

    await page.waitForTimeout(3000);

  }

  // Screenshot
  await page.screenshot({
    path:
      `${screenshotsDir}/${competitor}-google-ads.png`,
    fullPage: true
  });

  // Extract visible text
  const ads = await page.evaluate(() => {

    return {
      extractedText:
        document.body.innerText
    };

  });

  // Save JSON
  await fs.writeJson(
    `${dataDir}/${competitor}-google-ads.json`,
    ads,
    { spaces: 2 }
  );

  // Markdown summary
  const markdown = `
# Google Ads Analysis

## Competitor

${competitor}

---

# Advertiser

${advertiser}

---

# Extracted Ads Text

${ads.extractedText.slice(0, 15000)}
`;

  // Save markdown
  await fs.writeFile(
    `${dataDir}/${competitor}-google-ads.md`,
    markdown
  );

  console.log(
    'Google ads extraction completed.'
  );

  await browser.close();

})();