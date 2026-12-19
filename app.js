// ---- Config: edit these ----
const CONFIG = {
  // Competition end date (ISO). Default: 14 days from first load.
  endsAt: new Date(Date.now() + 14 * 864e5 - 3600e3 * 19).toISOString(),
  updateEveryHours: 12,
  pageSize: 10,
};

// Placeholder traders — replace with real API data.
const NAMES = ["Arjun Mehta","Kavya Rao","Rohan Iyer","Neha Kapoor","Sameer Joshi","Aditi","Rahul Verma","Isha","Karthik N","Priya Shah",
  "Vikram Singh","Ananya","Dev Patel","Meera Pillai","Nikhil","Sana Khan","Aarav Gupta","Tanvi","Harsh Malhotra","Riya Das",
  "Manish","Pooja Nair","Siddharth","Kiran Reddy","Yash","Divya","Aman Bhatia","Sneha","Varun","Ritika","Gaurav","Nisha",
  "Abhishek","Shreya","Kunal","Megha","Pranav","Simran","Akash","Lavanya","Tarun","Zoya","Omkar","Bhavna","Rakesh","Jaya",
  "Mohit","Swati","Chirag","Payal"];
const COLORS = ["#14b8a6","#3b82f6","#ef4444","#f59e0b","#a855f7","#22c55e","#ec4899","#6366f1","#f97316","#06b6d4"];

// Prize table: 1:2000, 2:1200, 3:1000, 4:500, 5:400, 6-7:300, 8:225, 9-10:200, 11..45: 190 down by 5
function prizeFor(rank) {
  const fixed = { 1: 2000, 2: 1200, 3: 1000, 4: 500, 5: 400, 6: 300, 7: 300, 8: 225, 9: 200, 10: 200 };
  if (fixed[rank]) return fixed[rank];
  if (rank >= 11 && rank <= 45) return 190 - (rank - 11) * 5;
  return 0;
}

let roi = 780;
const traders = NAMES.map((name, i) => {
  roi = i === 0 ? roi : roi * (0.72 + ((i * 37) % 20) / 100);
  return { rank: i + 1, name, roi: +roi.toFixed(2), prize: prizeFor(i + 1), color: COLORS[i % COLORS.length] };
});

const $ = (s) => document.querySelector(s);
const fmt = (n) => "$" + n.toLocaleString("en-US");
const pad = (n) => String(n).padStart(2, "0");

// Top 3
$("#top3").innerHTML = traders.slice(0, 3).map((t) => `<li><b>${t.rank}</b>${t.name}</li>`).join("");

// Countdown
const end = new Date(CONFIG.endsAt).getTime();
function tick() {
  let d = Math.max(0, end - Date.now()) / 1000;
  const v = { d: Math.floor(d / 86400), h: Math.floor((d % 86400) / 3600), m: Math.floor((d % 3600) / 60), s: Math.floor(d % 60) };
  document.querySelectorAll(".cd-num").forEach((el) => (el.textContent = pad(v[el.dataset.u])));
  // Next leaderboard update (fixed 12h slots)
  const slot = CONFIG.updateEveryHours * 3600e3;
  const now = Date.now();
  const next = Math.ceil(now / slot) * slot;
  const r = (next - now) / 1000;
  $("#nextUpdate").textContent = `${Math.floor(r / 3600)}h ${pad(Math.floor((r % 3600) / 60))}m ${pad(Math.floor(r % 60))}s`;
  $("#lastUpdated").textContent = "Last updated " + new Date(next - slot).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
}
tick();
setInterval(tick, 1000);

// Leaderboard
let page = 1, query = "";
function render() {
  const list = traders.filter((t) => t.name.toLowerCase().includes(query));
  const pages = Math.max(1, Math.ceil(list.length / CONFIG.pageSize));
  page = Math.min(page, pages);
  const slice = list.slice((page - 1) * CONFIG.pageSize, page * CONFIG.pageSize);
  $("#rows").innerHTML = slice.length
    ? slice.map((t) => `
      <div class="row item ${t.rank <= 3 ? "p" + t.rank : ""}">
        <span><span class="rank">${t.rank}</span></span>
        <span class="trader"><span class="avatar" style="background:${t.color}">${t.name[0]}</span>${t.name}</span>
        <span class="r roi">+${t.roi.toFixed(2)}%</span>
        <span class="r">${t.prize ? `<span class="prize-badge">${fmt(t.prize)}</span>` : '<span class="muted">—</span>'}</span>
      </div>`).join("")
    : '<div class="empty">No trader found.</div>';
  $("#pager").innerHTML = Array.from({ length: pages }, (_, i) => `<button class="${i + 1 === page ? "on" : ""}" data-p="${i + 1}">${i + 1}</button>`).join("");
}
$("#search").addEventListener("input", (e) => { query = e.target.value.trim().toLowerCase(); page = 1; render(); });
$("#pager").addEventListener("click", (e) => { if (e.target.dataset.p) { page = +e.target.dataset.p; render(); } });
render();

// Prize grid (4th–45th, grouping equal ranges)
const ord = (n) => n + (["th","st","nd","rd"][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)] || "th");
const groups = [];
for (let r = 4; r <= 45; r++) {
  const last = groups[groups.length - 1];
  if (last && last.amt === prizeFor(r)) last.to = r; else groups.push({ from: r, to: r, amt: prizeFor(r) });
}
$("#prizeGrid").innerHTML = groups.map((g) =>
  `<div><span><b>${g.from === g.to ? ord(g.from) : ord(g.from) + " – " + ord(g.to)}</b> place</span><b>${fmt(g.amt)}</b></div>`).join("");

// Candlestick backdrop
(function candles() {
  const svg = $("#candles");
  if (!svg) return;
  let y = 330, out = "", pts = [];
  for (let i = 0; i < 44; i++) {
    const o = y, c = y - (Math.sin(i * 1.3) * 26 + 7 + (i % 3) * 3);
    const hi = Math.min(o, c) - 14, lo = Math.max(o, c) + 14, x = i * 20 + 8;
    const up = c < o, col = up ? "#22D3EE" : "#0B5564";
    out += `<line x1="${x + 4}" x2="${x + 4}" y1="${hi}" y2="${lo}" stroke="${col}" stroke-width="1.4"/><rect x="${x}" y="${Math.min(o, c)}" width="8" height="${Math.abs(o - c) || 2}" fill="${col}" rx="1"/>`;
    pts.push(`${x + 4},${(o + c) / 2 + 26}`);
    y = c;
  }
  out += `<polyline points="${pts.join(" ")}" fill="none" stroke="#7DEBFA" stroke-width="1.6" opacity=".55"/>`;
  svg.innerHTML = out;
})();

// Nav
window.addEventListener("scroll", () => $(".nav").classList.toggle("scrolled", scrollY > 40));
$("#menuBtn").addEventListener("click", () => $(".nav").classList.toggle("open"));

// Reveal on scroll
const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))), { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// Join modal
document.querySelectorAll("[data-join]").forEach((b) => b.addEventListener("click", () => ($("#modal").hidden = false)));
$("#modalClose").addEventListener("click", () => ($("#modal").hidden = true));
$("#modal").addEventListener("click", (e) => e.target.id === "modal" && ($("#modal").hidden = true));
document.addEventListener("keydown", (e) => e.key === "Escape" && ($("#modal").hidden = true));
