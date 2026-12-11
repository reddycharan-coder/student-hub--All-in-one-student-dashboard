/* StudentHub - all the logic in one file. Data is saved in the browser (localStorage). */

var KEY = 'studenthub';
var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
var SUBJECTS = ['Python Programming', 'Web Development', 'Engineering Mathematics', 'Calculus', 'Digital Design', 'Basic Electronics', 'Environmental Studies'];
var TOPICS = 10;
var RANK = { High: 1, Medium: 2, Low: 3 };
var filter = 'all';
var fired = {};
var data = load();

/* ---------- Storage ---------- */
function load() {
  var d = JSON.parse(localStorage.getItem(KEY));
  if (!d) { d = sample(); localStorage.setItem(KEY, JSON.stringify(d)); }
  return d;
}
function save() { localStorage.setItem(KEY, JSON.stringify(data)); }

function sample() {
  var progress = {};
  SUBJECTS.forEach(function (s, i) { progress[s] = [6, 4, 7, 4, 5, 3, 8][i]; });
  return {
    profile: { name: 'Student', id: 'CS2026001', course: 'B.Tech Computer Science', semester: 3, email: 'student@example.com' },
    classes: [
      { id: 1, day: 'Mon', subject: 'Python Programming', faculty: 'Dr. A. Sharma', room: 'Lab 2', start: '09:00', end: '10:00', remind: '08:50' },
      { id: 2, day: 'Mon', subject: 'Calculus', faculty: 'Prof. R. Mehta', room: 'Room 204', start: '10:15', end: '11:15', remind: '' },
      { id: 3, day: 'Tue', subject: 'Web Development', faculty: 'Ms. P. Nair', room: 'Lab 1', start: '09:00', end: '11:00', remind: '' },
      { id: 4, day: 'Wed', subject: 'Digital Design', faculty: 'Dr. S. Iyer', room: 'Lab 4', start: '13:00', end: '14:30', remind: '12:50' },
      { id: 5, day: 'Thu', subject: 'Basic Electronics', faculty: 'Dr. K. Rao', room: 'Room 110', start: '11:15', end: '12:15', remind: '' },
      { id: 6, day: 'Fri', subject: 'Environmental Studies', faculty: 'Dr. L. Gupta', room: 'Room 301', start: '10:15', end: '11:15', remind: '' }
    ],
    assignments: [
      { id: 1, title: 'Flask CRUD mini-app', subject: 'Python Programming', desc: 'Small Flask app with SQLite.', due: addDays(2), done: false },
      { id: 2, title: 'Limits worksheet', subject: 'Calculus', desc: 'Problems 1 to 20.', due: addDays(0), done: false },
      { id: 3, title: 'Half adder lab report', subject: 'Digital Design', desc: 'Truth table and circuit.', due: addDays(-2), done: false },
      { id: 4, title: 'Pollution case study', subject: 'Environmental Studies', desc: 'Two-page write-up.', due: addDays(9), done: true }
    ],
    exams: [
      { id: 1, name: 'Practical Viva', subject: 'Digital Design', date: addDays(4) },
      { id: 2, name: 'Calculus Mid-Term', subject: 'Calculus', date: addDays(12) },
      { id: 3, name: 'Unit Test 2', subject: 'Python Programming', date: addDays(25) }
    ],
    notes: [
      { id: 1, title: 'Derivative rules', subject: 'Calculus', content: 'Power rule: d/dx x^n = n x^(n-1)' },
      { id: 2, title: 'DOM basics', subject: 'Web Development', content: 'querySelector returns the first match.' }
    ],
    progress: progress,
    tasks: [
      { id: 1, title: 'Revise limits and derivatives', priority: 'High', done: false },
      { id: 2, title: 'Review Python notes', priority: 'Medium', done: false },
      { id: 3, title: '30-minute walk', priority: 'Low', done: true }
    ]
  };
}

