// Copy this file to config.js and put your own Google Maps API key in it.
// config.js is ignored by git, so the key is not committed.
//
// Google Cloud Console setup:
//   1. Create/select a project and enable billing.
//   2. Enable "Maps JavaScript API" and "Routes API".
//   3. Create an API key, then restrict it:
//        - Application restriction: HTTP referrers (your site / localhost)
//        - API restriction: Maps JavaScript API + Routes API
window.VANIT_CONFIG = {
    GOOGLE_MAPS_API_KEY: 'YOUR_GOOGLE_MAPS_API_KEY',
    // "DEMO_MAP_ID" works for development. Create your own Map ID in Google Cloud for production.
    MAP_ID: 'DEMO_MAP_ID'
};
