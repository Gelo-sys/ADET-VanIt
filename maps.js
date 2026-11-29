// VanIt Google Maps helper.
// Used by live-map.html (admin), driver-map.html (driver) and commuter-view.html (ETA).
//
// - VanItMaps.load()       loads the Google Maps JavaScript API once (needs config.js).
// - VanItMaps.store        shared van locations. This prototype has no backend, so it uses
//                          localStorage (same browser only). Replace the store with API/DB
//                          calls later; the pages only use the functions below.
// - VanItMaps.etaMinutes() driving time from a van to its route destination (Routes API).
//
// If the key is missing or Google rejects it, load() rejects and every page keeps its
// CSS placeholder map, so the prototype still works.
(function () {
    var cfg = window.VANIT_CONFIG || {};
    var STORE_KEY = 'vanit.vanLocations';
    var STALE_MS = 60 * 1000;              // a van that has not sent a location for 60 s is dropped

    // Approximate route end points. Replace with the exact drop-off points of each route.
    var DESTINATIONS = {
        'lipa':      { lat: 13.9411, lng: 121.1631, name: 'Lipa' },
        'san-pablo': { lat: 14.0683, lng: 121.3258, name: 'San Pablo' }
    };
    var DEFAULT_CENTER = { lat: 14.2795, lng: 121.1269 };   // same placeholder point used in gps.js

    var loading = null;

    function hasKey() {
        return cfg.GOOGLE_MAPS_API_KEY && cfg.GOOGLE_MAPS_API_KEY.indexOf('YOUR_') !== 0;
    }

    function load() {
        if (loading) return loading;
        loading = new Promise(function (resolve, reject) {
            if (!hasKey()) {
                reject(new Error('No Google Maps API key. Copy config.example.js to config.js.'));
                return;
            }
            window.gm_authFailure = function () { reject(new Error('Google Maps rejected the API key.')); };
            window.__vanitMapsReady = function () { resolve(window.google.maps); };
            var s = document.createElement('script');
            s.src = 'https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(cfg.GOOGLE_MAPS_API_KEY) +
                    '&v=weekly&loading=async&callback=__vanitMapsReady';
            s.async = true;
            s.onerror = function () { reject(new Error('Could not load Google Maps.')); };
            document.head.appendChild(s);
        });
        return loading;
    }

    // ---- shared van locations ------------------------------------------------
    function readAll() {
        try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; }
    }
    function writeAll(all) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(all)); } catch (e) { /* storage blocked */ }
    }
    var store = {
        save: function (plate, route, lat, lng) {
            var all = readAll();
            all[plate] = { plate: plate, route: route, lat: lat, lng: lng, ts: Date.now() };
            writeAll(all);
        },
        remove: function (plate) {
            var all = readAll();
            delete all[plate];
            writeAll(all);
        },
        // Only vans that sent a location recently (location is shared only while the driver app is open).
        active: function () {
            var all = readAll(), now = Date.now(), out = [];
            Object.keys(all).forEach(function (k) {
                if (now - all[k].ts <= STALE_MS) out.push(all[k]);
            });
            return out;
        }
    };

    // ---- current driver (set on set-in.html) ----------------------------------
    function driver() {
        var d = {};
        try { d = JSON.parse(localStorage.getItem('vanit.driver')) || {}; } catch (e) {}
        return { plate: d.plate || 'ABC 1234', route: d.route || 'lipa' };
    }

    // ---- map + markers -------------------------------------------------------
    function createMap(el, center, zoom) {
        return new google.maps.Map(el, {
            center: center || DEFAULT_CENTER,
            zoom: zoom || 14,
            mapId: cfg.MAP_ID || 'DEMO_MAP_ID',
            disableDefaultUI: true,
            zoomControl: true,
            clickableIcons: false
        });
    }

    // status: 'in' (green) or 'out' (orange), same colours as the rest of the app.
    function createMarker(map, pos, title, status) {
        return google.maps.importLibrary('marker').then(function (lib) {
            var pin = new lib.PinElement({
                background: status === 'out' ? '#e65100' : '#2e7d32',
                borderColor: '#ffffff',
                glyphColor: '#ffffff'
            });
            return new lib.AdvancedMarkerElement({ map: map, position: pos, title: title, content: pin });
        });
    }

    // ---- ETA (Routes API) ----------------------------------------------------
    function etaMinutes(origin, routeKey) {
        var dest = DESTINATIONS[routeKey];
        if (!dest) return Promise.reject(new Error('Unknown route'));
        return google.maps.importLibrary('routes').then(function (lib) {
            return lib.Route.computeRoutes({
                origin: { lat: origin.lat, lng: origin.lng },
                destination: { lat: dest.lat, lng: dest.lng },
                travelMode: 'DRIVING',
                routingPreference: 'TRAFFIC_AWARE',
                fields: ['durationMillis']
            });
        }).then(function (res) {
            var r = res.routes && res.routes[0];
            if (!r) throw new Error('No route found');
            return Math.max(1, Math.round(r.durationMillis / 60000));
        });
    }

    // Swap the CSS placeholder for the real map.
    function showReal(placeholderEl, mapEl) {
        placeholderEl.hidden = true;
        mapEl.hidden = false;
    }

    window.VanItMaps = {
        load: load, store: store, driver: driver, createMap: createMap, createMarker: createMarker,
        etaMinutes: etaMinutes, showReal: showReal,
        DESTINATIONS: DESTINATIONS, DEFAULT_CENTER: DEFAULT_CENTER
    };
})();