/* ---------- Helpers ---------- */
function $(id) { return document.getElementById(id); }
function esc(t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
function pad(n) { return n < 10 ? '0' + n : '' + n; }
function dateString(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function addDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return dateString(d); }
function daysUntil(s) { return Math.round((new Date(s + 'T00:00') - new Date(dateString(new Date()) + 'T00:00')) / 86400000); }
function todayName() { return DAYS[(new Date().getDay() + 6) % 7]; }
function timeNow() { var d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
function formatTime(t) { var h = +t.slice(0, 2); return (h % 12 || 12) + t.slice(2) + (h < 12 ? ' AM' : ' PM'); }
function percent(a, b) { return b ? Math.round(a * 100 / b) : 0; }
function findById(list, id) { return list.find(function (x) { return x.id === id; }); }
function fillSelect(id, list) { $(id).innerHTML = list.map(function (x) { return '<option>' + x + '</option>'; }).join(''); }
function byKey(k) { return function (a, b) { return a[k] < b[k] ? -1 : a[k] > b[k] ? 1 : 0; }; }
function statusOf(a) { return a.done ? 'Completed' : daysUntil(a.due) < 0 ? 'Overdue' : 'Pending'; }
function dueText(s) { var d = daysUntil(s); return d < 0 ? (-d) + ' day(s) overdue' : d === 0 ? 'Due today' : 'Due in ' + d + ' day(s)'; }
function daysLeft(s) { var d = daysUntil(s); return d < 0 ? 'Done' : d === 0 ? 'Today' : d + ' day(s)'; }
function classesOn(day) { return data.classes.filter(function (c) { return c.day === day; }).sort(byKey('start')); }
function bullets(items, empty) {
  if (!items.length) return empty ? '<p class="muted">' + empty + '</p>' : '';
  return '<ul class="bullets">' + items.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>';
}
function box(title, body) { return '<div class="box"><h2>' + title + '</h2>' + body + '</div>'; }
function bar(p) { return '<div class="bar"><div style="width:' + p + '%"></div></div>'; }
function toast(msg, ms) {
  var t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(function () { t.remove(); }, ms || 2500);
}
function saveAndRender(msg) { save(); render(); if (msg) toast(msg); }
function nextClassText() {
  var now = timeNow(), start = (new Date().getDay() + 6) % 7;
  for (var i = 0; i < 7; i++) {
    var day = DAYS[(start + i) % 7];
    var list = classesOn(day).filter(function (c) { return i > 0 || c.start > now; });
    if (list.length) return list[0].subject + ' at ' + formatTime(list[0].start) + ' (' + (i === 0 ? 'today' : day) + ', ' + list[0].room + ')';
  }
  return null;
}

/* ---------- Pages (one section shown at a time, chosen by the #hash in the address) ---------- */
var RENDER = { dashboard: renderDashboard, timetable: renderTimetable, assignments: renderAssignments, exams: renderExams, notes: renderNotes, tasks: renderTasks, profile: renderProfile };
function currentPage() { var p = location.hash.slice(1); return RENDER[p] ? p : 'dashboard'; }
function render() {
  var page = currentPage();
  document.querySelectorAll('.page').forEach(function (s) { s.hidden = s.id !== page; });
  document.querySelectorAll('.sidebar nav a').forEach(function (a) { a.className = a.getAttribute('href') === '#' + page ? 'active' : ''; });
  $('sideName').textContent = data.profile.name;
  RENDER[page]();
}

/* ---------- Dashboard ---------- */
function renderDashboard() {
  var h = new Date().getHours();
  var greet = h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
  var todays = classesOn(todayName());
  var pending = data.assignments.filter(function (a) { return !a.done; }).sort(byKey('due'));
  var exams = data.exams.filter(function (e) { return daysUntil(e.date) >= 0; }).sort(byKey('date'));
  var taskPct = percent(data.tasks.filter(function (t) { return t.done; }).length, data.tasks.length);
  var topics = SUBJECTS.reduce(function (n, s) { return n + (data.progress[s] || 0); }, 0);
  var studyPct = percent(topics, SUBJECTS.length * TOPICS);
  var alerts = [];
  exams.forEach(function (e) { if (daysUntil(e.date) <= 7) alerts.push('<b>' + esc(e.name) + '</b> is in ' + daysUntil(e.date) + ' day(s)'); });
  pending.forEach(function (a) { if (daysUntil(a.due) <= 2) alerts.push('<b>' + esc(a.title) + '</b>: ' + dueText(a.due)); });
  var next = nextClassText();

  $('greeting').textContent = greet + ', ' + data.profile.name + '!';
  $('todayDate').textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  $('summary').innerHTML = bullets([
    '<b>Classes today:</b> ' + todays.length,
    '<b>Pending assignments:</b> ' + pending.length,
    '<b>Upcoming exams:</b> ' + exams.length,
    '<b>Tasks done today:</b> ' + taskPct + '%',
    '<b>Study progress:</b> ' + studyPct + '%',
    '<b>Next class:</b> ' + (next ? esc(next) : 'none this week')
  ], '');
  $('boxes').innerHTML =
    box("Today's classes", bullets(todays.map(function (c) { return formatTime(c.start) + ' <b>' + esc(c.subject) + '</b> (' + esc(c.room) + ')'; }), 'No classes today.')) +
    box('Alerts', bullets(alerts, 'Nothing urgent.')) +
    box('Upcoming deadlines', bullets(pending.slice(0, 4).map(function (a) { return '<b>' + esc(a.title) + '</b>: ' + dueText(a.due); }), 'No pending work.')) +
    box('Upcoming exams', bullets(exams.slice(0, 3).map(function (e) { return '<b>' + esc(e.name) + '</b>: ' + daysLeft(e.date); }), 'No exams planned.')) +
    box('Study progress', bar(studyPct) + '<p>' + studyPct + '% of all topics done</p>');
}

/* ---------- Timetable ---------- */
function renderTimetable() {
  var next = nextClassText();
  $('nextClass').textContent = next ? 'Next class: ' + next : 'No more classes this week.';
  var today = todayName();
  var list = data.classes.slice().sort(function (a, b) { return DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || (a.start < b.start ? -1 : 1); });
  $('classRows').innerHTML = list.map(function (c) {
    return '<tr class="' + (c.day === today ? 'today' : '') + '"><td>' + c.day + '</td><td>' + formatTime(c.start) + ' - ' + formatTime(c.end) + '</td><td>' +
      esc(c.subject) + '</td><td>' + esc(c.faculty) + '</td><td>' + esc(c.room) + '</td><td>' + (c.remind ? formatTime(c.remind) : '-') + '</td><td>' +
      '<button class="link" onclick="showClassForm(' + c.id + ')">Edit</button> <button class="link" onclick="removeClass(' + c.id + ')">Delete</button></td></tr>';
  }).join('') || '<tr><td colspan="7" class="muted">No classes yet.</td></tr>';
}
function showClassForm(id) {
  var c = findById(data.classes, id) || {};
  $('cId').value = c.id || '';
  $('cSubject').value = c.subject || SUBJECTS[0];
  $('cFaculty').value = c.faculty || '';
  $('cRoom').value = c.room || '';
  $('cDay').value = c.day || 'Mon';
  $('cStart').value = c.start || '';
  $('cEnd').value = c.end || '';
  $('cRemind').value = c.remind || '';
  $('cError').textContent = '';
  $('classForm').hidden = false;
}
function removeClass(id) {
  if (!confirm('Delete this class?')) return;
  data.classes = data.classes.filter(function (c) { return c.id !== id; });
  saveAndRender('Class deleted');
}
$('classForm').onsubmit = function (e) {
  e.preventDefault();
  var c = { subject: $('cSubject').value, faculty: $('cFaculty').value.trim(), room: $('cRoom').value.trim(), day: $('cDay').value, start: $('cStart').value, end: $('cEnd').value, remind: $('cRemind').value };
  if (c.end <= c.start) { $('cError').textContent = 'End time must be after start time.'; return; }
  if ($('cId').value) Object.assign(findById(data.classes, Number($('cId').value)), c);
  else { c.id = Date.now(); data.classes.push(c); }
  $('classForm').hidden = true;
  saveAndRender('Class saved');
};

/* ---------- Assignments ---------- */
function setFilter(f) { filter = f; render(); }
function renderAssignments() {
  var list = data.assignments.slice()
    .sort(function (a, b) { return (a.done - b.done) || a.due.localeCompare(b.due); })
    .filter(function (a) { return filter === 'all' || statusOf(a).toLowerCase() === filter; });
  $('asgRows').innerHTML = list.map(function (a) {
    var st = statusOf(a);
    return '<tr class="' + (st === 'Overdue' ? 'soon' : '') + '"><td>' + esc(a.title) + '</td><td>' + esc(a.subject) + '</td><td>' + a.due +
      '</td><td>' + st + '</td><td>' + (a.done ? '-' : dueText(a.due)) + '</td><td>' +
      '<button class="link" onclick="toggleDone(' + a.id + ')">' + (a.done ? 'Reopen' : 'Complete') + '</button> ' +
      '<button class="link" onclick="showAsgForm(' + a.id + ')">Edit</button> ' +
      '<button class="link" onclick="removeAsg(' + a.id + ')">Delete</button></td></tr>';
  }).join('') || '<tr><td colspan="6" class="muted">Nothing here.</td></tr>';
}
function showAsgForm(id) {
  var a = findById(data.assignments, id) || {};
  $('aId').value = a.id || '';
  $('aTitle').value = a.title || '';
  $('aSubject').value = a.subject || SUBJECTS[0];
  $('aDue').value = a.due || addDays(3);
  $('aDesc').value = a.desc || '';
  $('asgForm').hidden = false;
}
function toggleDone(id) {
  var a = findById(data.assignments, id);
  a.done = !a.done;
  saveAndRender(a.done ? 'Marked complete' : 'Reopened');
}
function removeAsg(id) {
  if (!confirm('Delete this assignment?')) return;
  data.assignments = data.assignments.filter(function (a) { return a.id !== id; });
  saveAndRender('Assignment deleted');
}
$('asgForm').onsubmit = function (e) {
  e.preventDefault();
  var a = { title: $('aTitle').value.trim(), subject: $('aSubject').value, due: $('aDue').value, desc: $('aDesc').value.trim() };
  if ($('aId').value) Object.assign(findById(data.assignments, Number($('aId').value)), a);
  else { a.id = Date.now(); a.done = false; data.assignments.push(a); }
  $('asgForm').hidden = true;
  saveAndRender('Assignment saved');
};

/* ---------- Exams ---------- */
function renderExams() {
  var list = data.exams.slice().sort(byKey('date'));
  var soon = list.filter(function (e) { return daysUntil(e.date) >= 0 && daysUntil(e.date) <= 7; });
  $('examAlerts').innerHTML = bullets(soon.map(function (e) {
    return '<b>' + esc(e.name) + '</b> is in ' + daysUntil(e.date) + ' day(s). Start revising.';
  }), '');
  $('examRows').innerHTML = list.map(function (e) {
    var d = daysUntil(e.date);
    return '<tr class="' + (d >= 0 && d <= 7 ? 'soon' : '') + '"><td>' + esc(e.name) + '</td><td>' + esc(e.subject) + '</td><td>' + e.date +
      '</td><td>' + daysLeft(e.date) + '</td><td><button class="link" onclick="showExamForm(' + e.id + ')">Edit</button> ' +
      '<button class="link" onclick="removeExam(' + e.id + ')">Delete</button></td></tr>';
  }).join('') || '<tr><td colspan="5" class="muted">No exams yet.</td></tr>';
}
function showExamForm(id) {
  var e = findById(data.exams, id) || {};
  $('eId').value = e.id || '';
  $('eName').value = e.name || '';
  $('eSubject').value = e.subject || SUBJECTS[0];
  $('eDate').value = e.date || addDays(7);
  $('examForm').hidden = false;
}
function removeExam(id) {
  if (!confirm('Delete this exam?')) return;
  data.exams = data.exams.filter(function (x) { return x.id !== id; });
  saveAndRender('Exam deleted');
}
$('examForm').onsubmit = function (e) {
  e.preventDefault();
  var x = { name: $('eName').value.trim(), subject: $('eSubject').value, date: $('eDate').value };
  if ($('eId').value) Object.assign(findById(data.exams, Number($('eId').value)), x);
  else { x.id = Date.now(); data.exams.push(x); }
  $('examForm').hidden = true;
  saveAndRender('Exam saved');
};

/* ---------- Notes and study progress ---------- */
function renderNotes() {
  var q = $('search').value.trim().toLowerCase(), html = '';
  SUBJECTS.forEach(function (s) {
    var list = data.notes.filter(function (n) { return n.subject === s && (n.title + ' ' + n.subject).toLowerCase().indexOf(q) > -1; });
    if (!list.length) return;
    html += '<h2>' + s + '</h2>' + list.map(function (n) {
      return '<div class="box"><b>' + esc(n.title) + '</b><p>' + esc(n.content) + '</p>' +
        '<button class="link" onclick="showNoteForm(' + n.id + ')">Edit</button> <button class="link" onclick="removeNote(' + n.id + ')">Delete</button></div>';
    }).join('');
  });
  $('notesList').innerHTML = html || '<p class="muted">No notes found.</p>';
  $('progressList').innerHTML = SUBJECTS.map(function (s) {
    var done = data.progress[s] || 0, pct = percent(done, TOPICS);
    return '<div class="box"><b>' + s + '</b>: ' + done + '/' + TOPICS + ' topics (' + pct + '%)' + bar(pct) +
      '<button class="link" onclick="changeTopic(\'' + s + '\', -1)">Undo</button> <button class="link" onclick="changeTopic(\'' + s + '\', 1)">Topic done</button></div>';
  }).join('');
}
function changeTopic(s, n) {
  data.progress[s] = Math.min(TOPICS, Math.max(0, (data.progress[s] || 0) + n));
  saveAndRender();
}
function showNoteForm(id) {
  var n = findById(data.notes, id) || {};
  $('nId').value = n.id || '';
  $('nTitle').value = n.title || '';
  $('nSubject').value = n.subject || SUBJECTS[0];
  $('nContent').value = n.content || '';
  $('noteForm').hidden = false;
}
function removeNote(id) {
  if (!confirm('Delete this note?')) return;
  data.notes = data.notes.filter(function (n) { return n.id !== id; });
  saveAndRender('Note deleted');
}
$('noteForm').onsubmit = function (e) {
  e.preventDefault();
  var n = { title: $('nTitle').value.trim(), subject: $('nSubject').value, content: $('nContent').value.trim() };
  if ($('nId').value) Object.assign(findById(data.notes, Number($('nId').value)), n);
  else { n.id = Date.now(); data.notes.push(n); }
  $('noteForm').hidden = true;
  saveAndRender('Note saved');
};

/* ---------- Tasks ---------- */
function renderTasks() {
  var pending = data.tasks.filter(function (t) { return !t.done; }).sort(function (a, b) { return RANK[a.priority] - RANK[b.priority]; });
  var done = data.tasks.filter(function (t) { return t.done; });
  var pct = percent(done.length, data.tasks.length);
  $('taskSummary').innerHTML = bullets(['<b>Completed:</b> ' + done.length + ' of ' + data.tasks.length, '<b>Progress:</b> ' + pct + '%'], '');
  $('taskBar').innerHTML = bar(pct);
  $('pendingList').innerHTML = taskRows(pending, 'Nothing pending.');
  $('doneList').innerHTML = taskRows(done, 'Nothing completed yet.');
}
function taskRows(list, empty) {
  if (!list.length) return '<p class="muted">' + empty + '</p>';
  return list.map(function (t) {
    return '<div class="task"><input type="checkbox" onchange="toggleTask(' + t.id + ')"' + (t.done ? ' checked' : '') + '> ' +
      '<span class="' + (t.done ? 'done' : '') + '">' + esc(t.title) + '</span> <b>(' + t.priority + ')</b> ' +
      '<button class="link" onclick="removeTask(' + t.id + ')">Delete</button></div>';
  }).join('');
}
function toggleTask(id) {
  var t = findById(data.tasks, id);
  t.done = !t.done;
  saveAndRender();
}
function removeTask(id) {
  data.tasks = data.tasks.filter(function (t) { return t.id !== id; });
  saveAndRender('Task deleted');
}
$('taskForm').onsubmit = function (e) {
  e.preventDefault();
  data.tasks.push({ id: Date.now(), title: $('tText').value.trim(), priority: $('tPriority').value, done: false });
  $('taskForm').reset();
  saveAndRender('Task added');
};

/* ---------- Profile ---------- */
function renderProfile() {
  var p = data.profile;
  $('profileSummary').innerHTML = bullets([
    '<b>Name:</b> ' + esc(p.name), '<b>Student ID:</b> ' + esc(p.id), '<b>Course:</b> ' + esc(p.course),
    '<b>Semester:</b> ' + esc(p.semester), '<b>Email:</b> ' + esc(p.email)
  ], '');
  $('profileSubjects').innerHTML = bullets(SUBJECTS.map(function (s) {
    return esc(s) + ': ' + (data.progress[s] || 0) + '/' + TOPICS + ' topics';
  }), '');
}
function showProfileForm(show) {
  var p = data.profile;
  $('pName').value = p.name;
  $('pId').value = p.id;
  $('pCourse').value = p.course;
  $('pSem').value = p.semester;
  $('pEmail').value = p.email;
  $('profileForm').hidden = !show;
}
$('profileForm').onsubmit = function (e) {
  e.preventDefault();
  data.profile = { name: $('pName').value.trim(), id: $('pId').value.trim(), course: $('pCourse').value.trim(), semester: $('pSem').value, email: $('pEmail').value.trim() };
  $('profileForm').hidden = true;
  saveAndRender('Profile saved');
};

/* ---------- Reminders ---------- */
function checkReminders() {
  var now = timeNow();
  data.classes.forEach(function (c) {
    var key = c.id + now;
    if (c.day === todayName() && c.remind === now && !fired[key]) {
      fired[key] = true;
      toast('Reminder: ' + c.subject + ' starts at ' + formatTime(c.start) + ' in ' + c.room, 6000);
    }
  });
}

/* ---------- Theme and reset ---------- */
function applyTheme(dark) {
  document.body.className = dark ? 'dark' : '';
  $('themeBtn').textContent = dark ? 'Light mode' : 'Dark mode';
  localStorage.setItem('studenthub-theme', dark ? 'dark' : 'light');
}
$('themeBtn').onclick = function () { applyTheme(!document.body.classList.contains('dark')); };
$('resetBtn').onclick = function () {
  if (!confirm('Reset all data to the sample data?')) return;
  localStorage.removeItem(KEY);
  data = load();
  render();
  toast('Sample data restored');
};

/* ---------- Start ---------- */
fillSelect('cSubject', SUBJECTS);
fillSelect('cDay', DAYS);
fillSelect('aSubject', SUBJECTS);
fillSelect('eSubject', SUBJECTS);
fillSelect('nSubject', SUBJECTS);
applyTheme(localStorage.getItem('studenthub-theme') === 'dark');
$('search').oninput = renderNotes;
window.onhashchange = render;
render();
checkReminders();
setInterval(checkReminders, 30000);
setInterval(function () {
  var p = currentPage();
  if (p === 'dashboard' || p === 'assignments' || p === 'exams') render();
}, 60000);
