const STORAGE_KEY = "gangadhar_bcs504l_diary_v1";

const DEFAULT_ENTRIES = [
  {
    id: crypto.randomUUID(),
    week: 1,
    date: "2026-09-07",
    topic: "Environment Setup & Git Basics",
    hours: 18,
    status: "Completed",
    tools: "VS Code, Git, GitHub",
    pos: ["PO5", "PO9"],
    notes: "Configured VS Code workspace, initialized local repository, and practiced branching and commits."
  },
  {
    id: crypto.randomUUID(),
    week: 2,
    date: "2026-09-14",
    topic: "Charcoal & Teal Design System",
    hours: 20,
    status: "Completed",
    tools: "HTML5, CSS3, Flexbox, Grid",
    pos: ["PO1", "PO3"],
    notes: "Built responsive multi-page layouts using reusable CSS custom properties and accessible contrast."
  },
  {
    id: crypto.randomUUID(),
    week: 3,
    date: "2026-09-21",
    topic: "Interactive Diary Manager (localStorage)",
    hours: 22,
    status: "In Progress",
    tools: "JavaScript, DOM, localStorage",
    pos: ["PO3", "PO5", "PO12"],
    notes: "Implementing CRUD operations, progress tracking, PO tagging, and JSON/CSV export features."
  }
];

let entries = loadEntries();

const form = document.getElementById("diaryForm");
const formTitle = document.getElementById("formTitle");
const entryIdInput = document.getElementById("entryId");
const weekInput = document.getElementById("week");
const dateInput = document.getElementById("date");
const topicInput = document.getElementById("topic");
const hoursInput = document.getElementById("hours");
const statusInput = document.getElementById("status");
const toolsInput = document.getElementById("tools");
const notesInput = document.getElementById("notes");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const clearAllBtn = document.getElementById("clearAllBtn");
const saveBtn = document.getElementById("saveBtn");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const entriesContainer = document.getElementById("entriesContainer");
const exportJsonBtn = document.getElementById("exportJsonBtn");
const exportCsvBtn = document.getElementById("exportCsvBtn");

function loadEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ENTRIES));
      return [...DEFAULT_ENTRIES];
    }
    return JSON.parse(raw);
  } catch {
    return [...DEFAULT_ENTRIES];
  }
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function getSelectedPOs() {
  return Array.from(document.querySelectorAll("#poCheckboxes input:checked")).map(cb => cb.value);
}

function setSelectedPOs(pos = []) {
  document.querySelectorAll("#poCheckboxes input").forEach(cb => {
    cb.checked = pos.includes(cb.value);
  });
}

function resetForm() {
  form.reset();
  entryIdInput.value = "";
  setSelectedPOs([]);
  formTitle.textContent = "Add Weekly Entry";
  saveBtn.textContent = "Save Entry";
  cancelEditBtn.style.display = "none";
}

