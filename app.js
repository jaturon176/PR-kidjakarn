/**
 * ระบบสารสนเทศงานกิจการนักเรียน โรงเรียนพนมดงรักวิทยา
 * Firebase Realtime Database + Cloudinary Image Upload
 */

// Batch Lucide icon replacement: many render calls -> a single DOM scan per frame
try {
  if (typeof lucide !== 'undefined' && lucide.createIcons) {
    const _lucideCreateNow = lucide.createIcons.bind(lucide);
    let _lucideRaf = 0;
    window.__lucideNow = _lucideCreateNow;
    lucide.createIcons = opts => {
      if (opts) return _lucideCreateNow(opts);
      if (_lucideRaf) return;
      _lucideRaf = requestAnimationFrame(() => {
        _lucideRaf = 0;
        _lucideCreateNow();
      });
    };
  }
} catch (e) {
  console.warn('Lucide batching disabled:', e);
}

const CONFIG = {
  FIREBASE_DB_URL: 'https://pr-kidjakan-default-rtdb.asia-southeast1.firebasedatabase.app',
  CLOUDINARY_CLOUD_NAME: 'nxv6k2n2',
  CLOUDINARY_UPLOAD_PRESET: 'prkidjakan',
  CLOUDINARY_UPLOAD_URL: 'https://api.cloudinary.com/v1_1/nxv6k2n2/image/upload'
};

// Initial Demo Seed Data (Used when Firebase database is empty on first run)
const INITIAL_SEED_DATA = {
  teachers: {
    t_001: {
      citizenId: '1329900123456',
      name: 'นายสมศักดิ์ เกียรติพนม',
      position: 'หัวหน้างานกิจการนักเรียน',
      department: 'สังคมศึกษา ศาสนา และวัฒนธรรม / ที่ปรึกษา ม.4/1',
      phone: '081-999-1234',
      createdAt: '2026-11-01T08:00:00.000Z'
    },
    t_002: {
      citizenId: '1329900654321',
      name: 'นางสาววิไลพร ดงรักเจริญ',
      position: 'เจ้าหน้าที่งานระเบียบวินัยและปกครอง',
      department: 'ภาษาไทย / ที่ปรึกษา ม.3/2',
      phone: '089-456-7890',
      createdAt: '2026-11-01T08:10:00.000Z'
    },
    t_003: {
      citizenId: '1329900111222',
      name: 'นายธีรภัทร พนมรักษ์',
      position: 'ครูเวรประจำวัน / ฝ่ายป้องกันยาเสพติด',
      department: 'สุขศึกษาและพลศึกษา / ที่ปรึกษา ม.5/1',
      phone: '086-321-6547',
      createdAt: '2026-11-01T08:20:00.000Z'
    }
  },
  students: {
    s_66001: {
      number: '1',
      studentId: '66001',
      name: 'นายกิตติพงศ์ รักเรียน',
      grade: 'ม.4',
      room: '1',
      advisor: 'นายสมศักดิ์ เกียรติพนม',
      parentName: 'นายสมหมาย รักเรียน',
      parentPhone: '081-234-5678',
      score: 90,
      status: 'ปกติ'
    },
    s_66002: {
      number: '2',
      studentId: '66002',
      name: 'นายณัฐวุฒิ ใจกล้า',
      grade: 'ม.5',
      room: '2',
      advisor: 'นายธีรภัทร พนมรักษ์',
      parentName: 'นางสายใจ ใจกล้า',
      parentPhone: '082-345-6789',
      score: 55,
      status: 'ทัณฑ์บน'
    },
    s_66003: {
      number: '3',
      studentId: '66003',
      name: 'นางสาวพิมพ์ชนก สุขสวัสดิ์',
      grade: 'ม.3',
      room: '1',
      advisor: 'นางสาววิไลพร ดงรักเจริญ',
      parentName: 'นางวรรณา สุขสวัสดิ์',
      parentPhone: '084-555-7890',
      score: 100,
      status: 'ปกติ'
    },
    s_66004: {
      number: '4',
      studentId: '66004',
      name: 'นายภาคิน พนมดงรัก',
      grade: 'ม.6',
      room: '1',
      advisor: 'นายสมศักดิ์ เกียรติพนม',
      parentName: 'นายประเสริฐ พนมดงรัก',
      parentPhone: '089-777-8899',
      score: 75,
      status: 'เฝ้าระวัง'
    }
  },
  leaves: {
    l_001: {
      studentId: '66003',
      studentName: 'นางสาวพิมพ์ชนก สุขสวัสดิ์',
      studentClass: 'ม.3/1',
      date: '2026-11-30',
      timeOut: '10:30',
      timeIn: '13:30',
      reason: 'ไปพบทันตแพทย์ตามนัดที่โรงพยาบาลพนมดงรัก',
      parentName: 'นางวรรณา สุขสวัสดิ์',
      parentPhone: '084-555-7890',
      status: 'อนุมัติแล้ว',
      approvedBy: 'นายสมศักดิ์ เกียรติพนม',
      createdAt: '2026-11-30T03:00:00.000Z'
    },
    l_002: {
      studentId: '66001',
      studentName: 'นายกิตติพงศ์ รักเรียน',
      studentClass: 'ม.4/1',
      date: '2026-11-30',
      timeOut: '13:00',
      timeIn: '15:30',
      reason: 'ผู้ปกครองมารับไปต่ออายุบัตรประชาชนที่ที่ว่าการอำเภอพนมดงรัก',
      parentName: 'นายสมหมาย รักเรียน',
      parentPhone: '081-234-5678',
      status: 'รออนุมัติ',
      approvedBy: '-',
      createdAt: '2026-11-30T04:15:00.000Z'
    }
  },
  behaviors: {
    b_001: {
      studentId: '66002',
      studentName: 'นายณัฐวุฒิ ใจกล้า',
      studentClass: 'ม.5/2',
      category: 'สูบบุหรี่',
      points: 20,
      date: '2026-11-28',
      location: 'ห้องน้ำชายหลังอาคาร 3',
      detail: 'ตรวจพบบุหรี่ไฟฟ้าพร้อมอุปกรณ์ขณะออกตรวจพื้นที่ช่วงพักกลางวัน ได้ยึดของกลางและแจ้งผู้ปกครอง',
      imageUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
      recordedBy: 'นายสมศักดิ์ เกียรติพนม',
      createdAt: '2026-11-28T05:30:00.000Z'
    },
    b_002: {
      studentId: '66002',
      studentName: 'นายณัฐวุฒิ ใจกล้า',
      studentClass: 'ม.5/2',
      category: 'ดื่มน้ำกระท่อม',
      points: 25,
      date: '2026-11-29',
      location: 'ศาลาพักผ่อนริมสนามฟุตบอล',
      detail: 'พบขวดบรรจุน้ำต้มใบกระท่อมผสมในกระเป๋านักเรียน เชิญผู้ปกครองรับทราบและทำทัณฑ์บน',
      imageUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
      recordedBy: 'นายธีรภัทร พนมรักษ์',
      createdAt: '2026-11-29T07:00:00.000Z'
    },
    b_003: {
      studentId: '66001',
      studentName: 'นายกิตติพงศ์ รักเรียน',
      studentClass: 'ม.4/1',
      category: 'หนีเรียน',
      points: 10,
      date: '2026-11-29',
      location: 'ร้านค้าข้างรั้วโรงเรียนด้านทิศเหนือ',
      detail: 'ไม่เข้าเรียนคาบที่ 5 วิชาคณิตศาสตร์ ออกไปนั่งบริเวณริมรั้วโรงเรียน ได้ว่ากล่าวตักเตือนแล้ว',
      imageUrl: '',
      recordedBy: 'นางสาววิไลพร ดงรักเจริญ',
      createdAt: '2026-11-29T08:00:00.000Z'
    }
  },
  probations: {
    p_001: {
      studentId: '66002',
      studentName: 'นายณัฐวุฒิ ใจกล้า',
      studentClass: 'ม.5/2',
      level: 'ทัณฑ์บนครั้งที่ 2',
      date: '2026-11-29',
      reason: 'กระทำผิดวินัยกรณีนำบุหรี่ไฟฟ้าและน้ำกระท่อมเข้ามาในบริเวณโรงเรียน',
      parentName: 'นางสายใจ ใจกล้า',
      condition: 'บำเพ็ญประโยชน์ทำความสะอาดลานอเนกประสงค์ 20 ชั่วโมง และรายงานตัวต่อครูฝ่ายปกครองทุกวันศุกร์',
      status: 'อยู่ระหว่างติดตามผล',
      recordedBy: 'นายสมศักดิ์ เกียรติพนม',
      createdAt: '2026-11-29T08:30:00.000Z'
    }
  }
};

// Application State
const STATE = {
  currentUser: null, // { role: 'teacher'|'student', id, name, position, key }
  currentPage: 'dashboard',
  behaviorSubView: 'list', // 'list' | 'report'
  pendingApproveLeaveKey: null,
  activeQrLeaveKey: null,
  activeApproveLeaveKey: null,
  teachers: {},
  students: {},
  leaves: {},
  behaviors: {},
  probations: {},
  motorcycles: {}
};

// ================= FIREBASE REALTIME (SSE + REST) HELPERS =================

let realtimeEventSource = null;
let realtimePollTimer = null;
let lastDataHash = '';

function computeStateSignature(dataObj) {
  try {
    return JSON.stringify({
      t: dataObj.teachers || {},
      s: dataObj.students || {},
      l: dataObj.leaves || {},
      b: dataObj.behaviors || {},
      p: dataObj.probations || {},
      m: dataObj.motorcycles || {}
    });
  } catch {
    return '';
  }
}

async function fbGet(path = '') {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`${CONFIG.FIREBASE_DB_URL}/${path}.json?t=${Date.now()}`, {
      cache: 'no-store',
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (!res.ok) throw new Error(`Firebase HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('Firebase GET fallback to local cache:', err);
    return undefined;
  }
}

async function fbSet(path, data) {
  try {
    const res = await fetch(`${CONFIG.FIREBASE_DB_URL}/${path}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(`Firebase PUT HTTP ${res.status}`);
    saveLocalCache();
    broadcastLocalChange();
    return await res.json();
  } catch (err) {
    console.warn('Firebase PUT fallback:', err);
    saveLocalCache();
    return data;
  }
}

async function fbPatch(path, data) {
  try {
    const res = await fetch(`${CONFIG.FIREBASE_DB_URL}/${path}.json`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(`Firebase PATCH HTTP ${res.status}`);
    saveLocalCache();
    broadcastLocalChange();
    return await res.json();
  } catch (err) {
    console.warn('Firebase PATCH fallback:', err);
    saveLocalCache();
    return data;
  }
}

async function fbDelete(path) {
  try {
    const res = await fetch(`${CONFIG.FIREBASE_DB_URL}/${path}.json`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error(`Firebase DELETE HTTP ${res.status}`);
    saveLocalCache();
    broadcastLocalChange();
    return true;
  } catch (err) {
    console.warn('Firebase DELETE fallback:', err);
    saveLocalCache();
    return false;
  }
}

// Debounced: avoids stringifying the whole database on every single change
let cacheSaveTimer = 0;
function saveLocalCache() {
  clearTimeout(cacheSaveTimer);
  cacheSaveTimer = setTimeout(flushLocalCache, 300);
}
window.addEventListener('pagehide', () => flushLocalCache());

function flushLocalCache() {
  clearTimeout(cacheSaveTimer);
  const payload = {
    teachers: STATE.teachers,
    students: STATE.students,
    leaves: STATE.leaves,
    behaviors: STATE.behaviors,
    probations: STATE.probations,
    motorcycles: STATE.motorcycles
  };
  lastDataHash = computeStateSignature(payload);
  localStorage.setItem('pr_kidjakan_cache', JSON.stringify(payload));
}

function getLocalCache() {
  try {
    const raw = localStorage.getItem('pr_kidjakan_cache');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Instant Cross-Tab Sync on the same browser + Firebase Realtime Stream across all devices
function broadcastLocalChange() {
  try {
    localStorage.setItem('pr_kidjakan_sync_ping', String(Date.now()));
  } catch {
    // ignore
  }
}

// ================= TEACHER -> STUDENT ADVISOR SINGLE SOURCE OF TRUTH =================

function extractAdvisedClassesFromText(text) {
  const raw = String(text || '');
  const matches = raw.match(/(?:ม\.?\s*[1-6]|ปวช\.?\s*[1-3])\s*\/\s*\d+/gi);
  if (!matches) return [];
  const unique = new Set();
  matches.forEach(token => {
    const cleaned = token.replace(/\s+/g, '');
    const { grade, room } = splitGradeAndRoom(cleaned);
    if (grade && room) unique.add(`${grade}/${room}`);
  });
  return Array.from(unique);
}

function buildClassAdvisorMapFromTeachers(teachersObj = STATE.teachers) {
  const listByClass = {};
  const sortedTeachers = Object.values(teachersObj || {}).sort((a, b) =>
    thCollator.compare(String(a?.name || ''), String(b?.name || ''))
  );

  sortedTeachers.forEach(t => {
    if (!t || !t.name) return;
    const tName = String(t.name).trim();
    if (!tName) return;
    const classes = extractAdvisedClassesFromText(`${t.department || ''} ${t.position || ''}`);
    classes.forEach(cls => {
      if (!listByClass[cls]) listByClass[cls] = [];
      if (!listByClass[cls].includes(tName)) {
        listByClass[cls].push(tName);
      }
    });
  });

  const joinedMap = {};
  Object.entries(listByClass).forEach(([cls, names]) => {
    joinedMap[cls] = names.join(', ');
  });
  return joinedMap;
}

function applyTeachersAsAdvisorSourceInMemory(teachersObj = STATE.teachers, studentsObj = STATE.students) {
  if (!teachersObj || Object.keys(teachersObj).length === 0 || !studentsObj) return {};
  const advisorMap = buildClassAdvisorMapFromTeachers(teachersObj);
  const changedPatch = {};

  Object.entries(studentsObj).forEach(([stKey, s]) => {
    if (!s) return;
    const cls = `${s.grade || ''}/${s.room || ''}`;
    const expectedAdvisor = advisorMap[cls] || '';
    if (String(s.advisor || '').trim() !== expectedAdvisor) {
      s.advisor = expectedAdvisor;
      changedPatch[stKey] = s;
    }
  });

  return changedPatch;
}

async function syncStudentAdvisorsFromTeachers({ persistToFirebase = false } = {}) {
  const changedPatch = applyTeachersAsAdvisorSourceInMemory(STATE.teachers, STATE.students);
  const changedCount = Object.keys(changedPatch).length;
  if (changedCount > 0) {
    saveLocalCache();
    if (persistToFirebase) {
      await fbPatch('students', changedPatch);
    }
  }
  return changedCount;
}

function applyRemoteRootSnapshot(data) {
  if (!data || typeof data !== 'object') return;
  const nextObj = {
    teachers: data.teachers || {},
    students: data.students || {},
    leaves: data.leaves || {},
    behaviors: data.behaviors || {},
    probations: data.probations || {},
    motorcycles: data.motorcycles || {}
  };
  applyTeachersAsAdvisorSourceInMemory(nextObj.teachers, nextObj.students);
  const nextHash = computeStateSignature(nextObj);
  if (nextHash === lastDataHash) return; // No change, avoid unnecessary DOM re-render

  lastDataHash = nextHash;
  STATE.teachers = nextObj.teachers;
  STATE.students = nextObj.students;
  STATE.leaves = nextObj.leaves;
  STATE.behaviors = nextObj.behaviors;
  STATE.probations = nextObj.probations;
  STATE.motorcycles = nextObj.motorcycles;
  saveLocalCache();
  renderAllViews();
}

function applyRealtimePathEvent(path, data, isPatch = false) {
  if (!path || path === '/') {
    if (data && typeof data === 'object') {
      if (isPatch) {
        if (data.teachers) STATE.teachers = { ...STATE.teachers, ...data.teachers };
        if (data.students) STATE.students = { ...STATE.students, ...data.students };
        if (data.leaves) STATE.leaves = { ...STATE.leaves, ...data.leaves };
        if (data.behaviors) STATE.behaviors = { ...STATE.behaviors, ...data.behaviors };
        if (data.probations) STATE.probations = { ...STATE.probations, ...data.probations };
        if (data.motorcycles) STATE.motorcycles = { ...STATE.motorcycles, ...data.motorcycles };
        applyTeachersAsAdvisorSourceInMemory(STATE.teachers, STATE.students);
        saveLocalCache();
        renderAllViews();
      } else {
        applyRemoteRootSnapshot(data);
      }
    }
    return;
  }

  const segments = path.replace(/^\/+|\/+$/g, '').split('/');
  const collection = segments[0]; // 'teachers' | 'students' | 'leaves' | 'behaviors' | 'probations' | 'motorcycles'
  const itemKey = segments[1];

  if (!['teachers', 'students', 'leaves', 'behaviors', 'probations', 'motorcycles'].includes(collection)) {
    return;
  }

  if (!itemKey) {
    // Whole collection updated or patched
    if (data === null) {
      STATE[collection] = {};
    } else if (isPatch && typeof data === 'object') {
      Object.entries(data).forEach(([k, v]) => {
        if (v === null) delete STATE[collection][k];
        else STATE[collection][k] = v;
      });
    } else if (typeof data === 'object') {
      STATE[collection] = data;
    }
  } else {
    // Single item added, edited, or deleted (data === null means deleted!)
    if (data === null) {
      delete STATE[collection][itemKey];
    } else if (isPatch && typeof data === 'object') {
      STATE[collection][itemKey] = { ...(STATE[collection][itemKey] || {}), ...data };
    } else {
      STATE[collection][itemKey] = data;
    }
  }

  if (collection === 'teachers' || collection === 'students') {
    applyTeachersAsAdvisorSourceInMemory(STATE.teachers, STATE.students);
  }

  saveLocalCache();
  renderAllViews();
}

function startRealtimeSync() {
  // 1. Firebase Server-Sent Events (SSE) for instant push notifications whenever ANY user adds/edits/deletes
  if (!realtimeEventSource && typeof EventSource !== 'undefined') {
    try {
      const es = new EventSource(`${CONFIG.FIREBASE_DB_URL}/.json`);
      realtimeEventSource = es;

      es.addEventListener('put', e => {
        try {
          const packet = JSON.parse(e.data);
          applyRealtimePathEvent(packet.path, packet.data, false);
        } catch (err) {
          console.warn('SSE put parse error:', err);
        }
      });

      es.addEventListener('patch', e => {
        try {
          const packet = JSON.parse(e.data);
          applyRealtimePathEvent(packet.path, packet.data, true);
        } catch (err) {
          console.warn('SSE patch parse error:', err);
        }
      });

      es.onerror = () => {
        // Browser EventSource automatically reconnects; fallback polling handles interim updates
      };
    } catch (err) {
      console.warn('EventSource init fallback to polling:', err);
    }
  }

  // 2. Fallback background heartbeat sync every 4 seconds (guarantees sync even behind strict school firewalls)
  if (!realtimePollTimer) {
    realtimePollTimer = setInterval(async () => {
      // Do not interrupt if a modal dialog is currently being typed in? Actually rendering tables doesn't touch modals!
      if (document.hidden) return; // pause polling while the tab is in the background
      const remoteData = await fbGet('');
      if (remoteData && typeof remoteData === 'object') {
        applyRemoteRootSnapshot(remoteData);
      }
    }, 20000); // safety net only - SSE already pushes changes instantly
  }

  // 3. Instant same-browser multi-window sync via storage event
  window.addEventListener('storage', e => {
    if (e.key === 'pr_kidjakan_cache' && e.newValue) {
      try {
        const parsed = JSON.parse(e.newValue);
        applyRemoteRootSnapshot(parsed);
      } catch {
        // ignore
      }
    }
  });
}

async function loadAllData() {
  const data = await fbGet('');
  if (data !== undefined) DATA_LOADED = true;
  const localCache = getLocalCache();

  if (data === null) {
    // Only seed when Firebase database is genuinely empty (null)
    const seedSource =
      localCache && (Object.keys(localCache.students || {}).length > 0 || Object.keys(localCache.teachers || {}).length > 0)
        ? localCache
        : INITIAL_SEED_DATA;

    STATE.teachers = { ...(seedSource.teachers || {}) };
    STATE.students = { ...(seedSource.students || {}) };
    STATE.leaves = { ...(seedSource.leaves || {}) };
    STATE.behaviors = { ...(seedSource.behaviors || {}) };
    STATE.probations = { ...(seedSource.probations || {}) };
    STATE.motorcycles = { ...(seedSource.motorcycles || {}) };

    await fbPatch('', {
      teachers: STATE.teachers,
      students: STATE.students,
      leaves: STATE.leaves,
      behaviors: STATE.behaviors,
      probations: STATE.probations,
      motorcycles: STATE.motorcycles
    });
  } else if (data === undefined) {
    // Network error: use localCache
    if (localCache) {
      STATE.teachers = localCache.teachers || {};
      STATE.students = localCache.students || {};
      STATE.leaves = localCache.leaves || {};
      STATE.behaviors = localCache.behaviors || {};
      STATE.probations = localCache.probations || {};
      STATE.motorcycles = localCache.motorcycles || {};
    }
  } else {
    // Authoritative sync from Firebase so deletions on other devices are respected immediately
    STATE.teachers = data.teachers || {};
    STATE.students = data.students || {};
    STATE.leaves = data.leaves || {};
    STATE.behaviors = data.behaviors || {};
    STATE.probations = data.probations || {};
    STATE.motorcycles = data.motorcycles || {};
    applyTeachersAsAdvisorSourceInMemory(STATE.teachers, STATE.students);
    saveLocalCache();
  }
  renderAllViews();
}

// ================= CLOUDINARY UPLOAD HELPER =================

async function uploadToCloudinary(file) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CONFIG.CLOUDINARY_UPLOAD_PRESET);
  formData.append('cloud_name', CONFIG.CLOUDINARY_CLOUD_NAME);

  const response = await fetch(CONFIG.CLOUDINARY_UPLOAD_URL, {
    method: 'POST',
    body: formData
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`อัปโหลดรูปภาพไม่สำเร็จ: ${errText}`);
  }

  const result = await response.json();
  return result.secure_url;
}

// ================= AUTHENTICATION & LOGIN =================

function switchLoginRole(role) {
  document.getElementById('login-role').value = role;
  const tabTeacher = document.getElementById('tab-role-teacher');
  const tabStudent = document.getElementById('tab-role-student');
  const idLabel = document.getElementById('login-id-label');
  const idInput = document.getElementById('login-id-input');
  const idHelper = document.getElementById('login-id-helper');

  if (role === 'teacher') {
    tabTeacher.className = 'flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all bg-white text-blue-900 shadow-sm';
    tabStudent.className = 'flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all text-slate-600 hover:text-slate-900';
    idLabel.textContent = 'เลขประจำตัวประชาชน 13 หลัก (สำหรับครู)';
    idInput.placeholder = 'กรอกเลขบัตรประชาชน 13 หลัก เช่น 1329900123456';
    idInput.maxLength = 13;
    idHelper.textContent = '* ใช้เลขบัตรประจำตัวประชาชน 13 หลักที่ลงทะเบียนไว้ในระบบข้อมูลครู';
  } else {
    tabStudent.className = 'flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all bg-white text-amber-900 shadow-sm';
    tabTeacher.className = 'flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all text-slate-600 hover:text-slate-900';
    idLabel.textContent = 'รหัสประจำตัวนักเรียน (สำหรับนักเรียน)';
    idInput.placeholder = 'กรอกรหัสนักเรียน เช่น 66001';
    idInput.maxLength = 10;
    idHelper.textContent = '* ใช้รหัสนักเรียน 5 หลักในการเข้าดูข้อมูลหรือยื่นขออนุญาตออกนอกโรงเรียน';
  }
  idInput.value = '';
  idInput.focus();
}

function fillDemoLogin(role, code) {
  switchLoginRole(role);
  document.getElementById('login-id-input').value = code;
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const role = document.getElementById('login-role').value;
  const code = document.getElementById('login-id-input').value.trim();

  if (!code) {
    showToast('กรุณากรอกรหัสประจำตัว', 'warning');
    return;
  }

  const submitBtn = document.getElementById('login-submit-btn');
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span>กำลังตรวจสอบข้อมูล...</span>';

  // Data is already live (loaded at startup + kept fresh by realtime sync) -> log in instantly
  if (!DATA_LOADED) await loadAllData();

  if (role === 'teacher') {
    const teacherEntry = Object.entries(STATE.teachers).find(
      ([, t]) => String(t.citizenId).trim() === code
    );

    if (teacherEntry) {
      const [key, t] = teacherEntry;
      STATE.currentUser = {
        role: 'teacher',
        key,
        id: t.citizenId,
        name: t.name,
        position: t.position || 'ครูโรงเรียนพนมดงรักวิทยา'
      };
    } else if (/^\d{13}$/.test(code)) {
      // Allow any valid 13-digit Thai Citizen ID and register automatically if not found
      const newKey = 't_' + Date.now();
      const newTeacher = {
        citizenId: code,
        name: `ครูผู้ใช้งาน (${code.slice(-4)})`,
        position: 'ครูงานกิจการนักเรียน',
        department: 'โรงเรียนพนมดงรักวิทยา',
        phone: '-',
        createdAt: new Date().toISOString()
      };
      STATE.teachers[newKey] = newTeacher;
      await fbSet(`teachers/${newKey}`, newTeacher);
      STATE.currentUser = {
        role: 'teacher',
        key: newKey,
        id: code,
        name: newTeacher.name,
        position: newTeacher.position
      };
      showToast('ลงทะเบียนรหัสบัตรประชาชนครูเข้าสู่ระบบเรียบร้อยแล้ว', 'success');
    } else {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i data-lucide="log-in" class="w-5 h-5"></i><span>เข้าสู่ระบบ</span>';
      lucide.createIcons();
      showToast('ไม่พบรหัสบัตรประชาชน หรือกรอกไม่ครบ 13 หลัก', 'danger');
      return;
    }
  } else {
    const studentEntry = Object.entries(STATE.students).find(
      ([, s]) => String(s.studentId).trim() === code
    );

    if (studentEntry) {
      const [key, s] = studentEntry;
      STATE.currentUser = {
        role: 'student',
        key,
        id: s.studentId,
        name: s.name,
        position: `นักเรียนชั้น ${s.grade}/${s.room}`
      };
    } else {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i data-lucide="log-in" class="w-5 h-5"></i><span>เข้าสู่ระบบ</span>';
      lucide.createIcons();
      showToast(`ไม่พบรหัสนักเรียน "${code}" ในระบบ (ลองใช้ 66001 หรือ 66002)`, 'danger');
      return;
    }
  }

  localStorage.setItem('pr_kidjakan_session', JSON.stringify(STATE.currentUser));
  submitBtn.disabled = false;
  submitBtn.innerHTML = '<i data-lucide="log-in" class="w-5 h-5"></i><span>เข้าสู่ระบบ</span>';
  enterAppShell();
  showToast(`ยินดีต้อนรับ ${STATE.currentUser.name}`, 'success');
}

function applyRoleMenuPermissions() {
  const isStudent = STATE.currentUser?.role === 'student';
  document.querySelectorAll('.nav-item').forEach(btn => {
    const allowed = !isStudent || btn.dataset.page === 'leaves';
    btn.classList.toggle('hidden', !allowed);
  });
}

function enterAppShell() {
  document.getElementById('login-view').classList.add('hidden');
  document.getElementById('app-view').classList.remove('hidden');

  const u = STATE.currentUser;
  document.getElementById('user-display-name').textContent = u.name;
  document.getElementById('user-display-role').textContent = u.position;
  document.getElementById('user-avatar').textContent = u.role === 'teacher' ? 'ครู' : 'นร';
  document.getElementById('user-avatar').className =
    u.role === 'teacher'
      ? 'w-10 h-10 rounded-xl bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-xs shrink-0'
      : 'w-10 h-10 rounded-xl bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-xs shrink-0';

  const mobileBadge = document.getElementById('mobile-user-badge');
  mobileBadge.textContent = u.role === 'teacher' ? 'โหมดครู' : `นร. ${u.id}`;
  mobileBadge.className = u.role === 'teacher' ? 'badge badge-info' : 'badge badge-warning';

  applyRoleMenuPermissions();
  document.getElementById('qr-login-banner')?.classList.add('hidden');

  // If logged in as teacher, ensure Firebase student records have persisted the latest teacher advisor assignments
  if (u.role === 'teacher') {
    syncStudentAdvisorsFromTeachers({ persistToFirebase: true }).catch(err =>
      console.warn('Background advisor sync warning:', err)
    );
  }

  if (u.role === 'teacher' && STATE.pendingApproveLeaveKey) {
    const targetKey = STATE.pendingApproveLeaveKey;
    STATE.pendingApproveLeaveKey = null;
    clearApproveQueryParam();
    navigateTo('leaves');
    openLeaveApproveModal(targetKey);
  } else {
    navigateTo(u.role === 'student' ? 'leaves' : 'dashboard');
  }
}

function handleLogout() {
  STATE.currentUser = null;
  STATE.pendingApproveLeaveKey = null;
  clearApproveQueryParam();
  localStorage.removeItem('pr_kidjakan_session');
  document.getElementById('qr-login-banner')?.classList.add('hidden');
  document.getElementById('app-view').classList.add('hidden');
  document.getElementById('login-view').classList.remove('hidden');
  lucide.createIcons();
  showToast('ออกจากระบบเรียบร้อยแล้ว', 'info');
}

// ================= NAVIGATION & HEADER ACTIONS =================

function toggleMobileSidebar() {
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const isClosed = sidebar.classList.contains('-translate-x-full');
  if (isClosed) {
    sidebar.classList.remove('-translate-x-full');
    backdrop.classList.remove('hidden');
  } else {
    sidebar.classList.add('-translate-x-full');
    backdrop.classList.add('hidden');
  }
}

function navigateTo(page) {
  // Enforce student role permission: students can only access 'leaves'
  if (STATE.currentUser?.role === 'student' && page !== 'leaves') {
    page = 'leaves';
  }
  applyRoleMenuPermissions();

  STATE.currentPage = page;
  const pages = ['dashboard', 'students', 'teachers', 'leaves', 'behaviors', 'probations', 'motorcycles'];
  pages.forEach(p => {
    const section = document.getElementById(`view-${p}`);
    if (section) section.classList.toggle('hidden', p !== page);
  });

  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.page === page);
  });

  // Close mobile sidebar if open
  document.getElementById('app-sidebar').classList.add('-translate-x-full');
  document.getElementById('sidebar-backdrop').classList.add('hidden');

  updatePageHeader(page);
  renderNow();
}

