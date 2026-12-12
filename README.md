# Lift Log

A gym tracker that runs in the browser. It suggests your next weight with progressive overload.
Each person signs in with their own email, so every log is private and syncs across devices.

Hosting is free on **GitHub Pages**. Accounts and sync are free on **Firebase** (Google's free Spark plan, no credit card).

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app |
| `firebase-config.js` | Your Firebase keys go here (step 2) |
| `sw.js`, `manifest.webmanifest`, icons | Let the app open offline and be added to the home screen |
| `firestore.rules` | Security rules: each person can see only their own data (step 3) |
| `apps-script/Code.gs` | Optional: copies your log into a Google Sheet (see the sheet section below) |
| `original-index.html` | Your original version, for reference. You don't need to upload it. |

The app works before step 2 too. Without the Firebase keys, it saves on the device only.

---

## 1. Put it on GitHub Pages

1. Go to github.com and create a **new public repository**, for example `lift-log`.
2. Click **Add file → Upload files**, drag in every file from this folder, then click **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and click **Save**.
4. After about a minute, the site is live at `https://YOUR-USERNAME.github.io/lift-log/`.

## 2. Create the Firebase project (for accounts and sync)

1. Go to <https://console.firebase.google.com> and click **Create a project**. Any name works. You can turn Google Analytics off.
2. In the left menu, open **Build → Authentication → Get started**. Under **Sign-in method**, enable **Email/Password** and click Save.
3. Still in Authentication, open **Settings → Authorized domains**, click **Add domain**, and add `YOUR-USERNAME.github.io`.
4. Open **Build → Firestore Database → Create database**. Pick a location near you and start in **production mode**.
5. Click the gear icon, then **Project settings**. Under **Your apps**, click the web icon `</>`, give it a nickname, and click **Register app** (you don't need Firebase Hosting).
6. Firebase shows a `firebaseConfig` block. Copy `apiKey`, `authDomain`, `projectId` and `appId` into `firebase-config.js`, then upload that file to your repo again.

These keys are fine to have in a public repo. They only identify your project. The rules in step 3 are what protect the data.

## 3. Lock down the data

In **Firestore Database → Rules**, replace everything with the contents of `firestore.rules` and click **Publish**.

This rule means a signed-in person can read and write only `users/<their-id>`. You and your friend can't see or overwrite each other's logs.

## 4. Use it

* Open the site, tap **Create account**, and enter your email and a password. Use the same login on your phone, laptop and other devices.
* Send your friend the link. They create their own account and get their own plan, settings and history.
* **On iPhone**, open the site in Safari, tap **Share → Add to Home Screen**. **On Android**, open it in Chrome, tap **⋮ → Add to Home screen / Install app**. It then opens like a normal app.
* It works offline at the gym. Changes sync when you're back online.

### Bringing over your old data

* If you used the old version in the same browser, the first sign-in shows a **"Workouts found on this device → Import them"** card.
* If you used the old GitHub sync, download `lift-log-data.json` from that repo, then use **Settings → Import backup**.
* **Settings → Export backup** saves a JSON copy whenever you want one.

### Optional: only let specific people use it

Anyone who finds the link can create an account. They still see only their own data. To limit the app to certain people, change both `allow` lines in the rules to:

```
allow read, write: if request.auth != null && request.auth.uid == uid
                   && request.auth.token.email in ['you@example.com', 'friend@example.com'];
```

## Optional: copy every workout to a Google Sheet

Lift Log can keep a Google Sheet in your Drive up to date with your whole log: one tab of workouts, one of exercises (weight, reps per set, volume) and one of weigh-ins. Edits and deletes in the app show up in the sheet too. This is handy for your own charts, or for giving an assistant read access to your training.

1. Open the Google Sheet you want to use, signed in to the same Google account that owns it.
2. Open **Extensions → Apps Script**. Delete the code that's there, paste in everything from `apps-script/Code.gs`, and click **Save**.
3. Click **Deploy → New deployment**. Click the gear next to *Select type* and choose **Web app**. Set *Execute as* to **Me** and *Who has access* to **Anyone**, then click **Deploy**.
4. Google asks you to authorize the script. Pick your account. If it says Google hasn't verified the app, that's because it's your own script: click **Advanced**, then **Go to … (unsafe)**, then **Allow**. The script can only edit the sheet it's attached to.
5. Copy the **Web app URL**. It starts with `https://script.google.com/macros/s/` and ends with `/exec`.
6. In Lift Log, open **Settings → Google Sheet sync**, paste the link and tap **Save link**. Your whole log is sent right away, and again a few seconds after every change.

The link is saved in your own account settings, not in this repo, so it stays private. Anyone who has the link could send data to the sheet, so don't post it anywhere. Each person sets up their own sheet; a friend using the app won't send anything to yours.

Lift Log rewrites the Workouts, Exercises and Body weight tabs on every sync, so put your own notes or charts on a separate tab. If you change `Code.gs` later, use **Deploy → Manage deployments → Edit → Version: New version** so the link stays the same.

## Updating the app later

Edit `index.html`, upload it to the repo again, and wait about a minute. Pages refreshes automatically. If a phone still shows the old version, close the app fully and reopen it.

## Free-tier limits

Firebase's free plan allows 50,000 reads and 20,000 writes per day, plus 1 GB of storage. A few people logging workouts use a tiny fraction of that.
