/* 창가 — 1단계: 홈 · 체크인 · 세션 카드 · 이미지/음악 고르기 · 기록 저장 */
{
const $app = document.getElementById('app');
const KEY = 'changga.v1';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- 저장소 (폰 안에만 저장) ---------- */
const blank = () => ({ swipes: [], sessions: [], vocab: {}, shown: [], topicUse: {}, settings: { map: 'kakao', kakaoKey: '' } });
let S;
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = blank(); }
const save = () => { try { if (S.shown.length > 8000) S.shown = S.shown.slice(-6000); localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
/* 한 번 본 건 다시 안 나오게: id + 이미지 주소 + 곡(제목|가수) 기준 */
const imgKey = u => String(u || '').split('?')[0].slice(-80);
const songKey = (t, a) => (String(t || '') + '|' + String(a || '')).toLowerCase().replace(/\s*[\(\[].*?[\)\]]/g, '').trim();
let SEEN = null;
function seenSet() {
  if (SEEN) return SEEN;
  SEEN = new Set(S.shown);
  for (const r of S.swipes) { SEEN.add(r.id); if (r.mode === 'image') SEEN.add(imgKey(r.img)); else SEEN.add(songKey(r.title, r.artist)); }
  return SEEN;
}
function markShown(c, mode) {
  const ks = [c.id, mode === 'image' ? imgKey(c.img) : songKey(c.title, c.artist)];
  const set = seenSet(); for (const k of ks) if (!set.has(k)) { set.add(k); S.shown.push(k); }
}

/* ---------- 콘텐츠 정의 ---------- */
const IMG_TOPICS = [
  { label: '비 오는 날의 공간', q: 'rainy interior' }, { label: '미니멀 인테리어', q: 'minimal interior' },
  { label: '빈티지 가구', q: 'vintage furniture' }, { label: '북유럽 건축', q: 'scandinavian architecture' },
  { label: '겨울 조명', q: 'winter light' }, { label: '일본 소도시', q: 'japan small town' },
  { label: '필름 사진', q: 'film photography' }, { label: '포스터 디자인', q: 'poster design' },
  { label: '타이포그래피', q: 'typography' }, { label: '세라믹', q: 'ceramics' },
  { label: '정원과 식물', q: 'garden' }, { label: '도시의 밤', q: 'city night' },
  { label: '청량한 무드', q: 'fresh blue mood' }, { label: '몽환적인 무드', q: 'dreamy' },
  { label: 'Y2K 스타일링', q: 'y2k fashion' }, { label: '다크 무드 화보', q: 'dark editorial' }
];
const MUSIC_TOPICS = [
  { label: '새벽 드라이브 결', q: 'synthwave' }, { label: '시티팝', q: 'city pop' },
  { label: '드림팝', q: 'dream pop' }, { label: '로파이', q: 'lofi' },
  { label: '재즈 피아노', q: 'jazz piano' }, { label: '인디 포크', q: 'indie folk' },
  { label: '보사노바', q: 'bossa nova' }, { label: '칠웨이브', q: 'chillwave' },
  { label: '어쿠스틱', q: 'acoustic' }, { label: '앰비언트', q: 'ambient' }
];
const VOCAB = {
  muted: ['머티드', '채도를 낮춘, 차분하게 가라앉은'], moody: ['무디', '분위기가 짙은, 감정이 묻어나는'],
  raw: ['로우', '다듬지 않은 날것의 느낌'], airy: ['에어리', '공기가 통하듯 가볍고 여유 있는'],
  minimal: ['미니멀', '꼭 필요한 것만 남긴'], cozy: ['코지', '아늑하고 포근한'],
  dreamy: ['드리미', '꿈결 같은, 몽롱한'], mellow: ['멜로우', '부드럽고 원숙한'],
  groovy: ['그루비', '리듬이 몸을 들썩이게 하는'], lush: ['러시', '풍성하고 꽉 찬 소리의']
};
const IMG_TAGS = ['빛', '여백', '색감', '질감', '구도', 'muted', 'moody', 'raw', 'airy', 'cozy'];
const MUSIC_TAGS = ['몽환적', '리듬감', '보컬', '빈티지', 'dreamy', 'mellow', 'groovy', 'lush'];
const ACCENT = { image: 'var(--lime)', music: 'var(--blue)' };

/* ---------- 아이콘 ---------- */
const I = {
  gear: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>',
  back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  flag: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 21V4M6 4h11l-2 4 2 4H6"/></svg>',
  stop: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3"/></svg>',
  x: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  heart: '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.5s-8-4.7-8-10.6A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.9c0 5.9-8 10.6-8 10.6z"/></svg>',
  down: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7"/></svg>',
  undo: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>',
  bus: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M8 18v2M16 18v2"/></svg>',
  phones: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg>',
  play: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5l12 7-12 7z"/></svg>',
  menu: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  pause: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
};

/* ---------- 공통 ---------- */
let screen = 'home', draft = {}, sess = null, timer = null, audio = null;
function go(name) { screen = name; render(); }
function toast(msg) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
}
function stats() {
  const img = S.swipes.filter(s => s.mode === 'image');
  const mus = S.swipes.filter(s => s.mode === 'music');
  const likes = img.filter(s => s.v === 'like' || s.v === 'super').length;
  const nopes = img.filter(s => s.v === 'nope').length;
  return { img, mus, likes, nopes, songLikes: mus.filter(s => s.v === 'like').length,
    reportLeft: Math.max(0, 50 - likes) + Math.max(0, 30 - nopes) };
}

/* ---------- 홈 ---------- */
function home() {
  const st = stats(), last = S.sessions[S.sessions.length - 1];
  const days = new Set(S.sessions.map(s => new Date(s.start).toDateString())).size;
  return `<section class="screen">
    <div class="row between"><span class="logo">창가<i></i></span>
      <div class="row"><button class="icon-btn" data-go="collection" aria-label="컬렉션">${I.heart.replace('28', '18').replace('28', '18')}</button>
      <button class="icon-btn" data-go="settings" aria-label="설정">${I.gear}</button></div></div>
    <div><p class="sub" style="margin:0">${days ? `${days}일째 타는 중` : '첫 탑승을 기다리고 있어요'}</p>
      <h1 class="h1">오늘 이동 시간,<br>뭘 쌓아볼까요?</h1></div>
    <button class="cta press" data-act="board"><span class="row between">${I.bus}<span class="tiny" style="color:#0E0F12;font-weight:700">약 30초면 준비 끝</span></span>
      <span><b style="display:block">탑승하기</b><span style="font-size:14px;opacity:.75">이동 시간에 맞춰 세션을 짜드려요</span></span></button>
    ${last ? `<div class="card row"><span class="grow"><b style="font-size:15px">지난 탑승</b><br><span class="sub">${esc(last.topics.join(' → '))} · 고른 것 ${last.count}개 · 좋아요 ${last.likes}</span></span></div>` : ''}
    <div class="row between"><h2 class="h2">쌓인 것들</h2></div>
    <div class="shelf">
      <div class="tile" style="background:rgba(200,241,105,.12)"><span style="color:var(--lime);font-weight:700">리포트까지</span><b>${st.reportLeft}<small style="font-size:13px;color:var(--sub)"> 개</small></b></div>
      <div class="tile"><span>좋아요 이미지</span><b>${st.likes}</b></div>
      <div class="tile"><span>좋아요 곡</span><b>${st.songLikes}</b></div>
      <div class="tile"><span>단어장</span><b>${Object.keys(S.vocab).length}</b></div>
      <div class="tile"><span>탑승</span><b>${S.sessions.length}</b></div>
      <div class="tile"><span>고른 것</span><b>${S.swipes.length}</b></div>
    </div>
    <p class="tiny">알쓸신잡 · 어학 · 경제 브리핑 · 하차 GPS 알림은 다음 단계에서 추가돼요.</p>
  </section>`;
}

/* ---------- 체크인 ---------- */
function checkin1() {
  const opts = [20, 30, 40, 45, 60, 80];
  return `<section class="screen">
    <div class="row"><button class="icon-btn" data-go="home" aria-label="뒤로">${I.back}</button><span class="grow prog"><i style="width:50%"></i></span><span class="tiny">1 / 2</span></div>
    <div><h1 class="h1">몇 분 타요?</h1><p class="sub" style="margin:4px 0 0">세션 길이와 도착 알림에 써요 (GPS 연결 전 임시)</p></div>
    <div class="chips">${opts.map(m => `<button class="chip" data-min="${m}" aria-pressed="${draft.minutes === m}">${m}분</button>`).join('')}</div>
    <div class="bottom"><button class="btn primary" data-go="checkin2" ${draft.minutes ? '' : 'disabled style="opacity:.4"'}>다음</button></div>
  </section>`;
}
function checkin2() {
  const e = draft.ear;
  return `<section class="screen">
    <div class="row"><button class="icon-btn" data-go="checkin1" aria-label="뒤로">${I.back}</button><span class="grow prog"><i style="width:100%"></i></span><span class="tiny">2 / 2</span></div>
    <div><h1 class="h1">이어폰 꼈어요?</h1><p class="sub" style="margin:4px 0 0">음악 고르기를 켤지 정할게요</p></div>
    <div class="grid2">
      <button class="big-choice" data-ear="1" aria-pressed="${e === true}">${I.phones}<span><b style="font-size:18px;display:block">꼈어요</b><span class="sub">음악까지</span></span></button>
      <button class="big-choice" data-ear="0" aria-pressed="${e === false}">${I.phones}<span><b style="font-size:18px;display:block">안 꼈어요</b><span class="sub">보기만 할게요</span></span></button>
    </div>
    <div class="bottom"><button class="btn primary" data-act="plan" ${e === undefined ? 'disabled style="opacity:.4"' : ''}>오늘의 세션 3개 받기</button></div>
  </section>`;
}

/* ---------- 주제: 고정 목록 + 내 좋아요에서 계속 늘어나는 주제 ---------- */
function discovered(mode) {
  const likes = S.swipes.filter(r => r.mode === mode && (r.v === 'like' || r.v === 'super')).slice(-200);
  const cnt = {};
  for (const r of likes) { const k = mode === 'image' ? r.by : r.artist; if (k && k.length < 40) cnt[k] = (cnt[k] || 0) + 1; }
  return Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 12)
    .map(([k]) => ({ label: mode === 'image' ? k : `${k} 결의 노래`, q: k, found: true }));
}
function markTopic(t, dry) { S.topicUse[t.label] = dry ? Date.now() + 7 * 864e5 : Date.now(); save(); }
function topicPool(mode) {
  const base = mode === 'image' ? IMG_TOPICS : MUSIC_TOPICS;
  const all = [...discovered(mode), ...base].filter((t, i, a) => a.findIndex(x => x.label === t.label) === i);
  const used = t => S.topicUse[t.label] || 0;
  // 오래 안 한 주제 먼저, 같은 조건이면 무작위. 발견한 주제는 하나 이상 앞쪽에 섞기
  const sorted = shuffle(all).sort((a, b) => used(a) - used(b));
  const f = sorted.find(t => t.found && used(t) < Date.now());
  return f ? [f, ...sorted.filter(t => t !== f)] : sorted;
}