function updatePageHeader(page) {
  const titleEl = document.getElementById('page-title');
  const subEl = document.getElementById('page-subtitle');
  const actionsEl = document.getElementById('page-header-actions');
  const isTeacher = STATE.currentUser?.role === 'teacher';

  const meta = {
    dashboard: {
      title: 'หน้าแดชบอร์ดงานกิจการนักเรียน',
      sub: 'ภาพรวมสถิติความประพฤติ การขอออกนอกโรงเรียน และข้อมูลทัณฑ์บน โรงเรียนพนมดงรักวิทยา',
      actions: `
        <button type="button" onclick="openLeaveModal()" class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold flex items-center gap-1.5 shadow-xs">
          <i data-lucide="door-open" class="w-4 h-4"></i>
          <span>ขออนุญาตออกนอกโรงเรียน</span>
        </button>
        ${isTeacher ? `
        <button type="button" onclick="openBehaviorModal()" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold flex items-center gap-1.5 shadow-xs">
          <i data-lucide="camera" class="w-4 h-4"></i>
          <span>บันทึกพฤติกรรมด่วน</span>
        </button>` : ''}
      `
    },
    students: {
      title: 'ฐานข้อมูลนักเรียน',
      sub: 'จัดการรายชื่อนักเรียน นำเข้าไฟล์ CSV คะแนนความประพฤติ และข้อมูลครูที่ปรึกษา/ผู้ปกครอง',
      actions: isTeacher ? `
        <button type="button" onclick="openCSVImportModal()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center gap-1.5 shadow-xs">
          <i data-lucide="file-spreadsheet" class="w-4 h-4"></i>
          <span>นำเข้าไฟล์ CSV</span>
        </button>
        <button type="button" onclick="openStudentModal()" class="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold flex items-center gap-1.5 shadow-xs">
          <i data-lucide="user-plus" class="w-4 h-4"></i>
          <span>เพิ่มข้อมูลนักเรียน</span>
        </button>
      ` : ''
    },
    teachers: {
      title: 'ฐานข้อมูลครูและบุคลากร',
      sub: 'จัดการรายชื่อครูผู้รับผิดชอบงานกิจการนักเรียน นำเข้าไฟล์ CSV และรหัสบัตรประชาชนสำหรับเข้าสู่ระบบ',
      actions: isTeacher ? `
        <button type="button" onclick="openTeacherCSVImportModal()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center gap-1.5 shadow-xs">
          <i data-lucide="file-spreadsheet" class="w-4 h-4"></i>
          <span>นำเข้าไฟล์ CSV</span>
        </button>
        <button type="button" onclick="openTeacherModal()" class="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold flex items-center gap-1.5 shadow-xs">
          <i data-lucide="user-plus" class="w-4 h-4"></i>
          <span>เพิ่มข้อมูลครู</span>
        </button>
      ` : ''
    },
    leaves: {
      title: 'ระบบขออนุญาตออกนอกบริเวณโรงเรียน',
      sub: isTeacher
        ? 'บันทึกใบขออนุญาตออกนอกโรงเรียน ตรวจสอบการรับรองจากผู้ปกครอง และอนุมัติคำขอ'
        : 'ยื่นคำขออนุญาตออกนอกบริเวณโรงเรียน และติดตามสถานะการอนุมัติของคุณ',
      actions: `
        <button type="button" onclick="openLeaveModal()" class="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold flex items-center gap-1.5 shadow-xs">
          <i data-lucide="plus-circle" class="w-4 h-4"></i>
          <span>ยื่นขออนุญาตออกนอกโรงเรียน</span>
        </button>
      `
    },
    behaviors: {
      title: 'ระบบบันทึกพฤติกรรมและรายงานสถิติรายวัน',
      sub: 'ดูพฤติกรรมรายวัน นำเข้าไฟล์ CSV สถิติ สร้างรายงานแผนภูมิสรุปผล และบัญชีรายชื่อนักเรียนที่กระทำผิด',
      actions: isTeacher ? `
        <button type="button" onclick="handleGenerateReportClick()" class="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold flex items-center gap-1.5 shadow-xs">
          <i data-lucide="pie-chart" class="w-4 h-4"></i>
          <span>สร้าง Report & แผนภูมิ</span>
        </button>
        <button type="button" onclick="openBehaviorCSVImportModal()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center gap-1.5 shadow-xs">
          <i data-lucide="file-spreadsheet" class="w-4 h-4"></i>
          <span>นำเข้าไฟล์ CSV</span>
        </button>
        <button type="button" onclick="openBehaviorModal()" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold flex items-center gap-1.5 shadow-xs">
          <i data-lucide="alert-triangle" class="w-4 h-4"></i>
          <span>บันทึกการกระทำผิด + แนบรูป</span>
        </button>
      ` : ''
    },
    probations: {
      title: 'ระบบบันทึกทัณฑ์บนและข้อตกลงผู้ปกครอง',
      sub: 'จัดการประวัติการทำทัณฑ์บน เงื่อนไขการบำเพ็ญประโยชน์ และการติดตามปรับปรุงพฤติกรรม',
      actions: isTeacher ? `
        <button type="button" onclick="openProbationModal()" class="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold flex items-center gap-1.5 shadow-xs">
          <i data-lucide="file-plus" class="w-4 h-4"></i>
          <span>สร้างบันทึกทัณฑ์บน</span>
        </button>
      ` : ''
    },
    motorcycles: {
      title: 'ทะเบียนรถจักรยานยนต์นักเรียน',
      sub: 'จัดการข้อมูลทะเบียนรถจักรยานยนต์ที่นักเรียนขับมาโรงเรียน ตรวจสอบใบขับขี่ สติกเกอร์อนุญาต และสภาพรถ',
      actions: isTeacher ? `
        <button type="button" onclick="openMotorcycleCSVImportModal()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center gap-1.5 shadow-xs">
          <i data-lucide="file-spreadsheet" class="w-4 h-4"></i>
          <span>นำเข้าไฟล์ CSV</span>
        </button>
        <button type="button" onclick="openMotorcycleModal()" class="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold flex items-center gap-1.5 shadow-xs">
          <i data-lucide="bike" class="w-4 h-4"></i>
          <span>ลงทะเบียนรถจักรยานยนต์</span>
        </button>
      ` : ''
    }
  };

  const current = meta[page] || meta.dashboard;
  titleEl.textContent = current.title;
  subEl.textContent = current.sub;
  actionsEl.innerHTML = current.actions;
  lucide.createIcons();
}

// ================= RENDER VIEWS =================

// ================= PERFORMANCE HELPERS (smooth rendering) =================

const thCollator = new Intl.Collator('th'); // far faster than localeCompare(..., 'th') in sorts
let DATA_LOADED = false;
let renderRafId = 0;

const STUDENT_PAGE_SIZE = 50;
let studentVisibleLimit = STUDENT_PAGE_SIZE;
let studentFilterSig = '';

function updateNavBadge() {
  const badge = document.getElementById('nav-leave-badge');
  if (!badge) return;
  const isStudent = STATE.currentUser?.role === 'student';
  const myId = String(STATE.currentUser?.id || '').trim();
  const pending = Object.values(STATE.leaves).filter(l => {
    if (l.status !== 'รออนุมัติ') return false;
    if (isStudent) return String(l.studentId || '').trim() === myId;
    return true;
  }).length;
  if (pending > 0) {
    badge.textContent = pending;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

// Only the page the user is looking at is rendered (hidden pages cost nothing)
function performRender() {
  renderRafId = 0;
  updateNavBadge();
  const renderers = {
    dashboard: renderDashboardView,
    students: renderStudentsView,
    teachers: renderTeachersView,
    leaves: renderLeavesView,
    behaviors: renderBehaviorsView,
    probations: renderProbationsView,
    motorcycles: renderMotorcyclesView
  };
  (renderers[STATE.currentPage] || renderDashboardView)();

  // Live-refresh open QR / Approval modals & QR login banner when Firebase updates in real time
  if (STATE.activeQrLeaveKey && document.getElementById('modal-leave-qr')?.open) {
    renderLeaveQrModalContent(STATE.activeQrLeaveKey, false);
  }
  if (STATE.activeApproveLeaveKey && document.getElementById('modal-leave-approve')?.open) {
    renderLeaveApproveModalContent(STATE.activeApproveLeaveKey);
  }
  if (STATE.pendingApproveLeaveKey && !STATE.currentUser) {
    renderQrLoginBanner();
  }

  (window.__lucideNow || lucide.createIcons)();
}

// Coalesces many data changes (realtime events, CRUD, polling) into ONE render per frame
function renderAllViews() {
  if (renderRafId) return;
  renderRafId = requestAnimationFrame(performRender);
}

// Immediate render (page switching) so the user never sees an empty view
function renderNow() {
  if (renderRafId) {
    cancelAnimationFrame(renderRafId);
    renderRafId = 0;
  }
  performRender();
}

let debouncedRenderTimer = 0;
function debouncedRender() {
  clearTimeout(debouncedRenderTimer);
  debouncedRenderTimer = setTimeout(renderNow, 180);
}

// Cloudinary on-the-fly optimisation: small, auto-format thumbnails instead of full photos
function thumbUrl(url, width = 640) {
  const u = String(url || '');
  if (u.includes('res.cloudinary.com') && u.includes('/upload/') && !u.includes('/upload/f_auto')) {
    return u.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`);
  }
  return u;
}

function buildStudentFooter(shown, total) {
  if (total <= STUDENT_PAGE_SIZE) {
    return `<tr><td colspan="9" class="table-footer">แสดงทั้งหมด ${total} คน</td></tr>`;
  }
  const more = shown < total
    ? `<button type="button" onclick="showMoreStudents()" class="load-more-btn">แสดงเพิ่มอีก ${Math.min(STUDENT_PAGE_SIZE, total - shown)} คน</button>`
    : '';
  return `<tr><td colspan="9" class="table-footer"><span>แสดง ${shown} จาก ${total} คน</span>${more}</td></tr>`;
}

function showMoreStudents() {
  studentVisibleLimit += STUDENT_PAGE_SIZE;
  renderNow();
}

function renderDashboardView() {
  const studentsList = Object.values(STATE.students);
  const leavesList = Object.values(STATE.leaves);
  const behaviorsList = Object.values(STATE.behaviors);
  const probationsList = Object.values(STATE.probations);

  const pendingLeaves = leavesList.filter(l => l.status === 'รออนุมัติ').length;

  document.getElementById('stat-total-students').textContent = studentsList.length;
  document.getElementById('stat-total-leaves').textContent = leavesList.length;
  document.getElementById('stat-pending-leaves').textContent = `รออนุมัติ ${pendingLeaves} รายการ`;
  document.getElementById('stat-total-behaviors').textContent = behaviorsList.length;
  document.getElementById('stat-total-probations').textContent = probationsList.length;

  // Nav badge for pending leaves
  const navBadge = document.getElementById('nav-leave-badge');
  if (pendingLeaves > 0) {
    navBadge.textContent = pendingLeaves;
    navBadge.classList.remove('hidden');
  } else {
    navBadge.classList.add('hidden');
  }

  // Student personal banner if logged in as student
  const selfCard = document.getElementById('student-self-card');
  if (STATE.currentUser?.role === 'student') {
    const myStudent = Object.values(STATE.students).find(s => s.studentId === STATE.currentUser.id);
    if (myStudent) {
      selfCard.classList.remove('hidden');
      selfCard.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span class="text-xs uppercase tracking-wider text-amber-300 font-semibold">ข้อมูลประจำตัวนักเรียน</span>
            <h3 class="text-xl font-bold mt-0.5">${escapeHtml(myStudent.name)} (รหัส ${escapeHtml(myStudent.studentId)})</h3>
            <p class="text-sm text-blue-100 mt-1">ระดับชั้น ${escapeHtml(myStudent.grade)}/${escapeHtml(myStudent.room)} • ผู้ปกครอง: ${escapeHtml(myStudent.parentName)} (${escapeHtml(myStudent.parentPhone)})</p>
          </div>
          <div class="bg-white/15 backdrop-blur px-5 py-3 rounded-2xl border border-white/20 text-center">
            <div class="text-xs text-blue-100">คะแนนความประพฤติคงเหลือ</div>
            <div class="text-3xl font-extrabold text-amber-300">${myStudent.score ?? 100} <span class="text-sm font-normal text-white">/ 100</span></div>
          </div>
        </div>
      `;
    }
  } else {
    selfCard.classList.add('hidden');
  }

  // Behavior Breakdown Bars
  const categories = [
    { key: 'หนีเรียน', label: 'หนีเรียน / ออกนอกห้องเรียน', color: 'bg-amber-500' },
    { key: 'สูบบุหรี่', label: 'สูบบุหรี่ / บุหรี่ไฟฟ้า', color: 'bg-orange-500' },
    { key: 'ดื่มน้ำกระท่อม', label: 'ดื่มน้ำกระท่อม / ของมึนเมา', color: 'bg-emerald-600' },
    { key: 'เสพยาบ้า', label: 'เสพยาบ้า / ยาเสพติดให้โทษ', color: 'bg-rose-600' },
    { key: 'ทะเลาะวิวาท', label: 'ทะเลาะวิวาท', color: 'bg-purple-600' },
    { key: 'ระเบียบการแต่งกาย', label: 'ผิดระเบียบการแต่งกาย', color: 'bg-blue-600' }
  ];

  const totalB = Math.max(behaviorsList.length, 1);
  const barsContainer = document.getElementById('dashboard-behavior-bars');
  barsContainer.innerHTML = categories.map(cat => {
    const count = behaviorsList.filter(b => b.category === cat.key).length;
    const pct = Math.round((count / totalB) * 100);
    return `
      <div>
        <div class="flex justify-between text-xs font-semibold mb-1">
          <span class="text-slate-700">${cat.label}</span>
          <span class="text-slate-900">${count} ครั้ง (${pct}%)</span>
        </div>
        <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div class="${cat.color} h-full rounded-full transition-all duration-300" style="width: ${Math.max(pct, count > 0 ? 8 : 0)}%"></div>
        </div>
      </div>
    `;
  }).join('');

  // Recent Leave Requests
  const recentLeavesEl = document.getElementById('dashboard-recent-leaves');
  const sortedLeaves = Object.entries(STATE.leaves).reverse().slice(0, 4);
  if (sortedLeaves.length === 0) {
    recentLeavesEl.innerHTML = `<p class="text-sm text-slate-400 py-6 text-center">ยังไม่มีรายการขอออกนอกโรงเรียน</p>`;
  } else {
    recentLeavesEl.innerHTML = sortedLeaves.map(([, l]) => `
      <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-3">
        <div class="overflow-hidden">
          <div class="font-semibold text-sm text-slate-900 truncate">${escapeHtml(l.studentName)} <span class="text-xs text-slate-500">(${escapeHtml(l.studentClass || '')})</span></div>
          <div class="text-xs text-slate-500 truncate">${escapeHtml(l.reason)}</div>
          <div class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(l.date)} • เวลา ${escapeHtml(l.timeOut)} น.</div>
        </div>
        <span class="badge ${getLeaveBadgeClass(l.status)}">${escapeHtml(l.status)}</span>
      </div>
    `).join('');
  }

  // Recent Behaviors with image preview
  const recentBehaviorsEl = document.getElementById('dashboard-recent-behaviors');
  const sortedBehaviors = Object.entries(STATE.behaviors).reverse().slice(0, 3);
  if (sortedBehaviors.length === 0) {
    recentBehaviorsEl.innerHTML = `<p class="text-sm text-slate-400 py-6 text-center col-span-3">ยังไม่มีรายการบันทึกพฤติกรรม</p>`;
  } else {
    recentBehaviorsEl.innerHTML = sortedBehaviors.map(([, b]) => `
      <div class="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50/50 flex flex-col justify-between">
        <div>
          ${b.imageUrl ? `
            <div class="h-40 bg-slate-900 relative group cursor-pointer overflow-hidden" onclick="openImageLightbox('${escapeHtml(b.imageUrl)}', '${escapeHtml(b.studentName)} - ${escapeHtml(b.category)}')">
              <img loading="lazy" decoding="async" src="${escapeHtml(thumbUrl(b.imageUrl, 640))}" alt="หลักฐาน" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
              <span class="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/70 text-white text-[11px] font-semibold">ดูรูปขยาย</span>
            </div>
          ` : `
            <div class="h-40 bg-slate-100 flex flex-col items-center justify-center text-slate-400 text-xs">
              <i data-lucide="image-off" class="w-7 h-7 mb-1"></i>
              <span>ไม่มีรูปถ่ายแนบ</span>
            </div>
          `}
          <div class="p-4">
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <span class="badge ${getBehaviorBadgeClass(b.category)}">${escapeHtml(b.category)}</span>
              <span class="text-xs font-bold text-rose-600">-${b.points} คะแนน</span>
            </div>
            <h4 class="font-bold text-sm text-slate-900">${escapeHtml(b.studentName)} <span class="text-xs font-normal text-slate-500">(${escapeHtml(b.studentClass || '')})</span></h4>
            <p class="text-xs text-slate-600 mt-1 line-clamp-2">${escapeHtml(b.detail)}</p>
          </div>
        </div>
        <div class="px-4 py-2.5 bg-white border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span>📍 ${escapeHtml(b.location)}</span>
          <span>${escapeHtml(b.date)}</span>
        </div>
      </div>
    `).join('');
  }
}

// 2. RENDER STUDENTS TABLE
function renderStudentsView() {
  const search = (document.getElementById('student-search')?.value || '').toLowerCase().trim();
  const gradeFilter = document.getElementById('student-grade-filter')?.value || '';
  const roomFilterEl = document.getElementById('student-room-filter');
  const currentRoomFilter = roomFilterEl?.value || '';
  const isTeacher = STATE.currentUser?.role === 'teacher';

  // Dynamically populate available rooms based on all students (or filtered grade)
  if (roomFilterEl) {
    const classSet = new Set();
    Object.values(STATE.students).forEach(s => {
      if (!gradeFilter || s.grade === gradeFilter) {
        if (s.grade && s.room) classSet.add(`${s.grade}/${s.room}`);
      }
    });
    const sortedClasses = Array.from(classSet).sort((a, b) => a.localeCompare(b, 'th'));
    roomFilterEl.innerHTML = `<option value="">ทุกห้องเรียน (${sortedClasses.length} ห้อง)</option>` +
      sortedClasses.map(c => `<option value="${escapeHtml(c)}" ${c === currentRoomFilter ? 'selected' : ''}>ห้อง ${escapeHtml(c)}</option>`).join('');
  }

  const activeRoomFilter = roomFilterEl?.value || '';

  const entries = Object.entries(STATE.students).filter(([, s]) => {
    const fullClass = `${s.grade || ''}/${s.room || ''}`;
    const matchGrade = !gradeFilter || s.grade === gradeFilter;
    const matchRoom = !activeRoomFilter || fullClass === activeRoomFilter;
    const matchSearch =
      !search ||
      String(s.studentId).toLowerCase().includes(search) ||
      String(s.name).toLowerCase().includes(search) ||
      String(s.advisor || '').toLowerCase().includes(search) ||
      String(s.parentName || '').toLowerCase().includes(search) ||
      fullClass.toLowerCase().includes(search);
    return matchGrade && matchRoom && matchSearch;
  });

  // Sort by grade, room, and number (เลขที่)
  entries.sort(([, a], [, b]) => {
    const classA = `${a.grade || ''}/${a.room || ''}`;
    const classB = `${b.grade || ''}/${b.room || ''}`;
    if (classA !== classB) return thCollator.compare(classA, classB);
    const numA = Number(a.number || 9999);
    const numB = Number(b.number || 9999);
    if (numA !== numB) return numA - numB;
    return thCollator.compare(String(a.studentId || ''), String(b.studentId || ''));
  });

  const tbody = document.getElementById('students-table-body');
  if (entries.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" class="text-center py-8 text-slate-400">ไม่พบข้อมูลนักเรียนที่ค้นหา</td></tr>`;
    return;
  }

  const filterSig = `${search}|${gradeFilter}|${activeRoomFilter}`;
  if (filterSig !== studentFilterSig) {
    studentFilterSig = filterSig;
    studentVisibleLimit = STUDENT_PAGE_SIZE;
  }
  const totalEntries = entries.length;
  const visibleEntries = entries.slice(0, studentVisibleLimit);

  tbody.innerHTML = visibleEntries.map(([key, s]) => {
    const score = Number(s.score ?? 100);
    const scoreColor = score >= 80 ? 'text-emerald-600' : score >= 60 ? 'text-amber-600' : 'text-rose-600';
    const statusBadge =
      s.status === 'ทัณฑ์บน'
        ? 'badge-danger'
        : s.status === 'เฝ้าระวัง'
        ? 'badge-warning'
        : 'badge-success';

    return `
      <tr>
        <td class="text-center font-semibold text-slate-600">${escapeHtml(s.number || '-')}</td>
        <td class="font-mono font-bold text-blue-900">${escapeHtml(s.studentId)}</td>
        <td class="font-semibold text-slate-900">${escapeHtml(s.name)}</td>
        <td><span class="badge badge-neutral">${escapeHtml(s.grade)}${s.room ? '/' + escapeHtml(s.room) : ''}</span></td>
        <td class="text-xs text-slate-700 max-w-[200px]">${escapeHtml(s.advisor || '-')}</td>
        <td>
          <div class="text-sm text-slate-800">${escapeHtml(s.parentName || '-')}</div>
          <div class="text-xs text-slate-500">${escapeHtml(s.parentPhone || '')}</div>
        </td>
        <td>
          <span class="font-bold text-base ${scoreColor}">${score}</span>
          <span class="text-xs text-slate-400">/ 100</span>
        </td>
        <td><span class="badge ${statusBadge}">${escapeHtml(s.status || 'ปกติ')}</span></td>
        <td class="text-right">
          ${isTeacher ? `
            <div class="inline-flex items-center gap-1">
              <button type="button" onclick="openStudentModal('${key}')" class="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50" title="แก้ไข">
                <i data-lucide="edit-3" class="w-4 h-4"></i>
              </button>
              <button type="button" onclick="deleteStudent('${key}')" class="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50" title="ลบ">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          ` : `<span class="text-xs text-slate-400">ดูข้อมูล</span>`}
        </td>
      </tr>
    `;
  }).join('') + buildStudentFooter(visibleEntries.length, totalEntries);
  lucide.createIcons();
}

// 3. RENDER TEACHERS TABLE
function renderTeachersView() {
  const search = (document.getElementById('teacher-search')?.value || '').toLowerCase().trim();
  const isTeacher = STATE.currentUser?.role === 'teacher';

  const entries = Object.entries(STATE.teachers).filter(([, t]) => {
    return (
      !search ||
      String(t.name).toLowerCase().includes(search) ||
      String(t.citizenId || '').toLowerCase().includes(search) ||
      String(t.position || '').toLowerCase().includes(search) ||
      String(t.department || '').toLowerCase().includes(search)
    );
  });

  entries.sort(([, a], [, b]) => thCollator.compare(String(a.name || ''), String(b.name || '')));

  const tbody = document.getElementById('teachers-table-body');
  if (entries.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-8 text-slate-400">ไม่พบข้อมูลครูที่ค้นหา</td></tr>`;
    return;
  }

  tbody.innerHTML = entries.map(([key, t]) => {
    // Mask citizen ID for student role for privacy, show full for teachers
    const cid = String(t.citizenId || '');
    const displayCid = isTeacher ? cid : cid.replace(/^(\d{3})\d+(\d{3})$/, '$1-xxxx-xxx-$2');

    return `
      <tr>
        <td class="font-semibold text-slate-900">${escapeHtml(t.name)}</td>
        <td><span class="font-mono text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800">${escapeHtml(displayCid)}</span></td>
        <td><span class="badge badge-info">${escapeHtml(t.position || '-')}</span></td>
        <td class="text-slate-600 text-sm">${escapeHtml(t.department || '-')}</td>
        <td class="text-slate-600 text-sm">${escapeHtml(t.phone || '-')}</td>
        <td class="text-right">
          ${isTeacher ? `
            <div class="inline-flex items-center gap-1">
              <button type="button" onclick="openTeacherModal('${key}')" class="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50" title="แก้ไข">
                <i data-lucide="edit-3" class="w-4 h-4"></i>
              </button>
              <button type="button" onclick="deleteTeacher('${key}')" class="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50" title="ลบ">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          ` : `<span class="text-xs text-slate-400">-</span>`}
        </td>
      </tr>
    `;
  }).join('') + `<tr><td colspan="6" class="table-footer">แสดงทั้งหมด ${entries.length} ท่าน</td></tr>`;
  lucide.createIcons();
}

// 4. RENDER LEAVE PERMISSIONS
function renderLeavesView() {
  const searchEl = document.getElementById('leave-search');
  const search = (searchEl?.value || '').toLowerCase().trim();
  const statusFilter = document.getElementById('leave-status-filter')?.value || '';
  const isTeacher = STATE.currentUser?.role === 'teacher';
  const myStudentId = String(STATE.currentUser?.id || '').trim();

  if (searchEl) {
    searchEl.placeholder = isTeacher
      ? 'ค้นหาชื่อนักเรียน, รหัสนักเรียน, เหตุผล...'
      : 'ค้นหาเหตุผล หรือวันที่ขออนุญาต...';
  }

  const entries = Object.entries(STATE.leaves)
    .reverse()
    .filter(([, l]) => {
      if (!isTeacher && String(l.studentId || '').trim() !== myStudentId) return false;
      const matchStatus = !statusFilter || l.status === statusFilter;
      const matchSearch =
        !search ||
        String(l.studentName).toLowerCase().includes(search) ||
        String(l.studentId).toLowerCase().includes(search) ||
        String(l.date || '').toLowerCase().includes(search) ||
        String(l.reason).toLowerCase().includes(search);
      return matchStatus && matchSearch;
    });

  const tbody = document.getElementById('leaves-table-body');
  if (entries.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-8 text-slate-400">ไม่พบรายการขออนุญาตออกนอกบริเวณโรงเรียน</td></tr>`;
    return;
  }

  tbody.innerHTML = entries.map(([key, l]) => `
    <tr>
      <td>
        <div class="font-semibold text-slate-900">${escapeHtml(l.date)}</div>
        <div class="text-xs text-slate-500">เวลา ${escapeHtml(l.timeOut)}${l.timeIn ? ` - ${escapeHtml(l.timeIn)}` : ''} น.</div>
      </td>
      <td>
        <div class="font-semibold text-slate-900">${escapeHtml(l.studentName)}</div>
        <div class="text-xs text-slate-500">รหัส ${escapeHtml(l.studentId)} • ชั้น ${escapeHtml(l.studentClass || '-')}</div>
      </td>
      <td class="max-w-xs">
        <p class="text-sm text-slate-800">${escapeHtml(l.reason)}</p>
      </td>
      <td>
        <div class="text-sm text-slate-800">${escapeHtml(l.parentName)}</div>
        <div class="text-xs text-slate-500">${escapeHtml(l.parentPhone)}</div>
      </td>
      <td>
        <span class="badge ${getLeaveBadgeClass(l.status)}">${escapeHtml(l.status)}</span>
        ${l.approvedBy && l.approvedBy !== '-' ? `<div class="text-[11px] text-slate-400 mt-0.5">โดย ${escapeHtml(l.approvedBy)}</div>` : ''}
      </td>
      <td class="text-right">
        ${isTeacher ? `
          <div class="inline-flex items-center gap-1">
            <button type="button" onclick="openLeaveQrModal('${key}')" class="p-1.5 rounded-lg text-blue-700 hover:bg-blue-50" title="แสดง QR Code">
              <i data-lucide="qr-code" class="w-4 h-4"></i>
            </button>
            <button type="button" onclick="updateLeaveStatus('${key}', 'อนุมัติแล้ว')" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold" title="อนุมัติ">
              อนุมัติ
            </button>
            <button type="button" onclick="updateLeaveStatus('${key}', 'ไม่อนุมัติ')" class="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold" title="ไม่อนุมัติ">
              ไม่อนุมัติ
            </button>
            <button type="button" onclick="deleteLeave('${key}')" class="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50" title="ลบ">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        ` : `
          <button type="button" onclick="openLeaveQrModal('${key}')"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-semibold transition">
            <i data-lucide="qr-code" class="w-4 h-4"></i>
            <span>QR Code ให้ครูสแกน</span>
          </button>
        `}
      </td>
    </tr>
  `).join('');
  lucide.createIcons();
}

// 5. RENDER BEHAVIORS GRID & DAILY REPORT
const THAI_MONTHS_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const THAI_MONTHS_FULL = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
const THAI_DAYS_FULL = ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์'];

const CATEGORY_CHART_COLORS = {
  'หนีเรียน': '#2563eb',
  'สูบบุหรี่': '#f97316',
  'ดื่มน้ำกระท่อม': '#059669',
  'เสพยาบ้า': '#dc2626',
  'ทะเลาะวิวาท': '#9333ea',
  'ระเบียบการแต่งกาย': '#0ea5e9',
  'อื่นๆ': '#64748b'
};

function formatThaiDateFull(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || '-';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const dayName = THAI_DAYS_FULL[dt.getDay()] || '';
  const monthName = THAI_MONTHS_FULL[m - 1] || '';
  return `${dayName}ที่ ${d} ${monthName} พ.ศ. ${y + 543}`;
}

function formatThaiDateShort(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || '-';
  const [y, m, d] = isoDate.split('-').map(Number);
  return `${d} ${THAI_MONTHS_SHORT[m - 1] || ''} ${(y + 543) % 100}`;
}

function getRecordedBehaviorDatesMap() {
  const countsByDate = {};
  Object.values(STATE.behaviors).forEach(b => {
    const d = String(b?.date || '').trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
      countsByDate[d] = (countsByDate[d] || 0) + 1;
    }
  });
  return Object.entries(countsByDate).sort(([a], [b]) => b.localeCompare(a));
}

function extractGradeFromStudentClass(studentClass) {
  const raw = String(studentClass || '').trim();
  if (!raw || raw === '-') return '';
  return raw.split('/')[0].trim();
}

function switchBehaviorSubView(mode) {
  STATE.behaviorSubView = mode === 'report' ? 'report' : 'list';
  const listEl = document.getElementById('behavior-list-subview');
  const reportEl = document.getElementById('behavior-report-subview');
  const tabList = document.getElementById('tab-behavior-list');
  const tabReport = document.getElementById('tab-behavior-report');

  if (listEl) listEl.classList.toggle('hidden', STATE.behaviorSubView !== 'list');
  if (reportEl) reportEl.classList.toggle('hidden', STATE.behaviorSubView !== 'report');

  if (tabList && tabReport) {
    if (STATE.behaviorSubView === 'list') {
      tabList.className = 'px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition bg-blue-700 text-white shadow-xs';
      tabReport.className = 'px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition text-slate-600 hover:bg-slate-100';
    } else {
      tabReport.className = 'px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition bg-blue-700 text-white shadow-xs';
      tabList.className = 'px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition text-slate-600 hover:bg-slate-100';
    }
  }

  renderBehaviorsView();
}

function stepBehaviorFilterDate(deltaDays) {
  const input = document.getElementById('behavior-date-filter');
  if (!input) return;
  let baseStr = input.value;
  if (!baseStr) {
    const recorded = getRecordedBehaviorDatesMap();
    baseStr = recorded.length > 0 ? recorded[0][0] : new Date().toISOString().slice(0, 10);
  }
  const [y, m, d] = baseStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  const nextIso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  input.value = nextIso;
  renderBehaviorsView();
}

function setBehaviorDatePreset(preset) {
  const input = document.getElementById('behavior-date-filter');
  if (!input) return;
  if (preset === 'today') {
    input.value = new Date().toISOString().slice(0, 10);
  } else if (preset === 'latest') {
    const recorded = getRecordedBehaviorDatesMap();
    input.value = recorded.length > 0 ? recorded[0][0] : new Date().toISOString().slice(0, 10);
  } else {
    input.value = '';
  }
  renderBehaviorsView();
}

function onBehaviorDateInputChange() {
  renderBehaviorsView();
}

function onBehaviorRecordedDatePick(dateVal) {
  const input = document.getElementById('behavior-date-filter');
  if (input) {
    input.value = dateVal || '';
  }
  renderBehaviorsView();
}

function openReportFromCurrentBehaviorFilter() {
  if (STATE.currentPage !== 'behaviors') {
    navigateTo('behaviors');
  }
  const listDate = document.getElementById('behavior-date-filter')?.value || '';
  const listGrade = document.getElementById('behavior-grade-filter')?.value || '';
  const listType = document.getElementById('behavior-type-filter')?.value || '';

  const periodModeEl = document.getElementById('report-period-mode');
  const singleDateEl = document.getElementById('report-single-date');
  const gradeEl = document.getElementById('report-grade-filter');
  const typeEl = document.getElementById('report-type-filter');

  if (listDate) {
    if (periodModeEl) periodModeEl.value = 'daily';
    if (singleDateEl) singleDateEl.value = listDate;
  } else {
    const recorded = getRecordedBehaviorDatesMap();
    if (periodModeEl && !singleDateEl?.value) {
      periodModeEl.value = recorded.length > 0 ? 'daily' : 'all';
      if (singleDateEl && recorded.length > 0) singleDateEl.value = recorded[0][0];
    }
  }
  if (gradeEl) gradeEl.value = listGrade;
  if (typeEl) typeEl.value = listType;

  onReportPeriodModeChange(false);
  switchBehaviorSubView('report');
}

function handleGenerateReportClick() {
  // If user is currently on the daily list tab, copy its filters to the report first;
  // If user is ALREADY on the report tab, preserve the filters they already selected on the report tab!
  if (STATE.behaviorSubView !== 'report') {
    openReportFromCurrentBehaviorFilter();
  } else {
    renderBehaviorReportView();
  }
  openBehaviorReportPreviewModal();
}

function openBehaviorReportPreviewModal() {
  const sourceEl = document.getElementById('behavior-printable-report');
  const targetBody = document.getElementById('modal-behavior-report-doc-body');
  const subTitleEl = document.getElementById('report-modal-subtitle');
  if (!sourceEl || !targetBody) return;

  const { list, periodLabel } = getFilteredReportBehaviors();
  if (subTitleEl) {
    subTitleEl.textContent = `${periodLabel} • รวม ${list.length} รายการ`;
  }

  // Clone rendered report document into the preview modal (removing duplicate IDs inside clone)
  const clone = sourceEl.cloneNode(true);
  clone.removeAttribute('id');
  clone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
  targetBody.innerHTML = '';
  targetBody.appendChild(clone);

  openModal('modal-behavior-report-doc');
  lucide.createIcons();
}

