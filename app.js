let db = loadData();
let currentUser = null;
let selectedClubId = db.selectedClubId || null;
let historyStack = [];
let detailState = { clubTab: "소개", prospectTab: "기본정보", recordType: "meetings", recordId: null, scheduleId: null, prospectId: null, prayerId: null, wordId: null };

const $ = (selector) => document.querySelector(selector);
const screenTitle = $("#screenTitle");
const header = $("#appHeader");
const bottomNav = $("#bottomNav");
const roleMenus = {
  "일반회원": ["home", "clubs", "schedule", "prayer", "word"],
  "동호회 담당자": ["home", "clubs", "schedule", "prospects", "prayer", "word"],
  "관리자": ["home", "clubs", "schedule", "prospects", "prayer", "word", "stats"],
  "최고관리자": ["home", "clubs", "schedule", "prospects", "prayer", "word", "stats"]
};
const navItems = {
  home: ["홈", "🏠", "homeScreen"],
  clubs: ["동호회", "🌸", "clubsScreen"],
  schedule: ["일정", "📅", "scheduleScreen"],
  prospects: ["섭외자", "🤝", "prospectsScreen"],
  prayer: ["기도", "🙏", "prayerScreen"],
  word: ["말씀", "📖", "wordScreen"],
  stats: ["통계", "📊", "statsScreen"]
};