/* ---------- 세션 카드 ---------- */
function makePlans() {
  const m = draft.minutes, ear = draft.ear, plans = [];
  const imgs = topicPool('image'), mus = topicPool('music');
  if (ear && m >= 40) {
    const a = Math.round(m * 0.65);
    plans.push({ parts: [{ mode: 'image', topic: imgs[0], min: a }, { mode: 'music', topic: mus[0], min: m - a }] });
  }
  plans.push({ parts: [{ mode: 'image', topic: imgs[1], min: m }] });
  if (ear) plans.push({ parts: [{ mode: 'music', topic: mus[1], min: m }] });
  while (plans.length < 3) plans.push({ parts: [{ mode: 'image', topic: imgs[plans.length + 2], min: m }] });
  draft.plans = plans.slice(0, 3); draft.sel = 0;
}
function planCard(p, i) {
  const on = draft.sel === i;
  if (p.parts.length > 1) return `<button class="choice" data-sel="${i}" aria-pressed="${on}" style="flex-direction:column;align-items:stretch;gap:10px">
      <span class="row between"><span style="font-size:12px;font-weight:700;color:var(--lime)">조합 · 앞은 보고, 뒤는 듣고</span><span class="tiny">${draft.minutes}분</span></span>
      <span style="font-size:18px;font-weight:800;line-height:1.35">${esc(p.parts[0].topic.label)}<br><span class="sub" style="font-weight:500">그다음</span> ${esc(p.parts[1].topic.label)}</span>
      <span class="row" style="gap:4px">${p.parts.map(x => `<span style="flex:${x.min};height:28px;border-radius:8px;background:${ACCENT[x.mode]};color:#0E0F12;font-size:12px;font-weight:700;display:flex;align-items:center;padding-left:10px">${x.mode === 'image' ? '이미지' : '음악'} ${x.min}분</span>`).join('')}</span></button>`;
  const x = p.parts[0], c = ACCENT[x.mode];
  return `<button class="choice" data-sel="${i}" aria-pressed="${on}">
    <span class="badge" style="background:color-mix(in srgb, ${c} 15%, transparent);color:${c}">${x.mode === 'image' ? '▦' : '♪'}</span>
    <span class="grow"><span style="display:block;font-size:12px;font-weight:700;color:${c}">${x.mode === 'image' ? '고르기 · 이미지' : '고르기 · 음악'}${x.topic.found ? ' · 내 취향에서 발견' : ''}</span>
    <span style="display:block;font-size:17px;font-weight:800">${esc(x.topic.label)}</span></span><span class="tiny">${x.min}분</span></button>`;
}
function plan() {
  return `<section class="screen">
    <div class="row between"><button class="icon-btn" data-go="checkin2" aria-label="뒤로">${I.back}</button><span class="tiny">${draft.minutes}분 · 이어폰 ${draft.ear ? '있음' : '없음'}</span></div>
    <div><h1 class="h1">오늘은 뭘 해볼까요?</h1><p class="sub" style="margin:4px 0 0">이동 시간에 딱 맞게 짰어요</p></div>
    <div class="list">${draft.plans.map(planCard).join('')}</div>
    <div class="row" style="justify-content:center;gap:4px"><button class="pill" data-act="reroll" style="background:none;color:var(--sub);font-weight:500">다른 조합</button><button class="pill" data-go="custom" style="background:none;color:var(--sub);font-weight:500">직접 고르기</button></div>
    <div class="bottom"><p class="tiny" style="text-align:center;margin:0">도착 2분 전에 화면 위쪽으로 알려드려요</p>
      <button class="btn primary" data-act="start">${draft.minutes}분 세션 시작하기</button></div>
  </section>`;
}
function custom() {
  const mode = draft.cmode || 'image';
  return `<section class="screen">
    <div class="row between"><button class="icon-btn" data-go="plan" aria-label="뒤로">${I.back}</button><b>직접 고르기</b><span style="width:44px"></span></div>
    <h2 class="h2">뭘 할까요?</h2>
    <div class="grid2"><button class="chip" style="height:56px;justify-content:center" data-cmode="image" aria-pressed="${mode === 'image'}">이미지</button>
      <button class="chip" style="height:56px;justify-content:center;${draft.ear ? '' : 'opacity:.4'}" data-cmode="music" aria-pressed="${mode === 'music'}" ${draft.ear ? '' : 'disabled'}>음악</button></div>
    <h2 class="h2">주제는요?</h2>
    <input class="field" id="ctopic" placeholder="${mode === 'image' ? '예: wabi sabi, brutalism, 카페' : '예: french pop, 90s rnb'}" value="${esc(draft.ctopic || '')}">
    <p class="tiny" style="margin:-8px 0 0">이미지는 영어로 쓰면 결과가 더 풍부해요</p>
    <div class="chips">${topicPool(mode).slice(0, 8).map(t => `<button class="chip" data-ct="${esc(t.q)}">${esc(t.label)}</button>`).join('')}</div>
    <div class="bottom"><button class="btn primary" data-act="cstart">${draft.minutes}분 시작하기</button></div>
  </section>`;
}

