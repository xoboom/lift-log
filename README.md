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
| `anthropic-sdk.js` | Anthropic's official JavaScript library, used by the AI coach. Only loads when someone uses the coach |
| `firestore.rules` | Security rules: each person can see only their own data (step 3) |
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

## Running mode

Tap the **Workout** title at the top of the first tab and pick **Running**. The tabs switch to Today, Runs, Plan, Coach and Settings; tap the **Running** title to switch back. The app remembers the choice on each device.

- **Set up a race:** distance, date and an optional goal time, your run days and your leg days. The app builds a plan week by week from now to race day.
- **Bring in recent runs** so the plan starts at the right level: in Runs, tap *Import from Strava / CSV*. From Strava, request your archive (strava.com → Settings → My Account → Download or Delete Your Account → Request your archive) and import the `activities.csv` from the zip. Any CSV with date, distance and time columns works too, or add runs by hand.
- **Daily use:** Today shows the run, distance and pace range. Tap *Log it done* and enter distance, time and how it felt (1–10).
- **How the plan works:** about 80% easy running and one harder session a week, weekly miles up by at most about 10%, a cutback every 4th week, the long run building toward 10–12 miles for a half marathon, and a 2-week taper. Long runs and hard sessions stay off the day before leg day. Each finished week sets up the next one: missed runs or very hard ratings hold it or ease it back, and missed miles are never added back.

Runs and the race plan are saved with your account (or on the device for guests) and are included in backups. The AI coach can see your runs and suggest plan changes, which you apply with a tap.

## AI coach (optional)

The **Coach** tab answers questions about your training using your plan, settings and last 8 weeks of workouts. It can also suggest plan changes, which show up as a card. Nothing changes until you tap **Apply**, and **Undo** puts the plan back.

Each person uses their own Anthropic API key, so there's nothing for you to set up or pay for on their behalf:

1. Go to <https://platform.claude.com> and sign up or log in. This is separate from a Claude.ai subscription.
2. Add credit under **Billing**. $5 lasts a long time, and you can set a monthly spend limit there too.
3. Create a key under **API keys**, open the Coach tab in Lift Log and paste it in.

Rough cost per question: Claude Opus 5.5 about 2¢ (the default), Sonnet 5.5 about 1¢, Haiku 5.5 well under 1¢. You can switch models in **Settings → AI Coach**.

The key is saved only in that browser on that device. It isn't stored in Firebase or sent anywhere except Anthropic, so it has to be entered once on each device. When you ask a question, your plan, settings and recent workouts are sent to Anthropic along with it.

## Updating the app later

Edit `index.html`, upload it to the repo again, and wait about a minute. Pages refreshes automatically. If a phone still shows the old version, close the app fully and reopen it.

## Free-tier limits

Firebase's free plan allows 50,000 reads and 20,000 writes per day, plus 1 GB of storage. A few people logging workouts use a tiny fraction of that.
