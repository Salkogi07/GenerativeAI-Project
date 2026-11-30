// 최종 QA: 배포된 메인 앱에서 시연 경로를 같은 순서로 3회 실행하고 결과를 qa-result.json에 남겨요.
// 실행: node qa.cjs   (Chrome 필요, 로그인 없이 볼 수 있는 경로만 검사)
const p = require('puppeteer-core'), fs = require('fs'), path = require('path');
const APP = 'https://generative-ai-project-three.vercel.app/#';
const PIN = '53dd6b3c-96a2-47d7-b8ce-5e920ad0c83e'; // 리뷰가 달린 실제 핀
const BANNER = /서버에 연결되지 않았어요|데이터를 불러오지 못했어요|전국 검색을 쓸 수 없어요|전국 검색 서버에 문제가 있어요/;

const STEPS = [
  ['FN-01', '지도 홈: 지도와 핀이 보임', '/home', async pg => (await pg.$$('.leaflet-marker-icon')).length > 0 && !!(await pg.$('.leaflet-tile-loaded'))],
  ['FN-02', '검색: "공원" 결과가 나옴', '/search?q=공원', async (pg, t) => /공원/.test(t) && !/결과가 없어요/.test(t)],
  ['FN-03', '핀 상세: 이름·리뷰·길찾기가 보임', '/pin?id=' + PIN, async (pg, t) => /하늘고리세상/.test(t) && /리뷰\s*1/.test(t) && /길찾기/.test(t)],
  ['FN-04', '피드: 장소 사진·정렬이 보임', '/feed', async (pg, t) => /인기 많은 순/.test(t) && /찜 \d+ · 리뷰 \d+/.test(t)],
  ['EX-01', '예외: 없는 공유 링크는 "볼 수 없는 리스트예요"', '/shared?t=00000000-0000-4000-8000-000000000000', async (pg, t) => /볼 수 없는 리스트예요/.test(t)],
  ['EX-02', '예외: 없는 검색어는 빈 결과 안내', '/search?q=ㅋㅋㅋ없는장소ㅋㅋ', async (pg, t) => /없어요|찾지 못했어요/.test(t)],
];

(async () => {
  const b = await p.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const runs = [];
  for (let run = 1; run <= 3; run++) {
    const pg = await b.newPage();
    await pg.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    const res = [];
    for (const [id, name, route, check] of STEPS) {
      const t0 = Date.now();
      await pg.goto(APP + route, { waitUntil: 'networkidle2' });
      await new Promise(r => setTimeout(r, 2500));
      const text = await pg.evaluate(() => document.body.innerText);
      const ok = (await check(pg, text)) && !BANNER.test(text);
      res.push({ id, name, ok, ms: Date.now() - t0 });
    }
    runs.push({ run, at: new Date().toISOString(), res, jsErrors: errs });
    await pg.close();
    console.log(`run ${run}:`, res.map(r => `${r.id}=${r.ok ? 'pass' : 'FAIL'}`).join(' '), errs.length ? 'errors:' + errs.length : '');
  }
  await b.close();
  fs.writeFileSync(path.join(__dirname, 'qa-result.json'), JSON.stringify(runs, null, 2));
})();
