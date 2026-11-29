// GPS toggle on gps.html. Shows the "More Info" (Departure) card only while GPS is ON.
// When ON, the browser's real location is read and shared (see maps.js for where it is stored).
(function () {
    var banner     = document.getElementById('gps-banner');
    var bannerText = document.getElementById('gps-banner-text');
    var statusBtn  = document.getElementById('status-btn');
    var departure  = document.getElementById('departure');
    var lat        = document.getElementById('val-lat');
    var lng        = document.getElementById('val-lng');
    var sent       = document.getElementById('val-sent');

    var watchId = null;
    var lastSent = null;
    var drv = window.VanItMaps ? VanItMaps.driver() : { plate: 'ABC 1234', route: 'lipa' };

    function paint(on) {
        banner.className = 'gps-banner ' + (on ? 'gps-on' : 'gps-off');
        bannerText.textContent = on ? 'GPS sharing: ON' : 'GPS sharing: OFF';

        statusBtn.className = 'status-btn ' + (on ? 'gps-on-btn' : 'gps-off-btn');
        statusBtn.textContent = on ? 'Status: Enabled' : 'Status: Disabled';
        statusBtn.setAttribute('aria-pressed', on);

        departure.hidden = !on;
    }

    function showSentAgo() {
        if (!lastSent) { sent.textContent = '---'; return; }
        var s = Math.round((Date.now() - lastSent) / 1000);
        sent.textContent = s + ' sec ago';
    }

    function onPosition(pos) {
        var la = pos.coords.latitude, lo = pos.coords.longitude;
        lat.textContent = la.toFixed(4);
        lng.textContent = lo.toFixed(4);
        lastSent = Date.now();
        showSentAgo();
        if (window.VanItMaps) VanItMaps.store.save(drv.plate, drv.route, la, lo);
    }

    function onError() {
        // Permission denied or no signal: switch sharing back OFF and say why.
        stop();
        paint(false);
        bannerText.textContent = 'GPS sharing: OFF (location not available)';
    }

    function start() {
        if (!navigator.geolocation) { onError(); return; }
        paint(true);
        watchId = navigator.geolocation.watchPosition(onPosition, onError,
            { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
    }

    function stop() {
        if (watchId !== null) navigator.geolocation.clearWatch(watchId);
        watchId = null;
        lastSent = null;
        lat.textContent = lng.textContent = '---';
        showSentAgo();
        if (window.VanItMaps) VanItMaps.store.remove(drv.plate);
    }

    statusBtn.addEventListener('click', function () {
        if (statusBtn.getAttribute('aria-pressed') === 'true') { stop(); paint(false); }
        else { start(); }
    });

    setInterval(showSentAgo, 1000);
})();
