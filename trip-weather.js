(function () {
  const locations = {
    pretoria: { name: 'Pretoria', lat: -25.74486, lon: 28.18783, zone: 'Africa/Johannesburg' },
    soho: { name: 'New York', lat: 40.7244, lon: -74.0084 },
    northMiami: { name: 'North Miami Beach', lat: 25.9331, lon: -80.1625 },
    miami: { name: 'Miami', lat: 25.7778, lon: -80.1903 },
    everglades: { name: 'Everglades', lat: 25.7587, lon: -80.5963 },
    keys: { name: 'Bahia Honda', lat: 24.6596, lon: -81.2661 },
    portMiami: { name: 'PortMiami', lat: 25.7778, lon: -80.1703 },
    stThomas: { name: 'St. Thomas', lat: 18.3419, lon: -64.9367, zone: 'America/St_Thomas' },
    puertoPlata: { name: 'Taino Bay · Puerto Plata', zone: 'America/Santo_Domingo' },
    bahamasSouth: { name: 'At sea · Miami to Puerto Plata (route estimate)', zone: 'America/Nassau' },
    bahamasNorth: { name: 'At sea · Tortola to Great Stirrup Cay (route estimate)', zone: 'America/Nassau' },
    tortola: { name: 'Road Town · Tortola', lat: 18.4231, lon: -64.6141, zone: 'America/Tortola' },
    greatStirrup: { name: 'Great Stirrup Cay', lat: 25.825, lon: -77.916, zone: 'America/Nassau' },
    midtown: { name: 'New York', lat: 40.7591, lon: -73.9887 }
  };
  const dayLocations = {
    d1: ['pretoria'],
    d2: ['soho'], d3: ['soho'], d4: ['soho', 'northMiami'],
    d5: ['miami'], d26: ['northMiami'], d7: ['miami'], d6: ['everglades', 'miami'],
    d8: ['keys'], d9: ['miami'], d10: ['miami'], d11: ['northMiami'], d12: ['miami'],
    d13: ['portMiami'], d14: ['portMiami'], d15: ['bahamasSouth'], d16: ['puertoPlata'], d17: ['stThomas'], d18: ['tortola'], d19: ['bahamasNorth'], d20: ['greatStirrup'],
    d21: ['portMiami', 'midtown'], d22: ['midtown'], d23: ['midtown'],
    d24: ['midtown'], d25: ['midtown']
  };
  const conditions = {
    0: ['Clear', 'sun'], 1: ['Mostly clear', 'partly'], 2: ['Partly cloudy', 'partly'], 3: ['Overcast', 'cloud'],
    45: ['Fog', 'fog'], 48: ['Freezing fog', 'fog'],
    51: ['Drizzle', 'rain'], 53: ['Drizzle', 'rain'], 55: ['Drizzle', 'rain'],
    56: ['Freezing drizzle', 'rain'], 57: ['Freezing drizzle', 'rain'],
    61: ['Light rain', 'rain'], 63: ['Rain', 'rain'], 65: ['Heavy rain', 'rain'],
    66: ['Freezing rain', 'rain'], 67: ['Freezing rain', 'rain'],
    71: ['Light snow', 'snow'], 73: ['Snow', 'snow'], 75: ['Heavy snow', 'snow'], 77: ['Snow grains', 'snow'],
    80: ['Rain showers', 'rain'], 81: ['Rain showers', 'rain'], 82: ['Heavy showers', 'rain'],
    85: ['Snow showers', 'snow'], 86: ['Snow showers', 'snow'],
    95: ['Thunderstorms', 'storm'], 96: ['Thunderstorms with hail', 'storm'], 99: ['Thunderstorms with hail', 'storm']
  };
  const dayMs = 86400000;
  const horizon = 16;
  const timeZone = 'America/New_York';
  const dayLabel = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const refreshInterval = 30 * 60 * 1000;
  const rowsByDay = new Map();
  const covers = key => Object.hasOwn(dayLocations, key);
  const iconObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.add('is-animated');
      observer.unobserve(target);
    });
  });

  function render(host) {
    const rows = (host.dataset.forecastDay || '').split(' ').flatMap(key => rowsByDay.get(key) || []);
    const uniqueRows = new Map(rows.map(row => [row.key, row]));
    const inList = host.classList.contains('day-weather');
    host.replaceChildren();
    uniqueRows.forEach(({ name, fields }) => {
      const row = document.createElement('div');
      row.className = 'day-weather-row';
      const place = document.createElement('strong');
      place.textContent = name;
      row.appendChild(place);
      fields.forEach(([value, detail, iconKind]) => {
        const span = document.createElement('span');
        span.textContent = value;
        if (detail) span.title = detail;
        else span.className = 'day-weather-period';
        row.appendChild(span);
        if (iconKind) {
          const icon = document.createElement('i');
          icon.className = `day-weather-icon is-${iconKind}`;
          icon.setAttribute('aria-hidden', 'true');
          span.prepend(icon);
          if (inList) iconObserver.observe(icon);
          else icon.classList.add('is-animated');
        }
      });
      host.appendChild(row);
    });
    host.hidden = !uniqueRows.size;
  }

  function renderAll() {
    iconObserver.disconnect();
    document.querySelectorAll('[data-forecast-day]').forEach(render);
  }

  const extraCruise = {
    puertoPlata: { lat: 19.8034, lon: -70.6994, zone: 'America/Santo_Domingo', ashore: true },
    bahamasSouth: { points: [[24.55,-76.74],[22.24,-73.37]], zone: 'America/Nassau' },
    bahamasNorth: { points: [[21.40,-70.43],[24.05,-74.45]], zone: 'America/Nassau' }
  };
  const maxOf = values => {
    const finite = values.filter(Number.isFinite);
    return finite.length ? Math.max(...finite) : null;
  };
  const minOf = values => {
    const finite = values.filter(Number.isFinite);
    return finite.length ? Math.min(...finite) : null;
  };
  async function getCruiseForecast(host, path, params, signal) {
    const url = new URL(path, host);
    url.search = new URLSearchParams(params);
    const response = await fetch(url, { signal, cache: 'no-cache' });
    if (!response.ok) throw new Error('Cruise forecast: ' + response.status);
    return response.json();
  }
  async function cruiseFields(location, date, offset, signal) {
    const place = extraCruise[location];
    const dateParams = { start_date: date, end_date: date, timezone: place.zone };
    const field = (number, format, note) => Number.isFinite(number) ? [[format(number), note]] : [];
    const conditionField = (codes, note) => {
      const code = maxOf(codes.filter(code => Object.hasOwn(conditions, code)));
      const condition = conditions[code];
      return condition ? [[condition[0], note, condition[1]]] : [];
    };
    if (place.ashore) {
      const result = await getCruiseForecast('https://api.open-meteo.com', '/v1/forecast', {
        ...dateParams, latitude: place.lat, longitude: place.lon,
        hourly: 'weather_code,temperature_2m,precipitation_probability,wind_gusts_10m'
      }, signal);
      const hours = result.hourly;
      const indexes = (hours?.time || []).flatMap((t, i) => {
        const hour = Number(t.slice(11,13));
        return t.slice(0,10) === date && hour >= 7 && hour <= 15 ? [i] : [];
      });
      const values = key => indexes.map(i => hours?.[key]?.[i]);
      const low = minOf(values('temperature_2m')), high = maxOf(values('temperature_2m'));
      const fields = [
        ...conditionField(values('weather_code'), 'Forecast conditions during port hours'),
        ...field(high, n => Math.round(low) + '–' + Math.round(n) + '°C', 'Temperature range during time in port'),
        ...field(maxOf(values('precipitation_probability')), n => n + '% rain', 'Highest hourly rain chance during time in port'),
        ...field(maxOf(values('wind_gusts_10m')), n => 'Gusts ' + Math.round(n) + ' km/h', 'Strongest hourly gust during time in port')
      ];
      if (fields.length) fields.unshift(['7am–3pm local']);
      return fields;
    }

    const params = {
      ...dateParams, cell_selection: 'sea',
      latitude: place.points.map(([lat]) => lat).join(','),
      longitude: place.points.map(([,lon]) => lon).join(',')
    };
    const get = (host, path, daily) => getCruiseForecast(host, path, { ...params, daily }, signal);
    const results = await Promise.allSettled([
      get('https://api.open-meteo.com', '/v1/forecast', 'weather_code,temperature_2m_min,temperature_2m_max,precipitation_probability_max,wind_gusts_10m_max'),
      get('https://marine-api.open-meteo.com', '/v1/marine', 'wave_height_max,swell_wave_period_max')
    ]);
    const sample = (result, key) => {
      const payload = result.value;
      return (Array.isArray(payload) ? payload : [payload]).map(v => {
        const daily = v?.daily;
        return daily?.[key]?.[daily?.time?.indexOf(date)];
      });
    };
    const [air, marine] = results;
    const low = minOf(sample(air, 'temperature_2m_min')), high = maxOf(sample(air, 'temperature_2m_max'));
    const waves = maxOf(sample(marine, 'wave_height_max')), swell = maxOf(sample(marine, 'swell_wave_period_max'));
    const fields = [
      ...conditionField(sample(air, 'weather_code'), 'Forecast conditions across the offshore points'),
      ...field(high, n => Math.round(low) + '–' + Math.round(n) + '°C', 'Daily range across the offshore forecast points'),
      ...field(maxOf(sample(air, 'precipitation_probability_max')), n => n + '% rain', 'Highest hourly rain chance across the offshore points'),
      ...field(maxOf(sample(air, 'wind_gusts_10m_max')), n => 'Gusts ' + Math.round(n) + ' km/h', 'Peak gust forecast across the offshore points'),
      ...field(waves, n => 'Waves up to ' + n.toFixed(1) + ' m', 'Maximum forecast significant wave height across the sampled points; individual waves can be higher'),
      ...field(swell, n => 'Swell ' + Math.round(n) + ' s', 'Maximum forecast swell period across the sampled points')
    ];
    if (fields.length && (!Number.isFinite(waves) || !Number.isFinite(swell))) {
      fields.push([offset > 7 ? 'Marine outlook pending' : 'Marine data unavailable']);
    }
    return fields;
  }

  function start(days) {
    const forecastDays = days.filter(day => day.date && covers(day.key));
    let lastChecked = 0;
    let loading = false;

    async function refresh(force = false) {
      const now = Date.now();
      if (loading || (!force && now - lastChecked < refreshInterval)) return;
      lastChecked = now;
      const forecasts = [];
      forecastDays.forEach(({ key, date }) => {
        const rows = [];
        dayLocations[key].forEach(location => {
          const { name, zone = timeZone } = locations[location];
          const today = new Intl.DateTimeFormat('sv-SE', { timeZone: zone, dateStyle: 'short' }).format(now);
          const offset = (Date.parse(date) - Date.parse(today)) / dayMs;
          if (offset < 0) return;
          const row = { key: location, name, fields: [] };
          rows.push(row);
          if (offset >= horizon) {
            const firstDay = Date.parse(date) - (horizon - 1) * dayMs;
            row.fields = [[`Forecast from ${dayLabel.format(firstDay)}`]];
            return;
          }
          row.fields = [['Loading forecast…']];
          forecasts.push({ location, date, offset, row });
        });
        rowsByDay.set(key, rows);
      });
      renderAll();
      if (!forecasts.length) return;

      loading = true;
      const standard = forecasts.filter(({ location }) => !extraCruise[location]);
      const cruise = forecasts.filter(({ location }) => extraCruise[location]);
      const keys = [...new Set(standard.map(entry => entry.location))];
      const places = keys.map(key => locations[key]);
      const url = new URL('https://api.open-meteo.com/v1/forecast');
      url.search = new URLSearchParams({
        latitude: places.map(place => place.lat).join(','),
        longitude: places.map(place => place.lon).join(','),
        timezone: places.map(place => place.zone || timeZone).join(','),
        forecast_days: horizon,
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'
      });
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const cruiseWork = Promise.all(cruise.map(async ({ location, date, offset, row }) => {
        try {
          const fields = await cruiseFields(location, date, offset, controller.signal);
          if (fields.length && offset > 7) fields.push(['Extended outlook']);
          row.fields = fields.length ? fields : [['Forecast unavailable']];
        } catch {
          row.fields = [['Forecast unavailable']];
        }
      }));
      try {
        if (!keys.length) return;
        const response = await fetch(url, { signal: controller.signal, cache: 'no-cache' });
        if (!response.ok) throw new Error(`Weather forecast: ${response.status}`);
        const data = await response.json();
        const daily = Array.isArray(data) ? data : [data];
        standard.forEach(({ location, date, offset, row }) => {
          const forecast = daily[keys.indexOf(location)]?.daily;
          const index = forecast?.time?.indexOf(date);
          const high = forecast?.temperature_2m_max?.[index];
          const low = forecast?.temperature_2m_min?.[index];
          const condition = conditions[forecast?.weather_code?.[index]];
          const precip = forecast?.precipitation_probability_max?.[index];
          const fields = [];
          if (condition) fields.push([condition[0], 'Daily conditions', condition[1]]);
          if (Number.isFinite(high) && Number.isFinite(low)) {
            fields.push([`${Math.round(high)}° / ${Math.round(low)}°C`, 'Daily high / low in Celsius']);
          }
          if (Number.isFinite(precip)) fields.push([`${precip}% precip.`, 'Highest hourly chance of precipitation']);
          if (!fields.length) fields.push(['Forecast unavailable']);
          else if (offset > 7) fields.push(['Extended outlook']);
          row.fields = fields;
        });
      } catch (error) {
        standard.forEach(({ row }) => { row.fields = [['Forecast unavailable']]; });
      } finally {
        await cruiseWork;
        clearTimeout(timeout);
        loading = false;
        renderAll();
      }
    }

    const refreshWhileVisible = () => { if (!document.hidden) refresh(); };
    document.addEventListener('visibilitychange', refreshWhileVisible);
    window.addEventListener('online', () => refresh(true));
    setInterval(refreshWhileVisible, refreshInterval);
    refresh();
  }

  window.tripWeather = { covers, render, start };
})();
