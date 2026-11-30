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
    const s = slide({ section: '선정 과정과 선택', kicker: '01  선택', title: '각자의 관심사에서 문제 후보 27개를 찾았습니다', sub: '팀원마다 출발점을 하나 정하고, 관심 주제·타깃·최근 변화 세 관점으로 문제를 3개씩 찾았습니다.', source: '팀 노션 4주차: 팀원별 출발점과 문제 후보 / 5주차 실습1: 아이디어 후보군 / 기획서 v1: "4주차 문제 후보 6"', foot: '4~5주차 · 팀 노션 4주차·5주차' });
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
    const s = slide({ section: '선정 과정과 선택', kicker: '01  선택', title: '세 가지 후보 중 Pin it!을 선택했습니다', sub: '초기 비교 결과와 이후 구체화된 선택 방향을 함께 제시합니다.', source: '초기 비교표: 웹 빌더 21점, 숏폼 15점, 맵 빌더 17점 (문서 기재값)', foot: '4~7주차 · 아이디어 비교 PDF 7쪽 / 기획서 v1 §4·7' });
    const c = [
      { tag: '미선정', head: '웹사이트 빌더', body: '21점 · 초기 평가\n모듈 배치 구현은 가능하나 반응형 설계와 경쟁 서비스 차별화가 어려웠습니다.', dashed: true },
      { tag: '미선정', head: '숏폼 제한', body: '15점 · 초기 평가\nOS 권한과 자동 추적 제약으로 구현 난도가 높았습니다.', dashed: true },
      { tag: '최종 선정', head: 'Pin it!', body: '17점 · 초기 평가\n지도 핀 추가·설명·공유의 MVP 흐름과 광고 표시 방향을 구체화했습니다.', fill: K.white },
    ];
    c.forEach((o, i) => card(s, M + i * 4.17, 2.35, 3.95, 3.6, { ...o, headSize: 24 }));
  }
  {
    const s = slide({ section: '선정 과정과 선택', kicker: '01  선택', title: '검토 과정에서 서비스 방향을 구체화했습니다', sub: '기술적 위험과 차별화에 대한 반론을 설계에 반영했습니다.', source: '기획서 §4·6: 기존 지도와의 차별성 반론 및 AI 환각 위험을 검토', foot: '7주차 · 기획서 v1 §4·6·7 / PRD v0.8 §2-3' });
    [['샘플 확인', '검색·필터·핀 추가·로컬 저장이 동작하는 샘플을 확인했습니다.'],
     ['AI 위험 검토', '없는 장소와 잘못된 좌표 위험을 고려해 검색 API 중심으로 전환하고 AI 추천은 범위에서 제외했습니다.'],
     ['차별화 방향', '기존 지도 서비스와의 차이를 위해 공개 위치 핀, 광고 표시와 신고, 리스트 공유에 집중했습니다.']]
      .forEach(([h, b], i) => card(s, M + i * 4.17, 2.35, 3.95, 3.85, { head: h, body: b, fill: K.white, bodySize: 18, headSize: 24 }));
  }

  // ---------- 문제 인식 ----------
  pres.addSection({ title: '문제 인식' });
  {
    const s = slide({ section: '문제 인식', kicker: '02  문제 인식', title: '장소 정보의 신뢰와 기록 방식에 주목했습니다', sub: '광고 후기 문제와 자유로운 위치 기록 수요를 구분했습니다.', source: 'PRD §2-2: 공정위 SNS 점검 결과 및 위치 기록의 어려움에 대한 가설', foot: '4~7주차 · 기획서 v1 §2~3 / PRD v0.8 §2-2' });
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
    const s = slide({ section: '설계', kicker: '03  설계', title: '핵심 사용자 흐름을 중심으로 설계했습니다', sub: '장소를 찾고 기록하고 공유하는 과정을 연결했습니다.', source: 'PRD §4-1: US1 장소 모으기 / US2 설명·리뷰 / US3 리스트 공유 · §3-3 Won\'t', foot: '8주차 · PRD v0.1 및 v0.7 §3~4' });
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
    const s = slide({ section: '설계', kicker: '03  설계', title: '와이어프레임으로 화면을 먼저 맞췄습니다', sub: '와이어프레임 v0.1 → v0.6, 화면이 바뀔 때마다 새 버전을 만들었습니다.', source: 'DECISIONS D03·D04·D19: 하단 탭 3개, 지도 홈 진입, 카테고리 3개 선택 / 와이어프레임 v0.6 (21개 화면)', foot: '8~13주차 · docs/wireframe v0.1~v0.6 / PRD v0.8 §4' });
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
    const s = slide({ section: '구현', kicker: '04  구현', title: '설계한 화면을 React·Supabase 웹 서비스로 옮겼습니다', sub: '화면, 지도, 데이터, 배포 환경을 연결했습니다.', source: '저장소 코드: main/package.json, main/src/main.jsx, main/src/lib/places.js, main/src/supabase.js', foot: '10~13주차 · GitHub main/ / CLAUDE.md Stack' });
    [['React + Vite', '모바일 웹 화면과\n사용자 기능을 구현했습니다.'],
     ['Leaflet + 브이월드', '지도 표시와 장소 검색을\n공공데이터와 연결했습니다.'],
     ['Supabase + Vercel', '회원·데이터·권한을 관리하고\n메인 앱을 배포했습니다.']]
      .forEach(([h, b], i) => card(s, M + i * 4.17, 2.35, 3.95, 3.6, { head: h, body: b, headSize: 24, bodySize: 17 }));
  }
  {
    const s = slide({ section: '구현', kicker: '04  구현', title: '중간 발표 피드백 8건 중 7건을 화면 구조에 반영했습니다', sub: '10주차 중간 발표에서 받은 피드백을 앱 v0.3(11.10)에서 탭·피드·지역 선택으로 풀었습니다.', source: '팀 노션 11주차 "피드백" 8건 · CHANGELOG v0.3 · DECISIONS D03·D05', foot: '10~11주차 · 팀 노션 11주차 / CHANGELOG v0.3' });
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
    const s = slide({ section: '구현', kicker: '04  구현', title: '만들면서 초기 계획을 실제 조건에 맞게 바꿨습니다', sub: '바뀐 결정과 이유는 DECISIONS.md(D01~D27)에 기록했습니다.', source: 'D01: 카카오 장소 데이터 저장 제약 때문에 공공데이터와 브이월드로 변경', foot: '10~13주차 · DECISIONS.md / PRD v0.7 §0' });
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
    const s = slide({ section: '구현', kicker: '04  구현', title: '완성된 서비스는 찾기·기록·공유·관리 순서로 씁니다', sub: '지도에서 찾고, 핀과 리뷰로 기록하고, 리스트로 공유합니다.', source: '①은 배포된 메인 앱(2026.11.27 캡처), ②~④는 시연용 가상 데이터가 담긴 프로토타입 화면', foot: '13주차 · 메인 앱 v2.7 / 프로토타입' });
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

  // ---------- AI 활용 ----------
  pres.addSection({ title: 'AI 활용' });
  {
    const s = slide({ section: 'AI 활용', kicker: '05  AI 활용', title: '작업은 AI가 돕고, 광고 판정은 키워드 규칙이 합니다', sub: '광고성 리뷰는 서버 키워드 규칙으로 골라내고, 최종 판단은 운영자가 합니다.', source: 'PRD v0.8 §3-5 구현 현황 / CLAUDE.md / 팀 노션 ChatGPT 프로젝트 링크 (활용 범위: 팀 확인 필요)', foot: '5~13주차 · PRD v0.8 §3-5 / D23' });
    card(s, M, 2.3, 4.1, 3.9, { tag: '팀 작업에 쓴 AI', head: '사람이 확인하고 반영', body: 'Claude Code: 코드·PRD PDF·변경 기록 작성 보조\nChatGPT: 기획·초안 (범위: 팀 확인 필요)\n\n모든 결과는 팀이 원자료·실행 화면과 대조', headSize: 19, bodySize: 14 });
    T(s, '서비스: 광고성 리뷰 판정 흐름', { x: 4.85, y: 2.3, w: 8, h: 0.4, fontSize: 18, bold: true, color: K.navy });
    [['리뷰 등록', K.sky], ['키워드 판정', K.cream], ['운영자 대기열', K.sky], ['운영자가 결정', K.sky]].forEach(([t, c], i) => {
      const x = 4.85 + i * 2.03;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.85, w: 1.7, h: 0.75, rectRadius: 0.12, fill: { color: c }, shadow: shadow() });
      T(s, t, { x, y: 2.85, w: 1.7, h: 0.75, fontSize: 15, bold: true, color: K.navy, align: 'center', valign: 'middle' });
      if (i < 3) T(s, '→', { x: x + 1.7, y: 2.85, w: 0.33, h: 0.75, fontSize: 18, bold: true, color: K.blue, align: 'center', valign: 'middle' });
    });
    card(s, 4.85, 3.85, 3.9, 2.35, { tag: '판정 결과는 운영자만', head: '사용자에게 숨김', body: '의심 여부·이유는 운영자만 봐요. 오판이 낙인이 되지 않게 사람이 최종 결정해요.', fill: K.white, headSize: 17, bodySize: 14 });
    card(s, 8.93, 3.85, 3.9, 2.35, { tag: '구현 (앱 v2.1~)', head: '키워드 1차 판정 (서버 규칙)', body: '협찬·할인 쿠폰 같은 광고 표현이 있으면 운영자 대기열에 올려요. 정확도는 아직 측정하지 않았어요.', fill: K.cream, headSize: 17, bodySize: 14 });
  }

  // ---------- 보완·고도화 ----------
  pres.addSection({ title: '보완·고도화' });
  {
    const s = slide({ section: '보완·고도화', kicker: '06  보완·고도화', title: '배포 뒤에도 작은 단계로 고치며 버전을 기록했습니다', sub: '앱·PRD·와이어프레임·결정 기록을 따로 관리하고 서로 연결했습니다.', source: 'docs/CHANGELOG.md 기록 규칙 · docs/prd/DECISIONS.md 관리 규칙', foot: '9~13주차 · CHANGELOG.md / DECISIONS.md / PRD README' });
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
    const s = slide({ section: '보완·고도화', kicker: '06  보완·고도화', title: '기획에서 배포, 관리자 기능까지 8단계로 발전했습니다', sub: '위는 앱 버전, 아래는 같은 시점에 맞춘 PRD·와이어프레임입니다.', source: 'CHANGELOG.md 버전 표 (v0.1 2026.09.15 ~ v2.7 2026.11.27) · PRD README · 와이어프레임 README', foot: '4~13주차 · CHANGELOG.md v0.1~v2.7' });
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
    const s = slide({ section: '보완·고도화', kicker: '06  보완·고도화', title: '단계별로 무엇을, 왜 바꿨는지 남겼습니다', sub: '앱 버전을 묶은 단계마다 주요 변경과 이유, 함께 고친 문서를 정리했습니다.', source: 'CHANGELOG.md 각 버전의 "변경 내역(변경 | 이유)" 표 요약', foot: '4~13주차 · CHANGELOG.md / DECISIONS.md' });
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
    const s = slide({ section: '보완·고도화', kicker: '06  보완·고도화', title: '마지막 고도화로 신고 처리를 관리자 기능으로 연결했습니다', sub: '신고 → 운영자 처리 → 작성자 알림 → 이의 제기 → 되살리기까지 연결했습니다.', source: 'PRD v0.6 §0: pin_reports, 운영자 삭제 / PRD v0.7 §0: notices·appeals·trash, 키워드 1차 판정 (앱 v1.8~v2.5)', foot: '13주차 · PRD v0.6~v0.7 §0 / §3-5' });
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
    const s = slide({ section: '검증·개선', kicker: '07  검증·개선', title: '검증을 위해 기능·사용자·광고 판정 평가 기준을 세웠습니다', sub: '아래 수치는 PRD에 기록된 계획이며 실제 성과가 아닙니다.', source: 'PRD v0.8 §6-2: T01 검색, T10 RLS 권한, T12 공유 링크, T34~T40 신고·삭제·알림·휴지통 (기대 결과)', foot: '12~13주차 · PRD v0.8 §6, 테스트 계획' });
    [['40건', '기능 테스트 시나리오'], ['5명', '사용자 테스트 목표'], ['60개', '판정 평가 리뷰 계획'], ['80% 이상', '판정 정확도 목표']].forEach(([n, l], i) => {
      const x = M + i * 3.13;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.3, w: 2.9, h: 1.6, rectRadius: 0.2, fill: { color: K.ice }, shadow: shadow() });
      T(s, n, { x, y: 2.45, w: 2.9, h: 0.8, fontSize: 34, bold: true, color: K.blue, align: 'center', valign: 'middle' });
      T(s, l, { x, y: 3.3, w: 2.9, h: 0.4, fontSize: 15, color: K.gray, align: 'center' });
    });
    card(s, M, 4.15, 6.06, 2.05, { head: '기능·사용자 테스트', body: '실제 참여자·과업별 성공률·QA 통과율: 팀 확인 필요', headSize: 20 });
    card(s, M + 6.27, 4.15, 6.06, 2.05, { head: '광고 판정 평가', body: '광고 30개 / 일반 30개 계획\n실제 정확도: 미측정', fill: K.cream, headSize: 20 });
  }
  {
    const s = slide({ section: '검증·개선', kicker: '07  검증·개선', title: '팀이 써 보며 찾은 문제 14건을 v0.6에서 모두 고쳤습니다', sub: '12주차에 팀원이 메인 앱을 쓰며 모은 문제(I-01~14)를 앱 v0.6(11.17)에 한 번에 반영했습니다.', source: '팀 노션 12주차 "개선해야할 부분들" 14건 · CHANGELOG v0.6 · 참여 인원: 팀원(정확한 인원 팀 확인 필요), 번호는 발표용', foot: '12주차 · 팀 노션 12주차 / CHANGELOG v0.6 / DECISIONS D08~D13' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M + 0 * 6.27, y: 2.3, w: 6.06, h: 0.47, rectRadius: 0.1, fill: { color: K.ice }, line: { color: K.line, width: 0.75 } });
    T(s, 'I-01', { x: M + 0 * 6.27 + 0.15, y: 2.3, w: 0.65, h: 0.47, fontSize: 12, bold: true, color: K.blue, valign: 'middle' });
    T(s, '사진을 눌러 크게 보기', { x: M + 0 * 6.27 + 0.8, y: 2.3, w: 2.9, h: 0.47, fontSize: 13, color: K.ink, valign: 'middle' });
    T(s, '→ ' + '전체 화면·넘겨 보기', { x: M + 0 * 6.27 + 3.7, y: 2.3, w: 2.3, h: 0.47, fontSize: 13, bold: true, color: K.navy, valign: 'middle' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M + 1 * 6.27, y: 2.3, w: 6.06, h: 0.47, rectRadius: 0.1, fill: { color: K.ice }, line: { color: K.line, width: 0.75 } });
    T(s, 'I-02', { x: M + 1 * 6.27 + 0.15, y: 2.3, w: 0.65, h: 0.47, fontSize: 12, bold: true, color: K.blue, valign: 'middle' });
    T(s, '네이버 일반 지도 같은 지도', { x: M + 1 * 6.27 + 0.8, y: 2.3, w: 2.9, h: 0.47, fontSize: 13, color: K.ink, valign: 'middle' });
    T(s, '→ ' + '브이월드 배경지도', { x: M + 1 * 6.27 + 3.7, y: 2.3, w: 2.3, h: 0.47, fontSize: 13, bold: true, color: K.navy, valign: 'middle' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M + 0 * 6.27, y: 2.85, w: 6.06, h: 0.47, rectRadius: 0.1, fill: { color: K.white }, line: { color: K.line, width: 0.75 } });
    T(s, 'I-03', { x: M + 0 * 6.27 + 0.15, y: 2.85, w: 0.65, h: 0.47, fontSize: 12, bold: true, color: K.blue, valign: 'middle' });
    T(s, '핀 찍을 때도 협찬 표시', { x: M + 0 * 6.27 + 0.8, y: 2.85, w: 2.9, h: 0.47, fontSize: 13, color: K.ink, valign: 'middle' });
    T(s, '→ ' + '핀 협찬 체크·표시', { x: M + 0 * 6.27 + 3.7, y: 2.85, w: 2.3, h: 0.47, fontSize: 13, bold: true, color: K.navy, valign: 'middle' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M + 1 * 6.27, y: 2.85, w: 6.06, h: 0.47, rectRadius: 0.1, fill: { color: K.white }, line: { color: K.line, width: 0.75 } });
    T(s, 'I-04', { x: M + 1 * 6.27 + 0.15, y: 2.85, w: 0.65, h: 0.47, fontSize: 12, bold: true, color: K.blue, valign: 'middle' });
    T(s, '핀 합치기(근처 장소) 빼기', { x: M + 1 * 6.27 + 0.8, y: 2.85, w: 2.9, h: 0.47, fontSize: 13, color: K.ink, valign: 'middle' });
    T(s, '→ ' + '근처 장소 연결 제거', { x: M + 1 * 6.27 + 3.7, y: 2.85, w: 2.3, h: 0.47, fontSize: 13, bold: true, color: K.navy, valign: 'middle' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M + 0 * 6.27, y: 3.4, w: 6.06, h: 0.47, rectRadius: 0.1, fill: { color: K.ice }, line: { color: K.line, width: 0.75 } });
    T(s, 'I-05', { x: M + 0 * 6.27 + 0.15, y: 3.4, w: 0.65, h: 0.47, fontSize: 12, bold: true, color: K.blue, valign: 'middle' });
    T(s, '카테고리별 핀 디자인', { x: M + 0 * 6.27 + 0.8, y: 3.4, w: 2.9, h: 0.47, fontSize: 13, color: K.ink, valign: 'middle' });
    T(s, '→ ' + '아이콘 핀, 운영자만 수정', { x: M + 0 * 6.27 + 3.7, y: 3.4, w: 2.3, h: 0.47, fontSize: 13, bold: true, color: K.navy, valign: 'middle' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M + 1 * 6.27, y: 3.4, w: 6.06, h: 0.47, rectRadius: 0.1, fill: { color: K.ice }, line: { color: K.line, width: 0.75 } });
    T(s, 'I-06', { x: M + 1 * 6.27 + 0.15, y: 3.4, w: 0.65, h: 0.47, fontSize: 12, bold: true, color: K.blue, valign: 'middle' });
    T(s, '근처 장소 연결 필요한지', { x: M + 1 * 6.27 + 0.8, y: 3.4, w: 2.9, h: 0.47, fontSize: 13, color: K.ink, valign: 'middle' });
    T(s, '→ ' + '확인 후 제거', { x: M + 1 * 6.27 + 3.7, y: 3.4, w: 2.3, h: 0.47, fontSize: 13, bold: true, color: K.navy, valign: 'middle' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M + 0 * 6.27, y: 3.95, w: 6.06, h: 0.47, rectRadius: 0.1, fill: { color: K.white }, line: { color: K.line, width: 0.75 } });
    T(s, 'I-07', { x: M + 0 * 6.27 + 0.15, y: 3.95, w: 0.65, h: 0.47, fontSize: 12, bold: true, color: K.blue, valign: 'middle' });
    T(s, '근처 핀 보고 오면 내용 사라짐', { x: M + 0 * 6.27 + 0.8, y: 3.95, w: 2.9, h: 0.47, fontSize: 13, color: K.ink, valign: 'middle' });
    T(s, '→ ' + '작성 내용 유지', { x: M + 0 * 6.27 + 3.7, y: 3.95, w: 2.3, h: 0.47, fontSize: 13, bold: true, color: K.navy, valign: 'middle' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M + 1 * 6.27, y: 3.95, w: 6.06, h: 0.47, rectRadius: 0.1, fill: { color: K.white }, line: { color: K.line, width: 0.75 } });
    T(s, 'I-08', { x: M + 1 * 6.27 + 0.15, y: 3.95, w: 0.65, h: 0.47, fontSize: 12, bold: true, color: K.blue, valign: 'middle' });
    T(s, '핀 크기 조절', { x: M + 1 * 6.27 + 0.8, y: 3.95, w: 2.9, h: 0.47, fontSize: 13, color: K.ink, valign: 'middle' });
    T(s, '→ ' + '줌에 따라 자동', { x: M + 1 * 6.27 + 3.7, y: 3.95, w: 2.3, h: 0.47, fontSize: 13, bold: true, color: K.navy, valign: 'middle' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M + 0 * 6.27, y: 4.5, w: 6.06, h: 0.47, rectRadius: 0.1, fill: { color: K.ice }, line: { color: K.line, width: 0.75 } });
    T(s, 'I-09', { x: M + 0 * 6.27 + 0.15, y: 4.5, w: 0.65, h: 0.47, fontSize: 12, bold: true, color: K.blue, valign: 'middle' });
    T(s, '길찾기는 네이버 지도로', { x: M + 0 * 6.27 + 0.8, y: 4.5, w: 2.9, h: 0.47, fontSize: 13, color: K.ink, valign: 'middle' });
    T(s, '→ ' + '네이버 지도 열기', { x: M + 0 * 6.27 + 3.7, y: 4.5, w: 2.3, h: 0.47, fontSize: 13, bold: true, color: K.navy, valign: 'middle' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M + 1 * 6.27, y: 4.5, w: 6.06, h: 0.47, rectRadius: 0.1, fill: { color: K.ice }, line: { color: K.line, width: 0.75 } });
    T(s, 'I-10', { x: M + 1 * 6.27 + 0.15, y: 4.5, w: 0.65, h: 0.47, fontSize: 12, bold: true, color: K.blue, valign: 'middle' });
    T(s, '대중교통 길찾기', { x: M + 1 * 6.27 + 0.8, y: 4.5, w: 2.9, h: 0.47, fontSize: 13, color: K.ink, valign: 'middle' });
    T(s, '→ ' + '대중교통 경로로 열기', { x: M + 1 * 6.27 + 3.7, y: 4.5, w: 2.3, h: 0.47, fontSize: 13, bold: true, color: K.navy, valign: 'middle' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M + 0 * 6.27, y: 5.05, w: 6.06, h: 0.47, rectRadius: 0.1, fill: { color: K.white }, line: { color: K.line, width: 0.75 } });
    T(s, 'I-11', { x: M + 0 * 6.27 + 0.15, y: 5.05, w: 0.65, h: 0.47, fontSize: 12, bold: true, color: K.blue, valign: 'middle' });
    T(s, '신고가 운영자에게 안 감', { x: M + 0 * 6.27 + 0.8, y: 5.05, w: 2.9, h: 0.47, fontSize: 13, color: K.ink, valign: 'middle' });
    T(s, '→ ' + '1건부터 운영자에게 보임', { x: M + 0 * 6.27 + 3.7, y: 5.05, w: 2.3, h: 0.47, fontSize: 13, bold: true, color: K.navy, valign: 'middle' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M + 1 * 6.27, y: 5.05, w: 6.06, h: 0.47, rectRadius: 0.1, fill: { color: K.white }, line: { color: K.line, width: 0.75 } });
    T(s, 'I-12', { x: M + 1 * 6.27 + 0.15, y: 5.05, w: 0.65, h: 0.47, fontSize: 12, bold: true, color: K.blue, valign: 'middle' });
    T(s, '목록 내려 지도 크게', { x: M + 1 * 6.27 + 0.8, y: 5.05, w: 2.9, h: 0.47, fontSize: 13, color: K.ink, valign: 'middle' });
    T(s, '→ ' + '손잡이로 지도 높이 조절', { x: M + 1 * 6.27 + 3.7, y: 5.05, w: 2.3, h: 0.47, fontSize: 13, bold: true, color: K.navy, valign: 'middle' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M + 0 * 6.27, y: 5.6, w: 6.06, h: 0.47, rectRadius: 0.1, fill: { color: K.ice }, line: { color: K.line, width: 0.75 } });
    T(s, 'I-13', { x: M + 0 * 6.27 + 0.15, y: 5.6, w: 0.65, h: 0.47, fontSize: 12, bold: true, color: K.blue, valign: 'middle' });
    T(s, '축소하면 지도 반복·핀 사라짐', { x: M + 0 * 6.27 + 0.8, y: 5.6, w: 2.9, h: 0.47, fontSize: 13, color: K.ink, valign: 'middle' });
    T(s, '→ ' + '한국 범위로 고정', { x: M + 0 * 6.27 + 3.7, y: 5.6, w: 2.3, h: 0.47, fontSize: 13, bold: true, color: K.navy, valign: 'middle' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M + 1 * 6.27, y: 5.6, w: 6.06, h: 0.47, rectRadius: 0.1, fill: { color: K.ice }, line: { color: K.line, width: 0.75 } });
    T(s, 'I-14', { x: M + 1 * 6.27 + 0.15, y: 5.6, w: 0.65, h: 0.47, fontSize: 12, bold: true, color: K.blue, valign: 'middle' });
    T(s, '내 핀과 남의 핀 구분', { x: M + 1 * 6.27 + 0.8, y: 5.6, w: 2.9, h: 0.47, fontSize: 13, color: K.ink, valign: 'middle' });
    T(s, '→ ' + '내 핀만 파란색', { x: M + 1 * 6.27 + 3.7, y: 5.6, w: 2.3, h: 0.47, fontSize: 13, bold: true, color: K.navy, valign: 'middle' });
  }
  {
    const s = slide({ section: '검증·개선', kicker: '07  검증·개선', title: '휴대폰에서 써 보며 발견한 문제를 기록했습니다', sub: '관찰·제보와 정량 평가 결과를 구분했습니다.', source: 'CHANGELOG v1.4: S25에서 큰 글자 설정 시 검색창이 오른쪽으로 잘린다는 제보', foot: '13주차 · CHANGELOG.md v1.0~v1.4 / DECISIONS D19' });
    card(s, M, 2.35, 3.95, 3.85, { head: '관찰·제보', body: '카테고리 스크롤 불편\n안내 문구가 시트를 가림\n검색창이 화면 밖으로 밀림', headSize: 22, bodySize: 17 });
    card(s, M + 4.17, 2.35, 3.95, 3.85, { head: '기록된 원인 분석', body: '지도 터치 처리\n안내 메시지 위치\n입력창 최소 폭', headSize: 22, bodySize: 17 });
    card(s, M + 8.34, 2.35, 3.95, 3.85, { head: '검증 공백', body: '참여자 수·과업 성공률\n판정 정확도·최종 QA 결과\n팀 확인 필요', fill: K.cream, headSize: 22, bodySize: 17 });
  }
  {
    const s = slide({ section: '검증·개선', kicker: '07  검증·개선', title: '검색창이 화면 밖으로 밀리던 문제를 고쳐 다시 확인했습니다', sub: '동일 조건의 검색창 위치를 개선 전후로 비교했습니다.', source: 'CHANGELOG v1.4: 360px 폭·글자 1.6배에서 검색창 오른쪽 끝 401px → 344px', foot: '13주차 · CHANGELOG.md v1.4 (2026.11.24) / PRD v0.5' });
    [['401px', '개선 전 · 앱 v1.3'], ['344px', '개선 후 · 앱 v1.4']].forEach(([n, l], i) => {
      const x = M + i * 3.67;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.35, w: 3.45, h: 1.6, rectRadius: 0.2, fill: { color: K.ice }, shadow: shadow() });
      T(s, n, { x, y: 2.5, w: 3.45, h: 0.8, fontSize: 36, bold: true, color: K.blue, align: 'center', valign: 'middle' });
      T(s, l, { x, y: 3.35, w: 3.45, h: 0.4, fontSize: 15, color: K.gray, align: 'center' });
    });
    card(s, M, 4.2, 7.12, 2.0, { head: '추가 개선', body: '카테고리 선택·시트 닫기·키보드 대응을 보완했습니다.', headSize: 20 });
    card(s, M + 7.34, 2.35, 4.99, 3.85, { head: '측정 조건', body: '화면 폭 360px / 글자 1.6배\n과업: 검색창 오른쪽 끝 확인\n참여자·반복 횟수: 팀 확인 필요', headSize: 22, bodySize: 17 });
  }
  {
    const s = slide({ section: '검증·개선', kicker: '07  검증·개선', title: '최종 QA: 시연 경로를 3회 연속 실행해 모두 통과했습니다', sub: '배포된 앱 v2.7에서 같은 순서로 3회 자동 실행했고, 실제 데이터에서 결함 2건을 찾았습니다.', source: 'docs/presentation/source/qa.cjs · qa-result.json (2026.11.29 00:19 KST, headless Chrome, 로그인 없는 경로만)', foot: '13주차 · 최종 QA / 메인 앱 v2.7' });
    s.addTable([['ID', '점검 항목', '1회', '2회', '3회'].map(t => ({ text: t, options: { bold: true, fill: { color: K.sky }, color: K.navy } })), ...[
      ['FN-01', '지도 홈: 지도와 핀이 보임', '통과', '통과', '통과'],
      ['FN-02', "검색: '공원' 결과가 나옴", '통과', '통과', '통과'],
      ['FN-03', '핀 상세: 이름·리뷰·길찾기', '통과', '통과', '통과'],
      ['FN-04', '피드: 정렬과 장소 목록', '통과', '통과', '통과'],
      ['EX-01', "없는 공유 링크 → '볼 수 없는 리스트예요'", '통과', '통과', '통과'],
      ['EX-02', '없는 검색어 → 빈 결과 안내', '통과', '통과', '통과'],
    ].map((r, i) => r.map((t, j) => ({ text: t, options: { fill: { color: i % 2 ? K.white : K.ice }, bold: j > 1, color: j > 1 ? '0F7A4A' : K.ink } })))], { x: M, y: 2.3, w: 7.3, colW: [0.95, 3.85, 0.83, 0.83, 0.84], rowH: 0.5, fontFace: FONT, fontSize: 13, color: K.ink, valign: 'middle', margin: [0, 0.12, 0, 0.12], border: { type: 'solid', pt: 1, color: K.white } });
    card(s, 8.05, 2.3, 4.78, 2.3, { tag: '결함 · 우선순위 즉시 (콘텐츠)', head: 'CT-01 · CT-02', body: '피드에 테스트용 핀(ㅁㄴㅇ…)이 보임\n핀 1곳에 시연에 부적절한 사진\n→ 시연 전 운영자 삭제 (팀)', fill: K.cream, headSize: 17, bodySize: 13 });
    card(s, 8.05, 4.75, 4.78, 1.45, { tag: '미점검 · 팀 확인 필요', body: '로그인이 필요한 핀 찍기·리뷰·찜·운영자 처리는 시연 전 팀이 직접 3회', dashed: true, bodySize: 13 });
  }
  {
    const s = slide({ section: '검증·개선', kicker: '07  검증·개선', title: 'AI 윤리는 결과물 기준으로 다시 점검했습니다', sub: '7주차 위험 관리 기준(개인정보·저작권·환각)을 발표 자료와 배포된 앱에서 확인했습니다.', source: 'PRD v0.8 §7-3 문제 대응 · 발표 캡처(docs/presentation/source/img) · 점검일 2026.11.29', foot: '13주차 · AI 윤리 최종 점검' });
    s.addTable([['구분', '결과물에서 확인한 것', '판정'].map(t => ({ text: t, options: { bold: true, fill: { color: K.sky }, color: K.navy } })), ...[
      ['개인정보', '캡처에 실명·학번·연락처 없음. 앱은 이메일·닉네임만 받고 사진 EXIF를 지움', '통과'],
      ['저작권', '브이월드·공공데이터(공공누리) 출처 표기, 출처 모르는 사진 1장은 발표에서 뺌', '통과 (조치)'],
      ['편향', '예시 장소·문구가 치우치지 않았는지 다른 팀 검토 2건 이상 필요', '팀 확인 필요'],
      ['환각', '발표 수치를 PRD·CHANGELOG와 대조, 시연용 가상 데이터는 쪽마다 표시', '통과'],
      ['AI 활용 표기', '마지막 장에 도구와 범위 표기, ChatGPT 활용 범위는 아직 비어 있음', '일부'],
    ].map((r, i) => r.map(t => ({ text: t, options: { fill: { color: i % 2 ? K.white : K.ice } } })))], { x: M, y: 2.3, w: W - 2 * M, colW: [1.7, 9.0, 1.63], rowH: 0.6, fontFace: FONT, fontSize: 13, color: K.ink, valign: 'middle', margin: [0, 0.15, 0, 0.15], border: { type: 'solid', pt: 1, color: K.white } });
  }

  // ---------- 결과·한계 ----------
  pres.addSection({ title: '결과·한계' });
  {
    const s = slide({ section: '결과·한계', kicker: '08  결과·한계', title: '결과: 핵심 흐름이 동작하는 베타 서비스를 배포했습니다', sub: '구현된 기능과 미구현 기능을 구분했습니다.', source: 'PRD v0.8 §3-5: 검색·핀·리뷰·공유·관리자 기능·키워드 광고 판정·배포는 구현', foot: '13주차 · PRD v0.8 §3-5 / CHANGELOG v2.7' });
    card(s, M, 2.35, 3.95, 3.85, { head: '구현된 핵심 기능', body: '회원가입·로그인\n장소 검색·지도·핀\n리뷰·협찬·광고 표시\n찜 리스트·공유 링크', headSize: 22, bodySize: 17 });
    card(s, M + 4.17, 2.35, 3.95, 3.85, { head: '관리자 기능·배포', body: '리뷰·핀 신고와 검토\n처리 알림·이의 제기\n휴지통 7일·키워드 판정\nVercel 배포', fill: K.white, headSize: 22, bodySize: 17 });
    card(s, M + 8.34, 2.35, 3.95, 3.85, { head: '미구현·미검증', body: '광고 판정 정확도\n리뷰 \'도움돼요\'\n사용자 가치 검증\n실제 운영', dashed: true, headSize: 22, bodySize: 17 });
  }
  {
    const s = slide({ section: '결과·한계', kicker: '08  결과·한계', title: '한계: 판정 정확도와 사용자 검증은 아직 남았습니다', sub: '고치지 않은 한계를 원인·영향·다음 계획과 함께 밝힙니다.', source: 'PRD v0.8 §3-5: 키워드 1차 판정 / §6: 정확도 평가 계획', foot: '13주차 · PRD v0.8 §3-5·6·7-5' });
    const head = ['알려진 한계', '원인', '영향', '다음 계획'].map(t => ({ text: t, options: { bold: true, fill: { color: K.sky }, color: K.navy } }));
    const rows = [
      ['광고 판정 정확도 미측정', '정확도 평가를 아직 하지 않음', '키워드에 없는 광고는 신고로만 걸러짐', '리뷰 60개(광고 30·일반 30)로 평가'],
      ['사용자 가치 미검증', '실제 사용자 테스트 기록 없음 (팀 확인 필요)', '효과·차별성을 성과로 말할 수 없음', '참여자 5명(P01~) 과업 테스트'],
      ['실제 운영 경험 없음', '팀원끼리만 써 봄', '실제 신고·이의 제기 데이터가 없음', '베타 사용자 테스트 때 확인'],
      ['로그인 경로 QA 미실시', '자동 QA는 로그인 없는 6개 항목만', '핀 찍기·리뷰·찜의 안정성 미확인', '시연 전 팀이 직접 3회 실행'],
      ['가입 이메일 인증 없음', '인증 메일이 시간당 약 2통뿐이라 제거 (v2.7, D27)', '이메일 주인 확인을 하지 않음', '정식 서비스 전 SMTP·인증 재검토'],
    ].map((r, i) => r.map(t => ({ text: t, options: { fill: { color: i % 2 ? K.white : K.ice } } })));
    s.addTable([head, ...rows], { x: M, y: 2.3, w: W - 2 * M, colW: [2.9, 3.4, 3.03, 3.0], rowH: 0.62, fontFace: FONT, fontSize: 14, color: K.ink, valign: 'middle', margin: [0, 0.15, 0, 0.15], border: { type: 'solid', pt: 1, color: K.white } });
  }
  {
    const s = slide({ section: '결과·한계', kicker: '08  결과·한계', title: '시연은 핵심 흐름 한 줄기로 보여드립니다', sub: '통과한 기능은 시연하고, 조건이 있는 기능은 조건을 말하고, 미구현은 뺍니다.', source: 'PRD v0.8 §3-5 · 자동 QA 3회 통과(로그인 없는 경로) · 로그인 경로는 팀 확인 필요 · 실패 시 캡처 화면으로 대체', foot: '13주차 · PRD v0.8 §3-5 / 메인 앱 v2.7' });
    ['지도 홈', '핀 상세', '리뷰·협찬 표시', '찜 리스트', '공유 링크'].forEach((t, i) => {
      const x = M + i * 2.5;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.3, w: 2.1, h: 0.8, rectRadius: 0.15, fill: { color: K.sky }, shadow: shadow() });
      T(s, t, { x, y: 2.3, w: 2.1, h: 0.8, fontSize: 18, bold: true, color: K.navy, align: 'center', valign: 'middle' });
      if (i < 4) T(s, '→', { x: x + 2.1, y: 2.3, w: 0.4, h: 0.8, fontSize: 20, bold: true, color: K.blue, align: 'center', valign: 'middle' });
    });
    card(s, M, 3.45, 3.95, 2.75, { tag: '시연 포함', head: '핵심 흐름', body: '위 5단계를 배포된 앱에서 미리 정한 핀·리스트로 보여줘요.', headSize: 20, bodySize: 15 });
    card(s, M + 4.17, 3.45, 3.95, 2.75, { tag: '조건부', head: '운영자 처리·가입', body: '운영자 계정이 있어야 해요. 광고 표현이 든 리뷰가 대기열에 올라오는 것을 보여 줘요.', fill: K.cream, headSize: 20, bodySize: 15 });
    card(s, M + 8.34, 3.45, 3.95, 2.75, { tag: '제외', head: '리뷰 \'도움돼요\'', body: '다음 단계 기능이라 시연하지 않아요.', dashed: true, headSize: 20, bodySize: 15 });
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
