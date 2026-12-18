# Electronics CMS

A responsive vanilla JavaScript CMS for a Firebase Realtime Database electronics catalog.

## Firebase setup

1. Create a Firebase project.
2. Enable **Authentication > Sign-in method > Email/Password**.
3. Create at least one user in **Authentication > Users**.
4. Create a Realtime Database.
5. In Firebase project settings, add a Web app and copy its configuration into `js/firebase-config.js`.
6. Use these database rules for public catalog reads and authenticated CMS writes:

```json
{
  "rules": {
    "brands": {
      ".read": true,
      ".write": "auth != null"
    },
    "devices": {
      ".read": true,
      ".write": "auth != null"
    }
  }
}
```

## Run locally

Because the app uses JavaScript modules, serve the folder through a local web server, for example:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## GitHub Pages

Push this folder to a GitHub repository, enable Pages in repository settings, and select the main branch/root folder. Authorized domains must include the GitHub Pages domain under Firebase **Authentication > Settings > Authorized domains**.

## Database structure

```text
brands/
  <firebase-key>/
    name: "Apple"
    picture: "https://..."
    url: "https://www.apple.com"

devices/
  <firebase-key>/
    name: "iPhone 15 Pro"
    brand_id: "<firebase brand key>"
    releaseYear: "2023"
    picture: "https://..."
    url: "https://www.apple.com/iphone"
```

Image fields accept direct image URLs. No Firebase Storage or upload button is used.
