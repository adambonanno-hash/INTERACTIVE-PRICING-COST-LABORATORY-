const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:4173/INTERACTIVE-PRICING-COST-LABORATORY-/', { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: /Know your numbers/ }).waitFor();
  if (!(await page.getByText('$239', { exact: true }).count())) throw new Error('Market median was not rendered');

  await page.getByRole('button', { name: /Products & Pricing/ }).click();
  await page.getByRole('spinbutton', { name: /Price \(USD\)/ }).fill('349');
  if (!(await page.locator('.productmetrics').innerText()).includes('$234')) throw new Error('Payment fee did not recalculate contribution when price changed');
  await page.getByRole('button', { name: /Restore starter model/ }).click();

  await page.getByRole('button', { name: /Cost Structure/ }).click();
  const initialVariable = await page.locator('.kpi').nth(1).innerText();
  const firstAmount = page.locator('.costcard').first().locator('input[type=number]').first();
  await firstAmount.fill('80');
  if (initialVariable === await page.locator('.kpi').nth(1).innerText()) throw new Error('Expense editing did not update model');
  await page.getByRole('button', { name: /Add expense/ }).click();
  if (!(await page.getByText('New expense').count())) throw new Error('Add expense did not work');

  await page.getByRole('button', { name: /Products & Pricing/ }).click();
  await page.getByRole('button', { name: /Add scenario product/ }).click();
  if (!(await page.getByText('STUDENT SCENARIO').count())) throw new Error('Add product did not work');

  await page.getByRole('button', { name: /Scenarios/ }).click();
  await page.getByRole('button', { name: /Growth/ }).click();
  if (!(await page.getByText('Growth', { exact: true }).count())) throw new Error('Scenario selection failed');

  await page.getByRole('button', { name: /Decision Review/ }).click();
  await page.getByRole('button', { name: /Evaluate current model/ }).click();
  const ack = page.getByRole('checkbox', { name: /reviewed and acknowledge/i });
  if (await ack.count()) await ack.check();
  await page.getByLabel(/Why this price/i).fill('I chose this price to test a clear mid-market value position while I validate supplier costs, performance and customer demand.');
  await page.getByRole('button', { name: /Confirm my decision/ }).click();
  await page.getByText(/downloads ready/).waitFor();
  const downloadDir = path.join(__dirname, '..', 'verification-downloads');
  fs.mkdirSync(downloadDir, { recursive: true });
  const jsonPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Download JSON data/ }).click();
  const jsonDownload = await jsonPromise;
  const jsonPath = path.join(downloadDir, jsonDownload.suggestedFilename());
  await jsonDownload.saveAs(jsonPath);
  const handoff = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  if (!handoff.confirmation.confirmed || handoff.products[0].price !== 249) throw new Error('JSON snapshot failed confirmation consistency');
  const docxPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Download Word report/ }).click();
  const docxDownload = await docxPromise;
  const docxPath = path.join(downloadDir, docxDownload.suggestedFilename());
  await docxDownload.saveAs(docxPath);
  if (!fs.readFileSync(docxPath).subarray(0, 2).equals(Buffer.from([0x50, 0x4b]))) throw new Error('DOCX is not a ZIP-based Office document');
  await page.reload();
  await page.getByRole('button', { name: /Decision Review/ }).click();
  if (!(await page.getByText(/downloads ready/).count())) throw new Error('Confirmed decision did not persist across reload');
  if (errors.length) throw new Error(`Browser errors: ${errors.join('; ')}`);
  console.log(JSON.stringify({ status: 'passed', tested: ['initial dashboard render','cost editing','expense creation','product creation','scenario switching','pricing evaluation','warning acknowledgement','student confirmation','valid JSON download','DOCX ZIP structure','local persistence','zero browser page errors'], downloads: [jsonPath, docxPath], viewport: '1440x1000' }, null, 2));
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });

