import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs-extra';
import path from 'path';

const execAsync = promisify(exec);

export async function POST(req: Request) {

  try {

    const body = await req.json();

    const url = body.url;

    if (!url) {

      return Response.json({
        error: 'URL required'
      });

    }

    // Competitor slug
    const competitor =
      new URL(url)
        .hostname
        .replace('www.', '')
        .split('.')[0]
        .toLowerCase();

    // Intelligence engine root
    const enginePath = path.join(
      process.cwd(),
      'intelligence-engine'
    );

    console.log('Running intelligence pipeline...');

    // Screenshot
    await execAsync(
      `node scripts/screenshot.js ${competitor} ${url}`,
      {
        cwd: enginePath
      }
    );

    // Copy extraction
    await execAsync(
      `node scripts/extract-copy.js ${competitor} ${url}`,
      {
        cwd: enginePath
      }
    );

    // Capture pages
    await execAsync(
      `node scripts/capture-pages.js ${competitor} ${url}`,
      {
        cwd: enginePath
      }
    );

    // Google ads
    await execAsync(
      `node scripts/google-ads-extractor.js ${competitor} "${competitor}"`,
      {
        cwd: enginePath
      }
    );

    // Generate report
    await execAsync(
      `node scripts/generate-report.js ${competitor}`,
      {
        cwd: enginePath
      }
    );

    // Final report path
    const reportPath = path.join(
      enginePath,
      'outputs',
      competitor,
      'reports',
      'master-report.md'
    );

    const report =
      await fs.readFile(
        reportPath,
        'utf-8'
      );

    return Response.json({
      success: true,
      competitor,
      report
    });

  } catch (error) {

    console.error(error);

    return Response.json({
      error: 'Analysis failed'
    });

  }

}