/* ---------- 세션 ---------- */
function startSession(p) {
  sess = { id: Date.now(), start: Date.now(), minutes: draft.minutes, parts: p.parts, idx: 0, partStart: Date.now(),
    queue: [], cur: null, loading: false, count: 0, likes: 0, history: [], warned: 0, err: '', ear: !!draft.ear, nopeRun: 0 };
  S.sessions.push({ id: sess.id, start: sess.start, minutes: sess.minutes, topics: p.parts.map(x => x.topic.label), count: 0, likes: 0 });
  p.parts.forEach(x => markTopic(x.topic));
  save(); go('session'); loadQueue();
  clearInterval(timer); timer = setInterval(tick, 5000);
}
function part() { return sess.parts[sess.idx]; }
function tick() {
  if (!sess) return;
  const el = (Date.now() - sess.start) / 60000, left = sess.minutes - el;
  const bar = document.querySelector('.prog i'); if (bar) bar.style.width = Math.min(100, el / sess.minutes * 100) + '%';
  const tl = document.getElementById('tleft'); if (tl) tl.textContent = `${Math.max(0, Math.ceil(left))}분 남음`;
  let acc = 0; for (let i = 0; i < sess.parts.length; i++) { acc += sess.parts[i].min; if (el < acc) { if (i !== sess.idx) { sess.idx = i; sess.queue = []; sess.cur = null; stopAudio(); toast(`${part().mode === 'music' ? '음악' : '이미지'}으로 바뀌어요 · ${part().topic.label}`); render(); loadQueue(); } break; } }
  if (left <= 2 && sess.warned < 1) { sess.warned = 1; showAlert(); }
}
function showAlert() {
  document.querySelector('.alert')?.remove();
  const a = document.createElement('section'); a.className = 'alert'; a.setAttribute('role', 'alert');
  a.innerHTML = `<div class="row" style="gap:14px"><span style="width:52px;height:52px;border-radius:26px;background:var(--orange);color:#0E0F12;display:grid;place-items:center;flex:none">${I.flag}</span>
    <span><span style="font-size:13px;font-weight:700;color:var(--orange)">곧 도착해요</span><br><b style="font-size:24px;letter-spacing:-.6px">내릴 준비하세요</b></span></div>
    <button class="btn" style="background:var(--orange);color:#0E0F12" data-act="arrive">도착</button>
    <button class="tiny" data-act="dismiss" style="height:32px">조금 더 할게요</button>`;
  document.body.appendChild(a);
}
function endSession(msg) {
  if (!sess) return go('home');
  const rec = S.sessions.find(s => s.id === sess.id); if (rec) { rec.count = sess.count; rec.likes = sess.likes; rec.end = Date.now(); }
  save(); clearInterval(timer); stopAudio(); closeSheet(); document.querySelectorAll('.alert').forEach(x => x.remove());
  sess = null; toast(msg || '저장했어요'); go('home');
}

