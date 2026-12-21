/* Optional browser checks. Run with Vite at UI_BASE_URL (default localhost:5178).
 * Use a separately installed Playwright via PLAYWRIGHT_MODULE_PATH when necessary.
 */
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const baseURL = process.env.UI_BASE_URL || 'http://127.0.0.1:5178';

async function main() {
  fs.mkdirSync('work', {recursive:true});
  const browser = await chromium.launch({
    ...(process.env.UI_BROWSER_PATH ? {executablePath:process.env.UI_BROWSER_PATH} : {channel:process.env.UI_BROWSER_CHANNEL || 'chrome'}),
    headless:true,
  });
  let checks = 0;
  const passed = name => { checks++; console.log(`PASS ${name}`); };
  try {
    const context = await browser.newContext({baseURL, viewport:{width:320,height:740}});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('/test');
    await page.getByRole('heading', {name:'Fer test',exact:true}).waitFor();
    await page.getByRole('checkbox', {name:'Basic background',exact:true}).waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'), 'ca');
    assert.equal(await page.locator('.test-selection__item').count(), 75);
    passed('direct /test on a fresh browser bootstraps all 75 topics');

    await page.getByRole('button', {name:'Ajustos'}).click();
    await page.getByRole('radio', {name:'Veure respostes al final',exact:true}).check();
    await page.keyboard.press('Escape');
    assert.equal(await page.getByRole('button', {name:'Ajustos'}).getAttribute('aria-expanded'), 'false');
    assert.equal(await page.getByRole('button', {name:'Ajustos'}).evaluate(el => el === document.activeElement), true);
    passed('settings are keyboard operable and Escape restores focus');

    await page.getByRole('checkbox', {name:'Basic background',exact:true}).check();
    await page.getByRole('combobox').selectOption('10');
    await page.getByRole('checkbox', {name:/Mode Flash/}).check();
    await page.getByRole('button', {name:'⚡ Començar Flash',exact:true}).click();
    await page.locator('.question-card').waitFor();
    const first = await page.locator('.question-card__text').innerText();
    await page.locator('.option-btn').first().click();
    assert.equal(await page.locator('.option-btn[data-state="correct"]').count(), 0);
    await page.getByRole('button', {name:'Següent →',exact:true}).waitFor();
    assert.equal(await page.locator('.question-card__text').innerText(), first);
    passed('Flash with correction at the end exposes no solution and offers advancement');
    for (let i=0;i<10;i++) {
      const finish = page.getByRole('button', {name:'Veure resultat',exact:true});
      if (await finish.count()) { await finish.click(); break; }
      await page.getByRole('button', {name:'Següent →',exact:true}).click();
      await page.locator('.option-btn').first().click();
    }
    await page.getByRole('heading', {name:'Resultat del test',exact:true}).waitFor();
    assert.match(await page.locator('.result-score').innerText(), /\/ 6 correctes/);
    assert.equal(await page.locator('.result-option').count() > 0, true);
    await page.screenshot({path:'work/ui-result-320.png',fullPage:true});
    passed('Flash test completes with all 6 available questions when 10 were requested, at 320px');

    await page.getByRole('button', {name:'Repetir test',exact:true}).click();
    await page.locator('.test-running--flash').waitFor();
    await page.getByRole('button', {name:'← Sortir del test',exact:true}).click();
    await page.getByRole('button', {name:'Ajustos'}).click();
    await page.getByRole('radio', {name:'Veure resposta en respondre',exact:true}).check();
    await page.keyboard.press('Escape');
    await page.getByRole('button', {name:'⚡ Començar Flash',exact:true}).click();
    await page.locator('.option-btn').first().click();
    await page.getByRole('button', {name:'← Sortir del test',exact:true}).click();
    await page.waitForTimeout(1000);
    assert.equal(await page.locator('.test-running').count(), 0);
    passed('repeat preserves Flash; exiting cancels pending progression');

    await page.goto('/review/section/' + encodeURIComponent('7 Physical Design'));
    await page.locator('.question-card').waitFor();
    for (let i=0;i<22;i++) await page.getByRole('button', {name:'Següent →',exact:true}).click();
    assert.equal(await page.locator('.jumper-wrap button[aria-current="true"]').innerText(), '23');
    assert.ok(await page.locator('.jumper-wrap button').count() <= 20);
    await page.screenshot({path:'work/ui-section-320.png',fullPage:true});
    passed('section review keeps the current question reachable after item 20');

    await page.goto('/topic/absent');
    await page.getByText('No hi ha preguntes en aquest tema.').waitFor();
    await page.goto('/review/section/' + encodeURIComponent('100% absent'));
    await page.getByText('No hi ha preguntes en aquest tema.').waitFor();
    await page.goto('/nonexistent');
    await page.getByRole('heading', {name:'Pàgina no trobada'}).waitFor();
    await page.goto('/result');
    await page.getByText('Resum i errors (fes un test per veure el resultat).').waitFor();
    passed('unknown topic, literal percent route, unknown page and missing result have empty states');

    for (const width of [320,375,768,1280]) {
      await page.setViewportSize({width,height:800});
      await page.goto('/topics');
      await page.getByRole('heading', {name:'Temes',exact:true}).waitFor();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    }
    passed('topics have no horizontal overflow at 320, 375, 768 and 1280px');

    await page.setViewportSize({width:320,height:740});
    await page.goto('/test');
    await page.getByRole('checkbox', {name:'Basic background',exact:true}).check();
    await page.getByRole('button', {name:'Ajustos'}).click();
    await page.getByRole('radio', {name:'Fosc',exact:true}).check();
    await page.keyboard.press('Escape');
    const colors = await page.getByRole('button', {name:'Començar test',exact:true}).evaluate(el => {
      const style = getComputedStyle(el);
      return [style.color,style.backgroundColor];
    });
    const luminance = rgb => rgb.match(/\d+/g).slice(0,3).map(Number).map(v => v/255).map(v => v<=0.04045 ? v/12.92 : ((v+0.055)/1.055)**2.4).reduce((sum,v,i) => sum + v*[0.2126,0.7152,0.0722][i], 0);
    const [a,b] = colors.map(luminance);
    assert.ok((Math.max(a,b)+0.05)/(Math.min(a,b)+0.05)>=4.5);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    await page.screenshot({path:'work/ui-dark-320.png',fullPage:true});
    passed('dark primary text meets 4.5:1 contrast and config fits at 320px');

    await page.evaluate(() => localStorage.setItem('test-selected-topics','null'));
    await page.goto('/test');
    await page.getByRole('heading', {name:'Fer test',exact:true}).waitFor();
    assert.equal(await page.getByRole('button',{name:'Començar test',exact:true}).isDisabled(), true);
    passed('malformed localStorage selection does not crash or start an empty test');
    assert.deepEqual(errors, []);
    passed('no uncaught browser errors');
    await context.close();

    const empty = await browser.newContext({baseURL});
    const emptyPage = await empty.newPage();
    await emptyPage.goto('/review/failed');
    await emptyPage.getByText('No tens preguntes fallades.', {exact:false}).waitFor();
    passed('failed review on a fresh browser has an informative empty state');
    await empty.close();

    const failed = await browser.newContext({baseURL});
    const failurePage = await failed.newPage();
    await failurePage.route('**/data/questions.json', route => route.fulfill({status:503,body:'Unavailable'}));
    await failurePage.goto('/test');
    await failurePage.getByRole('alert').waitFor();
    assert.equal(await failurePage.getByRole('button',{name:'Començar test',exact:true}).count(), 0);
    passed('failed bootstrap shows an alert instead of an unusable test');
    await failed.close();
    console.log(`${checks} browser checks passed`);
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
