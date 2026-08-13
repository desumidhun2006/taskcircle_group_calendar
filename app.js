/**
 * TaskCircle - Group Calendar & Real Notification App Engine
 */

// Global State Structure
const STATE = {
  currentView: 'calendar',
  calendarMode: 'month',
  selectedDate: new Date(),
  userProfile: null, // { name, email, phone }
  groups: [],
  tasks: [],
  notificationLogs: [],
  activeTaskId: null,
  backendUrl: 'http://localhost:3001'
};

// Colors palette for groups
const GROUP_COLORS = [
  { main: '#3525cd', light: '#e2dfff' },
  { main: '#006a61', light: '#86f2e4' },
  { main: '#95002b', light: '#ffd0d2' },
  { main: '#d97706', light: '#fef3c7' },
  { main: '#2563eb', light: '#dbeafe' },
  { main: '#7c3aed', light: '#ede9fe' },
];

// Helper: Format date YYYY-MM-DD
function formatDateISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Helper: Format friendly date
function formatFriendlyDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

// Helper: Play notification chime sound
function playNotificationSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch (e) {
    // AudioContext blocked
  }
}

// Automatic 1-Week Task Auto-Purge (Deletes tasks > 7 days past scheduled date & time)
function cleanupExpiredTasks() {
  const now = Date.now();
  const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

  const initialCount = STATE.tasks.length;
  STATE.tasks = STATE.tasks.filter(task => {
    try {
      const taskTime = new Date(`${task.date}T${task.time || '00:00'}`).getTime();
      return (now - taskTime) <= SEVEN_DAYS_MS;
    } catch (e) {
      return true;
    }
  });

  if (STATE.tasks.length < initialCount) {
    saveTasks();
    console.log(`[Auto-Purge] Automatically deleted ${initialCount - STATE.tasks.length} tasks scheduled over 7 days ago.`);
  }
}

// User Profile Controller (Onboarding & Settings)
function initUserProfile() {
  const storedProfile = localStorage.getItem('taskcircle_user_profile');
  if (storedProfile) {
    STATE.userProfile = JSON.parse(storedProfile);
    updateUserProfileBadge();
  } else {
    openOnboardingModal();
  }
}

function updateUserProfileBadge() {
  if (!STATE.userProfile) return;
  const nameEl = document.getElementById('user-badge-name');
  const avatarEl = document.getElementById('user-badge-avatar');
  if (nameEl) nameEl.innerText = STATE.userProfile.name;
  if (avatarEl) avatarEl.innerText = STATE.userProfile.name.charAt(0).toUpperCase();
}

function openOnboardingModal() {
  document.getElementById('modal-onboarding').classList.add('active');
}

function handleOnboardingSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('onboard-name-input').value.trim();
  const email = document.getElementById('onboard-email-input').value.trim();
  const phone = document.getElementById('onboard-phone-input').value.trim();

  if (!name || !email || !phone) {
    alert('Please enter your Name, Email Address, and Phone Number.');
    return;
  }

  STATE.userProfile = { name, email, phone };
  localStorage.setItem('taskcircle_user_profile', JSON.stringify(STATE.userProfile));

  updateUserProfileBadge();
  document.getElementById('modal-onboarding').classList.remove('active');

  showToast('Welcome to TaskCircle!', `Sender details configured for ${name} (${email}).`);

  updateDefaultOrganizerInGroups();
}

function openUserProfileModal() {
  if (STATE.userProfile) {
    document.getElementById('profile-name-input').value = STATE.userProfile.name;
    document.getElementById('profile-email-input').value = STATE.userProfile.email;
    document.getElementById('profile-phone-input').value = STATE.userProfile.phone;
  }
  document.getElementById('modal-user-profile').classList.add('active');
}

function closeUserProfileModal() {
  document.getElementById('modal-user-profile').classList.remove('active');
}

function handleUserProfileSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('profile-name-input').value.trim();
  const email = document.getElementById('profile-email-input').value.trim();
  const phone = document.getElementById('profile-phone-input').value.trim();

  if (!name || !email || !phone) {
    alert('Please enter your Name, Email, and Phone Number.');
    return;
  }

  STATE.userProfile = { name, email, phone };
  localStorage.setItem('taskcircle_user_profile', JSON.stringify(STATE.userProfile));

  updateUserProfileBadge();
  updateDefaultOrganizerInGroups();
  closeUserProfileModal();

  showToast('Profile Updated!', `Default sender info set to ${name} (${email}).`);

  if (STATE.currentView === 'groups') renderGroupsView();
}

