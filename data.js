const STORAGE_KEY = "clubMobileAppData.v1";

const ROLES = ["일반회원", "동호회 담당자", "관리자", "최고관리자"];
const GROUPS = ["자문회", "장년회", "부녀회", "청년회"];
const DEPARTMENTS = Array.from({ length: 9 }, (_, i) => `${i + 1}부`);
const ZONES = Array.from({ length: 10 }, (_, i) => `${i + 1}구역`);
const PROGRESS_STEPS = ["찾기", "합자", "육따", "영따", "복방", "마팔등록", "수신서 등록", "센터 등록", "교회 등록"];

function nextId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function imageFor(index) {
  return `images/${String(index + 1).padStart(2, "0")}.jpg`;
}

function createSeedData() {
  const clubs = [
    ["은혜 탁구회", "장년회", "2부", "1구역", "김도윤", "박선영", "이민수", "화", "10:00", "비전홀", 14, "탁구를 통해 건강과 친교를 세우는 모임입니다.", "몸과 마음의 활력을 회복합니다.", "초보자와 50대 이상 회원", "운동화, 개인 라켓", "처음 오셔도 기초부터 안내합니다."],
    ["사랑 찬양단", "부녀회", "4부", "3구역", "정하늘", "최은미", "오지훈", "목", "19:30", "찬양실", 18, "찬양으로 마음을 모으고 예배를 섬깁니다.", "찬양 사역자 발굴과 양육", "노래와 악기에 관심 있는 회원", "악보 파일, 필기도구", "파트 상담 후 함께 연습합니다."],
    ["소망 등산회", "자문회", "1부", "5구역", "한성우", "강미라", "윤재호", "토", "08:00", "교회 정문", 22, "가벼운 산행으로 교제하는 건강 동호회입니다.", "자연 속에서 감사와 친교를 나눕니다.", "걷기를 좋아하는 모든 회원", "등산화, 물", "난이도별 코스를 사전 공지합니다."],
    ["기쁨 캘리반", "부녀회", "6부", "7구역", "문세라", "서정민", "임가은", "수", "14:00", "교육관 203호", 11, "캘리그래피로 말씀 카드를 만드는 모임입니다.", "말씀 묵상과 재능 나눔", "손글씨에 관심 있는 회원", "붓펜, 연습지", "재료 대여가 가능합니다."],
    ["평화 사진반", "청년회", "3부", "2구역", "백준호", "노아름", "홍지수", "일", "16:00", "미디어실", 16, "스마트폰 사진부터 차근차근 배우는 반입니다.", "교회 행사 기록과 전도 콘텐츠 제작", "사진 초보자", "스마트폰 또는 카메라", "촬영 실습 위주로 진행합니다."],
    ["축복 요리반", "부녀회", "5부", "4구역", "이현주", "신유진", "박정아", "금", "11:00", "식당", 13, "건강한 식탁과 섬김을 배우는 모임입니다.", "음식 섬김과 가정 회복", "요리를 배우고 싶은 회원", "앞치마", "매주 메뉴가 달라집니다."],
    ["믿음 독서회", "자문회", "7부", "8구역", "장태오", "유하린", "최광민", "월", "20:00", "온라인", 9, "좋은 책을 읽고 삶을 나누는 모임입니다.", "깊이 있는 대화와 성장", "책 읽기를 시작하고 싶은 회원", "선정 도서", "온라인 참여도 가능합니다."],
    ["새벽 러닝팀", "청년회", "8부", "9구역", "권민재", "안소희", "김준", "토", "06:30", "한강공원", 20, "천천히 함께 달리는 러닝 모임입니다.", "건강한 습관 형성과 전도 접점", "초보 러너", "운동복, 물", "페이스별 그룹으로 나뉩니다."]
  ].map((item, index) => ({
    id: `club${index + 1}`,
    name: item[0],
    image: imageFor(index),
    group: item[1],
    department: item[2],
    zone: item[3],
    teacher: item[4],
    instructor: item[5],
    leader: item[6],
    day: item[7],
    time: item[8],
    place: item[9],
    fixedMembers: item[10],
    description: item[11],
    purpose: item[12],
    target: item[13],
    materials: item[14],
    guide: item[15],
    active: true,
    createdBy: "admin"
  }));

  const users = [
    { id: "admin", password: "1234", name: "관리자", phone: "010-1111-2222", role: "관리자", group: "장년회", department: "1부", zone: "1구역", assignedClub: "club1" },
    { id: "aaaa", password: "1234", name: "김회원", phone: "010-2222-3333", role: "일반회원", group: "청년회", department: "3부", zone: "2구역", assignedClub: "club2" },
    { id: "leader", password: "1234", name: "동호회담당", phone: "010-3333-4444", role: "동호회 담당자", group: "부녀회", department: "4부", zone: "3구역", assignedClub: "club2" }
  ];

  const schedules = [
    { id: "sch1", clubId: "club1", title: "기초 탁구 레슨", date: "2026-06-09", time: "10:00", place: "비전홀", content: "신규 회원을 위한 기본 자세 레슨", attendees: ["admin"], absentees: [], createdBy: "admin" },
    { id: "sch2", clubId: "club2", title: "찬양 합주", date: "2026-06-11", time: "19:30", place: "찬양실", content: "주일 특송 연습", attendees: [], absentees: [], createdBy: "leader" },
    { id: "sch3", clubId: "club3", title: "둘레길 산행", date: "2026-06-13", time: "08:00", place: "교회 정문", content: "가벼운 산행과 식사 교제", attendees: [], absentees: [], createdBy: "admin" },
    { id: "sch4", clubId: "club4", title: "말씀 카드 제작", date: "2026-06-17", time: "14:00", place: "교육관 203호", content: "이번 달 암송 말씀 카드 만들기", attendees: [], absentees: [], createdBy: "leader" },
    { id: "sch5", clubId: "club5", title: "인물 사진 실습", date: "2026-06-21", time: "16:00", place: "미디어실", content: "자연광 촬영법", attendees: [], absentees: [], createdBy: "admin" },
    { id: "sch6", clubId: "club8", title: "초보 3km 러닝", date: "2026-06-27", time: "06:30", place: "한강공원", content: "걷기와 달리기 반복 훈련", attendees: [], absentees: [], createdBy: "leader" }
  ];

  const prospects = Array.from({ length: 8 }, (_, i) => ({
    id: `pro${i + 1}`,
    clubId: clubs[i].id,
    name: ["박초대", "이사랑", "최소망", "정믿음", "강평화", "윤기쁨", "한은혜", "서하늘"][i],
    gender: i % 2 ? "여" : "남",
    ageRange: ["30대", "40대", "50대", "60대"][i % 4],
    phone: `010-${3000 + i}-${4000 + i}`,
    region: "서울",
    guideGroup: GROUPS[i % GROUPS.length],
    guideDepartment: DEPARTMENTS[i % DEPARTMENTS.length],
    guideZone: ZONES[i % ZONES.length],
    guideName: users[i % users.length].name,
    teacher: clubs[i].teacher,
    helper: clubs[i].leader,
    relationStage: ["첫 대화", "관심", "교제 중", "등록 검토"][i % 4],
    progress: PROGRESS_STEPS[i % PROGRESS_STEPS.length],
    targetMonth: "2026-07",
    faithResponse: "긍정적으로 대화 가능",
    burden: ["낮음", "보통", "높음"][i % 3],
    nextMeetingChance: ["높음", "보통", "확인 필요"][i % 3],
    firstMeetDate: `2026-05-${String(10 + i).padStart(2, "0")}`,
    recentContactDate: `2026-06-${String(1 + i).padStart(2, "0")}`,
    nextContactDate: `2026-06-${String(12 + i).padStart(2, "0")}`,
    notes: "따뜻한 관심과 지속적인 연락 필요",
    prayerTitle: "마음이 열리도록",
    counselingMemo: "동호회 체험 초대 예정",
    createdBy: i % 2 ? "leader" : "admin"
  }));

  const meetings = prospects.flatMap((p, i) => [
    { id: `meet${i + 1}a`, prospectId: p.id, title: "첫 인사", date: "2026-05-20", content: "동호회 활동을 소개하고 관심사를 들었습니다.", comments: [{ id: nextId("c"), parentId: null, text: "다음 만남을 위해 기도합니다.", createdBy: "admin", createdAt: new Date().toISOString() }], createdBy: p.createdBy },
    { id: `meet${i + 1}b`, prospectId: p.id, title: "전화 연락", date: "2026-06-03", content: "참여 가능한 요일을 확인했습니다.", comments: [], createdBy: "leader" }
  ]);

  const bbRecords = prospects.map((p, i) => ({ id: `bb${i + 1}`, prospectId: p.id, title: "비비 점검", date: "2026-06-04", content: "관심 주제와 부담도를 점검했습니다.", comments: [], createdBy: i % 2 ? "leader" : "admin" }));
  const prayers = prospects.map((p, i) => ({ id: `pray${i + 1}`, prospectId: p.id, clubId: p.clubId, title: `${p.name} 기도제목`, content: p.prayerTitle, status: ["진행중", "응답됨", "완료"][i % 3], createdBy: p.createdBy, createdAt: `2026-06-0${(i % 8) + 1}` }));
  const words = prospects.map((p, i) => ({ id: `word${i + 1}`, prospectId: p.id, clubId: p.clubId, topic: ["소망", "사랑", "평안", "믿음"][i % 4], verse: "요한복음 3:16", content: "하나님의 사랑을 쉽게 나눕니다.", application: "이번 주 안부 연락", memo: "상대의 상황을 먼저 경청", createdBy: p.createdBy, createdAt: `2026-06-0${(i % 8) + 1}` }));

  return { users, clubs, schedules, prospects, meetings, bbRecords, prayers, words, selectedClubId: null };
}

