/* RoadRescue AI: front-end logic. No backend, no API keys, nothing stored on a server. */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const state = { pos: null, startedAt: null };
  const hasMap = typeof L !== 'undefined';
  let timerId = null;
  let map, userLayer, hospitalLayer;

  // ---------- Helpers (textContent only, so OSM data can never inject HTML) ----------
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const link = (href, text, cls) => {
    const a = el('a', text, cls);
    a.href = href;
    if (href.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  };
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const flash = (btn, msg) => {
    const original = btn.dataset.label || btn.textContent;
    btn.dataset.label = original;
    btn.textContent = msg;
    setTimeout(() => { btn.textContent = original; }, 1800);
  };
  // Haversine distance in kilometres
  const distanceKm = (a, b) => {
    const rad = (d) => (d * Math.PI) / 180;
    const dLat = rad(b.lat - a.lat);
    const dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(h));
  };

  // ---------- Golden hour timer ----------
  const clock = $('clock');
  const bar = $('bar');
  const timerBtn = $('timerBtn');
  const elapsed = () => (state.startedAt ? Math.floor((Date.now() - state.startedAt) / 1000) : null);

  function tick() {
    const s = elapsed();
    clock.textContent = fmt(s);
    bar.style.width = `${Math.min(s / 3600, 1) * 100}%`;
    updatePreview();
  }

  timerBtn.addEventListener('click', () => {
    if (timerId) return;
    state.startedAt ??= Date.now();
    timerId = setInterval(tick, 1000);
    timerBtn.disabled = true;
    timerBtn.textContent = 'Running';
    tick();
  });

  $('resetBtn').addEventListener('click', () => {
    clearInterval(timerId);
    timerId = null;
    state.startedAt = null;
    clock.textContent = '00:00';
    bar.style.width = '0%';
    timerBtn.disabled = false;
    timerBtn.textContent = 'Start timer';
    updatePreview();
  });

  // ---------- Share my situation ----------
  const injured = $('injured');
  const landmark = $('landmark');

  function buildMessage() {
    const where = state.pos
      ? `https://www.google.com/maps?q=${state.pos.lat.toFixed(5)},${state.pos.lng.toFixed(5)}`
      : 'not shared yet';
    const t = elapsed();
    return [
      'ROADRESCUE AI · CRASH ALERT',
      `People hurt: ${injured.value || 'unknown'}`,
      `Landmark: ${landmark.value.trim() || 'not given'}`,
      `Location: ${where}`,
      `Time since crash: ${t === null ? 'timer not started' : fmt(t)}`,
      'If you have not already, call 112.'
    ].join('\n');
  }

  function updatePreview() {
    const msg = buildMessage();
    $('preview').textContent = msg;
    $('waBtn').href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
  }

  injured.addEventListener('input', updatePreview);
  landmark.addEventListener('input', updatePreview);

  $('shareBtn').addEventListener('click', async () => {
    const text = buildMessage();
    if (navigator.share) {
      try {
        await navigator.share({ title: 'RoadRescue AI alert', text });
        return;
      } catch (e) {
        if (e.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      flash($('shareBtn'), 'Copied to clipboard');
    } catch {
      flash($('shareBtn'), 'Copy blocked. Select the preview.');
    }
  });

  $('locateBtn').addEventListener('click', () => {
    const button = $('locateBtn');
    const status = $('locStatus');
    if (!('geolocation' in navigator)) {
      status.textContent = 'Location is not available here. Tap the map to set your point.';
      return;
    }
    button.disabled = true;
    status.textContent = 'Getting your location…';
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPosition({ lat: p.coords.latitude, lng: p.coords.longitude });
        button.disabled = false;
        status.textContent = `Location found (accuracy about ${Math.round(p.coords.accuracy)} m).`;
      },
      (error) => {
        const messages = {
          1: 'Location permission was denied. Enter coordinates or tap the map to set your point.',
          2: 'Location is unavailable. Enter coordinates or tap the map to set your point.',
          3: 'Location request timed out. Try again or enter coordinates.'
        };
        status.textContent = messages[error?.code] || 'Could not get your location. Enter coordinates or tap the map.';
        button.disabled = false;
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });

  $('setLocationBtn').addEventListener('click', () => {
    const latText = $('latitude').value.trim();
    const lngText = $('longitude').value.trim();
    const lat = Number(latText);
    const lng = Number(lngText);
    if (!latText || !lngText || !Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      $('locStatus').textContent = 'Enter a latitude from -90 to 90 and a longitude from -180 to 180.';
      return;
    }
    setPosition({ lat, lng });
    $('locStatus').textContent = 'Location set from entered coordinates.';
  });

  // ---------- Map (Leaflet + OpenStreetMap) ----------
  function setPosition(pos) {
    state.pos = pos;
    $('latitude').value = String(pos.lat);
    $('longitude').value = String(pos.lng);
    updatePreview();
    if (!hasMap) return;
    userLayer.clearLayers();
    L.circleMarker([pos.lat, pos.lng], {
      radius: 9, color: '#fff', weight: 3, fillColor: '#0b1f3f', fillOpacity: 1
    }).bindTooltip('You are here').addTo(userLayer);
    map.setView([pos.lat, pos.lng], Math.max(map.getZoom(), 13));
  }

  function renderHospitals(elements) {
    const status = $('mapStatus');
    const list = $('hospitalList');
    hospitalLayer.clearLayers();
    list.replaceChildren();

    const hospitals = elements
      .map((e) => ({
        name: e.tags?.name || 'Hospital (name not in OpenStreetMap)',
        phone: (e.tags?.phone || e.tags?.['contact:phone'] || '').replace(/[^\d+]/g, ''),
        lat: e.lat ?? e.center?.lat,
        lng: e.lon ?? e.center?.lon
      }))
      .filter((h) => Number.isFinite(h.lat) && Number.isFinite(h.lng))
      .map((h) => ({ ...h, km: distanceKm(state.pos, h) }))
      .filter((h) => h.km <= 10)
      .sort((a, b) => a.km - b.km)
      .slice(0, 6);

    if (!hospitals.length) {
      status.textContent = 'No hospitals found within 10 km in OpenStreetMap. Call 108 or 112.';
      return;
    }
    status.textContent = `${hospitals.length} closest hospitals within 10 km. OpenStreetMap data may be incomplete.`;

    hospitals.forEach((h) => {
      const row = document.createElement('li');
      const info = document.createElement('div');
      info.append(el('strong', h.name), el('span', `${h.km.toFixed(1)} km away`, 'muted'));

      const actions = el('div', '', 'row');
      if (h.phone) actions.append(link(`tel:${h.phone}`, 'Call', 'btn btn-red'));
      actions.append(link(
        `https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}`,
        'Directions',
        'btn btn-ghost'
      ));
      row.append(info, actions);
      list.append(row);

      L.circleMarker([h.lat, h.lng], {
        radius: 7, color: '#fff', weight: 2, fillColor: '#d62839', fillOpacity: 1
      }).bindPopup(el('span', h.name)).addTo(hospitalLayer);
    });

    const bounds = L.latLngBounds([[state.pos.lat, state.pos.lng], ...hospitals.map((h) => [h.lat, h.lng])]);
    map.fitBounds(bounds, { padding: [30, 30] });
  }

  $('findBtn').addEventListener('click', async () => {
    const status = $('mapStatus');
    if (!hasMap) {
      status.textContent = 'The map could not load. Check your connection. Calls and the checklist still work.';
      return;
    }
    if (!state.pos) {
      status.textContent = 'Set your location first: tap "Get my location" or tap the map.';
      return;
    }
    const { lat, lng } = state.pos;
    const button = $('findBtn');
    button.disabled = true;
    const originalText = button.textContent;
    button.textContent = 'Searching…';
    status.textContent = 'Searching OpenStreetMap for hospitals within 10 km…';
    const query = `[out:json][timeout:20];(node["amenity"="hospital"](around:10000,${lat},${lng});way["amenity"="hospital"](around:10000,${lat},${lng}););out center;`;
    try {
      const res = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'data=' + encodeURIComponent(query)
      });
      if (!res.ok) throw new Error(`server returned ${res.status}`);
      const { elements = [] } = await res.json();
      renderHospitals(elements);
    } catch (err) {
      status.textContent = `Could not load hospitals (${err.message}). Call 108 or 112 now.`;
    } finally {
      button.disabled = false;
      button.textContent = originalText;
    }
  });

  if (hasMap) {
    map = L.map('map').setView([20.5937, 78.9629], 5);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    userLayer = L.layerGroup().addTo(map);
    hospitalLayer = L.layerGroup().addTo(map);
    map.on('click', (e) => setPosition({ lat: e.latlng.lat, lng: e.latlng.lng }));
  }

  updatePreview();
})();
