# sanctum-tracker
## Install on Android

Open the GitHub Pages site in Chrome and tap **Install app** in the tracker.
If Chrome does not offer an in-app prompt, use its three-dot menu: **Add to
Home screen** → **Install** (or **Install app** directly).

The manifest and service worker use relative paths so they work under the
GitHub Pages project path. The worker only caches the app shell for offline
opening. It does not cache or queue workout data, GitHub sync requests, or
changes made offline.
