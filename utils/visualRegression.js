
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');
const { expect } = require('chai');

async function assertVisual(driver, testName) {
    const baselineDir = path.join(__dirname, '..', 'visual-baseline');
    const screenshotDir = path.join(__dirname, '..', 'screenshots');

    fs.mkdirSync(baselineDir, { recursive: true });
    fs.mkdirSync(screenshotDir, { recursive: true });

    const baselinePath = path.join(baselineDir, `${testName}.png`);
    const actualPath = path.join(screenshotDir, `${testName}.png`);
    const diffPath = path.join(screenshotDir, `${testName}-diff.png`);

    const screenshot = await driver.takeScreenshot();
    const actualBuffer = Buffer.from(screenshot, 'base64');

    fs.writeFileSync(actualPath, actualBuffer);

    // First run: create baseline
    if (process.env.UPDATE_VISUAL_BASELINE === '1') {
        fs.writeFileSync(baselinePath, actualBuffer);
        console.log(`Baseline created: ${testName}`);
        return;
    }

    // Check baseline availability
    expect(
        fs.existsSync(baselinePath),
        `Baseline not found: ${testName}.png`
    ).to.equal(true);

    const baseline = PNG.sync.read(fs.readFileSync(baselinePath));
    const actual = PNG.sync.read(actualBuffer);

    // Check image dimensions
    expect(actual.width).to.equal(baseline.width);
    expect(actual.height).to.equal(baseline.height);

    const pixelmatch = (await import('pixelmatch')).default;

    const diff = new PNG({
        width: baseline.width,
        height: baseline.height
    });

    const differentPixels = pixelmatch(
        baseline.data,
        actual.data,
        diff.data,
        baseline.width,
        baseline.height,
        { threshold: 0.1 }
    );

    fs.writeFileSync(diffPath, PNG.sync.write(diff));

    const totalPixels = baseline.width * baseline.height;
    const differenceRatio = differentPixels / totalPixels;

    console.log(
        `${testName}: ${(differenceRatio * 100).toFixed(2)}% visual difference`
    );

    expect(
        differenceRatio,
        `Visual regression detected in ${testName}`
    ).to.be.at.most(0.02);
}

module.exports = assertVisual;