function updateStats() {
  const uniqueWeeks = new Set(entries.map(e => Number(e.week))).size;
  const totalHours = entries.reduce((sum, e) => sum + Number(e.hours || 0), 0);
  const completedCount = entries.filter(e => e.status === "Completed").length;
  const percent = Math.min(100, Math.round((uniqueWeeks / 15) * 100));

  document.getElementById("totalEntries").textContent = uniqueWeeks;
  document.getElementById("totalHours").textContent = totalHours;
  document.getElementById("completedCount").textContent = completedCount;
  document.getElementById("progressPercent").textContent = `${percent}%`;
  document.getElementById("progressLabel").textContent = `${uniqueWeeks} / 15 Weeks`;
  document.getElementById("progressBar").style.width = `${percent}%`;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderEntries() {
  const query = searchInput.value.trim().toLowerCase();
  const statusVal = statusFilter.value;

  const filtered = [...entries]
    .sort((a, b) => Number(a.week) - Number(b.week))
    .filter(e => {
      const matchesStatus = statusVal === "All" || e.status === statusVal;
      const haystack = `${e.topic} ${e.tools} ${e.notes} ${(e.pos || []).join(" ")} week ${e.week}`.toLowerCase();
      return matchesStatus && haystack.includes(query);
    });

  if (filtered.length === 0) {
    entriesContainer.innerHTML = `<div class="empty-state">No diary entries match your filter. Add a new weekly log on the left.</div>`;
    return;
  }

  entriesContainer.innerHTML = filtered.map(entry => {
    const statusClass =
      entry.status === "Completed"
        ? "badge-completed"
        : entry.status === "In Progress"
        ? "badge-in-progress"
        : "badge-planned";

    const poBadges = (entry.pos || [])
      .map(po => `<span class="badge badge-po">${escapeHtml(po)}</span>`)
      .join("");

    return `
      <article class="entry-item">
        <div class="entry-top">
          <div class="entry-title">Week ${escapeHtml(entry.week)}: ${escapeHtml(entry.topic)}</div>
          <span class="badge ${statusClass}">${escapeHtml(entry.status)}</span>
        </div>
        <div class="entry-meta">
          Date: ${escapeHtml(entry.date)} • Hours: ${escapeHtml(entry.hours)} hrs${entry.tools ? ` • Tools: ${escapeHtml(entry.tools)}` : ""}
        </div>
        <p class="entry-notes">${escapeHtml(entry.notes)}</p>
        ${poBadges ? `<div class="badge-row">${poBadges}</div>` : ""}
        <div class="entry-actions">
          <button class="btn btn-secondary btn-sm" onclick="editEntry('${entry.id}')">Edit</button>
          <button class="btn btn-danger-outline btn-sm" onclick="deleteEntry('${entry.id}')">Delete</button>
        </div>
      </article>
    `;
  }).join("");
}

window.editEntry = function(id) {
  const entry = entries.find(e => e.id === id);
  if (!entry) return;

  entryIdInput.value = entry.id;
  weekInput.value = entry.week;
  dateInput.value = entry.date;
  topicInput.value = entry.topic;
  hoursInput.value = entry.hours;
  statusInput.value = entry.status;
  toolsInput.value = entry.tools || "";
  notesInput.value = entry.notes;
  setSelectedPOs(entry.pos || []);

  formTitle.textContent = `Edit Week ${entry.week} Entry`;
  saveBtn.textContent = "Update Entry";
  cancelEditBtn.style.display = "inline-block";
  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.deleteEntry = function(id) {
  if (!confirm("Delete this diary entry?")) return;
  entries = entries.filter(e => e.id !== id);
  saveEntries();
  updateStats();
  renderEntries();
};

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const payload = {
    id: entryIdInput.value || crypto.randomUUID(),
    week: Number(weekInput.value),
    date: dateInput.value,
    topic: topicInput.value.trim(),
    hours: Number(hoursInput.value),
    status: statusInput.value,
    tools: toolsInput.value.trim(),
    pos: getSelectedPOs(),
    notes: notesInput.value.trim()
  };

  if (entryIdInput.value) {
    entries = entries.map(e => (e.id === payload.id ? payload : e));
  } else {
    entries.push(payload);
  }

  saveEntries();
  updateStats();
  renderEntries();
  resetForm();
});

cancelEditBtn.addEventListener("click", resetForm);

clearAllBtn.addEventListener("click", () => {
  if (!confirm("Clear all saved diary entries?")) return;
  entries = [];
  saveEntries();
  updateStats();
  renderEntries();
  resetForm();
});

searchInput.addEventListener("input", renderEntries);
statusFilter.addEventListener("change", renderEntries);

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

exportJsonBtn.addEventListener("click", () => {
  downloadFile(JSON.stringify(entries, null, 2), "gangadhar-internship-diary.json", "application/json");
});

exportCsvBtn.addEventListener("click", () => {
  const headers = ["Week", "Date", "Topic", "Hours", "Status", "Tools", "POs", "Notes"];
  const rows = entries.map(e => [
    e.week,
    e.date,
    e.topic,
    e.hours,
    e.status,
    e.tools || "",
    (e.pos || []).join(" "),
    e.notes
  ].map(val => `"${String(val).replace(/"/g, '""')}"`).join(","));

  const csv = [headers.join(","), ...rows].join("\n");
  downloadFile(csv, "gangadhar-internship-diary.csv", "text/csv;charset=utf-8;");
});

updateStats();
renderEntries();