// Pin it! 최종 발표 자료(pptx)를 만들어요.
// 실행: cd docs/presentation/source && npm install && node build_deck.js
// 화면 캡처를 새로 찍으려면: node capture.cjs (사용법은 capture.cjs 맨 위)
const path = require('path');
const pptxgen = require('pptxgenjs');
const QR = require('qrcode');

const OUT = path.join(__dirname, 'build', '팀 생성됨 발표.pptx'); // PDF로 내보내기 전 중간 파일 (git 제외)
const IMG = n => path.join(__dirname, 'img', n + '.png');
const APP_URL = 'https://generative-ai-project-three.vercel.app/';
const NOTION = 'https://app.notion.com/p/3dc530af0e9c8003b136d3db149cff37';
const GITHUB = 'https://github.com/Salkogi07/GenerativeAI-Project';
const VER = 'PRD v0.8 / 메인 앱 v2.7';

// 색: 원래 발표 자료와 같은 하늘색·남색·노랑
const K = {
  navy: '17375E', blue: '1B75BB', sky: 'BDE4F9', ice: 'E8F4FD', line: 'C9DFF0',
  yellow: 'FFD54F', cream: 'FFF4CC', gray: '5A6B7B', ink: '2B3A4A', white: 'FFFFFF', dash: '4A5A6A',
};
const FONT = 'Malgun Gothic';
const W = 13.333, M = 0.5;

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';
pres.title = 'Pin it! 최종 프로젝트 발표';
pres.author = '팀 생성됨';
pres.theme = { headFontFace: FONT, bodyFontFace: FONT };

pres.defineSlideMaster({
  title: 'CONTENT',
  background: { color: K.white },
  objects: [{ rect: { x: 0, y: 0, w: W, h: 0.12, fill: { color: K.sky } } }],
});
pres.defineSlideMaster({ title: 'COVER', background: { color: K.ice } });

const shadow = () => ({ type: 'outer', color: '8FA3B5', blur: 6, offset: 2, angle: 90, opacity: 0.35 });
const T = (s, text, o) => s.addText(text, { fontFace: FONT, isTextBox: true, margin: 0, valign: 'top', color: K.ink, ...o });

let page = 0;
function slide({ kicker, title, sub, source, foot, section }) {
  page++;
  const s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: section });
  s.addShape(pres.shapes.RECTANGLE, { x: M, y: 0.45, w: 0.1, h: 0.36, fill: { color: K.yellow } });
  T(s, kicker, { x: M + 0.22, y: 0.45, w: 8, h: 0.36, fontSize: 16, bold: true, color: K.blue, valign: 'middle' });
  T(s, title, { x: M, y: 0.95, w: W - 2 * M, h: 0.75, fontSize: 32, bold: true, color: K.navy, valign: 'middle' });
  if (sub) T(s, sub, { x: M, y: 1.72, w: W - 2 * M, h: 0.4, fontSize: 16, color: K.gray, valign: 'middle' });
  if (source) {
    s.addShape(pres.shapes.RECTANGLE, { x: M, y: 6.42, w: W - 2 * M, h: 0.42, fill: { color: K.cream } });
    T(s, '근거 자료', { x: M + 0.2, y: 6.42, w: 1.2, h: 0.42, fontSize: 12, bold: true, color: K.blue, valign: 'middle' });
    T(s, source, { x: M + 1.45, y: 6.42, w: W - 2 * M - 1.6, h: 0.42, fontSize: 12, valign: 'middle' });
  }
  footer(s, foot, true);
  return s;
}
function footer(s, foot, num) {
  T(s, foot, { x: M, y: 6.98, w: 7, h: 0.3, fontSize: 11, color: K.gray, valign: 'middle' });
  T(s, [{ text: '팀 노션', options: { hyperlink: { url: NOTION } } }], { x: 9.3, y: 6.98, w: 1, h: 0.3, fontSize: 11, color: K.blue, valign: 'middle', underline: true });
  T(s, [{ text: 'GitHub', options: { hyperlink: { url: GITHUB } } }], { x: 10.5, y: 6.98, w: 1, h: 0.3, fontSize: 11, color: K.blue, valign: 'middle', underline: true });
  if (num) T(s, String(page).padStart(2, '0'), { x: 11.9, y: 6.95, w: 0.93, h: 0.35, fontSize: 15, bold: true, color: K.blue, align: 'right', valign: 'middle' });
}
// 둥근 카드: 제목 + 본문. dashed면 '미선정·제외' 느낌
function card(s, x, y, w, h, { tag, head, body, fill = K.ice, dashed, bodySize = 16, headSize = 21 }) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.22, fill: { color: dashed ? K.white : fill },
    line: dashed ? { color: K.dash, width: 1.75, dashType: 'dash' } : { color: K.line, width: 1 },
    shadow: dashed ? undefined : shadow(),
  });
  let yy = y + 0.28;
  if (tag) { T(s, tag, { x: x + 0.28, y: yy, w: w - 0.56, h: 0.3, fontSize: 13, bold: true, color: dashed ? K.gray : K.blue }); yy += 0.38; }
  if (head) { T(s, head, { x: x + 0.28, y: yy, w: w - 0.56, h: 0.5, fontSize: headSize, bold: true, color: K.navy }); yy += 0.62; }
  if (body) T(s, body, { x: x + 0.28, y: yy, w: w - 0.56, h: y + h - yy - 0.2, fontSize: bodySize, color: K.ink, lineSpacingMultiple: 1.15 });
}
// 휴대폰 틀 안에 화면 캡처 (캡처 비율 390:844)
function phone(s, img, x, y, h) {
  const iw = (h - 0.16) * 390 / 844, w = iw + 0.16;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.16, fill: { color: K.navy }, shadow: shadow() });
  s.addImage({ path: IMG(img), x: x + 0.08, y: y + 0.08, w: iw, h: h - 0.16 });
  return w;
}
const pill = (s, text, x, y, w, fill, color = K.navy, size = 12) => {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 0.32, rectRadius: 0.16, fill: { color: fill } });
  T(s, text, { x, y, w, h: 0.32, fontSize: size, bold: true, color, align: 'center', valign: 'middle' });
};