function normalizeData(data) {
  const seed = createSeedData();
  const normalized = { ...seed, ...(data && typeof data === "object" ? data : {}) };
  ["users", "clubs", "schedules", "prospects", "meetings", "bbRecords", "prayers", "words"].forEach((collection) => {
    if (!Array.isArray(normalized[collection])) normalized[collection] = seed[collection];
  });
  if (!normalized.clubs.length) normalized.clubs = seed.clubs;
  normalized.clubs = normalized.clubs.map((club, index) => ({
    ...seed.clubs[index % seed.clubs.length],
    ...club,
    image: club.image || imageFor(index),
    active: club.active !== false
  }));
  return normalized;
}

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seed = normalizeData(createSeedData());
    saveData(seed);
    return seed;
  }
  try {
    const parsed = normalizeData(JSON.parse(raw));
    saveData(parsed);
    return parsed;
  } catch (error) {
    const seed = createSeedData();
    saveData(seed);
    return seed;
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function addData(collection, record) {
  const data = loadData();
  const newRecord = { id: record.id || nextId(collection), ...record };
  data[collection].push(newRecord);
  saveData(data);
  return newRecord;
}

function updateData(collection, id, updates) {
  const data = loadData();
  data[collection] = data[collection].map((item) => item.id === id ? { ...item, ...updates } : item);
  saveData(data);
  return data[collection].find((item) => item.id === id);
}

function deleteData(collection, id) {
  const data = loadData();
  data[collection] = data[collection].filter((item) => item.id !== id);
  saveData(data);
}

function resetData() {
  const seed = createSeedData();
  saveData(seed);
  return seed;
}

function exportBackup() {
  return JSON.stringify(loadData(), null, 2);
}
