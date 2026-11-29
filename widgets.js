'use strict';

(() => {
  const $ = selector => document.querySelector(selector);
  const room = $('.room');
  const storageKey = 'little-blue-room-v1';
  const widgetNames = {
    clock: 'clock', calendar: 'calendar', weather: 'weather', tasks: 'to-do list',
    timer: 'Pomodoro', journal: 'journal', notes: 'notes',
  };
  const durations = { focus: 1500, rest: 300 };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const moods = {
    happy: { label: 'Happy', emoji: '😊' }, calm: { label: 'Calm', emoji: '😌' },
    okay: { label: 'Okay', emoji: '😐' }, sad: { label: 'Sad', emoji: '😢' },
    anxious: { label: 'Anxious', emoji: '😟' },
  };
  const legacyMoods = { Senang: 'happy', Tenang: 'calm', 'Biasa saja': 'okay', Sedih: 'sad', Cemas: 'anxious' };
  const legacyStatuses = { 'Belum mulai': 'todo', 'Sedang dikerjakan': 'doing', Selesai: 'done' };
  const fullDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' });
  const monthDate = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
  const shortDay = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'long' });
  const shortTime = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit' });
  const pad = number => String(number).padStart(2, '0');
  const dateKey = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const readDate = key => new Date(`${key}T00:00:00`);
  const monthStart = date => new Date(date.getFullYear(), date.getMonth(), 1);
  const validDay = key => typeof key === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(key) && dateKey(readDate(key)) === key;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const record = value => value && typeof value === 'object' && !Array.isArray(value);
  const text = (value, length) => typeof value === 'string' ? value.slice(0, length) : '';
  const make = (tag, value, className) => {
    const node = document.createElement(tag);
    if (value != null) node.textContent = value;
    if (className) node.className = className;
    return node;
  };
  const button = (label, action) => {
    const control = make('button', label);
    control.type = 'button';
    control.addEventListener('click', action);
    return control;
  };
  const choiceGroups = [...document.querySelectorAll('[data-choice]')];
  function paintChoices(group) {
    const value = group.querySelector('input').value;
    for (const control of group.querySelectorAll('button')) {
      control.setAttribute('aria-pressed', String(control.value === value));
    }
  }
  for (const group of choiceGroups) {
    const input = group.querySelector('input');
    input.addEventListener('change', () => paintChoices(group));
    group.addEventListener('click', event => {
      const control = event.target.closest('button');
      if (!control) return;
      input.value = control.value === input.value && group.dataset.choice === 'journal-mood' ? '' : control.value;
      input.dispatchEvent(new Event('change'));
    });
  }
  const defaultCity = { name: 'Jakarta', latitude: -6.21462, longitude: 106.84513 };

  function validateText(selector, emptyMessage, { minLength = 1, shortMessage = emptyMessage } = {}) {
    const field = $(selector);
    const feedback = document.getElementById(field.getAttribute('aria-describedby').split(/\s+/)[0]);
    let feedbackTimer;
    function clearFeedback() {
      clearTimeout(feedbackTimer);
      field.removeAttribute('aria-invalid');
      feedback.hidden = true;
      feedback.textContent = '';
    }
    field.addEventListener('input', () => {
      if (field.value.trim().length >= minLength) clearFeedback();
    });
    return () => {
      const value = field.value.trim();
      if (value.length >= minLength) {
        clearFeedback();
        return value;
      }
      field.setAttribute('aria-invalid', 'true');
      feedback.textContent = value ? shortMessage : emptyMessage;
      feedback.hidden = false;
      clearTimeout(feedbackTimer);
      feedbackTimer = setTimeout(clearFeedback, 3000);
      field.focus({ preventScroll: true });
      return '';
    };
  }
  const eventTitle = validateText('#agenda-title', 'Give your event a name first.');
  const taskTitle = validateText('#task-title', 'Write a task before adding it.');
  const cityQuery = validateText('#city-query', 'Enter a city or coordinates to look up the weather.', {
    minLength: 2, shortMessage: 'Enter at least two letters to find a city.',
  });

  function emptyData() {
    return {
      name: '', hourFormat: '24', tasks: [], agenda: {}, importedEvents: [], journal: {}, notes: [''],
      timer: { mode: 'focus', remaining: durations.focus, end: null, sessions: {} },
      volume: 50, muted: false, layout: {}, roomControlsVisible: false,
      scene: { position: 'auto', time: 'auto', weather: 'auto' },
      city: { ...defaultCity }, forecast: null,
    };
  }

  function normalize(data) {
    if (!record(data) || !Array.isArray(data.tasks) || !Array.isArray(data.notes) || !record(data.journal)) {
      throw new Error('Unexpected backup structure.');
    }
    const clean = emptyData();
    clean.name = text(data.name, 40);
    if (data.hourFormat === '12') clean.hourFormat = '12';
    clean.tasks = data.tasks.filter(task => record(task) && text(task.title, 160).trim()).map(task => ({
      title: text(task.title, 160), status: ['todo', 'doing', 'done'].includes(task.status) ? task.status : (Object.hasOwn(legacyStatuses, task.status) ? legacyStatuses[task.status] : 'todo'),
    }));
    clean.notes = data.notes.map(note => text(note, 1500));
    if (record(data.agenda)) {
      clean.agenda = Object.fromEntries(Object.entries(data.agenda)
        .filter(([day, items]) => validDay(day) && Array.isArray(items))
        .map(([day, items]) => [day, items.filter(item => record(item) && text(item.title, 140).trim())
          .map(item => ({ title: text(item.title, 140), time: /^([01]\d|2[0-3]):[0-5]\d$/.test(item.time) ? item.time : '' }))])
        .filter(([, items]) => items.length));
    }
    if (Array.isArray(data.importedEvents)) {
      clean.importedEvents = data.importedEvents.flatMap(event => {
        const start = normalizeCalendarDate(event?.start);
        if (!start) return [];
        return [{ start, end: normalizeCalendarDate(event.end), summary: text(event.summary, 250) || 'Calendar event', iCalUID: text(event.iCalUID, 250) }];
      });
    }

    clean.journal = Object.fromEntries(Object.entries(data.journal).filter(([key, entry]) => validDay(key) && record(entry))
      .map(([key, entry]) => [key, { body: text(entry.body, 12000), mood: Object.hasOwn(moods, entry.mood) ? entry.mood : (Object.hasOwn(legacyMoods, entry.mood) ? legacyMoods[entry.mood] : '') }]));
    if (data.timer) {
      const timer = data.timer;
      const mode = timer.mode === 'rest' ? 'rest' : 'focus';
      clean.timer = {
        mode,
        remaining: Number.isFinite(timer.remaining) ? clamp(Math.round(timer.remaining), 0, durations[mode]) : durations[mode],
        end: Number.isFinite(timer.end) && timer.end > 0 && timer.end <= Date.now() + durations[mode] * 1000 ? timer.end : null,
        sessions: Object.fromEntries(Object.entries(timer.sessions ?? {}).filter(([day, count]) => validDay(day) && Number.isSafeInteger(count) && count > 0)),
      };
    }
    if (Number.isFinite(data.volume)) clean.volume = clamp(Math.round(data.volume), 0, 100);
    clean.muted = data.muted === true;
    clean.roomControlsVisible = data.roomControlsVisible === true;
    for (const name of Object.keys(widgetNames)) {
      const position = data.layout?.[name];
      if (Number.isFinite(position?.x) && Number.isFinite(position?.y)) {
        clean.layout[name] = { x: clamp(position.x, -100, 100), y: clamp(position.y, -57, 57) };
      }
    }
    for (const [field, allowed] of Object.entries({
      position: ['auto', 'desk', 'house', 'plant'], time: ['auto', 'pagi', 'siang', 'sore', 'malam'],
      weather: ['auto', 'cerah', 'mendung', 'hujan', 'badai'],
    })) {
      if (allowed.includes(data.scene?.[field])) clean.scene[field] = data.scene[field];
    }
    const city = data.city;
    if (text(city?.name, 150).trim() && Number.isFinite(city.latitude) && Number.isFinite(city.longitude)
      && Math.abs(city.latitude) <= 90 && Math.abs(city.longitude) <= 180) {
      clean.city = { name: text(city.name, 150), latitude: city.latitude, longitude: city.longitude };
    }
    const forecast = data.forecast;
    if (Number.isFinite(forecast?.temperature) && Number.isInteger(forecast.code)
      && Number.isFinite(forecast.updated) && Number.isFinite(new Date(forecast.updated).getTime())) {
      clean.forecast = { temperature: forecast.temperature, code: forecast.code, updated: forecast.updated };
    }
    return clean;
  }

  function normalizeCalendarDate(value) {
    if (validDay(value?.date)) return { date: value.date };
    if (typeof value?.dateTime === 'string' && Number.isFinite(Date.parse(value.dateTime))) {
      return { dateTime: new Date(value.dateTime).toISOString() };
    }
    return undefined;
  }

  function notice(message) {
    const status = $('#room-status');
    status.textContent = message;
    status.hidden = !message;
  }

  function loadData() {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) return normalize(JSON.parse(stored));
    } catch {
      notice('Local data could not be read. Import a JSON backup from Settings.');
    }
    return emptyData();
  }

  let data = loadData();
  let pendingSave;
  function save() {
    clearTimeout(pendingSave);
    pendingSave = undefined;
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      return true;
    } catch {
      notice('Local storage failed. Export a backup before closing the room.');
      return false;
    }
  }
  function saveSoon() {
    clearTimeout(pendingSave);
    pendingSave = setTimeout(save, 180);
  }
  window.addEventListener('pagehide', () => {
    if (pendingSave !== undefined) save();
  });

  let today = dateKey(new Date());
  let calendarMonth = monthStart(new Date());
  let agendaDay = today;
  let journalDay = today;
  let googleAgenda = [];
  let calendarEvents = [];

  function renderClock(now = new Date()) {
    const hour = now.getHours();
    const hour24 = data.hourFormat === '24';
    const time = $('.digital');
    time.dateTime = now.toISOString();
    time.textContent = `${pad(hour24 ? hour : hour % 12 || 12)}:${pad(now.getMinutes())}`;
    if (!hour24) time.append(make('span', hour < 12 ? ' AM' : ' PM'));
    $('.date').textContent = fullDate.format(now);
    const salutation = hour >= 5 && hour < 12 ? 'morning' : hour >= 12 && hour < 18 ? 'afternoon' : 'evening';
    $('.greeting').textContent = `Good ${salutation}${data.name.trim() ? `, ${data.name.trim()}` : ''}!`;
  }
  $('#clock-name').addEventListener('input', event => {
    data.name = event.target.value;
    saveSoon();
    renderClock();
  });
  $('#clock-format').addEventListener('change', event => {
    data.hourFormat = event.target.value;
    save();
    renderClock();
  });

  function eventsOn(day) {
    const startOfDay = readDate(day);
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);
    return calendarEvents.filter(event => {
      if (event.start?.date) return event.start.date <= day && (event.end?.date ? event.end.date > day : event.start.date === day);
      if (!event.start?.dateTime) return false;
      const start = new Date(event.start.dateTime);
      const end = event.end?.dateTime ? new Date(event.end.dateTime) : start;
      return start < endOfDay && (end > startOfDay || start >= startOfDay);
    });
  }

  const holidayLabel = holiday => `${holiday.type === 'cuti' ? 'Collective leave' : 'Public holiday'} · ${holiday.name}`;
  function renderAgenda() {
    $('#agenda-day').textContent = 'Agenda · ' + shortDay.format(readDate(agendaDay));
    const items = [];
    if (indonesiaHolidays[agendaDay]) items.push(holidayLabel(indonesiaHolidays[agendaDay]));
    for (const event of eventsOn(agendaDay)) {
      const time = event.start.dateTime ? shortTime.format(new Date(event.start.dateTime)) : 'All day';
      items.push(`${time} · ${event.summary || 'Google Calendar event'}`);
    }
    const agenda = data.agenda[agendaDay] ?? [];
    const localItems = agenda.map((item, index) => ({ item, index })).sort((a, b) => a.item.time.localeCompare(b.item.time));
    const rows = localItems.map(({ item, index }) => {
      const row = make('li', null, 'agenda-entry');
      const remove = button('×', () => {
        agenda.splice(index, 1);
        if (!agenda.length) delete data.agenda[agendaDay];
        save();
        renderCalendar();
        $('#agenda-title').focus({ preventScroll: true });
      });
      remove.setAttribute('aria-label', 'Delete event ' + item.title);
      row.append(make('span', item.time ? item.time + ' · ' + item.title : item.title), remove);
      return row;
    });
    const entries = [...items.map(item => make('li', item)), ...rows];
    $('#agenda-list').replaceChildren(...(entries.length ? entries : [make('li', 'No events.')]));
    for (const date of $('#month-days').querySelectorAll('button')) {
      date.setAttribute('aria-pressed', String(date.dataset.date === agendaDay));
    }

    const year = calendarMonth.getFullYear();
    const month = dateKey(calendarMonth).slice(0, 7);
    const holidays = Object.entries(indonesiaHolidays).filter(([day]) => day.startsWith(month)).sort(([a], [b]) => a.localeCompare(b));
    $('#month-holidays').replaceChildren(...(holidays.length
      ? holidays.map(([day, holiday]) => `${fullDate.format(readDate(day))} · ${holidayLabel(holiday)}`)
      : [holidaySources[year] ? 'No public holidays or collective leave this month.' : 'Verified holiday data is available for 2026 and 2027.']
    ).map(item => make('li', item)));
    const sourceLink = $('#holiday-source');
    sourceLink.hidden = !holidaySources[year];
    if (holidaySources[year]) sourceLink.href = holidaySources[year];
  }

  function renderCalendar() {
    const eventsByKey = new Map();
    for (const event of [...data.importedEvents, ...googleAgenda]) {
      if (event.start?.date || event.start?.dateTime) eventsByKey.set(calendarImport.eventKey(event), event);
    }
    calendarEvents = [...eventsByKey.values()];
    $('#month').textContent = monthDate.format(calendarMonth);
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const offset = (calendarMonth.getDay() + 6) % 7;
    const lastDay = new Date(year, month + 1, 0).getDate();
    const rows = Array.from({ length: 6 }, () => make('tr'));
    for (let index = 0; index < 42; index += 1) {
      const cell = make('td');
      rows[Math.floor(index / 7)].append(cell);
      const day = index - offset + 1;
      if (day < 1 || day > lastDay) continue;
      const date = new Date(year, month, day);
      const key = dateKey(date);
      const control = button(String(day), () => {
        agendaDay = key;
        renderAgenda();
      });
      control.dataset.date = key;
      control.setAttribute('aria-controls', 'agenda-list');
      const holiday = indonesiaHolidays[key];
      const hasEvents = Boolean(data.agenda[key]?.length) || eventsOn(key).length > 0;
      const detail = [fullDate.format(date), holiday && holidayLabel(holiday), hasEvents && 'Has events'].filter(Boolean).join(' · ');
      control.setAttribute('aria-label', detail);
      control.title = detail;
      if (holiday) control.dataset.holiday = holiday.type;
      if (hasEvents) control.dataset.event = '';
      if (key === today) control.setAttribute('aria-current', 'date');
      cell.append(control);
    }
    $('#month-days').replaceChildren(...rows);
    renderAgenda();
  }

  function setCalendar(date, chosenDay) {
    calendarMonth = monthStart(date);
    agendaDay = chosenDay;
    renderCalendar();
    refreshGoogle();
  }
  function moveMonth(delta) {
    const month = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + delta, 1);
    setCalendar(month, dateKey(month));
    if (!reducedMotion.matches) {
      $('#month-days').animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 185, easing: 'ease-out' });
    }
  }
  $('#month-prev').addEventListener('click', () => moveMonth(-1));
  $('#month-next').addEventListener('click', () => moveMonth(1));
  $('#month-today').addEventListener('click', () => setCalendar(new Date(), today));
  $('#agenda-form').addEventListener('submit', event => {
    event.preventDefault();
    const input = $('#agenda-title');
    const title = eventTitle();
    if (!title) return;
    (data.agenda[agendaDay] ??= []).push({ title, time: $('#agenda-time').value });
    event.target.reset();
    save();
    renderCalendar();
    input.focus({ preventScroll: true });
  });

  function renderTaskSummary() {
    const done = data.tasks.filter(task => task.status === 'done').length;
    const progress = $('#task-progress');
    progress.max = Math.max(1, data.tasks.length);
    progress.value = done;
    $('.task-footer').hidden = data.tasks.length === 0;
    $('#task-summary').textContent = `${done}/${data.tasks.length} done`;
  }

  function renderTasks() {
    renderTaskSummary();
    const rows = data.tasks.map((task, index) => {
      const row = make('li', null, 'task-row');
      const dot = make('span', null, 'task-dot');
      dot.setAttribute('aria-hidden', 'true');
      const title = make('input');
      title.value = task.title;
      title.maxLength = 160;
      title.addEventListener('change', () => {
        task.title = title.value.trim() || task.title;
        title.value = task.title;
        paintTask();
        save();
      });
      const remove = button('×', () => {
        data.tasks.splice(index, 1);
        save();
        renderTasks();
        $('#task-title').focus({ preventScroll: true });
      });
      remove.setAttribute('aria-label', `Delete task ${index + 1}`);
      const actions = make('div', null, 'task-states');
      const options = [];
      function paintTask() {
        row.dataset.status = task.status;
        const label = { todo: 'To do', doing: 'In progress', done: 'Done' }[task.status];
        title.setAttribute('aria-label', `Task ${index + 1} · ${label}`);
        title.title = `${task.title} · ${label}`;
        for (const option of options) {
          option.control.setAttribute('aria-pressed', String(task.status === option.status));
        }
      }
      for (const [label, status] of [['Doing', 'doing'], ['Done', 'done']]) {
        const control = button(label, () => {
          task.status = task.status === status ? 'todo' : status;
          save();
          paintTask();
          renderTaskSummary();
        });
        control.dataset.statusAction = status;
        options.push({ control, status });
        actions.append(control);
      }
      actions.append(remove);
      paintTask();
      row.append(dot, title, actions);
      return row;
    });
    $('#task-list').replaceChildren(...(rows.length ? rows : [make('li', 'No tasks yet.')]));
  }

  $('#task-form').addEventListener('submit', event => {
    event.preventDefault();
    const input = $('#task-title');
    const title = taskTitle();
    if (!title) return;
    data.tasks.push({ title, status: 'todo' });
    input.value = '';
    save();
    renderTasks();
  });

  function renderJournal() {
    const date = readDate(journalDay);
    $('#journal-weekday').textContent = weekday.format(date);
    $('#journal-date-label').textContent = shortDay.format(date);
    $('#journal-date').setAttribute('aria-label', `Choose a date. Current entry: ${fullDate.format(date)}`);
    const entry = data.journal[journalDay];
    $('#journal-body').value = entry?.body ?? '';
    $('#journal-mood').value = entry?.mood ?? '';
    paintChoices($('#journal-mood').parentElement);
    renderJournalSummary();
    if (!$('#journal-calendar').hidden) renderJournalCalendar();
  }

  function renderJournalSummary() {
    const dates = Object.keys(data.journal).sort().reverse();
    $('#journal-recent').textContent = dates.length
      ? `${dates.length} ${dates.length === 1 ? 'entry' : 'entries'} · Last on ${shortDay.format(readDate(dates[0]))}` : 'No entries yet.';
    const mood = moods[data.journal[today]?.mood];
    $('#journal-preview').textContent = mood ? `${mood.emoji} ${mood.label}` : 'Open journal';
  }

  function saveJournal() {
    const body = $('#journal-body').value;
    const mood = $('#journal-mood').value;
    if (body.trim() || mood) data.journal[journalDay] = { body, mood };
    else delete data.journal[journalDay];
    saveSoon();
    renderJournalSummary();
  }
  $('#journal-body').addEventListener('input', saveJournal);
  $('#journal-mood').addEventListener('change', saveJournal);
  const journal = $('[data-widget="journal"]');
  const journalPages = $('#journal-pages');
  const journalToggle = $('#journal-toggle');
  const journalCalendar = $('#journal-calendar');
  const journalDateButton = $('#journal-date');
  let journalMonth = monthStart(readDate(journalDay));
  let journalTurn;
  let journalTurnGeneration = 0;
  let pendingJournalDay;
  let bookOpeningVersion = 0;
  function cancelJournalTurn() {
    journalTurnGeneration += 1;
    journalTurn?.cancel();
    pendingJournalDay = undefined;
  }
  function placeJournalPages() {
    if (journalPages.hidden) return;
    const frame = room.getBoundingClientRect();
    const book = journal.getBoundingClientRect();
    const gap = frame.width * 0.005;
    const width = journalPages.offsetWidth;
    const height = journalPages.offsetHeight;
    const left = clamp(book.right + frame.width * 0.023 - width, frame.left + gap, frame.right - width - gap);
    const above = book.top - height - gap;
    const top = above >= frame.top + gap ? above : clamp(book.bottom + gap, frame.top + gap, frame.bottom - height - gap);
    journalPages.style.left = `${left - book.left}px`;
    journalPages.style.top = `${top - book.top}px`;
  }
  new ResizeObserver(placeJournalPages).observe(journalPages);

  function renderJournalCalendar() {
    const year = journalMonth.getFullYear();
    const month = journalMonth.getMonth();
    const offset = (journalMonth.getDay() + 6) % 7;
    const last = new Date(year, month + 1, 0).getDate();
    const slots = Array.from({ length: offset }, () => make('span'));
    for (let day = 1; day <= last; day += 1) {
      const date = new Date(year, month, day);
      const key = dateKey(date);
      const control = button(String(day), () => chooseJournalDate(key));
      control.setAttribute('aria-label', fullDate.format(date));
      control.setAttribute('aria-pressed', String(key === journalDay));
      if (key === today) control.setAttribute('aria-current', 'date');
      if (data.journal[key]) control.dataset.entry = '';
      slots.push(control);
    }
    $('#journal-month').textContent = monthDate.format(journalMonth);
    $('#journal-month-days').replaceChildren(...slots);
  }

  function setJournalCalendar(open) {
    journalCalendar.hidden = !open;
    journalDateButton.setAttribute('aria-expanded', String(open));
    if (open) {
      journalMonth = monthStart(readDate(journalDay));
      renderJournalCalendar();
    }
  }
  function moveJournalMonth(delta) {
    journalMonth = new Date(journalMonth.getFullYear(), journalMonth.getMonth() + delta, 1);
    renderJournalCalendar();
  }
  function chooseJournalDate(day) {
    setJournalCalendar(false);
    journalDateButton.focus({ preventScroll: true });
    turnToJournalDay(day);
  }
  journalDateButton.addEventListener('click', () => setJournalCalendar(journalCalendar.hidden));
  $('#journal-month-prev').addEventListener('click', () => moveJournalMonth(-1));
  $('#journal-month-next').addEventListener('click', () => moveJournalMonth(1));
  $('#journal-today').addEventListener('click', () => chooseJournalDate(today));

  function setJournalOpen(open, returnFocus = false, immediate = false) {
    const version = ++bookOpeningVersion;
    if (!open) {
      cancelJournalTurn();
      setJournalCalendar(false);
    }
    journal.toggleAttribute('data-open-book', open);
    journalToggle.setAttribute('aria-expanded', String(open));
    if (returnFocus) journalToggle.focus({ preventScroll: true });
    journalPages.inert = !open;
    if (open) {
      journal.removeAttribute('data-closing-book');
      journalPages.hidden = false;
      placeJournalPages();
    } else if (!journalPages.hidden && !immediate && !reducedMotion.matches) {
      journal.dataset.closingBook = '';
      const animations = journalPages.getAnimations({ subtree: true });
      Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
        if (version !== bookOpeningVersion) return;
        journalPages.hidden = true;
        journal.removeAttribute('data-closing-book');
      });
    } else {
      journalPages.hidden = true;
      journal.removeAttribute('data-closing-book');
    }
  }
  journalToggle.addEventListener('click', () => setJournalOpen(journalToggle.getAttribute('aria-expanded') === 'false'));
  $('#journal-close').addEventListener('click', () => setJournalOpen(false, true));
  journal.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || journalPages.hidden) return;
    if (!journalCalendar.hidden) {
      setJournalCalendar(false);
      journalDateButton.focus({ preventScroll: true });
    } else setJournalOpen(false, true);
  });

  function moveJournal(delta) {
    const date = readDate(pendingJournalDay ?? journalDay);
    date.setDate(date.getDate() + delta);
    turnToJournalDay(dateKey(date));
  }
  async function turnToJournalDay(target) {
    if (target === journalDay && !pendingJournalDay) return;
    const forward = target > journalDay;
    pendingJournalDay = target;
    const leaf = $('.journal-leaf');
    const generation = ++journalTurnGeneration;
    journalTurn?.cancel();
    if (!reducedMotion.matches) {
      const angle = forward ? -65 : 54;
      journalTurn = leaf.animate([
        { transform: 'rotateY(0deg)', filter: 'brightness(1)' },
        { transform: `rotateY(${angle}deg)`, filter: 'brightness(0.78)' },
      ], { duration: 175, easing: 'cubic-bezier(.45,0,.75,.3)', fill: 'forwards' });
      try { await journalTurn.finished; } catch { return; }
      if (generation !== journalTurnGeneration) return;
      journalTurn.cancel();
      pendingJournalDay = undefined;
      journalDay = target;
      renderJournal();
      journalTurn = leaf.animate([
        { transform: `rotateY(${-angle * 0.55}deg)`, filter: 'brightness(0.86)' },
        { transform: 'rotateY(0deg)', filter: 'brightness(1)' },
      ], { duration: 290, easing: 'cubic-bezier(.18,.72,.29,1)' });
      return;
    }
    pendingJournalDay = undefined;
    journalDay = target;
    renderJournal();
  }
  $('#journal-prev').addEventListener('click', () => moveJournal(-1));
  $('#journal-next').addEventListener('click', () => moveJournal(1));

  let noteIndex = 0;
  const note = $('#note-preview');
  function renderNotes() {
    noteIndex = clamp(noteIndex, 0, Math.max(0, data.notes.length - 1));
    note.value = data.notes[noteIndex] ?? '';
    $('#note-count').textContent = `${noteIndex + 1} / ${Math.max(1, data.notes.length)}`;
    $('#note-prev').disabled = noteIndex === 0;
    $('#note-next').disabled = noteIndex >= data.notes.length - 1;
    $('#note-remove').disabled = data.notes.length === 0;
  }
  note.addEventListener('input', () => {
    data.notes[noteIndex] = note.value;
    $('#note-remove').disabled = false;
    saveSoon();
  });
  $('#note-prev').addEventListener('click', () => { noteIndex -= 1; renderNotes(); });
  $('#note-next').addEventListener('click', () => { noteIndex += 1; renderNotes(); });
  $('#note-add').addEventListener('click', () => {
    data.notes.push('');
    noteIndex = data.notes.length - 1;
    save();
    renderNotes();
    note.focus();
  });
  $('#note-remove').addEventListener('click', () => {
    data.notes.splice(noteIndex, 1);
    save();
    renderNotes();
    note.focus();
  });

  let audio;
  async function unlockAudio() {
    try {
      audio ??= new AudioContext();
      if (audio.state !== 'running') await audio.resume();
      return audio.state === 'running';
    } catch {
      return false;
    }
  }

  function chime() {
    if (!audio || audio.state !== 'running' || data.muted || data.volume === 0) return;
    for (const [index, frequency] of [523.25, 659.25].entries()) {
      const start = audio.currentTime + 0.16 * index;
      const note = audio.createOscillator();
      const envelope = audio.createGain();
      note.type = 'sine';
      note.frequency.value = frequency;
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(data.volume / 850, start + 0.03);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + 0.35);
      note.connect(envelope).connect(audio.destination);
      note.start(start);
      note.stop(start + 0.36);
    }
  }

  let timerMessage = '';
  let timerView = '';
  function timerRemaining() {
    return data.timer.end === null ? data.timer.remaining : Math.max(0, Math.ceil((data.timer.end - Date.now()) / 1000));
  }
  function renderTimer() {
    const timer = data.timer;
    let remaining = timerRemaining();
    if (timer.end !== null && remaining === 0) {
      const focused = timer.mode === 'focus';
      if (focused) {
        const finishedDay = dateKey(new Date(timer.end));
        timer.sessions[finishedDay] = (timer.sessions[finishedDay] ?? 0) + 1;
      }
      timer.mode = focused ? 'rest' : 'focus';
      timer.remaining = durations[timer.mode];
      timer.end = null;
      remaining = timer.remaining;
      timerMessage = focused ? 'Focus session complete. Ready for a break?' : 'Break over. Ready to focus again?';
      save();
      chime();
    }
    const display = `${pad(Math.floor(remaining / 60))}:${pad(remaining % 60)}`;
    const phase = timer.mode === 'focus' ? 'Focus' : 'Break';
    const sessions = timer.sessions[today] ?? 0;
    const view = JSON.stringify([display, phase, timer.end !== null, timerMessage, sessions]);
    if (view === timerView) return;
    timerView = view;
    $('#timer-preview').textContent = display;
    $('#timer-quick').textContent = timer.end !== null ? 'Pause' : (remaining === durations[timer.mode] ? 'Start' : 'Resume');
    $('[data-widget="timer"]').toggleAttribute('data-running', timer.end !== null);
    $('#timer-progress').max = durations[timer.mode];
    $('#timer-progress').value = durations[timer.mode] - remaining;
    for (const button of document.querySelectorAll('[data-mode]')) {
      button.setAttribute('aria-pressed', String(button.dataset.mode === timer.mode));
    }
    const message = [timerMessage, `${sessions} focus ${sessions === 1 ? 'session' : 'sessions'} today`].filter(Boolean).join(' · ');
    if ($('#timer-message').textContent !== message) $('#timer-message').textContent = message;
  }
  function resetTimer(mode) {
    data.timer.mode = mode;
    data.timer.remaining = durations[mode];
    data.timer.end = null;
    timerMessage = '';
    save();
    renderTimer();
  }
  function toggleTimer() {
    const timer = data.timer;
    if (timer.end !== null) {
      if (timerRemaining() === 0) return renderTimer();
      timer.remaining = timerRemaining();
      timer.end = null;
    } else {
      void unlockAudio();
      timer.end = Date.now() + (timer.remaining || durations[timer.mode]) * 1000;
    }
    timerMessage = '';
    save();
    renderTimer();
  }
  $('#timer-quick').addEventListener('click', toggleTimer);
  $('#timer-reset').addEventListener('click', () => resetTimer(data.timer.mode));
  for (const button of document.querySelectorAll('[data-mode]')) {
    button.addEventListener('click', () => {
      if (data.timer.mode !== button.dataset.mode) resetTimer(button.dataset.mode);
    });
  }
  $('#sound-volume').addEventListener('input', event => {
    data.volume = Number(event.target.value);
    $('#volume-label').textContent = `${data.volume}%`;
    save();
  });
  $('#sound-mute').addEventListener('change', event => {
    data.muted = event.target.checked;
    $('#sound-test').disabled = data.muted;
    save();
  });
  $('#sound-test').addEventListener('click', async () => {
    if (await unlockAudio()) chime();
    else notice('Sound is unavailable in this browser.');
  });

  const sceneFields = {
    position: $('#snoopy-position'), time: $('#scene-time'), weather: $('#scene-weather'),
  };
  for (const [field, control] of Object.entries(sceneFields)) {
    control.addEventListener('change', () => {
      if (data.scene[field] === control.value) return;
      data.scene[field] = control.value;
      save();
    });
  }

  const weatherLabels = {
    0: 'Clear', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Cloudy', 45: 'Fog', 48: 'Freezing fog',
    51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 56: 'Freezing drizzle', 57: 'Freezing drizzle',
    61: 'Light rain', 63: 'Moderate rain', 65: 'Heavy rain', 66: 'Freezing rain', 67: 'Freezing rain',
    71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains', 80: 'Rain showers',
    81: 'Rain showers', 82: 'Heavy rain showers', 85: 'Snow showers', 86: 'Heavy snow showers',
    95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with heavy hail',
  };
  function renderWeather(message = '') {
    $('#weather-city').textContent = data.city.name;
    $('#weather-city').title = data.city.name;
    const forecast = data.forecast;
    $('#weather-temperature').textContent = forecast ? `${Math.round(forecast.temperature)}°` : '';
    room.dataset.liveWeather = forecast ? roomServices.weatherType(forecast.code) : '';
    room.dispatchEvent(new Event('room:weather'));
    const updated = forecast && new Date(forecast.updated);
    const when = updated && `${dateKey(updated) === today ? '' : `${updated.toLocaleDateString('en-US')} `}${shortTime.format(updated)}`;
    const summary = forecast ? `${weatherLabels[forecast.code] || 'Unknown conditions'} · ${forecast.temperature.toLocaleString('en-US')} °C · updated ${when}` : 'Current weather is unavailable.';
    $('#weather-details').textContent = [data.city.name, summary, message].filter(Boolean).join(' · ');
  }

  let weatherRequest = 0;
  async function refreshWeather() {
    const generation = ++weatherRequest;
    const city = data.city;
    renderWeather('Loading…');
    try {
      const forecast = await roomServices.currentWeather(city);
      if (generation !== weatherRequest) return;
      data.forecast = forecast;
      save();
      renderWeather();
    } catch {
      if (generation !== weatherRequest) return;
      renderWeather(data.forecast ? 'Refresh failed. Showing the last saved weather.' : 'Refresh failed. You can still set the weather manually.');
    }
  }

  let searchRequest = 0;
  $('#city-form').addEventListener('submit', async event => {
    event.preventDefault();
    const query = cityQuery();
    if (!query) return;
    const generation = ++searchRequest;
    const results = $('#city-results');
    let coordinates;
    try { coordinates = roomServices.coordinatesFromQuery(query); }
    catch (error) {
      results.replaceChildren(make('li', error.message));
      return;
    }
    results.replaceChildren(make('li', 'Searching for cities…'));
    try {
      const cities = coordinates ? [coordinates] : await roomServices.searchCities(query);
      if (generation !== searchRequest) return;
      results.replaceChildren(...(cities.length ? cities.map(city => {
        const result = make('li');
        result.append(button(city.name, () => {
          data.city = city;
          data.forecast = null;
          results.replaceChildren();
          save();
          refreshWeather();
        }));
        return result;
      }) : [make('li', 'No matching cities. Try a district name or latitude and longitude.')]));
    } catch {
      if (generation === searchRequest) results.replaceChildren(make('li', 'Search failed. Check your connection.'));
    }
  });
  $('#weather-refresh').addEventListener('click', refreshWeather);
  window.addEventListener('online', refreshWeather);
  setInterval(() => {
    if (!document.hidden) refreshWeather();
  }, 15 * 60 * 1000);

  const widgets = [...document.querySelectorAll('[data-widget]')];
  let editing = false;
  let drag = null;
  function displayOffset(widget, x, y) {
    widget.style.setProperty('--widget-x', x);
    widget.style.setProperty('--widget-y', y);
  }
  function applyLayout() {
    for (const widget of widgets) {
      const { x = 0, y = 0 } = data.layout[widget.dataset.widget] ?? {};
      displayOffset(widget, 0, 0);
      const bounds = measure(widget);
      const position = bounded(bounds, x, y);
      if (data.layout[widget.dataset.widget]) data.layout[widget.dataset.widget] = position;
      displayOffset(widget, position.x, position.y);
    }
  }
  function measure(widget) {
    const frame = room.getBoundingClientRect();
    const rect = widget.getBoundingClientRect();
    return { unit: frame.width / 100, minX: frame.left - rect.left, maxX: frame.right - rect.right,
      minY: frame.top - rect.top, maxY: frame.bottom - rect.bottom };
  }
  function bounded(bounds, x, y) {
    return {
      x: clamp(x, bounds.minX / bounds.unit, bounds.maxX / bounds.unit),
      y: clamp(y, bounds.minY / bounds.unit, bounds.maxY / bounds.unit),
    };
  }
  function moveWidget(widget, start, bounds, dx, dy) {
    const relative = bounded(bounds, dx, dy);
    const position = { x: start.x + relative.x, y: start.y + relative.y };
    data.layout[widget.dataset.widget] = position;
    displayOffset(widget, position.x, position.y);
    if (widget === journal) placeJournalPages();
  }
  function finishDrag(event) {
    if (drag?.pointer !== event.pointerId) return;
    delete drag.widget.dataset.dragging;
    drag = null;
    save();
  }

  for (const widget of widgets) {
    const grip = make('button', 'Move', 'widget-grip');
    grip.type = 'button';
    grip.setAttribute('aria-label', `Move the ${widgetNames[widget.dataset.widget]}. Use the arrow keys.`);
    widget.append(grip);
    grip.addEventListener('pointerdown', event => {
      if (!editing || drag || event.button !== 0) return;
      drag = {
        widget, pointer: event.pointerId, x: event.clientX, y: event.clientY,
        start: data.layout[widget.dataset.widget] ?? { x: 0, y: 0 }, bounds: measure(widget),
      };
      widget.dataset.dragging = '';
      grip.setPointerCapture(event.pointerId);
    });
    grip.addEventListener('pointermove', event => {
      if (drag?.pointer !== event.pointerId) return;
      const { bounds } = drag;
      moveWidget(widget, drag.start, bounds, (event.clientX - drag.x) / bounds.unit, (event.clientY - drag.y) / bounds.unit);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) grip.addEventListener(type, finishDrag);
    grip.addEventListener('keydown', event => {
      const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (!Object.hasOwn(directions, event.key)) return;
      event.preventDefault();
      const [dx, dy] = directions[event.key];
      const step = event.shiftKey ? 2 : 0.5;
      moveWidget(widget, data.layout[widget.dataset.widget] ?? { x: 0, y: 0 }, measure(widget), dx * step, dy * step);
      save();
    });
  }

  const layoutToggle = $('#layout-toggle');
  function setLayoutEditing(active) {
    editing = active;
    if (editing) {
      setJournalOpen(false, false, true);
      for (const details of room.querySelectorAll('details[open]')) details.open = false;
    }
    room.toggleAttribute('data-layout', editing);
    layoutToggle.setAttribute('aria-pressed', String(editing));
    layoutToggle.textContent = editing ? 'Done editing' : 'Edit layout';
    $('#layout-reset').hidden = !editing;
    notice(editing ? 'Drag a Move handle or use the arrow keys.' : '');
  }
  layoutToggle.addEventListener('click', () => setLayoutEditing(!editing));
  $('#layout-reset').addEventListener('click', () => {
    data.layout = {};
    applyLayout();
    save();
  });

  const restoreRoomControls = $('#show-room-controls');
  function renderRoomControls() {
    const settings = $('#room-settings');
    const visible = data.roomControlsVisible;
    if (!visible) {
      settings.open = false;
      if (editing) setLayoutEditing(false);
    }
    settings.hidden = !visible;
    $('#room-layout-tools').hidden = !visible;
    restoreRoomControls.hidden = visible;
  }
  $('#hide-room-controls').addEventListener('click', event => {
    data.roomControlsVisible = false;
    renderRoomControls();
    save();
    if (event.detail === 0) restoreRoomControls.focus({ preventScroll: true });
  });
  restoreRoomControls.addEventListener('click', () => {
    data.roomControlsVisible = true;
    renderRoomControls();
    save();
    $('#room-settings > summary').focus({ preventScroll: true });
  });

  function backupPayload() {
    return JSON.stringify({ app: 'little-blue-room', version: 1, data }, null, 2);
  }
  function prepareBackupText() {
    resetBackupCandidate();
    $('#backup-text-panel').open = true;
    const field = $('#backup-text');
    field.value = backupPayload();
    field.focus();
    field.select();
    backupStatus.textContent = 'Backup text selected. Press Ctrl+C to copy it.';
  }
  function exportBackup() {
    if (window.chrome?.webview) return prepareBackupText();
    const url = URL.createObjectURL(new Blob([backupPayload()], { type: 'application/json' }));
    const link = make('a');
    link.href = url;
    link.download = `little-blue-room-${today}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    $('#backup-status').textContent = 'JSON backup ready to download.';
  }
  let backupCandidate = null;
  let backupRequest = 0;
  const backupFile = $('#backup-file');
  const backupApply = $('#backup-apply');
  const backupStatus = $('#backup-status');
  function inspectBackup(content, label) {
    if (content.length > 10_000_000) throw new Error('The backup exceeds 10 MB.');
    const payload = JSON.parse(content);
    if (payload?.app !== 'little-blue-room' || payload.version !== 1) throw new Error('Unrecognized backup format.');
    backupCandidate = normalize(payload.data);
    backupStatus.textContent = `${label} is ready to import. Restoring it replaces your current data and settings.`;
    backupApply.hidden = false;
  }
  function resetBackupCandidate() {
    backupCandidate = null;
    backupApply.hidden = true;
    return ++backupRequest;
  }
  $('#backup-export').addEventListener('click', exportBackup);
  $('#backup-select').addEventListener('click', () => backupFile.click());
  $('#backup-copy').addEventListener('click', prepareBackupText);
  $('#backup-read').addEventListener('click', () => {
    resetBackupCandidate();
    try { inspectBackup($('#backup-text').value, 'Backup text'); }
    catch (error) { backupStatus.textContent = `Could not read the backup. ${error.message}`; }
  });
  $('#backup-text').addEventListener('input', () => {
    if (!backupApply.hidden) {
      resetBackupCandidate();
      backupStatus.textContent = 'The text changed. Check it again before importing.';
    }
  });
  backupFile.addEventListener('change', async () => {
    const generation = resetBackupCandidate();
    const file = backupFile.files[0];
    backupFile.value = '';
    if (!file) return;
    try {
      if (file.size > 10_000_000) throw new Error('The backup exceeds 10 MB.');
      const content = await file.text();
      if (generation !== backupRequest) return;
      inspectBackup(content, file.name);
    } catch (error) {
      if (generation === backupRequest) backupStatus.textContent = `Could not read the backup. ${error.message}`;
    }
  });
  backupApply.addEventListener('click', () => {
    if (!backupCandidate) return;
    const previous = data;
    data = backupCandidate;
    if (!save()) {
      data = previous;
      backupStatus.textContent = 'Import could not save the changes. Your previous data is still available.';
      return;
    }
    backupCandidate = null;
    backupApply.hidden = true;
    timerMessage = '';
    renderAll();
    refreshWeather();
    backupStatus.textContent = 'Backup restored.';
  });

  const calendarFile = $('#calendar-import-file');
  const calendarStatus = $('#calendar-import-status');
  const calendarClear = $('#calendar-import-clear');
  const calendarImportLimit = 4_000_000;
  let calendarImportVersion = 0;

  function renderImportedCalendar() {
    const count = data.importedEvents.length;
    calendarClear.hidden = !count;
    calendarStatus.textContent = count ? `${count} imported ${count === 1 ? 'event' : 'events'}.` : '';
  }
  function saveImportedCalendar(events) {
    const previous = data.importedEvents;
    data.importedEvents = events;
    if (!save()) {
      data.importedEvents = previous;
      throw new Error('The calendar could not be saved. Your previous import is still available.');
    }
    renderCalendar();
    renderImportedCalendar();
  }
  function importCalendar(texts) {
    const eventsByKey = new Map();
    let skipped = 0;
    let recurring = 0;
    for (const source of texts) {
      const parsed = calendarImport.parse(source);
      skipped += parsed.skipped;
      recurring += parsed.recurring;
      for (const event of parsed.events) eventsByKey.set(calendarImport.eventKey(event), event);
    }
    const details = [
      recurring ? `${recurring} recurring ${recurring === 1 ? 'series was' : 'series were'} skipped.` : '',
      skipped ? `${skipped} ${skipped === 1 ? 'event could' : 'events could'} not be read.` : '',
    ].filter(Boolean).join(' ');
    if (!eventsByKey.size) throw new Error(['No events could be imported.', details].filter(Boolean).join(' '));
    saveImportedCalendar([...eventsByKey.values()]);
    if (details) calendarStatus.textContent += ` ${details}`;
  }
  $('#calendar-import-choose').addEventListener('click', () => calendarFile.click());
  calendarFile.addEventListener('change', async () => {
    const files = [...calendarFile.files];
    calendarFile.value = '';
    if (!files.length) return;
    const version = ++calendarImportVersion;
    try {
      if (files.reduce((bytes, file) => bytes + file.size, 0) > calendarImportLimit) throw new Error('Select calendar files that total 4 MB or less.');
      const sources = await Promise.all(files.map(file => file.text()));
      if (version === calendarImportVersion) importCalendar(sources);
    } catch (error) {
      if (version === calendarImportVersion) calendarStatus.textContent = error.message;
    }
  });
  $('#calendar-import-paste').addEventListener('click', () => {
    calendarImportVersion += 1;
    try {
      const source = $('#calendar-import-text').value.trim();
      if (!source) throw new Error('Paste calendar text first.');
      if (source.length > calendarImportLimit) throw new Error('Paste calendar text of 4 MB or less.');
      importCalendar([source]);
      $('#calendar-import-text').value = '';
    } catch (error) { calendarStatus.textContent = error.message; }
  });
  calendarClear.addEventListener('click', () => {
    calendarImportVersion += 1;
    try {
      saveImportedCalendar([]);
      calendarStatus.textContent = 'Imported events cleared.';
      $('#calendar-import-choose').focus({ preventScroll: true });
    } catch (error) { calendarStatus.textContent = error.message; }
  });

  const googlePrepare = $('#google-prepare');
  const googleConnect = $('#google-connect');
  const googleDisconnect = $('#google-disconnect');
  const googleStatus = $('#google-status');
  const googleId = $('#google-client-id');
  const googleOrigin = !window.chrome?.webview && (location.protocol === 'https:' ||
    (location.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)));
  let tokenClient;
  let oauthClient;
  let googleToken = '';
  let googleRequest = 0;
  let googleVersion = 0;
  const googleScope = 'https://www.googleapis.com/auth/calendar.events.readonly';

  async function refreshGoogle() {
    if (!googleToken) return;
    const generation = ++googleRequest;
    const end = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1);
    try {
      googleStatus.textContent = 'Loading events for this month…';
      const events = await roomServices.googleEvents(googleToken, calendarMonth, end);
      if (generation !== googleRequest) return;
      googleAgenda = events;
      renderCalendar();
      googleStatus.textContent = `Google Calendar connected · ${events.length} events this month.`;
    } catch (error) {
      if (generation !== googleRequest) return;
      if (error.message === '401') {
        googleToken = '';
        googleAgenda = [];
        googleDisconnect.hidden = true;
        googleConnect.hidden = false;
        renderCalendar();
        googleStatus.textContent = 'Your Google session expired. Select Connect to renew it.';
      } else {
        googleStatus.textContent = 'Google events could not be loaded. Select Connect to retry.';
      }
    }
  }

  $('#google-origin-note').textContent = googleOrigin
    ? `Add ${location.origin} to the authorized JavaScript origins for your OAuth client in Google Cloud.`
    : 'Live sync opens in a regular browser on an HTTPS or localhost origin registered in Google Cloud. Use Import .ics for the wallpaper.';
  googlePrepare.addEventListener('click', async () => {
    if (!googleOrigin) {
      googleStatus.textContent = 'Open the room on a registered browser origin for live sync, or import an .ics file here.';
      return;
    }
    const clientId = googleId.value.trim();
    if (!/^[\w.-]+\.apps\.googleusercontent\.com$/.test(clientId)) {
      googleStatus.textContent = 'Enter a valid Google web application OAuth client ID.';
      return;
    }
    googlePrepare.disabled = true;
    const version = ++googleVersion;
    googleStatus.textContent = 'Setting up Google Identity…';
    try {
      oauthClient = await roomServices.loadGoogleIdentity();
      if (version !== googleVersion) return;
      tokenClient = oauthClient.initTokenClient({
        client_id: clientId,
        scope: googleScope,
        callback: response => {
          if (version !== googleVersion) return;
          googleConnect.disabled = false;
          if (response.error || !response.access_token || !oauthClient.hasGrantedAllScopes(response, googleScope)) {
            googleStatus.textContent = 'Calendar read access was not granted.';
            return;
          }
          googleToken = response.access_token;
          googleDisconnect.hidden = false;
          refreshGoogle();
        },
        error_callback: () => {
          if (version !== googleVersion) return;
          googleConnect.disabled = false;
          googleStatus.textContent = 'The authorization window could not open or was closed.';
        },
      });
      googleConnect.hidden = false;
      googleStatus.textContent = 'Ready to connect.';
    } catch {
      googleStatus.textContent = 'Google Identity could not be loaded.';
    } finally {
      googlePrepare.disabled = false;
    }
  });
  googleConnect.addEventListener('click', () => {
    googleConnect.disabled = true;
    try {
      tokenClient.requestAccessToken();
    } catch {
      googleConnect.disabled = false;
      googleStatus.textContent = 'Google authorization could not start.';
    }
  });
  googleDisconnect.addEventListener('click', () => {
    googleVersion += 1;
    googleRequest += 1;
    if (googleToken) oauthClient.revoke(googleToken);
    googleToken = '';
    googleAgenda = [];
    googleDisconnect.hidden = true;
    googleConnect.hidden = true;
    renderCalendar();
    googleStatus.textContent = 'Google Calendar disconnected.';
  });

  function renderAll() {
    $('#clock-name').value = data.name;
    $('#clock-format').value = data.hourFormat;
    $('#clock-zone').textContent = `Device time zone · ${Intl.DateTimeFormat().resolvedOptions().timeZone || 'local'}`;
    $('#lively-keyboard-help').hidden = !window.chrome?.webview;
    $('#sound-volume').value = data.volume;
    $('#volume-label').textContent = `${data.volume}%`;
    $('#sound-mute').checked = data.muted;
    $('#sound-test').disabled = data.muted;
    for (const [field, control] of Object.entries(sceneFields)) {
      control.value = data.scene[field];
      control.dispatchEvent(new Event('change'));
    }
    for (const group of choiceGroups) paintChoices(group);
    renderClock();
    renderCalendar();
    renderImportedCalendar();
    renderTasks();
    renderJournal();
    renderNotes();
    renderTimer();
    renderWeather();
    renderRoomControls();
    applyLayout();
  }

  let clockMinute = -1;
  function tick() {
    const now = new Date();
    const minute = Math.floor(now.getTime() / 60000);
    if (minute !== clockMinute) {
      renderClock(now);
      clockMinute = minute;
      const key = dateKey(now);
      if (key !== today) {
        const formerToday = today;
        today = key;
        if (journalDay === formerToday) {
          journalDay = today;
          renderJournal();
        }
        if (agendaDay === formerToday) setCalendar(now, today);
        else renderCalendar();
        renderJournalSummary();
        renderTimer();
      }
    }
    if (data.timer.end !== null) renderTimer();
  }
  renderAll();
  refreshWeather();
  tick();
  setInterval(() => {
    if (!document.hidden) tick();
  }, 500);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    tick();
    if (!data.forecast || Date.now() - data.forecast.updated > 15 * 60 * 1000) refreshWeather();
  });
  window.addEventListener('resize', () => {
    applyLayout();
    placeJournalPages();
  });
})();
