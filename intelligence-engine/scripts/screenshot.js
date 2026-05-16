const { chromium } = require('playwright');
const fs = require('fs');

(async () => {

  try {

    // Arguments
    const competitor = process.argv[2];
    const url = process.argv[3];

    if (!competitor || !url) {

      console.log(
        'Usage: node scripts/screenshot.js <competitor> <url>'
      );

      process.exit(1);
    }

    // Dynamic folder
    const screenshotsDir =
      `outputs/${competitor}/screenshots`;

    // Create folder
    fs.mkdirSync(
      screenshotsDir,
      { recursive: true }
    );

    // Launch browser
    const browser =
      await chromium.launch({
        headless: true
      });

    const page =
      await browser.newPage();

    console.log(`Opening ${url}`);

    // Open page
    await page.goto(url, {
      waitUntil: 'networkidle'
    });

    // Capture screenshot
    await page.screenshot({
      path:
        `${screenshotsDir}/homepage.png`,
      fullPage: true
    });

    console.log(
      'Screenshot captured successfully.'
    );

    await browser.close();

  } catch (error) {

    console.error(error);

  }

})();