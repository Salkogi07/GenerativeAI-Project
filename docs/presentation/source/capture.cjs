// 발표 자료용 화면 캡처: 메인 앱(배포 주소)과 프로토타입·와이어프레임(file://)
const p = require('puppeteer-core'), path = require('path');
const APP = 'https://generative-ai-project-three.vercel.app/#';
const ROOT = path.resolve(__dirname, '../../..').split(path.sep).join('/');
const PROTO = 'file:///' + ROOT + '/docs/prototype/pages/';
const WIRE = 'file:///' + ROOT + '/docs/wireframe/v0.6/prototype/pages/';
const OUT = path.join(__dirname, 'img');
const shots = process.argv.slice(2);
(async () => {
  const b = await p.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const pg = await b.newPage();
  await pg.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const go = async (url, wait = 2500) => { await pg.goto(url, { waitUntil: 'networkidle2' }); await new Promise(r => setTimeout(r, wait)); };
  const snap = async n => { await pg.screenshot({ path: path.join(OUT, n + '.png') }); console.log('saved', n); };
  // 프로토타입·와이어프레임은 데모 계정으로 로그인한 상태로 찍어요
  const login = async (base, who = 'demo@pinit.kr') => { await go(base + 'login.html', 300); await pg.evaluate(w => localStorage.setItem('pinit.session', JSON.stringify(w)), who); };
  for (const s of shots) {
    const [kind, name, route, who] = s.split('|');
    if (kind === 'app') await go(APP + route, 4000);
    else { const base = kind === 'proto' ? PROTO : WIRE; await login(base, who || 'demo@pinit.kr'); await go(base + route, 1500); }
    await snap(name);
  }
  await b.close();
})();