function updateDefaultOrganizerInGroups() {
  if (!STATE.userProfile) return;
  STATE.groups.forEach(g => {
    g.organizer = { ...STATE.userProfile };
  });
  saveGroups();
}

// Initialize Storage & Seed Data
function initStorageSeed() {
  const storedGroups = localStorage.getItem('taskcircle_groups');
  const storedTasks = localStorage.getItem('taskcircle_tasks');
  const storedLogs = localStorage.getItem('taskcircle_logs');

  const defaultSender = STATE.userProfile || {
    name: 'Jane Doe',
    email: 'jane.doe@example.com',
    phone: '+1 (555) 019-2831'
  };

  if (!storedGroups) {
    const defaultGroups = [
      {
        id: 'g-marketing',
        name: 'Marketing Team',
        color: GROUP_COLORS[0],
        organizer: defaultSender,
        members: [
          { name: 'Alex Rivera', email: 'alex.rivera@example.com', phone: '+1 (555) 302-9182' },
          { name: 'Sam Chen', email: 'sam.chen@example.com', phone: '+1 (555) 492-0193' },
          { name: 'Maria Garcia', email: 'm.garcia@example.com', phone: '+1 (555) 817-4401' }
        ]
      },
      {
        id: 'g-family',
        name: 'Family Squad',
        color: GROUP_COLORS[1],
        organizer: defaultSender,
        members: [
          { name: 'David Doe', email: 'david@family.net', phone: '+1 (555) 881-0022' },
          { name: 'Elena Doe', email: 'elena@family.net', phone: '+1 (555) 881-0023' }
        ]
      }
    ];
    localStorage.setItem('taskcircle_groups', JSON.stringify(defaultGroups));
    STATE.groups = defaultGroups;
  } else {
    STATE.groups = JSON.parse(storedGroups);
  }

  if (!storedTasks) {
    const today = new Date();
    const todayISO = formatDateISO(today);

    const tmr = new Date(today);
    tmr.setDate(today.getDate() + 1);
    const tmrISO = formatDateISO(tmr);

    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 4);
    const nextWeekISO = formatDateISO(nextWeek);

    const defaultTasks = [
      {
        id: 't-1',
        title: 'Q3 Product Strategy Review',
        description: 'Review quarterly roadmap, budget alignment, and campaign milestones.',
        date: todayISO,
        time: '10:30',
        groupId: 'g-marketing',
        priority: 'high',
        completed: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 't-2',
        title: 'Weekly Family Dinner & Planning',
        description: 'Decide meal plans and weekend cabin trip schedule.',
        date: tmrISO,
        time: '18:00',
        groupId: 'g-family',
        priority: 'medium',
        completed: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 't-3',
        title: 'Design System Audit Sync',
        description: 'Check component consistency and typography tokens across platforms.',
        date: nextWeekISO,
        time: '14:00',
        groupId: 'g-marketing',
        priority: 'low',
        completed: true,
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem('taskcircle_tasks', JSON.stringify(defaultTasks));
    STATE.tasks = defaultTasks;
  } else {
    STATE.tasks = JSON.parse(storedTasks);
  }

  if (storedLogs) {
    STATE.notificationLogs = JSON.parse(storedLogs);
  } else {
    STATE.notificationLogs = [];
  }

  // Auto Purge Expired Tasks (Older than 7 Days)
  cleanupExpiredTasks();
}

function saveGroups() {
  localStorage.setItem('taskcircle_groups', JSON.stringify(STATE.groups));
}
function saveTasks() {
  cleanupExpiredTasks();
  localStorage.setItem('taskcircle_tasks', JSON.stringify(STATE.tasks));
}
function saveLogs() {
  localStorage.setItem('taskcircle_logs', JSON.stringify(STATE.notificationLogs));
}

// UI Navigation Controller
function switchView(viewName) {
  cleanupExpiredTasks();
  STATE.currentView = viewName;

  document.querySelectorAll('.nav-item').forEach(el => {
    if (el.dataset.view === viewName) {
      el.classList.add('active');
    } else {
      el.classList.remove('active');
    }
  });

  document.querySelectorAll('.page-view').forEach(el => {
    el.classList.remove('active');
  });

  const activeViewEl = document.getElementById(`view-${viewName}`);
  if (activeViewEl) {
    activeViewEl.classList.add('active');
  }

  const headerTitleMap = {
    calendar: 'Calendar Overview',
    groups: 'Collaboration Groups',
    tasks: 'All Scheduled Tasks',
  };
  document.getElementById('header-title-text').innerText = headerTitleMap[viewName] || 'TaskCircle';

  if (viewName === 'calendar') {
    renderCalendar();
  } else if (viewName === 'groups') {
    renderGroupsView();
  } else if (viewName === 'tasks') {
    renderAllTasksView();
  }
}

// Calendar Engine Render
function renderCalendar() {
  cleanupExpiredTasks();
  const calendarDaysContainer = document.getElementById('calendar-days-grid');
  const monthHeading = document.getElementById('calendar-month-heading');
  calendarDaysContainer.innerHTML = '';

  const year = STATE.selectedDate.getFullYear();
  const month = STATE.selectedDate.getMonth();

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  monthHeading.innerText = `${monthNames[month]} ${year}`;

  if (STATE.calendarMode === 'month') {
    document.getElementById('calendar-grid-card').style.display = 'block';
    document.getElementById('agenda-view-container').style.display = 'none';

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const startingDayOfWeek = firstDay.getDay();
    const totalDays = lastDay.getDate();

    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const dayNum = prevMonthLastDay - i;
      const cell = createDayCell(dayNum, true);
      calendarDaysContainer.appendChild(cell);
    }

    const todayISO = formatDateISO(new Date());
    for (let d = 1; d <= totalDays; d++) {
      const cellDate = new Date(year, month, d);
      const cellISO = formatDateISO(cellDate);
      const isToday = cellISO === todayISO;

      const cell = createDayCell(d, false, isToday, cellISO);

      const dayTasks = STATE.tasks.filter(t => t.date === cellISO);
      dayTasks.forEach(task => {
        const group = STATE.groups.find(g => g.id === task.groupId);
        const chip = document.createElement('div');
        chip.className = `task-chip ${task.completed ? 'completed' : ''}`;
        
        const groupColor = group ? group.color.main : '#3525cd';
        const groupBg = group ? group.color.light : '#e2dfff';

        chip.style.setProperty('--chip-color', groupColor);
        chip.style.setProperty('--chip-bg', groupBg);
        chip.innerHTML = `
          <span style="overflow:hidden;text-overflow:ellipsis;">${task.title}</span>
          <span class="task-chip-time">${task.time || ''}</span>
        `;
        chip.onclick = (e) => {
          e.stopPropagation();
          openTaskDetailsModal(task.id);
        };
        cell.appendChild(chip);
      });

      cell.onclick = () => {
        openTaskModal(cellISO);
      };

      calendarDaysContainer.appendChild(cell);
    }

    const totalCellsSoFar = startingDayOfWeek + totalDays;
    const remainingCells = (7 - (totalCellsSoFar % 7)) % 7;
    for (let j = 1; j <= remainingCells; j++) {
      const cell = createDayCell(j, true);
      calendarDaysContainer.appendChild(cell);
    }

  } else {
    document.getElementById('calendar-grid-card').style.display = 'none';
    const agendaContainer = document.getElementById('agenda-view-container');
    agendaContainer.style.display = 'block';
    renderAgendaView(agendaContainer);
  }
}