(async () => {
  // ---------- 1. 표지 ----------
  page++;
  {
    pres.addSection({ title: '표지' });
    const s = pres.addSlide({ masterName: 'COVER', sectionTitle: '표지' });
    s.addShape(pres.shapes.RECTANGLE, { x: 8.85, y: 0, w: W - 8.85, h: 7.5, fill: { color: K.sky } });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 9.35, y: 5.35, w: 3.5, h: 1.3, rectRadius: 0.2, fill: { color: K.yellow } });
    phone(s, 'app-home', 9.95, 0.75, 5.6);
    T(s, '생성형 AI 활용  /  최종 프로젝트 발표', { x: 0.85, y: 0.8, w: 7.5, h: 0.4, fontSize: 18, bold: true, color: K.blue });
    T(s, 'Pin it!', { x: 0.85, y: 1.7, w: 7.5, h: 1.3, fontSize: 66, bold: true, color: K.navy, valign: 'middle' });
    T(s, '광고 여부가 드러난 리뷰와 함께\n위치 핀과 리스트를 찾고 공유하는 모바일 웹 서비스', { x: 0.85, y: 3.35, w: 7.7, h: 1.1, fontSize: 22, color: K.ink, lineSpacingMultiple: 1.2 });
    s.addShape(pres.shapes.LINE, { x: 0.85, y: 5.0, w: 7.4, h: 0, line: { color: 'A9B8C6', width: 1.5 } });
    T(s, '팀 생성됨  |  동우 · 재민 · 지율', { x: 0.85, y: 5.2, w: 7.4, h: 0.4, fontSize: 18, color: K.gray });
    T(s, VER + '  ·  2026.11.27 기준', { x: 0.85, y: 5.65, w: 7.4, h: 0.4, fontSize: 18, color: K.gray });
    T(s, [{ text: APP_URL, options: { hyperlink: { url: APP_URL } } }], { x: 0.85, y: 6.15, w: 7.4, h: 0.35, fontSize: 13, color: K.blue, underline: true });
    T(s, '화면: 배포된 메인 앱 지도 홈', { x: 9.35, y: 6.75, w: 3.5, h: 0.3, fontSize: 11, color: K.navy, align: 'center' });
  }

  // ---------- 목차 ----------
  pres.addSection({ title: '목차' });
  {
    const s = slide({ section: '목차', kicker: '목차', title: '발표 순서', sub: '4~13주차 프로젝트 과정과 최종 결과를 보고드립니다.', source: 'PRD §1~7: 프로젝트 소개 → 사용자·문제 → 범위 → 구조 → 기능 → 테스트 → 일정', foot: '4~13주차 · PRD v0.8 목차 및 CHANGELOG.md' });
    const items = ['선정 과정과 선택', '문제 인식', '설계', '구현', 'AI 활용', '보완·고도화', '검증·개선', '결과·한계'];
    items.forEach((t, i) => {
      const x = M + (i % 2) * 6.27, y = 2.35 + Math.floor(i / 2) * 0.98, w = 6.06;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 0.8, rectRadius: 0.15, fill: { color: K.ice }, shadow: shadow() });
      T(s, String(i + 1).padStart(2, '0'), { x: x + 0.3, y, w: 0.8, h: 0.8, fontSize: 22, bold: true, color: K.blue, valign: 'middle' });
      T(s, t, { x: x + 1.2, y, w: w - 1.4, h: 0.8, fontSize: 22, bold: true, color: K.navy, valign: 'middle' });
    });
  }

  // ---------- 선정 과정과 선택 ----------
  pres.addSection({ title: '선정 과정과 선택' });
  {
    const s = slide({ section: '선정 과정과 선택', kicker: '01  선택', title: '관심사에서 문제 후보 27개를 찾았습니다', sub: '팀원마다 출발점을 하나 정하고, 관심 주제·타깃·최근 변화 세 관점으로 문제를 3개씩 찾았습니다.', source: '팀 노션 4주차: 팀원별 출발점과 문제 후보 / 5주차 실습1: 아이디어 후보군 / 기획서 v1: "4주차 문제 후보 6"', foot: '4~5주차 · 팀 노션 4주차·5주차' });
    [['출발점 3개', '팀원별 관심사', K.sky], ['문제 후보 27개', '3관점 × 3개 × 3명', K.sky], ['아이디어 3개', '5주차, 팀원별 1개', K.cream]].forEach(([h, b, c], i) => {
      const x = M + i * 4.17;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.3, w: 3.75, h: 0.85, rectRadius: 0.15, fill: { color: c }, shadow: shadow() });
      T(s, [{ text: h, options: { bold: true, fontSize: 19, color: K.navy } }, { text: '  ' + b, options: { fontSize: 13, color: K.gray } }], { x, y: 2.3, w: 3.75, h: 0.85, align: 'center', valign: 'middle' });
      if (i < 2) T(s, '→', { x: x + 3.75, y: 2.3, w: 0.42, h: 0.85, fontSize: 20, bold: true, color: K.blue, align: 'center', valign: 'middle' });
    });
    [['김동우', '업무용 메신저', '알림·앱 전환·소규모 사업자 운영 등 문제 후보 9개\n→ 웹사이트 빌더', K.white],
     ['송지율', 'AI 관련 뉴스', 'AI 성능 발표 해석·게임 개발 협업 등 문제 후보 9개\n→ 숏폼 제한', K.white],
     ['최재민', '데이트코스 추천', '문제 후보 6: 광고·협찬 정보가 넘쳐 믿을 만한 추천을 찾기 피로함\n→ Pin it!', K.cream]]
      .forEach(([who, start, body, fill], i) => card(s, M + i * 4.17, 3.4, 3.95, 2.8, { tag: who + ' · 출발점', head: start, body, fill, headSize: 21, bodySize: 15 }));
  }
  {
    const s = slide({ section: '선정 과정과 선택', kicker: '01  선택', title: '세 아이디어 중 Pin it!을 골랐습니다', sub: '초기 비교 결과와 이후 구체화된 선택 방향을 함께 제시합니다.', source: '초기 비교표: 웹 빌더 21점, 숏폼 15점, 맵 빌더 17점 (문서 기재값)', foot: '4~7주차 · 아이디어 비교 PDF 7쪽 / 기획서 v1 §4·7' });
    const c = [
      { tag: '미선정', head: '웹사이트 빌더', body: '21점 · 초기 평가\n모듈 배치 구현은 가능하나 반응형 설계와 경쟁 서비스 차별화가 어려웠습니다.', dashed: true },
      { tag: '미선정', head: '숏폼 제한', body: '15점 · 초기 평가\nOS 권한과 자동 추적 제약으로 구현 난도가 높았습니다.', dashed: true },
      { tag: '최종 선정', head: 'Pin it!', body: '17점 · 초기 평가\n지도 핀 추가·설명·공유의 MVP 흐름과 광고 표시 방향을 구체화했습니다.', fill: K.white },
    ];
    c.forEach((o, i) => card(s, M + i * 4.17, 2.35, 3.95, 3.6, { ...o, headSize: 24 }));
  }
  {
    const s = slide({ section: '선정 과정과 선택', kicker: '01  선택', title: '검토하면서 서비스 방향을 좁혔습니다', sub: '기술적 위험과 차별화에 대한 반론을 설계에 반영했습니다.', source: '기획서 §4·6: 기존 지도와의 차별성 반론 및 AI 환각 위험을 검토', foot: '7주차 · 기획서 v1 §4·6·7 / PRD v0.8 §2-3' });
    [['샘플 확인', '검색·필터·핀 추가·로컬 저장이 동작하는 샘플을 확인했습니다.'],
     ['AI 위험 검토', '없는 장소와 잘못된 좌표 위험을 고려해 검색 API 중심으로 전환하고 AI 추천은 범위에서 제외했습니다.'],
     ['차별화 방향', '기존 지도 서비스와의 차이를 위해 공개 위치 핀, 광고 표시와 신고, 리스트 공유에 집중했습니다.']]
      .forEach(([h, b], i) => card(s, M + i * 4.17, 2.35, 3.95, 3.85, { head: h, body: b, fill: K.white, bodySize: 18, headSize: 24 }));
  }

  // ---------- 문제 인식 ----------
  pres.addSection({ title: '문제 인식' });
  {
    const s = slide({ section: '문제 인식', kicker: '02  문제 인식', title: '광고 후기는 믿기 어렵고, 위치는 남기기 어렵습니다', sub: '광고 후기 문제와 자유로운 위치 기록 수요를 구분했습니다.', source: 'PRD §2-2: 공정위 SNS 점검 결과 및 위치 기록의 어려움에 대한 가설', foot: '4~7주차 · 기획서 v1 §2~3 / PRD v0.8 §2-2' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 2.35, w: 4.0, h: 3.85, rectRadius: 0.3, fill: { color: 'E1F0FC' }, line: { color: K.line }, shadow: shadow() });
    T(s, '22,011건', { x: M + 0.3, y: 2.6, w: 3.5, h: 0.9, fontSize: 44, bold: true, color: K.blue, valign: 'middle' });
    T(s, '2024년 SNS 뒷광고 의심 글', { x: M + 0.3, y: 3.55, w: 3.5, h: 0.45, fontSize: 19, bold: true, color: K.navy });
    T(s, '2025년 3월 발표 외부 조사\n전체 점검 분모: 팀 확인 필요', { x: M + 0.3, y: 4.5, w: 3.5, h: 0.9, fontSize: 15, color: K.gray, lineSpacingMultiple: 1.2 });
    card(s, 4.75, 2.35, 3.95, 3.85, { head: '후기 신뢰 문제', body: '광고 여부가 드러나지 않으면 실제 방문 정보를 판단하기 어렵다고 보았습니다.', fill: K.white, bodySize: 18, headSize: 24 });
    card(s, 8.88, 2.35, 3.95, 3.85, { head: '위치 기록 문제', body: '가게가 아닌 벤치·산책길도 기록하고 공유할 수 있는 방식에 주목했습니다. (미검증 가설)', fill: K.white, bodySize: 18, headSize: 24 });
  }

  // ---------- 설계 ----------
  pres.addSection({ title: '설계' });
  {
    const s = slide({ section: '설계', kicker: '03  설계', title: '찾기부터 공유까지 흐름을 먼저 설계했습니다', sub: '장소를 찾고 기록하고 공유하는 과정을 연결했습니다.', source: 'PRD §4-1: US1 장소 모으기 / US2 설명·리뷰 / US3 리스트 공유 · §3-3 Won\'t', foot: '8주차 · PRD v0.1 및 v0.7 §3~4' });
    ['검색', '핀 찍기', '리뷰', '리스트', '공유'].forEach((t, i) => {
      const x = M + i * 2.5;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.3, w: 2.1, h: 0.85, rectRadius: 0.15, fill: { color: i === 4 ? K.cream : K.sky }, shadow: shadow() });
      T(s, t, { x, y: 2.3, w: 2.1, h: 0.85, fontSize: 22, bold: true, color: K.navy, align: 'center', valign: 'middle' });
      if (i < 4) T(s, '→', { x: x + 2.1, y: 2.3, w: 0.4, h: 0.85, fontSize: 20, bold: true, color: K.blue, align: 'center', valign: 'middle' });
    });
    card(s, M, 3.5, 3.95, 2.7, { head: '필수 기능', body: '검색·핀·리뷰·찜 리스트·공유 링크', headSize: 20 });
    card(s, M + 4.17, 3.5, 3.95, 2.7, { head: '보완 기능', body: '리뷰 신고·중복 핀 방지·리스트 관리', fill: K.white, headSize: 20 });
    card(s, M + 8.34, 3.5, 3.95, 2.7, { tag: '제외 · 범위 밖', head: '만들지 않음', body: 'AI 장소 추천·방문 인증·실시간 공동 편집', dashed: true, headSize: 20 });
  }
  {
    const s = slide({ section: '설계', kicker: '03  설계', title: '와이어프레임으로 화면부터 그렸습니다', sub: '와이어프레임 v0.1 → v0.6, 화면이 바뀔 때마다 새 버전을 만들었습니다.', source: 'DECISIONS D03·D04·D19: 하단 탭 3개, 지도 홈 진입, 카테고리 3개 선택 / 와이어프레임 v0.6 (21개 화면)', foot: '8~13주차 · docs/wireframe v0.1~v0.6 / PRD v0.8 §4' });
    [['화면 구조', '탭 3개(홈·피드·마이페이지), 지도 홈에서 시작'],
     ['사용자 편의', '카테고리 칩 3개 + 전체 보기 시트'],
     ['데이터 보호', '리스트는 기본 비공개, RLS로 권한 구분']].forEach(([h, b], i) => {
      const y = 2.35 + i * 1.33;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y, w: 5.6, h: 1.18, rectRadius: 0.18, fill: { color: K.ice }, shadow: shadow() });
      T(s, h, { x: M + 0.28, y: y + 0.15, w: 5.0, h: 0.4, fontSize: 19, bold: true, color: K.navy });
      T(s, b, { x: M + 0.28, y: y + 0.6, w: 5.1, h: 0.45, fontSize: 15, color: K.ink });
    });
    [['wire-home', '지도 홈'], ['wire-pin', '핀 상세'], ['wire-new', '핀 찍기']].forEach(([img, cap], i) => {
      const x = 6.55 + i * 2.13;
      phone(s, img, x, 2.3, 3.7);
      T(s, cap, { x, y: 6.04, w: 1.83, h: 0.3, fontSize: 13, bold: true, color: K.navy, align: 'center' });
    });
  }

  // ---------- 구현 ----------
  pres.addSection({ title: '구현' });
  {
    const s = slide({ section: '구현', kicker: '04  구현', title: '설계한 화면을 React·Supabase로 구현했습니다', sub: '화면, 지도, 데이터, 배포 환경을 연결했습니다.', source: '저장소 코드: main/package.json, main/src/main.jsx, main/src/lib/places.js, main/src/supabase.js', foot: '10~13주차 · GitHub main/ / CLAUDE.md Stack' });
    [['React + Vite', '모바일 웹 화면과\n사용자 기능을 구현했습니다.'],
     ['Leaflet + 브이월드', '지도 표시와 장소 검색을\n공공데이터와 연결했습니다.'],
     ['Supabase + Vercel', '회원·데이터·권한을 관리하고\n메인 앱을 배포했습니다.']]
      .forEach(([h, b], i) => card(s, M + i * 4.17, 2.35, 3.95, 3.6, { head: h, body: b, headSize: 24, bodySize: 17 }));
  }
  {
    const s = slide({ section: '구현', kicker: '04  구현', title: '중간 발표 피드백 8건 중 7건을 반영했습니다', sub: '10주차 중간 발표에서 받은 피드백을 앱 v0.3(11.10)에서 탭·피드·지역 선택으로 풀었습니다.', source: '팀 노션 11주차 "피드백" 8건 · CHANGELOG v0.3 · DECISIONS D03·D05', foot: '10~11주차 · 팀 노션 11주차 / CHANGELOG v0.3' });
    s.addTable([['받은 피드백', '반영한 내용', '버전·결정'].map(t => ({ text: t, options: { bold: true, fill: { color: K.sky }, color: K.navy } })), ...[
      ['검색 기능을 넣어 달라', '홈 검색창 + 검색 화면(핀·리스트 탭)', 'v0.3'],
      ['지역을 바꿀 수 있게', '지역 선택 화면 (홈 오른쪽 위)', 'v0.3'],
      ['리스트 탭과 검색 탭 차이를 모르겠다', '탭 3개로 정리: 검색은 홈 검색창, 찜 리스트는 마이페이지', 'v0.3 · D03'],
      ['리뷰를 보다가 바로 홈으로', '핀 상세에 홈 버튼과 하단 탭', 'v0.3'],
      ['인기 많은 곳의 리뷰를 보게', "피드 '인기 많은 순', 누르면 리뷰 목록", 'v0.3'],
      ['사진을 메인에도', '홈 핀 미리보기 카드에 사진', '지금 앱'],
      ['피드를 추가', '피드 탭 (장소 사진·리뷰)', 'v0.3 · D05'],
      ['핀 확인을 리스트로', '반영 위치 팀 확인 필요', '—'],
    ].map((r, i) => r.map(t => ({ text: t, options: { fill: { color: i % 2 ? K.white : K.ice } } })))], { x: M, y: 2.3, w: W - 2 * M, colW: [4.2, 6.03, 2.1], rowH: 0.44, fontFace: FONT, fontSize: 14, color: K.ink, valign: 'middle', margin: [0, 0.15, 0, 0.15], border: { type: 'solid', pt: 1, color: K.white } });
  }
  {
    const s = slide({ section: '구현', kicker: '04  구현', title: '구현하면서 초기 계획을 일부 바꿨습니다', sub: '바뀐 결정과 이유는 DECISIONS.md(D01~D27)에 기록했습니다.', source: 'D01: 카카오 장소 데이터 저장 제약 때문에 공공데이터와 브이월드로 변경', foot: '10~13주차 · DECISIONS.md / PRD v0.7 §0' });
    const head = ['항목', '초기 계획', '최종 구현', '결정'].map(t => ({ text: t, options: { bold: true, fill: { color: K.sky }, color: K.navy } }));
    const rows = [
      ['장소 데이터', '카카오 로컬 API', '공공데이터 + 브이월드 검색', 'D01'],
      ['지도', 'Leaflet + OSM', 'Leaflet + 브이월드 배경지도', 'D02'],
      ['탭·첫 화면', '탭 4개 + 시작 화면', '탭 3개 + 바로 지도 홈', 'D03·D04'],
      ['카테고리', '가로 스크롤', '칩 3개 + 전체 보기', 'D19'],
      ['신고 처리', '리뷰 신고·숨김', '핀 신고, 알림·이의 제기·휴지통 7일', 'D20~D26'],
      ['회원가입', '이메일 인증 후 로그인', '가입하면 바로 로그인', 'D27'],
    ].map((r, i) => r.map(t => ({ text: t, options: { fill: { color: i % 2 ? K.white : K.ice } } })));
    s.addTable([head, ...rows], { x: M, y: 2.3, w: W - 2 * M, colW: [2.2, 3.3, 5.33, 1.5], rowH: 0.52, fontFace: FONT, fontSize: 16, color: K.ink, valign: 'middle', margin: [0, 0.2, 0, 0.2], border: { type: 'solid', pt: 1, color: K.white } });
  }
  {
    const s = slide({ section: '구현', kicker: '04  구현', title: 'Pin it!의 주요 기능 네 가지', sub: '지도에서 찾고, 핀과 리뷰로 기록하고, 리스트로 공유합니다.', source: '①은 배포된 메인 앱(2026.11.27 캡처), ②~④는 시연용 가상 데이터가 담긴 프로토타입 화면', foot: '13주차 · 메인 앱 v2.7 / 프로토타입' });
    const steps = [
      ['app-home', '지도에서 찾기', '카테고리 아이콘, 내 핀은 파란색'],
      ['proto-reviews', '핀과 리뷰', '협찬·광고는 본문 위에 표시'],
      ['proto-list', '찜 리스트 공유', '링크로 로그인 없이 보기'],
      ['proto-admin', '신고와 관리', '운영자 처리, 알림·이의 제기'],
    ];
    steps.forEach(([img, h, b], i) => {
      const cx = M + i * 3.13, pw = (3.0 - 0.16) * 390 / 844 + 0.16;
      phone(s, img, cx + (2.9 - pw) / 2, 2.25, 3.0);
      s.addShape(pres.shapes.OVAL, { x: cx, y: 5.4, w: 0.42, h: 0.42, fill: { color: K.yellow } });
      T(s, String(i + 1), { x: cx, y: 5.4, w: 0.42, h: 0.42, fontSize: 16, bold: true, color: K.navy, align: 'center', valign: 'middle' });
      T(s, h, { x: cx + 0.55, y: 5.4, w: 2.35, h: 0.42, fontSize: 18, bold: true, color: K.navy, valign: 'middle' });
      T(s, b, { x: cx, y: 5.9, w: 2.9, h: 0.4, fontSize: 14, color: K.ink });
    });
  }

  {
    const s = slide({ section: '구현', kicker: '04  구현', title: '광고성 리뷰는 키워드로 먼저 골라냅니다', sub: '광고 표현이 든 리뷰를 서버가 운영자 대기열에 올리고, 최종 판단은 운영자가 합니다.', source: 'PRD v0.8 §3-5 구현 현황 · CHANGELOG v2.1 키워드 1차 판정 · 제품 규칙: 판정 결과는 운영자만 봄', foot: '11~13주차 · PRD v0.8 §3-5 / CHANGELOG v2.1' });
    const fw = (W - 2 * M - 3 * 0.45) / 4;
    [['리뷰 등록', K.sky], ['키워드 판정', K.cream], ['운영자 대기열', K.sky], ['운영자가 결정', K.sky]].forEach(([t, c], i) => {
      const x = M + i * (fw + 0.45);
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.3, w: fw, h: 0.8, rectRadius: 0.15, fill: { color: c }, shadow: shadow() });
      T(s, t, { x, y: 2.3, w: fw, h: 0.8, fontSize: 18, bold: true, color: K.navy, align: 'center', valign: 'middle' });
      if (i < 3) T(s, '→', { x: x + fw, y: 2.3, w: 0.45, h: 0.8, fontSize: 20, bold: true, color: K.blue, align: 'center', valign: 'middle' });
    });
    card(s, M, 3.4, 6.06, 2.8, { tag: '구현 (앱 v2.1~)', head: '키워드 1차 판정 (서버 규칙)', body: '협찬·할인 쿠폰 같은 광고 표현이 있으면 운영자 대기열에 올려요.\n판정 정확도는 아직 측정하지 않았어요.', fill: K.cream, headSize: 20, bodySize: 15 });
    card(s, M + 6.27, 3.4, 6.06, 2.8, { tag: '판정 결과는 운영자만', head: '사용자에게는 숨김', body: '의심 여부와 이유는 운영자만 봐요.\n잘못된 판정이 낙인이 되지 않게 사람이 최종 결정해요.', fill: K.white, headSize: 20, bodySize: 15 });
  }
  // ---------- AI 활용 ----------
  pres.addSection({ title: 'AI 활용' });
  {
    const s = slide({ section: 'AI 활용', kicker: '05  AI 활용', title: 'AI는 조사·개발·문서 작성에 썼습니다', sub: '단계마다 어떤 AI를 어디에 썼고, 결과를 어떻게 확인했는지 정리했습니다.', source: '팀 노션 5주차 실습2·3(딥리서치 프롬프트·결과)·실습4(후보 비교표) / CLAUDE.md / 앱 약관·정책 문서', foot: '4~13주차 · 팀 노션 5주차 / CLAUDE.md' });
    [['4~7주차 · 기획', 'ChatGPT 딥리서치', '아이디어 3개의 근거 조사', '근거가 없는 수치는 [확인 필요]로 표시하고 후보 비교표에 반영'],
     ['10~13주차 · 개발', 'Claude Code', '코드·PRD·변경 기록 작성 보조', '팀이 실행 화면과 원자료로 대조한 뒤 반영'],
     ['13주차 · 문서', '약관·안내 문구', '처리방침·이용약관 초안 작성', '실제 기능과 하나씩 비교']]
      .forEach(([tag, head, use, check], i) => {
        const x = M + i * 4.17;
        card(s, x, 2.3, 3.95, 3.15, { tag, head, body: use, headSize: 21, bodySize: 15 });
        s.addShape(pres.shapes.RECTANGLE, { x: x + 0.28, y: 4.05, w: 3.39, h: 0.02, fill: { color: K.line } });
        T(s, '확인', { x: x + 0.28, y: 4.15, w: 3.39, h: 0.3, fontSize: 12, bold: true, color: K.blue });
        T(s, check, { x: x + 0.28, y: 4.45, w: 3.39, h: 0.85, fontSize: 14, color: K.ink, lineSpacingMultiple: 1.15 });
      });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 5.65, w: W - 2 * M, h: 0.55, rectRadius: 0.12, fill: { color: K.sky } });
    T(s, '원칙: AI 결과는 그대로 쓰지 않고, 팀이 확인한 뒤에만 반영했습니다.', { x: M + 0.3, y: 5.65, w: W - 2 * M - 0.6, h: 0.55, fontSize: 16, bold: true, color: K.navy, valign: 'middle' });
  }

  // ---------- 보완·고도화 ----------
  pres.addSection({ title: '보완·고도화' });
  {
    const s = slide({ section: '보완·고도화', kicker: '06  보완·고도화', title: '배포 후에도 버전을 나눠 계속 고쳤습니다', sub: '앱·PRD·와이어프레임·결정 기록을 따로 관리하고 서로 연결했습니다.', source: 'docs/CHANGELOG.md 기록 규칙 · docs/prd/DECISIONS.md 관리 규칙', foot: '9~13주차 · CHANGELOG.md / DECISIONS.md / PRD README' });
    [['앱 버전', 'v0.1 → v2.7', '27단계', '작업 하나를 마칠 때마다 +0.1\nCHANGELOG.md'],
     ['PRD', 'v0.1 → v0.8', '8개', '바로 전 버전 대비\n바뀐 점만 표시'],
     ['와이어프레임', 'v0.1 → v0.6', '6개', '화면이 바뀌면\n프로토타입 회색조 사본'],
     ['결정 기록', 'D01 → D27', '27건', 'PRD와 달라진 결정\n이유와 반영 여부']]
      .forEach(([tag, big, n, b], i) => {
        const x = M + i * 3.13, w = 2.9;
        s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.35, w, h: 2.6, rectRadius: 0.2, fill: { color: i === 0 ? 'E1F0FC' : K.ice }, shadow: shadow() });
        T(s, tag, { x: x + 0.25, y: 2.55, w: w - 0.5, h: 0.32, fontSize: 14, bold: true, color: K.blue });
        T(s, big, { x: x + 0.25, y: 2.95, w: w - 0.5, h: 0.6, fontSize: 26, bold: true, color: K.navy, valign: 'middle' });
        T(s, n, { x: x + 0.25, y: 3.55, w: w - 0.5, h: 0.35, fontSize: 15, bold: true, color: K.gray });
        T(s, b, { x: x + 0.25, y: 4.0, w: w - 0.5, h: 0.8, fontSize: 14, color: K.ink, lineSpacingMultiple: 1.15 });
      });
    T(s, '기록 규칙', { x: M, y: 5.25, w: 2, h: 0.4, fontSize: 17, bold: true, color: K.navy, valign: 'middle' });
    ['변경 내용 + 이유를 함께', '이전 버전 대비 표', '커밋과 버전 연결', '이유를 모르면 "팀 확인 필요"']
      .forEach((t, i) => pill(s, t, M + i * 3.13, 5.75, 2.9, i === 3 ? K.cream : K.sky, K.navy, 14));
  }
  {
    const s = slide({ section: '보완·고도화', kicker: '06  보완·고도화', title: '기획부터 관리자 기능까지 8단계 버전 흐름', sub: '위는 앱 버전, 아래는 같은 시점에 맞춘 PRD·와이어프레임입니다.', source: 'CHANGELOG.md 버전 표 (v0.1 2026.09.15 ~ v2.7 2026.11.27) · PRD README · 와이어프레임 README', foot: '4~13주차 · CHANGELOG.md v0.1~v2.7' });
    const nodes = [
      ['09.15~11.03', 'v0.1~v0.2', '기획·첫\n프로토타입', ['PRD v0.1', 'WF v0.1~0.2']],
      ['11.10', 'v0.3', 'React\n이식', ['PRD v0.2', 'WF v0.3']],
      ['11.15~11.19', 'v0.4~v0.7', 'Supabase\n베타', ['PRD v0.3']],
      ['11.23', 'v0.8', 'Vercel\n배포', ['PRD v0.4']],
      ['11.24', 'v0.9~v1.6', '모바일\n화면 개선', ['PRD v0.5', 'WF v0.4']],
      ['11.24', 'v1.8~v2.0', '핀 신고\n운영자 삭제', ['PRD v0.6', 'WF v0.5']],
      ['11.24', 'v2.1~v2.6', '알림·이의 제기\n휴지통', ['PRD v0.7', 'WF v0.6']],
      ['11.27', 'v2.7', '가입\n간소화', ['PRD v0.8']],
    ];
    const y0 = 4.05, x0 = 1.05, step = 1.6;
    s.addShape(pres.shapes.LINE, { x: x0 - 0.3, y: y0, w: step * 7 + 0.6, h: 0, line: { color: K.blue, width: 3 } });
    nodes.forEach(([d, v, l, docs], i) => {
      const cx = x0 + i * step, last = i === nodes.length - 1;
      T(s, d, { x: cx - 0.78, y: 2.3, w: 1.56, h: 0.3, fontSize: 11, color: K.gray, align: 'center' });
      T(s, v, { x: cx - 0.78, y: 2.6, w: 1.56, h: 0.38, fontSize: 15, bold: true, color: K.blue, align: 'center' });
      T(s, l, { x: cx - 0.78, y: 3.0, w: 1.56, h: 0.75, fontSize: 13, bold: true, color: K.navy, align: 'center', lineSpacingMultiple: 1.1 });
      s.addShape(pres.shapes.OVAL, { x: cx - 0.14, y: y0 - 0.14, w: 0.28, h: 0.28, fill: { color: last ? K.yellow : K.white }, line: { color: K.blue, width: 2.5 } });
      docs.forEach((t, j) => pill(s, t, cx - 0.72, y0 + 0.4 + j * 0.42, 1.44, t.startsWith('PRD') ? K.cream : t.startsWith('WF') ? K.ice : K.sky, K.navy, 11));
    });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 5.4, w: W - 2 * M, h: 0.6, rectRadius: 0.12, fill: { color: K.ice } });
    T(s, [{ text: '배포(v0.8) 이후 v0.9 → v2.6', options: { bold: true, color: K.navy } }, { text: '  제보와 요청을 작은 단계로 나눠 반영하고, 단계마다 PRD·와이어프레임을 맞췄습니다.' }],
      { x: M + 0.3, y: 5.4, w: W - 2 * M - 0.6, h: 0.6, fontSize: 14, valign: 'middle' });
    T(s, 'WF = 와이어프레임 · D27 = 결정 기록 번호', { x: 8.3, y: 6.06, w: 4.53, h: 0.3, fontSize: 11, color: K.gray, align: 'right' });
  }
  {
    const s = slide({ section: '보완·고도화', kicker: '06  보완·고도화', title: '단계별로 바꾼 내용과 이유', sub: '앱 버전을 묶은 단계마다 주요 변경과 이유, 함께 고친 문서를 정리했습니다.', source: 'CHANGELOG.md 각 버전의 "변경 내역(변경 | 이유)" 표 요약', foot: '4~13주차 · CHANGELOG.md / DECISIONS.md' });
    const head = ['단계', '앱 버전', '주요 변경', '이유', '문서'].map(t => ({ text: t, options: { bold: true, fill: { color: K.sky }, color: K.navy } }));
    const rows = [
      ['기획', 'v0.1~v0.3', 'PRD·와이어프레임, HTML 프로토타입, React 이식', '화면과 범위를 먼저 확정', 'PRD v0.1~0.2'],
      ['베타', 'v0.4~v0.7', 'Supabase 회원·핀·리뷰, 브이월드 지도, 카테고리', '실제 데이터로 동작', 'PRD v0.3'],
      ['배포', 'v0.8', 'Vercel 배포, 비밀값 파일 분리', '휴대폰에서 바로 사용', 'PRD v0.4'],
      ['모바일 개선', 'v0.9~v1.6', '입력창 16px, 칩 3개, 시트 닫기, 좁은 화면', '실제 휴대폰 사용 제보', 'PRD v0.5'],
      ['신고 확장', 'v1.8~v2.0', '핀 신고, 운영자 핀·리뷰 삭제', '부적절한 핀 처리 필요', 'PRD v0.6'],
      ['신고 처리 흐름', 'v2.1~v2.6', '처리 알림·이의 제기·휴지통·키워드 판정', '처리 결과 안내와 복구', 'PRD v0.7'],
      ['가입 간소화', 'v2.7', '이메일 인증 단계 제거', '인증 메일이 시간당 2통뿐', 'PRD v0.8'],
    ].map((r, i) => r.map(t => ({ text: t, options: { fill: { color: i % 2 ? K.white : K.ice } } })));
    s.addTable([head, ...rows], { x: M, y: 2.3, w: W - 2 * M, colW: [1.65, 1.5, 4.68, 2.9, 1.6], rowH: 0.48, fontFace: FONT, fontSize: 14, color: K.ink, valign: 'middle', margin: [0, 0.15, 0, 0.15], border: { type: 'solid', pt: 1, color: K.white } });
  }
  {
    const s = slide({ section: '보완·고도화', kicker: '06  보완·고도화', title: '마지막으로 신고 처리 기능을 완성했습니다', sub: '신고 → 운영자 처리 → 작성자 알림 → 이의 제기 → 되살리기까지 연결했습니다.', source: 'PRD v0.6 §0: pin_reports, 운영자 삭제 / PRD v0.7 §0: notices·appeals·trash, 키워드 1차 판정 (앱 v1.8~v2.5)', foot: '13주차 · PRD v0.6~v0.7 §0 / §3-5' });
    ['신고', '운영자 처리', '작성자 알림', '이의 제기', '되살리기'].forEach((t, i) => {
      const x = M + i * 2.5;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.3, w: 2.1, h: 0.8, rectRadius: 0.15, fill: { color: i === 4 ? K.cream : K.sky }, shadow: shadow() });
      T(s, t, { x, y: 2.3, w: 2.1, h: 0.8, fontSize: 19, bold: true, color: K.navy, align: 'center', valign: 'middle' });
      if (i < 4) T(s, '→', { x: x + 2.1, y: 2.3, w: 0.4, h: 0.8, fontSize: 20, bold: true, color: K.blue, align: 'center', valign: 'middle' });
    });
    card(s, M, 3.45, 3.95, 2.75, { tag: 'v1.8 · PRD v0.6', head: '핀 신고', body: '다른 사람의 핀도 신고하고, 운영자가 핀·리뷰를 삭제합니다.', headSize: 20, bodySize: 15 });
    card(s, M + 4.17, 3.45, 3.95, 2.75, { tag: 'v2.1 · PRD v0.7', head: '알림·이의 제기', body: '처리 결과를 작성자에게 알리고, 작성자는 이의를 제기할 수 있습니다.', fill: K.white, headSize: 20, bodySize: 15 });
    card(s, M + 8.34, 3.45, 3.95, 2.75, { tag: 'v2.1 · PRD v0.7', head: '휴지통 7일·신고 번호', body: '삭제는 7일 동안 되살릴 수 있고, 신고 번호(R-12, P-3)로 찾습니다.', fill: K.white, headSize: 20, bodySize: 15 });
  }

  // ---------- 검증·개선 ----------
  pres.addSection({ title: '검증·개선' });
  {
    const s = slide({ section: '검증·개선', kicker: '07  검증·개선', title: '직접 써 보며 찾은 문제 14건을 고쳤습니다', sub: '12주차에 팀원이 메인 앱을 쓰며 모은 문제(I-01~14)를 앱 v0.6(11.17)에 한 번에 반영했습니다.', source: '팀 노션 12주차 "개선해야할 부분들" 14건 · CHANGELOG v0.6 · 참여 인원: 팀원(정확한 인원 팀 확인 필요), 번호는 발표용', foot: '12주차 · 팀 노션 12주차 / CHANGELOG v0.6 / DECISIONS D08~D13' });
    const items = [['I-01', '사진이 작아 자세히 볼 수 없음', '눌러서 전체 화면·넘겨 보기'], ['I-02', '지도가 일반 지도처럼 안 보임', '브이월드 배경지도로 교체'], ['I-03', '핀에 협찬 여부를 남길 수 없음', '핀에도 협찬 체크·표시'], ['I-04', '핀 합치기(근처 장소)가 헷갈림', '근처 장소 연결 제거'], ['I-05', '카테고리별 핀 모양이 같음', '아이콘 핀, 운영자만 수정'], ['I-06', '근처 장소 연결의 필요성 모호', '확인 후 제거'], ['I-07', '다른 핀 보고 오면 입력 사라짐', '작성 내용 유지'], ['I-08', '핀 크기가 지도 확대와 안 맞음', '줌에 따라 자동 크기'], ['I-09', '길찾기를 네이버 지도로 원함', '네이버 지도로 열기'], ['I-10', '대중교통 길찾기가 필요함', '대중교통 경로로 열기'], ['I-11', '신고가 운영자에게 안 감', '1건부터 운영자에게 보임'], ['I-12', '지도를 더 크게 보고 싶음', '손잡이로 지도 높이 조절'], ['I-13', '축소하면 지도 반복·핀 사라짐', '한국 범위로 고정'], ['I-14', '내 핀과 남의 핀이 구분 안 됨', '내 핀만 파란색']];
    [0, 1].forEach(c => {
      const x = M + c * 6.27;
      T(s, '문제', { x: x + 0.75, y: 2.2, w: 2.8, h: 0.3, fontSize: 13, bold: true, color: K.gray, valign: 'middle' });
      T(s, '수정 결과', { x: x + 3.62, y: 2.2, w: 2.3, h: 0.3, fontSize: 13, bold: true, color: K.blue, valign: 'middle' });
    });
    items.forEach(([id, prob, fix], i) => {
      const x = M + (i % 2) * 6.27, y = 2.55 + Math.floor(i / 2) * 0.54;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 6.06, h: 0.46, rectRadius: 0.1, fill: { color: K.white }, line: { color: K.line, width: 0.75 } });
      T(s, id, { x: x + 0.12, y, w: 0.6, h: 0.46, fontSize: 12, bold: true, color: K.gray, valign: 'middle' });
      T(s, prob, { x: x + 0.75, y, w: 2.65, h: 0.46, fontSize: 12, color: K.ink, valign: 'middle' });
      T(s, '→', { x: x + 3.38, y, w: 0.22, h: 0.46, fontSize: 14, bold: true, color: K.blue, valign: 'middle' });
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 3.62, y: y + 0.06, w: 2.36, h: 0.34, rectRadius: 0.08, fill: { color: K.sky } });
      T(s, fix, { x: x + 3.62, y: y + 0.06, w: 2.36, h: 0.34, fontSize: 12, bold: true, color: K.navy, align: 'center', valign: 'middle' });
    });
  }
  {
    const s = slide({ section: '검증·개선', kicker: '07  검증·개선', title: '휴대폰에서 발견한 문제를 고쳤습니다', sub: '휴대폰으로 써 보며 나온 제보를 버전마다 고치고, 검색창은 개선 전후를 같은 조건에서 비교했습니다.', source: 'CHANGELOG v1.0·v1.3·v1.4: 칩 줄 스크롤, 안내 메시지 위치, 360px 폭·글자 1.6배에서 검색창 오른쪽 끝 401px → 344px', foot: '13주차 · CHANGELOG.md v1.0~v1.4 / DECISIONS D19' });
    [['v1.0', '카테고리 칩 줄이 스크롤되지 않음', '지도 터치 처리를 고쳐 칩 줄 스크롤 해결'],
     ['v1.3', '안내 문구가 아래 시트를 가림', '안내 메시지를 화면 위쪽에 표시'],
     ['v1.4', '큰 글자 설정에서 검색창이 화면 밖으로 밀림', '입력창 최소 폭을 줄여 화면 안에 맞춤']].forEach(([v, prob, fix], i) => {
      const y = 2.3 + i * 1.3;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y, w: 7.3, h: 1.15, rectRadius: 0.18, fill: { color: K.ice }, line: { color: K.line, width: 1 } });
      pill(s, v, M + 0.25, y + 0.18, 0.75, K.sky);
      T(s, prob, { x: M + 1.15, y: y + 0.12, w: 5.95, h: 0.45, fontSize: 17, bold: true, color: K.navy, valign: 'middle' });
      T(s, '→ ' + fix, { x: M + 1.15, y: y + 0.6, w: 5.95, h: 0.4, fontSize: 15, color: K.ink, valign: 'middle' });
    });
    const x = M + 7.55, w = 4.78;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.3, w, h: 2.2, rectRadius: 0.22, fill: { color: K.white }, line: { color: K.line, width: 1 }, shadow: shadow() });
    T(s, '검색창 오른쪽 끝 위치', { x: x + 0.3, y: 2.5, w: w - 0.6, h: 0.35, fontSize: 15, bold: true, color: K.gray });
    T(s, [{ text: '401px', options: { color: K.gray } }, { text: '  →  ', options: { color: K.blue } }, { text: '344px', options: { color: K.blue } }], { x: x + 0.3, y: 2.95, w: w - 0.6, h: 0.8, fontSize: 36, bold: true, align: 'center', valign: 'middle' });
    T(s, '개선 전 v1.3  ·  개선 후 v1.4', { x: x + 0.3, y: 3.8, w: w - 0.6, h: 0.35, fontSize: 14, color: K.gray, align: 'center' });
    card(s, x, 4.75, w, 1.45, { head: '측정 조건', body: '화면 폭 360px · 글자 크기 1.6배', headSize: 18, bodySize: 15 });
  }
  {
    const s = slide({ section: '검증·개선', kicker: '07  검증·개선', title: '최종 QA를 3회 모두 통과했습니다', sub: '배포된 앱 v2.7에서 같은 순서로 3회 자동 실행했고, 실제 데이터에서 결함 2건을 찾았습니다.', source: 'docs/presentation/source/qa.cjs · qa-result.json (2026.11.29 00:19 KST, headless Chrome) · 로그인 경로는 팀이 직접 확인', foot: '13주차 · 최종 QA / 메인 앱 v2.7' });
    s.addTable([['ID', '점검 항목', '1회', '2회', '3회'].map(t => ({ text: t, options: { bold: true, fill: { color: K.sky }, color: K.navy } })), ...[
      ['FN-01', '지도 홈: 지도와 핀이 보임', '통과', '통과', '통과'],
      ['FN-02', "검색: '공원' 결과가 나옴", '통과', '통과', '통과'],
      ['FN-03', '핀 상세: 이름·리뷰·길찾기', '통과', '통과', '통과'],
      ['FN-04', '피드: 정렬과 장소 목록', '통과', '통과', '통과'],
      ['EX-01', "없는 공유 링크 → '볼 수 없는 리스트예요'", '통과', '통과', '통과'],
      ['EX-02', '없는 검색어 → 빈 결과 안내', '통과', '통과', '통과'],
    ].map((r, i) => r.map((t, j) => ({ text: t, options: { fill: { color: i % 2 ? K.white : K.ice }, bold: j > 1, color: j > 1 ? '0F7A4A' : K.ink } })))], { x: M, y: 2.3, w: 7.3, colW: [0.95, 3.85, 0.83, 0.83, 0.84], rowH: 0.5, fontFace: FONT, fontSize: 13, color: K.ink, valign: 'middle', margin: [0, 0.12, 0, 0.12], border: { type: 'solid', pt: 1, color: K.white } });
    card(s, 8.05, 2.3, 4.78, 2.3, { tag: '결함 → 우선순위 지정', head: 'CT-01 · CT-02 (즉시)', body: '피드의 테스트용 핀, 핀 1곳의 부적절한 사진\n→ 우선순위 \'즉시\'로 정하고 해당 화면을 집중 확인', fill: K.cream, headSize: 17, bodySize: 13 });
    card(s, 8.05, 4.75, 4.78, 1.45, { tag: '직접 검증 (팀)', body: '로그인이 필요한 핀 찍기·리뷰·찜·운영자 처리는 팀이 직접 3회 확인', bodySize: 13 });
  }
  {
    const s = slide({ section: '검증·개선', kicker: '07  검증·개선', title: 'AI가 쓴 약관 문구를 실제 기능과 비교했습니다', sub: '약관·개인정보 처리방침 등 AI로 초안을 쓴 문구가 앱의 실제 동작과 맞는지 하나씩 확인했습니다.', source: '앱 약관·정책 문서(main/src/ui/kit.jsx) · 사진 재인코딩(store.js) · 리뷰 1개 제한(DB unique) · 점검일 2026.11.29', foot: '13주차 · AI 생성 데이터 점검' });
    s.addTable([['문서', 'AI가 쓴 내용', '실제와 대조한 결과', '판정'].map(t => ({ text: t, options: { bold: true, fill: { color: K.sky }, color: K.navy } })), ...[
      ['개인정보 처리방침', '수집 항목·이용 목적·보관 기간', '가입 때 받는 값(이메일·닉네임·비밀번호)과 일치, 탈퇴 시 삭제 확인', '통과'],
      ['위치 정보 이용', "'내 위치'를 누를 때만 위치 확인", '지도를 옮기는 데만 쓰고 저장하지 않음, 사진 위치 정보(EXIF)도 지움', '통과'],
      ['리뷰 작성 원칙', '협찬 체크 시 표시, 장소당 리뷰 1개', '협찬·광고 표시가 본문 위에 붙고, 같은 핀에 두 번째 리뷰는 막힘', '통과'],
      ['서비스 이용약관', '허위·권리 침해 게시물은 숨김', '신고 3건이면 자동 숨김, 운영자가 지우면 작성자에게 알림', '통과'],
      ['장소 데이터 출처', '공공데이터 3종·브이월드', '실제 쓴 데이터셋·공공누리 조건과 일치, 화면에 출처 표시', '통과'],
    ].map((r, i) => r.map(t => ({ text: t, options: { fill: { color: i % 2 ? K.white : K.ice } } })))], { x: M, y: 2.3, w: W - 2 * M, colW: [2.1, 3.5, 5.33, 1.4], rowH: 0.62, fontFace: FONT, fontSize: 13, color: K.ink, valign: 'middle', margin: [0, 0.15, 0, 0.15], border: { type: 'solid', pt: 1, color: K.white } });
  }

  // ---------- 결과·한계 ----------
  pres.addSection({ title: '결과·한계' });
  {
    const s = slide({ section: '결과·한계', kicker: '08  결과·한계', title: '핵심 기능이 동작하는 베타 서비스를 배포했습니다', sub: '구현된 기능과 미구현 기능을 구분했습니다.', source: 'PRD v0.8 §3-5: 검색·핀·리뷰·공유·관리자 기능·키워드 광고 판정·배포는 구현', foot: '13주차 · PRD v0.8 §3-5 / CHANGELOG v2.7' });
    card(s, M, 2.35, 3.95, 3.85, { head: '구현된 핵심 기능', body: '회원가입·로그인\n장소 검색·지도·핀\n리뷰·협찬·광고 표시\n찜 리스트·공유 링크', headSize: 22, bodySize: 17 });
    card(s, M + 4.17, 2.35, 3.95, 3.85, { head: '관리자 기능 제작 및 사이트 배포', body: '리뷰·핀 신고와 검토\n처리 알림·이의 제기\n휴지통 7일·키워드 판정\nVercel 배포', fill: K.white, headSize: 16, bodySize: 17 });
    card(s, M + 8.34, 2.35, 3.95, 3.85, { head: '미구현·미검증', body: '사용자 가치 검증\n실제 운영', dashed: true, headSize: 22, bodySize: 17 });
  }
  {
    const s = slide({ section: '결과·한계', kicker: '08  결과·한계', title: '남은 과제: 판정 정확도와 사용자 검증', sub: '고치지 않은 한계를 원인·영향·다음 계획과 함께 밝힙니다.', source: 'PRD v0.8 §3-5: 키워드 1차 판정 / §6: 정확도 평가 계획', foot: '13주차 · PRD v0.8 §3-5·6·7-5' });
    const head = ['알려진 한계', '원인', '영향', '다음 계획'].map(t => ({ text: t, options: { bold: true, fill: { color: K.sky }, color: K.navy } }));
    const rows = [
      ['광고 판정 정확도 미측정', '정확도 평가를 아직 하지 않음', '키워드에 없는 광고는 신고로만 걸러짐', '리뷰 60개(광고 30·일반 30)로 평가'],
      ['사용자 가치·실제 운영 미검증', '실제 사용자 테스트·운영 기록 없음 (팀원끼리만 써 봄)', '효과·차별성을 성과로 말할 수 없음', '참여자 5명 과업 테스트 후 베타 운영'],
      ['가입 이메일 인증 없음', '인증 메일이 시간당 약 2통뿐이라 제거 (v2.7, D27)', '이메일 주인 확인을 하지 않음', '정식 서비스 전 SMTP·인증 재검토'],
    ].map((r, i) => r.map(t => ({ text: t, options: { fill: { color: i % 2 ? K.white : K.ice } } })));
    s.addTable([head, ...rows], { x: M, y: 2.3, w: W - 2 * M, colW: [2.9, 3.4, 3.03, 3.0], rowH: 0.85, fontFace: FONT, fontSize: 14, color: K.ink, valign: 'middle', margin: [0, 0.15, 0, 0.15], border: { type: 'solid', pt: 1, color: K.white } });
  }
  {
    const s = slide({ section: '결과·한계', kicker: '08  결과·한계', title: '최종 정리', sub: '통과한 기능은 시연하고, 조건이 있는 기능은 조건을 함께 말합니다.', source: 'PRD v0.8 §3-5 · 자동 QA 3회 통과 · 로그인 경로는 팀이 직접 확인 · 실패 시 캡처 화면으로 대체', foot: '13주차 · PRD v0.8 §3-5 / 메인 앱 v2.7' });
    ['지도 홈', '핀 상세', '리뷰·협찬 표시', '찜 리스트', '공유 링크'].forEach((t, i) => {
      const x = M + i * 2.5;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.3, w: 2.1, h: 0.8, rectRadius: 0.15, fill: { color: K.sky }, shadow: shadow() });
      T(s, t, { x, y: 2.3, w: 2.1, h: 0.8, fontSize: 18, bold: true, color: K.navy, align: 'center', valign: 'middle' });
      if (i < 4) T(s, '→', { x: x + 2.1, y: 2.3, w: 0.4, h: 0.8, fontSize: 20, bold: true, color: K.blue, align: 'center', valign: 'middle' });
    });
    card(s, M, 3.45, 6.06, 2.75, { tag: '시연 포함', head: '핵심 흐름', body: '위 5단계를 배포된 앱에서 미리 정한 핀과 리스트로 보여 줘요.', headSize: 20, bodySize: 15 });
    card(s, M + 6.27, 3.45, 6.06, 2.75, { tag: '조건부', head: '운영자 처리·가입', body: '운영자 계정이 있어야 해요. 광고 표현이 든 리뷰가 대기열에 올라오는 것을 보여 줘요.', fill: K.cream, headSize: 20, bodySize: 15 });
  }

  page++;
  {
    const s = pres.addSlide({ masterName: 'COVER', sectionTitle: '결과·한계' });
    T(s, '감사합니다', { x: 0.75, y: 0.55, w: 8, h: 1.1, fontSize: 54, bold: true, color: K.navy, valign: 'middle' });
    T(s, '팀원 역할 · 프로젝트를 통해 얻은 점 · 직접 시연', { x: 0.75, y: 1.75, w: 8.5, h: 0.45, fontSize: 20, bold: true, color: K.blue });
    [['김동우 · 백엔드', 'Supabase·데이터·권한\n브이월드 연동·배포', '20262708'], ['최재민 · 프론트', '지도·핀·검색·리스트 UI\n공유 화면', '20261267'], ['송지율 · 프론트·기획', '리뷰·신고 화면\nPRD·테스트·발표 자료', '20261277']].forEach(([h, b, id], i) => {
      const x = 0.75 + i * 3.07;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.45, w: 2.85, h: 2.1, rectRadius: 0.22, fill: { color: K.white }, line: { color: K.line }, shadow: shadow() });
      T(s, h, { x: x + 0.22, y: 2.62, w: 2.45, h: 0.4, fontSize: 17, bold: true, color: K.navy });
      T(s, '학번 ' + id, { x: x + 0.22, y: 3.1, w: 2.45, h: 0.3, fontSize: 13, color: K.gray });
      T(s, b, { x: x + 0.22, y: 3.5, w: 2.45, h: 0.9, fontSize: 14, color: K.ink, lineSpacingMultiple: 1.15 });
    });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.75, y: 4.75, w: 9.0, h: 1.0, rectRadius: 0.22, fill: { color: 'E1F0FC' }, line: { color: K.line }, shadow: shadow() });
    T(s, '프로젝트를 통해 얻은 점', { x: 1.0, y: 4.83, w: 8.5, h: 0.4, fontSize: 18, bold: true, color: K.navy });
    T(s, '실제 구현 조건에 맞춰 기획을 수정하고, 테스트 목표와 측정 결과를 구분하며, 작업 단계마다 버전과 이유를 남기는 방법을 배웠습니다.', { x: 1.0, y: 5.2, w: 8.5, h: 0.5, fontSize: 13, color: K.ink });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 10.05, y: 0.55, w: 2.75, h: 5.65, rectRadius: 0.3, fill: { color: K.white }, line: { color: K.line }, shadow: shadow() });
    const qr = await QR.toDataURL(APP_URL, { margin: 1, width: 600, color: { dark: '000000', light: 'FFFFFF' } });
    s.addImage({ data: qr.replace('data:', ''), x: 10.43, y: 0.95, w: 2.0, h: 2.0 });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 10.3, y: 3.3, w: 2.25, h: 0.7, rectRadius: 0.12, fill: { color: K.yellow }, shadow: shadow(), hyperlink: { url: APP_URL } });
    T(s, [{ text: '직접 실행해보기', options: { hyperlink: { url: APP_URL } } }], { x: 10.3, y: 3.3, w: 2.25, h: 0.7, fontSize: 17, bold: true, color: K.navy, align: 'center', valign: 'middle' });
    T(s, 'QR 또는 버튼을 눌러\n메인 앱을 실행합니다.', { x: 10.2, y: 4.3, w: 2.45, h: 0.8, fontSize: 14, color: K.gray, align: 'center', lineSpacingMultiple: 1.15 });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.75, y: 5.9, w: 9.0, h: 0.95, rectRadius: 0.15, fill: { color: K.cream } });
    T(s, [{ text: 'AI 활용  ', options: { bold: true, color: K.blue } }, { text: 'Claude Code(코드·PRD·변경 기록·발표 자료 초안) · ChatGPT(기획·초안, 범위: 팀 확인 필요)', options: { breakLine: true } },
      { text: '검증  ', options: { bold: true, color: K.blue } }, { text: '사실·수치는 PRD·CHANGELOG와 대조, 없는 결과는 "미측정·팀 확인 필요"로 표시', options: { breakLine: true } },
      { text: '출처  ', options: { bold: true, color: K.blue } }, { text: '지도 브이월드(국토교통부) · 장소 공공데이터(공공누리) · 화면은 팀 앱·프로토타입 캡처' }],
      { x: 0.95, y: 5.95, w: 8.65, h: 0.85, fontSize: 11, color: K.ink, valign: 'middle' });
    footer(s, '13주차 · PRD v0.8 §7-1 및 §1', false);
  }

  require('fs').mkdirSync(path.dirname(OUT), { recursive: true });
  await pres.writeFile({ fileName: OUT });
  console.log('made', OUT);
})();
