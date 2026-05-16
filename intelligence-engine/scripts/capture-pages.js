const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  try {

    // Arguments
    const competitor = process.argv[2];
    const url = process.argv[3];

    if (!competitor || !url) {
      console.log(
        'Usage: node scripts/capture-pages.js <competitor> <url>'
      );
      process.exit(1);
    }

    // Dynamic paths
    const screenshotsDir =
      `outputs/${competitor}/screenshots`;

    const rawHtmlDir =
      `outputs/${competitor}/raw-html`;

    // Create folders
    fs.mkdirSync(screenshotsDir, {
      recursive: true
    });

    fs.mkdirSync(rawHtmlDir, {
      recursive: true
    });

    // Launch browser
    const browser = await chromium.launch({
      headless: true
    });

    const page = await browser.newPage();

    console.log(`Opening ${url}`);

    // Open homepage
    await page.goto(url, {
      waitUntil: 'networkidle'
    });

    // Homepage screenshot
    await page.screenshot({
      path: `${screenshotsDir}/homepage.png`,
      fullPage: true
    });

    console.log('Homepage screenshot captured.');

    // Homepage HTML
    const homepageHtml = await page.content();

    fs.writeFileSync(
      `${rawHtmlDir}/homepage.html`,
      homepageHtml
    );

    console.log('Homepage HTML saved.');

    // Collect all links
    const links = await page.$$eval(
      'a',
      anchors => anchors.map(a => a.href)
    );

    // Internal links only
    const internalLinks = links.filter(link =>
      link.startsWith(url)
    );

    // Remove duplicates
    const uniqueLinks = [...new Set(internalLinks)];

    console.log(
      `Found ${uniqueLinks.length} internal links`
    );

    // Limit pages
    const pagesToCapture =
      uniqueLinks.slice(0, 5);

    for (const link of pagesToCapture) {

      try {

        console.log(`Capturing: ${link}`);

        await page.goto(link, {
          waitUntil: 'networkidle'
        });

        // Clean filename
        let safeFileName =
          link
            .replace(url, '')
            .replace(/\//g, '-')
            .replace(/[^a-zA-Z0-9-]/g, '');

        if (!safeFileName) {
          safeFileName = 'homepage';
        }

        // Screenshot
        await page.screenshot({
          path:
            `${screenshotsDir}/${safeFileName}.png`,
          fullPage: true
        });

        // HTML
        const pageHtml = await page.content();

        fs.writeFileSync(
          `${rawHtmlDir}/${safeFileName}.html`,
          pageHtml
        );

      } catch (err) {

        console.log(`Skipping ${link}`);

      }
    }

    await browser.close();

    console.log('Capture completed.');

  } catch (error) {

    console.error(error);

  }
})();