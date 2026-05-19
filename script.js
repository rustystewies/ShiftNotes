const STORAGE_KEY = "shiftnotes.reports.v1";

// These fields define both the form data shape and the report display order.
const NOTE_FIELDS = [
  { key: "eightySixed", label: "86'd items" },
  { key: "menuService", label: "Menu/service notes" },
  { key: "maintenance", label: "Maintenance notes" },
  { key: "prepProduct", label: "Prep/product shortages or changes" },
  { key: "guestReminders", label: "Guest-facing reminders" },
  { key: "handoff", label: "Shift handoff notes" }
];

// Read all saved reports from this browser.
function getReports() {
  try {
    const storedReports = localStorage.getItem(STORAGE_KEY);
    return storedReports ? JSON.parse(storedReports) : [];
  } catch (error) {
    console.error("Unable to read saved ShiftNotes reports.", error);
    return [];
  }
}

// Save the full report list back to this browser.
function saveReports(reports) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
}

function createReportId() {
  return `report-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Dates are stored as YYYY-MM-DD, then formatted for people on the report page.
function formatDate(dateValue) {
  if (!dateValue) return "No date";

  const [year, month, day] = dateValue.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(date);
}

function formatTimestamp(timestamp) {
  if (!timestamp) return "Created time unavailable";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(timestamp));
}

// Escape user-entered notes before inserting them into report HTML.
function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function downloadJsonFile(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function initializeFormPage() {
  const form = document.querySelector("#reportForm");
  const dateInput = document.querySelector("#reportDate");
  const confirmation = document.querySelector("#saveConfirmation");

  if (!form || !dateInput) return;

  dateInput.valueAsDate = new Date();

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(form);

    // Required fields are also marked in HTML; this keeps the data clean.
    const date = formData.get("date");
    const shift = formData.get("shift");
    const leadName = formData.get("leadName").trim();

    if (!date || !shift || !leadName) {
      form.reportValidity();
      return;
    }

    const report = {
      id: createReportId(),
      date,
      shift,
      leadName,
      notes: {
        eightySixed: formData.get("eightySixed").trim(),
        menuService: formData.get("menuService").trim(),
        maintenance: formData.get("maintenance").trim(),
        prepProduct: formData.get("prepProduct").trim(),
        guestReminders: formData.get("guestReminders").trim(),
        handoff: formData.get("handoff").trim()
      },
      createdAt: new Date().toISOString()
    };

    const reports = getReports();
    reports.push(report);
    saveReports(reports);

    form.reset();
    dateInput.valueAsDate = new Date();

    if (confirmation) {
      confirmation.hidden = false;
      window.setTimeout(() => {
        confirmation.hidden = true;
      }, 4500);
    }
  });
}

function renderReportsPage() {
  const reportsList = document.querySelector("#reportsList");
  const emptyState = document.querySelector("#emptyState");
  const reportCount = document.querySelector("#reportCount");
  const clearReportsButton = document.querySelector("#clearReportsButton");
  const exportReportsButton = document.querySelector("#exportReportsButton");
  const printReportsButton = document.querySelector("#printReportsButton");

  if (!reportsList || !emptyState || !reportCount || !clearReportsButton || !exportReportsButton || !printReportsButton) return;

  const reports = getReports().sort((a, b) => {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  reportsList.innerHTML = "";
  emptyState.hidden = reports.length > 0;
  clearReportsButton.hidden = reports.length === 0;
  exportReportsButton.disabled = reports.length === 0;
  printReportsButton.disabled = reports.length === 0;
  reportCount.textContent = reports.length === 1
    ? "1 saved report"
    : `${reports.length} saved reports`;

  reports.forEach((report) => {
    const article = document.createElement("article");
    article.className = "report-card";
    article.dataset.reportId = report.id;

    const sections = NOTE_FIELDS.map((field) => {
      const note = report.notes?.[field.key] || "";
      const body = note
        ? `<p>${escapeHtml(note)}</p>`
        : `<p class="empty-note">No notes entered.</p>`;

      return `
        <section class="report-section">
          <h3>${escapeHtml(field.label)}</h3>
          ${body}
        </section>
      `;
    }).join("");

    article.innerHTML = `
      <div class="report-card-header">
        <div>
          <h2>${escapeHtml(formatDate(report.date))} ${escapeHtml(report.shift || "")}</h2>
          <div class="report-meta">
            <span class="tag">Lead: ${escapeHtml(report.leadName || "Not listed")}</span>
            <span class="tag">${escapeHtml(formatTimestamp(report.createdAt))}</span>
          </div>
        </div>
        <button class="button danger delete-report" type="button" data-report-id="${escapeHtml(report.id)}">Delete</button>
      </div>
      <div class="report-sections">
        ${sections}
      </div>
    `;

    reportsList.appendChild(article);
  });
}

function initializeReportsPage() {
  const reportsList = document.querySelector("#reportsList");
  const clearReportsButton = document.querySelector("#clearReportsButton");
  const exportReportsButton = document.querySelector("#exportReportsButton");
  const printReportsButton = document.querySelector("#printReportsButton");

  if (!reportsList || !clearReportsButton || !exportReportsButton || !printReportsButton) return;

  reportsList.addEventListener("click", (event) => {
    const deleteButton = event.target.closest(".delete-report");
    if (!deleteButton) return;

    const reportId = deleteButton.dataset.reportId;
    const reports = getReports().filter((report) => report.id !== reportId);
    saveReports(reports);
    renderReportsPage();
  });

  clearReportsButton.addEventListener("click", () => {
    const shouldClear = window.confirm("Clear all saved ShiftNotes reports from this browser?");
    if (!shouldClear) return;

    saveReports([]);
    renderReportsPage();
  });

  exportReportsButton.addEventListener("click", () => {
    const reports = getReports();
    downloadJsonFile("shiftnotes-reports.json", reports);
  });

  printReportsButton.addEventListener("click", () => {
    window.print();
  });

  renderReportsPage();
}

initializeFormPage();
initializeReportsPage();
