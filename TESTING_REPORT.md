# RoadRescue AI — source audit and testing report

**Repository:** https://github.com/snehaprajapat6677-prog/roadrescue-ai  
**Branch reviewed:** main  
**Scope:** Repository files and source-level checks  
**Status:** Static checks completed; end-to-end verification remains pending.

## Summary

The repository contains a static HTML/CSS/JavaScript prototype. The reviewed feature code covers emergency phone links, a crash-alert message builder, browser/manual location selection, WhatsApp/share/clipboard paths, an elapsed-time timer, a Leaflet map and an OpenStreetMap Overpass hospital search.

The project does not contain a backend, ambulance dispatch integration, automatic crash detection or live ambulance tracking. Those capabilities must not be claimed in the demo or submission.

## Checks completed

| Check | Result | Notes |
|---|---|---|
| JavaScript syntax | PASS | `node --check` completed without syntax errors on the reviewed app script. |
| HTML/JS element IDs | PASS | All directly referenced element IDs were present; no duplicate IDs were found in the reviewed HTML. |
| Local asset paths in the GitHub root layout | PASS | The root-level `index.html` references root-level `styles.css` and `app.js`. |
| Source feature/limitation review | PASS | README claims were aligned with the code; no backend or dispatch capability is present. |

## Not yet verified

These require a real browser/device and network access; they are not marked as passed:

- Visual rendering and responsive behaviour on Android, iOS and desktop browsers.
- Leaflet CDN availability, OpenStreetMap tile rendering and map interactions.
- Browser geolocation when permission is granted, denied, unavailable or times out.
- Manual coordinate validation in the live browser.
- Native Web Share behaviour and clipboard fallback on supported devices.
- WhatsApp deep-link behaviour on mobile.
- Timer behaviour over longer periods and when the browser tab is backgrounded.
- Live Overpass API response, empty results, rate limiting and network failure.
- Actual emergency phone-link behaviour. Do not place test emergency calls.

## Known operational limitations

1. Hospital search depends on public OpenStreetMap/Overpass data. Coverage, phone fields, freshness and service availability are not guaranteed.
2. The hospital list is based on mapped `amenity=hospital` objects within 10 km; it is not a complete medical directory and does not confirm emergency department capacity.
3. Distances shown are approximate straight-line distances, not driving distances or travel times.
4. Geolocation generally requires user permission and a secure browser context (HTTPS or localhost).
5. The timer begins only when the user presses Start. It does not detect crash time or define a clinical treatment window.
6. The first-aid checklist is general bystander information and is not a substitute for emergency operator instructions or professional medical care.

## Before hackathon submission

- Open the deployed site on an Android phone and a desktop browser.
- Test the location permission flow and manual coordinates.
- Test message preview and sharing without sending real emergency messages.
- Confirm the map loads and test hospital lookup at a non-emergency sample location.
- Capture screenshots of successful flows and retain the actual device/browser/date details.
- Add only observed results here. Do not claim clinical validation, dispatch integration or reduced mortality without evidence.

**Safety note:** In India, call 112 for urgent emergency assistance. Do not delay contacting emergency services to operate this prototype.