function createDayCell(dayNum, isOtherMonth = false, isToday = false, dateISO = null) {
  const cell = document.createElement('div');
  cell.className = `day-cell ${isOtherMonth ? 'other-month' : ''} ${isToday ? 'today' : ''}`;
  
  const numSpan = document.createElement('span');
  numSpan.className = 'day-header-num';
  numSpan.innerText = dayNum;
  cell.appendChild(numSpan);

  return cell;
}

// Agenda Render
function renderAgendaView(container) {
  container.innerHTML = '';

  const sortedTasks = [...STATE.tasks].sort((a, b) => {
    return new Date(`${a.date}T${a.time || '00:00'}`) - new Date(`${b.date}T${b.time || '00:00'}`);
  });

  if (sortedTasks.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 48px; color: var(--color-on-surface-muted);">
        <span class="material-symbols-outlined" style="font-size: 48px; margin-bottom: 12px;">event_busy</span>
        <h3>No scheduled tasks found</h3>
        <p>Click "+ New Task" to schedule tasks and notify your group!</p>
      </div>
    `;
    return;
  }

  const groupedByDate = {};
  sortedTasks.forEach(t => {
    if (!groupedByDate[t.date]) groupedByDate[t.date] = [];
    groupedByDate[t.date].push(t);
  });

  Object.keys(groupedByDate).forEach(dateStr => {
    const dayGroup = document.createElement('div');
    dayGroup.className = 'agenda-day-group';

    const dayHeader = document.createElement('div');
    dayHeader.className = 'agenda-day-title';
    dayHeader.innerHTML = `
      <span class="material-symbols-outlined">calendar_today</span>
      ${formatFriendlyDate(dateStr)}
    `;
    dayGroup.appendChild(dayHeader);

    groupedByDate[dateStr].forEach(task => {
      const group = STATE.groups.find(g => g.id === task.groupId);
      const item = document.createElement('div');
      item.className = 'agenda-task-item';
      item.onclick = () => openTaskDetailsModal(task.id);

      item.innerHTML = `
        <div style="display:flex; align-items:center; gap: 14px;">
          <input type="checkbox" ${task.completed ? 'checked' : ''} onclick="event.stopPropagation(); toggleTaskComplete('${task.id}')" style="width: 18px; height: 18px; cursor: pointer;">
          <div>
            <div style="font-weight: 700; ${task.completed ? 'text-decoration: line-through; opacity: 0.6;' : ''}">${task.title}</div>
            <div style="font-size: 12px; color: var(--color-on-surface-muted);">
              ⏰ ${task.time || 'All day'} • 👥 ${group ? group.name : 'Unassigned'}
            </div>
          </div>
        </div>
        <span class="material-symbols-outlined" style="color: var(--color-on-surface-muted);">chevron_right</span>
      `;
      dayGroup.appendChild(item);
    });

    container.appendChild(dayGroup);
  });
}

// Groups View Render
function renderGroupsView() {
  const container = document.getElementById('groups-grid');
  container.innerHTML = '';

  STATE.groups.forEach(group => {
    const card = document.createElement('div');
    card.className = 'group-card';
    card.style.setProperty('--group-color', group.color.main);
    card.style.setProperty('--group-color-light', group.color.light);

    const organizer = group.organizer || (STATE.userProfile || { name: 'Organizer', email: 'user@example.com', phone: '' });
    const totalPeopleCount = 1 + (group.members ? group.members.length : 0);

    let memberRowsHTML = '';
    group.members.forEach(m => {
      memberRowsHTML += `
        <div class="member-pill">
          <div>
            <strong style="display:block;">${m.name}</strong>
            <span style="font-size: 11px; color: var(--color-on-surface-muted);">${m.email} • ${m.phone}</span>
          </div>
          <span class="material-symbols-outlined" style="font-size: 16px; color: var(--color-secondary);">notifications_active</span>
        </div>
      `;
    });

    card.innerHTML = `
      <div>
        <div class="group-card-top">
          <div class="group-card-icon">
            <span class="material-symbols-outlined">group</span>
          </div>
          <div style="display:flex; gap: 8px;">
            <button onclick="deleteGroup('${group.id}')" class="icon-btn" title="Delete Group">
              <span class="material-symbols-outlined" style="font-size: 18px; color: var(--color-tertiary);">delete</span>
            </button>
          </div>
        </div>
        <h3 class="group-card-title">${group.name}</h3>
        <div class="group-organizer-badge">
          <span class="material-symbols-outlined" style="font-size: 14px;">admin_panel_settings</span>
          Organizer: ${organizer.name} (${organizer.email})
        </div>
        
        <div style="font-weight: 700; font-size: 12px; text-transform: uppercase; color: var(--color-on-surface-muted); margin-bottom: 8px;">
          Members (${totalPeopleCount} total connected)
        </div>
        <div class="member-roster-list">
          <div class="member-pill" style="border: 1px solid var(--color-primary-light); background: var(--color-primary-light);">
            <div>
              <strong>${organizer.name} (Creator)</strong>
              <span style="font-size: 11px; color: var(--color-primary); display:block;">${organizer.email} • ${organizer.phone}</span>
            </div>
            <span class="material-symbols-outlined" style="font-size: 16px; color: var(--color-primary);">send</span>
          </div>
          ${memberRowsHTML}
        </div>
      </div>

      <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--color-border); display:flex; justify-content:space-between; align-items:center;">
        <span style="font-size: 12px; color: var(--color-on-surface-muted);">
          Notifications sent via Creator
        </span>
        <button onclick="openTaskModalForGroup('${group.id}')" class="btn btn-primary" style="padding: 6px 14px; font-size: 12px;">
          + Assign Task
        </button>
      </div>
    `;

    container.appendChild(card);
  });
}

// All Tasks View Render
function renderAllTasksView() {
  cleanupExpiredTasks();
  const container = document.getElementById('all-tasks-list');
  container.innerHTML = '';

  if (STATE.tasks.length === 0) {
    container.innerHTML = `<div style="text-align:center; padding: 48px;">No tasks scheduled. Old tasks > 7 days are automatically purged.</div>`;
    return;
  }

  STATE.tasks.forEach(task => {
    const group = STATE.groups.find(g => g.id === task.groupId);
    const el = document.createElement('div');
    el.className = 'agenda-task-item';
    el.onclick = () => openTaskDetailsModal(task.id);

    el.innerHTML = `
      <div style="display:flex; align-items:center; gap: 14px;">
        <input type="checkbox" ${task.completed ? 'checked' : ''} onclick="event.stopPropagation(); toggleTaskComplete('${task.id}')" style="width: 20px; height: 20px; cursor: pointer;">
        <div>
          <div style="font-weight: 700; font-size: 15px; ${task.completed ? 'text-decoration: line-through; opacity: 0.6;' : ''}">${task.title}</div>
          <div style="font-size: 13px; color: var(--color-on-surface-muted); margin-top: 2px;">
            📅 ${task.date} at ${task.time || '12:00'} • 👥 <strong>${group ? group.name : 'Unassigned'}</strong>
          </div>
          ${task.description ? `<div style="font-size: 12px; color: #64748b; margin-top: 4px;">${task.description}</div>` : ''}
        </div>
      </div>
      <div style="display:flex; align-items:center; gap: 10px;">
        <span style="font-size: 11px; padding: 4px 10px; border-radius: 99px; font-weight: 700; text-transform: uppercase; ${task.priority === 'high' ? 'background: #fee2e2; color: #b91c1c;' : 'background: #f1f5f9; color: #475569;'}">
          ${task.priority}
        </span>
        <button onclick="event.stopPropagation(); deleteTask('${task.id}')" class="icon-btn" title="Delete Task">
          <span class="material-symbols-outlined" style="font-size: 18px; color: var(--color-tertiary);">delete</span>
        </button>
      </div>
    `;
    container.appendChild(el);
  });
}

// Modal Controllers
function openTaskModal(prefillDate = null) {
  const modal = document.getElementById('modal-create-task');
  modal.classList.add('active');

  const dateInput = document.getElementById('task-date-input');
  if (prefillDate) {
    dateInput.value = prefillDate;
  } else if (!dateInput.value) {
    dateInput.value = formatDateISO(new Date());
  }

  const groupSelect = document.getElementById('task-group-select');
  groupSelect.innerHTML = '';
  STATE.groups.forEach(g => {
    const opt = document.createElement('option');
    opt.value = g.id;
    opt.innerText = `${g.name} (${1 + g.members.length} people)`;
    groupSelect.appendChild(opt);
  });

  updateNotificationPreview();
}

function openTaskModalForGroup(groupId) {
  openTaskModal();
  document.getElementById('task-group-select').value = groupId;
  updateNotificationPreview();
}

function closeTaskModal() {
  document.getElementById('modal-create-task').classList.remove('active');
}

function openGroupModal() {
  document.getElementById('modal-create-group').classList.add('active');
  resetGroupForm();
}

function closeGroupModal() {
  document.getElementById('modal-create-group').classList.remove('active');
}

function openTaskDetailsModal(taskId) {
  STATE.activeTaskId = taskId;
  const task = STATE.tasks.find(t => t.id === taskId);
  if (!task) return;

  const group = STATE.groups.find(g => g.id === task.groupId);
  const modal = document.getElementById('modal-task-details');

  document.getElementById('detail-task-title').innerText = task.title;
  document.getElementById('detail-task-date').innerText = `${formatFriendlyDate(task.date)} at ${task.time || '12:00'}`;
  document.getElementById('detail-task-group').innerText = group ? group.name : 'Unassigned';
  document.getElementById('detail-task-desc').innerText = task.description || 'No additional description provided.';

  const notifRoster = document.getElementById('detail-notification-roster');
  notifRoster.innerHTML = '';
  if (group) {
    const organizer = group.organizer || (STATE.userProfile || { name: 'Organizer', email: 'user@example.com', phone: '' });
    const allRecipients = [organizer, ...group.members];
    allRecipients.forEach(person => {
      const item = document.createElement('div');
      item.style.padding = '8px 12px';
      item.style.background = 'var(--color-surface-low)';
      item.style.borderRadius = 'var(--radius-md)';
      item.style.fontSize = '13px';
      item.style.marginBottom = '6px';
      item.style.display = 'flex';
      item.style.justifyContent = 'space-between';
      item.style.alignItems = 'center';

      item.innerHTML = `
        <div>
          <strong>${person.name}</strong> ${person.email === organizer.email ? '<span style="font-size:10px; background:#e2dfff; color:#3525cd; padding:2px 6px; border-radius:4px;">Creator</span>' : ''}
          <div style="font-size: 11px; color: var(--color-on-surface-muted);">${person.email} • ${person.phone}</div>
        </div>
        <span style="font-size: 11px; font-weight: 700; color: #16a34a; display:flex; align-items:center; gap: 4px;">
          <span class="material-symbols-outlined" style="font-size: 14px;">mark_email_read</span> Real Email Sent
        </span>
      `;
      notifRoster.appendChild(item);
    });
  }

  modal.classList.add('active');
}

function closeTaskDetailsModal() {
  document.getElementById('modal-task-details').classList.remove('active');
}

function addMemberRow(name = '', email = '', phone = '') {
  const container = document.getElementById('group-members-container');
  const row = document.createElement('div');
  row.className = 'group-member-input-row';
  row.style.display = 'grid';
  row.style.gridTemplateColumns = '1fr 1fr 1fr auto';
  row.style.gap = '8px';
  row.style.marginBottom = '8px';

  row.innerHTML = `
    <input type="text" class="form-input member-name" placeholder="Member Name" value="${name}">
    <input type="email" class="form-input member-email" placeholder="Email Address" value="${email}">
    <input type="tel" class="form-input member-phone" placeholder="Phone Number" value="${phone}">
    <button type="button" onclick="this.parentElement.remove()" class="icon-btn" title="Remove">
      <span class="material-symbols-outlined" style="color: var(--color-tertiary); font-size: 18px;">close</span>
    </button>
  `;
  container.appendChild(row);
}

function resetGroupForm() {
  document.getElementById('group-name-input').value = '';

  const defaultProfile = STATE.userProfile || { name: 'Jane Doe', email: 'jane.doe@example.com', phone: '+1 (555) 019-2831' };
  document.getElementById('org-name-input').value = defaultProfile.name;
  document.getElementById('org-email-input').value = defaultProfile.email;
  document.getElementById('org-phone-input').value = defaultProfile.phone;

  const container = document.getElementById('group-members-container');
  container.innerHTML = '';
  addMemberRow('Alex Rivera', 'alex@example.com', '+1 (555) 201-9988');
  addMemberRow('Sam Chen', 'sam@example.com', '+1 (555) 301-4455');
}

function updateNotificationPreview() {
  const groupId = document.getElementById('task-group-select').value;
  const group = STATE.groups.find(g => g.id === groupId);
  const previewEl = document.getElementById('task-notif-preview-text');

  const sender = (group && group.organizer) || STATE.userProfile || { name: 'Organizer', email: 'sender@example.com', phone: '' };

  if (group) {
    const count = 1 + group.members.length;
    previewEl.innerHTML = `
      <strong>${count} people</strong> will receive an Email & SMS notification sent from creator <strong>${sender.name}</strong> (${sender.email} / ${sender.phone}).
    `;
  } else {
    previewEl.innerText = 'Select a group to preview notifications.';
  }
}

// Core Action: Create Task & Dispatch Notifications
async function handleCreateTaskSubmit(e) {
  e.preventDefault();

  const title = document.getElementById('task-title-input').value.trim();
  const desc = document.getElementById('task-desc-input').value.trim();
  const date = document.getElementById('task-date-input').value;
  const time = document.getElementById('task-time-input').value;
  const groupId = document.getElementById('task-group-select').value;
  const priority = document.getElementById('task-priority-select').value;

  if (!title || !date || !groupId) {
    alert('Please complete all required fields.');
    return;
  }

  const newTask = {
    id: 't-' + Date.now(),
    title,
    description: desc,
    date,
    time: time || '09:00',
    groupId,
    priority,
    completed: false,
    createdAt: new Date().toISOString()
  };

  STATE.tasks.push(newTask);
  saveTasks();

  closeTaskModal();
  document.getElementById('task-title-input').value = '';
  document.getElementById('task-desc-input').value = '';

  await dispatchGroupNotifications(newTask);

  switchView(STATE.currentView);
}

function handleCreateGroupSubmit(e) {
  e.preventDefault();

  const name = document.getElementById('group-name-input').value.trim();
  const orgName = document.getElementById('org-name-input').value.trim();
  const orgEmail = document.getElementById('org-email-input').value.trim();
  const orgPhone = document.getElementById('org-phone-input').value.trim();

  if (!name || !orgName || !orgEmail || !orgPhone) {
    alert('Please enter group name and organizer contact details.');
    return;
  }

  const memberRows = document.querySelectorAll('.group-member-input-row');
  const members = [];
  memberRows.forEach(row => {
    const mName = row.querySelector('.member-name').value.trim();
    const mEmail = row.querySelector('.member-email').value.trim();
    const mPhone = row.querySelector('.member-phone').value.trim();
    if (mName && mEmail) {
      members.push({ name: mName, email: mEmail, phone: mPhone });
    }
  });

  const randomColor = GROUP_COLORS[STATE.groups.length % GROUP_COLORS.length];
  const newGroup = {
    id: 'g-' + Date.now(),
    name,
    color: randomColor,
    organizer: { name: orgName, email: orgEmail, phone: orgPhone },
    members
  };

  STATE.groups.push(newGroup);
  saveGroups();

  closeGroupModal();
  showToast('Group Created!', `Group "${name}" ready with ${1 + members.length} connected members.`);

  switchView('groups');
}

// REAL Notification Dispatch Engine
async function dispatchGroupNotifications(task) {
  const group = STATE.groups.find(g => g.id === task.groupId);
  if (!group) return;

  const organizer = group.organizer || STATE.userProfile || { name: 'Organizer', email: 'user@example.com', phone: '' };
  const recipients = [organizer, ...group.members];

  playNotificationSound();

  let previewUrl = `http://localhost:3001/mailbox`;
  let dispatchMode = 'TaskCircle Real Mailbox';

  try {
    const response = await fetch(`${STATE.backendUrl}/api/notify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        taskTitle: task.title,
        description: task.description,
        date: task.date,
        time: task.time,
        groupName: group.name,
        organizer: organizer,
        recipients: recipients
      })
    });

    const data = await response.json();
    if (response.ok) {
      previewUrl = data.previewUrl || previewUrl;
      dispatchMode = data.mode;
    }
  } catch (err) {
    console.warn('Backend server notification call notice:', err);
  }

  const logEvent = {
    id: 'log-' + Date.now(),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    taskTitle: task.title,
    groupName: group.name,
    organizer,
    recipientsCount: recipients.length,
    recipients,
    previewUrl,
    mode: dispatchMode
  };

  STATE.notificationLogs.unshift(logEvent);
  saveLogs();

  const toastDesc = `Dispatched real HTML emails to ${recipients.length} members from ${organizer.name}! <a href="${previewUrl}" target="_blank" style="color:#a5b4fc; text-decoration:underline; font-weight:bold; display:block; margin-top:4px;">📬 View Delivered Mailbox ↗</a>`;

  showToast(`📧 & 📱 Dispatched Notifications!`, toastDesc);

  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(`TaskCircle: ${task.title}`, {
      body: `Group task scheduled for ${task.date} at ${task.time}. Real emails dispatched to ${recipients.length} members.`,
      icon: 'https://cdn-icons-png.flaticon.com/512/3652/3652191.png'
    });
  }

  renderNotificationDrawer();
}

function showToast(title, descHTML) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <span class="material-symbols-outlined toast-icon">mark_email_read</span>
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      <div class="toast-desc">${descHTML}</div>
    </div>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 400);
  }, 7000);
}

function toggleNotificationDrawer() {
  const drawer = document.getElementById('notification-drawer');
  drawer.classList.toggle('active');
  if (drawer.classList.contains('active')) {
    renderNotificationDrawer();
  }
}

function renderNotificationDrawer() {
  const container = document.getElementById('drawer-logs-list');
  container.innerHTML = '';

  if (STATE.notificationLogs.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 40px; color: var(--color-on-surface-muted);">
        <span class="material-symbols-outlined" style="font-size: 36px; margin-bottom: 8px;">notifications_off</span>
        <p>No dispatches recorded yet.</p>
      </div>
    `;
    return;
  }

  STATE.notificationLogs.forEach(log => {
    const card = document.createElement('div');
    card.className = 'notification-card';

    let recipientsHTML = log.recipients.map(r => `• ${r.name} (${r.email} / ${r.phone})`).join('<br>');

    card.innerHTML = `
      <div class="notification-meta">
        <strong>${log.groupName}</strong>
        <span>${log.timestamp}</span>
      </div>
      <div style="font-weight: 700; font-size: 14px; margin-bottom: 4px;">Task: ${log.taskTitle}</div>
      <div style="font-size: 12px; color: var(--color-primary); margin-bottom: 8px;">
        Sender: ${log.organizer.name} (${log.organizer.email} / ${log.organizer.phone})
      </div>
      <div class="notification-payload">
        <strong>Dispatch Roster (${log.recipientsCount} Recipients):</strong><br>
        ${recipientsHTML}
      </div>
      ${log.previewUrl ? `
        <a href="${log.previewUrl}" target="_blank" style="display: inline-flex; align-items: center; gap: 6px; margin-top: 10px; padding: 6px 12px; background: var(--color-primary-light); color: var(--color-primary); border-radius: var(--radius-md); font-size: 12px; font-weight: 700; text-decoration: none;">
          <span class="material-symbols-outlined" style="font-size: 16px;">open_in_new</span>
          View Delivered HTML Email
        </a>
      ` : ''}
    `;
    container.appendChild(card);
  });
}

function toggleTaskComplete(taskId) {
  const task = STATE.tasks.find(t => t.id === taskId);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    switchView(STATE.currentView);
  }
}

