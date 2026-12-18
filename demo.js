// Sample data for the public demo. Runs before app.js and only fills the browser's
// demo storage when it is empty, so visitors land in the app with realistic progress.
// Add ?reset=1 to the address to start the demo again from the sample data.
(function () {
  var KEY = "glam-academy-demo", VERSION = "1";
  var params = new URLSearchParams(location.search);
  if (params.get("reset") === "1" || localStorage.getItem(KEY + "-version") !== VERSION) {
    [KEY, KEY + "-chat", "glam-demo-person", "glam-chat-seen-kato", "glam-chat-seen-olenka"].forEach(function (k) { localStorage.removeItem(k); });
  }
  if (localStorage.getItem(KEY)) return;

  function daysAgo(n) { var d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); }
  function row(status, hours, extra) {
    var r = { status: status, hours_spent: hours, quiz_score: null, quiz_attempts: 0, note: "", rating: null, started_on: null, completed_on: null };
    for (var k in extra) r[k] = extra[k];
    return r;
  }
  var progress = {
    "kato|F03": row("done", 0.5, { quiz_score: 100, quiz_attempts: 1, rating: 5, started_on: daysAgo(20), completed_on: daysAgo(20) }),
    "kato|B01": row("done", 3, { rating: 4, note: "Practised a discovery interview on a coffee shop owner.", started_on: daysAgo(18), completed_on: daysAgo(16) }),
    "kato|B04": row("done", 2, { quiz_score: 75, quiz_attempts: 2, started_on: daysAgo(15), completed_on: daysAgo(14) }),
    "kato|B05": row("done", 4, { rating: 5, started_on: daysAgo(13), completed_on: daysAgo(10) }),
    "kato|B06": row("done", 2, { started_on: daysAgo(9), completed_on: daysAgo(8) }),
    "kato|M01": row("done", 0.5, { quiz_score: 100, quiz_attempts: 1, started_on: daysAgo(7), completed_on: daysAgo(7) }),
    "kato|M03": row("done", 1, { started_on: daysAgo(6), completed_on: daysAgo(6) }),
    "kato|B07": row("in_progress", 2, { started_on: daysAgo(3), note: "Mapping payroll steps for a small legal firm." }),
    "olenka|F10": row("done", 7, { rating: 5, started_on: daysAgo(19), completed_on: daysAgo(12) }),
    "olenka|F04": row("done", 4, { started_on: daysAgo(11), completed_on: daysAgo(8) }),
    "olenka|F06": row("done", 2, { rating: 4, started_on: daysAgo(7), completed_on: daysAgo(6) }),
    "olenka|F05": row("in_progress", 1.5, { quiz_score: 50, quiz_attempts: 1, started_on: daysAgo(4) })
  };
  var hours = [], plan = [["kato", "F03", 20, 0.5], ["kato", "B01", 18, 1.5], ["kato", "B01", 16, 1.5], ["kato", "B04", 14, 2], ["kato", "B05", 12, 2], ["kato", "B05", 10, 2],
    ["kato", "B06", 8, 2], ["kato", "M01", 7, 0.5], ["kato", "M03", 6, 1], ["kato", "B07", 3, 1], ["kato", "B07", 1, 0.5], ["kato", "B07", 0, 0.5],
    ["olenka", "F10", 19, 2], ["olenka", "F10", 15, 3], ["olenka", "F10", 12, 2], ["olenka", "F04", 10, 2], ["olenka", "F04", 8, 2], ["olenka", "F06", 6, 2], ["olenka", "F05", 4, 1], ["olenka", "F05", 2, 1]];
  plan.forEach(function (h) { hours.push({ person: h[0], item_id: h[1], hours: h[3], logged_on: daysAgo(h[2]) }); });
  localStorage.setItem(KEY, JSON.stringify({ progress: progress, hours: hours, custom: [] }));

  function at(n, hh) { var d = new Date(); d.setDate(d.getDate() - n); d.setHours(hh, 15, 0, 0); return d.toISOString(); }
  localStorage.setItem(KEY + "-chat", JSON.stringify([
    { id: 1, person: "olenka", body: "Finished the Google learning path! Starting OpenAI foundations tonight ✨", created_at: at(6, 19) },
    { id: 2, person: "kato", body: "Yay! I'm on the process mapping exercise. Want to practise a discovery interview on Saturday?", created_at: at(5, 20) },
    { id: 3, person: "olenka", body: "Yes please 💖", created_at: at(5, 21) }
  ]));
  localStorage.setItem(KEY + "-version", VERSION);
  if (!localStorage.getItem("glam-demo-person")) localStorage.setItem("glam-demo-person", "kato");
})();
