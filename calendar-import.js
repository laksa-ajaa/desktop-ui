'use strict';

const calendarImport = (() => {
  const formatters = new Map();

  function zonedTime(wallTime, zone) {
    if (!formatters.has(zone)) {
      formatters.set(zone, new Intl.DateTimeFormat('en-GB', {
        timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
      }));
    }
    const formatter = formatters.get(zone);
    const asWallTime = timestamp => {
      const parts = Object.fromEntries(formatter.formatToParts(timestamp).map(part => [part.type, part.value]));
      return Date.parse(`${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}Z`);
    };
    const offsets = [wallTime - 36 * 3600000, wallTime + 36 * 3600000]
      .map(timestamp => asWallTime(timestamp) - timestamp);
    const matches = offsets.map(offset => wallTime - offset).filter(timestamp => asWallTime(timestamp) === wallTime);
    if (!matches.length) throw new Error('Invalid local time for the event’s time zone.');
    return Math.min(...matches);
  }

  function eventDate(property) {
    if (!property) return undefined;
    const match = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/i.exec(property.value);
    if (!match) throw new Error('Unsupported event date.');
    const [, year, month, day, hour, minute, second, utc] = match;
    const date = `${year}-${month}-${day}`;
    if (new Date(date).toISOString().slice(0, 10) !== date) throw new Error('Invalid event date.');
    if (hour === undefined) return { date };
    const clock = `${date}T${hour}:${minute}:${second}`;
    const wallTime = Date.parse(clock + 'Z');
    if (new Date(wallTime).toISOString().slice(0, 19) !== clock) throw new Error('Invalid event time.');
    const zone = /(?:^|;)TZID=(?:"([^"]+)"|([^;]+))/i.exec(property.params);
    const instant = utc ? wallTime : zone ? zonedTime(wallTime, zone[1] ?? zone[2]) : Date.parse(clock);
    return { dateTime: new Date(instant).toISOString() };
  }

  function eventEnd(properties, start) {
    if (properties.has('DTEND')) return eventDate(properties.get('DTEND'));
    const duration = properties.get('DURATION')?.value;
    if (!duration) return undefined;
    const match = /^P(?:(\d+)W|(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?)$/i.exec(duration);
    if (!match || !match.slice(1).some(Boolean)) throw new Error('Unsupported event duration.');
    const [, weeks = 0, days = 0, hours = 0, minutes = 0, seconds = 0] = match.map((value, index) => index ? Number(value) || 0 : value);
    if (start.date && (hours || minutes || seconds)) throw new Error('Invalid all-day event duration.');
    const length = (((weeks * 7 + days) * 24 + hours) * 60 + minutes) * 60000 + seconds * 1000;
    const end = new Date(Date.parse(start.date ?? start.dateTime) + length).toISOString();
    return start.date ? { date: end.slice(0, 10) } : { dateTime: end };
  }

  function cleanText(value) {
    return value?.replace(/\\([nN,;\\])/g, (_, character) => /n/i.test(character) ? ' ' : character).trim();
  }

  function parse(text) {
    const lines = text.replace(/^\uFEFF/, '').replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
    if (lines.find(line => line.trim())?.trim().toUpperCase() !== 'BEGIN:VCALENDAR'
      || lines.findLast(line => line.trim())?.trim().toUpperCase() !== 'END:VCALENDAR') {
      throw new Error('Choose an .ics file exported from Google Calendar.');
    }

    const events = [];
    let skipped = 0;
    let recurring = 0;
    let depth = 0;
    let properties;
    for (const line of lines) {
      const token = line.trim().toUpperCase();
      if (token === 'BEGIN:VEVENT' && depth === 0) {
        properties = new Map();
        depth = 1;
        continue;
      }
      if (depth === 0) continue;
      if (token.startsWith('BEGIN:')) { depth += 1; continue; }
      if (token.startsWith('END:')) {
        depth -= 1;
        if (depth !== 0) continue;
        if (token !== 'END:VEVENT') throw new Error('An event in this calendar is incomplete.');
        if (properties.get('STATUS')?.value.toUpperCase() === 'CANCELLED') continue;
        if (properties.has('RRULE') || properties.has('RDATE')) {
          recurring += 1;
          continue;
        }
        try {
          const start = eventDate(properties.get('DTSTART'));
          if (!start) throw new Error('Missing start date.');
          const end = eventEnd(properties, start);
          if (end && (Boolean(end.date) !== Boolean(start.date) || (end.date ?? end.dateTime) < (start.date ?? start.dateTime))) {
            throw new Error('Invalid event end.');
          }
          const summary = cleanText(properties.get('SUMMARY')?.value)?.slice(0, 250) || 'Calendar event';
          const iCalUID = properties.get('UID')?.value.slice(0, 250) ?? '';
          events.push({ summary, start, end, iCalUID });
        } catch {
          skipped += 1;
        }
        continue;
      }
      if (depth !== 1) continue;
      const property = /^([A-Z0-9-]+)((?:;(?:"[^"]*"|[^":])*)?):(.*)$/i.exec(line);
      if (property) {
        const [, name, params, value] = property;
        properties.set(name.toUpperCase(), { params, value });
      }
    }
    if (depth !== 0) throw new Error('An event in this calendar is incomplete.');
    return { events, skipped, recurring };
  }

  function eventKey(event) {
    const start = event.start.date ?? Number(new Date(event.start.dateTime));
    return JSON.stringify([event.iCalUID || event.summary, start]);
  }

  return { parse, eventKey };
})();
