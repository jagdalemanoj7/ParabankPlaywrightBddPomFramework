import * as fs from "fs";
import * as path from "path";

export interface NaukriJob {
  sNo: number;
  companyName: string;
  jobTitle: string;
  skills: string[];
  experience: string;
  package: string;
  location: string;
  postedDate: string;
  applyUrl: string;
  isHighMatch?: boolean;
  matchScore?: number;
}

export function generateNaukriReport(
  jobs: NaukriJob[],
  outputDir: string = "reports",
  filename: string = "naukri-job-report.html",
): string {
  const fullOutputDir = path.resolve(process.cwd(), outputDir);
  if (!fs.existsSync(fullOutputDir)) {
    fs.mkdirSync(fullOutputDir, { recursive: true });
  }

  const reportPath = path.join(fullOutputDir, filename);
  const generationTimestamp = new Date().toLocaleString("en-US", {
    dateStyle: "full",
    timeStyle: "medium",
  });

  const totalJobs = jobs.length;
  const playwrightJobs = jobs.filter(
    (j) =>
      j.skills.some((s) => s.toLowerCase().includes("playwright")) ||
      j.jobTitle.toLowerCase().includes("playwright"),
  ).length;
  const highMatchJobs = jobs.filter((j) => j.isHighMatch).length;
  const disclosedPackageJobs = jobs.filter(
    (j) => j.package && !j.package.toLowerCase().includes("not disclosed"),
  ).length;

  const tableRowsHtml = jobs
    .map((job) => {
      const skillsBadges = job.skills
        .map((skill) => {
          const isPrimary = [
            "playwright",
            "typescript",
            "api",
            "automation",
          ].some((k) => skill.toLowerCase().includes(k));
          const badgeClass = isPrimary
            ? "badge badge-primary"
            : "badge badge-secondary";
          return `<span class="${badgeClass}">${escapeHtml(skill.trim())}</span>`;
        })
        .join(" ");

      const highMatchTag = job.isHighMatch
        ? `<span class="match-indicator" title="Top Skill Match for Manoj's Profile">★ Top Match</span>`
        : "";

      // Posted date recency styling
      const dateLower = (job.postedDate || "").toLowerCase();
      let recencyBadgeClass = "recency-badge recency-recent";
      let recencyIcon = "📅";

      if (
        dateLower.includes("today") ||
        dateLower.includes("hour") ||
        dateLower.includes("just now")
      ) {
        recencyBadgeClass = "recency-badge recency-hot";
        recencyIcon = "🔥";
      } else if (
        dateLower.includes("1 day") ||
        dateLower.includes("2 day") ||
        dateLower.includes("3 day")
      ) {
        recencyBadgeClass = "recency-badge recency-fresh";
        recencyIcon = "⚡";
      }

      return `
      <tr>
        <td class="text-center font-mono font-bold">${job.sNo}</td>
        <td>
          <div class="company-name">${escapeHtml(job.companyName)}</div>
          <div class="job-location"><i class="loc-icon">📍</i> ${escapeHtml(job.location || "Pune")}</div>
        </td>
        <td>
          <div class="job-title-cell">
            <span class="job-title">${escapeHtml(job.jobTitle)}</span>
            ${highMatchTag}
          </div>
        </td>
        <td>
          <div class="skills-wrapper">
            ${skillsBadges || '<span class="text-muted">Not Specified</span>'}
          </div>
        </td>
        <td class="text-center nowrap font-medium">${escapeHtml(job.experience)}</td>
        <td class="text-center nowrap">
          <span class="${recencyBadgeClass}">
            ${recencyIcon} ${escapeHtml(job.postedDate || "Recent")}
          </span>
        </td>
        <td class="text-center nowrap ${job.package.toLowerCase().includes("not disclosed") ? "text-muted" : "text-success font-bold"}">
          ${escapeHtml(job.package)}
        </td>
        <td class="text-center nowrap">
          <a href="${escapeHtml(job.applyUrl)}" target="_blank" rel="noopener noreferrer" class="btn-apply">
            Apply Now ↗
          </a>
        </td>
      </tr>
    `;
    })
    .join("");

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Naukri Recent Jobs Report (Max 1 Week) | Manoj Jagdale Co-Pilot</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-gradient: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%);
      --card-bg: rgba(30, 41, 59, 0.7);
      --card-border: rgba(255, 255, 255, 0.1);
      --text-main: #f8fafc;
      --text-muted: #94a3b8;
      --accent-blue: #38bdf8;
      --accent-purple: #818cf8;
      --accent-emerald: #34d399;
      --accent-amber: #fbbf24;
      --badge-primary-bg: rgba(56, 189, 248, 0.15);
      --badge-primary-color: #7dd3fc;
      --badge-primary-border: rgba(56, 189, 248, 0.3);
      --badge-secondary-bg: rgba(148, 163, 184, 0.12);
      --badge-secondary-color: #cbd5e1;
      --badge-secondary-border: rgba(148, 163, 184, 0.2);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Plus Jakarta Sans', sans-serif;
      background: var(--bg-gradient);
      color: var(--text-main);
      min-height: 100vh;
      padding: 2rem 1.5rem;
      line-height: 1.5;
    }

    .container {
      max-width: 1450px;
      margin: 0 auto;
    }

    /* Header Banner */
    .header-banner {
      background: rgba(30, 41, 59, 0.85);
      backdrop-filter: blur(16px);
      border: 1px solid var(--card-border);
      border-radius: 1.5rem;
      padding: 2rem 2.5rem;
      margin-bottom: 2rem;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1.5rem;
    }

    .header-title h1 {
      font-size: 2.1rem;
      font-weight: 800;
      background: linear-gradient(to right, #38bdf8, #818cf8, #c084fc);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 0.4rem;
    }

    .header-subtitle {
      color: var(--text-muted);
      font-size: 0.95rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .profile-pill {
      background: rgba(129, 140, 248, 0.2);
      color: #a5b4fc;
      border: 1px solid rgba(129, 140, 248, 0.3);
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-weight: 600;
      font-size: 0.85rem;
    }

    .fresh-tag {
      background: rgba(52, 211, 153, 0.15);
      color: #6ee7b7;
      border: 1px solid rgba(52, 211, 153, 0.3);
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-weight: 700;
      font-size: 0.82rem;
    }

    .meta-time {
      color: var(--text-muted);
      font-size: 0.85rem;
      font-family: 'JetBrains Mono', monospace;
    }

    /* KPI Grid */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1.25rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 1rem;
      padding: 1.25rem 1.5rem;
      backdrop-filter: blur(12px);
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.2);
      transition: transform 0.2s ease, border-color 0.2s ease;
    }

    .stat-card:hover {
      transform: translateY(-2px);
      border-color: rgba(255, 255, 255, 0.2);
    }

    .stat-label {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 0.5rem;
    }

    .stat-value {
      font-size: 2rem;
      font-weight: 800;
      color: #ffffff;
    }

    .stat-desc {
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-top: 0.25rem;
    }

    /* Search & Filter Bar */
    .controls-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 1rem;
      padding: 1.25rem 1.5rem;
      margin-bottom: 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .search-wrapper {
      position: relative;
      flex: 1;
      min-width: 280px;
    }

    .search-input {
      width: 100%;
      background: rgba(15, 23, 42, 0.8);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 0.75rem;
      padding: 0.75rem 1rem 0.75rem 2.5rem;
      color: #ffffff;
      font-size: 0.95rem;
      font-family: inherit;
      outline: none;
      transition: border-color 0.2s ease;
    }

    .search-input:focus {
      border-color: var(--accent-blue);
      box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.2);
    }

    .search-icon {
      position: absolute;
      left: 0.85rem;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-muted);
    }

    .filter-info {
      font-size: 0.85rem;
      color: var(--text-muted);
    }

    /* Table Styling */
    .table-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 1.25rem;
      overflow: hidden;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.4);
      backdrop-filter: blur(12px);
    }

    .table-container {
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    th {
      background: rgba(15, 23, 42, 0.9);
      padding: 1.1rem 1.25rem;
      font-size: 0.85rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #cbd5e1;
      border-bottom: 1px solid var(--card-border);
    }

    td {
      padding: 1.1rem 1.25rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      font-size: 0.92rem;
      vertical-align: middle;
    }

    tbody tr {
      transition: background 0.15s ease;
    }

    tbody tr:hover {
      background: rgba(255, 255, 255, 0.03);
    }

    .company-name {
      font-weight: 700;
      color: #f1f5f9;
      font-size: 1rem;
    }

    .job-location {
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-top: 0.2rem;
    }

    .loc-icon {
      font-style: normal;
      font-size: 0.85rem;
    }

    .job-title-cell {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
    }

    .job-title {
      font-weight: 600;
      color: var(--accent-blue);
      font-size: 0.98rem;
    }

    .match-indicator {
      display: inline-block;
      align-self: flex-start;
      background: rgba(251, 191, 36, 0.15);
      color: #fcd34d;
      border: 1px solid rgba(251, 191, 36, 0.3);
      font-size: 0.72rem;
      font-weight: 700;
      padding: 0.15rem 0.5rem;
      border-radius: 0.4rem;
      text-transform: uppercase;
    }

    .skills-wrapper {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      max-width: 360px;
    }

    .badge {
      font-size: 0.76rem;
      font-weight: 600;
      padding: 0.2rem 0.6rem;
      border-radius: 0.375rem;
      white-space: nowrap;
    }

    .badge-primary {
      background: var(--badge-primary-bg);
      color: var(--badge-primary-color);
      border: 1px solid var(--badge-primary-border);
    }

    .badge-secondary {
      background: var(--badge-secondary-bg);
      color: var(--badge-secondary-color);
      border: 1px solid var(--badge-secondary-border);
    }

    /* Recency Badges */
    .recency-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      font-size: 0.78rem;
      font-weight: 700;
      padding: 0.25rem 0.65rem;
      border-radius: 0.5rem;
    }

    .recency-hot {
      background: rgba(239, 68, 68, 0.15);
      color: #fca5a5;
      border: 1px solid rgba(239, 68, 68, 0.3);
    }

    .recency-fresh {
      background: rgba(245, 158, 11, 0.15);
      color: #fcd34d;
      border: 1px solid rgba(245, 158, 11, 0.3);
    }

    .recency-recent {
      background: rgba(52, 211, 153, 0.15);
      color: #6ee7b7;
      border: 1px solid rgba(52, 211, 153, 0.3);
    }

    .btn-apply {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
      background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%);
      color: #ffffff;
      font-weight: 700;
      font-size: 0.85rem;
      padding: 0.55rem 1.1rem;
      border-radius: 0.6rem;
      text-decoration: none;
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
      transition: all 0.2s ease;
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .btn-apply:hover {
      background: linear-gradient(135deg, #0369a1 0%, #1d4ed8 100%);
      box-shadow: 0 6px 16px rgba(37, 99, 235, 0.5);
      transform: translateY(-1px);
    }

    /* Helper Utilities */
    .text-center { text-align: center; }
    .nowrap { white-space: nowrap; }
    .font-mono { font-family: 'JetBrains Mono', monospace; }
    .font-bold { font-weight: 700; }
    .font-medium { font-weight: 500; }
    .text-muted { color: var(--text-muted); }
    .text-success { color: var(--accent-emerald); }

    /* Footer */
    .footer {
      text-align: center;
      margin-top: 2.5rem;
      padding-top: 1.5rem;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      color: var(--text-muted);
      font-size: 0.85rem;
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header Banner -->
    <header class="header-banner">
      <div class="header-title">
        <h1>Naukri Recent Jobs Report (Top 30)</h1>
        <div class="header-subtitle">
          <span class="profile-pill">Manoj Jagdale (4 Yrs Exp | Playwright + TypeScript)</span>
          <span class="fresh-tag">⚡ Posted Today → 7 Days Ago</span>
        </div>
      </div>
      <div class="meta-time">
        📅 Generated: ${generationTimestamp}
      </div>
    </header>

    <!-- KPI Metrics -->
    <section class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">Top Recent Jobs</div>
        <div class="stat-value" id="kpi-total">${totalJobs}</div>
        <div class="stat-desc">Filtered <= 7 days old</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Playwright Core</div>
        <div class="stat-value" style="color: var(--accent-blue);">${playwrightJobs}</div>
        <div class="stat-desc">Core framework target</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Top Profile Matches</div>
        <div class="stat-value" style="color: var(--accent-amber);">${highMatchJobs}</div>
        <div class="stat-desc">Ranked by skill relevance</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Salary Disclosed</div>
        <div class="stat-value" style="color: var(--accent-emerald);">${disclosedPackageJobs}</div>
        <div class="stat-desc">Visible compensation</div>
      </div>
    </section>

    <!-- Interactive Search Bar -->
    <section class="controls-card">
      <div class="search-wrapper">
        <span class="search-icon">🔍</span>
        <input type="text" id="searchInput" class="search-input" placeholder="Search by Organization, Job Title, or Skill (e.g. Playwright, Siemens, API)..." onkeyup="filterTable()">
      </div>
      <div class="filter-info">
        Showing <span id="visibleCount" class="font-bold text-success">${totalJobs}</span> of ${totalJobs} jobs
      </div>
    </section>

    <!-- Main Jobs Table -->
    <main class="table-card">
      <div class="table-container">
        <table id="jobsTable">
          <thead>
            <tr>
              <th class="text-center">S.No.</th>
              <th>Organization</th>
              <th>Current Job Position</th>
              <th>Skill Set</th>
              <th class="text-center">Experience</th>
              <th class="text-center">Posted Date</th>
              <th class="text-center">Package</th>
              <th class="text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            ${tableRowsHtml || '<tr><td colspan="8" class="text-center p-5 text-muted">No recent jobs matching criteria found on Naukri.com</td></tr>'}
          </tbody>
        </table>
      </div>
    </main>

    <!-- Footer -->
    <footer class="footer">
      <p>Powered by <strong>Naukri Co-Pilot Agent</strong> • Sorted by Skill Relevance & Recency (<= 7 Days)</p>
    </footer>
  </div>

  <script>
    function filterTable() {
      const input = document.getElementById('searchInput');
      const filter = input.value.toLowerCase().trim();
      const table = document.getElementById('jobsTable');
      const trs = table.querySelectorAll('tbody tr');
      let visibleCount = 0;

      trs.forEach(tr => {
        const text = tr.textContent.toLowerCase();
        if (text.includes(filter)) {
          tr.style.display = '';
          visibleCount++;
        } else {
          tr.style.display = 'none';
        }
      });

      document.getElementById('visibleCount').textContent = visibleCount;
    }
  </script>
</body>
</html>`;

  fs.writeFileSync(reportPath, htmlContent, "utf-8");
  return reportPath;
}

function escapeHtml(str: string): string {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