function notify(message) {
  let toast = document.querySelector("#toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function canEdit(record) {
  return record.createdBy === currentUser.id || currentUser.role === "관리자" || currentUser.role === "최고관리자";
}

function isAdmin() {
  return currentUser && ["관리자", "최고관리자"].includes(currentUser.role);
}

function isLeader() {
  return currentUser && ["동호회 담당자", "관리자", "최고관리자"].includes(currentUser.role);
}

function showScreen(screenId, title = "동호회 관리", push = true) {
  document.querySelectorAll(".screen").forEach((screen) => screen.classList.remove("active"));
  $(`#${screenId}`).classList.add("active");
  screenTitle.textContent = title;
  header.classList.toggle("hidden", screenId === "loginScreen" || screenId === "signupScreen");
  bottomNav.classList.toggle("hidden", !currentUser || ["loginScreen", "signupScreen", "clubSelectScreen", "clubDetailScreen"].includes(screenId));
  if (push && historyStack[historyStack.length - 1] !== screenId) historyStack.push(screenId);
  renderBottomNav(screenId);
  scrollToTop();
}

function scrollToTop() {
  if (typeof window.scrollTo !== "function") return;
  try {
    window.scrollTo({ top: 0, behavior: "auto" });
  } catch (error) {
    window.scrollTo(0, 0);
  }
}

function getFormValues(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function validateRequired(form) {
  const invalid = Array.from(form.querySelectorAll("[required]")).find((field) => !String(field.value || "").trim());
  if (invalid) {
    notify(`${invalid.closest("label")?.childNodes[0]?.textContent?.trim() || "필수 항목"}을(를) 입력해 주세요.`);
    invalid.focus();
    return false;
  }
  const patternInvalid = Array.from(form.querySelectorAll("[pattern]")).find((field) => field.value && !new RegExp(`^(?:${field.getAttribute("pattern")})$`).test(field.value));
  if (patternInvalid) {
    notify(patternInvalid.getAttribute("placeholder") || "입력 형식을 확인해 주세요.");
    patternInvalid.focus();
    return false;
  }
  return true;
}

function handleLogin(event) {
  event.preventDefault();
  event.stopPropagation();
  const form = event.target.closest("form") || event.currentTarget;
  if (!validateRequired(form)) return false;
  db = loadData();
  const values = getFormValues(form);
  const user = db.users.find((item) => item.id === values.id.trim() && item.password === values.password);
  if (!user) {
    notify("아이디 또는 비밀번호를 확인해 주세요.");
    return false;
  }
  currentUser = user;
  selectedClubId = user.assignedClub || db.selectedClubId || db.clubs[0]?.id || null;
  renderClubSelect();
  return false;
}

function handleSignup(event) {
  event.preventDefault();
  event.stopPropagation();
  const form = event.target.closest("form") || event.currentTarget;
  if (!validateRequired(form)) return false;
  db = loadData();
  const values = getFormValues(form);
  values.id = values.id.trim();
  if (db.users.some((item) => item.id === values.id)) {
    notify("이미 존재하는 아이디입니다.");
    return false;
  }
  db.users.push(values);
  persist();
  notify("가입되었습니다. 로그인해 주세요.");
  renderLogin();
  return false;
}

function goBack() {
  historyStack.pop();
  const previous = historyStack.pop() || (currentUser ? "homeScreen" : "loginScreen");
  routeRender(previous);
}

function routeRender(screenId) {
  const renderers = {
    homeScreen: renderHome,
    clubsScreen: renderClubs,
    scheduleScreen: renderSchedule,
    prospectsScreen: renderProspects,
    prayerScreen: renderPrayer,
    wordScreen: renderWord,
    statsScreen: renderStats,
    adminScreen: renderAdmin,
    clubSelectScreen: renderClubSelect,
    clubDetailScreen: () => renderClubDetail(selectedClubId),
    scheduleDetailScreen: () => renderScheduleDetail(detailState.scheduleId),
    prospectDetailScreen: () => renderProspectDetail(detailState.prospectId),
    recordDetailScreen: () => renderRecordDetail(detailState.recordType, detailState.recordId),
    prayerDetailScreen: () => renderPrayerDetail(detailState.prayerId),
    wordDetailScreen: () => renderWordDetail(detailState.wordId)
  };
  renderers[screenId] ? renderers[screenId]() : renderHome();
}

function renderBottomNav(activeScreen) {
  if (!currentUser) return;
  const menus = roleMenus[currentUser.role] || roleMenus["일반회원"];
  bottomNav.style.gridTemplateColumns = `repeat(${menus.length}, 1fr)`;
  bottomNav.innerHTML = menus.map((key) => {
    const item = navItems[key];
    return `<button class="nav-btn ${item[2] === activeScreen ? "active" : ""}" data-nav="${item[2]}"><span>${item[1]}</span>${item[0]}</button>`;
  }).join("");
}

function clubName(id) {
  return db.clubs.find((club) => club.id === id)?.name || "미지정";
}

function currentClub() {
  return db.clubs.find((club) => club.id === selectedClubId) || db.clubs[0];
}

function cardButton(title, meta, action, tone = "") {
  return `<button class="card ${tone}" type="button" ${action}><div class="title-row"><h3>${title}</h3><span class="badge">보기</span></div><p class="subtle">${meta}</p></button>`;
}

function imgFallback() {
  return "this.onerror=null;this.src='images/default.jpg';";
}

function options(items, selected = "") {
  return items.map((item) => `<option value="${item}" ${item === selected ? "selected" : ""}>${item}</option>`).join("");
}

function renderLogin() {
  $("#loginScreen").innerHTML = `
    <div class="hero"><h2 id="loginTitle">동호회 관리</h2><p>모바일 전용 통합 관리 앱</p></div>
    <form id="loginForm" class="card form" novalidate>
      <label>아이디<input name="id" autocomplete="username" value="admin" required></label>
      <label>비밀번호<input name="password" type="password" autocomplete="current-password" value="1234" required></label>
      <button class="btn" type="submit">로그인</button>
      <button class="btn secondary" type="button" data-action="signup">회원가입</button>
      <p class="notice">테스트: admin / 1234 또는 aaaa / 1234</p>
    </form>`;
  $("#loginForm").addEventListener("submit", handleLogin);
  showScreen("loginScreen", "로그인", false);
}

function renderSignup() {
  $("#signupScreen").innerHTML = `
    <h2 id="signupTitle" class="screen-title">회원가입</h2>
    <form id="signupForm" class="card form" novalidate>
      <label>이름<input name="name" required></label><label>연락처<input name="phone" placeholder="010-0000-0000" required></label>
      <label>아이디<input name="id" required></label><label>비밀번호<input name="password" type="password" required></label>
      <label>권한<select name="role">${options(ROLES)}</select></label><label>회<select name="group">${options(GROUPS)}</select></label>
      <label>부서<select name="department">${options(DEPARTMENTS)}</select></label><label>구역<select name="zone">${options(ZONES)}</select></label>
      <label>담당 동호회<select name="assignedClub">${db.clubs.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}</select></label>
      <button class="btn" type="submit">가입하기</button><button class="btn secondary" type="button" data-action="login">로그인으로</button>
    </form>`;
  $("#signupForm").addEventListener("submit", handleSignup);
  showScreen("signupScreen", "회원가입");
}

function renderClubSelect() {
  $("#clubSelectScreen").innerHTML = `<h2 id="clubSelectTitle" class="screen-title">동호회 선택</h2><p class="subtle">활동할 동호회를 선택해 주세요.</p><div class="list">${db.clubs.filter(c => c.active).map((club) => `
    <button class="card club-card" type="button" data-club-detail="${club.id}">
      <img class="club-img" src="${club.image}" onerror="${imgFallback()}" alt="${club.name}">
      <div class="club-body"><div class="title-row"><h3>${club.name}</h3><span class="badge">${club.day}</span></div><p class="subtle">${club.group} · ${club.department} · ${club.zone}</p></div>
    </button>`).join("")}</div>`;
  showScreen("clubSelectScreen", "동호회 선택");
}

function renderClubDetail(clubId) {
  const club = db.clubs.find((item) => item.id === clubId) || currentClub();
  selectedClubId = club.id;
  const prospects = db.prospects.filter((p) => p.clubId === club.id);
  const monthRegistrations = prospects.filter((p) => p.progress.includes("등록")).length;
  const tabs = ["소개", "일정", ...(isLeader() ? ["멤버", "섭외자"] : []), "기도", "말씀"];
  const tab = tabs.includes(detailState.clubTab) ? detailState.clubTab : "소개";
  detailState.clubTab = tab;
  $("#clubDetailScreen").innerHTML = `
    <img class="detail-img" src="${club.image}" onerror="${imgFallback()}" alt="${club.name}">
    <div class="card"><h2 id="clubDetailTitle" class="screen-title">${club.name}</h2>
      <div class="meta">${[
        ["소속", `${club.group} · ${club.department} · ${club.zone}`], ["담당 교관", club.teacher], ["강사", club.instructor], ["운영팀장", club.leader], ["요일", club.day], ["시간", club.time], ["장소", club.place], ["고정 멤버", `${club.fixedMembers}명`], ["현재 섭외자", `${prospects.length}명`], ["이번 달 등록", `${monthRegistrations}명`]
      ].map(([k,v]) => `<div><b>${k}</b><span>${v}</span></div>`).join("")}</div>
      <button class="btn" data-select-club="${club.id}">이 동호회 선택하기</button>
    </div>
    <div class="tabs">${tabs.map((name) => `<button class="tab ${tab === name ? "active" : ""}" data-club-tab="${name}">${name}</button>`).join("")}</div>
    <div class="card">${renderClubTab(club, tab)}</div>`;
  showScreen("clubDetailScreen", club.name);
}

function renderClubTab(club, tab) {
  if (tab === "일정") return db.schedules.filter(s => s.clubId === club.id).map(s => `<p><b>${s.date}</b> ${s.title} · ${s.place}</p>`).join("") || "일정이 없습니다.";
  if (tab === "멤버") return `<p>고정 멤버 ${club.fixedMembers}명</p><p>담당: ${club.leader}</p>`;
  if (tab === "섭외자") return db.prospects.filter(p => p.clubId === club.id).map(p => `<p>${p.name} · ${p.progress}</p>`).join("") || "섭외자가 없습니다.";
  if (tab === "기도") return db.prayers.filter(p => p.clubId === club.id).map(p => `<p>${p.title} · ${p.status}</p>`).join("") || "기도제목이 없습니다.";
  if (tab === "말씀") return db.words.filter(w => w.clubId === club.id).map(w => `<p>${w.topic} · ${w.verse}</p>`).join("") || "말씀 기록이 없습니다.";
  return `<h3>소개</h3><p>${club.description}</p><h3>활동 목적</h3><p>${club.purpose}</p><h3>추천 대상</h3><p>${club.target}</p><h3>준비물</h3><p>${club.materials}</p><h3>참여 안내</h3><p>${club.guide}</p>`;
}

function renderHome() {
  const today = new Date().toISOString().slice(0, 10);
  const todaySchedules = db.schedules.filter(s => s.date === today);
  const weekMeetings = db.schedules.filter(s => Math.abs((new Date(s.date) - new Date(today)) / 86400000) <= 7).length;
  const leaderKpis = isLeader() ? [
    ["신규 섭외자", db.prospects.filter(p => p.progress === "찾기").length], ["진행 중", db.prospects.filter(p => !p.progress.includes("등록")).length],
    ["센터 등록", db.prospects.filter(p => p.progress === "센터 등록").length], ["기도 요청", db.prayers.filter(p => p.status === "진행중").length]
  ] : [];
  $("#homeScreen").innerHTML = `<h2 id="homeTitle" class="screen-title">${currentUser.name}님 환영합니다</h2><p class="subtle">${currentUser.role} · ${currentClub().name}</p>
    <div class="grid-2"><div class="kpi"><strong>${todaySchedules.length}</strong>오늘 일정</div><div class="kpi"><strong>${weekMeetings}</strong>이번 주 모임</div>${leaderKpis.map(([k,v]) => `<div class="kpi"><strong>${v}</strong>${k}</div>`).join("")}</div>
    <div class="card mint"><h3>오늘 일정</h3>${todaySchedules.map(s => `<p>${clubName(s.clubId)} · ${s.title} · ${s.time}</p>`).join("") || "오늘 등록된 일정이 없습니다."}</div>`;
  showScreen("homeScreen", "홈");
}

function renderClubs() {
  $("#clubsScreen").innerHTML = `<h2 id="clubsTitle" class="screen-title">동호회</h2><div class="list">${db.clubs.map((club) => `
    <button class="card club-card" type="button" data-club-detail="${club.id}"><img class="club-img" src="${club.image}" onerror="${imgFallback()}" alt="${club.name}"><div class="club-body"><div class="title-row"><h3>${club.name}</h3><span class="badge">${club.active ? "운영" : "중지"}</span></div><p class="subtle">${club.day} ${club.time} · ${club.place}</p></div></button>`).join("")}</div>`;
  showScreen("clubsScreen", "동호회");
}

function renderSchedule() {
  const filter = sessionStorage.getItem("scheduleFilter") || "all";
  const schedules = db.schedules.filter(s => filter === "all" || s.clubId === filter).sort((a,b) => a.date.localeCompare(b.date));
  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  $("#scheduleScreen").innerHTML = `<h2 id="scheduleTitle" class="screen-title">일정</h2><label class="card">동호회명 필터<select id="scheduleFilter"><option value="all">전체</option>${db.clubs.map(c => `<option value="${c.id}" ${filter === c.id ? "selected" : ""}>${c.name}</option>`).join("")}</select></label>
    <div class="card"><div class="calendar">${["일","월","화","수","목","금","토"].map(d => `<div><b>${d}</b></div>`).join("")}${days.map(d => `<div class="${schedules.some(s => Number(s.date.slice(-2)) === d) ? "has" : ""}">${d}</div>`).join("")}</div></div>
    <button class="btn" data-new-schedule>일정 등록</button><div class="list">${schedules.map(s => cardButton(s.title, `${s.date} ${s.time} · ${clubName(s.clubId)}`, `data-schedule-id="${s.id}"`, "cream")).join("")}</div>`;
  showScreen("scheduleScreen", "일정");
}

function renderScheduleDetail(id) {
  const schedule = db.schedules.find(s => s.id === id) || { id: "", clubId: selectedClubId, title: "", date: "", time: "", place: "", content: "", attendees: [], absentees: [], createdBy: currentUser.id };
  const editable = !schedule.id || canEdit(schedule);
  $("#scheduleDetailScreen").innerHTML = `<h2 id="scheduleDetailTitle" class="screen-title">일정 상세</h2><form id="scheduleForm" class="card form">
    <label>동호회<select name="clubId">${db.clubs.map(c => `<option value="${c.id}" ${schedule.clubId === c.id ? "selected" : ""}>${c.name}</option>`).join("")}</select></label>
    <label>제목<input name="title" value="${schedule.title}" ${editable ? "" : "disabled"} required></label><label>날짜<input type="date" name="date" value="${schedule.date}" ${editable ? "" : "disabled"} required></label>
    <label>시간<input type="time" name="time" value="${schedule.time}" ${editable ? "" : "disabled"}></label><label>장소<input name="place" value="${schedule.place}" ${editable ? "" : "disabled"}></label>
    <label>내용<textarea name="content" ${editable ? "" : "disabled"}>${schedule.content}</textarea></label>
    ${editable ? `<button class="btn" type="submit">저장</button>` : ""}
    ${schedule.id ? `<div class="btn-row"><button class="btn secondary" type="button" data-attend="yes">참석</button><button class="btn secondary" type="button" data-attend="no">불참</button></div>` : ""}
    ${schedule.id && editable ? `<button class="btn danger" type="button" data-delete-schedule="${schedule.id}">삭제</button>` : ""}
    <p class="notice">참석 ${schedule.attendees?.length || 0}명 · 불참 ${schedule.absentees?.length || 0}명</p></form>`;
  detailState.scheduleId = id;
  showScreen("scheduleDetailScreen", "일정 상세");
}

function prospectForm(prospect = {}) {
  const fields = ["name:이름", "gender:성별", "ageRange:나이대", "phone:연락처", "region:거주지역", "guideName:인도자", "teacher:교사", "helper:섬김이", "relationStage:현재 관계 단계", "targetMonth:목표 개강월", "faithResponse:신앙 대화 반응", "burden:부담도", "nextMeetingChance:다음 만남 가능성", "firstMeetDate:첫 만남 날짜", "recentContactDate:최근 연락일", "nextContactDate:다음 연락 예정일", "notes:특이사항", "prayerTitle:기도제목", "counselingMemo:상담 메모"];
  return `<form id="prospectForm" class="card form">
    <label>소속 동호회<select name="clubId">${db.clubs.map(c => `<option value="${c.id}" ${prospect.clubId === c.id ? "selected" : ""}>${c.name}</option>`).join("")}</select></label>
    ${fields.map(pair => { const [key,label] = pair.split(":"); return `<label>${label}<input name="${key}" value="${prospect[key] || ""}" ${key === "phone" ? "pattern='[0-9]{3}-[0-9]{4}-[0-9]{4}' placeholder='000-0000-0000'" : ""} required></label>`; }).join("")}
    <label>인도 회<select name="guideGroup">${options(GROUPS, prospect.guideGroup)}</select></label><label>인도 부서<select name="guideDepartment">${options(DEPARTMENTS, prospect.guideDepartment)}</select></label><label>인도 구역<select name="guideZone">${options(ZONES, prospect.guideZone)}</select></label>
    <label>진행단계<select name="progress">${options(PROGRESS_STEPS, prospect.progress)}</select></label><button class="btn" type="submit">저장</button></form>`;
}

function renderProspects() {
  if (!isLeader()) return renderHome();
  $("#prospectsScreen").innerHTML = `<h2 id="prospectsTitle" class="screen-title">섭외자</h2><button class="btn" data-new-prospect>섭외자 등록</button><div class="list">${db.prospects.map(p => cardButton(p.name, `${clubName(p.clubId)} · ${p.progress} · ${p.phone}`, `data-prospect-id="${p.id}"`, "pink")).join("")}</div>`;
  showScreen("prospectsScreen", "섭외자");
}

function renderProspectDetail(id) {
  const p = db.prospects.find(item => item.id === id);
  if (!p) { $("#prospectDetailScreen").innerHTML = `<h2 class="screen-title">섭외자 등록</h2>${prospectForm()}`; showScreen("prospectDetailScreen", "섭외자 등록"); return; }
  const idx = PROGRESS_STEPS.indexOf(p.progress) + 1;
  const tabs = ["기본정보", "만남", "비비", "기도", "일정", "말씀"];
  const tab = detailState.prospectTab;
  $("#prospectDetailScreen").innerHTML = `<h2 id="prospectDetailTitle" class="screen-title">${p.name}</h2><div class="card"><h3>기본 정보</h3><p>${clubName(p.clubId)} · ${p.phone} · ${p.ageRange}</p><div class="progress"><b>${p.progress}</b><div class="progress-bar"><div class="progress-fill" style="width:${idx / PROGRESS_STEPS.length * 100}%"></div></div></div></div>
    <div class="tabs">${tabs.map(t => `<button class="tab ${tab === t ? "active" : ""}" data-prospect-tab="${t}" data-id="${p.id}">${t}</button>`).join("")}</div><div class="card">${renderProspectTab(p, tab)}</div>`;
  detailState.prospectId = id;
  showScreen("prospectDetailScreen", p.name);
}

function renderProspectTab(p, tab) {
  if (tab === "기본정보") return `${prospectForm(p)}${canEdit(p) ? `<button class="btn danger" data-delete-prospect="${p.id}">삭제</button>` : ""}`;
  if (tab === "만남" || tab === "비비") {
    const type = tab === "만남" ? "meetings" : "bbRecords";
    const records = db[type].filter(r => r.prospectId === p.id);
    return `<button class="btn" data-new-record="${type}" data-prospect="${p.id}">${tab} 기록 추가</button>${records.map(r => cardButton(r.title, `${r.date} · ${r.content}`, `data-record-type="${type}" data-record-id="${r.id}"`, "mint")).join("")}`;
  }
  if (tab === "기도") return db.prayers.filter(r => r.prospectId === p.id).map(r => `<p>${r.title} · ${r.status}</p>`).join("") || "기도 기록 없음";
  if (tab === "일정") return db.schedules.filter(r => r.clubId === p.clubId).map(r => `<p>${r.date} · ${r.title}</p>`).join("") || "일정 없음";
  return db.words.filter(r => r.prospectId === p.id).map(r => `<p>${r.topic} · ${r.verse}</p>`).join("") || "말씀 없음";
}

function renderRecordDetail(type, id) {
  const record = db[type].find(r => r.id === id) || { id: "", prospectId: detailState.prospectId, title: "", date: "", content: "", comments: [], createdBy: currentUser.id };
  const editable = !record.id || canEdit(record);
  $("#recordDetailScreen").innerHTML = `<h2 id="recordDetailTitle" class="screen-title">${type === "meetings" ? "만남" : "비비"} 기록</h2><form id="recordForm" class="card form">
    <label>제목<input name="title" value="${record.title}" ${editable ? "" : "disabled"} required></label><label>날짜<input type="date" name="date" value="${record.date}" ${editable ? "" : "disabled"}></label><label>내용<textarea name="content" ${editable ? "" : "disabled"}>${record.content}</textarea></label>${editable ? `<button class="btn">저장</button>` : ""}</form>
    <div class="card"><h3>댓글/대댓글</h3><div>${(record.comments || []).map(c => `<p style="margin-left:${c.parentId ? 18 : 0}px"><b>${c.createdBy}</b> ${c.parentId ? "↳ " : ""}${c.text}</p>`).join("") || "댓글 없음"}</div>${record.id ? `<form id="commentForm" class="form"><select name="parentId"><option value="">새 댓글</option>${(record.comments || []).filter(c => !c.parentId).map(c => `<option value="${c.id}">${c.text.slice(0, 18)}에 답글</option>`).join("")}</select><input name="text" placeholder="댓글 입력"><button class="btn secondary">댓글 추가</button></form>` : ""}</div>${record.id && editable ? `<button class="btn danger" data-delete-record="${type}:${record.id}">삭제</button>` : ""}`;
  detailState.recordType = type; detailState.recordId = id;
  showScreen("recordDetailScreen", "기록 상세");
}

function renderPrayer() {
  $("#prayerScreen").innerHTML = `<h2 id="prayerTitle" class="screen-title">기도</h2><button class="btn" data-new-prayer>기도제목 등록</button><div class="list">${db.prayers.map(p => cardButton(p.title, `${clubName(p.clubId)} · ${p.status}`, `data-prayer-id="${p.id}"`, "violet")).join("")}</div>`;
  showScreen("prayerScreen", "기도");
}

function renderPrayerDetail(id) {
  const p = db.prayers.find(r => r.id === id) || { id: "", clubId: selectedClubId, prospectId: "", title: "", content: "", status: "진행중", createdBy: currentUser.id };
  const editable = !p.id || canEdit(p);
  $("#prayerDetailScreen").innerHTML = `<h2 id="prayerDetailTitle" class="screen-title">기도 상세</h2><form id="prayerForm" class="card form"><label>동호회<select name="clubId">${db.clubs.map(c => `<option value="${c.id}" ${p.clubId === c.id ? "selected" : ""}>${c.name}</option>`).join("")}</select></label><label>제목<input name="title" value="${p.title}" ${editable ? "" : "disabled"} required></label><label>내용<textarea name="content" ${editable ? "" : "disabled"}>${p.content}</textarea></label><label>상태<select name="status">${options(["진행중","응답됨","완료"], p.status)}</select></label>${editable ? `<button class="btn">저장</button>` : ""}${p.id && editable ? `<button class="btn danger" type="button" data-delete-prayer="${p.id}">삭제</button>` : ""}</form>`;
  detailState.prayerId = id; showScreen("prayerDetailScreen", "기도 상세");
}

function renderWord() {
  $("#wordScreen").innerHTML = `<h2 id="wordTitle" class="screen-title">말씀</h2><button class="btn" data-new-word>말씀 등록</button><div class="list">${db.words.map(w => cardButton(w.topic, `${w.verse} · ${clubName(w.clubId)}`, `data-word-id="${w.id}"`, "cream")).join("")}</div>`;
  showScreen("wordScreen", "말씀");
}

function renderWordDetail(id) {
  const w = db.words.find(r => r.id === id) || { id: "", clubId: selectedClubId, topic: "", verse: "", content: "", application: "", memo: "", createdBy: currentUser.id };
  const editable = !w.id || canEdit(w);
  $("#wordDetailScreen").innerHTML = `<h2 id="wordDetailTitle" class="screen-title">말씀 상세</h2><form id="wordForm" class="card form"><label>동호회<select name="clubId">${db.clubs.map(c => `<option value="${c.id}" ${w.clubId === c.id ? "selected" : ""}>${c.name}</option>`).join("")}</select></label>${["topic:말씀 주제","verse:성구","content:내용","application:적용","memo:나눔 메모"].map(pair => { const [k,l]=pair.split(":"); return `<label>${l}<textarea name="${k}" ${editable ? "" : "disabled"}>${w[k]}</textarea></label>`; }).join("")}${editable ? `<button class="btn">저장</button>` : ""}${w.id && editable ? `<button class="btn danger" type="button" data-delete-word="${w.id}">삭제</button>` : ""}</form>`;
  detailState.wordId = id; showScreen("wordDetailScreen", "말씀 상세");
}

function renderStats() {
  if (!isAdmin()) return renderHome();
  $("#statsScreen").innerHTML = `<h2 id="statsTitle" class="screen-title">통계</h2><div class="grid-2">${[["회원", db.users.length], ["동호회", db.clubs.length], ["일정", db.schedules.length], ["섭외자", db.prospects.length], ["기도", db.prayers.length], ["말씀", db.words.length]].map(([k,v]) => `<div class="kpi"><strong>${v}</strong>${k}</div>`).join("")}</div>`;
  showScreen("statsScreen", "통계");
}

function renderAdmin() {
  if (!isAdmin()) return renderHome();
  $("#adminScreen").innerHTML = `<h2 id="adminTitle" class="screen-title">관리자 제어</h2><div class="admin-grid">
    ${["회원 관리", "동호회 관리", "권한 관리", "전체 일정 관리", "전체 섭외자 관리", "전체 기도 관리", "전체 말씀 관리", "전체 통계"].map(t => `<div class="card"><h3>${t}</h3>${renderAdminBlock(t)}</div>`).join("")}
    <div class="card"><h3>데이터 백업</h3><button class="btn" data-backup>JSON 백업 보기</button><textarea id="backupBox" readonly></textarea></div>
    <div class="card"><h3>데이터 초기화</h3><button class="btn danger" data-reset ${currentUser.role === "최고관리자" ? "" : "disabled"}>최고관리자만 초기화</button></div></div>`;
  showScreen("adminScreen", "관리자 제어");
}

function renderAdminClubManager() {
  return `<form id="clubForm" class="form">
    <input name="name" placeholder="동호회명" required>
    <input name="teacher" placeholder="담당 교관" required>
    <input name="instructor" placeholder="강사" required>
    <input name="leader" placeholder="운영팀장" required>
    <div class="grid-2"><select name="group">${options(GROUPS)}</select><select name="department">${options(DEPARTMENTS)}</select></div>
    <div class="grid-2"><select name="zone">${options(ZONES)}</select><input name="day" placeholder="요일" required></div>
    <div class="grid-2"><input name="time" placeholder="시간" required><input name="place" placeholder="장소" required></div>
    <input name="fixedMembers" type="number" min="0" value="0" placeholder="고정 멤버 수">
    <textarea name="description" placeholder="소개" required></textarea>
    <input name="purpose" placeholder="활동 목적" required><input name="target" placeholder="추천 대상" required>
    <input name="materials" placeholder="준비물" required><input name="guide" placeholder="참여 안내" required>
    <button class="btn secondary">동호회 추가</button>
  </form>
  ${db.clubs.map(c => `<div class="notice"><b>${c.name}</b><div class="btn-row"><button class="btn secondary" data-toggle-club="${c.id}">${c.active ? "운영중지" : "운영재개"}</button><button class="btn danger" data-delete-club="${c.id}">삭제</button></div></div>`).join("")}`;
}

function renderAdminBlock(title) {
  if (title === "회원 관리" || title === "권한 관리") return db.users.map(u => `<label>${u.name} (${u.id})<select data-user-role="${u.id}">${options(ROLES, u.role)}</select></label>`).join("");
  if (title === "동호회 관리") return renderAdminClubManager();
  if (title.includes("일정")) return db.schedules.map(s => `<p>${s.date} · ${s.title}</p>`).join("");
  if (title.includes("섭외자")) return db.prospects.map(p => `<p>${p.name} · ${p.progress}</p>`).join("");
  if (title.includes("기도")) return db.prayers.map(p => `<p>${p.title} · ${p.status}</p>`).join("");
  if (title.includes("말씀")) return db.words.map(w => `<p>${w.topic} · ${w.verse}</p>`).join("");
  return `회원 ${db.users.length}명 · 동호회 ${db.clubs.length}개 · 섭외자 ${db.prospects.length}명`;
}

function formValues(form) { return getFormValues(form); }
function persist() { saveData(db); }

document.addEventListener("click", (event) => {
  const target = event.target.closest("button, [data-user-role]");
  if (!target) return;
  if (target.dataset.action === "signup") return renderSignup();
  if (target.dataset.action === "login") return renderLogin();
  if (target.dataset.action === "back") return goBack();
  if (target.dataset.action === "settings") return isAdmin() ? renderAdmin() : notify("관리자만 접근할 수 있습니다.");
  if (target.dataset.nav) return routeRender(target.dataset.nav);
  if (target.dataset.clubDetail) return renderClubDetail(target.dataset.clubDetail);
  if (target.dataset.selectClub) { selectedClubId = target.dataset.selectClub; db.selectedClubId = selectedClubId; persist(); return renderHome(); }
  if (target.dataset.clubTab) { detailState.clubTab = target.dataset.clubTab; return renderClubDetail(selectedClubId); }
  if (target.hasAttribute("data-new-schedule")) return renderScheduleDetail(null);
  if (target.dataset.scheduleId) return renderScheduleDetail(target.dataset.scheduleId);
  if (target.dataset.attend) { const s = db.schedules.find(x => x.id === detailState.scheduleId); s.attendees = (s.attendees || []).filter(id => id !== currentUser.id); s.absentees = (s.absentees || []).filter(id => id !== currentUser.id); (target.dataset.attend === "yes" ? s.attendees : s.absentees).push(currentUser.id); persist(); return renderScheduleDetail(s.id); }
  if (target.dataset.deleteSchedule) { deleteData("schedules", target.dataset.deleteSchedule); db = loadData(); return renderSchedule(); }
  if (target.hasAttribute("data-new-prospect")) return renderProspectDetail(null);
  if (target.dataset.prospectId) return renderProspectDetail(target.dataset.prospectId);
  if (target.dataset.prospectTab) { detailState.prospectTab = target.dataset.prospectTab; return renderProspectDetail(target.dataset.id); }
  if (target.dataset.newRecord) return renderRecordDetail(target.dataset.newRecord, null);
  if (target.dataset.recordId) return renderRecordDetail(target.dataset.recordType, target.dataset.recordId);
  if (target.dataset.deleteRecord) { const [type, id] = target.dataset.deleteRecord.split(":"); deleteData(type, id); db = loadData(); return renderProspectDetail(detailState.prospectId); }
  if (target.hasAttribute("data-new-prayer")) return renderPrayerDetail(null);
  if (target.dataset.prayerId) return renderPrayerDetail(target.dataset.prayerId);
  if (target.dataset.deletePrayer) { deleteData("prayers", target.dataset.deletePrayer); db = loadData(); return renderPrayer(); }
  if (target.hasAttribute("data-new-word")) return renderWordDetail(null);
  if (target.dataset.wordId) return renderWordDetail(target.dataset.wordId);
  if (target.dataset.deleteWord) { deleteData("words", target.dataset.deleteWord); db = loadData(); return renderWord(); }
  if (target.dataset.deleteProspect) { deleteData("prospects", target.dataset.deleteProspect); db = loadData(); return renderProspects(); }
  if (target.dataset.toggleClub) { const club = db.clubs.find(c => c.id === target.dataset.toggleClub); club.active = !club.active; persist(); return renderAdmin(); }
  if (target.dataset.deleteClub) { deleteData("clubs", target.dataset.deleteClub); db = loadData(); selectedClubId = db.clubs[0]?.id; return renderAdmin(); }
  if (target.dataset.backup !== undefined) $("#backupBox").value = exportBackup();
  if (target.dataset.reset !== undefined && currentUser.role === "최고관리자") { db = resetData(); renderAdmin(); }
});

document.addEventListener("change", (event) => {
  if (event.target.id === "scheduleFilter") { sessionStorage.setItem("scheduleFilter", event.target.value); renderSchedule(); }
  if (event.target.dataset.userRole) { updateData("users", event.target.dataset.userRole, { role: event.target.value }); db = loadData(); renderAdmin(); }
});

document.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target;
  const values = formValues(form);
  if (form.id === "loginForm") return handleLogin(event);
  if (form.id === "signupForm") return handleSignup(event);
  if (form.id === "clubForm") {
    const image = imageFor(db.clubs.length);
    addData("clubs", { ...values, image, active: true, fixedMembers: Number(values.fixedMembers || 0), createdBy: currentUser.id });
    db = loadData(); return renderAdmin();
  }
  if (form.id === "scheduleForm") {
    if (detailState.scheduleId) updateData("schedules", detailState.scheduleId, values); else addData("schedules", { ...values, attendees: [], absentees: [], createdBy: currentUser.id });
    db = loadData(); return renderSchedule();
  }
  if (form.id === "prospectForm") {
    if (detailState.prospectId) updateData("prospects", detailState.prospectId, values); else addData("prospects", { ...values, createdBy: currentUser.id });
    db = loadData(); return renderProspects();
  }
  if (form.id === "recordForm") {
    if (detailState.recordId) updateData(detailState.recordType, detailState.recordId, values); else addData(detailState.recordType, { ...values, prospectId: detailState.prospectId, comments: [], createdBy: currentUser.id });
    db = loadData(); return renderProspectDetail(detailState.prospectId);
  }
  if (form.id === "commentForm") {
    const record = db[detailState.recordType].find(r => r.id === detailState.recordId); record.comments = record.comments || []; record.comments.push({ id: nextId("comment"), parentId: values.parentId || null, text: values.text, createdBy: currentUser.id, createdAt: new Date().toISOString() }); persist(); return renderRecordDetail(detailState.recordType, detailState.recordId);
  }
  if (form.id === "prayerForm") {
    if (detailState.prayerId) updateData("prayers", detailState.prayerId, values); else addData("prayers", { ...values, createdBy: currentUser.id, createdAt: new Date().toISOString().slice(0,10) }); db = loadData(); return renderPrayer();
  }
  if (form.id === "wordForm") {
    if (detailState.wordId) updateData("words", detailState.wordId, values); else addData("words", { ...values, createdBy: currentUser.id, createdAt: new Date().toISOString().slice(0,10) }); db = loadData(); return renderWord();
  }
});

renderLogin();
