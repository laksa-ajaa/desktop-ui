'use strict';

const roomServices = (() => {
  async function json(url, options = {}) {
    const response = await fetch(url, { signal: AbortSignal.timeout(10000), ...options });
    if (!response.ok) throw new Error(String(response.status));
    return response.json();
  }

  // Local aliases and district reference points from GeoNames.
  const southJakarta = { name: 'South Jakarta (Jakarta Selatan)', latitude: -6.26667, longitude: 106.80833 };
  const jakartaDistricts = new Map([
    ['south jakarta', southJakarta], ['jakarta selatan', southJakarta], ['jaksel', southJakarta],
    ['kebayoran baru', { name: 'Kebayoran Baru, South Jakarta', latitude: -6.244444, longitude: 106.8 }],
    ['tebet', { name: 'Tebet, South Jakarta', latitude: -6.22916667, longitude: 106.85138889 }],
    ['setiabudi', { name: 'Setiabudi, South Jakarta', latitude: -6.21944444, longitude: 106.82916667 }],
    ['cilandak', { name: 'Cilandak, South Jakarta', latitude: -6.29305556, longitude: 106.79583333 }],
  ]);

  async function searchCities(name) {
    const normalized = name.toLowerCase().replace(/\s+/g, ' ').replace(/^(?:kota administrasi|kota|kecamatan) /, '');
    const local = jakartaDistricts.get(normalized.replace(/,? (?:jakarta selatan|south jakarta|jakarta|indonesia)$/, '')) ?? jakartaDistricts.get(normalized);
    if (local) return [local];
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
    url.search = new URLSearchParams({ name, count: '7', language: 'en', format: 'json' });
    const { results = [] } = await json(url);
    return results.map(({ name, admin2, admin1, country, latitude, longitude }) => ({
      name: [...new Set([name, admin2, admin1, country].filter(Boolean))].join(', '),
      latitude,
      longitude,
    }));
  }

  function coordinatesFromQuery(query) {
    const number = '[+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)';
    const pair = new RegExp(`^(${number})\\s*,\\s*(${number})$`).exec(query.replaceAll('−', '-'));
    if (!pair) return null;
    const [, lat, lon] = pair;
    const latitude = Number(lat);
    const longitude = Number(lon);
    if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
      throw new Error('Latitude must be between −90 and 90, longitude between −180 and 180.');
    }
    return { name: `${latitude}, ${longitude}`, latitude, longitude };
  }

  async function currentWeather({ latitude, longitude }) {
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.search = new URLSearchParams({ latitude, longitude, current: 'temperature_2m,weather_code', timezone: 'auto' });
    const { current } = await json(url);
    if (!Number.isFinite(current?.temperature_2m) || !Number.isInteger(current?.weather_code)) throw new Error('Weather data is empty');
    return { temperature: current.temperature_2m, code: current.weather_code, updated: Date.now() };
  }

  function weatherType(code) {
    if (code <= 1) return 'cerah';
    if (code <= 48 || [71, 73, 75, 77, 85, 86].includes(code)) return 'mendung';
    if (code >= 95) return 'badai';
    return 'hujan';
  }

  let identityScript;
  function loadGoogleIdentity() {
    identityScript ??= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      const timeout = setTimeout(fail, 12000);
      function fail() {
        clearTimeout(timeout);
        script.remove();
        reject(new Error('Google Identity could not be loaded.'));
      }
      script.onload = () => {
        const oauth = window.google?.accounts?.oauth2;
        if (!oauth) return fail();
        clearTimeout(timeout);
        resolve(oauth);
      };
      script.onerror = fail;
      document.head.append(script);
    }).catch(error => {
      identityScript = undefined;
      throw error;
    });
    return identityScript;
  }

  async function googleEvents(token, start, end) {
    const url = new URL('https://www.googleapis.com/calendar/v3/calendars/primary/events');
    url.search = new URLSearchParams({
      timeMin: start.toISOString(), timeMax: end.toISOString(),
      singleEvents: 'true', orderBy: 'startTime', maxResults: '250',
    });
    const headers = { Authorization: `Bearer ${token}` };
    const events = [];
    do {
      const data = await json(url, { headers });
      events.push(...(data.items ?? []));
      if (!data.nextPageToken) break;
      url.searchParams.set('pageToken', data.nextPageToken);
    } while (true);
    return events;
  }

  return { searchCities, coordinatesFromQuery, currentWeather, weatherType, loadGoogleIdentity, googleEvents };
})();