function populateBehaviorRecordedDateDropdowns() {
  const recorded = getRecordedBehaviorDatesMap();
  const listPick = document.getElementById('behavior-recorded-dates');
  const currentListDate = document.getElementById('behavior-date-filter')?.value || '';

  if (listPick) {
    listPick.innerHTML =
      `<option value="">📅 วันที่มีบันทึกในระบบ (${recorded.length} วัน)...</option>` +
      recorded
        .map(
          ([d, cnt]) =>
            `<option value="${escapeHtml(d)}" ${d === currentListDate ? 'selected' : ''}>${escapeHtml(formatThaiDateShort(d))} (${cnt} รายการ)</option>`
        )
        .join('');
  }

  const reportPick = document.getElementById('report-quick-recorded-date');
  const currentReportDate = document.getElementById('report-single-date')?.value || '';
  if (reportPick) {
    reportPick.innerHTML =
      `<option value="">⚡ เลือกด่วนจากวันที่มีบันทึก (${recorded.length} วัน)...</option>` +
      recorded
        .map(
          ([d, cnt]) =>
            `<option value="${escapeHtml(d)}" ${d === currentReportDate ? 'selected' : ''}>${escapeHtml(formatThaiDateFull(d))} (${cnt} รายการ)</option>`
        )
        .join('');
  }
}

function renderBehaviorsView() {
  populateBehaviorRecordedDateDropdowns();

  if (STATE.behaviorSubView === 'report') {
    renderBehaviorReportView();
    return;
  }

  const search = (document.getElementById('behavior-search')?.value || '').toLowerCase().trim();
  const dateFilter = document.getElementById('behavior-date-filter')?.value || '';
  const gradeFilter = document.getElementById('behavior-grade-filter')?.value || '';
  const typeFilter = document.getElementById('behavior-type-filter')?.value || '';
  const isTeacher = STATE.currentUser?.role === 'teacher';

  const entries = Object.entries(STATE.behaviors)
    .reverse()
    .filter(([, b]) => {
      if (!b) return false;
      const matchDate = !dateFilter || String(b.date || '') === dateFilter;
      const matchGrade = !gradeFilter || extractGradeFromStudentClass(b.studentClass) === gradeFilter;
      const matchType = !typeFilter || b.category === typeFilter;
      const matchSearch =
        !search ||
        String(b.studentName).toLowerCase().includes(search) ||
        String(b.studentId).toLowerCase().includes(search) ||
        String(b.studentClass || '').toLowerCase().includes(search) ||
        String(b.location).toLowerCase().includes(search) ||
        String(b.detail).toLowerCase().includes(search);
      return matchDate && matchGrade && matchType && matchSearch;
    });

  // Render Daily Summary Strip
  const summaryEl = document.getElementById('behavior-daily-summary');
  if (summaryEl) {
    const uniqueStudents = new Set(
      entries.map(([, b]) => (b.studentId && b.studentId !== '-' ? b.studentId : b.studentName))
    ).size;
    const totalPoints = entries.reduce((acc, [, b]) => acc + Number(b.points || 0), 0);
    const dateLabel = dateFilter ? `ประจำ${formatThaiDateFull(dateFilter)}` : 'แสดงข้อมูลรวมทุกวันในระบบ';

    summaryEl.innerHTML = `
      <div class="space-y-1">
        <div class="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
          <i data-lucide="calendar-check-2" class="w-4 h-4"></i>
          <span>${escapeHtml(dateLabel)}</span>
        </div>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span>การกระทำผิด <strong class="text-amber-300 text-base">${entries.length}</strong> ครั้ง</span>
          <span class="text-white/40">•</span>
          <span>นักเรียน <strong class="text-sky-300 text-base">${uniqueStudents}</strong> คน</span>
          <span class="text-white/40">•</span>
          <span>หักคะแนนรวม <strong class="text-rose-300 text-base">-${totalPoints}</strong> คะแนน</span>
        </div>
      </div>
      <button type="button" onclick="openReportFromCurrentBehaviorFilter()"
        class="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 transition">
        <i data-lucide="bar-chart-3" class="w-4 h-4 text-amber-300"></i>
        <span>ดูแผนภูมิ & รายชื่อ Report ของชุดนี้ →</span>
      </button>
    `;
  }

  const grid = document.getElementById('behaviors-grid');
  if (entries.length === 0) {
    const emptyHint = dateFilter ? `ไม่มีรายการบันทึกพฤติกรรมใน${formatThaiDateFull(dateFilter)}` : 'ไม่พบรายการบันทึกพฤติกรรมตามเงื่อนไขที่ค้นหา';
    grid.innerHTML = `<div class="col-span-2 bg-white p-10 rounded-2xl border border-slate-200 text-center text-slate-400">${escapeHtml(emptyHint)}</div>`;
    lucide.createIcons();
    return;
  }

  grid.innerHTML = entries.map(([key, b]) => `
    <div class="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col justify-between">
      <div>
        <div class="p-4 border-b border-slate-100 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="badge ${getBehaviorBadgeClass(b.category)}">${escapeHtml(b.category)}</span>
            <span class="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full">หัก ${b.points} คะแนน</span>
          </div>
          <span class="text-xs font-medium text-slate-500">${escapeHtml(formatThaiDateShort(b.date))}</span>
        </div>

        <div class="p-4 grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div class="${b.imageUrl ? 'sm:col-span-7' : 'sm:col-span-12'} space-y-2">
            <div>
              <h4 class="font-bold text-slate-900 text-base">${escapeHtml(b.studentName)}</h4>
              <p class="text-xs text-slate-500">รหัสนักเรียน ${escapeHtml(b.studentId)} • ชั้น ${escapeHtml(b.studentClass || '-')}</p>
            </div>
            <p class="text-sm text-slate-700 leading-relaxed">${escapeHtml(b.detail)}</p>
            <div class="text-xs text-slate-500 pt-1 space-y-0.5">
              <div>📍 <strong>สถานที่/วิชา:</strong> ${escapeHtml(b.location)}</div>
              <div>✍️ <strong>ผู้บันทึก:</strong> ${escapeHtml(b.recordedBy || 'ครูเวรฝ่ายปกครอง')}</div>
            </div>
          </div>

          ${b.imageUrl ? `
            <div class="sm:col-span-5">
              <div class="h-36 sm:h-full min-h-[9rem] rounded-xl overflow-hidden bg-slate-900 relative group cursor-pointer border border-slate-200"
                onclick="openImageLightbox('${escapeHtml(b.imageUrl)}', '${escapeHtml(b.studentName)} - ${escapeHtml(b.category)}')">
                <img loading="lazy" decoding="async" src="${escapeHtml(thumbUrl(b.imageUrl, 640))}" alt="หลักฐานการกระทำผิด" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-2.5">
                  <span class="text-[11px] text-white font-semibold flex items-center gap-1">
                    <i data-lucide="zoom-in" class="w-3.5 h-3.5"></i> คลิกดูรูปหลักฐาน
                  </span>
                </div>
              </div>
            </div>
          ` : ''}
        </div>
      </div>

      ${isTeacher ? `
        <div class="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <button type="button" onclick="prefillProbationFromBehavior('${escapeHtml(b.studentId)}', '${escapeHtml(b.category)}: ${escapeHtml(b.detail)}')"
            class="text-xs font-semibold text-purple-700 hover:underline flex items-center gap-1">
            <i data-lucide="file-warning" class="w-3.5 h-3.5"></i>
            <span>ส่งต่อทำทัณฑ์บน</span>
          </button>
          <button type="button" onclick="deleteBehavior('${key}')" class="text-xs font-semibold text-rose-600 hover:underline flex items-center gap-1">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            <span>ลบรายการ</span>
          </button>
        </div>
      ` : ''}
    </div>
  `).join('');
  lucide.createIcons();
}

// ================= BEHAVIOR REPORT (CHARTS + OFFENDING STUDENTS LIST) =================

function ensureReportDateInputsInitialized() {
  const recorded = getRecordedBehaviorDatesMap();
  const latestDate = recorded.length > 0 ? recorded[0][0] : new Date().toISOString().slice(0, 10);
  const earliestDate = recorded.length > 0 ? recorded[recorded.length - 1][0] : latestDate;

  const singleEl = document.getElementById('report-single-date');
  const startEl = document.getElementById('report-start-date');
  const endEl = document.getElementById('report-end-date');
  const monthEl = document.getElementById('report-month');

  if (singleEl && !singleEl.value) singleEl.value = latestDate;
  if (startEl && !startEl.value) startEl.value = earliestDate;
  if (endEl && !endEl.value) endEl.value = latestDate;
  if (monthEl && !monthEl.value) monthEl.value = latestDate.slice(0, 7);
}

function onReportPeriodModeChange(shouldRender = true) {
  ensureReportDateInputsInitialized();
  const mode = document.getElementById('report-period-mode')?.value || 'daily';
  document.getElementById('report-date-daily-wrap')?.classList.toggle('hidden', mode !== 'daily');
  document.getElementById('report-date-range-wrap')?.classList.toggle('hidden', mode !== 'range');
  document.getElementById('report-date-month-wrap')?.classList.toggle('hidden', mode !== 'monthly');
  if (shouldRender) renderBehaviorReportView();
}

function onReportQuickDatePick(dateVal) {
  if (!dateVal) return;
  const modeEl = document.getElementById('report-period-mode');
  const singleEl = document.getElementById('report-single-date');
  if (modeEl) modeEl.value = 'daily';
  if (singleEl) singleEl.value = dateVal;
  onReportPeriodModeChange(true);
}

function getFilteredReportBehaviors() {
  ensureReportDateInputsInitialized();
  const mode = document.getElementById('report-period-mode')?.value || 'daily';
  const singleDate = document.getElementById('report-single-date')?.value || '';
  const startDate = document.getElementById('report-start-date')?.value || '';
  const endDate = document.getElementById('report-end-date')?.value || '';
  const monthVal = document.getElementById('report-month')?.value || '';
  const gradeFilter = document.getElementById('report-grade-filter')?.value || '';
  const typeFilter = document.getElementById('report-type-filter')?.value || '';

  const list = Object.values(STATE.behaviors).filter(b => {
    if (!b) return false;
    const d = String(b.date || '');
    if (mode === 'daily' && singleDate && d !== singleDate) return false;
    if (mode === 'range') {
      if (startDate && d < startDate) return false;
      if (endDate && d > endDate) return false;
    }
    if (mode === 'monthly' && monthVal && !d.startsWith(monthVal)) return false;
    if (gradeFilter && extractGradeFromStudentClass(b.studentClass) !== gradeFilter) return false;
    if (typeFilter && b.category !== typeFilter) return false;
    return true;
  });

  // Sort chronologically, then by classroom, then by student name
  list.sort((a, b) => {
    const da = String(a.date || '');
    const db = String(b.date || '');
    if (da !== db) return db.localeCompare(da);
    const ca = String(a.studentClass || '');
    const cb = String(b.studentClass || '');
    if (ca !== cb) return thCollator.compare(ca, cb);
    return thCollator.compare(String(a.studentName || ''), String(b.studentName || ''));
  });

  let periodLabel = 'ข้อมูลทั้งหมดทุกวัน';
  if (mode === 'daily' && singleDate) {
    periodLabel = `ประจำ${formatThaiDateFull(singleDate)}`;
  } else if (mode === 'range') {
    periodLabel = `ตั้งแต่วันที่ ${formatThaiDateShort(startDate)} ถึง ${formatThaiDateShort(endDate)}`;
  } else if (mode === 'monthly' && monthVal) {
    const [y, m] = monthVal.split('-').map(Number);
    periodLabel = `ประจำเดือน${THAI_MONTHS_FULL[(m || 1) - 1]} พ.ศ. ${(y || 2026) + 543}`;
  }

  return { list, mode, periodLabel, gradeFilter, typeFilter };
}

