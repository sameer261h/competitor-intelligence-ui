const { chromium } = require('playwright');
const fs = require('fs');

(async () => {

  try {

    // Arguments
    const competitor = process.argv[2];
    const url = process.argv[3];

    if (!competitor || !url) {

      console.log(
        'Usage: node scripts/extract-copy.js <competitor> <url>'
      );

      process.exit(1);
    }

    // Dynamic output folder
    const copyDir =
      `outputs/${competitor}/copy`;

    // Create folder
    fs.mkdirSync(copyDir, {
      recursive: true
    });

    // Launch browser
    const browser = await chromium.launch({
      headless: true
    });

    const page = await browser.newPage();

    console.log(`Opening ${url}`);

    // Open page
    await page.goto(url, {
      waitUntil: 'networkidle'
    });

    // Extract content
    const extractedData = await page.evaluate(() => {

      const getText = (selector) => {

        return Array
          .from(document.querySelectorAll(selector))
          .map(el => el.innerText.trim())
          .filter(text => text.length > 0);

      };

      return {

        title: document.title,

        headlines: [
          ...getText('h1'),
          ...getText('h2')
        ],

        paragraphs: getText('p'),

        buttons: getText('button'),

        links: getText('a'),

        pricing:
          Array.from(
            document.body.innerText.match(
              /\$?\d+[\/\w]*/g
            ) || []
          ),

        pageText: document.body.innerText

      };

    });

    // Save JSON
    fs.writeFileSync(
      `${copyDir}/extracted-copy.json`,
      JSON.stringify(
        extractedData,
        null,
        2
      )
    );

    // Markdown summary
    const markdown = `
# Extracted Copy

## Page Title

${extractedData.title}

---

# Headlines

${extractedData.headlines
        .map(h => `- ${h}`)
        .join('\n')}

---

# Buttons / CTAs

${extractedData.buttons
        .map(b => `- ${b}`)
        .join('\n')}

---

# Pricing Mentions

${extractedData.pricing
        .map(p => `- ${p}`)
        .join('\n')}

---

# Sample Paragraphs

${extractedData.paragraphs
        .slice(0, 20)
        .map(p => `- ${p}`)
        .join('\n')}
`;

    // Save markdown
    fs.writeFileSync(
      `${copyDir}/extracted-copy.md`,
      markdown
    );

    console.log(
      'Copy extraction completed.'
    );

    await browser.close();

  } catch (error) {

    console.error(error);

  }

})();