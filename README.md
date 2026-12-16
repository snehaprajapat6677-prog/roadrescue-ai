# 🚑 RoadRescue AI
### Emergency support for the first minutes after a road crash

**Tagline:** Detect the emergency. Share the location. Connect to help.

RoadRescue AI is a lightweight, mobile-friendly web prototype designed to help a bystander or first responder take a few practical steps after a road crash: call emergency services, communicate the incident location, track elapsed time, review a basic first-aid checklist, and look for nearby hospitals listed in OpenStreetMap.

> **Important:** RoadRescue AI is a prototype support tool. It does not dispatch an ambulance, detect crashes automatically, replace emergency services, or provide professional medical advice. In India, call **112** for urgent emergency assistance and follow the operator's instructions.

---

## ✨ What it does

| Feature | What it does |
|---|---|
| Emergency calling | Provides one-tap phone links for 112, 108, 100 and 1033. Availability of local numbers can vary; use 112 if unsure. |
| Crash alert message | Builds a shareable message with the number of injured people, nearest landmark, map location and elapsed time. |
| Location sharing | Uses browser geolocation (with permission), manual coordinates, or a point selected on the map. |
| Nearby hospitals | Searches OpenStreetMap/Overpass for mapped hospitals within 10 km, sorts results by approximate straight-line distance, and provides map directions. |
| Golden-hour elapsed timer | Tracks time elapsed from when the user starts the timer. It is not a medical deadline or treatment recommendation. |
| First-aid checklist | Shows general bystander reminders. Always follow the emergency operator's instructions. |

## 🧭 How to use

1. Open the website on a phone or computer with an internet connection.
2. If there is an emergency, call **112** first.
3. Enter the approximate number of injured people and a nearby landmark.
4. Allow location access, enter coordinates manually, or tap the map to set a point.
5. Share the generated crash-alert message using the device share sheet, clipboard fallback, or WhatsApp.
6. Use **Find near me** to search mapped hospitals around the selected location.
7. Start the elapsed timer if you want to record how much time has passed.

Do not delay calling emergency services to use this website.

## 🛠️ Technology

- HTML5
- CSS3 (responsive layout)
- Vanilla JavaScript
- [Leaflet 1.9.4](https://leafletjs.com/) for the interactive map
- [OpenStreetMap](https://www.openstreetmap.org/) map tiles and hospital data via the [Overpass API](https://overpass-api.de/)
- Browser Geolocation API
- Web Share API and Clipboard API when supported

There is no custom backend, database, account system, or API key in this prototype. The app does not upload or store crash details on a RoadRescue AI server. Location is used in the browser to create the message and search for nearby map data.

## ▶️ Run locally

This is a static website; no build step or package installation is required.

1. Download or clone this repository.
2. Open `index.html` in a modern browser, or serve the folder with a local static server.
3. For browser geolocation, use HTTPS or localhost and grant location permission.

Example using Python (if installed):

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## 📁 Project structure

```text
roadrescue-ai/
├── index.html
├── styles.css
├── app.js
└── README.md
```

## 🔐 Privacy and safety

- The prototype has no project-owned backend and does not send form data to a RoadRescue AI server.
- Location access is requested only after the user chooses the location action; users can also enter coordinates or select a map point.
- When the user searches for hospitals, the selected coordinates are sent to the public Overpass service to query OpenStreetMap data.
- Map tiles are loaded from OpenStreetMap and third-party libraries are loaded from public CDNs.
- Do not enter unnecessary personal or sensitive information in the alert.
- Hospital records, names and phone numbers in OpenStreetMap may be missing, incomplete or outdated. Verify details independently where possible.

## ⚠️ Limitations

- No automatic crash detection.
- No live ambulance tracking, ambulance dispatch, or direct integration with ERSS/112.
- No guarantee that every nearby hospital appears in OpenStreetMap.
- Hospital search depends on internet access and the availability/rate limits of the public Overpass service.
- Geolocation depends on browser support, permission and a secure context (HTTPS or localhost).
- The timer only measures elapsed time after the user starts it; it does not determine a clinical "golden hour".
- The checklist is general information, not clinically validated medical guidance.

## 🧪 Testing status

This repository has passed a source-level review and a JavaScript syntax check (`node --check`). The HTML-to-JavaScript element ID references were checked, with no missing or duplicate IDs found in the reviewed source. **Full browser, real-device, geolocation-permission, map-tile and live Overpass end-to-end testing has not yet been completed.** Do not interpret the presence of a feature as proof that it has been tested in every browser or location. See [TESTING_REPORT.md](TESTING_REPORT.md) for the current audit.

Before a public demo or hackathon submission, test at minimum:
- Emergency call links on a phone (without placing unintended calls).
- Location permission granted, denied and unavailable.
- Manual coordinate validation and map point selection.
- Message preview, share sheet, clipboard fallback and WhatsApp link.
- Timer start/reset and elapsed-time display.
- Hospital search success, empty results, slow response and API failure.
- Mobile layout and browser console errors.

Record actual test device, browser, date and result before changing this section to "passed".

## 💸 Prototype cost

The source code uses free/open-source front-end libraries and public map services and requires no paid API key. This does **not** guarantee production hosting or third-party service availability/cost; public map and Overpass services have their own usage policies and capacity limits.

## 🗺️ Data and attribution

- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
- Map rendering by [Leaflet](https://leafletjs.com/).
- Hospital search uses the public [Overpass API](https://overpass-api.de/).

## 👩‍💻 Project status

RoadRescue AI is an early-stage prototype built for the **Emergency Care that Saves Crash Victims** problem area. It is intended to make a bystander's first actions easier to organise—not to replace emergency responders, dispatch systems or medical professionals.

## 📣 Project one-liner

**RoadRescue AI helps road-crash bystanders call for help, share a location-aware incident message, track elapsed time and find nearby mapped hospitals from one mobile-friendly page.**