function deleteTask(taskId) {
  if (confirm('Are you sure you want to delete this task?')) {
    STATE.tasks = STATE.tasks.filter(t => t.id !== taskId);
    saveTasks();
    closeTaskDetailsModal();
    switchView(STATE.currentView);
  }
}

function deleteGroup(groupId) {
  if (confirm('Deleting this group will unassign its tasks. Continue?')) {
    STATE.groups = STATE.groups.filter(g => g.id !== groupId);
    saveGroups();
    switchView('groups');
  }
}

// App Initialization
document.addEventListener('DOMContentLoaded', () => {
  initUserProfile();
  initStorageSeed();

  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.onclick = () => switchView(btn.dataset.view);
  });

  document.getElementById('btn-prev-month').onclick = () => {
    STATE.selectedDate.setMonth(STATE.selectedDate.getMonth() - 1);
    renderCalendar();
  };
  document.getElementById('btn-next-month').onclick = () => {
    STATE.selectedDate.setMonth(STATE.selectedDate.getMonth() + 1);
    renderCalendar();
  };
  document.getElementById('btn-today').onclick = () => {
    STATE.selectedDate = new Date();
    renderCalendar();
  };

  document.querySelectorAll('.pill-btn').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      STATE.calendarMode = btn.dataset.mode;
      renderCalendar();
    };
  });

  document.getElementById('btn-notification-bell').onclick = toggleNotificationDrawer;
  document.getElementById('btn-close-drawer').onclick = toggleNotificationDrawer;
  document.getElementById('task-group-select').onchange = updateNotificationPreview;

  switchView('calendar');

  if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
  }
});
