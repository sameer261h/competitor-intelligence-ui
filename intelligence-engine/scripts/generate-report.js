require('dotenv').config();

const fs = require('fs-extra');
const OpenAI = require('openai');

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

(async () => {

  try {

    // Arguments
    const competitor = process.argv[2];

    if (!competitor) {

      console.log(
        'Usage: node scripts/generate-report.js <competitor>'
      );

      process.exit(1);
    }

    // Paths
    const basePath = `outputs/${competitor}`;

    const reportsDir = `${basePath}/reports`;

    await fs.ensureDir(reportsDir);

    // Read extracted copy
    let extractedCopy = '';

    try {

      extractedCopy = await fs.readFile(
        `${basePath}/copy/extracted-copy.md`,
        'utf-8'
      );

    } catch (err) {

      console.log('No extracted copy found.');

    }

    // Read Google ads
    let googleAds = '';

    try {

      googleAds = await fs.readFile(
        `${basePath}/google-ads/data/${competitor}-google-ads.md`,
        'utf-8'
      );

    } catch (err) {

      console.log('No Google ads data found.');

    }

    // Read Facebook ads analysis
    let facebookAds = '';

    try {

      facebookAds = await fs.readFile(
        `${basePath}/reports/${competitor}-facebook-analysis.md`,
        'utf-8'
      );

    } catch (err) {

      console.log('No Facebook analysis found.');

    }

    // MASTER PROMPT
    const prompt = `
You are an elite competitive intelligence strategist.

Analyze the following competitor intelligence data.

Your task:
- identify positioning
- identify offer strategy
- identify emotional triggers
- identify funnel structure
- identify CTA patterns
- identify trust-building mechanisms
- identify conversion strategy
- identify weaknesses
- identify opportunities

Return a detailed markdown report.

# REPORT STRUCTURE

## Executive Summary
## Brand Positioning
## Landing Page Strategy
## Facebook Ads Strategy
## Google Ads Strategy
## Funnel Analysis
## Emotional Trigger Analysis
## CTA Analysis
## Trust-building Analysis
## Offer Strategy
## Weaknesses
## Opportunities
## Strategic Recommendations

---

# EXTRACTED WEBSITE COPY

${extractedCopy}

---

# GOOGLE ADS DATA

${googleAds}

---

# FACEBOOK ADS DATA

${facebookAds}
`;

    console.log('Generating report using OpenAI...');

    // OpenAI Request
    const response = await client.chat.completions.create({

      model: 'gpt-4.1-mini',

      messages: [
        {
          role: 'system',
          content:
            'You are a world-class marketing intelligence analyst.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],

      temperature: 0.7

    });

    const report =
      response.choices[0].message.content;

    // Save report
    await fs.writeFile(
      `${reportsDir}/master-report.md`,
      report
    );

    console.log(
      'Master report generated successfully.'
    );

  } catch (error) {

    console.error(error);

  }

})();