function renderSvgDonutChart(items, total) {
  if (total === 0 || items.length === 0) {
    return `<div class="py-10 text-center text-xs text-slate-400">ไม่มีข้อมูลสำหรับสร้างแผนภูมิในช่วงเวลานี้</div>`;
  }

  let cumulativePct = 0;
  const segmentsSvg = items
    .map(item => {
      const pct = (item.count / total) * 100;
      const dashArray = `${pct} ${100 - pct}`;
      const dashOffset = 25 - cumulativePct;
      cumulativePct += pct;
      return `<circle cx="21" cy="21" r="15.9155" fill="transparent" stroke="${item.color}" stroke-width="5.2"
        stroke-dasharray="${dashArray}" stroke-dashoffset="${dashOffset}"></circle>`;
    })
    .join('');

  const legendHtml = items
    .map(item => {
      const pct = ((item.count / total) * 100).toFixed(1).replace(/\.0$/, '');
      return `
        <div class="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-slate-100 last:border-0">
          <div class="flex items-center gap-2">
            <span class="w-3 h-3 rounded-sm shrink-0" style="background:${item.color}"></span>
            <span class="font-semibold text-slate-800">${escapeHtml(item.label)}</span>
          </div>
          <div class="font-bold text-slate-900 shrink-0">${item.count} ครั้ง <span class="text-slate-400 font-normal">(${pct}%)</span></div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="flex flex-col sm:flex-row items-center gap-4">
      <div class="relative w-32 h-32 shrink-0">
        <svg viewBox="0 0 42 42" class="w-full h-full">
          <circle cx="21" cy="21" r="15.9155" fill="transparent" stroke="#f1f5f9" stroke-width="5.2"></circle>
          ${segmentsSvg}
        </svg>
        <div class="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span class="text-2xl font-extrabold text-slate-900 leading-none">${total}</span>
          <span class="text-[11px] text-slate-500 font-medium mt-0.5">ครั้งทั้งหมด</span>
        </div>
      </div>
      <div class="flex-1 w-full space-y-0.5">${legendHtml}</div>
    </div>
  `;
}

function renderHorizontalBarChart(items, total, barColor = '#2563eb', unitLabel = 'ครั้ง') {
  if (total === 0 || items.length === 0) {
    return `<div class="py-10 text-center text-xs text-slate-400">ไม่มีข้อมูลสำหรับสร้างแผนภูมิในช่วงเวลานี้</div>`;
  }
  const maxVal = Math.max(...items.map(i => i.count), 1);
  return `
    <div class="space-y-2.5">
      ${items
        .map(item => {
          const widthPct = Math.max(Math.round((item.count / maxVal) * 100), 6);
          const sharePct = ((item.count / total) * 100).toFixed(1).replace(/\.0$/, '');
          return `
            <div>
              <div class="flex items-center justify-between gap-2 text-xs mb-1">
                <div class="font-semibold text-slate-800 truncate">
                  ${escapeHtml(item.label)}
                  ${item.sub ? `<span class="text-[11px] font-normal text-slate-400 ml-1">(${escapeHtml(item.sub)})</span>` : ''}
                </div>
                <span class="font-bold text-slate-900 shrink-0">${item.count} ${unitLabel} <span class="font-normal text-slate-400">(${sharePct}%)</span></span>
              </div>
              <div class="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full rounded-full" style="width:${widthPct}%; background:${item.color || barColor}"></div>
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

function renderDailyVerticalTrendChart(dateItems) {
  if (dateItems.length === 0) {
    return `<div class="py-10 text-center text-xs text-slate-400">ไม่มีข้อมูลแนวโน้มรายวัน</div>`;
  }
  const maxVal = Math.max(...dateItems.map(d => d.count), 1);
  return `
    <div class="pt-4 pb-1 overflow-x-auto">
      <div class="flex items-end gap-3 min-h-[170px] px-2" style="min-width:${Math.max(dateItems.length * 56, 280)}px">
        ${dateItems
          .map(d => {
            const barHeightPx = Math.max(Math.round((d.count / maxVal) * 120), 10);
            return `
              <div class="flex-1 flex flex-col items-center justify-end gap-1.5 min-w-[44px]">
                <span class="text-xs font-bold text-blue-900">${d.count}</span>
                <div class="w-full max-w-[36px] rounded-t-lg" style="height:${barHeightPx}px; background:linear-gradient(180deg,#2563eb 0%,#1e3a8a 100%)"></div>
                <span class="text-[11px] font-medium text-slate-600 whitespace-nowrap">${escapeHtml(formatThaiDateShort(d.date))}</span>
              </div>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

function renderBehaviorReportView() {
  populateBehaviorRecordedDateDropdowns();
  const { list, mode, periodLabel, gradeFilter, typeFilter } = getFilteredReportBehaviors();
  const advisorMap = buildClassAdvisorMapFromTeachers();
  const matchStudent = buildStudentMatcher();

  // Header metadata
  const subEl = document.getElementById('report-period-subtitle');
  const tagsEl = document.getElementById('report-filter-tags');
  const genEl = document.getElementById('report-generated-meta');
  const signReporter = document.getElementById('report-sign-reporter');

  if (subEl) subEl.textContent = periodLabel;
  if (tagsEl) {
    const parts = [
      gradeFilter ? `ระดับชั้น ${gradeFilter}` : 'ทุกระดับชั้น',
      typeFilter ? `หมวดหมู่: ${typeFilter}` : 'ทุกประเภทพฤติกรรม'
    ];
    tagsEl.textContent = parts.join(' • ');
  }
  if (genEl) {
    const todayIso = new Date().toISOString().slice(0, 10);
    genEl.textContent = `ออกรายงานเมื่อ ${formatThaiDateShort(todayIso)} โดย ${STATE.currentUser?.name || 'งานกิจการนักเรียน'}`;
  }
  if (signReporter) {
    signReporter.textContent = `(${STATE.currentUser?.name || '..........................................................'})`;
  }

  // Enrich each behavior row with live student & advisor info
  const enrichedRows = list.map(b => {
    const matched = matchStudent(b.studentId !== '-' ? b.studentId : '', b.studentName, b.studentClass);
    const st = matched ? matched[1] : null;
    const cls = st ? `${st.grade}/${st.room}` : (normalizeClassroomText(b.studentClass) || b.studentClass || '-');
    const sid = st ? st.studentId : (b.studentId || '-');
    const advisor = advisorMap[cls] || st?.advisor || '-';
    const remainingScore = st ? Number(st.score ?? 100) : null;
    return {
      ...b,
      resolvedId: sid,
      resolvedName: st ? st.name : b.studentName,
      resolvedClass: cls,
      resolvedAdvisor: advisor,
      remainingScore
    };
  });

  // KPI calculations
  const totalIncidents = enrichedRows.length;
  const uniqueStudentSet = new Set(
    enrichedRows.map(r => (r.resolvedId && r.resolvedId !== '-' ? r.resolvedId : `${r.resolvedName}|${r.resolvedClass}`))
  );
  const totalPointsDeducted = enrichedRows.reduce((sum, r) => sum + Number(r.points || 0), 0);

  const catCounts = {};
  const classCounts = {};
  const subjectCounts = {};
  const dateCounts = {};

  enrichedRows.forEach(r => {
    const cat = r.category || 'อื่นๆ';
    catCounts[cat] = (catCounts[cat] || 0) + 1;

    const cls = r.resolvedClass || '-';
    classCounts[cls] = (classCounts[cls] || 0) + 1;

    const subj = String(r.detail || r.location || cat).trim();
    subjectCounts[subj] = (subjectCounts[subj] || 0) + 1;

    const dt = String(r.date || '').trim();
    if (dt) dateCounts[dt] = (dateCounts[dt] || 0) + 1;
  });

  const sortedCategories = Object.entries(catCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => ({
      label,
      count,
      color: CATEGORY_CHART_COLORS[label] || '#64748b'
    }));

  const topCategoryText =
    sortedCategories.length > 0 ? `${sortedCategories[0].label} (${sortedCategories[0].count} ครั้ง)` : '-';
  const affectedClassroomsCount = Object.keys(classCounts).filter(c => c && c !== '-').length;

  const kpiGrid = document.getElementById('report-kpi-grid');
  if (kpiGrid) {
    kpiGrid.innerHTML = `
      <div class="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200/80">
        <div class="text-xs font-semibold text-rose-700">จำนวนการกระทำผิดรวม</div>
        <div class="text-2xl font-extrabold text-rose-900 mt-0.5">${totalIncidents} <span class="text-xs font-semibold">ครั้ง</span></div>
      </div>
      <div class="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200/80">
        <div class="text-xs font-semibold text-blue-700">จำนวนนักเรียนที่กระทำผิด</div>
        <div class="text-2xl font-extrabold text-blue-900 mt-0.5">${uniqueStudentSet.size} <span class="text-xs font-semibold">คน</span></div>
      </div>
      <div class="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80">
        <div class="text-xs font-semibold text-amber-800">จำนวนห้องเรียนที่พบ</div>
        <div class="text-2xl font-extrabold text-amber-900 mt-0.5">${affectedClassroomsCount} <span class="text-xs font-semibold">ห้อง</span></div>
      </div>
      <div class="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-200/80">
        <div class="text-xs font-semibold text-purple-700">พฤติกรรมที่พบสูงสุด</div>
        <div class="text-base font-extrabold text-purple-950 mt-1 truncate">${escapeHtml(topCategoryText)}</div>
      </div>
    `;
  }

  // Chart 1: Category Donut Chart
  const chartCatEl = document.getElementById('report-chart-category');
  if (chartCatEl) {
    chartCatEl.innerHTML = renderSvgDonutChart(sortedCategories, totalIncidents);
  }

  // Chart 2: Top Classrooms Bar Chart
  const sortedClassrooms = Object.entries(classCounts)
    .sort((a, b) => b[1] - a[1] || thCollator.compare(a[0], b[0]))
    .slice(0, 8)
    .map(([cls, count]) => ({
      label: `ห้อง ${cls}`,
      sub: advisorMap[cls] ? `ครูที่ปรึกษา: ${advisorMap[cls]}` : '',
      count,
      color: '#1d4ed8'
    }));

  const chartClassEl = document.getElementById('report-chart-classrooms');
  if (chartClassEl) {
    chartClassEl.innerHTML = renderHorizontalBarChart(sortedClassrooms, totalIncidents, '#1d4ed8', 'ครั้ง');
  }

  // Chart 3: Daily Subject/Location Breakdown OR Multi-Day Daily Trend
  const thirdTitleEl = document.getElementById('report-chart-third-title');
  const thirdSubEl = document.getElementById('report-chart-third-sub');
  const chartThirdEl = document.getElementById('report-chart-third');
  const uniqueDatesCount = Object.keys(dateCounts).length;

  if (chartThirdEl) {
    if (mode === 'daily' || uniqueDatesCount <= 1) {
      if (thirdTitleEl) thirdTitleEl.textContent = 'แผนภูมิสรุปรายวิชา / คาบเรียน / สถานที่ที่พบการกระทำผิดสูงสุด';
      if (thirdSubEl) thirdSubEl.textContent = 'จัดอันดับรายวิชา คาบเรียน หรือสถานที่ที่พบปัญหาในวันดังกล่าว (สูงสุด 10 อันดับแรก)';
      const topSubjects = Object.entries(subjectCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([label, count]) => ({ label, count, color: '#059669' }));
      chartThirdEl.innerHTML = renderHorizontalBarChart(topSubjects, totalIncidents, '#059669', 'คน/ครั้ง');
    } else {
      if (thirdTitleEl) thirdTitleEl.textContent = 'แผนภูมิแนวโน้มการกระทำผิดรายวัน (Daily Trend)';
      if (thirdSubEl) thirdSubEl.textContent = 'เปรียบเทียบจำนวนเหตุการณ์การกระทำผิดของนักเรียนในแต่ละวัน';
      const sortedDates = Object.entries(dateCounts)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-16)
        .map(([date, count]) => ({ date, count }));
      chartThirdEl.innerHTML = renderDailyVerticalTrendChart(sortedDates);
    }
  }

  // Pre-count offenses per student within the selected report period
  const studentPeriodCounts = {};
  enrichedRows.forEach(r => {
    const sKey = r.resolvedId && r.resolvedId !== '-' ? r.resolvedId : `${r.resolvedName}|${r.resolvedClass}`;
    studentPeriodCounts[sKey] = (studentPeriodCounts[sKey] || 0) + 1;
  });

  // Offending Students Table (Grouped-by-Student mode vs Incidents mode — without showing deducted/remaining points)
  const tableMode = document.getElementById('report-table-mode')?.value || 'students';
  const thead = document.getElementById('report-students-thead');
  const tbody = document.getElementById('report-students-tbody');
  const badgeEl = document.getElementById('report-table-count-badge');

  if (!thead || !tbody) return;

  if (tableMode === 'students') {
    thead.innerHTML = `
      <tr>
        <th>ลำดับ</th>
        <th>รหัสนักเรียน</th>
        <th>ชื่อ - สกุล</th>
        <th>ชั้น</th>
        <th>ครูที่ปรึกษา</th>
        <th class="text-center">จำนวนครั้งที่กระทำผิด</th>
        <th>สรุปพฤติกรรม / วิชา</th>
      </tr>
    `;

    const groupedMap = {};
    enrichedRows.forEach(r => {
      const gKey = r.resolvedId && r.resolvedId !== '-' ? r.resolvedId : `${r.resolvedName}|${r.resolvedClass}`;
      if (!groupedMap[gKey]) {
        groupedMap[gKey] = {
          studentId: r.resolvedId,
          studentName: r.resolvedName,
          studentClass: r.resolvedClass,
          advisor: r.resolvedAdvisor,
          count: 0,
          details: []
        };
      }
      groupedMap[gKey].count += 1;
      const summaryItem = `${r.category}${r.detail && r.detail !== r.category ? ` (${r.detail})` : ''}`;
      if (groupedMap[gKey].details.length < 5 && !groupedMap[gKey].details.includes(summaryItem)) {
        groupedMap[gKey].details.push(summaryItem);
      }
    });

    const groupedList = Object.values(groupedMap).sort(
      (a, b) => b.count - a.count || thCollator.compare(a.studentClass, b.studentClass) || thCollator.compare(a.studentName, b.studentName)
    );

    if (badgeEl) badgeEl.textContent = `นักเรียน ${groupedList.length} คน (รวม ${totalIncidents} ครั้ง)`;

    if (groupedList.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center py-8 text-slate-400">ไม่มีรายชื่อนักเรียนที่กระทำผิดในช่วงเวลาที่เลือก</td></tr>`;
    } else {
      tbody.innerHTML = groupedList
        .map((g, i) => `
          <tr>
            <td class="text-center font-semibold text-slate-500">${i + 1}</td>
            <td class="font-mono font-bold text-blue-900">${escapeHtml(g.studentId)}</td>
            <td class="font-semibold text-slate-900">${escapeHtml(g.studentName)}</td>
            <td><span class="badge badge-neutral">${escapeHtml(g.studentClass)}</span></td>
            <td class="text-xs text-slate-700">${escapeHtml(g.advisor)}</td>
            <td class="text-center"><span class="badge badge-danger">${g.count} ครั้ง</span></td>
            <td class="text-xs text-slate-700 max-w-sm">${escapeHtml(g.details.join(', '))}</td>
          </tr>
        `)
        .join('');
    }
  } else {
    thead.innerHTML = `
      <tr>
        <th>ลำดับ</th>
        <th>วันที่</th>
        <th>รหัสนักเรียน</th>
        <th>ชื่อ - สกุล</th>
        <th>ชั้น</th>
        <th>ครูที่ปรึกษา</th>
        <th>ประเภทพฤติกรรม</th>
        <th>รายละเอียด / วิชา / สถานที่</th>
        <th class="text-center">จำนวนครั้งรวม</th>
      </tr>
    `;

    if (badgeEl) badgeEl.textContent = `${enrichedRows.length} รายการ (${uniqueStudentSet.size} คน)`;

    if (enrichedRows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="9" class="text-center py-8 text-slate-400">ไม่มีรายชื่อนักเรียนที่กระทำผิดในช่วงเวลาที่เลือก</td></tr>`;
    } else {
      tbody.innerHTML = enrichedRows
        .map((r, i) => {
          const sKey = r.resolvedId && r.resolvedId !== '-' ? r.resolvedId : `${r.resolvedName}|${r.resolvedClass}`;
          const totalTimes = studentPeriodCounts[sKey] || 1;
          return `
            <tr>
              <td class="text-center font-semibold text-slate-500">${i + 1}</td>
              <td class="whitespace-nowrap text-slate-700">${escapeHtml(formatThaiDateShort(r.date))}</td>
              <td class="font-mono font-bold text-blue-900">${escapeHtml(r.resolvedId)}</td>
              <td class="font-semibold text-slate-900">${escapeHtml(r.resolvedName)}</td>
              <td><span class="badge badge-neutral">${escapeHtml(r.resolvedClass)}</span></td>
              <td class="text-xs text-slate-700">${escapeHtml(r.resolvedAdvisor)}</td>
              <td><span class="badge ${getBehaviorBadgeClass(r.category)}">${escapeHtml(r.category)}</span></td>
              <td class="text-xs text-slate-800 max-w-xs">${escapeHtml(r.detail || r.location || '-')}</td>
              <td class="text-center"><span class="badge badge-danger">${totalTimes} ครั้ง</span></td>
            </tr>
          `;
        })
        .join('');
    }
  }

  lucide.createIcons();
}

function printBehaviorReport() {
  closeModal('modal-behavior-report-doc');
  if (STATE.behaviorSubView !== 'report') {
    switchBehaviorSubView('report');
  } else {
    renderBehaviorReportView();
  }
  setTimeout(() => window.print(), 150);
}

let generatedLineReportCards = []; // [{ filename, dataUrl, title }]

function buildLineChartCardHtml({ periodLabel, filterSummary, reporterText, totalIncidents, uniqueStudentCount, totalPoints, topCategoryText, sortedCategories, sortedClassrooms, thirdChartTitle, thirdItems, isDailyTrend, totalPages }) {
  const catRows = sortedCategories.length === 0
    ? `<div style="color:#64748b;font-size:14px;padding:8px 0;">ไม่มีข้อมูล</div>`
    : sortedCategories.map(item => {
        const pct = totalIncidents > 0 ? ((item.count / totalIncidents) * 100).toFixed(1).replace(/\.0$/, '') : '0';
        const w = totalIncidents > 0 ? Math.max(Math.round((item.count / totalIncidents) * 100), 6) : 0;
        return `
          <div style="margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:15px;font-weight:700;color:#0f172a;margin-bottom:4px;">
              <span style="display:flex;align-items:center;gap:8px;">
                <span style="width:12px;height:12px;border-radius:4px;background:${item.color};display:inline-block;"></span>
                ${escapeHtml(item.label)}
              </span>
              <span>${item.count} ครั้ง <span style="color:#475569;font-weight:600;">(${pct}%)</span></span>
            </div>
            <div style="height:11px;background:#e2e8f0;border-radius:999px;overflow:hidden;">
              <div style="height:100%;width:${w}%;background:${item.color};border-radius:999px;"></div>
            </div>
          </div>
        `;
      }).join('');

  const maxClassCount = Math.max(...sortedClassrooms.map(c => c.count), 1);
  const classRows = sortedClassrooms.length === 0
    ? `<div style="color:#64748b;font-size:14px;padding:8px 0;">ไม่มีข้อมูลห้องเรียน</div>`
    : sortedClassrooms.slice(0, 8).map(item => {
        const w = Math.max(Math.round((item.count / maxClassCount) * 100), 7);
        const pct = totalIncidents > 0 ? ((item.count / totalIncidents) * 100).toFixed(1).replace(/\.0$/, '') : '0';
        return `
          <div style="margin-bottom:11px;">
            <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:2px;">
              <span style="font-size:15px;font-weight:700;color:#0f172a;">${escapeHtml(item.label)}</span>
              <span style="font-size:15px;font-weight:800;color:#1e3a8a;white-space:nowrap;">${item.count} ครั้ง <span style="font-size:13px;color:#475569;font-weight:600;">(${pct}%)</span></span>
            </div>
            ${item.sub ? `<div style="font-size:13px;color:#334155;font-weight:500;margin-bottom:4px;">${escapeHtml(item.sub)}</div>` : ''}
            <div style="height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden;">
              <div style="height:100%;width:${w}%;background:linear-gradient(90deg,#1d4ed8,#3b82f6);border-radius:999px;"></div>
            </div>
          </div>
        `;
      }).join('');

  const maxThirdCount = Math.max(...thirdItems.map(t => t.count), 1);
  const thirdRows = thirdItems.length === 0
    ? `<div style="color:#64748b;font-size:14px;padding:8px 0;">ไม่มีข้อมูล</div>`
    : thirdItems.slice(0, 8).map(item => {
        const w = Math.max(Math.round((item.count / maxThirdCount) * 100), 7);
        const unit = isDailyTrend ? 'ครั้ง' : 'คน/ครั้ง';
        return `
          <div style="margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:4px;">
              <span style="font-size:14.5px;font-weight:700;color:#0f172a;">${escapeHtml(item.label)}</span>
              <span style="font-size:14.5px;font-weight:800;color:#065f46;white-space:nowrap;">${item.count} ${unit}</span>
            </div>
            <div style="height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden;">
              <div style="height:100%;width:${w}%;background:linear-gradient(90deg,#059669,#10b981);border-radius:999px;"></div>
            </div>
          </div>
        `;
      }).join('');

  return `
    <div style="width:620px;background:#f1f5f9;padding:20px;font-family:'Prompt','Sarabun',sans-serif;color:#0f172a;box-sizing:border-box;">
      <!-- Top Header Card -->
      <div style="background:linear-gradient(135deg,#1e3a8a 0%,#1d4ed8 100%);color:#ffffff;padding:20px 22px;border-radius:20px;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span style="font-size:13px;font-weight:700;color:#fde68a;background:rgba(255,255,255,0.14);padding:4px 12px;border-radius:999px;">งานกิจการนักเรียน โรงเรียนพนมดงรักวิทยา</span>
          <span style="font-size:12.5px;font-weight:700;color:#dbeafe;">แผ่นที่ 1 / ${totalPages}</span>
        </div>
        <div style="font-size:22px;font-weight:800;line-height:1.3;margin-top:4px;">รายงานสรุปสถิติพฤติกรรมนักเรียน</div>
        <div style="font-size:16px;font-weight:700;color:#fef08a;margin-top:4px;">📅 ${escapeHtml(periodLabel)}</div>
        <div style="font-size:12.5px;color:#e0e7ff;margin-top:6px;">${escapeHtml(filterSummary)} • ${escapeHtml(reporterText)}</div>
      </div>

      <!-- 2x2 Big KPI Grid -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;">
        <div style="background:#ffffff;border:1.5px solid #fecdd3;border-radius:16px;padding:14px 16px;">
          <div style="font-size:13.5px;font-weight:700;color:#be123c;">จำนวนการกระทำผิดรวม</div>
          <div style="font-size:28px;font-weight:800;color:#881337;line-height:1.2;margin-top:2px;">${totalIncidents} <span style="font-size:15px;font-weight:700;">ครั้ง</span></div>
        </div>
        <div style="background:#ffffff;border:1.5px solid #bfdbfe;border-radius:16px;padding:14px 16px;">
          <div style="font-size:13.5px;font-weight:700;color:#1d4ed8;">นักเรียนที่กระทำผิด</div>
          <div style="font-size:28px;font-weight:800;color:#1e3a8a;line-height:1.2;margin-top:2px;">${uniqueStudentCount} <span style="font-size:15px;font-weight:700;">คน</span></div>
        </div>
        <div style="background:#ffffff;border:1.5px solid #fde68a;border-radius:16px;padding:14px 16px;">
          <div style="font-size:13.5px;font-weight:700;color:#b45309;">จำนวนห้องเรียนที่พบ</div>
          <div style="font-size:28px;font-weight:800;color:#78350f;line-height:1.2;margin-top:2px;">${sortedClassrooms.length} <span style="font-size:15px;font-weight:700;">ห้อง</span></div>
        </div>
        <div style="background:#ffffff;border:1.5px solid #e9d5ff;border-radius:16px;padding:14px 16px;">
          <div style="font-size:13.5px;font-weight:700;color:#7e22ce;">พฤติกรรมที่พบสูงสุด</div>
          <div style="font-size:18px;font-weight:800;color:#4c1d95;line-height:1.35;margin-top:6px;">${escapeHtml(topCategoryText)}</div>
        </div>
      </div>

      <!-- Category Chart -->
      <div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:18px;padding:16px 18px;margin-bottom:12px;">
        <div style="font-size:16px;font-weight:800;color:#0f172a;margin-bottom:10px;">📊 สัดส่วนแยกตามประเภทพฤติกรรม</div>
        ${catRows}
      </div>

      <!-- Top Classrooms Chart -->
      <div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:18px;padding:16px 18px;margin-bottom:12px;">
        <div style="font-size:16px;font-weight:800;color:#0f172a;margin-bottom:10px;">🏫 ห้องเรียนที่พบการกระทำผิดสูงสุด</div>
        ${classRows}
      </div>

      <!-- Top Subjects / Daily Trend Chart -->
      <div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:18px;padding:16px 18px;margin-bottom:12px;">
        <div style="font-size:16px;font-weight:800;color:#0f172a;margin-bottom:10px;">📌 ${escapeHtml(thirdChartTitle)}</div>
        ${thirdRows}
      </div>

      <!-- Footer -->
      <div style="text-align:center;font-size:12.5px;font-weight:700;color:#475569;padding-top:2px;">
        ระบบสารสนเทศงานกิจการนักเรียน • โรงเรียนพนมดงรักวิทยา (แผ่นที่ 1/${totalPages})
      </div>
    </div>
  `;
}

function buildLineStudentListCardHtml({ periodLabel, chunkRows, startIndex, totalRows, pageNumber, totalPages, isGroupedMode }) {
  const rowsHtml = chunkRows.map((row, idx) => {
    const num = startIndex + idx + 1;
    const offenseTimes = isGroupedMode ? row.count : (row.studentTotalCount || 1);
    const countTag = `<span style="background:#ffe4e6;color:#be123c;font-size:13.5px;font-weight:800;padding:3px 11px;border-radius:999px;white-space:nowrap;">กระทำผิด ${offenseTimes} ครั้ง</span>`;

    const detailLine = isGroupedMode
      ? row.detailsText
      : `${row.category} — ${row.detail || row.location || row.category}${row.dateLabel ? ` (${row.dateLabel})` : ''}`;

    return `
      <div style="background:#ffffff;border:1.5px solid #cbd5e1;border-radius:16px;padding:13px 15px;margin-bottom:9px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="width:26px;height:26px;border-radius:999px;background:#1e3a8a;color:#ffffff;font-size:13px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;">${num}</span>
            <span style="font-size:17.5px;font-weight:800;color:#0f172a;">${escapeHtml(row.studentName)}</span>
            <span style="background:#dbeafe;color:#1e3a8a;font-size:14px;font-weight:800;padding:2px 10px;border-radius:999px;">${escapeHtml(row.studentClass)}</span>
            <span style="font-size:13px;font-weight:600;color:#475569;">รหัส ${escapeHtml(row.studentId)}</span>
          </div>
          <div style="display:flex;align-items:center;">
            ${countTag}
          </div>
        </div>
        <div style="font-size:14.5px;font-weight:600;color:#1e293b;line-height:1.45;margin-bottom:3px;">
          📌 <strong style="color:#0f172a;">วิชา/รายละเอียด:</strong> ${escapeHtml(detailLine)}
        </div>
        <div style="font-size:13.5px;font-weight:600;color:#334155;">
          👨‍🏫 <strong>ครูที่ปรึกษา:</strong> ${escapeHtml(row.advisor || '-')}
        </div>
      </div>
    `;
  }).join('');

  const endNum = startIndex + chunkRows.length;
  const subtitleMode = isGroupedMode ? `รายชื่อนักเรียนลำดับที่ ${startIndex + 1}–${endNum} (จาก ${totalRows} คน)` : `รายการที่ ${startIndex + 1}–${endNum} (จาก ${totalRows} รายการ)`;

  return `
    <div style="width:620px;background:#f1f5f9;padding:20px;font-family:'Prompt','Sarabun',sans-serif;color:#0f172a;box-sizing:border-box;">
      <div style="background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 100%);color:#ffffff;padding:16px 20px;border-radius:18px;margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:18px;font-weight:800;">บัญชีรายชื่อนักเรียนที่กระทำผิด</span>
          <span style="background:#f59e0b;color:#0f172a;font-size:13px;font-weight:800;padding:3px 11px;border-radius:999px;">แผ่นที่ ${pageNumber} / ${totalPages}</span>
        </div>
        <div style="font-size:14.5px;font-weight:700;color:#fde68a;margin-top:4px;">📅 ${escapeHtml(periodLabel)}</div>
        <div style="font-size:13px;color:#cbd5e1;margin-top:2px;">${escapeHtml(subtitleMode)}</div>
      </div>

      ${rowsHtml}

      <div style="text-align:center;font-size:12.5px;font-weight:700;color:#475569;padding-top:4px;">
        งานกิจการนักเรียน โรงเรียนพนมดงรักวิทยา (แผ่นที่ ${pageNumber}/${totalPages})
      </div>
    </div>
  `;
}

async function renderHtmlStageToPng(htmlMarkup) {
  const clipHost = document.createElement('div');
  clipHost.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;overflow:hidden;pointer-events:none;z-index:-1;';
  const wrapper = document.createElement('div');
  wrapper.style.cssText = 'width:620px;display:inline-block;';
  wrapper.innerHTML = htmlMarkup;
  clipHost.appendChild(wrapper);
  document.body.appendChild(clipHost);

  try {
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const targetNode = wrapper.firstElementChild;
    const opts = {
      pixelRatio: 2.4,
      backgroundColor: '#f1f5f9',
      width: 620,
      height: targetNode.scrollHeight,
      cacheBust: false
    };
    try {
      return await window.htmlToImage.toPng(targetNode, opts);
    } catch {
      return await window.htmlToImage.toPng(targetNode, { ...opts, skipFonts: true });
    }
  } finally {
    clipHost.remove();
  }
}

async function downloadBehaviorReportImage(triggerBtn = null) {
  if (typeof window.htmlToImage === 'undefined') {
    showToast('กำลังโหลดตัวสร้างไฟล์รูปภาพ กรุณาลองอีกครั้งในอีกสักครู่', 'warning');
    return;
  }

  renderBehaviorReportView();
  const { list, mode, periodLabel, gradeFilter, typeFilter } = getFilteredReportBehaviors();
  if (list.length === 0) {
    showToast('ไม่มีข้อมูลในช่วงเวลาที่เลือกสำหรับสร้างรูปภาพรายงาน', 'warning');
    return;
  }

  const originalHtml = triggerBtn ? triggerBtn.innerHTML : '';
  if (triggerBtn) {
    triggerBtn.disabled = true;
    triggerBtn.innerHTML = '<span>กำลังสร้างภาพคมชัดสำหรับมือถือ...</span>';
  }

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const advisorMap = buildClassAdvisorMapFromTeachers();
    const matchStudent = buildStudentMatcher();
    const tableMode = document.getElementById('report-table-mode')?.value || 'incidents';

    const enrichedRows = list.map(b => {
      const matched = matchStudent(b.studentId !== '-' ? b.studentId : '', b.studentName, b.studentClass);
      const st = matched ? matched[1] : null;
      const cls = st ? `${st.grade}/${st.room}` : (normalizeClassroomText(b.studentClass) || b.studentClass || '-');
      return {
        ...b,
        studentId: st ? st.studentId : (b.studentId || '-'),
        studentName: st ? st.name : b.studentName,
        studentClass: cls,
        advisor: advisorMap[cls] || st?.advisor || '-',
        remainingScore: st ? Number(st.score ?? 100) : null,
        dateLabel: mode !== 'daily' ? formatThaiDateShort(b.date) : ''
      };
    });

    const totalIncidents = enrichedRows.length;
    const uniqueSet = new Set(enrichedRows.map(r => (r.studentId !== '-' ? r.studentId : `${r.studentName}|${r.studentClass}`)));
    const totalPoints = enrichedRows.reduce((s, r) => s + Number(r.points || 0), 0);

    const catCounts = {};
    const classCounts = {};
    const subjCounts = {};
    const dateCounts = {};
    enrichedRows.forEach(r => {
      const cat = r.category || 'อื่นๆ';
      catCounts[cat] = (catCounts[cat] || 0) + 1;
      classCounts[r.studentClass] = (classCounts[r.studentClass] || 0) + 1;
      const subj = String(r.detail || r.location || cat).trim();
      subjCounts[subj] = (subjCounts[subj] || 0) + 1;
      if (r.date) dateCounts[r.date] = (dateCounts[r.date] || 0) + 1;
    });

    const sortedCategories = Object.entries(catCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([label, count]) => ({ label, count, color: CATEGORY_CHART_COLORS[label] || '#64748b' }));

    const sortedClassrooms = Object.entries(classCounts)
      .sort((a, b) => b[1] - a[1] || thCollator.compare(a[0], b[0]))
      .map(([cls, count]) => ({
        label: `ห้อง ${cls}`,
        sub: advisorMap[cls] ? `ครูที่ปรึกษา: ${advisorMap[cls]}` : '',
        count
      }));

    const isDailySingle = mode === 'daily' || Object.keys(dateCounts).length <= 1;
    const thirdChartTitle = isDailySingle ? 'รายวิชา / คาบเรียน / สถานที่ที่พบสูงสุด' : 'แนวโน้มการกระทำผิดรายวัน';
    const thirdItems = isDailySingle
      ? Object.entries(subjCounts).sort((a, b) => b[1] - a[1]).map(([label, count]) => ({ label, count }))
      : Object.entries(dateCounts).sort(([a], [b]) => a.localeCompare(b)).slice(-10).map(([d, count]) => ({ label: formatThaiDateShort(d), count }));

    // Prepare student list rows (either grouped per student or per incident, counting offenses without points)
    const perStudentTotals = {};
    enrichedRows.forEach(r => {
      const k = r.studentId !== '-' ? r.studentId : `${r.studentName}|${r.studentClass}`;
      perStudentTotals[k] = (perStudentTotals[k] || 0) + 1;
    });

    let displayRows = [];
    const isGroupedMode = tableMode === 'students';
    if (isGroupedMode) {
      const gMap = {};
      enrichedRows.forEach(r => {
        const k = r.studentId !== '-' ? r.studentId : `${r.studentName}|${r.studentClass}`;
        if (!gMap[k]) {
          gMap[k] = {
            studentId: r.studentId,
            studentName: r.studentName,
            studentClass: r.studentClass,
            advisor: r.advisor,
            count: 0,
            details: []
          };
        }
        gMap[k].count += 1;
        const itemTxt = `${r.category}${r.detail && r.detail !== r.category ? ` (${r.detail})` : ''}`;
        if (!gMap[k].details.includes(itemTxt)) gMap[k].details.push(itemTxt);
      });
      displayRows = Object.values(gMap)
        .sort((a, b) => b.count - a.count || thCollator.compare(a.studentClass, b.studentClass) || thCollator.compare(a.studentName, b.studentName))
        .map(g => ({ ...g, detailsText: g.details.join(', ') }));
    } else {
      displayRows = enrichedRows.map(r => {
        const k = r.studentId !== '-' ? r.studentId : `${r.studentName}|${r.studentClass}`;
        return { ...r, studentTotalCount: perStudentTotals[k] || 1 };
      });
    }

    // Split student rows into chunks of 9 students per image card so LINE NEVER downscales height!
    const STUDENTS_PER_CARD = 9;
    const studentChunks = [];
    for (let i = 0; i < displayRows.length; i += STUDENTS_PER_CARD) {
      studentChunks.push(displayRows.slice(i, i + STUDENTS_PER_CARD));
    }

    const totalPages = 1 + studentChunks.length;
    const safeBaseName = periodLabel.replace(/[^\u0E00-\u0E7Fa-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'รายงาน';
    const filterSummary = `${gradeFilter ? `ชั้น ${gradeFilter}` : 'ทุกระดับชั้น'} • ${typeFilter || 'ทุกประเภทพฤติกรรม'}`;
    const todayIso = new Date().toISOString().slice(0, 10);
    const reporterText = `ออกรายงาน ${formatThaiDateShort(todayIso)} โดย ${STATE.currentUser?.name || 'งานกิจการนักเรียน'}`;
    const topCategoryText = sortedCategories.length > 0 ? `${sortedCategories[0].label} (${sortedCategories[0].count} ครั้ง)` : '-';

    const cards = [];

    // Render Card 1: Charts & KPI Summary
    const card1Html = buildLineChartCardHtml({
      periodLabel,
      filterSummary,
      reporterText,
      totalIncidents,
      uniqueStudentCount: uniqueSet.size,
      totalPoints,
      topCategoryText,
      sortedCategories,
      sortedClassrooms,
      thirdChartTitle,
      thirdItems,
      isDailyTrend: !isDailySingle,
      totalPages
    });
    const card1Png = await renderHtmlStageToPng(card1Html);
    cards.push({
      title: `แผ่นที่ 1/${totalPages} — สรุปสถิติและแผนภูมิ`,
      filename: `${safeBaseName}_แผ่นที่1_แผนภูมิสรุป.png`,
      dataUrl: card1Png
    });

    // Render Card 2..N: Paginated Mobile-HD Student Cards
    for (let cIdx = 0; cIdx < studentChunks.length; cIdx++) {
      const chunk = studentChunks[cIdx];
      const startIdx = cIdx * STUDENTS_PER_CARD;
      const endIdx = startIdx + chunk.length;
      const pageNum = cIdx + 2;
      const listHtml = buildLineStudentListCardHtml({
        periodLabel,
        chunkRows: chunk,
        startIndex: startIdx,
        totalRows: displayRows.length,
        pageNumber: pageNum,
        totalPages,
        isGroupedMode
      });
      const cardPng = await renderHtmlStageToPng(listHtml);
      cards.push({
        title: `แผ่นที่ ${pageNum}/${totalPages} — รายชื่อนักเรียน (ลำดับ ${startIdx + 1}–${endIdx})`,
        filename: `${safeBaseName}_แผ่นที่${pageNum}_รายชื่อ${startIdx + 1}-${endIdx}.png`,
        dataUrl: cardPng
      });
    }

    generatedLineReportCards = cards;
    openLineReportCardsModal();
  } catch (err) {
    console.error('LINE HD Cards generation failed:', err);
    showToast('เกิดข้อผิดพลาดในการสร้างรูปภาพ กรุณาลองอีกครั้ง', 'danger');
  } finally {
    if (triggerBtn) {
      triggerBtn.disabled = false;
      triggerBtn.innerHTML = originalHtml;
      lucide.createIcons();
    }
  }
}

function openLineReportCardsModal() {
  const listEl = document.getElementById('line-cards-preview-list');
  const dlLabel = document.getElementById('line-cards-download-all-label');
  const shareBtn = document.getElementById('line-cards-native-share-btn');
  if (!listEl) return;

  if (dlLabel) {
    dlLabel.textContent = `ดาวน์โหลดครบทุกแผ่น (${generatedLineReportCards.length} รูป)`;
  }

  if (shareBtn) {
    const canNativeShare = typeof navigator.canShare === 'function' && typeof navigator.share === 'function';
    shareBtn.classList.toggle('hidden', !canNativeShare);
    if (canNativeShare) shareBtn.classList.add('flex');
  }

  listEl.innerHTML = generatedLineReportCards.map((card, idx) => `
    <div class="bg-white p-4 rounded-2xl shadow-md border border-slate-200 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <span class="text-sm font-bold text-slate-900">${escapeHtml(card.title)}</span>
        <div class="flex items-center gap-2">
          <button type="button" onclick="copySingleLineCardToClipboard(${idx})"
            class="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-semibold flex items-center gap-1.5">
            <i data-lucide="copy" class="w-3.5 h-3.5"></i>
            <span>คัดลอกรูป (Ctrl+V ใน LINE)</span>
          </button>
          <button type="button" onclick="downloadSingleLineCard(${idx})"
            class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5">
            <i data-lucide="download" class="w-3.5 h-3.5"></i>
            <span>บันทึกรูปนี้</span>
          </button>
        </div>
      </div>
      <img src="${card.dataUrl}" alt="${escapeHtml(card.title)}" class="w-full rounded-xl border border-slate-200 shadow-2xs" />
    </div>
  `).join('');

  openModal('modal-line-report-cards');
  lucide.createIcons();
}

function downloadSingleLineCard(idx) {
  const card = generatedLineReportCards[idx];
  if (!card) return;
  const a = document.createElement('a');
  a.href = card.dataUrl;
  a.download = card.filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  showToast(`ดาวน์โหลด "${card.title}" แล้ว`, 'success');
}

async function downloadAllLineReportCards() {
  if (generatedLineReportCards.length === 0) return;
  for (let i = 0; i < generatedLineReportCards.length; i++) {
    const card = generatedLineReportCards[i];
    const a = document.createElement('a');
    a.href = card.dataUrl;
    a.download = card.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    await new Promise(r => setTimeout(r, 280));
  }
  showToast(`ดาวน์โหลดรูปภาพครบทั้ง ${generatedLineReportCards.length} แผ่นแล้ว! ส่งเข้ากลุ่ม LINE ได้เลย`, 'success');
}

async function copySingleLineCardToClipboard(idx) {
  const card = generatedLineReportCards[idx];
  if (!card) return;
  try {
    const res = await fetch(card.dataUrl);
    const blob = await res.blob();
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    showToast(`คัดลอก "${card.title}" แล้ว! กด Ctrl+V วางในแชท LINE ได้เลย`, 'success');
  } catch (err) {
    console.warn('Clipboard image copy unsupported:', err);
    showToast('เบราว์เซอร์นี้ไม่รองรับคัดลอกรูปภาพโดยตรง กรุณากดปุ่ม "บันทึกรูปนี้" แทน', 'warning');
  }
}

async function shareAllLineReportCardsNative() {
  if (generatedLineReportCards.length === 0) return;
  try {
    const files = [];
    for (const card of generatedLineReportCards) {
      const res = await fetch(card.dataUrl);
      const blob = await res.blob();
      files.push(new File([blob], card.filename, { type: 'image/png' }));
    }
    if (navigator.canShare && navigator.canShare({ files })) {
      await navigator.share({
        title: 'รายงานสรุปพฤติกรรมนักเรียน โรงเรียนพนมดงรักวิทยา',
        files
      });
    } else {
      await downloadAllLineReportCards();
    }
  } catch (err) {
    if (err?.name !== 'AbortError') {
      await downloadAllLineReportCards();
    }
  }
}

function csvEscapeCell(val) {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function exportBehaviorReportCSV() {
  const { list, periodLabel } = getFilteredReportBehaviors();
  if (list.length === 0) {
    showToast('ไม่มีข้อมูลในช่วงเวลาที่เลือกสำหรับส่งออก CSV', 'warning');
    return;
  }

  const advisorMap = buildClassAdvisorMapFromTeachers();
  const matchStudent = buildStudentMatcher();
  const tableMode = document.getElementById('report-table-mode')?.value || 'incidents';

  const enriched = list.map(b => {
    const matched = matchStudent(b.studentId !== '-' ? b.studentId : '', b.studentName, b.studentClass);
    const st = matched ? matched[1] : null;
    const cls = st ? `${st.grade}/${st.room}` : (normalizeClassroomText(b.studentClass) || b.studentClass || '-');
    return {
      date: b.date || '',
      studentId: st ? st.studentId : (b.studentId || '-'),
      studentName: st ? st.name : b.studentName,
      studentClass: cls,
      advisor: advisorMap[cls] || st?.advisor || '-',
      category: b.category || '',
      detail: b.detail || b.location || '',
      points: Number(b.points || 0),
      remainingScore: st ? Number(st.score ?? 100) : ''
    };
  });

  const perStudentCounts = {};
  enriched.forEach(r => {
    const k = r.studentId && r.studentId !== '-' ? r.studentId : `${r.studentName}|${r.studentClass}`;
    perStudentCounts[k] = (perStudentCounts[k] || 0) + 1;
  });

  let rows = [];
  if (tableMode === 'students') {
    rows.push(['ลำดับ', 'รหัสนักเรียน', 'ชื่อ-สกุล', 'ระดับชั้น', 'ครูที่ปรึกษา', 'จำนวนครั้งที่กระทำผิด', 'สรุปพฤติกรรม/รายวิชา']);
    const grouped = {};
    enriched.forEach(r => {
      const k = r.studentId && r.studentId !== '-' ? r.studentId : `${r.studentName}|${r.studentClass}`;
      if (!grouped[k]) {
        grouped[k] = { ...r, count: 0, items: [] };
      }
      grouped[k].count += 1;
      const itemStr = `${r.category} (${r.detail})`;
      if (!grouped[k].items.includes(itemStr)) grouped[k].items.push(itemStr);
    });
    Object.values(grouped)
      .sort((a, b) => b.count - a.count || thCollator.compare(a.studentClass, b.studentClass))
      .forEach((g, idx) => {
        rows.push([idx + 1, g.studentId, g.studentName, g.studentClass, g.advisor, g.count, g.items.join(' | ')]);
      });
  } else {
    rows.push(['ลำดับ', 'วันที่', 'รหัสนักเรียน', 'ชื่อ-สกุล', 'ระดับชั้น', 'ครูที่ปรึกษา', 'ประเภทพฤติกรรม', 'รายละเอียด/วิชา/สถานที่', 'จำนวนครั้งรวม']);
    enriched.forEach((r, idx) => {
      const k = r.studentId && r.studentId !== '-' ? r.studentId : `${r.studentName}|${r.studentClass}`;
      rows.push([idx + 1, r.date, r.studentId, r.studentName, r.studentClass, r.advisor, r.category, r.detail, perStudentCounts[k] || 1]);
    });
  }

  const csvText = '\uFEFF' + rows.map(row => row.map(csvEscapeCell).join(',')).join('\r\n');
  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `รายงานพฤติกรรมนักเรียน_${periodLabel.replace(/\s+/g, '_')}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('ดาวน์โหลดไฟล์รายงาน CSV เรียบร้อยแล้ว', 'success');
}

// 6. RENDER PROBATIONS TABLE
function renderProbationsView() {
  const search = (document.getElementById('probation-search')?.value || '').toLowerCase().trim();
  const levelFilter = document.getElementById('probation-level-filter')?.value || '';
  const isTeacher = STATE.currentUser?.role === 'teacher';

  const entries = Object.entries(STATE.probations)
    .reverse()
    .filter(([, p]) => {
      const matchLevel = !levelFilter || p.level === levelFilter;
      const matchSearch =
        !search ||
        String(p.studentName).toLowerCase().includes(search) ||
        String(p.studentId).toLowerCase().includes(search) ||
        String(p.reason).toLowerCase().includes(search);
      return matchLevel && matchSearch;
    });

  const tbody = document.getElementById('probations-table-body');
  if (entries.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center py-8 text-slate-400">ไม่พบข้อมูลบันทึกทัณฑ์บน</td></tr>`;
    return;
  }

  tbody.innerHTML = entries.map(([key, p]) => {
    const levelClass =
      p.level === 'ทัณฑ์บนครั้งที่ 3'
        ? 'badge-danger'
        : p.level === 'ทัณฑ์บนครั้งที่ 2'
        ? 'badge-warning'
        : 'badge-info';

    const statusClass =
      p.status === 'ผ่านการปรับปรุงตัว'
        ? 'badge-success'
        : p.status === 'กระทำผิดซ้ำ'
        ? 'badge-danger'
        : 'badge-warning';

    return `
      <tr>
        <td class="font-semibold text-slate-900 whitespace-nowrap">${escapeHtml(p.date)}</td>
        <td>
          <div class="font-semibold text-slate-900">${escapeHtml(p.studentName)}</div>
          <div class="text-xs text-slate-500">รหัส ${escapeHtml(p.studentId)} • ชั้น ${escapeHtml(p.studentClass || '-')}</div>
        </td>
        <td><span class="badge ${levelClass}">${escapeHtml(p.level)}</span></td>
        <td class="max-w-xs"><p class="text-sm text-slate-800">${escapeHtml(p.reason)}</p></td>
        <td class="text-sm text-slate-700">${escapeHtml(p.parentName)}</td>
        <td class="max-w-xs"><p class="text-xs text-slate-600">${escapeHtml(p.condition)}</p></td>
        <td><span class="badge ${statusClass}">${escapeHtml(p.status)}</span></td>
        <td class="text-right">
          ${isTeacher ? `
            <div class="inline-flex items-center gap-1">
              <button type="button" onclick="toggleProbationStatus('${key}')" class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold" title="สลับสถานะติดตาม">
                อัปเดตผล
              </button>
              <button type="button" onclick="deleteProbation('${key}')" class="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50" title="ลบ">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          ` : `<span class="text-xs text-slate-400">-</span>`}
        </td>
      </tr>
    `;
  }).join('');
  lucide.createIcons();
}

// --- 7. Student Motorcycle Registration View ---
const MOTORCYCLE_PAGE_SIZE = 50;
let motorcycleVisibleLimit = MOTORCYCLE_PAGE_SIZE;
let motorcycleFilterSig = '';

function buildStudentByIdLookup() {
  const map = {};
  Object.values(STATE.students || {}).forEach(s => {
    if (s && s.studentId) {
      map[String(s.studentId).trim()] = s;
    }
  });
  return map;
}

function resolveMotorcycleRowMeta(m, studentByIdMap, advisorMap) {
  const sid = String(m?.studentId || '').trim();
  const liveStudent = sid && sid !== '-' ? studentByIdMap[sid] : null;
  const studentName = liveStudent?.name || m?.studentName || '-';
  const studentClass = liveStudent
    ? `${liveStudent.grade || ''}/${liveStudent.room || ''}`
    : (m?.studentClass || '-');
  const gradePrefix = liveStudent?.grade || (splitGradeAndRoom(studentClass).grade || '');
  const advisor = (studentClass && advisorMap[studentClass]) || liveStudent?.advisor || m?.advisor || '-';
  const phone = m?.phone || liveStudent?.parentPhone || '';
  return {
    studentId: sid || '-',
    studentName,
    studentClass,
    gradePrefix,
    advisor,
    phone
  };
}

function getFilteredMotorcycleEntries() {
  const search = (document.getElementById('motorcycle-search')?.value || '').toLowerCase().trim();
  const gradeFilter = document.getElementById('motorcycle-grade-filter')?.value || '';
  const statusFilter = document.getElementById('motorcycle-status-filter')?.value || '';

  const sig = `${search}|${gradeFilter}|${statusFilter}`;
  if (sig !== motorcycleFilterSig) {
    motorcycleFilterSig = sig;
    motorcycleVisibleLimit = MOTORCYCLE_PAGE_SIZE;
  }

  const studentByIdMap = buildStudentByIdLookup();
  const advisorMap = buildClassAdvisorMapFromTeachers();

  const allEntries = Object.entries(STATE.motorcycles || {}).map(([key, m]) => ({
    key,
    m,
    meta: resolveMotorcycleRowMeta(m, studentByIdMap, advisorMap)
  }));

  // Sort newest or by class then student name
  allEntries.sort((a, b) => {
    const tA = String(a.m?.updatedAt || a.m?.createdAt || '');
    const tB = String(b.m?.updatedAt || b.m?.createdAt || '');
    if (tA !== tB) return tB.localeCompare(tA);
    return thCollator.compare(a.meta.studentClass, b.meta.studentClass);
  });

  const filtered = allEntries.filter(({ m, meta }) => {
    if (!m) return false;
    if (gradeFilter && meta.gradePrefix !== gradeFilter) return false;
    if (statusFilter) {
      if (statusFilter === 'มีใบขับขี่' || statusFilter === 'ไม่มีใบขับขี่') {
        if ((m.licenseStatus || 'ไม่มีใบขับขี่') !== statusFilter) return false;
      } else if ((m.condition || 'ถูกระเบียบ') !== statusFilter) {
        return false;
      }
    }
    if (search) {
      const haystack = [
        m.plateNumber,
        m.plateProvince,
        m.stickerNo,
        m.brand,
        m.model,
        m.color,
        m.note,
        meta.studentId,
        meta.studentName,
        meta.studentClass,
        meta.advisor,
        meta.phone
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });

  return { allEntries, filtered };
}

function showMoreMotorcycles() {
  motorcycleVisibleLimit += MOTORCYCLE_PAGE_SIZE;
  renderNow();
}

function renderMotorcyclesView() {
  const tbody = document.getElementById('motorcycles-table-body');
  if (!tbody) return;

  const { allEntries, filtered } = getFilteredMotorcycleEntries();
  const isTeacher = STATE.currentUser?.role === 'teacher';

  // Update 4 KPI summary cards across entire registry
  const totalCount = allEntries.length;
  const licensedCount = allEntries.filter(({ m }) => m?.licenseStatus === 'มีใบขับขี่').length;
  const compliantCount = allEntries.filter(({ m }) => (m?.condition || 'ถูกระเบียบ') === 'ถูกระเบียบ').length;
  const watchCount = allEntries.filter(
    ({ m }) => (m?.condition || 'ถูกระเบียบ') !== 'ถูกระเบียบ' || (m?.licenseStatus || 'ไม่มีใบขับขี่') === 'ไม่มีใบขับขี่'
  ).length;
  const licensedPct = totalCount > 0 ? Math.round((licensedCount / totalCount) * 100) : 0;

  const elTotal = document.getElementById('moto-stat-total');
  const elLicensed = document.getElementById('moto-stat-licensed');
  const elLicensedSub = document.getElementById('moto-stat-licensed-sub');
  const elCompliant = document.getElementById('moto-stat-compliant');
  const elWatch = document.getElementById('moto-stat-watch');
  if (elTotal) elTotal.textContent = totalCount;
  if (elLicensed) elLicensed.textContent = licensedCount;
  if (elLicensedSub) elLicensedSub.textContent = `คิดเป็น ${licensedPct}% ของทั้งหมด`;
  if (elCompliant) elCompliant.textContent = compliantCount;
  if (elWatch) elWatch.textContent = watchCount;

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center py-12 text-slate-400">
          <div class="flex flex-col items-center gap-2">
            <i data-lucide="bike" class="w-9 h-9 text-slate-300"></i>
            <div class="font-semibold text-slate-500">ยังไม่มีข้อมูลทะเบียนรถจักรยานยนต์นักเรียนที่ตรงตามเงื่อนไข</div>
            ${isTeacher ? `<div class="text-xs text-slate-400">คลิกปุ่ม "ลงทะเบียนรถจักรยานยนต์" หรือ "นำเข้าไฟล์ CSV" ด้านบนเพื่อเพิ่มข้อมูล</div>` : ''}
          </div>
        </td>
      </tr>
    `;
    lucide.createIcons();
    return;
  }

  const visibleRows = filtered.slice(0, motorcycleVisibleLimit);
  const rowsHtml = visibleRows
    .map(({ key, m, meta }) => {
      const licenseClass = m.licenseStatus === 'มีใบขับขี่' ? 'badge-success' : 'badge-warning';
      const taxClass = m.taxStatus === 'ต่อภาษี/พ.ร.บ.ครบ' ? 'badge-info' : 'badge-neutral';
      const cond = m.condition || 'ถูกระเบียบ';
      const condClass =
        cond === 'ถูกระเบียบ'
          ? 'badge-success'
          : cond === 'ดัดแปลงสภาพ/ท่อดัง'
          ? 'badge-danger'
          : 'badge-warning';

      const caption = `${m.plateNumber || ''} ${m.plateProvince || ''} - ${m.brand || ''} ${m.model || ''} (${meta.studentName})`;

      return `
      <tr>
        <td>
          <div class="flex flex-col items-start gap-1.5">
            <div class="moto-plate-badge">
              <span class="moto-plate-number">${escapeHtml(m.plateNumber || '-')}</span>
              <span class="moto-plate-province">${escapeHtml(m.plateProvince || 'สุรินทร์')}</span>
            </div>
            ${m.stickerNo ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-200 text-[11px] font-semibold">🏷️ สติกเกอร์: ${escapeHtml(m.stickerNo)}</span>` : ''}
          </div>
        </td>
        <td>
          ${m.imageUrl ? `
            <button type="button" onclick="openImageLightbox('${escapeHtml(m.imageUrl)}', '${escapeHtml(caption)}')"
              class="group relative w-20 h-14 rounded-xl overflow-hidden border border-slate-200 bg-slate-900 shadow-2xs block" title="คลิกเพื่อดูรูปขยาย">
              <img loading="lazy" decoding="async" src="${escapeHtml(thumbUrl(m.imageUrl, 320))}" alt="รูปรถ"
                class="w-full h-full object-cover group-hover:scale-105 transition duration-200" />
              <span class="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
                <i data-lucide="zoom-in" class="w-4 h-4"></i>
              </span>
            </button>
          ` : `
            <div class="w-20 h-14 rounded-xl border border-dashed border-slate-200 bg-slate-50 text-slate-400 flex flex-col items-center justify-center text-[10px]">
              <i data-lucide="bike" class="w-4 h-4 mb-0.5"></i>
              <span>ไม่มีรูป</span>
            </div>
          `}
        </td>
        <td>
          <div class="font-bold text-slate-900">${escapeHtml(m.brand || '-')} ${escapeHtml(m.model || '')}</div>
          <div class="text-xs text-slate-600 mt-0.5">สี: <span class="font-medium text-slate-800">${escapeHtml(m.color || '-')}</span></div>
        </td>
        <td>
          <div class="font-semibold text-slate-900">${escapeHtml(meta.studentName)}</div>
          <div class="flex flex-wrap items-center gap-1.5 mt-0.5 text-xs text-slate-500">
            <span class="font-mono font-semibold text-blue-800">${escapeHtml(meta.studentId)}</span>
            <span>•</span>
            <span class="badge badge-neutral">${escapeHtml(meta.studentClass)}</span>
          </div>
          <div class="text-[11px] text-slate-500 mt-0.5 truncate max-w-[230px]" title="ครูที่ปรึกษา: ${escapeHtml(meta.advisor)}">
            ครูที่ปรึกษา: ${escapeHtml(meta.advisor)}
          </div>
          ${meta.phone && meta.phone !== '-' ? `<div class="text-[11px] text-slate-600 mt-0.5">📞 ${escapeHtml(meta.phone)}</div>` : ''}
        </td>
        <td>
          <div class="flex flex-col items-start gap-1">
            <span class="badge ${licenseClass}">${escapeHtml(m.licenseStatus || 'ไม่มีใบขับขี่')}</span>
            <span class="badge ${taxClass}">${escapeHtml(m.taxStatus || 'ต่อภาษี/พ.ร.บ.ครบ')}</span>
          </div>
        </td>
        <td class="max-w-[200px]">
          <span class="badge ${condClass}">${escapeHtml(cond)}</span>
          ${m.note ? `<p class="text-xs text-slate-500 mt-1 leading-snug">${escapeHtml(m.note)}</p>` : ''}
        </td>
        <td class="text-right">
          ${isTeacher ? `
            <div class="inline-flex items-center gap-1">
              <button type="button" onclick="openMotorcycleModal('${key}')" class="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50" title="แก้ไขข้อมูลรถ">
                <i data-lucide="pencil" class="w-4 h-4"></i>
              </button>
              <button type="button" onclick="deleteMotorcycle('${key}')" class="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50" title="ลบทะเบียนรถ">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          ` : `<span class="text-xs text-slate-400">-</span>`}
        </td>
      </tr>
    `;
    })
    .join('');

  const shown = visibleRows.length;
  const total = filtered.length;
  const footerHtml =
    total <= MOTORCYCLE_PAGE_SIZE
      ? `<tr><td colspan="7" class="table-footer">แสดงทั้งหมด ${total} คัน</td></tr>`
      : `<tr><td colspan="7" class="table-footer"><span>แสดง ${shown} จาก ${total} คัน</span>${
          shown < total
            ? `<button type="button" onclick="showMoreMotorcycles()" class="load-more-btn">แสดงเพิ่มอีก ${Math.min(
                MOTORCYCLE_PAGE_SIZE,
                total - shown
              )} คัน</button>`
            : ''
        }</td></tr>`;

  tbody.innerHTML = rowsHtml + footerHtml;
  lucide.createIcons();
}

// ================= MODAL CONTROLLERS & CRUD ACTIONS =================

function openModal(id) {
  const dialog = document.getElementById(id);
  if (dialog && typeof dialog.showModal === 'function') {
    dialog.showModal();
  }
}

function closeModal(id) {
  const dialog = document.getElementById(id);
  if (dialog && dialog.open) {
    dialog.close();
  }
}

const STUDENT_PICKER_STATE = {
  leave: { onSelect: null, activeIndex: -1, matches: [] },
  behavior: { onSelect: null, activeIndex: -1, matches: [] },
  probation: { onSelect: null, activeIndex: -1, matches: [] },
  motorcycle: { onSelect: null, activeIndex: -1, matches: [] }
};

function getSortedStudentsList() {
  return Object.values(STATE.students).sort((a, b) => {
    const classA = `${a.grade || ''}/${a.room || ''}`;
    const classB = `${b.grade || ''}/${b.room || ''}`;
    if (classA !== classB) return thCollator.compare(classA, classB);
    const numA = Number(a.number || 9999);
    const numB = Number(b.number || 9999);
    if (numA !== numB) return numA - numB;
    return thCollator.compare(String(a.studentId || ''), String(b.studentId || ''));
  });
}

function initStudentPicker(prefix, { preselectId = '', onSelect = null } = {}) {
  const hiddenInput = document.getElementById(`${prefix}-student-select`);
  const searchInput = document.getElementById(`${prefix}-student-search`);
  const clearBtn = document.getElementById(`${prefix}-student-clear`);
  const dropdown = document.getElementById(`${prefix}-student-dropdown`);
  const hintEl = document.getElementById(`${prefix}-student-selected-hint`);
  if (!hiddenInput || !searchInput || !dropdown) return;

  STUDENT_PICKER_STATE[prefix].onSelect = onSelect;
  STUDENT_PICKER_STATE[prefix].activeIndex = -1;
  dropdown.classList.add('hidden');

  const students = getSortedStudentsList();

  // If logged in as a student, lock to self
  if (STATE.currentUser?.role === 'student') {
    const me = students.find(s => s.studentId === STATE.currentUser.id);
    if (me) {
      hiddenInput.value = me.studentId;
      searchInput.value = `${me.studentId} - ${me.name} (${me.grade}/${me.room})`;
      searchInput.readOnly = true;
      clearBtn?.classList.add('hidden');
      if (hintEl) {
        hintEl.textContent = `✓ เลือกนักเรียน: ${me.name} (${me.grade}/${me.room})`;
        hintEl.classList.remove('hidden');
      }
      if (typeof onSelect === 'function') onSelect(me);
      return;
    }
  }

  searchInput.readOnly = false;

  if (preselectId) {
    const target = students.find(s => String(s.studentId).trim() === String(preselectId).trim());
    if (target) {
      selectStudentInPicker(prefix, target.studentId, false);
      return;
    }
  }

  hiddenInput.value = '';
  searchInput.value = '';
  clearBtn?.classList.add('hidden');
  hintEl?.classList.add('hidden');
}

function renderStudentPickerDropdown(prefix, query = '') {
  const dropdown = document.getElementById(`${prefix}-student-dropdown`);
  const searchInput = document.getElementById(`${prefix}-student-search`);
  if (!dropdown || !searchInput || searchInput.readOnly) return;

  const q = String(query || '').toLowerCase().trim();
  const allStudents = getSortedStudentsList();
  const matches = !q
    ? allStudents
    : allStudents.filter(s => {
        const fullClass = `${s.grade || ''}/${s.room || ''}`.toLowerCase();
        const combined = `${s.studentId || ''} ${s.name || ''} ${fullClass} ${s.advisor || ''}`.toLowerCase();
        return combined.includes(q);
      });

  const limited = matches.slice(0, 60);
  STUDENT_PICKER_STATE[prefix].matches = limited;
  STUDENT_PICKER_STATE[prefix].activeIndex = -1;

  if (limited.length === 0) {
    dropdown.innerHTML = `
      <div class="p-4 text-center text-xs text-slate-400">
        ไม่พบรายชื่อนักเรียนที่ตรงกับ "${escapeHtml(query)}"
      </div>
    `;
  } else {
    dropdown.innerHTML = limited
      .map(
        (s, idx) => `
      <button type="button" data-picker-idx="${idx}"
        onclick="selectStudentInPicker('${prefix}', '${escapeHtml(s.studentId)}')"
        class="w-full text-left px-3.5 py-2.5 hover:bg-blue-50 transition flex items-center justify-between gap-2 text-sm">
        <div class="min-w-0">
          <div class="font-semibold text-slate-900 truncate">${escapeHtml(s.name)}</div>
          <div class="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
            <span class="font-mono font-bold text-blue-800">${escapeHtml(s.studentId)}</span>
            <span>•</span>
            <span>ชั้น ${escapeHtml(s.grade || '')}${s.room ? '/' + escapeHtml(s.room) : ''}</span>
            ${s.number ? `<span>• เลขที่ ${escapeHtml(s.number)}</span>` : ''}
          </div>
        </div>
        <span class="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 shrink-0">
          ${Number(s.score ?? 100)} คะแนน
        </span>
      </button>
    `
      )
      .join('') +
      (matches.length > 60
        ? `<div class="px-3.5 py-2 bg-slate-50 text-[11px] text-slate-500 text-center">แสดง 60 จากทั้งหมด ${matches.length} รายการ — พิมพ์ชื่อหรือรหัสเพิ่มเพื่อค้นหาให้แคบลง</div>`
        : '');
  }

  dropdown.classList.remove('hidden');
}

function selectStudentInPicker(prefix, studentId, triggerFocusOut = true) {
  const hiddenInput = document.getElementById(`${prefix}-student-select`);
  const searchInput = document.getElementById(`${prefix}-student-search`);
  const clearBtn = document.getElementById(`${prefix}-student-clear`);
  const dropdown = document.getElementById(`${prefix}-student-dropdown`);
  const hintEl = document.getElementById(`${prefix}-student-selected-hint`);
  if (!hiddenInput || !searchInput) return;

  const st = Object.values(STATE.students).find(s => String(s.studentId).trim() === String(studentId).trim());
  if (!st) return;

  hiddenInput.value = st.studentId;
  searchInput.value = `${st.studentId} - ${st.name} (${st.grade}/${st.room})`;
  clearBtn?.classList.remove('hidden');
  if (triggerFocusOut) dropdown?.classList.add('hidden');
  if (hintEl) {
    hintEl.textContent = `✓ เลือกแล้ว: ${st.name} ชั้น ${st.grade}/${st.room} (คะแนนคงเหลือ ${st.score ?? 100})`;
    hintEl.classList.remove('hidden');
  }

  const cb = STUDENT_PICKER_STATE[prefix]?.onSelect;
  if (typeof cb === 'function') cb(st);
}

function clearStudentPicker(prefix) {
  const hiddenInput = document.getElementById(`${prefix}-student-select`);
  const searchInput = document.getElementById(`${prefix}-student-search`);
  const clearBtn = document.getElementById(`${prefix}-student-clear`);
  const hintEl = document.getElementById(`${prefix}-student-selected-hint`);
  if (!hiddenInput || !searchInput || searchInput.readOnly) return;

  hiddenInput.value = '';
  searchInput.value = '';
  clearBtn?.classList.add('hidden');
  hintEl?.classList.add('hidden');
  renderStudentPickerDropdown(prefix, '');
  searchInput.focus();
}

function bindStudentPickerEvents(prefix) {
  const searchInput = document.getElementById(`${prefix}-student-search`);
  const hiddenInput = document.getElementById(`${prefix}-student-select`);
  const clearBtn = document.getElementById(`${prefix}-student-clear`);
  const dropdown = document.getElementById(`${prefix}-student-dropdown`);
  const hintEl = document.getElementById(`${prefix}-student-selected-hint`);
  if (!searchInput || !dropdown) return;

  searchInput.addEventListener('focus', () => {
    if (searchInput.readOnly) return;
    // If already selected, show all students so user can switch easily; if typing, filter by query
    const query = hiddenInput.value ? '' : searchInput.value;
    renderStudentPickerDropdown(prefix, query);
  });

  searchInput.addEventListener('input', () => {
    if (searchInput.readOnly) return;
    hiddenInput.value = '';
    hintEl?.classList.add('hidden');
    if (searchInput.value.trim()) {
      clearBtn?.classList.remove('hidden');
    } else {
      clearBtn?.classList.add('hidden');
    }
    renderStudentPickerDropdown(prefix, searchInput.value);
  });

  searchInput.addEventListener('keydown', e => {
    if (dropdown.classList.contains('hidden')) return;
    const state = STUDENT_PICKER_STATE[prefix];
    const items = dropdown.querySelectorAll('button[data-picker-idx]');
    if (items.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      state.activeIndex = Math.min(state.activeIndex + 1, items.length - 1);
      highlightPickerItem(items, state.activeIndex);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      state.activeIndex = Math.max(state.activeIndex - 1, 0);
      highlightPickerItem(items, state.activeIndex);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const idx = state.activeIndex >= 0 ? state.activeIndex : 0;
      const target = state.matches[idx];
      if (target) selectStudentInPicker(prefix, target.studentId);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      dropdown.classList.add('hidden');
    }
  });
}

function highlightPickerItem(items, activeIdx) {
  items.forEach((btn, i) => {
    if (i === activeIdx) {
      btn.classList.add('bg-blue-50', 'ring-1', 'ring-inset', 'ring-blue-300');
      btn.scrollIntoView({ block: 'nearest' });
    } else {
      btn.classList.remove('bg-blue-50', 'ring-1', 'ring-inset', 'ring-blue-300');
    }
  });
}

// --- Student CRUD ---
function refreshStudentModalAdvisorPreview() {
  const grade = document.getElementById('student-grade')?.value || 'ม.1';
  const room = (document.getElementById('student-room')?.value || '').trim();
  const advInput = document.getElementById('student-advisor');
  if (!advInput) return;
  if (!room) {
    advInput.value = '';
    return;
  }
  const advisorMap = buildClassAdvisorMapFromTeachers();
  advInput.value = advisorMap[`${grade}/${room}`] || '-';
}

function openStudentModal(key = '') {
  document.getElementById('form-student').reset();
  document.getElementById('student-key').value = key;
  if (key && STATE.students[key]) {
    const s = STATE.students[key];
    document.getElementById('modal-student-title').textContent = 'แก้ไขข้อมูลนักเรียน';
    document.getElementById('student-number').value = s.number || '';
    document.getElementById('student-id').value = s.studentId;
    document.getElementById('student-name').value = s.name;
    document.getElementById('student-grade').value = s.grade;
    document.getElementById('student-room').value = s.room;
    document.getElementById('student-parent').value = s.parentName || '';
    document.getElementById('student-phone').value = s.parentPhone || '';
    document.getElementById('student-score').value = s.score ?? 100;
    document.getElementById('student-status').value = s.status || 'ปกติ';
  } else {
    document.getElementById('modal-student-title').textContent = 'เพิ่มข้อมูลนักเรียนใหม่';
  }
  refreshStudentModalAdvisorPreview();
  openModal('modal-student');
}

async function handleStudentSubmit(e) {
  e.preventDefault();
  const sid = document.getElementById('student-id').value.trim();
  const grade = document.getElementById('student-grade').value;
  const room = document.getElementById('student-room').value.trim();
  const advisorMap = buildClassAdvisorMapFromTeachers();
  const key = document.getElementById('student-key').value || `s_${sid.replace(/[^a-zA-Z0-9_-]/g, '') || Date.now()}`;
  const studentData = {
    number: document.getElementById('student-number').value.trim(),
    studentId: sid,
    name: document.getElementById('student-name').value.trim(),
    grade,
    room,
    advisor: advisorMap[`${grade}/${room}`] || '',
    parentName: document.getElementById('student-parent').value.trim(),
    parentPhone: document.getElementById('student-phone').value.trim(),
    score: Number(document.getElementById('student-score').value || 100),
    status: document.getElementById('student-status').value
  };

  STATE.students[key] = studentData;
  await fbSet(`students/${key}`, studentData);
  closeModal('modal-student');
  renderAllViews();
  showToast('บันทึกข้อมูลนักเรียนเรียบร้อยแล้ว', 'success');
}

async function deleteStudent(key) {
  const s = STATE.students[key];
  const label = s ? `${s.studentId} - ${s.name} (${s.grade}/${s.room})` : '';
  const ok = await showConfirmPopup({
    title: 'ยืนยันการลบข้อมูลนักเรียน',
    message: 'คุณต้องการลบข้อมูลนักเรียนรายนี้ออกจากระบบใช่หรือไม่?',
    highlight: label
  });
  if (!ok) return;
  delete STATE.students[key];
  await fbDelete(`students/${key}`);
  renderAllViews();
  showToast('ลบข้อมูลนักเรียนเรียบร้อยแล้ว', 'info');
}

// --- CSV Bulk Import for Students (Multi-File & Multi-Room Batch Support) ---
let csvBatchFiles = []; // Array of { name: string, buffer: ArrayBuffer }
let parsedCSVStudents = [];

function openCSVImportModal() {
  clearCSVQueue();
  openModal('modal-csv-import');
  lucide.createIcons();
}

function clearCSVQueue() {
  csvBatchFiles = [];
  parsedCSVStudents = [];
  const fileInput = document.getElementById('csv-file-input');
  if (fileInput) fileInput.value = '';
  document.getElementById('csv-file-name').textContent = 'คลิกเพื่อเลือกไฟล์ .CSV (เลือกพร้อมกันหลายไฟล์ / หลายห้องได้)';
  document.getElementById('csv-batch-summary')?.classList.add('hidden');
  document.getElementById('csv-preview-section').classList.add('hidden');
  document.getElementById('csv-confirm-import-btn').disabled = true;
}

function removeCSVFileFromQueue(index) {
  csvBatchFiles.splice(index, 1);
  if (csvBatchFiles.length === 0) {
    clearCSVQueue();
  } else {
    reparseSelectedCSV();
  }
}

async function handleCSVFileSelect(event) {
  const files = Array.from(event.target.files || []);
  if (files.length === 0) return;

  for (const file of files) {
    const buffer = await file.arrayBuffer();
    // Replace if same filename already queued, otherwise append to batch queue
    const existingIdx = csvBatchFiles.findIndex(f => f.name === file.name);
    if (existingIdx >= 0) {
      csvBatchFiles[existingIdx] = { name: file.name, buffer };
    } else {
      csvBatchFiles.push({ name: file.name, buffer });
    }
  }

  // Reset input so user can click again to add more files from other folders
  event.target.value = '';
  document.getElementById('csv-file-name').textContent = `เลือกแล้ว ${csvBatchFiles.length} ไฟล์ (คลิกเพื่อเพิ่มไฟล์ห้องอื่นอีกได้)`;
  reparseSelectedCSV();
}

function decodeCSVBuffer(buffer, encodingMode) {
  if (!buffer) return '';
  if (encodingMode === 'UTF-8') {
    return new TextDecoder('utf-8').decode(buffer);
  }
  if (encodingMode === 'windows-874') {
    return new TextDecoder('windows-874').decode(buffer);
  }
  // Auto-detect: try UTF-8 with fatal=true first; if invalid byte sequences exist (like TIS-620 from Thai Excel), fallback to windows-874
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder('windows-874').decode(buffer);
  }
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function splitGradeAndRoom(rawClass) {
  const cleaned = String(rawClass || '').trim().replace(/\s+/g, '');
  if (!cleaned) return { grade: 'ม.1', room: '1' };
  if (cleaned.includes('/')) {
    const [g, r] = cleaned.split('/');
    let grade = g.trim();
    if (/^[1-6]$/.test(grade)) grade = `ม.${grade}`;
    if (/^ปวช\.?[1-3]$/i.test(grade)) {
      grade = 'ปวช.' + grade.replace(/\D/g, '');
    }
    return { grade: grade || 'ม.1', room: (r || '1').trim() };
  }
  let gradeOnly = cleaned;
  if (/^ปวช\.?[1-3]$/i.test(gradeOnly)) {
    gradeOnly = 'ปวช.' + gradeOnly.replace(/\D/g, '');
  }
  return { grade: gradeOnly, room: '1' };
}

function parseSingleCSVText(text, sourceFileName) {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l.length > 0);

  if (lines.length === 0) return [];

  let idxNumber = 0;
  let idxStudentId = 1;
  let idxName = 2;
  let idxClass = 3;
  let idxAdvisor = 4;
  let idxParent = -1;
  let idxPhone = -1;

  const updateHeaderIndices = rowCols => {
    rowCols.forEach((col, idx) => {
      const c = col.replace(/\s+/g, '');
      if (/^เลขที่|no\.?|number/i.test(c)) idxNumber = idx;
      else if (/รหัส|studentid|id/i.test(c)) idxStudentId = idx;
      else if (/ชื่อ|name/i.test(c) && !/ผู้ปกครอง|ครู/i.test(c)) idxName = idx;
      else if (/ระดับชั้น|ชั้น|ห้อง|grade|class/i.test(c)) idxClass = idx;
      else if (/ครูที่ปรึกษา|ที่ปรึกษา|advisor|teacher/i.test(c)) idxAdvisor = idx;
      else if (/ผู้ปกครอง|parent/i.test(c)) idxParent = idx;
      else if (/เบอร์|โทร|phone|tel/i.test(c)) idxPhone = idx;
    });
  };

  const results = [];

  for (let r = 0; r < lines.length; r++) {
    const cols = parseCSVLine(lines[r]);
    if (cols.length < 2) continue;

    // Skip repeated header rows inside multi-room combined CSV files
    const isHeaderRow = cols.some(cell =>
      /^(เลขที่|รหัสประจำตัว|รหัสนักเรียน|ชื่อ-สกุล|ชื่อ-นามสกุล|ระดับชั้น)$/i.test(cell.replace(/\s+/g, ''))
    );
    if (isHeaderRow) {
      updateHeaderIndices(cols);
      continue;
    }

    let rawId = (cols[idxStudentId] || '').replace(/^['"]+|['"]+$/g, '').trim();
    const rawName = (cols[idxName] || '').trim();
    if (!rawId || !rawName) continue;

    // Preserve 5-digit leading zero if Excel stripped it (e.g., 9513 -> 09513)
    if (/^\d{4}$/.test(rawId)) {
      rawId = '0' + rawId;
    }

    const numberVal = idxNumber >= 0 ? (cols[idxNumber] || '').trim() : String(results.length + 1);
    const rawClass = idxClass >= 0 ? (cols[idxClass] || '').trim() : 'ม.1/1';
    const { grade, room } = splitGradeAndRoom(rawClass);

    let advisorVal = '';
    if (idxAdvisor >= 0 && cols.length > idxAdvisor) {
      if (idxParent === -1 && idxPhone === -1) {
        advisorVal = cols.slice(idxAdvisor).filter(Boolean).join(' ,');
      } else {
        advisorVal = (cols[idxAdvisor] || '').trim();
      }
    }

    const parentName = idxParent >= 0 ? (cols[idxParent] || '').trim() : '';
    const parentPhone = idxPhone >= 0 ? (cols[idxPhone] || '').trim() : '';

    results.push({
      number: numberVal,
      studentId: rawId,
      name: rawName,
      grade,
      room,
      advisor: advisorVal,
      parentName,
      parentPhone,
      score: 100,
      status: 'ปกติ',
      _sourceFile: sourceFileName
    });
  }

  return results;
}

function reparseSelectedCSV() {
  if (csvBatchFiles.length === 0) return;
  const encodingMode = document.getElementById('csv-encoding-select')?.value || 'auto';

  const combined = [];
  csvBatchFiles.forEach(fileObj => {
    const text = decodeCSVBuffer(fileObj.buffer, encodingMode);
    const rows = parseSingleCSVText(text, fileObj.name);
    combined.push(...rows);
  });

  parsedCSVStudents = combined;
  renderCSVPreviewTable();
}

function renderCSVPreviewTable() {
  const summaryBox = document.getElementById('csv-batch-summary');
  const roomChipsEl = document.getElementById('csv-room-chips');
  const fileChipsEl = document.getElementById('csv-file-chips');
  const section = document.getElementById('csv-preview-section');
  const countEl = document.getElementById('csv-preview-count');
  const tbody = document.getElementById('csv-preview-tbody');
  const confirmBtn = document.getElementById('csv-confirm-import-btn');

  if (parsedCSVStudents.length === 0) {
    summaryBox?.classList.add('hidden');
    section.classList.add('hidden');
    confirmBtn.disabled = true;
    showToast('ไม่พบแถวข้อมูลนักเรียนที่ถูกต้องในไฟล์ CSV ที่เลือก', 'warning');
    return;
  }

  // Group counts by classroom (e.g., ม.1/1: 26 คน, ม.1/2: 28 คน)
  const roomCounts = {};
  parsedCSVStudents.forEach(s => {
    const key = `${s.grade}/${s.room}`;
    roomCounts[key] = (roomCounts[key] || 0) + 1;
  });

  const sortedRooms = Object.entries(roomCounts).sort(([a], [b]) => a.localeCompare(b, 'th'));

  if (summaryBox && roomChipsEl && fileChipsEl) {
    summaryBox.classList.remove('hidden');
    roomChipsEl.innerHTML = sortedRooms.map(([roomName, cnt]) => `
      <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-900 text-xs font-bold">
        <span>ชั้น ${escapeHtml(roomName)}</span>
        <span class="px-1.5 py-0.2 rounded-full bg-white text-blue-800 text-[11px]">${cnt} คน</span>
      </span>
    `).join('');

    fileChipsEl.innerHTML = csvBatchFiles.map((f, idx) => `
      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs">
        <i data-lucide="file-text" class="w-3.5 h-3.5 text-emerald-600"></i>
        <span>${escapeHtml(f.name)}</span>
        <button type="button" onclick="removeCSVFileFromQueue(${idx})" class="text-slate-400 hover:text-rose-600 ml-1" title="เอาไฟล์นี้ออก">
          <i data-lucide="x" class="w-3.5 h-3.5"></i>
        </button>
      </span>
    `).join('');
  }

  section.classList.remove('hidden');
  confirmBtn.disabled = false;
  countEl.textContent = `รวมทั้งหมด ${parsedCSVStudents.length} คน จาก ${sortedRooms.length} ห้องเรียน (${csvBatchFiles.length} ไฟล์)`;

  tbody.innerHTML = parsedCSVStudents.slice(0, 150).map(s => `
    <tr>
      <td class="text-center font-semibold">${escapeHtml(s.number)}</td>
      <td class="font-mono font-bold text-blue-900">${escapeHtml(s.studentId)}</td>
      <td class="font-semibold text-slate-900">${escapeHtml(s.name)}</td>
      <td><span class="badge badge-info">${escapeHtml(s.grade)}/${escapeHtml(s.room)}</span></td>
      <td class="text-slate-600">${escapeHtml(s.advisor || '-')}</td>
      <td class="text-[11px] text-slate-400">${escapeHtml(s._sourceFile || '')}</td>
    </tr>
  `).join('');

  lucide.createIcons();
}

async function confirmCSVStudentImport() {
  if (parsedCSVStudents.length === 0) return;

  const btn = document.getElementById('csv-confirm-import-btn');
  const overwrite = document.getElementById('csv-overwrite-existing')?.checked ?? true;
  btn.disabled = true;
  btn.innerHTML = '<span>กำลังบันทึกข้อมูลทุกห้องขึ้น Firebase...</span>';

  const existingMap = {};
  Object.entries(STATE.students).forEach(([k, s]) => {
    if (s && s.studentId) {
      existingMap[String(s.studentId).trim()] = k;
    }
  });

  let addedCount = 0;
  let updatedCount = 0;
  const importedRooms = new Set();
  const advisorMap = buildClassAdvisorMapFromTeachers();
  const hasTeachersDB = Object.keys(STATE.teachers).length > 0;

  parsedCSVStudents.forEach(item => {
    const sid = String(item.studentId).trim();
    if (!sid) return;

    const classKey = `${item.grade}/${item.room}`;
    importedRooms.add(classKey);
    const authoritativeAdvisor = hasTeachersDB ? (advisorMap[classKey] || '') : item.advisor;
    const cleanItem = {
      number: item.number,
      studentId: sid,
      name: item.name,
      grade: item.grade,
      room: item.room,
      advisor: authoritativeAdvisor,
      parentName: item.parentName,
      parentPhone: item.parentPhone,
      score: 100,
      status: 'ปกติ'
    };

    const existingKey = existingMap[sid];
    if (existingKey) {
      if (overwrite) {
        const prev = STATE.students[existingKey];
        const nextClassKey = `${cleanItem.grade || prev.grade}/${cleanItem.room || prev.room}`;
        STATE.students[existingKey] = {
          ...prev,
          number: cleanItem.number || prev.number || '',
          studentId: sid,
          name: cleanItem.name || prev.name,
          grade: cleanItem.grade || prev.grade,
          room: cleanItem.room || prev.room,
          advisor: hasTeachersDB ? (advisorMap[nextClassKey] || '') : (cleanItem.advisor || prev.advisor || ''),
          parentName: cleanItem.parentName || prev.parentName || '',
          parentPhone: cleanItem.parentPhone || prev.parentPhone || ''
        };
        updatedCount++;
      }
    } else {
      const newKey = `s_${sid.replace(/[^a-zA-Z0-9_-]/g, '')}`;
      STATE.students[newKey] = cleanItem;
      existingMap[sid] = newKey;
      addedCount++;
    }
  });

  await fbPatch('students', STATE.students);

  btn.disabled = false;
  btn.innerHTML = '<i data-lucide="check-circle-2" class="w-4 h-4"></i><span>ยืนยันนำเข้าข้อมูลทุกห้อง</span>';
  closeModal('modal-csv-import');
  renderAllViews();
  showToast(`นำเข้าสำเร็จ ${importedRooms.size} ห้องเรียน! (เพิ่มใหม่ ${addedCount} คน, อัปเดต ${updatedCount} คน)`, 'success');
}

function downloadSampleStudentCSV() {
  const sampleRows = [
    ['เลขที่', 'รหัสประจำตัว', 'ชื่อ-สกุล', 'ระดับชั้น', 'ครูที่ปรึกษา'],
    ['1', '09513', 'ด.ช.กิตติพงศ์ รักเรียน', 'ม.1/1', '"นายบรรจง ทองกระจาย ,นายวรัชญ์ แจ่มแจ้ง"'],
    ['2', '09514', 'ด.ช.จิรายุ สุขใจ', 'ม.1/1', '"นายบรรจง ทองกระจาย ,นายวรัชญ์ แจ่มแจ้ง"'],
    ['1', '09601', 'ด.ช.ธนภัทร พนมดงรัก', 'ม.1/2', '"นางสาววิไลพร ดงรักเจริญ"'],
    ['2', '09602', 'ด.ญ.กชกร ตั้งใจเรียน', 'ม.1/2', '"นางสาววิไลพร ดงรักเจริญ"'],
    ['1', '08401', 'นายศราวุธ เกียรติพนม', 'ม.4/1', '"นายสมศักดิ์ เกียรติพนม"']
  ];
  const csvContent = '\uFEFF' + sampleRows.map(r => r.join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ตัวอย่างไฟล์นำเข้านักเรียนหลายห้อง_พนมดงรักวิทยา.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function deleteStudent(key) {
  const s = STATE.students[key];
  const label = s ? `${s.studentId} - ${s.name} (${s.grade}/${s.room})` : '';
  const ok = await showConfirmPopup({
    title: 'ยืนยันการลบข้อมูลนักเรียน',
    message: 'คุณต้องการลบข้อมูลนักเรียนรายนี้ออกจากระบบใช่หรือไม่?',
    highlight: label
  });
  if (!ok) return;
  delete STATE.students[key];
  await fbDelete(`students/${key}`);
  renderAllViews();
  showToast('ลบข้อมูลนักเรียนเรียบร้อยแล้ว', 'info');
}

// --- Teacher CRUD ---
function syncTeacherDeptFromAdvisorPicker() {
  const grade = document.getElementById('teacher-advisor-grade')?.value || '';
  const roomInput = document.getElementById('teacher-advisor-room');
  const deptInput = document.getElementById('teacher-department');
  if (!deptInput) return;

  const room = (roomInput?.value || '').trim();
  // Keep any non-advisor subject prefix (e.g., "สังคมศึกษา / ที่ปรึกษา ม.4/1" -> keep "สังคมศึกษา")
  const baseSubject = deptInput.value
    .replace(/(?:ครู)?ที่ปรึกษา\s*(?:ม\.?\s*[1-6]|ปวช\.?\s*[1-3])(?:\s*\/\s*\d+)?/gi, '')
    .replace(/(?:ม\.?\s*[1-6]|ปวช\.?\s*[1-3])\s*\/\s*\d+/gi, '')
    .replace(/^[\s/,-]+|[\s/,-]+$/g, '')
    .trim();

  if (!grade) {
    if (roomInput) roomInput.value = '';
    deptInput.value = baseSubject && baseSubject !== '-' ? baseSubject : '-';
    return;
  }

  const advisorTag = room ? `ที่ปรึกษา ${grade}/${room}` : `ที่ปรึกษา ${grade}/1`;
  deptInput.value = baseSubject && baseSubject !== '-' ? `${baseSubject} / ${advisorTag}` : advisorTag;
}

function openTeacherModal(key = '') {
  document.getElementById('form-teacher').reset();
  document.getElementById('teacher-key').value = key;
  const advGradeEl = document.getElementById('teacher-advisor-grade');
  const advRoomEl = document.getElementById('teacher-advisor-room');

  if (key && STATE.teachers[key]) {
    const t = STATE.teachers[key];
    document.getElementById('modal-teacher-title').textContent = 'แก้ไขข้อมูลครู';
    document.getElementById('teacher-citizen-id').value = t.citizenId;
    document.getElementById('teacher-name').value = t.name;
    document.getElementById('teacher-position').value = t.position || '';
    document.getElementById('teacher-department').value = t.department || '';
    document.getElementById('teacher-phone').value = t.phone || '';

    const advisedClasses = extractAdvisedClassesFromText(t.department || '');
    if (advisedClasses.length > 0) {
      const { grade, room } = splitGradeAndRoom(advisedClasses[0]);
      if (advGradeEl) advGradeEl.value = grade;
      if (advRoomEl) advRoomEl.value = room;
    } else {
      if (advGradeEl) advGradeEl.value = '';
      if (advRoomEl) advRoomEl.value = '';
    }
  } else {
    document.getElementById('modal-teacher-title').textContent = 'เพิ่มข้อมูลครู / บุคลากร';
    if (advGradeEl) advGradeEl.value = '';
    if (advRoomEl) advRoomEl.value = '';
  }
  openModal('modal-teacher');
}

async function handleTeacherSubmit(e) {
  e.preventDefault();
  const cid = document.getElementById('teacher-citizen-id').value.trim();
  if (!/^\d{13}$/.test(cid)) {
    showToast('กรุณากรอกเลขบัตรประชาชนให้ครบ 13 หลัก', 'warning');
    return;
  }
  const key = document.getElementById('teacher-key').value || `t_${cid}`;
  const teacherData = {
    citizenId: cid,
    name: document.getElementById('teacher-name').value.trim(),
    position: document.getElementById('teacher-position').value.trim(),
    department: document.getElementById('teacher-department').value.trim() || '-',
    phone: document.getElementById('teacher-phone').value.trim() || '-',
    createdAt: STATE.teachers[key]?.createdAt || new Date().toISOString()
  };

  STATE.teachers[key] = teacherData;
  await fbSet(`teachers/${key}`, teacherData);
  const updatedStudents = await syncStudentAdvisorsFromTeachers({ persistToFirebase: true });
  closeModal('modal-teacher');
  renderAllViews();
  showToast(
    updatedStudents > 0
      ? `บันทึกข้อมูลครูและอัปเดตครูที่ปรึกษาให้นักเรียน ${updatedStudents} คนเรียบร้อยแล้ว`
      : 'บันทึกข้อมูลครูเรียบร้อยแล้ว',
    'success'
  );
}

async function deleteTeacher(key) {
  const t = STATE.teachers[key];
  const label = t ? `${t.name} (${t.position || 'ครู'})` : '';
  const ok = await showConfirmPopup({
    title: 'ยืนยันการลบข้อมูลครู',
    message: 'คุณต้องการลบรายชื่อครู/บุคลากรท่านนี้ออกจากระบบใช่หรือไม่?',
    highlight: label
  });
  if (!ok) return;
  delete STATE.teachers[key];
  await fbDelete(`teachers/${key}`);
  await syncStudentAdvisorsFromTeachers({ persistToFirebase: true });
  renderAllViews();
  showToast('ลบข้อมูลครูและอัปเดตห้องที่ปรึกษาเรียบร้อยแล้ว', 'info');
}

// --- CSV Bulk Import for Teachers ---
let teacherCsvBatchFiles = [];
let parsedCSVTeachers = [];

function openTeacherCSVImportModal() {
  clearTeacherCSVQueue();
  openModal('modal-teacher-csv-import');
  lucide.createIcons();
}

function clearTeacherCSVQueue() {
  teacherCsvBatchFiles = [];
  parsedCSVTeachers = [];
  const fileInput = document.getElementById('teacher-csv-file-input');
  if (fileInput) fileInput.value = '';
  const nameEl = document.getElementById('teacher-csv-file-name');
  if (nameEl) nameEl.textContent = 'คลิกเพื่อเลือกไฟล์ .CSV รายชื่อครูจากคอมพิวเตอร์';
  document.getElementById('teacher-csv-warning')?.classList.add('hidden');
  document.getElementById('teacher-csv-preview-section')?.classList.add('hidden');
  const confirmBtn = document.getElementById('teacher-csv-confirm-btn');
  if (confirmBtn) confirmBtn.disabled = true;
}

async function handleTeacherCSVFileSelect(event) {
  const files = Array.from(event.target.files || []);
  if (files.length === 0) return;

  for (const file of files) {
    const buffer = await file.arrayBuffer();
    const existingIdx = teacherCsvBatchFiles.findIndex(f => f.name === file.name);
    if (existingIdx >= 0) {
      teacherCsvBatchFiles[existingIdx] = { name: file.name, buffer };
    } else {
      teacherCsvBatchFiles.push({ name: file.name, buffer });
    }
  }

  event.target.value = '';
  document.getElementById('teacher-csv-file-name').textContent =
    teacherCsvBatchFiles.length === 1
      ? `ไฟล์ที่เลือก: ${teacherCsvBatchFiles[0].name}`
      : `เลือกแล้ว ${teacherCsvBatchFiles.length} ไฟล์`;
  reparseSelectedTeacherCSV();
}

function findAdvisorClassroomsForTeacher(teacherName) {
  const cleanCore = String(teacherName || '')
    .replace(/^(ว่าที่\s*ร\.?ต\.?\s*(หญิง)?|ดร\.|ผอ\.|นางสาว|น\.ส\.|นาง|นาย|ครู)\s*/i, '')
    .trim();
  if (!cleanCore || cleanCore.length < 3) return '';

  const matchedRooms = new Set();
  Object.values(STATE.students).forEach(s => {
    if (s && s.advisor && String(s.advisor).includes(cleanCore)) {
      if (s.grade && s.room) matchedRooms.add(`${s.grade}/${s.room}`);
    }
  });
  if (matchedRooms.size === 0) return '';
  const sorted = Array.from(matchedRooms).sort((a, b) => thCollator.compare(a, b));
  return `ที่ปรึกษา ${sorted.join(', ')}`;
}

function parseSingleTeacherCSVText(text, defaultPosition) {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l.length > 0);

  if (lines.length === 0) return { rows: [], scientificCount: 0, invalidCount: 0 };

  let idxPos = -1;
  let idxDept = -1;
  let idxPhone = -1;

  const updateOptionalHeaderIndices = cols => {
    cols.forEach((col, idx) => {
      const c = col.replace(/\s+/g, '');
      if (/ตำแหน่ง|หน้าที่|position|role/i.test(c)) idxPos = idx;
      else if (/กลุ่มสาระ|ที่ปรึกษา|แผนก|department/i.test(c)) idxDept = idx;
      else if (/เบอร์|โทร|phone|tel/i.test(c)) idxPhone = idx;
    });
  };

  const rows = [];
  let scientificCount = 0;
  let invalidCount = 0;

  for (let r = 0; r < lines.length; r++) {
    const rawCols = parseCSVLine(lines[r]);
    const cols = rawCols.map(c => String(c || '').replace(/^['"]+|['"]+$/g, '').trim());
    if (cols.length < 2) continue;

    // Detect if this row contains a 13-digit citizen ID anywhere
    let cidIdx = -1;
    let cidVal = '';
    let hasScientific = false;

    for (let i = 0; i < cols.length; i++) {
      const digitsOnly = cols[i].replace(/[\s-]/g, '');
      if (/^\d{13}$/.test(digitsOnly)) {
        cidIdx = i;
        cidVal = digitsOnly;
        break;
      }
      if (/^\d{12}$/.test(digitsOnly)) {
        cidIdx = i;
        cidVal = '0' + digitsOnly;
        break;
      }
      if (/^\d+(\.\d+)?E\+\d+$/i.test(digitsOnly)) {
        hasScientific = true;
      }
    }

    // Header detection: if no 13-digit ID in row and contains header keywords
    const looksLikeHeader =
      cidIdx === -1 &&
      cols.some(c => /รหัสบัตร|เลขบัตร|บัตรประชาชน|ชื่อ-นามสกุล|ชื่อ-สกุล|citizen|teacher|name/i.test(c.replace(/\s+/g, '')));

    if (looksLikeHeader) {
      updateOptionalHeaderIndices(cols);
      continue;
    }

    if (hasScientific && cidIdx === -1) {
      scientificCount++;
      continue;
    }

    if (cidIdx === -1) {
      if (cols.some(Boolean)) invalidCount++;
      continue;
    }

    // Find teacher name: first non-ID cell containing Thai or English letters (ignoring pure row numbers or phone numbers)
    let nameIdx = -1;
    let nameVal = '';
    for (let i = 0; i < cols.length; i++) {
      if (i === cidIdx || i === idxPos || i === idxDept || i === idxPhone) continue;
      const val = cols[i];
      if (!val) continue;
      if (/^\d+$/.test(val)) continue; // skip sequence number column like 1, 2, 3
      if (/^0\d{8,9}$/.test(val.replace(/[\s-]/g, ''))) continue; // skip phone column
      if (/[ก-๙a-zA-Z]/.test(val)) {
        nameIdx = i;
        nameVal = val;
        break;
      }
    }

    if (!nameVal) {
      invalidCount++;
      continue;
    }

    // Extract optional position, department, phone from remaining columns
    let posVal = idxPos >= 0 && idxPos !== cidIdx && idxPos !== nameIdx ? cols[idxPos] || '' : '';
    let deptVal = idxDept >= 0 && idxDept !== cidIdx && idxDept !== nameIdx ? cols[idxDept] || '' : '';
    let phoneVal = idxPhone >= 0 && idxPhone !== cidIdx && idxPhone !== nameIdx ? cols[idxPhone] || '' : '';

    if (idxPos === -1 && idxDept === -1 && idxPhone === -1) {
      const extras = cols.filter((val, i) => i !== cidIdx && i !== nameIdx && val && !/^\d{1,3}$/.test(val));
      extras.forEach(ext => {
        const cleanDigits = ext.replace(/[\s-]/g, '');
        if (!phoneVal && /^0\d{8,9}$/.test(cleanDigits)) {
          phoneVal = ext;
        } else if (!posVal) {
          posVal = ext;
        } else if (!deptVal) {
          deptVal = ext;
        }
      });
    }

    const finalPos = posVal || defaultPosition || 'ครู';
    const finalDept = deptVal || '-';
    const finalPhone = phoneVal || '-';

    rows.push({
      citizenId: cidVal,
      name: nameVal,
      position: finalPos,
      department: finalDept,
      phone: finalPhone
    });
  }

  return { rows, scientificCount, invalidCount };
}

function reparseSelectedTeacherCSV() {
  if (teacherCsvBatchFiles.length === 0) return;
  const encodingMode = document.getElementById('teacher-csv-encoding-select')?.value || 'auto';
  const defaultPos = (document.getElementById('teacher-csv-default-pos')?.value || 'ครู').trim() || 'ครู';

  const combined = [];
  let totalScientific = 0;
  let totalInvalid = 0;

  teacherCsvBatchFiles.forEach(f => {
    const text = decodeCSVBuffer(f.buffer, encodingMode);
    const { rows, scientificCount, invalidCount } = parseSingleTeacherCSVText(text, defaultPos);
    combined.push(...rows);
    totalScientific += scientificCount;
    totalInvalid += invalidCount;
  });

  parsedCSVTeachers = combined;

  const warnEl = document.getElementById('teacher-csv-warning');
  if (warnEl) {
    const msgs = [];
    if (totalScientific > 0) {
      msgs.push(`⚠️ พบเลขบัตรประชาชนที่ถูก Excel ย่อเป็นเลขยกกำลัง (เช่น 1.32E+12) จำนวน ${totalScientific} แถว — กรุณาจัดรูปแบบคอลัมน์เลขบัตรใน Excel เป็น "ข้อความ (Text)" ก่อนบันทึกเป็น CSV`);
    }
    if (totalInvalid > 0) {
      msgs.push(`ℹ️ ข้ามแถวที่ไม่มีเลขบัตรประชาชน 13 หลัก หรือไม่มีชื่อครู จำนวน ${totalInvalid} แถว`);
    }
    if (msgs.length > 0) {
      warnEl.innerHTML = msgs.join('<br/>');
      warnEl.classList.remove('hidden');
    } else {
      warnEl.classList.add('hidden');
    }
  }

  renderTeacherCSVPreview();
}

function renderTeacherCSVPreview() {
  const section = document.getElementById('teacher-csv-preview-section');
  const countEl = document.getElementById('teacher-csv-preview-count');
  const tbody = document.getElementById('teacher-csv-preview-tbody');
  const confirmBtn = document.getElementById('teacher-csv-confirm-btn');

  if (parsedCSVTeachers.length === 0) {
    section?.classList.add('hidden');
    if (confirmBtn) confirmBtn.disabled = true;
    showToast('ไม่พบข้อมูลครูที่มีเลขบัตรประชาชน 13 หลักในไฟล์ CSV', 'warning');
    return;
  }

  section.classList.remove('hidden');
  confirmBtn.disabled = false;
  countEl.textContent = `พบข้อมูลครูพร้อมนำเข้าทั้งหมด ${parsedCSVTeachers.length} ท่าน`;

  tbody.innerHTML = parsedCSVTeachers.slice(0, 150).map((t, idx) => `
    <tr>
      <td class="text-center text-slate-500 font-semibold">${idx + 1}</td>
      <td class="font-semibold text-slate-900">${escapeHtml(t.name)}</td>
      <td><span class="font-mono font-bold text-blue-900">${escapeHtml(t.citizenId)}</span></td>
      <td><span class="badge badge-info">${escapeHtml(t.position)}</span></td>
      <td class="text-slate-600">${escapeHtml(t.department)}</td>
      <td class="text-slate-600">${escapeHtml(t.phone)}</td>
    </tr>
  `).join('');

  lucide.createIcons();
}

async function confirmTeacherCSVImport() {
  if (parsedCSVTeachers.length === 0) return;

  const btn = document.getElementById('teacher-csv-confirm-btn');
  const overwrite = document.getElementById('teacher-csv-overwrite')?.checked ?? true;
  btn.disabled = true;
  btn.innerHTML = '<span>กำลังบันทึกข้อมูลครูขึ้น Firebase...</span>';

  const existingByCid = {};
  Object.entries(STATE.teachers).forEach(([k, t]) => {
    if (t && t.citizenId) {
      existingByCid[String(t.citizenId).trim()] = k;
    }
  });

  let addedCount = 0;
  let updatedCount = 0;
  const nowIso = new Date().toISOString();

  parsedCSVTeachers.forEach(item => {
    const cid = String(item.citizenId).trim();
    if (!/^\d{13}$/.test(cid)) return;

    const existingKey = existingByCid[cid];
    if (existingKey) {
      if (overwrite) {
        const prev = STATE.teachers[existingKey];
        STATE.teachers[existingKey] = {
          ...prev,
          citizenId: cid,
          name: item.name || prev.name,
          position: item.position || prev.position || 'ครู',
          department: item.department && item.department !== '-' ? item.department : (prev.department || '-'),
          phone: item.phone && item.phone !== '-' ? item.phone : (prev.phone || '-')
        };
        updatedCount++;
      }
    } else {
      const newKey = `t_${cid}`;
      STATE.teachers[newKey] = {
        citizenId: cid,
        name: item.name,
        position: item.position || 'ครู',
        department: item.department || '-',
        phone: item.phone || '-',
        createdAt: nowIso
      };
      existingByCid[cid] = newKey;
      addedCount++;
    }
  });

  await fbPatch('teachers', STATE.teachers);
  const syncedStudentCount = await syncStudentAdvisorsFromTeachers({ persistToFirebase: true });

  btn.disabled = false;
  btn.innerHTML = '<i data-lucide="check-circle-2" class="w-4 h-4"></i><span>ยืนยันนำเข้าข้อมูลครู</span>';
  closeModal('modal-teacher-csv-import');
  renderAllViews();
  showToast(
    `นำเข้าข้อมูลครูสำเร็จ! (เพิ่มใหม่ ${addedCount} ท่าน, อัปเดต ${updatedCount} ท่าน${syncedStudentCount > 0 ? `, ซิงค์ครูที่ปรึกษานักเรียน ${syncedStudentCount} คน` : ''})`,
    'success'
  );
}

function downloadSampleTeacherCSV() {
  const sampleRows = [
    ['รหัสบัตรประชาชน', 'ชื่อ-นามสกุล', 'ตำแหน่ง', 'กลุ่มสาระ / ที่ปรึกษา', 'เบอร์โทรศัพท์'],
    ['3321000514864', 'นายมนัด เทศทอง', 'ครู', '', ''],
    ['3310100098632', 'นางสาวธนัชพร จะเมาะดี', 'ครู', '', ''],
    ['1320500185382', 'นายบรรจง ทองกระจาย', 'ครู', 'ที่ปรึกษา ม.1/1', '']
  ];
  const csvContent = '\uFEFF' + sampleRows.map(r => r.join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ตัวอย่างไฟล์นำเข้าข้อมูลครู_พนมดงรักวิทยา.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// --- Leave Permission CRUD ---
function openLeaveModal() {
  document.getElementById('form-leave').reset();
  document.getElementById('leave-date').value = new Date().toISOString().slice(0, 10);
  document.getElementById('leave-time-out').value = '10:30';

  const syncStudentParent = st => {
    if (st) {
      document.getElementById('leave-parent-name').value = st.parentName || '';
      document.getElementById('leave-parent-phone').value = st.parentPhone || '';
    }
  };
  initStudentPicker('leave', { onSelect: syncStudentParent });
  openModal('modal-leave');
  lucide.createIcons();
}

async function handleLeaveSubmit(e) {
  e.preventDefault();
  const sid = document.getElementById('leave-student-select').value.trim();
  if (!sid) {
    showToast('กรุณาพิมพ์ค้นหาและคลิกเลือกนักเรียนจากรายการ', 'warning');
    document.getElementById('leave-student-search')?.focus();
    return;
  }
  const st = Object.values(STATE.students).find(s => s.studentId === sid);
  const key = `l_${Date.now()}`;

  const isTeacher = STATE.currentUser?.role === 'teacher';
  const leaveData = {
    studentId: sid,
    studentName: st ? st.name : sid,
    studentClass: st ? `${st.grade}/${st.room}` : '-',
    studentAdvisor: st?.advisor || '',
    date: document.getElementById('leave-date').value,
    timeOut: document.getElementById('leave-time-out').value,
    timeIn: document.getElementById('leave-time-in').value,
    reason: document.getElementById('leave-reason').value.trim(),
    parentName: document.getElementById('leave-parent-name').value.trim(),
    parentPhone: document.getElementById('leave-parent-phone').value.trim(),
    status: isTeacher ? 'อนุมัติแล้ว' : 'รออนุมัติ',
    approvedBy: isTeacher ? STATE.currentUser.name : '-',
    createdAt: new Date().toISOString()
  };

  STATE.leaves[key] = leaveData;
  await fbSet(`leaves/${key}`, leaveData);
  closeModal('modal-leave');
  renderAllViews();

  if (!isTeacher) {
    openLeaveQrModal(key);
    showToast('สร้าง QR Code แล้ว! นำให้ครูที่ปรึกษาสแกนเพื่ออนุมัติได้เลย', 'success');
  } else {
    showToast('บันทึกคำขออนุญาตออกนอกบริเวณโรงเรียนเรียบร้อยแล้ว', 'success');
  }
}

// --- QR Code Generation & Teacher Scan-to-Approve Flow ---

function buildLeaveApprovalUrl(leaveKey) {
  const cleanBase =
    window.location.origin && window.location.origin !== 'null'
      ? `${window.location.origin}${window.location.pathname}`
      : window.location.href.split('?')[0].split('#')[0];
  return `${cleanBase}?approveLeave=${encodeURIComponent(leaveKey)}`;
}

function clearApproveQueryParam() {
  try {
    if (window.location.search.includes('approveLeave=')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('approveLeave');
      window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
    }
  } catch {
    // ignore on file:// if restricted
  }
}

function renderQrCodeGraphic(containerEl, targetUrl) {
  if (!containerEl) return;
  try {
    if (typeof qrcode === 'function') {
      const qr = qrcode(0, 'M');
      qr.addData(targetUrl);
      qr.make();
      containerEl.innerHTML = qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
      return;
    }
  } catch (err) {
    console.warn('Local QR SVG fallback to image API:', err);
  }
  const fallbackSrc = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&data=${encodeURIComponent(targetUrl)}`;
  containerEl.innerHTML = `<img src="${fallbackSrc}" alt="QR Code อนุมัติออกนอกโรงเรียน" class="w-52 h-52 rounded-lg" />`;
}

function openLeaveQrModal(key) {
  if (!STATE.leaves[key]) {
    showToast('ไม่พบข้อมูลคำขออนุญาตนี้', 'warning');
    return;
  }
  STATE.activeQrLeaveKey = key;
  renderLeaveQrModalContent(key, true);
  openModal('modal-leave-qr');
  lucide.createIcons();
}

function closeLeaveQrModal() {
  STATE.activeQrLeaveKey = null;
  closeModal('modal-leave-qr');
}

function renderLeaveQrModalContent(key, regenerateQr = true) {
  const l = STATE.leaves[key];
  const bannerEl = document.getElementById('leave-qr-status-banner');
  const qrBoxEl = document.getElementById('leave-qr-box');
  const detailsEl = document.getElementById('leave-qr-details');
  if (!l || !bannerEl || !detailsEl) return;

  const st = Object.values(STATE.students).find(s => String(s.studentId).trim() === String(l.studentId).trim());
  const advisorText = l.studentAdvisor || st?.advisor || 'ครูที่ปรึกษา / ครูเวร';

  if (l.status === 'อนุมัติแล้ว') {
    bannerEl.className = 'p-3 rounded-2xl border border-emerald-300 bg-emerald-50 text-emerald-800 text-sm font-bold flex items-center justify-center gap-2';
    bannerEl.innerHTML = `<i data-lucide="check-circle-2" class="w-5 h-5 text-emerald-600 shrink-0"></i><span>อนุมัติแล้ว (โดย ${escapeHtml(l.approvedBy || 'ครู')})</span>`;
  } else if (l.status === 'ไม่อนุมัติ') {
    bannerEl.className = 'p-3 rounded-2xl border border-rose-300 bg-rose-50 text-rose-800 text-sm font-bold flex items-center justify-center gap-2';
    bannerEl.innerHTML = `<i data-lucide="x-circle" class="w-5 h-5 text-rose-600 shrink-0"></i><span>ไม่อนุมัติ (โดย ${escapeHtml(l.approvedBy || 'ครู')})</span>`;
  } else {
    bannerEl.className = 'p-3 rounded-2xl border border-amber-300 bg-amber-50 text-amber-900 text-sm font-bold flex items-center justify-center gap-2';
    bannerEl.innerHTML = `<span class="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping shrink-0"></span><span>รอครูที่ปรึกษาสแกน QR เพื่ออนุมัติ</span>`;
  }

  if (regenerateQr && qrBoxEl) {
    const approveUrl = buildLeaveApprovalUrl(key);
    renderQrCodeGraphic(qrBoxEl, approveUrl);
  }

  detailsEl.innerHTML = `
    <div class="flex justify-between gap-2"><span class="text-slate-500">นักเรียน:</span><span class="font-bold text-slate-900 text-right">${escapeHtml(l.studentName)} (${escapeHtml(l.studentClass || '-')})</span></div>
    <div class="flex justify-between gap-2"><span class="text-slate-500">รหัสประจำตัว:</span><span class="font-mono font-semibold text-blue-900">${escapeHtml(l.studentId)}</span></div>
    <div class="flex justify-between gap-2"><span class="text-slate-500">ครูที่ปรึกษา:</span><span class="font-medium text-slate-800 text-right">${escapeHtml(advisorText)}</span></div>
    <div class="flex justify-between gap-2"><span class="text-slate-500">วันที่ / เวลาออก:</span><span class="font-semibold text-slate-900">${escapeHtml(l.date)} • ${escapeHtml(l.timeOut)}${l.timeIn ? ` - ${escapeHtml(l.timeIn)}` : ''} น.</span></div>
    <div class="pt-1 border-t border-slate-200/80"><span class="text-slate-500">เหตุผล:</span> <span class="font-medium text-slate-900">${escapeHtml(l.reason)}</span></div>
    <div><span class="text-slate-500">ผู้ปกครอง:</span> <span class="font-medium text-slate-800">${escapeHtml(l.parentName)} (${escapeHtml(l.parentPhone)})</span></div>
  `;
}

async function copyLeaveQrLink() {
  if (!STATE.activeQrLeaveKey) return;
  const url = buildLeaveApprovalUrl(STATE.activeQrLeaveKey);
  try {
    await navigator.clipboard.writeText(url);
    showToast('คัดลอกลิงก์สำหรับส่งให้ครูอนุมัติแล้ว', 'success');
  } catch {
    showToast('ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาให้ครูสแกน QR Code', 'warning');
  }
}

function renderQrLoginBanner() {
  const banner = document.getElementById('qr-login-banner');
  const detail = document.getElementById('qr-login-banner-detail');
  if (!banner || !detail) return;

  const key = STATE.pendingApproveLeaveKey;
  if (!key) {
    banner.classList.add('hidden');
    return;
  }

  const l = STATE.leaves[key];
  banner.classList.remove('hidden');
  if (l) {
    detail.innerHTML = `คำขอของ <strong>${escapeHtml(l.studentName)} (${escapeHtml(l.studentClass || '-')})</strong> • วันที่ ${escapeHtml(l.date)} เวลา ${escapeHtml(l.timeOut)} น.<br/>เหตุผล: <strong>${escapeHtml(l.reason)}</strong>`;
  } else {
    detail.textContent = 'กำลังโหลดรายละเอียดคำขออนุญาตของนักเรียน...';
  }
  lucide.createIcons();
}

function openLeaveApproveModal(key) {
  const l = STATE.leaves[key];
  if (!l) {
    showToast('ไม่พบรายการคำขออนุญาตนี้ หรือรายการถูกลบไปแล้ว', 'warning');
    return;
  }
  STATE.activeApproveLeaveKey = key;
  renderLeaveApproveModalContent(key);
  openModal('modal-leave-approve');
  lucide.createIcons();
}

function closeLeaveApproveModal() {
  STATE.activeApproveLeaveKey = null;
  closeModal('modal-leave-approve');
}

function renderLeaveApproveModalContent(key) {
  const l = STATE.leaves[key];
  const bodyEl = document.getElementById('leave-approve-body');
  const actionsEl = document.getElementById('leave-approve-actions');
  if (!l || !bodyEl || !actionsEl) return;

  const st = Object.values(STATE.students).find(s => String(s.studentId).trim() === String(l.studentId).trim());
  const advisorText = l.studentAdvisor || st?.advisor || '-';
  const cleanPhone = String(l.parentPhone || '').replace(/[^0-9+]/g, '');

  bodyEl.innerHTML = `
    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-sm">
      <div class="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
        <div>
          <div class="text-base font-bold text-slate-900">${escapeHtml(l.studentName)}</div>
          <div class="text-xs text-slate-500">รหัสประจำตัว ${escapeHtml(l.studentId)} • ชั้น ${escapeHtml(l.studentClass || '-')}</div>
        </div>
        <span class="badge ${getLeaveBadgeClass(l.status)}">${escapeHtml(l.status)}</span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <div><span class="text-slate-500">วันที่ขออนุญาต:</span> <strong class="text-slate-900">${escapeHtml(l.date)}</strong></div>
        <div><span class="text-slate-500">เวลาออก-กลับ:</span> <strong class="text-slate-900">${escapeHtml(l.timeOut)}${l.timeIn ? ` - ${escapeHtml(l.timeIn)}` : ''} น.</strong></div>
        <div class="sm:col-span-2"><span class="text-slate-500">ครูที่ปรึกษา:</span> <strong class="text-slate-800">${escapeHtml(advisorText)}</strong></div>
      </div>
      <div class="p-3 rounded-xl bg-white border border-slate-200/80 text-xs space-y-1">
        <div class="text-slate-500 font-semibold">เหตุผล / สถานที่ที่จะไป:</div>
        <div class="text-sm font-semibold text-slate-900">${escapeHtml(l.reason)}</div>
      </div>
      <div class="flex items-center justify-between gap-2 pt-1 text-xs">
        <div>
          <span class="text-slate-500">ผู้ปกครองที่รับรอง:</span>
          <strong class="text-slate-900">${escapeHtml(l.parentName)} (${escapeHtml(l.parentPhone)})</strong>
        </div>
        ${cleanPhone ? `
          <a href="tel:${escapeHtml(cleanPhone)}" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold shrink-0">
            <i data-lucide="phone" class="w-3.5 h-3.5"></i>
            <span>โทรหาผู้ปกครอง</span>
          </a>
        ` : ''}
      </div>
      ${l.approvedBy && l.approvedBy !== '-' ? `
        <div class="text-xs text-emerald-700 font-medium pt-1 border-t border-slate-200/70">
          ✓ ดำเนินการล่าสุดโดย: ${escapeHtml(l.approvedBy)}
        </div>
      ` : ''}
    </div>
  `;

  actionsEl.innerHTML = `
    <button type="button" onclick="approveLeaveFromQrModal('${key}', 'ไม่อนุมัติ')"
      class="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm flex items-center justify-center gap-1.5 shadow-xs">
      <i data-lucide="x-circle" class="w-4 h-4"></i>
      <span>ไม่อนุมัติ</span>
    </button>
    <button type="button" onclick="approveLeaveFromQrModal('${key}', 'อนุมัติแล้ว')"
      class="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20">
      <i data-lucide="check-circle-2" class="w-4 h-4"></i>
      <span>อนุมัติให้ออกนอกโรงเรียน</span>
    </button>
  `;
}

async function approveLeaveFromQrModal(key, status) {
  await updateLeaveStatus(key, status);
  closeLeaveApproveModal();
}

async function updateLeaveStatus(key, status) {
  if (!STATE.leaves[key]) return;
  STATE.leaves[key].status = status;
  STATE.leaves[key].approvedBy = STATE.currentUser?.name || 'ครูเวร';
  await fbSet(`leaves/${key}`, STATE.leaves[key]);
  renderAllViews();
  showToast(`ปรับสถานะคำขอเป็น "${status}" แล้ว`, 'success');
}

async function deleteLeave(key) {
  const l = STATE.leaves[key];
  const label = l ? `${l.studentName} (${l.date} เวลา ${l.timeOut} น.)` : '';
  const ok = await showConfirmPopup({
    title: 'ยืนยันการลบใบขออนุญาต',
    message: 'คุณต้องการลบรายการขออนุญาตออกนอกบริเวณโรงเรียนนี้ใช่หรือไม่?',
    highlight: label
  });
  if (!ok) return;
  delete STATE.leaves[key];
  await fbDelete(`leaves/${key}`);
  renderAllViews();
  showToast('ลบรายการขออนุญาตแล้ว', 'info');
}

// --- Behavior Log & Cloudinary Upload ---
let selectedBehaviorFile = null;

function openBehaviorModal() {
  document.getElementById('form-behavior').reset();
  selectedBehaviorFile = null;
  document.getElementById('behavior-image-preview-wrap').classList.add('hidden');
  document.getElementById('behavior-upload-placeholder').classList.remove('hidden');
  initStudentPicker('behavior');
  document.getElementById('behavior-date').value = new Date().toISOString().slice(0, 10);
  openModal('modal-behavior');
  lucide.createIcons();
}

function selectBehaviorPreset(category, points) {
  document.getElementById('behavior-category').value = category;
  document.getElementById('behavior-points').value = points;
}

function previewBehaviorImage(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  selectedBehaviorFile = file;
  const reader = new FileReader();
  reader.onload = e => {
    document.getElementById('behavior-image-preview').src = e.target.result;
    document.getElementById('behavior-image-preview-wrap').classList.remove('hidden');
    document.getElementById('behavior-upload-placeholder').classList.add('hidden');
  };
  reader.readAsDataURL(file);
}

async function handleBehaviorSubmit(e) {
  e.preventDefault();
  const sid = document.getElementById('behavior-student-select').value.trim();
  if (!sid) {
    showToast('กรุณาพิมพ์ค้นหาและคลิกเลือกนักเรียนที่กระทำผิดจากรายการ', 'warning');
    document.getElementById('behavior-student-search')?.focus();
    return;
  }

  const submitBtn = document.getElementById('behavior-submit-btn');
  const statusEl = document.getElementById('behavior-upload-status');
  submitBtn.disabled = true;

  let uploadedImageUrl = '';
  try {
    if (selectedBehaviorFile) {
      statusEl.classList.remove('hidden');
      uploadedImageUrl = await uploadToCloudinary(selectedBehaviorFile);
    }
  } catch (err) {
    console.error(err);
    showToast('อัปโหลดรูปไป Cloudinary ไม่สำเร็จ ระบบจะบันทึกข้อมูลโดยใช้ภาพตัวอย่างในเครื่องแทน', 'warning');
    uploadedImageUrl = document.getElementById('behavior-image-preview').src || '';
  } finally {
    statusEl.classList.add('hidden');
    submitBtn.disabled = false;
  }

  const studentEntry = Object.entries(STATE.students).find(([, s]) => s.studentId === sid);
  const st = studentEntry ? studentEntry[1] : null;
  const points = Number(document.getElementById('behavior-points').value || 0);
  const key = `b_${Date.now()}`;

  const behaviorData = {
    studentId: sid,
    studentName: st ? st.name : sid,
    studentClass: st ? `${st.grade}/${st.room}` : '-',
    category: document.getElementById('behavior-category').value,
    points,
    date: document.getElementById('behavior-date').value,
    location: document.getElementById('behavior-location').value.trim(),
    detail: document.getElementById('behavior-detail').value.trim(),
    imageUrl: uploadedImageUrl,
    recordedBy: STATE.currentUser?.name || 'ครูฝ่ายปกครอง',
    createdAt: new Date().toISOString()
  };

  STATE.behaviors[key] = behaviorData;
  await fbSet(`behaviors/${key}`, behaviorData);

  // Automatically deduct student behavior points
  if (studentEntry) {
    const [stKey, stObj] = studentEntry;
    const newScore = Math.max(0, Number(stObj.score ?? 100) - points);
    stObj.score = newScore;
    if (newScore <= 60 && stObj.status === 'ปกติ') {
      stObj.status = 'เฝ้าระวัง';
    }
    STATE.students[stKey] = stObj;
    await fbSet(`students/${stKey}`, stObj);
  }

  closeModal('modal-behavior');
  renderAllViews();
  showToast('บันทึกพฤติกรรมและอัปเดตคะแนนความประพฤติเรียบร้อยแล้ว', 'success');
}

async function deleteBehavior(key) {
  const b = STATE.behaviors[key];
  const label = b ? `${b.studentName} - ${b.category} (-${b.points} คะแนน)` : '';
  const ok = await showConfirmPopup({
    title: 'ยืนยันการลบประวัติพฤติกรรม',
    message: 'คุณต้องการลบรายการบันทึกพฤติกรรมนี้ใช่หรือไม่?',
    highlight: label
  });
  if (!ok) return;
  delete STATE.behaviors[key];
  await fbDelete(`behaviors/${key}`);
  renderAllViews();
  showToast('ลบรายการบันทึกพฤติกรรมแล้ว', 'info');
}

// --- CSV Bulk Import for Behavior Logs ---
let behaviorCsvBatchFiles = [];
let parsedCSVBehaviors = [];

const BEHAVIOR_DEFAULT_POINTS_MAP = {
  'หนีเรียน': 10,
  'สูบบุหรี่': 20,
  'ดื่มน้ำกระท่อม': 25,
  'เสพยาบ้า': 50,
  'ทะเลาะวิวาท': 20,
  'ระเบียบการแต่งกาย': 5,
  'อื่นๆ': 10
};

function openBehaviorCSVImportModal() {
  clearBehaviorCSVQueue();
  const dateInput = document.getElementById('behavior-csv-date');
  if (dateInput && !dateInput.value) {
    dateInput.value = new Date().toISOString().slice(0, 10);
  }
  openModal('modal-behavior-csv-import');
  lucide.createIcons();
}

function onBehaviorCSVCategoryChange() {
  const cat = document.getElementById('behavior-csv-category')?.value || 'หนีเรียน';
  const ptsEl = document.getElementById('behavior-csv-points');
  if (ptsEl && BEHAVIOR_DEFAULT_POINTS_MAP[cat] !== undefined) {
    ptsEl.value = BEHAVIOR_DEFAULT_POINTS_MAP[cat];
  }
  reparseSelectedBehaviorCSV();
}

function clearBehaviorCSVQueue() {
  behaviorCsvBatchFiles = [];
  parsedCSVBehaviors = [];
  const fileInput = document.getElementById('behavior-csv-file-input');
  if (fileInput) fileInput.value = '';
  const nameEl = document.getElementById('behavior-csv-file-name');
  if (nameEl) nameEl.textContent = 'คลิกเพื่อเลือกไฟล์ .CSV สถิติพฤติกรรมนักเรียน';
  document.getElementById('behavior-csv-preview-section')?.classList.add('hidden');
  const confirmBtn = document.getElementById('behavior-csv-confirm-btn');
  if (confirmBtn) confirmBtn.disabled = true;
}

async function handleBehaviorCSVFileSelect(event) {
  const files = Array.from(event.target.files || []);
  if (files.length === 0) return;

  for (const file of files) {
    const buffer = await file.arrayBuffer();
    const existingIdx = behaviorCsvBatchFiles.findIndex(f => f.name === file.name);
    if (existingIdx >= 0) {
      behaviorCsvBatchFiles[existingIdx] = { name: file.name, buffer };
    } else {
      behaviorCsvBatchFiles.push({ name: file.name, buffer });
    }
  }

  event.target.value = '';
  document.getElementById('behavior-csv-file-name').textContent =
    behaviorCsvBatchFiles.length === 1
      ? `ไฟล์ที่เลือก: ${behaviorCsvBatchFiles[0].name}`
      : `เลือกแล้ว ${behaviorCsvBatchFiles.length} ไฟล์ (คลิกเพื่อเพิ่มไฟล์อีกได้)`;
  reparseSelectedBehaviorCSV();
}

function normalizeStudentNameKey(rawName) {
  const full = String(rawName || '').trim().replace(/\s+/g, '');
  const core = String(rawName || '')
    .trim()
    .replace(/^(เด็กชาย|เด็กหญิง|ด\.?ช\.?|ด\.?ญ\.?|นางสาว|น\.?ส\.?|นาย|นาง)\s*/i, '')
    .replace(/\s+/g, '');
  return { full, core };
}

function normalizeClassroomText(rawClass) {
  const c = String(rawClass || '').trim().replace(/\s+/g, '');
  if (!c) return '';
  const { grade, room } = splitGradeAndRoom(c);
  return `${grade}/${room}`;
}

function buildStudentMatcher() {
  const byId = {};
  const byFullAndClass = {};
  const byCoreAndClass = {};
  const byFullOnly = {};
  const byCoreOnly = {};

  Object.entries(STATE.students).forEach(([key, s]) => {
    if (!s) return;
    const sid = String(s.studentId || '').trim();
    const cls = `${s.grade || ''}/${s.room || ''}`;
    const { full, core } = normalizeStudentNameKey(s.name);

    if (sid) {
      byId[sid] = [key, s];
      if (/^0\d+$/.test(sid)) byId[sid.replace(/^0+/, '')] = [key, s];
    }
    if (full && cls) byFullAndClass[`${full}|${cls}`] = [key, s];
    if (core && cls) byCoreAndClass[`${core}|${cls}`] = [key, s];
    if (full) {
      byFullOnly[full] = byFullOnly[full] ? 'AMBIGUOUS' : [key, s];
    }
    if (core) {
      byCoreOnly[core] = byCoreOnly[core] ? 'AMBIGUOUS' : [key, s];
    }
  });

  return (rawId, rawName, rawClass) => {
    const cleanId = String(rawId || '').trim();
    if (cleanId && byId[cleanId]) return byId[cleanId];
    if (/^\d{4}$/.test(cleanId) && byId['0' + cleanId]) return byId['0' + cleanId];

    const normClass = normalizeClassroomText(rawClass);
    const { full, core } = normalizeStudentNameKey(rawName);

    if (full && normClass && byFullAndClass[`${full}|${normClass}`]) {
      return byFullAndClass[`${full}|${normClass}`];
    }
    if (core && normClass && byCoreAndClass[`${core}|${normClass}`]) {
      return byCoreAndClass[`${core}|${normClass}`];
    }
    if (full && Array.isArray(byFullOnly[full])) {
      return byFullOnly[full];
    }
    if (core && Array.isArray(byCoreOnly[core])) {
      return byCoreOnly[core];
    }
    return null;
  };
}

function inferCategoryFromText(text, fallbackCategory) {
  const t = String(text || '');
  if (/หนีเรียน|ขาดเรียน/i.test(t)) return 'หนีเรียน';
  if (/บุหรี่/i.test(t)) return 'สูบบุหรี่';
  if (/กระท่อม|มึนเมา|สุรา/i.test(t)) return 'ดื่มน้ำกระท่อม';
  if (/ยาบ้า|เสพติด/i.test(t)) return 'เสพยาบ้า';
  if (/ทะเลาะ|วิวาท/i.test(t)) return 'ทะเลาะวิวาท';
  if (/แต่งกาย|ทรงผม|ระเบียบ/i.test(t)) return 'ระเบียบการแต่งกาย';
  return fallbackCategory || 'หนีเรียน';
}

function normalizeCSVDate(rawDate, fallbackDate) {
  const d = String(rawDate || '').trim();
  if (!d) return fallbackDate;
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  const slashMatch = d.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (slashMatch) {
    let [, p1, p2, yr] = slashMatch;
    let yearNum = Number(yr);
    if (yearNum > 2400) yearNum -= 543; // Convert Thai Buddhist year (พ.ศ.) to ค.ศ.
    const day = p1.padStart(2, '0');
    const month = p2.padStart(2, '0');
    return `${yearNum}-${month}-${day}`;
  }
  return fallbackDate;
}

function parseSingleBehaviorCSVText(text, defaults, matchStudent) {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l.length > 0);

  if (lines.length === 0) return [];

  // Default column indices matching user's Excel (สถิติ.xlsx):
  // Col 0: ลำดับ | Col 1: รายชื่อนักเรียนที่หนีเรียน | Col 2: ชั้น | Col 3: วิชา
  let idxSeq = 0;
  let idxStudentId = -1;
  let idxName = 1;
  let idxClass = 2;
  let idxDetail = 3;
  let idxLocation = -1;
  let idxCategory = -1;
  let idxPoints = -1;
  let idxDate = -1;
  let headerImpliedCategory = '';

  const applyHeaderMapping = cols => {
    idxSeq = -1;
    idxStudentId = -1;
    idxName = -1;
    idxClass = -1;
    idxDetail = -1;
    idxLocation = -1;
    idxCategory = -1;
    idxPoints = -1;
    idxDate = -1;

    cols.forEach((col, idx) => {
      const c = col.replace(/\s+/g, '');
      // Check if header title itself mentions an offense like "รายชื่อนักเรียนที่หนีเรียน"
      if (/หนีเรียน|บุหรี่|กระท่อม|ยาบ้า|เสพติด|ทะเลาะ|แต่งกาย/.test(c)) {
        headerImpliedCategory = inferCategoryFromText(c, '');
      }

      if (/^(ลำดับ|ลำดับที่|ที่|เลขที่|no\.?)$/i.test(c)) idxSeq = idx;
      else if (/รหัสประจำตัว|รหัสนักเรียน|^รหัส$|studentid/i.test(c)) idxStudentId = idx;
      else if ((/รายชื่อ|ชื่อ-สกุล|ชื่อ-นามสกุล|ชื่อนักเรียน|^ชื่อ$|name/i.test(c)) && !/วิชา|ผู้บันทึก|ครู/i.test(c)) idxName = idx;
      else if (/^(ชั้น|ระดับชั้น|ห้อง|ชั้นเรียน|ระดับชั้น\/ห้อง|class|grade)$/i.test(c)) idxClass = idx;
      else if (/^(ประเภท|ประเภทพฤติกรรม|หมวดหมู่|หมวดหมู่การกระทำผิด|พฤติกรรม|category)$/i.test(c)) idxCategory = idx;
      else if (/คะแนน|หักคะแนน|แต้ม|points/i.test(c)) idxPoints = idx;
      else if (/วันที่|วันเดือนปี|date/i.test(c)) idxDate = idx;
      else if (/สถานที่|จุดเกิดเหตุ|บริเวณ|location/i.test(c)) idxLocation = idx;
      else if (/วิชา|รายวิชา|ชื่อวิชา|คาบ|รายละเอียด|สาเหตุ|หมายเหตุ|detail|subject/i.test(c)) idxDetail = idx;
    });
  };

  const results = [];

  for (let r = 0; r < lines.length; r++) {
    const rawCols = parseCSVLine(lines[r]);
    const cols = rawCols.map(c => String(c || '').replace(/^['"]+|['"]+$/g, '').trim());
    if (cols.length < 2) continue;

    // Detect header row
    const isHeaderRow = cols.some(cell =>
      /^(ลำดับ|ลำดับที่|รายชื่อนักเรียน.*|ชื่อ-สกุล|ชื่อ-นามสกุล|ชั้น|ระดับชั้น|วิชา|ประเภทพฤติกรรม)$/i.test(cell.replace(/\s+/g, ''))
    ) && !cols.some(cell => /^(ม\.[1-6]|ปวช\.?[1-3])\/\d+$/i.test(cell.replace(/\s+/g, '')));

    if (isHeaderRow) {
      applyHeaderMapping(cols);
      continue;
    }

    // Extract fields using mapped indices or smart fallback if headerless / 3-column
    let rawId = idxStudentId >= 0 ? cols[idxStudentId] || '' : '';
    let rawName = idxName >= 0 ? cols[idxName] || '' : '';
    let rawClass = idxClass >= 0 ? cols[idxClass] || '' : '';
    let rawDetail = idxDetail >= 0 ? cols[idxDetail] || '' : '';
    let rawLocation = idxLocation >= 0 ? cols[idxLocation] || '' : '';

    // Smart fallback if columns shifted (e.g., 3-column file without ลำดับ: ชื่อ, ชั้น, วิชา)
    if (!rawName || /^\d+$/.test(rawName)) {
      for (let i = 0; i < cols.length; i++) {
        const v = cols[i];
        if (!v || /^\d{1,3}$/.test(v)) continue;
        if (!rawId && /^\d{5}$/.test(v)) {
          rawId = v;
        } else if (!rawClass && /^(ม\.?[1-6]|ปวช\.?[1-3])(\/\d+)?$/i.test(v.replace(/\s+/g, ''))) {
          rawClass = v;
        } else if (!rawName && /[ก-๙a-zA-Z]/.test(v)) {
          rawName = v;
        } else if (!rawDetail && v !== rawName && v !== rawClass) {
          rawDetail = v;
        }
      }
    }

    if (!rawName && !rawId) continue;

    // Match against STATE.students
    const matched = matchStudent(rawId, rawName, rawClass);
    const matchedKey = matched ? matched[0] : null;
    const matchedStudent = matched ? matched[1] : null;

    const finalStudentId = matchedStudent
      ? matchedStudent.studentId
      : (rawId ? (/^\d{4}$/.test(rawId) ? '0' + rawId : rawId) : '-');
    const finalStudentName = matchedStudent ? matchedStudent.name : rawName;
    const finalStudentClass = matchedStudent
      ? `${matchedStudent.grade}/${matchedStudent.room}`
      : (normalizeClassroomText(rawClass) || rawClass || '-');

    const rowCatText = idxCategory >= 0 ? cols[idxCategory] || '' : '';
    const finalCategory = rowCatText
      ? inferCategoryFromText(rowCatText, defaults.category)
      : (headerImpliedCategory || defaults.category);

    const rowPtsRaw = idxPoints >= 0 ? cols[idxPoints] : '';
    const finalPoints =
      rowPtsRaw !== '' && !Number.isNaN(Number(rowPtsRaw))
        ? Math.abs(Number(rowPtsRaw))
        : defaults.points;

    const finalDate = normalizeCSVDate(idxDate >= 0 ? cols[idxDate] : '', defaults.date);
    const finalDetail = rawDetail || rawLocation || finalCategory;
    const finalLocation = rawLocation || rawDetail || 'ภายในโรงเรียน';

    results.push({
      seq: idxSeq >= 0 && cols[idxSeq] ? cols[idxSeq] : String(results.length + 1),
      studentId: finalStudentId,
      studentName: finalStudentName,
      studentClass: finalStudentClass,
      category: finalCategory,
      points: finalPoints,
      date: finalDate,
      location: finalLocation,
      detail: finalDetail,
      _matchedKey: matchedKey
    });
  }

  return results;
}

function reparseSelectedBehaviorCSV() {
  if (behaviorCsvBatchFiles.length === 0) return;

  const encodingMode = document.getElementById('behavior-csv-encoding')?.value || 'auto';
  const defaults = {
    category: document.getElementById('behavior-csv-category')?.value || 'หนีเรียน',
    points: Number(document.getElementById('behavior-csv-points')?.value || 10),
    date: document.getElementById('behavior-csv-date')?.value || new Date().toISOString().slice(0, 10)
  };

  const matchStudent = buildStudentMatcher();
  const combined = [];

  behaviorCsvBatchFiles.forEach(f => {
    const text = decodeCSVBuffer(f.buffer, encodingMode);
    const rows = parseSingleBehaviorCSVText(text, defaults, matchStudent);
    combined.push(...rows);
  });

  parsedCSVBehaviors = combined;
  renderBehaviorCSVPreview();
}

function renderBehaviorCSVPreview() {
  const section = document.getElementById('behavior-csv-preview-section');
  const countEl = document.getElementById('behavior-csv-preview-count');
  const matchBadgeEl = document.getElementById('behavior-csv-match-badge');
  const tbody = document.getElementById('behavior-csv-preview-tbody');
  const confirmBtn = document.getElementById('behavior-csv-confirm-btn');

  if (parsedCSVBehaviors.length === 0) {
    section?.classList.add('hidden');
    if (confirmBtn) confirmBtn.disabled = true;
    showToast('ไม่พบรายการข้อมูลพฤติกรรมในไฟล์ CSV ที่เลือก', 'warning');
    return;
  }

  const matchedCount = parsedCSVBehaviors.filter(b => Boolean(b._matchedKey)).length;

  section.classList.remove('hidden');
  confirmBtn.disabled = false;
  countEl.textContent = `พบรายการบันทึกพฤติกรรมทั้งหมด ${parsedCSVBehaviors.length} รายการ`;

  if (matchBadgeEl) {
    matchBadgeEl.textContent = `จับคู่รหัสนักเรียนในระบบได้ ${matchedCount}/${parsedCSVBehaviors.length} รายการ`;
    matchBadgeEl.className = matchedCount === parsedCSVBehaviors.length ? 'badge badge-success' : 'badge badge-warning';
  }

  tbody.innerHTML = parsedCSVBehaviors.slice(0, 150).map((b, idx) => `
    <tr>
      <td class="text-center text-slate-500 font-semibold">${escapeHtml(b.seq || idx + 1)}</td>
      <td class="font-semibold text-slate-900">${escapeHtml(b.studentName)}</td>
      <td><span class="badge badge-neutral">${escapeHtml(b.studentClass)}</span></td>
      <td>
        ${b._matchedKey
          ? `<span class="badge badge-success font-mono">✓ ${escapeHtml(b.studentId)}</span>`
          : `<span class="badge badge-warning">ไม่พบรหัสในระบบ</span>`
        }
      </td>
      <td><span class="badge ${getBehaviorBadgeClass(b.category)}">${escapeHtml(b.category)}</span></td>
      <td class="text-slate-700">${escapeHtml(b.detail)}</td>
      <td class="font-bold text-rose-600">-${b.points}</td>
    </tr>
  `).join('');

  lucide.createIcons();
}

async function confirmBehaviorCSVImport() {
  if (parsedCSVBehaviors.length === 0) return;

  const btn = document.getElementById('behavior-csv-confirm-btn');
  const shouldDeduct = document.getElementById('behavior-csv-deduct-score')?.checked ?? true;
  btn.disabled = true;
  btn.innerHTML = '<span>กำลังบันทึกพฤติกรรมและตัดคะแนนขึ้น Firebase...</span>';

  const baseTs = Date.now();
  const nowIso = new Date().toISOString();
  const recorder = STATE.currentUser?.name || 'ครูฝ่ายปกครอง';
  const newBehaviorsPatch = {};
  const studentPointDeductions = {};

  parsedCSVBehaviors.forEach((item, idx) => {
    const bKey = `b_${baseTs}_${idx}`;
    const record = {
      studentId: item.studentId || '-',
      studentName: item.studentName,
      studentClass: item.studentClass || '-',
      category: item.category,
      points: Number(item.points || 0),
      date: item.date,
      location: item.location,
      detail: item.detail,
      imageUrl: '',
      recordedBy: recorder,
      createdAt: nowIso
    };

    STATE.behaviors[bKey] = record;
    newBehaviorsPatch[bKey] = record;

    if (shouldDeduct && item._matchedKey && STATE.students[item._matchedKey]) {
      studentPointDeductions[item._matchedKey] =
        (studentPointDeductions[item._matchedKey] || 0) + Number(item.points || 0);
    }
  });

  await fbPatch('behaviors', newBehaviorsPatch);

  // Batch update deducted student behavior scores in a single PATCH request
  const updatedStudentsPatch = {};
  let affectedStudentsCount = 0;
  if (shouldDeduct) {
    Object.entries(studentPointDeductions).forEach(([stKey, totalDeduct]) => {
      const stObj = STATE.students[stKey];
      if (!stObj) return;
      const newScore = Math.max(0, Number(stObj.score ?? 100) - totalDeduct);
      stObj.score = newScore;
      if (newScore <= 60 && stObj.status === 'ปกติ') {
        stObj.status = 'เฝ้าระวัง';
      }
      STATE.students[stKey] = stObj;
      updatedStudentsPatch[stKey] = stObj;
      affectedStudentsCount++;
    });

    if (affectedStudentsCount > 0) {
      await fbPatch('students', updatedStudentsPatch);
    }
  }

  btn.disabled = false;
  btn.innerHTML = '<i data-lucide="check-circle-2" class="w-4 h-4"></i><span>ยืนยันนำเข้าข้อมูลพฤติกรรม</span>';
  closeModal('modal-behavior-csv-import');
  renderAllViews();
  showToast(
    `นำเข้าสำเร็จ ${parsedCSVBehaviors.length} รายการ!${shouldDeduct ? ` (หักคะแนนนักเรียนอัตโนมัติ ${affectedStudentsCount} คน)` : ''}`,
    'success'
  );
}

function downloadSampleBehaviorCSV() {
  const sampleRows = [
    ['ลำดับ', 'รายชื่อนักเรียนที่หนีเรียน', 'ชั้น', 'วิชา'],
    ['1', 'ด.ช.สุวิจักร เพชไพฑูรย์', 'ม.1/7', 'สังคมศึกษา (คาบเรียนที่ 1)'],
    ['2', 'ด.ช.ธราธร บัญหนองสา', 'ม.1/4', 'ต้านทุจริตศึกษา (คาบเรียนที่ 3)'],
    ['3', 'ด.ช.ธันยนิษฐ์ อ่ำดำงาม', 'ม.1/4', 'ต้านทุจริตศึกษา (คาบเรียนที่ 3)'],
    ['7', 'ด.ช.ชานนท์ ใจกล้า', 'ม.1/4', 'ศิลปะ (คาบเรียนที่ 6)']
  ];
  const csvContent = '\uFEFF' + sampleRows.map(r => r.join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ตัวอย่างไฟล์นำเข้าสถิติพฤติกรรม_พนมดงรักวิทยา.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// --- Probation CRUD ---
function openProbationModal(preselectStudentId = '', prefillReason = '') {
  document.getElementById('form-probation').reset();
  document.getElementById('probation-date').value = new Date().toISOString().slice(0, 10);
  if (prefillReason) {
    document.getElementById('probation-reason').value = prefillReason;
  }

  const syncParent = st => {
    if (st) {
      document.getElementById('probation-parent').value = st.parentName || '';
    }
  };
  initStudentPicker('probation', { preselectId: preselectStudentId, onSelect: syncParent });
  openModal('modal-probation');
  lucide.createIcons();
}

function prefillProbationFromBehavior(studentId, reason) {
  navigateTo('probations');
  openProbationModal(studentId, reason);
}

async function handleProbationSubmit(e) {
  e.preventDefault();
  const sid = document.getElementById('probation-student-select').value.trim();
  if (!sid) {
    showToast('กรุณาพิมพ์ค้นหาและคลิกเลือกนักเรียนที่ทำทัณฑ์บนจากรายการ', 'warning');
    document.getElementById('probation-student-search')?.focus();
    return;
  }
  const studentEntry = Object.entries(STATE.students).find(([, s]) => s.studentId === sid);
  const st = studentEntry ? studentEntry[1] : null;
  const key = `p_${Date.now()}`;

  const probationData = {
    studentId: sid,
    studentName: st ? st.name : sid,
    studentClass: st ? `${st.grade}/${st.room}` : '-',
    level: document.getElementById('probation-level').value,
    date: document.getElementById('probation-date').value,
    reason: document.getElementById('probation-reason').value.trim(),
    parentName: document.getElementById('probation-parent').value.trim(),
    condition: document.getElementById('probation-condition').value.trim(),
    status: document.getElementById('probation-status').value,
    recordedBy: STATE.currentUser?.name || 'หัวหน้างานกิจการนักเรียน',
    createdAt: new Date().toISOString()
  };

  STATE.probations[key] = probationData;
  await fbSet(`probations/${key}`, probationData);

  // Mark student status as ทัณฑ์บน
  if (studentEntry) {
    const [stKey, stObj] = studentEntry;
    stObj.status = 'ทัณฑ์บน';
    STATE.students[stKey] = stObj;
    await fbSet(`students/${stKey}`, stObj);
  }

  closeModal('modal-probation');
  renderAllViews();
  showToast('บันทึกข้อมูลทัณฑ์บนเรียบร้อยแล้ว', 'success');
}

async function toggleProbationStatus(key) {
  const p = STATE.probations[key];
  if (!p) return;
  const order = ['อยู่ระหว่างติดตามผล', 'ผ่านการปรับปรุงตัว', 'กระทำผิดซ้ำ'];
  const nextIndex = (order.indexOf(p.status) + 1) % order.length;
  p.status = order[nextIndex];
  await fbSet(`probations/${key}`, p);
  renderAllViews();
  showToast(`อัปเดตสถานะทัณฑ์บนเป็น "${p.status}"`, 'success');
}

async function deleteProbation(key) {
  const p = STATE.probations[key];
  const label = p ? `${p.studentName} (${p.level})` : '';
  const ok = await showConfirmPopup({
    title: 'ยืนยันการลบข้อมูลทัณฑ์บน',
    message: 'คุณต้องการลบรายการบันทึกทัณฑ์บนนี้ใช่หรือไม่?',
    highlight: label
  });
  if (!ok) return;
  delete STATE.probations[key];
  await fbDelete(`probations/${key}`);
  renderAllViews();
  showToast('ลบรายการทัณฑ์บนแล้ว', 'info');
}

// --- Student Motorcycle Registration CRUD, CSV Export & CSV Import ---

function openMotorcycleModal(key = '') {
  const form = document.getElementById('form-motorcycle');
  if (!form) return;
  form.reset();

  document.getElementById('motorcycle-key').value = key;
  document.getElementById('motorcycle-existing-image').value = '';
  document.getElementById('motorcycle-province').value = 'สุรินทร์';
  document.getElementById('motorcycle-image-input').value = '';
  document.getElementById('motorcycle-upload-status').classList.add('hidden');

  const placeholder = document.getElementById('motorcycle-upload-placeholder');
  const previewWrap = document.getElementById('motorcycle-image-preview-wrap');
  const previewImg = document.getElementById('motorcycle-image-preview');
  placeholder.classList.remove('hidden');
  previewWrap.classList.add('hidden');
  previewImg.src = '';

  let preselectStudentId = '';

  if (key && STATE.motorcycles[key]) {
    const m = STATE.motorcycles[key];
    document.getElementById('modal-motorcycle-title').textContent = 'แก้ไขข้อมูลทะเบียนรถจักรยานยนต์';
    preselectStudentId = m.studentId && m.studentId !== '-' ? m.studentId : '';
    document.getElementById('motorcycle-plate').value = m.plateNumber || '';
    document.getElementById('motorcycle-province').value = m.plateProvince || 'สุรินทร์';
    document.getElementById('motorcycle-brand').value = m.brand || 'Honda';
    document.getElementById('motorcycle-model').value = m.model || '';
    document.getElementById('motorcycle-color').value = m.color || '';
    document.getElementById('motorcycle-sticker').value = m.stickerNo || '';
    document.getElementById('motorcycle-license').value = m.licenseStatus || 'ไม่มีใบขับขี่';
    document.getElementById('motorcycle-tax').value = m.taxStatus || 'ต่อภาษี/พ.ร.บ.ครบ';
    document.getElementById('motorcycle-condition').value = m.condition || 'ถูกระเบียบ';
    document.getElementById('motorcycle-phone').value = m.phone || '';
    document.getElementById('motorcycle-note').value = m.note || '';

    if (m.imageUrl) {
      document.getElementById('motorcycle-existing-image').value = m.imageUrl;
      previewImg.src = thumbUrl(m.imageUrl, 640);
      placeholder.classList.add('hidden');
      previewWrap.classList.remove('hidden');
    }
  } else {
    document.getElementById('modal-motorcycle-title').textContent = 'ลงทะเบียนรถจักรยานยนต์นักเรียน';
  }

  initStudentPicker('motorcycle', {
    preselectId: preselectStudentId,
    onSelect: st => {
      const phoneInput = document.getElementById('motorcycle-phone');
      if (st && phoneInput && !phoneInput.value.trim() && st.parentPhone && st.parentPhone !== '-') {
        phoneInput.value = st.parentPhone;
      }
    }
  });

  // If editing an imported CSV record that had no matched studentId in DB, display its saved name in the search input
  if (key && STATE.motorcycles[key] && !document.getElementById('motorcycle-student-select').value) {
    const m = STATE.motorcycles[key];
    if (m.studentName) {
      document.getElementById('motorcycle-student-search').value = `${m.studentName}${m.studentClass ? ' (' + m.studentClass + ')' : ''}`;
    }
  }

  openModal('modal-motorcycle');
  lucide.createIcons();
}

function previewMotorcycleImage(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    document.getElementById('motorcycle-image-preview').src = e.target.result;
    document.getElementById('motorcycle-upload-placeholder').classList.add('hidden');
    document.getElementById('motorcycle-image-preview-wrap').classList.remove('hidden');
  };
  reader.readAsDataURL(file);
}

async function handleMotorcycleSubmit(e) {
  e.preventDefault();
  const existingKey = document.getElementById('motorcycle-key').value.trim();
  const existingRecord = existingKey ? STATE.motorcycles[existingKey] : null;
  const sid = document.getElementById('motorcycle-student-select').value.trim();

  if (!sid && !existingRecord) {
    showToast('กรุณาพิมพ์ค้นหาและคลิกเลือกนักเรียนผู้ขับขี่จากรายการ', 'warning');
    document.getElementById('motorcycle-student-search')?.focus();
    return;
  }

  const plateNumber = document.getElementById('motorcycle-plate').value.trim();
  if (!plateNumber) {
    showToast('กรุณากรอกหมายเลขทะเบียนรถ', 'warning');
    document.getElementById('motorcycle-plate')?.focus();
    return;
  }

  const studentEntry = sid ? Object.entries(STATE.students).find(([, s]) => String(s.studentId).trim() === sid) : null;
  const st = studentEntry ? studentEntry[1] : null;

  const submitBtn = document.getElementById('motorcycle-submit-btn');
  const statusEl = document.getElementById('motorcycle-upload-status');
  const imageFile = document.getElementById('motorcycle-image-input').files?.[0];

  submitBtn.disabled = true;
  let imageUrl = document.getElementById('motorcycle-existing-image').value.trim();

  try {
    if (imageFile) {
      statusEl.classList.remove('hidden');
      imageUrl = await uploadToCloudinary(imageFile);
      statusEl.classList.add('hidden');
    }

    const key = existingKey || `m_${Date.now()}`;
    const nowIso = new Date().toISOString();

    const motoData = {
      studentId: st ? st.studentId : (existingRecord?.studentId || sid || '-'),
      studentName: st ? st.name : (existingRecord?.studentName || sid || '-'),
      studentClass: st ? `${st.grade}/${st.room}` : (existingRecord?.studentClass || '-'),
      plateNumber,
      plateProvince: document.getElementById('motorcycle-province').value.trim() || 'สุรินทร์',
      brand: document.getElementById('motorcycle-brand').value,
      model: document.getElementById('motorcycle-model').value.trim(),
      color: document.getElementById('motorcycle-color').value.trim(),
      stickerNo: document.getElementById('motorcycle-sticker').value.trim(),
      licenseStatus: document.getElementById('motorcycle-license').value,
      taxStatus: document.getElementById('motorcycle-tax').value,
      condition: document.getElementById('motorcycle-condition').value,
      phone: document.getElementById('motorcycle-phone').value.trim() || st?.parentPhone || '',
      note: document.getElementById('motorcycle-note').value.trim(),
      imageUrl,
      recordedBy: STATE.currentUser?.name || 'ครูงานกิจการนักเรียน',
      createdAt: existingRecord?.createdAt || nowIso,
      updatedAt: nowIso
    };

    STATE.motorcycles[key] = motoData;
    await fbSet(`motorcycles/${key}`, motoData);

    closeModal('modal-motorcycle');
    renderAllViews();
    showToast(existingKey ? 'อัปเดตข้อมูลทะเบียนรถเรียบร้อยแล้ว' : 'ลงทะเบียนรถจักรยานยนต์นักเรียนเรียบร้อยแล้ว', 'success');
  } catch (err) {
    console.error(err);
    statusEl.classList.add('hidden');
    showToast(err.message || 'เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ', 'danger');
  } finally {
    submitBtn.disabled = false;
  }
}

async function deleteMotorcycle(key) {
  const m = STATE.motorcycles[key];
  if (!m) return;
  const label = `${m.plateNumber || ''} (${m.plateProvince || 'สุรินทร์'}) • ${m.brand || ''} ${m.model || ''} — ${m.studentName || ''}`;
  const ok = await showConfirmPopup({
    title: 'ยืนยันการลบข้อมูลทะเบียนรถ',
    message: 'คุณต้องการลบข้อมูลทะเบียนรถจักรยานยนต์รายการนี้ออกจากระบบใช่หรือไม่?',
    highlight: label
  });
  if (!ok) return;
  delete STATE.motorcycles[key];
  await fbDelete(`motorcycles/${key}`);
  renderAllViews();
  showToast('ลบข้อมูลทะเบียนรถจักรยานยนต์เรียบร้อยแล้ว', 'info');
}

function csvEscapeCell(val) {
  const str = String(val ?? '').replace(/\r?\n/g, ' ').trim();
  if (/[",]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function exportMotorcyclesCSV() {
  const { filtered } = getFilteredMotorcycleEntries();
  if (filtered.length === 0) {
    showToast('ไม่มีข้อมูลทะเบียนรถจักรยานยนต์สำหรับส่งออก', 'warning');
    return;
  }

  const headers = [
    'ลำดับ',
    'หมายเลขทะเบียนรถ',
    'จังหวัด',
    'เลขสติกเกอร์โรงเรียน',
    'ยี่ห้อรถ',
    'รุ่นรถ',
    'สีรถ',
    'รหัสนักเรียน',
    'ชื่อ-สกุลนักเรียน',
    'ชั้นเรียน',
    'ครูที่ปรึกษา',
    'เบอร์โทรติดต่อ',
    'ใบอนุญาตขับขี่',
    'ภาษี/พ.ร.บ.',
    'สภาพรถ',
    'หมายเหตุ',
    'ลิงก์รูปถ่ายรถ'
  ];

  const rows = filtered.map(({ m, meta }, idx) => [
    idx + 1,
    m.plateNumber || '',
    m.plateProvince || 'สุรินทร์',
    m.stickerNo || '',
    m.brand || '',
    m.model || '',
    m.color || '',
    meta.studentId,
    meta.studentName,
    meta.studentClass,
    meta.advisor,
    meta.phone,
    m.licenseStatus || '',
    m.taxStatus || '',
    m.condition || '',
    m.note || '',
    m.imageUrl || ''
  ]);

  const csvContent =
    '\uFEFF' + [headers, ...rows].map(r => r.map(csvEscapeCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ทะเบียนรถจักรยานยนต์นักเรียน_พนมดงรักวิทยา_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`ส่งออกข้อมูลทะเบียนรถ ${filtered.length} คัน เป็นไฟล์ CSV แล้ว`, 'success');
}

// --- Motorcycle CSV Bulk Import ---
let motorcycleCsvBatchFiles = [];
let parsedCSVMotorcycles = [];

function openMotorcycleCSVImportModal() {
  clearMotorcycleCSVQueue();
  openModal('modal-motorcycle-csv-import');
  lucide.createIcons();
}

function clearMotorcycleCSVQueue() {
  motorcycleCsvBatchFiles = [];
  parsedCSVMotorcycles = [];
  const fileInput = document.getElementById('motorcycle-csv-file-input');
  const fileNameEl = document.getElementById('motorcycle-csv-file-name');
  const previewSec = document.getElementById('motorcycle-csv-preview-section');
  const confirmBtn = document.getElementById('motorcycle-csv-confirm-btn');
  if (fileInput) fileInput.value = '';
  if (fileNameEl) fileNameEl.textContent = 'คลิกเพื่อเลือกไฟล์ .CSV ทะเบียนรถจักรยานยนต์นักเรียน';
  previewSec?.classList.add('hidden');
  if (confirmBtn) confirmBtn.disabled = true;
}

async function handleMotorcycleCSVFileSelect(event) {
  const files = Array.from(event.target.files || []);
  if (files.length === 0) return;

  for (const file of files) {
    const buffer = await file.arrayBuffer();
    motorcycleCsvBatchFiles.push({ name: file.name, buffer });
  }

  const fileNameEl = document.getElementById('motorcycle-csv-file-name');
  if (fileNameEl) {
    fileNameEl.textContent = `เลือกแล้ว ${motorcycleCsvBatchFiles.length} ไฟล์ (${motorcycleCsvBatchFiles.map(f => f.name).join(', ')})`;
  }
  event.target.value = '';
  reparseSelectedMotorcycleCSV();
}

function normalizeMotorcycleBrand(raw) {
  const t = String(raw || '').trim();
  if (!t) return 'Honda';
  if (/honda|ฮอนด้า|wave|เวฟ|scoopy|pcx|click|dream|giorno|forza|msx/i.test(t)) return 'Honda';
  if (/yamaha|ยามาฮ่า|finn|ฟินน์|filano|grand|mio|fino|nmax|aerox|exciter|r15/i.test(t)) return 'Yamaha';
  if (/gpx|จีพีเอ็กซ์/i.test(t)) return 'GPX';
  if (/suzuki|ซูซูกิ|smash/i.test(t)) return 'Suzuki';
  if (/kawasaki|คาวาซากิ/i.test(t)) return 'Kawasaki';
  if (/vespa|เวสป้า/i.test(t)) return 'Vespa';
  if (/ไฟฟ้า|ev|deco|lion|sleek/i.test(t)) return 'รถไฟฟ้า (EV)';
  return t;
}

function normalizeMotorcycleLicense(raw) {
  const t = String(raw || '').trim();
  if (/ไม่มี|ยังไม่มี|no/i.test(t)) return 'ไม่มีใบขับขี่';
  if (/มี|yes|✓/i.test(t)) return 'มีใบขับขี่';
  return 'ไม่มีใบขับขี่';
}

function normalizeMotorcycleTax(raw) {
  const t = String(raw || '').trim();
  if (/ขาด|ไม่มี|หมดอายุ/i.test(t)) return 'ขาดต่อ/ไม่ระบุ';
  return 'ต่อภาษี/พ.ร.บ.ครบ';
}

function normalizeMotorcycleCondition(raw) {
  const t = String(raw || '').trim();
  if (/ดัดแปลง|ท่อดัง|แต่งซิ่ง|ผิดระเบียบ/i.test(t)) return 'ดัดแปลงสภาพ/ท่อดัง';
  if (/รอแก้ไข|ไม่ติดกระจก|ตักเตือน/i.test(t)) return 'รอแก้ไขสภาพรถ';
  return 'ถูกระเบียบ';
}

function parseSingleMotorcycleCSVText(text, matchStudent) {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l.length > 0);

  if (lines.length === 0) return [];

  // Default column order matching sample CSV:
  // 0: รหัสนักเรียน, 1: ชื่อ-สกุล, 2: ชั้น, 3: หมายเลขทะเบียนรถ, 4: จังหวัด, 5: ยี่ห้อรถ, 6: รุ่นรถ, 7: สีรถ, 8: เลขสติกเกอร์, 9: ใบขับขี่, 10: ภาษี/พ.ร.บ., 11: สภาพรถ, 12: เบอร์โทร, 13: หมายเหตุ
  let idxStudentId = 0;
  let idxName = 1;
  let idxClass = 2;
  let idxPlate = 3;
  let idxProvince = 4;
  let idxBrand = 5;
  let idxModel = 6;
  let idxColor = 7;
  let idxSticker = 8;
  let idxLicense = 9;
  let idxTax = 10;
  let idxCondition = 11;
  let idxPhone = 12;
  let idxNote = 13;

  const applyHeaderMapping = cols => {
    idxStudentId = -1;
    idxName = -1;
    idxClass = -1;
    idxPlate = -1;
    idxProvince = -1;
    idxBrand = -1;
    idxModel = -1;
    idxColor = -1;
    idxSticker = -1;
    idxLicense = -1;
    idxTax = -1;
    idxCondition = -1;
    idxPhone = -1;
    idxNote = -1;

    cols.forEach((col, idx) => {
      const c = col.replace(/\s+/g, '');
      if (/รหัสประจำตัว|รหัสนักเรียน|^รหัส$|studentid/i.test(c)) idxStudentId = idx;
      else if ((/ชื่อ-สกุล|ชื่อ-นามสกุล|ชื่อนักเรียน|รายชื่อ|^ชื่อ$|ผู้ขับขี่/i.test(c)) && !/ครู|ผู้ปกครอง/i.test(c)) idxName = idx;
      else if (/^(ชั้น|ระดับชั้น|ห้อง|ชั้นเรียน|ระดับชั้น\/ห้อง|class|grade)$/i.test(c)) idxClass = idx;
      else if (/ทะเบียน|ป้ายทะเบียน|เลขทะเบียน|plate/i.test(c)) idxPlate = idx;
      else if (/จังหวัด|province/i.test(c)) idxProvince = idx;
      else if (/ยี่ห้อ|brand/i.test(c)) idxBrand = idx;
      else if (/รุ่น|model/i.test(c)) idxModel = idx;
      else if (/^สี|สีรถ|color/i.test(c)) idxColor = idx;
      else if (/สติกเกอร์|สติ๊กเกอร์|บัตรอนุญาต|sticker/i.test(c)) idxSticker = idx;
      else if (/ใบขับขี่|ใบอนุญาตขับขี่|license/i.test(c)) idxLicense = idx;
      else if (/พ\.?ร\.?บ\.?|ภาษี|tax/i.test(c)) idxTax = idx;
      else if (/สภาพรถ|การตรวจสภาพ|ระเบียบ|condition/i.test(c)) idxCondition = idx;
      else if (/เบอร์|โทร|ติดต่อ|phone|tel/i.test(c)) idxPhone = idx;
      else if (/หมายเหตุ|รายละเอียด|เพิ่มเติม|note|remark/i.test(c)) idxNote = idx;
    });
  };

  const results = [];

  for (let r = 0; r < lines.length; r++) {
    const rawCols = parseCSVLine(lines[r]);
    const cols = rawCols.map(c => String(c || '').replace(/^['"]+|['"]+$/g, '').trim());
    if (cols.length < 2) continue;

    const isHeaderRow = cols.some(cell =>
      /^(หมายเลขทะเบียนรถ|ทะเบียนรถ|ป้ายทะเบียน|ยี่ห้อรถ|เลขสติกเกอร์.*|ใบขับขี่|ใบอนุญาตขับขี่)$/i.test(cell.replace(/\s+/g, ''))
    );

    if (isHeaderRow) {
      applyHeaderMapping(cols);
      continue;
    }

    const rawId = idxStudentId >= 0 ? cols[idxStudentId] || '' : '';
    const rawName = idxName >= 0 ? cols[idxName] || '' : '';
    const rawClass = idxClass >= 0 ? cols[idxClass] || '' : '';
    const rawPlate = idxPlate >= 0 ? cols[idxPlate] || '' : '';

    if (!rawPlate && !rawName && !rawId) continue;

    const matched = matchStudent(rawId, rawName, rawClass);
    const matchedKey = matched ? matched[0] : null;
    const matchedStudent = matched ? matched[1] : null;

    const finalStudentId = matchedStudent
      ? matchedStudent.studentId
      : (rawId ? (/^\d{4}$/.test(rawId) ? '0' + rawId : rawId) : '-');
    const finalStudentName = matchedStudent ? matchedStudent.name : (rawName || '-');
    const finalStudentClass = matchedStudent
      ? `${matchedStudent.grade}/${matchedStudent.room}`
      : (normalizeClassroomText(rawClass) || rawClass || '-');

    results.push({
      studentId: finalStudentId,
      studentName: finalStudentName,
      studentClass: finalStudentClass,
      plateNumber: rawPlate || 'รอป้ายทะเบียน',
      plateProvince: (idxProvince >= 0 && cols[idxProvince]) ? cols[idxProvince] : 'สุรินทร์',
      brand: normalizeMotorcycleBrand(idxBrand >= 0 ? cols[idxBrand] : 'Honda'),
      model: idxModel >= 0 ? cols[idxModel] || '' : '',
      color: (idxColor >= 0 && cols[idxColor]) ? cols[idxColor] : '-',
      stickerNo: idxSticker >= 0 ? cols[idxSticker] || '' : '',
      licenseStatus: normalizeMotorcycleLicense(idxLicense >= 0 ? cols[idxLicense] : ''),
      taxStatus: normalizeMotorcycleTax(idxTax >= 0 ? cols[idxTax] : ''),
      condition: normalizeMotorcycleCondition(idxCondition >= 0 ? cols[idxCondition] : ''),
      phone: (idxPhone >= 0 && cols[idxPhone]) ? cols[idxPhone] : (matchedStudent?.parentPhone || ''),
      note: idxNote >= 0 ? cols[idxNote] || '' : '',
      _matchedKey: matchedKey
    });
  }

  return results;
}

function reparseSelectedMotorcycleCSV() {
  if (motorcycleCsvBatchFiles.length === 0) return;
  const encodingMode = document.getElementById('motorcycle-csv-encoding')?.value || 'auto';
  const matchStudent = buildStudentMatcher();
  const combined = [];

  motorcycleCsvBatchFiles.forEach(f => {
    const text = decodeCSVBuffer(f.buffer, encodingMode);
    const rows = parseSingleMotorcycleCSVText(text, matchStudent);
    combined.push(...rows);
  });

  parsedCSVMotorcycles = combined;
  renderMotorcycleCSVPreview();
}

function renderMotorcycleCSVPreview() {
  const section = document.getElementById('motorcycle-csv-preview-section');
  const countEl = document.getElementById('motorcycle-csv-preview-count');
  const matchBadgeEl = document.getElementById('motorcycle-csv-match-badge');
  const tbody = document.getElementById('motorcycle-csv-preview-tbody');
  const confirmBtn = document.getElementById('motorcycle-csv-confirm-btn');

  if (parsedCSVMotorcycles.length === 0) {
    section?.classList.add('hidden');
    if (confirmBtn) confirmBtn.disabled = true;
    showToast('ไม่พบข้อมูลทะเบียนรถจักรยานยนต์ในไฟล์ CSV ที่เลือก', 'warning');
    return;
  }

  const matchedCount = parsedCSVMotorcycles.filter(m => Boolean(m._matchedKey)).length;
  section.classList.remove('hidden');
  confirmBtn.disabled = false;
  countEl.textContent = `พบข้อมูลรถจักรยานยนต์ทั้งหมด ${parsedCSVMotorcycles.length} คัน`;

  if (matchBadgeEl) {
    matchBadgeEl.textContent = `จับคู่นักเรียนในระบบได้ ${matchedCount}/${parsedCSVMotorcycles.length} รายการ`;
    matchBadgeEl.className = matchedCount === parsedCSVMotorcycles.length ? 'badge badge-success' : 'badge badge-warning';
  }

  tbody.innerHTML = parsedCSVMotorcycles.slice(0, 150).map((m, idx) => `
    <tr>
      <td class="text-center text-slate-500 font-semibold">${idx + 1}</td>
      <td>
        <div class="font-bold text-slate-900">${escapeHtml(m.plateNumber)}</div>
        <div class="text-[11px] text-slate-500">${escapeHtml(m.plateProvince)}</div>
      </td>
      <td>
        <div class="font-semibold text-slate-800">${escapeHtml(m.brand)} ${escapeHtml(m.model)}</div>
        <div class="text-[11px] text-slate-500">สี: ${escapeHtml(m.color)}</div>
      </td>
      <td class="font-semibold text-slate-900">${escapeHtml(m.studentName)}</td>
      <td><span class="badge badge-neutral">${escapeHtml(m.studentClass)}</span></td>
      <td>
        ${m._matchedKey
          ? `<span class="badge badge-success font-mono">✓ ${escapeHtml(m.studentId)}</span>`
          : `<span class="badge badge-warning">${escapeHtml(m.studentId || 'ไม่พบรหัส')}</span>`
        }
      </td>
      <td><span class="badge ${m.licenseStatus === 'มีใบขับขี่' ? 'badge-success' : 'badge-warning'}">${escapeHtml(m.licenseStatus)}</span></td>
      <td><span class="badge ${m.condition === 'ถูกระเบียบ' ? 'badge-success' : 'badge-danger'}">${escapeHtml(m.condition)}</span></td>
    </tr>
  `).join('');

  lucide.createIcons();
}

function normalizePlateLookupKey(plate) {
  return String(plate || '').replace(/[\s-]+/g, '').toLowerCase();
}

async function confirmMotorcycleCSVImport() {
  if (parsedCSVMotorcycles.length === 0) return;

  const btn = document.getElementById('motorcycle-csv-confirm-btn');
  const overwrite = document.getElementById('motorcycle-csv-overwrite')?.checked ?? true;
  btn.disabled = true;
  btn.innerHTML = '<span>กำลังบันทึกทะเบียนรถขึ้น Firebase...</span>';

  const existingPlateMap = {};
  Object.entries(STATE.motorcycles || {}).forEach(([k, m]) => {
    const pKey = normalizePlateLookupKey(m?.plateNumber);
    if (pKey && pKey !== 'รอป้ายทะเบียน') {
      existingPlateMap[pKey] = k;
    }
  });

  const baseTs = Date.now();
  const nowIso = new Date().toISOString();
  const recorder = STATE.currentUser?.name || 'ครูงานกิจการนักเรียน';
  const patchPayload = {};
  let addedCount = 0;
  let updatedCount = 0;

  parsedCSVMotorcycles.forEach((item, idx) => {
    const pKey = normalizePlateLookupKey(item.plateNumber);
    const existingKey = pKey && pKey !== 'รอป้ายทะเบียน' ? existingPlateMap[pKey] : null;

    if (existingKey) {
      if (overwrite) {
        const prev = STATE.motorcycles[existingKey] || {};
        const merged = {
          ...prev,
          studentId: item.studentId !== '-' ? item.studentId : (prev.studentId || '-'),
          studentName: item.studentName !== '-' ? item.studentName : (prev.studentName || '-'),
          studentClass: item.studentClass !== '-' ? item.studentClass : (prev.studentClass || '-'),
          plateNumber: item.plateNumber || prev.plateNumber,
          plateProvince: item.plateProvince || prev.plateProvince || 'สุรินทร์',
          brand: item.brand || prev.brand || 'Honda',
          model: item.model || prev.model || '',
          color: item.color !== '-' ? item.color : (prev.color || '-'),
          stickerNo: item.stickerNo || prev.stickerNo || '',
          licenseStatus: item.licenseStatus || prev.licenseStatus || 'ไม่มีใบขับขี่',
          taxStatus: item.taxStatus || prev.taxStatus || 'ต่อภาษี/พ.ร.บ.ครบ',
          condition: item.condition || prev.condition || 'ถูกระเบียบ',
          phone: item.phone || prev.phone || '',
          note: item.note || prev.note || '',
          imageUrl: prev.imageUrl || '',
          recordedBy: recorder,
          createdAt: prev.createdAt || nowIso,
          updatedAt: nowIso
        };
        STATE.motorcycles[existingKey] = merged;
        patchPayload[existingKey] = merged;
        updatedCount++;
      }
    } else {
      const newKey = `m_${baseTs}_${idx}`;
      const record = {
        studentId: item.studentId,
        studentName: item.studentName,
        studentClass: item.studentClass,
        plateNumber: item.plateNumber,
        plateProvince: item.plateProvince,
        brand: item.brand,
        model: item.model,
        color: item.color,
        stickerNo: item.stickerNo,
        licenseStatus: item.licenseStatus,
        taxStatus: item.taxStatus,
        condition: item.condition,
        phone: item.phone,
        note: item.note,
        imageUrl: '',
        recordedBy: recorder,
        createdAt: nowIso,
        updatedAt: nowIso
      };
      STATE.motorcycles[newKey] = record;
      patchPayload[newKey] = record;
      if (pKey && pKey !== 'รอป้ายทะเบียน') existingPlateMap[pKey] = newKey;
      addedCount++;
    }
  });

  if (Object.keys(patchPayload).length > 0) {
    await fbPatch('motorcycles', patchPayload);
  }

  btn.disabled = false;
  btn.innerHTML = '<i data-lucide="check-circle-2" class="w-4 h-4"></i><span>ยืนยันนำเข้าทะเบียนรถ</span>';
  closeModal('modal-motorcycle-csv-import');
  renderAllViews();
  showToast(`นำเข้าทะเบียนรถสำเร็จ! (เพิ่มใหม่ ${addedCount} คัน, อัปเดต ${updatedCount} คัน)`, 'success');
}

function downloadSampleMotorcycleCSV() {
  const sampleRows = [
    ['รหัสนักเรียน', 'ชื่อ-สกุล', 'ชั้น', 'หมายเลขทะเบียนรถ', 'จังหวัด', 'ยี่ห้อรถ', 'รุ่นรถ', 'สีรถ', 'เลขสติกเกอร์', 'ใบขับขี่', 'พ.ร.บ.', 'สภาพรถ', 'เบอร์โทร', 'หมายเหตุ'],
    ['08356', 'นายอดิศร คลุ้มกระโทก', 'ม.6/1', '1กข 4512', 'สุรินทร์', 'Honda', 'Wave 110i', 'ดำ-แดง', 'พ.ด.ว. 001', 'มีใบขับขี่', 'ต่อภาษี/พ.ร.บ.ครบ', 'ถูกระเบียบ', '081-234-5678', 'สวมหมวกกันน็อกครบ'],
    ['09756', 'นายธีรศักดิ์ สุโขรัมย์', 'ม.5/4', 'ขกต 892', 'สุรินทร์', 'Yamaha', 'Finn 115i', 'น้ำเงิน-ดำ', 'พ.ด.ว. 002', 'ไม่มีใบขับขี่', 'ต่อภาษี/พ.ร.บ.ครบ', 'รอแก้ไขสภาพรถ', '089-876-5432', 'ตักเตือนให้ติดกระจกมองข้าง']
  ];
  const csvContent = '\uFEFF' + sampleRows.map(r => r.join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ตัวอย่างไฟล์นำเข้าทะเบียนรถจักรยานยนต์_พนมดงรักวิทยา.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ================= CUSTOM CONFIRM POPUP =================

function showConfirmPopup({ title = 'ยืนยันการดำเนินการ', message = 'คุณแน่ใจหรือไม่?', highlight = '' } = {}) {
  return new Promise(resolve => {
    const dialog = document.getElementById('modal-confirm');
    const titleEl = document.getElementById('confirm-modal-title');
    const msgEl = document.getElementById('confirm-modal-message');
    const highlightEl = document.getElementById('confirm-modal-highlight');
    const okBtn = document.getElementById('confirm-modal-ok-btn');
    const cancelBtn = document.getElementById('confirm-modal-cancel-btn');

    if (!dialog) {
      resolve(window.confirm(message));
      return;
    }

    titleEl.textContent = title;
    msgEl.textContent = message;
    if (highlight) {
      highlightEl.textContent = highlight;
      highlightEl.classList.remove('hidden');
    } else {
      highlightEl.classList.add('hidden');
    }

    const cleanup = result => {
      okBtn.onclick = null;
      cancelBtn.onclick = null;
      dialog.oncancel = null;
      if (dialog.open) dialog.close();
      resolve(result);
    };

    okBtn.onclick = () => cleanup(true);
    cancelBtn.onclick = () => cleanup(false);
    dialog.oncancel = () => cleanup(false);

    dialog.showModal();
    lucide.createIcons();
  });
}

// ================= IMAGE LIGHTBOX & UI UTILITIES =================

function openImageLightbox(url, caption) {
  document.getElementById('lightbox-img').src = url;
  document.getElementById('lightbox-caption').textContent = caption || 'หลักฐานการกระทำผิด';
  openModal('modal-image-viewer');
}

function getLeaveBadgeClass(status) {
  if (status === 'อนุมัติแล้ว') return 'badge-success';
  if (status === 'ไม่อนุมัติ') return 'badge-danger';
  return 'badge-warning';
}

function getBehaviorBadgeClass(category) {
  switch (category) {
    case 'เสพยาบ้า':
      return 'badge-danger';
    case 'ดื่มน้ำกระท่อม':
    case 'สูบบุหรี่':
      return 'badge-warning';
    case 'หนีเรียน':
      return 'badge-info';
    default:
      return 'badge-neutral';
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const icons = { success: 'check-circle-2', warning: 'alert-triangle', danger: 'x-circle', info: 'info' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${icons[type] ? type : 'info'}`;
  toast.setAttribute('role', type === 'danger' || type === 'warning' ? 'alert' : 'status');
  toast.innerHTML = `<i data-lucide="${icons[type] || icons.info}" class="w-5 h-5 shrink-0"></i><span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);
  lucide.createIcons();
  while (container.children.length > 4) container.firstElementChild.remove();
  setTimeout(() => {
    toast.classList.add('toast-out');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
    setTimeout(() => toast.remove(), 800);
  }, 3500);
}

// ================= INITIALIZATION =================

async function initApp() {
  lucide.createIcons();

  // Bind forms
  document.getElementById('login-form').addEventListener('submit', handleLoginSubmit);
  document.getElementById('form-student').addEventListener('submit', handleStudentSubmit);
  document.getElementById('form-teacher').addEventListener('submit', handleTeacherSubmit);
  document.getElementById('form-leave').addEventListener('submit', handleLeaveSubmit);
  document.getElementById('form-behavior').addEventListener('submit', handleBehaviorSubmit);
  document.getElementById('form-probation').addEventListener('submit', handleProbationSubmit);
  document.getElementById('form-motorcycle').addEventListener('submit', handleMotorcycleSubmit);

  // Bind searchable student pickers
  ['leave', 'behavior', 'probation', 'motorcycle'].forEach(prefix => bindStudentPickerEvents(prefix));

  // Close open student picker dropdowns when clicking outside their combobox
  document.addEventListener('click', e => {
    ['leave', 'behavior', 'probation', 'motorcycle'].forEach(prefix => {
      const box = document.getElementById(`${prefix}-student-combobox`);
      const dropdown = document.getElementById(`${prefix}-student-dropdown`);
      if (box && dropdown && !box.contains(e.target)) {
        dropdown.classList.add('hidden');
      }
    });
  });

  // Close modal when clicking backdrop
  document.querySelectorAll('dialog.app-modal').forEach(dialog => {
    dialog.addEventListener('click', e => {
      const rect = dialog.getBoundingClientRect();
      const clickedInDialog =
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width;
      if (!clickedInDialog) {
        dialog.close();
      }
    });
  });

  // Check if opened via QR Code scan (?approveLeave=l_...)
  try {
    const params = new URLSearchParams(window.location.search);
    const approveKey = params.get('approveLeave');
    if (approveKey) {
      STATE.pendingApproveLeaveKey = approveKey.trim();
    }
  } catch {
    // ignore URL parse issues
  }

  // Restore session if present
  const savedSession = localStorage.getItem('pr_kidjakan_session');
  await loadAllData();
  startRealtimeSync();
  // Refresh immediately when the user returns to the tab
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) return;
    const remoteData = await fbGet('');
    if (remoteData && typeof remoteData === 'object') applyRemoteRootSnapshot(remoteData);
  });

  let parsedSession = null;
  if (savedSession) {
    try {
      parsedSession = JSON.parse(savedSession);
    } catch {
      localStorage.removeItem('pr_kidjakan_session');
    }
  }

  if (STATE.pendingApproveLeaveKey) {
    if (parsedSession && parsedSession.role === 'teacher') {
      // Teacher already logged in on their phone -> enter and pop open approval modal immediately
      STATE.currentUser = parsedSession;
      enterAppShell();
    } else {
      // Force Teacher Login screen with QR request summary so advisor teacher can log in & approve
      STATE.currentUser = null;
      switchLoginRole('teacher');
      renderQrLoginBanner();
    }
  } else if (parsedSession) {
    STATE.currentUser = parsedSession;
    enterAppShell();
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
