import { chromium } from 'playwright'; import { execSync } from 'child_process';
execSync('npx esbuild test/mix.js --bundle --format=iife --outfile=test/mix.out.js --log-level=error');
const b = await chromium.launch({ executablePath: process.env.CHROME }), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.addScriptTag({ path: 'test/mix.out.js' });
const r = await p.evaluate(() => mixTest()); console.log(JSON.stringify(r, null, 1)); await b.close();
const near = Math.min(...Object.values(r.apart).map(x => +x.split(',')[0].split(' ')[1])), loud = Math.max(...Object.values(r.guns).map(g => g.peak), r.auto_smg_peak, r.auto_rifle_peak, r.auto_pistol_peak); console.log(near >= 6 && loud < .95 && r.brass.peak > .08 ? 'PASS' : 'FAIL', 'closest pair', near, 'loudest', loud); process.exitCode = near >= 6 && loud < .95 ? 0 : 1;