/* 이미지: Are.na */
async function fetchImages(q) {
  const seen = seenSet(), local = new Set();
  const sr = await fetch(`https://api.are.na/v2/search/channels?q=${encodeURIComponent(q)}&per=15`);
  if (!sr.ok) throw new Error('arena ' + sr.status);
  const chans = shuffle(((await sr.json()).channels || []).filter(c => (c.length || 0) >= 8 && c.status !== 'private')).slice(0, 5);
  const out = [];
  const res = await Promise.allSettled(chans.map(async c => {
    const pages = Math.max(1, Math.min(4, Math.ceil(c.length / 40)));
    const r = await fetch(`https://api.are.na/v2/channels/${encodeURIComponent(c.slug)}/contents?per=40&page=${1 + Math.floor(Math.random() * pages)}`);
    return r.ok ? { c, items: (await r.json()).contents || [] } : { c, items: [] };
  }));
  for (const x of res) {
    if (x.status !== 'fulfilled') continue;
    for (const b of x.value.items) {
      const u = b.class === 'Image' && b.image && (b.image.display || b.image.large || b.image.original)?.url;
      if (u && !seen.has('a' + b.id) && !seen.has(imgKey(u)) && !local.has(imgKey(u))) { local.add(imgKey(u)); out.push({ id: 'a' + b.id, img: u, title: b.title || '', by: x.value.c.title || '', link: `https://www.are.na/block/${b.id}` }); }
    }
  }
  return shuffle(out);
}
/* 음악: iTunes (JSONP) */
function jsonp(url) {
  return new Promise((res, rej) => {
    const cb = 'cg' + Date.now() + Math.floor(Math.random() * 1e6), s = document.createElement('script');
    const done = () => { delete window[cb]; s.remove(); };
    const to = setTimeout(() => { done(); rej(new Error('timeout')); }, 10000);
    window[cb] = d => { clearTimeout(to); done(); res(d); };
    s.onerror = () => { clearTimeout(to); done(); rej(new Error('load')); };
    s.src = url + '&callback=' + cb; document.body.appendChild(s);
  });
}
const HANGUL = /[가-힣]/;
async function fetchSongs(q) {
  const seen = seenSet(), local = new Set();
  const d = await jsonp(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=200`);
  return shuffle((d.results || []).filter(t => { const k = songKey(t.trackName, t.artistName); if (!t.previewUrl || seen.has('i' + t.trackId) || seen.has(k) || local.has(k)) return false; local.add(k); return true; }).filter(t => {
    const g = (t.primaryGenreName || '').toLowerCase();
    const krHipRnb = (g.includes('hip-hop') || g.includes('rap') || g.includes('r&b')) && (HANGUL.test(t.artistName + t.trackName) || g.includes('k-'));
    return !krHipRnb;
  }).map(t => ({
    id: 'i' + t.trackId, title: t.trackName, artist: t.artistName, genre: t.primaryGenreName,
    year: (t.releaseDate || '').slice(0, 4), art: (t.artworkUrl100 || '').replace('100x100', '600x600'),
    preview: t.previewUrl, link: t.trackViewUrl
  })));
}
async function loadQueue() {
  if (!sess || sess.loading) return;
  const p = part(); sess.loading = true; sess.err = '';
  try {
    const items = p.mode === 'image' ? await fetchImages(p.topic.q) : await fetchSongs(p.topic.q);
    if (sess) { sess.queue.push(...items); if (!sess.cur) { sess.cur = sess.queue.shift() || null; if (sess.cur) { markShown(sess.cur, p.mode); save(); } } }
    if (sess && !items.length && !sess.cur) { sess.err = '이 주제에서 새로 볼 게 다 떨어졌어요. 메뉴에서 다른 주제로 바꿔보세요'; markTopic(p.topic, true); }
  } catch (e) { console.warn('load', e); if (sess) sess.err = '불러오지 못했어요. 잠시 후 다시 시도해 주세요'; }
  if (sess) { sess.loading = false; if (screen === 'session') render(); }
}
function next() {
  sess.cur = sess.queue.shift() || null;
  if (sess.cur) { markShown(sess.cur, part().mode); save(); }
  if (sess.queue.length < 5) loadQueue();
  render();
  if (sess.auto && part().mode === 'music' && sess.cur) toggleAudio();
}
function decide(v) {
  if (!sess?.cur) return;
  const p = part(), c = sess.cur;
  const rec = { id: c.id, mode: p.mode, v, topic: p.topic.label, ts: Date.now(), tags: sess.tags || [],
    img: c.img || c.art, title: c.title, artist: c.artist, link: c.link, by: c.by || '', genre: c.genre || '' };
  S.swipes.push(rec); sess.history.push(c); sess.count++; if (v === 'like' || v === 'super') sess.likes++;
  sess.tags = []; save();
  sess.nopeRun = v === 'nope' ? sess.nopeRun + 1 : 0;
  if (sess.nopeRun >= 5) { sess.nopeRun = 0; setTimeout(nudge, 350); }
  if (p.mode === 'music') stopAudio();
  const card = document.querySelector('.swcard');
  if (card) { const dx = v === 'like' ? 500 : v === 'nope' ? -500 : 0, dy = v === 'super' ? -700 : v === 'skip' ? 700 : 0;
    card.style.transform = `translate(${dx}px,${dy}px) rotate(${dx / 25}deg)`; card.style.opacity = 0; setTimeout(next, 200); }
  else next();
}
function undo() {
  if (!sess?.history.length) return toast('되돌릴 게 없어요');
  const c = sess.history.pop(), r = S.swipes.pop();
  sess.count--; if (r && (r.v === 'like' || r.v === 'super')) sess.likes--;
  if (sess.cur) sess.queue.unshift(sess.cur); sess.cur = c; save(); render();
}
function stopAudio() { if (audio) { audio.pause(); audio = null; } }
function toggleAudio() {
  const c = sess?.cur; if (!c?.preview) return;
  if (audio && !audio.paused) { audio.pause(); sess.auto = false; render(); return; }
  sess.auto = true;
  if (!audio || audio.src !== c.preview) { stopAudio(); audio = new Audio(c.preview); audio.addEventListener('timeupdate', () => { const b = document.getElementById('aprog'); if (b && audio) b.style.width = (audio.currentTime / 30 * 100) + '%'; }); audio.addEventListener('ended', render); }
  audio.play().then(render).catch(() => toast('재생을 시작하지 못했어요'));
}

function suggestions(mode, n = 3) {
  const cur = sess ? part().topic.label : '';
  return topicPool(mode).filter(t => t.label !== cur).slice(0, n);
}
function switchTo(mode, topic) {
  const el = Math.min(sess.minutes - 1, (Date.now() - sess.start) / 60000);
  const kept = []; let acc = 0;
  for (const p of sess.parts) { if (acc >= el) break; const m = Math.min(p.min, el - acc); if (m > 0) kept.push({ ...p, min: m }); acc += p.min; }
  kept.push({ mode, topic, min: sess.minutes - el });
  markTopic(topic);
  sess.parts = kept; sess.idx = kept.length - 1; sess.queue = []; sess.cur = null; sess.err = ''; sess.nopeRun = 0;
  stopAudio(); closeSheet(); document.querySelector('.alert.soft')?.remove();
  const rec = S.sessions.find(s => s.id === sess.id); if (rec && !rec.topics.includes(topic.label)) { rec.topics.push(topic.label); save(); }
  toast(`${topic.label}(으)로 바꿨어요 · 기록은 그대로예요`); render(); loadQueue();
}
function topicBtns(list, mode) {
  return list.map(t => `<button class="chip" data-swm="${mode}" data-swq="${esc(t.q)}" data-swl="${esc(t.label)}">${esc(t.label)}</button>`).join('');
}
function closeSheet() { document.querySelector('.sheet-wrap')?.remove(); }
function openSheet() {
  closeSheet();
  const p = part(), el = (Date.now() - sess.start) / 60000, other = p.mode === 'image' ? 'music' : 'image';
  const w = document.createElement('div'); w.className = 'sheet-wrap';
  w.innerHTML = `<div class="sheet-bg" data-act="closesheet"></div>
  <section class="sheet" role="dialog" aria-label="세션 메뉴">
    <div class="grab"></div>
    <div class="row between"><span><b style="font-size:17px">${esc(p.topic.label)}</b><br><span class="sub">${p.mode === 'image' ? '이미지' : '음악'} · ${Math.max(0, Math.ceil(sess.minutes - el))}분 남음 · 지금까지 ${sess.count}개</span></span>
      <button class="icon-btn" data-act="closesheet" aria-label="닫기">${I.x.replace(/26/g, '18')}</button></div>
    <div><h3 class="sheet-h">추천 주제로 바꾸기</h3><div class="chips">${topicBtns(suggestions(p.mode), p.mode)}</div></div>
    ${sess.ear ? `<div><h3 class="sheet-h">${other === 'music' ? '음악' : '이미지'}으로 바꾸기</h3><div class="chips">${topicBtns(topicPool(other).slice(0, 3), other)}</div></div>` : ''}
    <div><h3 class="sheet-h">직접 입력</h3><div class="row"><input class="field" id="swtopic" placeholder="${p.mode === 'image' ? '예: wabi sabi, 카페' : '예: french pop'}" style="height:48px"><button class="pill" data-act="swcustom" style="background:var(--lime);color:#0E0F12;height:48px;flex:none">시작</button></div></div>
    <p class="tiny" style="margin:0">바꿔도 지금까지 고른 기록과 남은 시간, 도착 알림은 그대로예요.</p>
    <button class="btn ghost" data-act="stop" style="height:52px;color:#FFB3B3">그만하고 저장하기</button>
  </section>`;
  document.body.appendChild(w);
}
function nudge() {
  if (!sess) return;
  document.querySelector('.alert.soft')?.remove();
  const a = document.createElement('section'); a.className = 'alert soft'; a.setAttribute('role', 'status');
  a.innerHTML = `<div class="row between"><b style="font-size:15px">이 주제는 안 맞나 봐요. 바꿔볼까요?</b><button class="tiny" data-act="closenudge" style="height:32px;padding:0 6px">닫기</button></div>
    <div class="chips">${topicBtns(suggestions(part().mode), part().mode)}</div>`;
  document.body.appendChild(a);
}
function sessionTop() {
  const p = part(), el = (Date.now() - sess.start) / 60000;
  return `<div class="topbar" style="--accent:${ACCENT[p.mode]}">
    <button class="pill" data-act="menu" aria-label="세션 메뉴">${I.menu}메뉴</button>
    <div class="grow" style="display:flex;flex-direction:column;gap:5px"><div class="row between tiny" style="font-size:11px;color:var(--sub)"><span>${esc(p.topic.label)}</span><span id="tleft">${Math.max(0, Math.ceil(sess.minutes - el))}분 남음</span></div>
      <div class="prog"><i style="width:${Math.min(100, el / sess.minutes * 100)}%"></i></div></div>
    <button class="icon-btn" data-act="arrive" aria-label="도착">${I.flag}</button></div>`;
}
function imageSession() {
  const c = sess.cur;
  const tags = sess.tags || [];
  return `<section class="screen" style="gap:12px">${sessionTop()}
    <div class="stage">${c ? `<div class="swcard" id="card"><img src="${esc(c.img)}" alt="${esc(c.title || '이미지')}" draggable="false">
      <span class="stamp like">좋아요</span><span class="stamp nope">별로</span><span class="stamp super">완전 좋아요</span>
      <div class="cap"><span>${esc(c.by ? 'Are.na · ' + c.by : 'Are.na')}</span><span style="color:var(--lime);font-weight:700">↑ 완전 좋아요 · ↓ 패스</span></div></div>`
      : `<div class="empty">${sess.loading ? '이미지를 불러오는 중…' : esc(sess.err || '불러오는 중…')}${!sess.loading && sess.err ? '<br><br><button class="chip" data-act="retry">다시 시도</button>' : ''}</div>`}</div>
    <div class="chips" style="flex-wrap:nowrap;overflow-x:auto;padding-bottom:2px">${IMG_TAGS.map(t => `<button class="chip" data-tag="${t}" aria-pressed="${tags.includes(t)}" style="height:36px">${t}</button>`).join('')}</div>
    <div class="ctrls">
      <button class="round sm" data-act="undo" aria-label="되돌리기">${I.undo}</button>
      <button class="round" data-v="nope" aria-label="별로">${I.x}</button>
      <button class="round sm" data-v="skip" aria-label="잘 모르겠어요">${I.down}</button>
      <button class="round like" data-v="like" aria-label="좋아요">${I.heart}</button></div>
    <p class="tiny" style="text-align:center;margin:0">태그는 달고 싶을 때만 · 영어 태그는 꾹 누르면 뜻이 나와요</p>
  </section>`;
}
function musicSession() {
  const c = sess.cur, playing = audio && !audio.paused;
  const tags = sess.tags || [];
  return `<section class="screen" style="gap:14px">${sessionTop()}
    ${c ? `<div class="art"><img src="${esc(c.art)}" alt="앨범 아트"></div>
      <div style="text-align:center"><div style="font-size:20px;font-weight:800">${esc(c.title)}</div><div class="sub">${esc(c.artist)} · ${esc(c.genre)}${c.year ? ' · ' + esc(c.year) : ''}</div></div>
      <div class="row"><button class="round sm" data-act="play" aria-label="${playing ? '일시정지' : '재생'}" style="background:var(--blue);color:#0E0F12;border:0">${playing ? I.pause : I.play}</button>
        <div class="grow prog"><i id="aprog" style="width:${audio ? audio.currentTime / 30 * 100 : 0}%;background:var(--ink)"></i></div>
        <a class="chip" href="${esc(c.link)}" target="_blank" rel="noopener" style="height:36px">Apple Music</a></div>
      <div class="chips" style="flex-wrap:nowrap;overflow-x:auto">${MUSIC_TAGS.map(t => `<button class="chip" data-tag="${t}" aria-pressed="${tags.includes(t)}" style="height:36px">${t}</button>`).join('')}</div>`
      : `<div class="stage"><div class="empty">${sess.loading ? '곡을 불러오는 중…' : esc(sess.err || '불러오는 중…')}${!sess.loading && sess.err ? '<br><br><button class="chip" data-act="retry">다시 시도</button>' : ''}</div></div>`}
    <div class="tapzones" style="margin-top:auto">
      <button data-v="nope" style="background:rgba(255,255,255,.03);border-right:1px solid var(--line)">${I.x}왼쪽 탭 · 별로</button>
      <button data-v="like" style="background:rgba(127,167,255,.12);color:var(--blue)">${I.heart}오른쪽 탭 · 좋아요</button></div>
  </section>`;
}

/* ---------- 컬렉션 · 설정 ---------- */
function collection() {
  const imgs = S.swipes.filter(s => s.mode === 'image' && (s.v === 'like' || s.v === 'super')).reverse();
  const songs = S.swipes.filter(s => s.mode === 'music' && s.v === 'like').reverse();
  const words = Object.keys(S.vocab);
  return `<section class="screen">
    <div class="row between"><button class="icon-btn" data-go="home" aria-label="뒤로">${I.back}</button><b>컬렉션</b><span style="width:44px"></span></div>
    <h2 class="h2">좋아요 이미지 ${imgs.length}</h2>
    ${imgs.length ? `<div class="gallery">${imgs.slice(0, 60).map(s => `<a href="${esc(s.link)}" target="_blank" rel="noopener"><img src="${esc(s.img)}" alt="" loading="lazy"></a>`).join('')}</div>` : '<p class="sub">아직 없어요. 탑승해서 골라보세요.</p>'}
    <h2 class="h2">좋아요 곡 ${songs.length}</h2>
    <div class="list">${songs.slice(0, 50).map(s => `<a class="card row" href="${esc(s.link)}" target="_blank" rel="noopener" style="padding:10px 12px"><img src="${esc(s.img)}" alt="" style="width:44px;height:44px;border-radius:10px"><span class="grow"><b style="font-size:15px">${esc(s.title)}</b><br><span class="tiny">${esc(s.artist)}</span></span><span class="tiny">열기 ↗</span></a>`).join('') || '<p class="sub">아직 없어요.</p>'}</div>
    <h2 class="h2">단어장 ${words.length}</h2>
    <div class="list">${words.map(w => `<div class="card"><b>${esc(w)}</b> <span class="tiny">[${esc(VOCAB[w]?.[0] || '')}]</span><br><span class="sub">${esc(VOCAB[w]?.[1] || '')}</span></div>`).join('') || '<p class="sub">영어 태그를 꾹 누르면 여기에 쌓여요.</p>'}</div>
  </section>`;
}
function settings() {
  return `<section class="screen">
    <div class="row between"><button class="icon-btn" data-go="home" aria-label="뒤로">${I.back}</button><b>설정</b><span style="width:44px"></span></div>
    <h2 class="h2">길안내 앱</h2>
    <div class="grid2"><button class="chip" style="height:52px;justify-content:center" data-map="kakao" aria-pressed="${S.settings.map === 'kakao'}">카카오맵</button>
      <button class="chip" style="height:52px;justify-content:center" data-map="naver" aria-pressed="${S.settings.map === 'naver'}">네이버 지도</button></div>
    <h2 class="h2">카카오 REST API 키</h2>
    <input class="field" id="kkey" type="password" autocomplete="off" placeholder="2단계(하차 알림)에서 사용해요" value="${esc(S.settings.kakaoKey)}">
    <p class="tiny" style="margin:-8px 0 0">이 폰에만 저장되고 어디에도 보내지 않아요</p>
    <h2 class="h2">기록</h2>
    <p class="sub" style="margin:0">고른 것 ${S.swipes.length}개 · 탑승 ${S.sessions.length}번 · 모두 이 폰에만 저장돼요</p>
    <button class="btn ghost" data-act="export">기록 내보내기 (JSON)</button>
    <button class="btn ghost" data-act="reset" style="color:#FF9F9F">기록 모두 지우기</button>
  </section>`;
}

/* ---------- 렌더 & 이벤트 ---------- */
function render() {
  const views = { home, checkin1, checkin2, plan, custom, collection, settings,
    session: () => sess ? (part().mode === 'image' ? imageSession() : musicSession()) : home() };
  $app.innerHTML = (views[screen] || home)();
  if (screen === 'session' && sess?.cur && part().mode === 'image') bindDrag();
}
function bindDrag() {
  const card = document.getElementById('card'); if (!card) return;
  let sx = 0, sy = 0, dx = 0, dy = 0, on = false;
  const st = q => card.querySelector('.stamp.' + q);
  card.addEventListener('pointerdown', e => { on = true; sx = e.clientX; sy = e.clientY; card.setPointerCapture(e.pointerId); card.style.transition = 'none'; });
  card.addEventListener('pointermove', e => {
    if (!on) return; dx = e.clientX - sx; dy = e.clientY - sy;
    card.style.transform = `translate(${dx}px,${dy}px) rotate(${dx / 30}deg)`;
    st('like').style.opacity = Math.max(0, dx / 100); st('nope').style.opacity = Math.max(0, -dx / 100); st('super').style.opacity = Math.max(0, -dy / 120);
  });
  const up = () => {
    if (!on) return; on = false; card.style.transition = '';
    if (dx > 100) decide('like'); else if (dx < -100) decide('nope'); else if (dy < -110) decide('super'); else if (dy > 110) decide('skip');
    else { card.style.transform = ''; ['like', 'nope', 'super'].forEach(k => st(k).style.opacity = 0); }
    dx = dy = 0;
  };
  card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
}
let pressT = null;
document.addEventListener('pointerdown', e => {
  const t = e.target.closest('[data-tag]'); if (!t || !VOCAB[t.dataset.tag]) return;
  pressT = setTimeout(() => {
    pressT = 'fired'; const w = t.dataset.tag, [pr, mean] = VOCAB[w];
    S.vocab[w] = S.vocab[w] || Date.now(); save();
    document.querySelectorAll('.tip').forEach(x => x.remove());
    const r = t.getBoundingClientRect(), tip = document.createElement('div'); tip.className = 'tip';
    tip.innerHTML = `<b style="color:var(--purple)">${esc(w)}</b> <span class="tiny">[${esc(pr)}]</span><br>${esc(mean)}<br><span class="tiny">단어장에 저장했어요</span>`;
    tip.style.left = Math.min(r.left, innerWidth - 250) + 'px'; tip.style.top = (r.top - 90) + 'px';
    document.body.appendChild(tip); setTimeout(() => tip.remove(), 2600);
  }, 450);
});
['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => document.addEventListener(ev, () => { if (pressT && pressT !== 'fired') clearTimeout(pressT); }));

document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-go],[data-act]'); if (!b) return;
  const d = b.dataset;
  if (d.tag) { if (pressT === 'fired') { pressT = null; return; } sess.tags = sess.tags || []; const i = sess.tags.indexOf(d.tag); i < 0 ? sess.tags.push(d.tag) : sess.tags.splice(i, 1); b.setAttribute('aria-pressed', i < 0); return; }
  if (d.go) return go(d.go);
  if (d.min) { draft.minutes = +d.min; return render(); }
  if (d.ear) { draft.ear = d.ear === '1'; return render(); }
  if (d.sel) { draft.sel = +d.sel; return render(); }
  if (d.cmode) { draft.cmode = d.cmode; return render(); }
  if (d.ct) { const f = document.getElementById('ctopic'); if (f) f.value = d.ct; return; }
  if (d.map) { S.settings.map = d.map; save(); return render(); }
  if (d.swm) return switchTo(d.swm, { label: d.swl, q: d.swq });
  if (d.v) return decide(d.v);
  switch (d.act) {
    case 'board': draft = {}; return go('checkin1');
    case 'plan': makePlans(); return go('plan');
    case 'reroll': makePlans(); return render();
    case 'start': return startSession(draft.plans[draft.sel]);
    case 'cstart': { const q = (document.getElementById('ctopic')?.value || '').trim(); if (!q) return toast('주제를 입력해 주세요');
      const mode = draft.cmode || 'image'; return startSession({ parts: [{ mode, topic: { label: q, q }, min: draft.minutes }] }); }
    case 'stop': closeSheet(); return endSession('여기까지 저장했어요');
    case 'menu': return openSheet();
    case 'closesheet': return closeSheet();
    case 'closenudge': return document.querySelector('.alert.soft')?.remove();
    case 'swcustom': { const q = (document.getElementById('swtopic')?.value || '').trim(); if (!q) return toast('주제를 입력해 주세요'); return switchTo(part().mode, { label: q, q }); }
    case 'arrive': return endSession('도착! 오늘 기록을 저장했어요');
    case 'dismiss': return document.querySelector('.alert')?.remove();
    case 'undo': return undo();
    case 'play': return toggleAudio();
    case 'retry': return loadQueue();
    case 'export': {
      const blob = new Blob([JSON.stringify(S, (k, v) => k === 'kakaoKey' ? undefined : v, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `changga-${new Date().toLocaleDateString('sv')}.json`; a.click(); return;
    }
    case 'reset': if (b.dataset.sure) { const k = S.settings; S = blank(); S.settings = k; SEEN = null; save(); toast('기록을 지웠어요'); return go('home'); }
      b.dataset.sure = 1; b.textContent = '한 번 더 누르면 지워져요'; return;
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'kkey') { S.settings.kakaoKey = e.target.value.trim(); save(); }
  if (e.target.id === 'ctopic') draft.ctopic = e.target.value;
});
document.addEventListener('keydown', e => {
  if (screen !== 'session' || !sess?.cur || e.target.tagName === 'INPUT' || document.querySelector('.sheet-wrap')) return;
  const m = { ArrowRight: 'like', ArrowLeft: 'nope', ArrowUp: 'super', ArrowDown: 'skip' }[e.key];
  if (m && !(part().mode === 'music' && (m === 'super' || m === 'skip'))) { e.preventDefault(); decide(m); }
});

render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
