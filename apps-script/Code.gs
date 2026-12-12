/**
 * Lift Log -> Google Sheet sync.
 *
 * Paste this into the sheet's Apps Script editor (Extensions > Apps Script),
 * then deploy it as a web app (see README, "Copy workouts to a Google Sheet").
 *
 * Lift Log sends your whole log each time it changes, and this script rewrites
 * the Workouts, Exercises and Body weight tabs from it. Edits and deletes in the
 * app show up here too. Anything you type into these three tabs is replaced on
 * the next sync, so add your own notes or charts on a separate tab.
 */

var TABS = {
  workouts: {
    name: "Workouts",
    head: ["Date", "Time", "Workout", "Minutes", "Exercises", "Sets done", "Sets planned", "Total reps", "Volume", "Workout ID"],
    formats: { 1: "ddd mmm d, yyyy", 2: "h:mm am/pm" }
  },
  exercises: {
    name: "Exercises",
    head: ["Date", "Workout", "Exercise", "Muscle", "Weight", "Unit", "Per dumbbell", "Target reps", "Reps per set", "Sets done", "Sets planned", "Total reps", "Volume", "New best", "Workout ID"],
    formats: { 1: "ddd mmm d, yyyy", 9: "@" }
  },
  bodyweight: {
    name: "Body weight",
    head: ["Date", "Weight", "Unit"],
    formats: { 1: "ddd mmm d, yyyy" }
  }
};

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var p = JSON.parse(e && e.postData ? e.postData.contents : "null");
    if (!p || p.app !== "lift-log" || !Array.isArray(p.log)) return reply({ ok: false, error: "Not a Lift Log sync" });

    var unit = p.unit === "kg" ? "kg" : "lb";
    var log = p.log.slice().sort(function (a, b) { return num(a.ts) - num(b.ts); });
    var wRows = [], xRows = [];

    log.forEach(function (w) {
      var when = new Date(num(w.ts));
      var ex = Array.isArray(w.ex) ? w.ex : [];
      var sDone = 0, sPlan = 0, reps = 0, vol = 0;
      ex.forEach(function (x) {
        var r = Array.isArray(x.reps) ? x.reps.map(num) : [];
        var total = num(x.total), weight = num(x.w), v = weight * total;
        sDone += num(x.done); sPlan += num(x.sets); reps += total; vol += v;
        xRows.push([when, txt(w.day), txt(x.n), txt(x.m), weight, unit, x.db ? "Yes" : "",
          num(x.t) || "", r.map(function (n) { return n || "-"; }).join(", "), num(x.done), num(x.sets), total, v,
          x.pr ? "Yes" : "", txt(w.id)]);
      });
      wRows.push([when, when, txt(w.day), w.dur ? Math.round(num(w.dur) / 60) : "", ex.length, sDone, sPlan, reps, vol, txt(w.id)]);
    });

    var bRows = (Array.isArray(p.bw) ? p.bw : []).map(function (b) { return [new Date(num(b.ts)), num(b.w), unit]; });

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    write(ss, TABS.workouts, wRows);
    write(ss, TABS.exercises, xRows);
    write(ss, TABS.bodyweight, bRows);
    return reply({ ok: true, workouts: wRows.length, exercises: xRows.length });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Opening the web app link in a browser shows this, so you can check the deployment works.
function doGet() {
  return reply({ ok: true, app: "Lift Log sheet sync", sheet: SpreadsheetApp.getActiveSpreadsheet().getName() });
}

function write(ss, tab, rows) {
  var sh = ss.getSheetByName(tab.name) || ss.insertSheet(tab.name);
  var cols = tab.head.length;
  sh.getRange(1, 1, 1, cols).setValues([tab.head]).setFontWeight("bold");
  sh.setFrozenRows(1);
  var last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, Math.max(cols, sh.getLastColumn())).clearContent();
  if (!rows.length) return;
  Object.keys(tab.formats).forEach(function (c) {
    sh.getRange(2, Number(c), rows.length, 1).setNumberFormat(tab.formats[c]);
  });
  sh.getRange(2, 1, rows.length, cols).setValues(rows);
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
function str(v) { return v == null ? "" : String(v); }
// Text that starts like a formula is kept as plain text.
function txt(v) { var s = str(v); return /^[=+\-@]/.test(s) ? "'" + s : s; }
