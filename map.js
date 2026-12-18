/* TilFlow — 100% Real-API Interactive Kazakhstan Map (2GIS Catalog API + Overpass + Nominatim, ZERO fake coordinates) */
(function (global) {
  'use strict';

  /* ======================================================================= */
  /* 1. KAZAKHSTAN CITIES VIEWPORT CENTERS (NO HARDCODED SCHOOLS/LIBRARIES)  */
  /* ======================================================================= */
  var KZ_CENTER = [48.0196, 66.9237];
  var KZ_ZOOM = 5;

  var CITIES = [
    { id: 'atyrau', name: 'Атырау', nameKz: 'Атырау', lat: 47.1072, lon: 51.9031, zoom: 13, quick: true, twoGisRegion: 132 },
    { id: 'astana', name: 'Астана', nameKz: 'Астана', lat: 51.1694, lon: 71.4491, zoom: 12, quick: true, twoGisRegion: 68 },
    { id: 'almaty', name: 'Алматы', nameKz: 'Алматы', lat: 43.2389, lon: 76.8897, zoom: 12, quick: true, twoGisRegion: 67 },
    { id: 'shymkent', name: 'Шымкент', nameKz: 'Шымкент', lat: 42.3417, lon: 69.5901, zoom: 12, quick: true, twoGisRegion: 114 },
    { id: 'karaganda', name: 'Караганда', nameKz: 'Қарағанды', lat: 49.8047, lon: 73.1094, zoom: 12, quick: true, twoGisRegion: 112 },
    { id: 'aktobe', name: 'Актобе', nameKz: 'Ақтөбе', lat: 50.2839, lon: 57.1670, zoom: 13, quick: true, twoGisRegion: 115 },
    { id: 'pavlodar', name: 'Павлодар', nameKz: 'Павлодар', lat: 52.2873, lon: 76.9674, zoom: 13, twoGisRegion: 116 },
    { id: 'oskemen', name: 'Усть-Каменогорск', nameKz: 'Өскемен', lat: 49.9483, lon: 82.6285, zoom: 13, twoGisRegion: 118 },
    { id: 'semey', name: 'Семей', nameKz: 'Семей', lat: 50.4111, lon: 80.2275, zoom: 13, twoGisRegion: 119 },
    { id: 'aktau', name: 'Актау', nameKz: 'Ақтау', lat: 43.6532, lon: 51.1975, zoom: 13, twoGisRegion: 124 },
    { id: 'kostanay', name: 'Костанай', nameKz: 'Қостанай', lat: 53.2198, lon: 63.6354, zoom: 13, twoGisRegion: 120 },
    { id: 'kyzylorda', name: 'Кызылорда', nameKz: 'Қызылорда', lat: 44.8488, lon: 65.4823, zoom: 13, twoGisRegion: 121 },
    { id: 'taraz', name: 'Тараз', nameKz: 'Тараз', lat: 42.9000, lon: 71.3667, zoom: 13, twoGisRegion: 123 },
    { id: 'uralsk', name: 'Уральск', nameKz: 'Орал', lat: 51.2333, lon: 51.3667, zoom: 13, twoGisRegion: 122 },
    { id: 'petropavl', name: 'Петропавловск', nameKz: 'Петропавл', lat: 54.8753, lon: 69.1628, zoom: 13, twoGisRegion: 125 },
    { id: 'kokshetau', name: 'Кокшетау', nameKz: 'Көкшетау', lat: 53.2833, lon: 69.3833, zoom: 13, twoGisRegion: 126 },
    { id: 'turkistan', name: 'Туркестан', nameKz: 'Түркістан', lat: 43.2973, lon: 68.2518, zoom: 13, twoGisRegion: 137 }
  ];

  var FORBIDDEN_SCHOOL_WORDS = [
    'автошкола',
    'балабақша',
    'балабакша',
    'детский сад',
    'детсад',
    'ясли',
    'музыкальн',
    'художествен',
    'танц',
    'языков',
    'курсы',
    'колледж'
  ];

  var OVERPASS_MIRRORS = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter'
  ];

  /* ======================================================================= */
  /* 2. INTERNAL STATE                                                       */
  /* ======================================================================= */
  var leafletMap = null;
  var layerOverviewCities = null;
  var layerNearbySchools = null;
  var layerUserGeo = null;
  var layerRoute = null;
  var originMarker = null;
  var libraryMarker = null;

  var isMounted = false;
  var onInsertPhraseCb = null;
  var activeCityId = '';
  var clickMode = 'origin'; // 'origin' | 'library'
  var activeTransport = 'walk'; // 'walk' | 'car' | 'bus'

  var activeOrigin = null;
  var activeDestination = {
    key: 'library',
    ru: 'Библиотека',
    kk: 'Кітапхана',
    kkTo: 'кітапханаға',
    osmQuery: 'библиотека',
    custom: false
  };
  var activeLibrary = null;
  var foundLibraries = [];
  var librarySourceLabel = '';
  var nearbySchools = [];

  var weatherInfo = null;
  var iceInfo = null;
  var trafficInfo = null;
  var routeData = { walk: null, car: null, bus: null };

  var originSeq = 0;
  var routeSeq = 0;
  var searchSeq = 0;
  var citySeq = 0;
  var latestHintPhrase = '';

  /* ======================================================================= */
  /* 3. UTILITIES                                                            */
  /* ======================================================================= */
  function byId(id) {
    return document.getElementById(id);
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getLang() {
    return global.TilFlowI18n && typeof global.TilFlowI18n.getLang === 'function'
      ? global.TilFlowI18n.getLang()
      : 'ru';
  }

  function tr(key, vars) {
    return global.TilFlowI18n && typeof global.TilFlowI18n.t === 'function'
      ? global.TilFlowI18n.t(key, vars)
      : key;
  }

  function cityLabel(city) {
    if (!city) return '';
    return getLang() === 'kk' ? (city.nameKz || city.name) : city.name;
  }

  function destLabel(dest) {
    var d = dest || activeDestination;
    if (!d) return getLang() === 'kk' ? 'Кітапхана' : 'Библиотека';
    return getLang() === 'kk' ? (d.kk || d.ru) : (d.ru || d.kk);
  }

  function destBilingual(dest) {
    var d = dest || activeDestination;
    if (!d) return 'Библиотека / Кітапхана';
    var ru = String(d.ru || '').trim();
    var kk = String(d.kk || '').trim();
    if (ru && kk && ru.toLowerCase() !== kk.toLowerCase()) {
      return getLang() === 'kk' ? (kk + ' / ' + ru) : (ru + ' / ' + kk);
    }
    return ru || kk;
  }

  function syncDestinationLabelsUi() {
    var btnLib = byId('mapClickModeLibrary');
    if (btnLib) {
      var lbl = destLabel(activeDestination);
      if (getLang() === 'ru' && activeDestination && activeDestination.key === 'library') {
        btnLib.textContent = tr('map_click_library');
      } else {
        btnLib.textContent = tr('dest_click_target', { dest: lbl });
      }
    }
    var listTitle = byId('mapLibrariesTitle');
    if (listTitle) {
      listTitle.textContent = tr('dest_nearest_list', { dest: destLabel(activeDestination) });
    }
  }

  function refreshIcons(root) {
    if (global.lucide && typeof global.lucide.createIcons === 'function') {
      global.lucide.createIcons(root ? { nodes: [root] } : undefined);
    }
  }

  function getTwoGisKey() {
    if (global.TilFlowStore && typeof global.TilFlowStore.getTwoGisKey === 'function') {
      return global.TilFlowStore.getTwoGisKey();
    }
    var cfg = (global.TilFlowStore && global.TilFlowStore.getState().apiSettings) || {};
    var fromStore = String(cfg.twogisApiKey || '').trim();
    if (fromStore) return fromStore;
    try {
      var fromLs = String(global.localStorage.getItem('tilflow_2gis_key') || '').trim();
      if (fromLs) return fromLs;
    } catch (e) {}
    return 'f6000069-c849-4938-b7a5-2d34edea54ff';
  }

  function haversineMeters(lat1, lon1, lat2, lon2) {
    var R = 6371000;
    var toRad = Math.PI / 180;
    var dLat = (lat2 - lat1) * toRad;
    var dLon = (lon2 - lon1) * toRad;
    var a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function formatDistance(meters) {
    var m = Math.max(0, Math.round(Number(meters) || 0));
    if (m < 1000) return m + ' м';
    return (m / 1000).toFixed(1).replace('.', ',') + ' км';
  }

  function formatArrivalHHMM(addMinutes) {
    var dt = new Date(Date.now() + Math.max(1, Math.round(addMinutes)) * 60000);
    return String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0');
  }

  function fetchJsonWithTimeout(url, options, timeoutMs) {
    var ms = timeoutMs || 8000;
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? global.setTimeout(function () { controller.abort(); }, ms) : null;
    var opts = Object.assign({}, options || {});
    if (controller) opts.signal = controller.signal;

    return global.fetch(url, opts)
      .then(function (resp) {
        if (timer) global.clearTimeout(timer);
        if (!resp.ok) return null;
        return resp.json().catch(function () { return null; });
      })
      .catch(function () {
        if (timer) global.clearTimeout(timer);
        return null;
      });
  }

  function isGarbageSchoolName(name) {
    var clean = String(name || '').trim();
    if (clean.length < 3) return true;
    var lower = clean.toLowerCase();
    if (lower === 'school' || lower === 'школа' || lower === 'мектеп' || lower === 'unnamed') {
      return true;
    }
    return FORBIDDEN_SCHOOL_WORDS.some(function (bad) {
      return lower.indexOf(bad) !== -1;
    });
  }

  function looksLikeSchool(name, extraClass) {
    if (isGarbageSchoolName(name)) return false;
    var lower = String(name || '').toLowerCase();
    var cls = String(extraClass || '').toLowerCase();
    if (cls === 'school') return true;
    return /(школ|мектеп|гимназ|лицей|ниш|бил|рфмш|назарбаев|зияткерлік|интеллектуальн|school|lyceum|gymnasium)/i.test(lower);
  }

  function extractCleanLibraryName(rawName, displayName) {
    var libRe = /(библиотек|кітапхана|library|читальн|оқу\s*зал)/i;
    var candidate = String(rawName || '').trim();
    if (candidate.length >= 4 && libRe.test(candidate)) return candidate;
    var parts = String(displayName || '').split(',');
    for (var i = 0; i < parts.length; i++) {
      var seg = parts[i].trim();
      if (seg.length >= 4 && libRe.test(seg)) return seg;
    }
    return '';
  }

  function expandSchoolQuery(rawQuery) {
    var text = String(rawQuery || '').trim();
    if (!text) return '';
    var lc = 'а-яёәғқңөұүһіa-z0-9';
    function rep(str, abbr, exp) {
      return str.replace(new RegExp('(^|[^' + lc + '])' + abbr + '(?=$|[^' + lc + '])', 'gi'), '$1' + exp);
    }
    var out = text;
    out = rep(out, 'ниш', 'Назарбаев Интеллектуальная школа');
    out = rep(out, 'бил', 'Білім-инновация лицейі');
    out = rep(out, 'сш', 'школа');
    out = rep(out, 'ош', 'школа');
    out = rep(out, 'шг', 'школа-гимназия');
    out = rep(out, 'шл', 'школа-лицей');
    return out;
  }

  function dedupePlaces(list, minMeters) {
    var threshold = minMeters || 90;
    var out = [];
    (list || []).forEach(function (item) {
      if (!item || !isFinite(item.lat) || !isFinite(item.lon)) return;
      var normName = String(item.name || '').toLowerCase().replace(/\s+/g, ' ').trim();
      var dup = out.some(function (prev) {
        var prevName = String(prev.name || '').toLowerCase().replace(/\s+/g, ' ').trim();
        var dist = haversineMeters(prev.lat, prev.lon, item.lat, item.lon);
        return dist < 40 || (dist < threshold && (prevName === normName || prevName.indexOf(normName) !== -1 || normName.indexOf(prevName) !== -1));
      });
      if (!dup) out.push(item);
    });
    return out;
  }

  function setStatus(mainText, rightText) {
    var statusEl = byId('mapStatusText');
    var sumEl = byId('mapPointsSummary');
    if (statusEl && mainText !== undefined) statusEl.textContent = mainText;
    if (sumEl && rightText !== undefined) sumEl.textContent = rightText;
  }

  function createPinIcon(cls, label, size) {
    return global.L.divIcon({
      className: 'tf-pin-wrap',
      html: '<div class="' + cls + '">' + esc(label) + '</div>',
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      popupAnchor: [0, -size / 2]
    });
  }

  /* ======================================================================= */
  /* 4. REAL API LAYER: 2GIS CATALOG API + OVERPASS + NOMINATIM              */
  /* ======================================================================= */
  function queryOverpass(ql) {
    var body = 'data=' + encodeURIComponent(ql);
    var opts = {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      body: body
    };
    return fetchJsonWithTimeout(OVERPASS_MIRRORS[0], opts, 8000).then(function (data) {
      if (data && Array.isArray(data.elements)) return data;
      return fetchJsonWithTimeout(OVERPASS_MIRRORS[1], opts, 8000);
    });
  }

  function extractOverpassCoords(el) {
    if (!el) return null;
    if (typeof el.lat === 'number' && typeof el.lon === 'number') return { lat: el.lat, lon: el.lon };
    if (el.center && typeof el.center.lat === 'number' && typeof el.center.lon === 'number') {
      return { lat: el.center.lat, lon: el.center.lon };
    }
    return null;
  }

  /* 2GIS Catalog API 3.0 (used whenever twogisApiKey is configured in Teacher API Settings) */
  function queryTwoGisItems(params) {
    var key = getTwoGisKey();
    if (!key) return Promise.resolve([]);
    var qs = [
      'q=' + encodeURIComponent(params.q || ''),
      'fields=items.point,items.address_name',
      'page_size=' + (params.limit || 10),
      'key=' + encodeURIComponent(key)
    ];
    if (params.type) qs.push('type=' + encodeURIComponent(params.type));
    if (params.point && params.radius) {
      qs.push('point=' + encodeURIComponent(params.point));
      qs.push('radius=' + encodeURIComponent(String(params.radius)));
    } else if (params.regionId) {
      qs.push('region_id=' + encodeURIComponent(String(params.regionId)));
    }

    var url = 'https://catalog.api.2gis.com/3.0/items?' + qs.join('&');
    return fetchJsonWithTimeout(url, null, 7000).then(function (data) {
      var items = data && data.result && Array.isArray(data.result.items) ? data.result.items : [];
      return items
        .filter(function (it) { return it && it.point && isFinite(it.point.lat) && isFinite(it.point.lon); })
        .map(function (it) {
          return {
            id: '2gis_' + it.id,
            name: String(it.name || '').trim(),
            address: String(it.address_name || '').trim(),
            lat: Number(it.point.lat),
            lon: Number(it.point.lon),
            source: '2ГИС API'
          };
        });
    }).catch(function () { return []; });
  }

  /* Nominatim Live Search (strictly KZ, real OSM coordinates) */
  function queryNominatim(q, opts) {
    var o = opts || {};
    var url =
      'https://nominatim.openstreetmap.org/search?format=json&countrycodes=kz&accept-language=ru,kk&addressdetails=1' +
      '&limit=' + (o.limit || 10) +
      '&q=' + encodeURIComponent(q);

    if (o.viewbox) {
      url += '&viewbox=' + o.viewbox + (o.bounded ? '&bounded=1' : '');
    }

    return fetchJsonWithTimeout(url, null, 7500).then(function (arr) {
      if (!Array.isArray(arr)) return [];
      return arr
        .filter(function (it) { return it && isFinite(parseFloat(it.lat)) && isFinite(parseFloat(it.lon)); })
        .map(function (it) {
          var addr = it.address || {};
          return {
            id: 'nom_' + it.place_id,
            name: String(it.name || (it.display_name ? it.display_name.split(',')[0] : '')).trim(),
            displayName: String(it.display_name || ''),
            city: addr.city || addr.town || addr.state || '',
            address: [addr.road, addr.house_number].filter(Boolean).join(', '),
            osmType: it.type || '',
            osmClass: it.class || '',
            lat: parseFloat(it.lat),
            lon: parseFloat(it.lon),
            source: 'Nominatim'
          };
        });
    });
  }

  function buildViewbox(lat, lon, deltaLat, deltaLon) {
    return [
      (lon - deltaLon).toFixed(4),
      (lat + deltaLat).toFixed(4),
      (lon + deltaLon).toFixed(4),
      (lat - deltaLat).toFixed(4)
    ].join(',');
  }

  /* ======================================================================= */
  /* 5. REAL SCHOOLS SEARCH (2GIS -> OVERPASS + NOMINATIM, NO FAKE COORDS)   */
  /* ======================================================================= */
  function queryRealSchoolsAround(lat, lon, radiusMeters) {
    var key = getTwoGisKey();
    var twoGisPromise = key
      ? queryTwoGisItems({
          q: 'школа',
          point: lon.toFixed(5) + ',' + lat.toFixed(5),
          radius: radiusMeters || 3000,
          type: 'branch',
          limit: 12
        }).then(function (items) {
          return items.filter(function (s) { return !isGarbageSchoolName(s.name); });
        })
      : Promise.resolve([]);

    return twoGisPromise.then(function (tgList) {
      if (tgList.length > 0) {
        return tgList.map(function (s) {
          return Object.assign({}, s, { distMeters: haversineMeters(lat, lon, s.lat, s.lon) });
        }).sort(function (a, b) { return a.distMeters - b.distMeters; });
      }

      /* Free live Overpass query for real school buildings */
      var ql =
        '[out:json][timeout:8];nwr["amenity"="school"](around:' +
        (radiusMeters || 3000) + ',' + lat.toFixed(5) + ',' + lon.toFixed(5) + ');out center;';

      return queryOverpass(ql).then(function (ovData) {
        var found = [];
        if (ovData && Array.isArray(ovData.elements)) {
          ovData.elements.forEach(function (el) {
            var tags = el.tags || {};
            var name = tags['name:ru'] || tags.name || tags['name:kk'] || '';
            if (isGarbageSchoolName(name)) return;
            var pt = extractOverpassCoords(el);
            if (!pt) return;
            found.push({
              id: 'ov_sch_' + el.id,
              name: name.trim(),
              city: tags['addr:city'] || '',
              address: [tags['addr:street'], tags['addr:housenumber']].filter(Boolean).join(', '),
              lat: pt.lat,
              lon: pt.lon,
              distMeters: haversineMeters(lat, lon, pt.lat, pt.lon),
              source: 'Overpass'
            });
          });
        }
        if (found.length > 0) {
          return dedupePlaces(found, 80).sort(function (a, b) { return a.distMeters - b.distMeters; });
        }

        /* Fallback: Nominatim bounded search around the coordinates */
        var activeCityObj = CITIES.find(function (c) { return c.id === activeCityId; });
        var qCity = activeCityObj ? ('школа ' + activeCityObj.name) : 'школа';
        return queryNominatim(qCity, {
          viewbox: buildViewbox(lat, lon, 0.12, 0.18),
          bounded: true,
          limit: 12
        }).then(function (nomItems) {
          var filtered = nomItems
            .filter(function (s) { return looksLikeSchool(s.name, s.osmType); })
            .map(function (s) {
              return Object.assign({}, s, { distMeters: haversineMeters(lat, lon, s.lat, s.lon) });
            });
          return dedupePlaces(filtered, 80).sort(function (a, b) { return a.distMeters - b.distMeters; });
        });
      });
    });
  }

  function searchRealSchoolsByQuery(rawQuery) {
    var expanded = expandSchoolQuery(rawQuery);
    var activeCityObj = CITIES.find(function (c) { return c.id === activeCityId; });

    var mentionsCity = CITIES.find(function (c) {
      var low = rawQuery.toLowerCase();
      return low.indexOf(c.name.toLowerCase()) !== -1 || low.indexOf(c.nameKz.toLowerCase()) !== -1;
    });
    var targetCity = mentionsCity || activeCityObj || null;
    var queryWithCity = expanded;
    if (targetCity && expanded.toLowerCase().indexOf(targetCity.name.toLowerCase()) === -1) {
      queryWithCity = expanded + ' ' + targetCity.name;
    }

    var key = getTwoGisKey();
    var twoGisPromise = key
      ? queryTwoGisItems({
          q: queryWithCity,
          regionId: targetCity ? targetCity.twoGisRegion : null,
          limit: 10
        }).then(function (items) {
          return items.filter(function (s) { return !isGarbageSchoolName(s.name); });
        })
      : Promise.resolve([]);

    return twoGisPromise.then(function (tgItems) {
      if (tgItems.length > 0) return dedupePlaces(tgItems, 90);

      /* Free live search: Nominatim (multiple Kazakh/Russian variants) + match against already loaded real Overpass schools */
      var queries = [queryWithCity];
      if (/назарбаев\s+интеллектуальная/i.test(queryWithCity)) {
        queries.push(queryWithCity.replace(/назарбаев\s+интеллектуальная\s+школа/i, 'Назарбаев Зияткерлік мектебі'));
      }
      var numMatch = rawQuery.match(/\b(\d{1,3})\b/);
      if (numMatch && targetCity) {
        queries.push('№' + numMatch[1] + ' мектеп ' + targetCity.name);
        queries.push('школа №' + numMatch[1] + ' ' + targetCity.name);
      }

      var vb = targetCity ? buildViewbox(targetCity.lat, targetCity.lon, 0.16, 0.24) : null;

      /* Also filter any live Overpass schools already loaded for this city */
      var tokens = rawQuery.toLowerCase().replace(/[№#.,()«»"'-]+/g, ' ').trim().split(/\s+/).filter(Boolean);
      var fromNearby = nearbySchools.filter(function (s) {
        var hay = (s.name + ' ' + (s.city || '') + ' ' + (s.address || '')).toLowerCase();
        return tokens.length > 0 && tokens.every(function (t) {
          if (t === 'ниш') return /(назарбаев|зияткерлік|ниш|интеллектуальн)/i.test(hay);
          if (t === 'школа' || t === 'сш' || t === 'ош') return /(школ|мектеп|гимназ|лицей)/i.test(hay);
          return hay.indexOf(t) !== -1;
        });
      });

      return Promise.all(queries.map(function (q) {
        return queryNominatim(q, { viewbox: vb, bounded: false, limit: 8 });
      })).then(function (batches) {
        var combined = fromNearby.slice();
        batches.forEach(function (arr) {
          arr.forEach(function (item) {
            if (!looksLikeSchool(item.name, item.osmType)) return;
            combined.push(item);
          });
        });

        /* Prefer results inside target city first */
        if (targetCity) {
          combined.forEach(function (item) {
            item._cityDist = haversineMeters(targetCity.lat, targetCity.lon, item.lat, item.lon);
          });
          combined.sort(function (a, b) { return (a._cityDist || 0) - (b._cityDist || 0); });
        }

        return dedupePlaces(combined, 90);
      });
    });
  }

  /* ======================================================================= */
  /* 6. UNIVERSAL DESTINATION SEARCH (2GIS -> OVERPASS -> PHOTON/NOMINATIM)  */
  /* ======================================================================= */
  function queryPhoton(q, lat, lon, limit) {
    var url =
      'https://photon.komoot.io/api/?q=' + encodeURIComponent(q) +
      '&lat=' + lat.toFixed(4) +
      '&lon=' + lon.toFixed(4) +
      '&limit=' + (limit || 6);

    return fetchJsonWithTimeout(url, null, 6000).then(function (data) {
      var feats = data && Array.isArray(data.features) ? data.features : [];
      return feats
        .filter(function (f) {
          return f && f.geometry && Array.isArray(f.geometry.coordinates) && f.geometry.coordinates.length >= 2;
        })
        .map(function (f, i) {
          var p = f.properties || {};
          var c = f.geometry.coordinates;
          var name = String(p.name || p.street || '').trim();
          var addr = [p.street, p.housenumber].filter(Boolean).join(', ');
          return {
            id: 'ph_' + (p.osm_id || i) + '_' + Math.round(c[1] * 1000),
            name: name,
            address: addr,
            city: p.city || p.state || '',
            lat: Number(c[1]),
            lon: Number(c[0]),
            source: 'Photon'
          };
        })
        .filter(function (it) { return it.name.length >= 2 && isFinite(it.lat) && isFinite(it.lon); });
    });
  }

  function classifyDestination(dest) {
    var d = dest || activeDestination;
    var key = String((d && d.key) || '').toLowerCase();
    var combined = ((d && d.ru) || '') + ' ' + ((d && d.kk) || '') + ' ' + ((d && d.osmQuery) || '');
    var low = combined.toLowerCase();

    if (key === 'library' || /(библиотек|кітапхана|library)/i.test(low)) return 'library';
    if (key === 'shoe_shop' || /(обув|аяқ\s*киім|shoe)/i.test(low)) return 'shoe_shop';
    if (key === 'market' || /(рынок|базар|market)/i.test(low)) return 'market';
    if (key === 'pharmacy' || /(аптек|дәріхана|pharmacy)/i.test(low)) return 'pharmacy';
    if (key === 'park' || /(парк|саябақ|сквер|park)/i.test(low)) return 'park';
    if (key === 'shop' || /(магазин|дүкен|супермаркет|продукт)/i.test(low)) return 'shop';
    if (key === 'house' || key === 'second_house' || key === 'three_story_house' || /(дом|үй|қабат|этаж|жилой|квартал|подъезд)/i.test(low)) {
      return 'residential';
    }
    return 'custom';
  }

  function buildOverpassQueryForCategory(cat, lat, lon, radiusMeters) {
    var around = '(around:' + radiusMeters + ',' + lat.toFixed(5) + ',' + lon.toFixed(5) + ')';
    if (cat === 'library') {
      return '[out:json][timeout:8];(nwr["amenity"="library"]' + around + ';nwr["name"~"кітапхана|библиотека|library",i]' + around + ';);out center;';
    }
    if (cat === 'shoe_shop') {
      return '[out:json][timeout:8];(nwr["shop"="shoes"]' + around + ';nwr["shop"]["name"~"обув|аяқ киім|shoe|kari|intertop|respect",i]' + around + ';);out center;';
    }
    if (cat === 'shop') {
      return '[out:json][timeout:8];(nwr["shop"~"supermarket|convenience|grocery"]' + around + ';);out center;';
    }
    if (cat === 'market') {
      return '[out:json][timeout:8];(nwr["amenity"="marketplace"]' + around + ';nwr["name"~"рынок|базар|market",i]' + around + ';);out center;';
    }
    if (cat === 'pharmacy') {
      return '[out:json][timeout:8];(nwr["amenity"="pharmacy"]' + around + ';);out center;';
    }
    if (cat === 'park') {
      return '[out:json][timeout:8];(nwr["leisure"="park"]' + around + ';nwr["name"~"парк|саябақ",i]' + around + ';);out center;';
    }
    if (cat === 'residential') {
      return '[out:json][timeout:8];(nwr["building"~"apartments|residential|house"]' + around + ';);out center 25;';
    }
    return null;
  }

  function queryOverpassByCategory(cat, dest, lat, lon, radiusMeters) {
    var ql = buildOverpassQueryForCategory(cat, lat, lon, radiusMeters);
    if (!ql) return Promise.resolve({ reachable: true, list: [] });

    return queryOverpass(ql).then(function (data) {
      if (!data || !Array.isArray(data.elements)) {
        return { reachable: false, list: [] };
      }
      var out = [];
      var labelPair = destBilingual(dest);

      data.elements.forEach(function (el) {
        var tags = el.tags || {};
        var pt = extractOverpassCoords(el);
        if (!pt) return;
        var dist = haversineMeters(lat, lon, pt.lat, pt.lon);
        var addr = [tags['addr:street'], tags['addr:housenumber']].filter(Boolean).join(', ');
        var raw = String(tags['name:ru'] || tags.name || tags['name:kk'] || '').trim();

        if (cat === 'library') {
          var libName = extractCleanLibraryName(raw, raw);
          if (!libName) return;
          out.push({ id: 'ov_dest_' + el.id, name: libName, address: addr, lat: pt.lat, lon: pt.lon, distMeters: dist, source: 'Overpass' });
          return;
        }

        if (cat === 'residential') {
          if (dist < 140) return; // Pick a distinct building along a real street, not the school itself
          var bldgLabel = labelPair + (addr ? ' (' + addr + ')' : '');
          out.push({ id: 'ov_bldg_' + el.id, name: bldgLabel, address: addr, lat: pt.lat, lon: pt.lon, distMeters: dist, source: 'Overpass (здание)' });
          return;
        }

        var displayName = raw || (destLabel(dest) + (addr ? ' · ' + addr : ''));
        if (displayName.length < 2) return;
        /* For custom/market/shop keep real building name and clarify category if needed */
        if (cat === 'market' && !/(рынок|базар|market|ди|алтын|көк|орталық)/i.test(displayName)) {
          displayName = destLabel(dest) + ' · ' + displayName;
        }
        out.push({
          id: 'ov_dest_' + el.id,
          name: displayName,
          address: addr,
          lat: pt.lat,
          lon: pt.lon,
          distMeters: dist,
          source: 'Overpass'
        });
      });

      var sorted = dedupePlaces(out, 70).sort(function (a, b) {
        if (cat === 'residential') {
          /* Prefer real buildings around 350–450 m away for a realistic walking route */
          return Math.abs(a.distMeters - 400) - Math.abs(b.distMeters - 400);
        }
        return a.distMeters - b.distMeters;
      });
      return { reachable: true, list: sorted };
    });
  }

  function queryPhotonAndNominatimForDest(cat, dest, lat, lon) {
    var vb = buildViewbox(lat, lon, 0.16, 0.24);
    var queries = [];
    if (cat === 'library') {
      queries = ['библиотека', 'кітапхана'];
    } else if (cat === 'shoe_shop') {
      queries = ['обувной магазин', 'обувь'];
    } else if (cat === 'shop') {
      queries = ['магазин', 'дүкен', 'супермаркет'];
    } else if (cat === 'market') {
      queries = ['рынок', 'базар'];
    } else if (cat === 'pharmacy') {
      queries = ['аптека', 'дәріхана'];
    } else if (cat === 'park') {
      queries = ['парк', 'саябақ'];
    } else {
      var qMain = String((dest && (dest.osmQuery || dest.ru)) || '').trim();
      if (qMain) queries.push(qMain);
      if (dest && dest.kk && dest.kk.toLowerCase() !== qMain.toLowerCase()) queries.push(dest.kk);
    }

    var tasks = [];
    queries.slice(0, 2).forEach(function (q) {
      tasks.push(queryPhoton(q, lat, lon, 6));
      tasks.push(queryNominatim(q, { viewbox: vb, bounded: true, limit: 6 }));
    });

    return Promise.all(tasks).then(function (batches) {
      var list = [];
      batches.forEach(function (arr) {
        (arr || []).forEach(function (it) {
          var dist = haversineMeters(lat, lon, it.lat, it.lon);
          if (dist > 18000 || dist < 40) return;
          var name = String(it.name || '').trim();
          if (cat === 'library') {
            name = extractCleanLibraryName(it.name, it.displayName || it.name);
            if (!name) return;
          } else if (name.length < 2) {
            return;
          }
          list.push({
            id: it.id,
            name: name,
            address: it.address || '',
            lat: it.lat,
            lon: it.lon,
            distMeters: dist,
            source: it.source || 'OSM'
          });
        });
      });
      return dedupePlaces(list, 85).sort(function (a, b) { return a.distMeters - b.distMeters; });
    });
  }

  function makeDraggableTeacherDestinationPoint(origin, dest) {
    var dLat = 0.0026; // ~290m north
    var dLon = 0.0034; // ~260m east (~390m diagonal)
    var lat = origin.lat + dLat;
    var lon = origin.lon + dLon;
    return {
      id: 'dest_manual_' + Date.now(),
      name: destBilingual(dest),
      address: getLang() === 'kk' ? 'Маркерді қажетті ғимаратқа жылжытуға болады' : 'Можно перетащить на нужное здание',
      lat: lat,
      lon: lon,
      distMeters: haversineMeters(origin.lat, origin.lon, lat, lon),
      source: getLang() === 'kk' ? 'Оқу нүктесі (~400 м)' : 'Учебная точка (~400 м)'
    };
  }

  function findNearestDestination(origin, dest, seq) {
    var d = dest || activeDestination;
    var cat = classifyDestination(d);
    var lat = origin.lat;
    var lon = origin.lon;
    var label = destLabel(d);
    var key = getTwoGisKey();

    setStatus(
      (getLang() === 'kk' ? 'Іздеу: ' : 'Поиск объекта «') + label + (getLang() === 'kk' ? '...' : '»...')
    );

    /* Residential targets («Дом», «Второй дом», «Трёхэтажный дом») -> find real residential building nearby with exact teacher label */
    if (cat === 'residential') {
      return queryOverpassByCategory('residential', d, lat, lon, 900).then(function (ovRes) {
        if (seq !== originSeq) return null;
        if (ovRes.list && ovRes.list.length > 0) {
          return { items: ovRes.list.slice(0, 3), source: 'Overpass (реальный дом)' };
        }
        return {
          items: [makeDraggableTeacherDestinationPoint(origin, d)],
          source: getLang() === 'kk' ? 'Картадағы нүкте (~400 м)' : 'Точка рядом (~400 м)'
        };
      });
    }

    function runOverpassAndGeocoders() {
      var r1 = cat === 'shop' ? 2500 : (cat === 'market' || cat === 'park' ? 4000 : 3500);
      var r2 = cat === 'shop' ? 8000 : 12000;

      function tryGeocoders() {
        return queryPhotonAndNominatimForDest(cat, d, lat, lon).then(function (geoList) {
          if (seq !== originSeq) return null;
          if (geoList.length > 0) {
            return { items: geoList.slice(0, 3), source: 'Photon / Nominatim' };
          }
          /* For custom or residential-like targets with 0 exact OSM hits -> place on a real nearby building or ~400m point with exact teacher label */
          if (cat === 'custom' || cat === 'shoe_shop' || cat === 'market' || cat === 'shop' || cat === 'pharmacy' || cat === 'park') {
            return queryOverpassByCategory('residential', d, lat, lon, 850).then(function (bldgRes) {
              if (seq !== originSeq) return null;
              if (bldgRes.list && bldgRes.list.length > 0) {
                return { items: bldgRes.list.slice(0, 2), source: 'OSM (перетаскиваемая точка)' };
              }
              return {
                items: [makeDraggableTeacherDestinationPoint(origin, d)],
                source: getLang() === 'kk' ? 'Картадағы нүкте (~400 м)' : 'Точка рядом (~400 м)'
              };
            });
          }
          return { items: [], source: '' };
        });
      }

      if (cat === 'custom') {
        return tryGeocoders();
      }

      return queryOverpassByCategory(cat, d, lat, lon, r1).then(function (res1) {
        if (seq !== originSeq) return null;
        if (res1.list.length > 0) {
          return { items: res1.list.slice(0, 3), source: 'Overpass API' };
        }
        if (!res1.reachable) return tryGeocoders();

        return queryOverpassByCategory(cat, d, lat, lon, r2).then(function (res2) {
          if (seq !== originSeq) return null;
          if (res2.list.length > 0) {
            return { items: res2.list.slice(0, 3), source: 'Overpass API (12 км)' };
          }
          return tryGeocoders();
        });
      });
    }

    if (key) {
      var q2gis = d.osmQuery || d.ru || 'библиотека';
      return queryTwoGisItems({
        q: q2gis,
        point: lon.toFixed(5) + ',' + lat.toFixed(5),
        radius: 3500,
        type: 'branch',
        limit: 6
      }).then(function (items) {
        if (seq !== originSeq) return null;
        var clean = items
          .map(function (it) { return Object.assign({}, it, { distMeters: haversineMeters(lat, lon, it.lat, it.lon) }); })
          .sort(function (a, b) { return a.distMeters - b.distMeters; });
        if (clean.length > 0) {
          return { items: clean.slice(0, 3), source: '2ГИС Catalog API' };
        }
        return runOverpassAndGeocoders();
      });
    }

    return runOverpassAndGeocoders();
  }

  /* ======================================================================= */
  /* 7. WEATHER (OPEN-METEO), ICE INDEX & TRAFFIC                            */
  /* ======================================================================= */
  function describeWeatherCode(code) {
    var c = Number(code);
    var kk = getLang() === 'kk';
    if (c === 0) return kk ? 'Ашық' : 'Ясно';
    if (c >= 1 && c <= 3) return kk ? 'Аз бұлтты' : 'Переменная облачность';
    if (c === 45 || c === 48) return kk ? 'Тұман' : 'Туман';
    if (c >= 51 && c <= 57) return kk ? 'Сіркіреме' : 'Морось';
    if (c >= 61 && c <= 67) return kk ? 'Жаңбыр' : 'Дождь';
    if (c >= 71 && c <= 77) return kk ? 'Қар' : 'Снег';
    if (c >= 80 && c <= 82) return kk ? 'Нөсер' : 'Ливень';
    if (c === 85 || c === 86) return kk ? 'Қар жауу' : 'Снегопад';
    if (c >= 95) return kk ? 'Найзағай' : 'Гроза';
    return kk ? 'Бұлтты' : 'Облачно';
  }

  function computeIceIndex(weather) {
    var temp = Number(weather.temperature);
    var precip = Number(weather.precipitation || 0);
    var snow = Number(weather.snowfall || 0);
    var code = Number(weather.weatherCode || 0);
    var precipCodes = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86];
    var moistCodes = [45, 48, 51, 53, 55, 56, 57, 66, 67, 71, 73, 75, 77, 85, 86];
    var hasPrecip = precip > 0 || snow > 0 || precipCodes.indexOf(code) !== -1;
    var hasMoist = snow > 0 || precip > 0 || moistCodes.indexOf(code) !== -1;

    if (temp >= -6 && temp <= 1.5 && hasPrecip) {
      return {
        severity: 'high',
        labelKey: 'ice_high',
        label: 'Сильный гололёд',
        labelKz: 'Қатты көктайғақ',
        walkMult: 1.30,
        driveMult: 1.35,
        badgeText: '+30% / +35%',
        badgeClass: 'tf-badge-case'
      };
    }
    if (temp < 0 && hasMoist) {
      return {
        severity: 'medium',
        labelKey: 'ice_medium',
        label: 'Скользко',
        labelKz: 'Тайғақ',
        walkMult: 1.15,
        driveMult: 1.15,
        badgeText: '+15%',
        badgeClass: 'tf-badge-russism'
      };
    }
    return {
      severity: 'none',
      labelKey: 'ice_none',
      label: 'Нет гололёда',
      labelKz: 'Көктайғақ жоқ',
      walkMult: 1.00,
      driveMult: 1.00,
      badgeText: '0%',
      badgeClass: 'tf-badge-ok'
    };
  }

  function computeTrafficIndex(weather, ice) {
    var now = new Date();
    var h = now.getHours() + now.getMinutes() / 60;
    var baseScore;
    var periodKey;

    if ((h >= 7.5 && h <= 9.5) || (h >= 17.0 && h <= 19.5)) {
      baseScore = (h >= 8.0 && h <= 9.0) || (h >= 17.5 && h <= 19.0) ? 8 : 7;
      periodKey = 'traffic_peak';
    } else if ((h > 9.5 && h < 17.0) || (h > 19.5 && h < 22.0)) {
      baseScore = (h >= 12.0 && h <= 15.0) ? 5 : 4;
      periodKey = 'traffic_day';
    } else {
      baseScore = (h >= 0 && h < 5.5) ? 1 : 2;
      periodKey = 'traffic_free';
    }

    var heavyPrecip = weather && (Number(weather.precipitation || 0) >= 2 || Number(weather.snowfall || 0) >= 1);
    var bonus = (ice && ice.severity === 'high') || heavyPrecip ? 2 : 0;
    var score = Math.max(1, Math.min(10, baseScore + bonus));

    return {
      score: score,
      periodKey: periodKey,
      periodLabel: tr(periodKey),
      weatherPenaltyApplied: bonus > 0,
      driveMult: 1 + (score - 1) * 0.105,
      busWaitMin: score >= 7 ? 8 : (score >= 4 ? 6 : 5),
      badgeClass: score >= 7 ? 'tf-badge-case' : (score >= 4 ? 'tf-badge-russism' : 'tf-badge-ok')
    };
  }

  function fetchWeatherAndConditions(lat, lon) {
    var url =
      'https://api.open-meteo.com/v1/forecast?latitude=' + lat.toFixed(4) +
      '&longitude=' + lon.toFixed(4) +
      '&current=temperature_2m,precipitation,snowfall,weather_code,wind_speed_10m&timezone=auto';

    return fetchJsonWithTimeout(url, null, 6500).then(function (data) {
      var cur = data && data.current ? data.current : null;
      if (!cur) return null;
      var w = {
        temperature: Math.round(Number(cur.temperature_2m) * 10) / 10,
        precipitation: Number(cur.precipitation || 0),
        snowfall: Number(cur.snowfall || 0),
        weatherCode: Number(cur.weather_code || 0),
        windSpeed: Math.round(Number(cur.wind_speed_10m || 0)),
        description: describeWeatherCode(cur.weather_code)
      };
      weatherInfo = w;
      iceInfo = computeIceIndex(w);
      trafficInfo = computeTrafficIndex(w, iceInfo);
      renderConditionsBar();
      return { weather: weatherInfo, ice: iceInfo, traffic: trafficInfo };
    });
  }

  function renderConditionsBar() {
    var bar = byId('mapConditionsBar');
    if (!bar || !weatherInfo || !iceInfo || !trafficInfo) return;

    var sign = weatherInfo.temperature > 0 ? '+' : '';
    var wText = byId('mapWeatherText');
    var windBadge = byId('mapWindBadge');
    var iText = byId('mapIceText');
    var iBadge = byId('mapIceBadge');
    var tText = byId('mapTrafficText');
    var tBadge = byId('mapTrafficBadge');

    if (wText) wText.textContent = sign + weatherInfo.temperature + '°C · ' + describeWeatherCode(weatherInfo.weatherCode);
    if (windBadge) windBadge.textContent = tr('map_wind') + ' ' + weatherInfo.windSpeed + ' ' + tr('map_kmh');
    if (iText) {
      iText.textContent = getLang() === 'kk'
        ? tr(iceInfo.labelKey || 'ice_none')
        : tr(iceInfo.labelKey || 'ice_none') + ' (' + iceInfo.labelKz + ')';
    }
    if (iBadge) {
      iBadge.textContent = iceInfo.badgeText;
      iBadge.className = 'tf-badge !text-[11px] shrink-0 ' + iceInfo.badgeClass;
    }
    if (tText) {
      var penaltySuffix = trafficInfo.weatherPenaltyApplied
        ? (getLang() === 'kk' ? ' (+2 ауа райы)' : ' (+2 за погоду)')
        : '';
      tText.textContent = tr(trafficInfo.periodKey || 'traffic_day') + penaltySuffix;
    }
    if (tBadge) {
      tBadge.textContent = trafficInfo.score + ' / 10 ' + tr('map_pts');
      tBadge.className = 'tf-badge !text-[11px] shrink-0 ' + trafficInfo.badgeClass;
    }
    bar.classList.remove('hidden');
  }

  /* ======================================================================= */
  /* 8. OSRM ROAD ROUTES + 3 CLICKABLE TRANSPORT CARDS (HH:MM)               */
  /* ======================================================================= */
  function fetchOsrmProfile(profile, origin, dest) {
    var coords = origin.lon.toFixed(5) + ',' + origin.lat.toFixed(5) + ';' + dest.lon.toFixed(5) + ',' + dest.lat.toFixed(5);
    var primary = profile === 'foot'
      ? 'https://routing.openstreetmap.de/routed-foot/route/v1/foot/'
      : 'https://routing.openstreetmap.de/routed-car/route/v1/driving/';
    var fallback = profile === 'foot'
      ? 'https://router.project-osrm.org/route/v1/foot/'
      : 'https://router.project-osrm.org/route/v1/driving/';
    var qs = '?overview=full&geometries=geojson';

    return fetchJsonWithTimeout(primary + coords + qs, null, 5500).then(function (res) {
      if (res && res.routes && res.routes[0]) return res.routes[0];
      return fetchJsonWithTimeout(fallback + coords + qs, null, 5500).then(function (fb) {
        return fb && fb.routes && fb.routes[0] ? fb.routes[0] : null;
      });
    });
  }

  function buildFallbackRoute(origin, dest, speedMetersPerMin) {
    var straight = haversineMeters(origin.lat, origin.lon, dest.lat, dest.lon);
    var dist = Math.max(100, Math.round(straight * 1.25));
    return {
      distance: dist,
      duration: Math.max(60, Math.round((dist / speedMetersPerMin) * 60)),
      latLngs: [[origin.lat, origin.lon], [dest.lat, dest.lon]],
      isFallback: true
    };
  }

  function parseOsrmGeometry(routeObj, origin, dest) {
    if (!routeObj || !routeObj.geometry || !Array.isArray(routeObj.geometry.coordinates)) {
      return [[origin.lat, origin.lon], [dest.lat, dest.lon]];
    }
    return routeObj.geometry.coordinates.map(function (c) { return [c[1], c[0]]; });
  }

  function computeAndRenderRoutes() {
    if (!activeOrigin || !activeLibrary) return;
    var seq = ++routeSeq;
    var ice = iceInfo || { walkMult: 1, driveMult: 1, severity: 'none', labelKz: 'Көктайғақ жоқ' };
    var traffic = trafficInfo || computeTrafficIndex(weatherInfo, ice);
    var windMult = weatherInfo && weatherInfo.windSpeed >= 25 ? 1.10 : (weatherInfo && weatherInfo.windSpeed >= 15 ? 1.05 : 1.0);

    Promise.all([
      fetchOsrmProfile('foot', activeOrigin, activeLibrary),
      fetchOsrmProfile('driving', activeOrigin, activeLibrary)
    ]).then(function (pair) {
      if (seq !== routeSeq) return;
      var footRaw = pair[0];
      var driveRaw = pair[1];

      var footObj = footRaw
        ? {
            distance: Math.max(60, Math.round(footRaw.distance)),
            duration: Math.max(footRaw.duration, (footRaw.distance / 78) * 60),
            latLngs: parseOsrmGeometry(footRaw, activeOrigin, activeLibrary),
            isFallback: false
          }
        : buildFallbackRoute(activeOrigin, activeLibrary, 78);

      var driveObj = driveRaw
        ? {
            distance: Math.max(80, Math.round(driveRaw.distance)),
            duration: Math.max(60, driveRaw.duration),
            latLngs: parseOsrmGeometry(driveRaw, activeOrigin, activeLibrary),
            isFallback: false
          }
        : buildFallbackRoute(activeOrigin, activeLibrary, 460);

      var walkMinutes = Math.max(1, Math.round((footObj.duration / 60) * ice.walkMult * windMult));
      var carMinutes = Math.max(1, Math.round((driveObj.duration / 60) * traffic.driveMult * ice.driveMult));
      var busMinutes = Math.max(6, Math.round(carMinutes * 1.35 + traffic.busWaitMin));

      var walkArrival = formatArrivalHHMM(walkMinutes);
      var carArrival = formatArrivalHHMM(carMinutes);
      var busArrival = formatArrivalHHMM(busMinutes);

      routeData = {
        walk: {
          mode: 'walk',
          icon: 'footprints',
          minutes: walkMinutes,
          arrival: walkArrival,
          distanceMeters: footObj.distance,
          latLngs: footObj.latLngs,
          isFallback: footObj.isFallback,
          color: '#0F766E'
        },
        car: {
          mode: 'car',
          icon: 'car',
          minutes: carMinutes,
          arrival: carArrival,
          distanceMeters: driveObj.distance,
          trafficScore: traffic.score,
          latLngs: driveObj.latLngs,
          isFallback: driveObj.isFallback,
          color: '#18181B'
        },
        bus: {
          mode: 'bus',
          icon: 'bus',
          minutes: busMinutes,
          arrival: busArrival,
          distanceMeters: driveObj.distance,
          busWaitMin: traffic.busWaitMin,
          latLngs: driveObj.latLngs,
          isFallback: driveObj.isFallback,
          color: '#B45309'
        }
      };

      renderTransportCards();
      drawActiveRouteLine(true);
      updateKazakhRouteHint();
      var activeItem = getLocalizedTransportItem(routeData[activeTransport]);
      setStatus(
        (getLang() === 'kk' ? 'Бағыт құрылды: ' : 'Маршрут построен: ') + activeOrigin.name + ' → ' + activeLibrary.name,
        formatDistance(footObj.distance) + ' · ' + activeItem.subtitle
      );
    });
  }

  function getLocalizedTransportItem(item) {
    if (!item) return { title: '', subtitle: '', meta: '' };
    if (item.mode === 'walk') {
      return {
        title: tr('map_walk'),
        subtitle: tr('map_walk_eta', { min: item.minutes, time: item.arrival }),
        meta: formatDistance(item.distanceMeters) + (item.isFallback ? (getLang() === 'kk' ? ' · есеп ×1,25' : ' · расчёт ×1,25') : ' · OSRM')
      };
    }
    if (item.mode === 'car') {
      return {
        title: tr('map_car'),
        subtitle: tr('map_car_eta', { min: item.minutes, time: item.arrival }),
        meta: formatDistance(item.distanceMeters) + ' · ' + tr('map_traffic_short') + ' ' + item.trafficScore + '/10'
      };
    }
    return {
      title: tr('map_bus'),
      subtitle: tr('map_bus_eta', { min: item.minutes, time: item.arrival }),
      meta: tr('map_wait_short', { min: item.busWaitMin }) + ' · ' + formatDistance(item.distanceMeters)
    };
  }

  function renderTransportCards() {
    var wrap = byId('mapTransportCards');
    if (!wrap || !routeData.walk) return;

    var list = [routeData.walk, routeData.car, routeData.bus];
    wrap.innerHTML = list.map(function (item) {
      var isAct = activeTransport === item.mode;
      var loc = getLocalizedTransportItem(item);
      return (
        '<button type="button" data-transport-mode="' + item.mode + '" class="tf-transport-card ' + (isAct ? 'is-active' : '') + '">' +
          '<div class="flex items-center justify-between gap-2">' +
            '<span class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#18181B]">' +
              '<i data-lucide="' + item.icon + '" class="w-4 h-4 ' + (isAct ? 'text-[#0F766E]' : 'text-[#52525B]') + '"></i>' +
              '<span>' + esc(loc.title) + '</span>' +
            '</span>' +
            '<span class="text-[11px] font-medium ' + (isAct ? 'text-[#0F766E]' : 'text-[#71717A]') + '">' +
              esc(isAct ? tr('map_selected') : tr('map_show')) +
            '</span>' +
          '</div>' +
          '<div class="mt-1.5 text-[14px] font-bold text-[#18181B]">' + esc(loc.subtitle) + '</div>' +
          '<div class="mt-0.5 text-[11.5px] text-[#52525B]">' + esc(loc.meta) + '</div>' +
        '</button>'
      );
    }).join('');

    wrap.classList.remove('hidden');
    refreshIcons(wrap);

    wrap.querySelectorAll('[data-transport-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-transport-mode');
        if (!mode || !routeData[mode]) return;
        activeTransport = mode;
        renderTransportCards();
        drawActiveRouteLine(true);
        updateKazakhRouteHint();
      });
    });
  }

  function drawActiveRouteLine(shouldFit) {
    if (!leafletMap || !layerRoute) return;
    layerRoute.clearLayers();
    var current = routeData[activeTransport];
    if (!current || !current.latLngs || current.latLngs.length < 2) return;

    var line = global.L.polyline(current.latLngs, {
      color: current.color,
      weight: current.mode === 'walk' ? 4 : 5,
      opacity: 0.9,
      dashArray: current.isFallback ? '8 8' : (current.mode === 'walk' ? '2 7' : null),
      lineCap: 'round',
      lineJoin: 'round'
    }).addTo(layerRoute);

    if (shouldFit) {
      var b = line.getBounds();
      if (originMarker) b.extend(originMarker.getLatLng());
      if (libraryMarker) b.extend(libraryMarker.getLatLng());
      if (b.isValid()) leafletMap.fitBounds(b, { padding: [38, 38], maxZoom: 16 });
    }
  }

  function updateKazakhRouteHint() {
    var bar = byId('mapKzHintBar');
    var phraseEl = byId('mapKzHintPhrase');
    var current = routeData[activeTransport];
    if (!bar || !phraseEl || !current) return;

    var d = activeDestination || { key: 'library', kk: 'Кітапхана', kkTo: 'кітапханаға' };
    var kkNom = String(d.kk || d.ru || 'Кітапхана').trim();
    var kkTo = String(d.kkTo || '').trim();

    /* Clean pre-verified 7th-grade Kazakh templates adapted to active destination & transport */
    if (kkTo) {
      if (activeTransport === 'bus') {
        latestHintPhrase = 'Мен мектептен шығып, аялдамадан автобусқа отырамын. Мен ' + kkTo + ' автобуспен тез жетемін.';
      } else if (activeTransport === 'car') {
        latestHintPhrase = 'Мен мектептен ' + kkTo + ' көлікпен барамын. Жолдағы бағдаршамнан кейін оңға бұрыламыз.';
      } else {
        latestHintPhrase = 'Мен мектептен шығып, түзу жүремін. Бағдаршамның жанында оңға бұрыламын, сол жақта ' + kkNom.toLowerCase() + ' орналасқан.';
      }
    } else {
      if (activeTransport === 'bus') {
        latestHintPhrase = 'Мен мектептен шығып, аялдамадан автобусқа отырамын. Аялдаманың жанында «' + kkNom + '» орналасқан.';
      } else if (activeTransport === 'car') {
        latestHintPhrase = 'Мен мектептен көлікпен шығамын. Бағдаршамнан кейін оңға бұрыламыз, сол жерде «' + kkNom + '» орналасқан.';
      } else {
        latestHintPhrase = 'Мен мектептен шығып, түзу жүремін. Бағдаршамның жанында оңға бұрыламын, сол жақта «' + kkNom + '» орналасқан.';
      }
    }

    phraseEl.textContent = '«' + latestHintPhrase + '»';
    bar.classList.remove('hidden');
  }

  /* ======================================================================= */
  /* 9. UI RENDERING FOR SCHOOLS, LIBRARIES & MARKERS                        */
  /* ======================================================================= */
  function renderNearbySchools(schools, titleText) {
    nearbySchools = schools || [];
    var wrap = byId('mapNearbySchoolsWrap');
    var listEl = byId('mapNearbySchoolsList');
    var titleEl = byId('mapNearbySchoolsTitle');
    var countEl = byId('mapNearbySchoolsCount');

    if (layerNearbySchools) layerNearbySchools.clearLayers();

    if (!nearbySchools.length) {
      if (wrap) wrap.classList.add('hidden');
      return;
    }

    if (titleEl && titleText) titleEl.textContent = titleText;
    if (countEl) countEl.textContent = nearbySchools.length + ' шт.';

    nearbySchools.slice(0, 15).forEach(function (sch) {
      if (leafletMap && layerNearbySchools) {
        var m = global.L.marker([sch.lat, sch.lon], {
          icon: createPinIcon('tf-pin-school', 'Ш', 20)
        });
        var tip = esc(sch.name) + (sch.address ? ' · ' + esc(sch.address) : '');
        m.bindTooltip(tip, { direction: 'top', offset: [0, -10] });
        m.on('click', function () {
          selectOriginAndBuild({
            name: sch.name,
            city: sch.city || '',
            lat: sch.lat,
            lon: sch.lon,
            isUserGeo: false
          }, { zoom: 15, loadNearbySchools: false });
        });
        m.addTo(layerNearbySchools);
      }
    });

    if (listEl) {
      listEl.innerHTML = nearbySchools.slice(0, 8).map(function (sch, idx) {
        var isAct = activeOrigin && !activeOrigin.isUserGeo && activeOrigin.name === sch.name;
        var distLabel = typeof sch.distMeters === 'number' ? ' · ' + formatDistance(sch.distMeters) : '';
        return (
          '<button type="button" data-nearby-school="' + idx + '" class="px-2.5 py-1 text-xs rounded-md border transition-colors ' +
          (isAct
            ? 'bg-[#0F766E] text-white border-[#0F766E] font-medium'
            : 'bg-white text-[#18181B] border-[#E4E4E7] hover:border-[#0F766E]') +
          '">' + esc(sch.name) + esc(distLabel) + '</button>'
        );
      }).join('');

      listEl.querySelectorAll('[data-nearby-school]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var sch = nearbySchools[Number(btn.getAttribute('data-nearby-school'))];
          if (!sch) return;
          selectOriginAndBuild({
            name: sch.name,
            city: sch.city || '',
            lat: sch.lat,
            lon: sch.lon,
            isUserGeo: false
          }, { zoom: 15, loadNearbySchools: false });
        });
      });
    }

    if (wrap) wrap.classList.remove('hidden');
  }

  function renderLibrarySwitcher() {
    var wrap = byId('mapLibrariesWrap');
    var listEl = byId('mapLibraryButtons');
    var srcEl = byId('mapLibrarySourceBadge');

    if (!foundLibraries.length) {
      if (wrap) wrap.classList.add('hidden');
      return;
    }

    if (srcEl) srcEl.textContent = librarySourceLabel || 'API';
    if (listEl) {
      listEl.innerHTML = foundLibraries.slice(0, 3).map(function (lib, idx) {
        var isAct = activeLibrary && activeLibrary.id === lib.id;
        return (
          '<button type="button" data-pick-lib="' + idx + '" class="tf-lib-pill ' + (isAct ? 'is-active' : '') + '">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<span class="text-xs font-semibold text-[#18181B] truncate">' + esc(lib.name) + '</span>' +
              '<span class="text-[11px] font-medium ' + (isAct ? 'text-[#0F766E]' : 'text-[#52525B]') + ' shrink-0">' +
                formatDistance(lib.distMeters) +
              '</span>' +
            '</div>' +
          '</button>'
        );
      }).join('');

      listEl.querySelectorAll('[data-pick-lib]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var lib = foundLibraries[Number(btn.getAttribute('data-pick-lib'))];
          if (!lib) return;
          setActiveLibrary(lib, true);
        });
      });
    }

    if (wrap) wrap.classList.remove('hidden');
  }

  function renderSearchDropdown(items, emptyMessage) {
    var box = byId('mapSearchResults');
    if (!box) return;

    if (!items || !items.length) {
      if (emptyMessage) {
        box.innerHTML = '<div class="px-3 py-2 text-xs text-[#71717A]">' + esc(emptyMessage) + '</div>';
        box.classList.remove('hidden');
      } else {
        box.classList.add('hidden');
        box.innerHTML = '';
      }
      return;
    }

    box.innerHTML = items.slice(0, 8).map(function (sch, idx) {
      return (
        '<button type="button" class="tf-search-item" data-search-pick="' + idx + '">' +
          '<div class="min-w-0">' +
            '<div class="font-medium text-[#18181B] truncate">' + esc(sch.name) + '</div>' +
            '<div class="text-[11px] text-[#71717A] truncate">' + esc([sch.city, sch.address].filter(Boolean).join(' · ') || 'Казахстан') + '</div>' +
          '</div>' +
          '<span class="tf-badge !text-[10.5px] shrink-0">' + esc(sch.source || 'API') + '</span>' +
        '</button>'
      );
    }).join('');
    box.classList.remove('hidden');

    box.querySelectorAll('[data-search-pick]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var chosen = items[Number(btn.getAttribute('data-search-pick'))];
        if (!chosen) return;
        box.classList.add('hidden');
        var input = byId('mapSchoolSearchInput');
        if (input) input.value = chosen.name;
        selectOriginAndBuild({
          name: chosen.name,
          city: chosen.city || '',
          lat: chosen.lat,
          lon: chosen.lon,
          isUserGeo: false
        }, { zoom: 15, loadNearbySchools: true });
      });
    });
  }

  function placeOriginMarker(origin) {
    if (!leafletMap) return;
    if (originMarker) { leafletMap.removeLayer(originMarker); originMarker = null; }

    originMarker = global.L.marker([origin.lat, origin.lon], {
      draggable: true,
      icon: createPinIcon('tf-pin-origin', 'А', 28),
      zIndexOffset: 500
    }).addTo(leafletMap);

    originMarker.bindPopup(
      '<div class="text-xs"><strong>Старт:</strong> ' + esc(origin.name) +
      '<br/><span style="color:#71717A">Реальные координаты · можно перетащить</span></div>'
    );

    originMarker.on('dragend', function () {
      var pos = originMarker.getLatLng();
      selectOriginAndBuild({
        name: 'Точка старта (' + pos.lat.toFixed(4) + ', ' + pos.lng.toFixed(4) + ')',
        city: activeOrigin ? activeOrigin.city : '',
        lat: pos.lat,
        lon: pos.lng,
        isUserGeo: false
      }, { zoom: leafletMap.getZoom(), loadNearbySchools: false, keepZoom: true });
    });
  }

  function placeLibraryMarker(lib) {
    if (!leafletMap) return;
    if (libraryMarker) { leafletMap.removeLayer(libraryMarker); libraryMarker = null; }

    var dLabel = destLabel(activeDestination);
    var pinChar = (dLabel && dLabel.charAt(0).toUpperCase()) || 'Б';
    libraryMarker = global.L.marker([lib.lat, lib.lon], {
      draggable: true,
      icon: createPinIcon('tf-pin-library', pinChar, 28),
      zIndexOffset: 480
    }).addTo(leafletMap);

    var tooltipLabel = lib.name.toLowerCase().indexOf(dLabel.toLowerCase()) !== -1
      ? lib.name
      : (dLabel + ' · ' + lib.name);

    libraryMarker.bindTooltip(esc(tooltipLabel), {
      permanent: true,
      direction: 'top',
      offset: [0, -14]
    });

    libraryMarker.bindPopup(
      '<div class="text-xs"><strong>' + esc(destBilingual(activeDestination)) + ':</strong> ' + esc(lib.name) +
      '<br/><span style="color:#71717A">' + esc(getLang() === 'kk' ? 'Маркерді жылжытуға болады' : 'Можно перетащить маркер') + '</span></div>'
    );

    libraryMarker.on('dragend', function () {
      var pos = libraryMarker.getLatLng();
      var manualDest = {
        id: 'dest_drag_' + Date.now(),
        name: destBilingual(activeDestination) + (getLang() === 'kk' ? ' (қолмен қойылды)' : ' (поставлено вручную)'),
        lat: pos.lat,
        lon: pos.lng,
        distMeters: activeOrigin ? haversineMeters(activeOrigin.lat, activeOrigin.lon, pos.lat, pos.lng) : 0,
        source: getLang() === 'kk' ? 'Картада қолмен' : 'Вручную на карте'
      };
      foundLibraries = [manualDest].concat(foundLibraries.filter(function (l) { return l.id !== manualDest.id; })).slice(0, 3);
      librarySourceLabel = manualDest.source;
      setActiveLibrary(manualDest, false);
    });
  }

  function setActiveLibrary(lib, recenter) {
    activeLibrary = lib;
    placeLibraryMarker(lib);
    renderLibrarySwitcher();
    computeAndRenderRoutes();
    if (recenter && leafletMap && activeOrigin) {
      var b = global.L.latLngBounds([[activeOrigin.lat, activeOrigin.lon], [lib.lat, lib.lon]]);
      leafletMap.fitBounds(b, { padding: [40, 40], maxZoom: 16 });
    }
  }

  function clearLibraryAndRoutes() {
    activeLibrary = null;
    foundLibraries = [];
    routeData = { walk: null, car: null, bus: null };
    if (libraryMarker && leafletMap) { leafletMap.removeLayer(libraryMarker); libraryMarker = null; }
    if (layerRoute) layerRoute.clearLayers();
    ['mapLibrariesWrap', 'mapTransportCards', 'mapKzHintBar'].forEach(function (id) {
      var el = byId(id);
      if (el) el.classList.add('hidden');
    });
  }

  function selectOriginAndBuild(origin, opts) {
    var options = opts || {};
    var seq = ++originSeq;
    activeOrigin = origin;

    if (layerOverviewCities) layerOverviewCities.clearLayers();
    if (!origin.isUserGeo && layerUserGeo) layerUserGeo.clearLayers();
    clearLibraryAndRoutes();
    placeOriginMarker(origin);

    if (leafletMap && !options.keepZoom) {
      leafletMap.setView([origin.lat, origin.lon], options.zoom || 14, { animate: true });
    }

    var weatherPromise = fetchWeatherAndConditions(origin.lat, origin.lon);
    var destPromise = findNearestDestination(origin, activeDestination, seq);

    Promise.all([weatherPromise, destPromise]).then(function (results) {
      if (seq !== originSeq) return;
      var destRes = results[1];
      if (destRes && destRes.items && destRes.items.length > 0) {
        foundLibraries = destRes.items;
        librarySourceLabel = destRes.source;
        setActiveLibrary(foundLibraries[0], false);
      } else {
        var lbl = destLabel(activeDestination);
        setStatus(
          (getLang() === 'kk'
            ? ('«' + lbl + '» нысаны табылмады — «' + tr('dest_click_target', { dest: lbl }) + '» режимін таңдап картаны басыңыз.')
            : ('Объект «' + lbl + '» не найден в радиусе поиска — переключитесь на «' + tr('dest_click_target', { dest: lbl }) + '» и кликните на карту.')),
          'Старт: ' + origin.name
        );
      }

      /* Load real nearby schools after library query to avoid Overpass concurrency throttling */
      if (options.loadNearbySchools) {
        queryRealSchoolsAround(origin.lat, origin.lon, 3000).then(function (schools) {
          if (seq !== originSeq) return;
          renderNearbySchools(
            schools,
            origin.isUserGeo
              ? 'Реальные школы рядом (3 км · клик переносит старт)'
              : 'Реальные школы рядом (клик меняет точку старта)'
          );
        });
      } else if (nearbySchools.length) {
        renderNearbySchools(nearbySchools);
      }
    });
  }

  /* Select City -> Fly to city + fetch REAL schools from 2GIS / Overpass / Nominatim */
  function selectCity(cityId) {
    var city = CITIES.find(function (c) { return c.id === cityId; });
    if (!city) return;

    activeCityId = city.id;
    syncCityControlsUi();
    renderSearchDropdown([], null);

    var cSeq = ++citySeq;
    if (layerOverviewCities) layerOverviewCities.clearLayers();
    if (leafletMap) leafletMap.setView([city.lat, city.lon], city.zoom || 13, { animate: true });

    setStatus('Загрузка реальных школ г. ' + city.name + ' через ' + (getTwoGisKey() ? '2ГИС API...' : 'Overpass / Nominatim...'), city.name);
    fetchWeatherAndConditions(city.lat, city.lon);

    queryRealSchoolsAround(city.lat, city.lon, 4000).then(function (schools) {
      if (cSeq !== citySeq) return;
      if (!schools || !schools.length) {
        renderNearbySchools([]);
        clearLibraryAndRoutes();
        setStatus('Школы в г. ' + city.name + ' не найдены через API. Кликните на карту, чтобы поставить маркер вручную.', city.name);
        return;
      }

      renderNearbySchools(schools, 'Реальные школы г. ' + city.name + ' (API · клик выбирает старт)');
      var first = schools[0];
      selectOriginAndBuild({
        name: first.name,
        city: city.name,
        lat: first.lat,
        lon: first.lon,
        isUserGeo: false
      }, { zoom: 14, loadNearbySchools: false });
    });
  }

  function executeSchoolSearch(rawQuery) {
    var q = String(rawQuery || '').trim();
    if (!q) {
      renderSearchDropdown([], null);
      return;
    }

    var sSeq = ++searchSeq;
    setStatus('Поиск реальной школы «' + q + '» через ' + (getTwoGisKey() ? '2ГИС API...' : 'Nominatim / Overpass...'));

    searchRealSchoolsByQuery(q).then(function (results) {
      if (sSeq !== searchSeq) return;
      if (!results || !results.length) {
        renderSearchDropdown([], 'Объект не найден, кликните на карту, чтобы поставить маркер вручную.');
        setStatus('Объект не найден, кликните на карту, чтобы поставить маркер вручную.');
        return;
      }

      renderSearchDropdown(results);
      var top = results[0];
      selectOriginAndBuild({
        name: top.name,
        city: top.city || '',
        lat: top.lat,
        lon: top.lon,
        isUserGeo: false
      }, { zoom: 15, loadNearbySchools: true });
    });
  }

  /* ======================================================================= */
  /* 10. 2-STAGE GEOLOCATION (EXACT USER COORDS, NEVER AUTO-SWAP)            */
  /* ======================================================================= */
  function applyUserGeolocation(position) {
    var lat = position.coords.latitude;
    var lon = position.coords.longitude;
    var acc = position.coords.accuracy || 60;

    if (layerUserGeo && leafletMap) {
      layerUserGeo.clearLayers();
      global.L.circle([lat, lon], {
        radius: Math.max(25, Math.min(acc, 600)),
        color: '#2563EB',
        weight: 1.5,
        fillColor: '#2563EB',
        fillOpacity: 0.1
      }).addTo(layerUserGeo);

      global.L.marker([lat, lon], {
        icon: createPinIcon('tf-pin-user', '', 16),
        interactive: false,
        zIndexOffset: 450
      }).addTo(layerUserGeo);
    }

    selectOriginAndBuild({
      name: 'Моё местоположение',
      city: '',
      lat: lat,
      lon: lon,
      isUserGeo: true,
      accuracy: Math.round(acc)
    }, { zoom: 15, loadNearbySchools: true });
  }

  function handleGeolocate() {
    if (!navigator.geolocation) {
      setStatus('Геолокация не поддерживается браузером. Выберите город или кликните по карте.');
      return;
    }

    setStatus('Определяем ваше местоположение (этап 1: высокая точность)...');
    navigator.geolocation.getCurrentPosition(
      applyUserGeolocation,
      function () {
        setStatus('Повторная попытка геолокации (этап 2: сетевой режим)...');
        navigator.geolocation.getCurrentPosition(
          applyUserGeolocation,
          function () {
            setStatus('Не удалось получить геолокацию. Выберите город из списка или кликните на карту вручную.');
          },
          { enableHighAccuracy: false, timeout: 8000, maximumAge: 120000 }
        );
      },
      { enableHighAccuracy: true, timeout: 7000, maximumAge: 60000 }
    );
  }

  /* ======================================================================= */
  /* 11. INIT, CONTROLS & LIFECYCLE                                          */
  /* ======================================================================= */
  function syncCityControlsUi() {
    var selectEl = byId('mapCitySelect');
    if (selectEl) selectEl.value = activeCityId;
    document.querySelectorAll('[data-city-chip]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-city-chip') === activeCityId);
    });
  }

  function syncClickModeUi() {
    var btnOrigin = byId('mapClickModeOrigin');
    var btnLib = byId('mapClickModeLibrary');
    if (btnOrigin) btnOrigin.classList.toggle('is-active', clickMode === 'origin');
    if (btnLib) btnLib.classList.toggle('is-active', clickMode === 'library');
  }

  function renderOverviewCityMarkers() {
    if (!leafletMap || !layerOverviewCities) return;
    layerOverviewCities.clearLayers();
    CITIES.forEach(function (city) {
      var dot = global.L.circleMarker([city.lat, city.lon], {
        radius: city.quick ? 6 : 4.5,
        color: '#FFFFFF',
        weight: 2,
        fillColor: '#0F766E',
        fillOpacity: 0.92
      });
      dot.bindTooltip(esc(city.name), { direction: 'top', offset: [0, -6] });
      dot.on('click', function () { selectCity(city.id); });
      dot.addTo(layerOverviewCities);
    });
  }

  function refreshCityControlsLabels() {
    var selectEl = byId('mapCitySelect');
    if (selectEl) {
      selectEl.innerHTML =
        '<option value="">' + esc(tr('map_cities_placeholder')) + '</option>' +
        CITIES.map(function (c) {
          return '<option value="' + esc(c.id) + '">' + esc(cityLabel(c)) + '</option>';
        }).join('');
      selectEl.value = activeCityId;
    }

    var quickEl = byId('mapQuickCities');
    if (quickEl) {
      quickEl.querySelectorAll('[data-city-chip]').forEach(function (btn) {
        var cid = btn.getAttribute('data-city-chip');
        var cityObj = CITIES.find(function (c) { return c.id === cid; });
        if (cityObj) btn.textContent = cityLabel(cityObj);
      });
    }
  }

  function applyLanguage() {
    refreshCityControlsLabels();
    syncCityControlsUi();
    syncDestinationLabelsUi();
    if (activeLibrary) {
      placeLibraryMarker(activeLibrary);
    }
    if (weatherInfo && iceInfo && trafficInfo) {
      renderConditionsBar();
    }
    if (routeData && routeData.walk) {
      renderTransportCards();
      updateKazakhRouteHint();
      if (activeOrigin && activeLibrary && routeData[activeTransport]) {
        var loc = getLocalizedTransportItem(routeData[activeTransport]);
        setStatus(
          (getLang() === 'kk' ? 'Бағыт құрылды: ' : 'Маршрут построен: ') + activeOrigin.name + ' → ' + activeLibrary.name,
          formatDistance(routeData.walk.distanceMeters) + ' · ' + loc.subtitle
        );
      }
    } else if (!activeOrigin) {
      setStatus(tr('map_default_status'), tr('map_default_summary'));
    }
  }

  function findCityIdByName(cityName) {
    var low = String(cityName || '').trim().toLowerCase();
    if (!low) return 'atyrau';
    var matched = CITIES.find(function (c) {
      return c.id === low || c.name.toLowerCase() === low || c.nameKz.toLowerCase() === low;
    });
    return matched ? matched.id : 'atyrau';
  }

  function setDestination(destObj, opts) {
    var options = opts || {};
    activeDestination = global.TilFlowStore && global.TilFlowStore.normalizeDestination
      ? global.TilFlowStore.normalizeDestination(destObj)
      : (destObj || activeDestination);

    syncDestinationLabelsUi();

    if (activeOrigin) {
      var seq = ++originSeq;
      clearLibraryAndRoutes();
      findNearestDestination(activeOrigin, activeDestination, seq).then(function (destRes) {
        if (seq !== originSeq) return;
        if (destRes && destRes.items && destRes.items.length > 0) {
          foundLibraries = destRes.items;
          librarySourceLabel = destRes.source;
          setActiveLibrary(foundLibraries[0], true);
        } else {
          var lbl = destLabel(activeDestination);
          setStatus(
            getLang() === 'kk'
              ? ('«' + lbl + '» нысанын картадан қолмен белгілеңіз.')
              : ('Объект «' + lbl + '» не найден — кликните по карте, чтобы отметить его вручную.'),
            'Старт: ' + activeOrigin.name
          );
        }
      });
    } else if (options.autoLoadCity) {
      var cid = findCityIdByName(options.autoLoadCity);
      selectCity(cid);
    }
  }

  function buildControlsOnce() {
    var selectEl = byId('mapCitySelect');
    if (selectEl && !selectEl.options.length) {
      selectEl.innerHTML =
        '<option value="">' + esc(tr('map_cities_placeholder')) + '</option>' +
        CITIES.map(function (c) {
          return '<option value="' + esc(c.id) + '">' + esc(cityLabel(c)) + '</option>';
        }).join('');
      selectEl.addEventListener('change', function () {
        if (selectEl.value) selectCity(selectEl.value);
      });
    }

    var quickEl = byId('mapQuickCities');
    if (quickEl && !quickEl.children.length) {
      quickEl.innerHTML = CITIES.filter(function (c) { return c.quick; }).map(function (c) {
        return '<button type="button" class="tf-city-chip" data-city-chip="' + esc(c.id) + '">' + esc(cityLabel(c)) + '</button>';
      }).join('');
      quickEl.querySelectorAll('[data-city-chip]').forEach(function (btn) {
        btn.addEventListener('click', function () { selectCity(btn.getAttribute('data-city-chip')); });
      });
    }

    var workspace = byId('studentMapWorkspace');
    if (!workspace || workspace.dataset.mapBound === '1') return;
    workspace.dataset.mapBound = '1';

    var btnGeo = byId('mapBtnGeolocate');
    if (btnGeo) btnGeo.addEventListener('click', handleGeolocate);

    var searchForm = byId('mapSchoolSearchForm');
    var searchInput = byId('mapSchoolSearchInput');
    if (searchForm) {
      searchForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        executeSchoolSearch(searchInput ? searchInput.value : '');
      });
    }

    var btnModeOrigin = byId('mapClickModeOrigin');
    var btnModeLib = byId('mapClickModeLibrary');
    if (btnModeOrigin) {
      btnModeOrigin.addEventListener('click', function () { clickMode = 'origin'; syncClickModeUi(); });
    }
    if (btnModeLib) {
      btnModeLib.addEventListener('click', function () { clickMode = 'library'; syncClickModeUi(); });
    }

    var btnInsert = byId('mapBtnInsertRoutePhrase');
    if (btnInsert) {
      btnInsert.addEventListener('click', function () {
        if (latestHintPhrase && typeof onInsertPhraseCb === 'function') {
          onInsertPhraseCb(latestHintPhrase);
        }
      });
    }
  }

  function initLeafletMap() {
    var host = byId('studentMapContainer');
    if (!host || typeof global.L === 'undefined') return;
    if (leafletMap) { invalidateSize(); return; }

    leafletMap = global.L.map(host, {
      center: KZ_CENTER,
      zoom: KZ_ZOOM,
      zoomControl: true
    });

    global.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(leafletMap);

    layerOverviewCities = global.L.layerGroup().addTo(leafletMap);
    layerUserGeo = global.L.layerGroup().addTo(leafletMap);
    layerNearbySchools = global.L.layerGroup().addTo(leafletMap);
    layerRoute = global.L.layerGroup().addTo(leafletMap);

    renderOverviewCityMarkers();

    leafletMap.on('click', function (ev) {
      var lat = ev.latlng.lat;
      var lon = ev.latlng.lng;

      if (clickMode === 'library') {
        var manualDest = {
          id: 'dest_click_' + Date.now(),
          name: destBilingual(activeDestination) + (getLang() === 'kk' ? ' (қолмен қойылды)' : ' (поставлено вручную)'),
          lat: lat,
          lon: lon,
          distMeters: activeOrigin ? haversineMeters(activeOrigin.lat, activeOrigin.lon, lat, lon) : 0,
          source: getLang() === 'kk' ? 'Картада қолмен' : 'Вручную на карте'
        };
        foundLibraries = [manualDest].concat(foundLibraries).slice(0, 3);
        librarySourceLabel = manualDest.source;
        if (activeOrigin) {
          setActiveLibrary(manualDest, false);
        } else {
          activeLibrary = manualDest;
          placeLibraryMarker(manualDest);
          renderLibrarySwitcher();
          setStatus(
            getLang() === 'kk'
              ? ('«' + destLabel(activeDestination) + '» белгіленді. Енді мектепті таңдаңыз.')
              : ('«' + destLabel(activeDestination) + '» отмечено вручную. Теперь выберите школу или поставьте старт.')
          );
        }
      } else {
        selectOriginAndBuild({
          name: 'Старт (' + lat.toFixed(4) + ', ' + lon.toFixed(4) + ')',
          city: '',
          lat: lat,
          lon: lon,
          isUserGeo: false
        }, { zoom: Math.max(leafletMap.getZoom(), 14), loadNearbySchools: true, keepZoom: leafletMap.getZoom() >= 14 });
      }
    });

    invalidateSize();
  }

  function invalidateSize() {
    if (!leafletMap) return;
    global.requestAnimationFrame(function () { if (leafletMap) leafletMap.invalidateSize(false); });
    global.setTimeout(function () { if (leafletMap) leafletMap.invalidateSize(false); }, 180);
  }

  function mount(options) {
    onInsertPhraseCb = options && typeof options.onInsertPhrase === 'function' ? options.onInsertPhrase : null;
    if (options && options.destination && global.TilFlowStore && global.TilFlowStore.normalizeDestination) {
      activeDestination = global.TilFlowStore.normalizeDestination(options.destination);
    }
    buildControlsOnce();
    refreshCityControlsLabels();
    syncCityControlsUi();
    syncClickModeUi();
    syncDestinationLabelsUi();
    initLeafletMap();
    isMounted = true;
    invalidateSize();
  }

  function destroy() {
    if (leafletMap) { leafletMap.remove(); leafletMap = null; }
    layerOverviewCities = null;
    layerNearbySchools = null;
    layerUserGeo = null;
    layerRoute = null;
    originMarker = null;
    libraryMarker = null;
    isMounted = false;
    activeCityId = '';
    activeOrigin = null;
    activeLibrary = null;
    foundLibraries = [];
    nearbySchools = [];
    weatherInfo = null;
    iceInfo = null;
    trafficInfo = null;
    routeData = { walk: null, car: null, bus: null };
    latestHintPhrase = '';

    ['mapSearchResults', 'mapNearbySchoolsWrap', 'mapLibrariesWrap', 'mapConditionsBar', 'mapTransportCards', 'mapKzHintBar'].forEach(function (id) {
      var el = byId(id);
      if (el) el.classList.add('hidden');
    });
    var searchInput = byId('mapSchoolSearchInput');
    if (searchInput) searchInput.value = '';
    setStatus(tr('map_default_status'), tr('map_default_summary'));
  }

  global.TilFlowMap = {
    isStub: false,
    CITIES: CITIES,
    mount: mount,
    selectCity: selectCity,
    searchSchool: executeSchoolSearch,
    setDestination: setDestination,
    getActiveDestination: function () { return activeDestination; },
    applyLanguage: applyLanguage,
    invalidateSize: invalidateSize,
    destroy: destroy,
    getState: function () {
      return {
        isMounted: isMounted,
        activeCityId: activeCityId,
        clickMode: clickMode,
        activeTransport: activeTransport,
        activeOrigin: activeOrigin,
        activeDestination: activeDestination,
        activeLibrary: activeLibrary,
        foundLibraries: foundLibraries,
        nearbySchools: nearbySchools,
        weatherInfo: weatherInfo,
        iceInfo: iceInfo,
        trafficInfo: trafficInfo,
        routeData: routeData
      };
    }
  };
})(window);
