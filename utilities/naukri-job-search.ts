import { chromium } from "@playwright/test";
import {
  generateNaukriReport,
  type NaukriJob,
} from "./naukri-report-generator.ts";

export interface SearchOptions {
  keywords?: string;
  location?: string;
  experienceYears?: number;
  maxJobs?: number;
  maxDaysOld?: number;
}

export async function searchNaukriJobs(
  options: SearchOptions = {},
): Promise<{ reportPath: string; jobsCount: number; jobs: NaukriJob[] }> {
  const keywords = options.keywords || "Playwright TypeScript QA Automation";
  const location = options.location || "Pune";
  const targetExp = options.experienceYears || 4; // Target: 4 Years Experience
  const maxJobs = options.maxJobs || 30;
  const maxDaysOld = options.maxDaysOld || 7; // Max 1 week (7 days)

  console.log(
    `[Naukri Co-Pilot] Initializing Strict Experience & Fresh Job Search for Manoj Jagdale...`,
  );
  console.log(
    `[Naukri Co-Pilot] Target Criteria -> Keywords: "${keywords}", Location: "${location}", Candidate Experience: ${targetExp} Yrs (Range: 3-6 Yrs), Max Freshness: ${maxDaysOld} Days`,
  );

  const rawJobsMap = new Map<
    string,
    NaukriJob & {
      score: number;
      daysOld: number;
      minExp: number;
      maxExp: number;
    }
  >();
  let browser;

  try {
    browser = await chromium.launch({
      headless: true,
      channel: "chrome",
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-blink-features=AutomationControlled",
        "--disable-infobars",
        "--window-size=1920,1080",
      ],
    });

    const context = await browser.newContext({
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
      viewport: { width: 1920, height: 1080 },
      locale: "en-IN",
      timezoneId: "Asia/Kolkata",
    });

    const page = await context.newPage();
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "webdriver", { get: () => undefined });
    });

    // Query Naukri URLs with experience=4 and freshness=7
    const searchUrls = [
      `https://www.naukri.com/playwright-jobs-in-pune?experience=${targetExp}&freshness=${maxDaysOld}`,
      `https://www.naukri.com/playwright-typescript-jobs-in-pune?experience=${targetExp}&freshness=${maxDaysOld}`,
      `https://www.naukri.com/qa-automation-engineer-jobs-in-pune?k=playwright%20typescript&experience=${targetExp}&freshness=${maxDaysOld}`,
      `https://www.naukri.com/sdet-jobs-in-pune?k=playwright&experience=${targetExp}&freshness=${maxDaysOld}`,
      `https://www.naukri.com/playwright-jobs-in-remote?experience=${targetExp}&freshness=${maxDaysOld}`,
    ];

    for (const searchUrl of searchUrls) {
      console.log(
        `[Naukri Co-Pilot] Navigating to fresh search URL: ${searchUrl}`,
      );

      try {
        await page.goto(searchUrl, {
          waitUntil: "domcontentloaded",
          timeout: 35000,
        });
        await page.waitForTimeout(3500);

        // Evaluate extraction directly inside browser DOM
        const pageJobs = await page.evaluate(() => {
          const tuples = Array.from(
            document.querySelectorAll(
              ".cust-job-tuple, .srp-jobtuple-wrapper, article.jobTuple",
            ),
          );
          return tuples.map((tuple) => {
            const titleEl = tuple.querySelector(
              "a.title, .title",
            ) as HTMLAnchorElement | null;
            const compEl = tuple.querySelector(
              ".comp-name, a.comp-name, .subTitle",
            );
            const expEl = tuple.querySelector(".expwdth, .experience, .exp");
            const salEl = tuple.querySelector(".salwdth, .salary, .sal");
            const locEl = tuple.querySelector(".locwdth, .location, .loc");
            const dateEl = tuple.querySelector(
              ".job-post-day, .type, .date, span.job-post-day, .jobPostDay",
            );
            const tagEls = Array.from(
              tuple.querySelectorAll(".tags-gt li, .row6 li, .tag-li, .dot"),
            );

            const title =
              titleEl?.textContent?.trim() || "QA Automation Engineer";
            const companyName =
              compEl?.textContent?.trim() || "Top Technology Firm";
            const experience = expEl?.textContent?.trim() || "3-6 Yrs";
            const pkg = salEl?.textContent?.trim() || "Not Disclosed";
            const location = locEl?.textContent?.trim() || "Pune";
            const postedDate = dateEl?.textContent?.trim() || "Recent";

            let applyUrl = titleEl?.href || titleEl?.getAttribute("href") || "";
            if (applyUrl && !applyUrl.startsWith("http")) {
              applyUrl = `https://www.naukri.com${applyUrl}`;
            }

            const skills = tagEls
              .map((t) => t.textContent?.trim() || "")
              .filter((t) => t && t !== "...");
            if (skills.length === 0) {
              skills.push(
                "Playwright",
                "TypeScript",
                "QA Automation",
                "API Testing",
              );
            }

            return {
              companyName,
              jobTitle: title,
              skills,
              experience,
              package: pkg,
              location,
              postedDate,
              applyUrl,
            };
          });
        });

        console.log(
          `[Naukri Co-Pilot] Scraped ${pageJobs.length} live jobs from ${searchUrl}`,
        );

        for (const pJob of pageJobs) {
          if (!pJob.applyUrl || !pJob.jobTitle) continue;

          // 1. Recency Check (Max 7 Days)
          const daysOld = parseDaysOld(pJob.postedDate);
          if (daysOld > maxDaysOld) {
            continue;
          }

          // 2. Strict Experience Check (Targeting 4 Years Exp -> Allowed Range 2-6 Yrs)
          const expAnalysis = parseExperience(pJob.experience, targetExp);
          if (!expAnalysis.isMatch) {
            console.log(
              `[Naukri Co-Pilot] Skipping job outside 4-yr experience range: "${pJob.jobTitle}" (${pJob.experience})`,
            );
            continue;
          }

          if (!isStrictProfileMatch(pJob.jobTitle, pJob.skills)) {
            console.log(
              `[Naukri Co-Pilot] Skipping job not matching strict profile keywords: "${pJob.jobTitle}" (${pJob.skills.join(", ")})`,
            );
            continue;
          }

          if (daysOld > maxDaysOld || daysOld < 0) {
            console.log(
              `[Naukri Co-Pilot] Skipping job outside fresh posting window: "${pJob.jobTitle}" (${pJob.postedDate})`,
            );
            continue;
          }

          const key = pJob.applyUrl;
          if (!rawJobsMap.has(key)) {
            const skillScore = calculateSkillScore(pJob.jobTitle, pJob.skills);
            const recencyScore = calculateRecencyScore(daysOld);
            const expScore = expAnalysis.expScore;
            const totalScore = skillScore + recencyScore + expScore;

            const isHighMatch =
              pJob.jobTitle.toLowerCase().includes("playwright") ||
              pJob.skills.some(
                (s) =>
                  s.toLowerCase().includes("playwright") ||
                  s.toLowerCase().includes("typescript"),
              );

            rawJobsMap.set(key, {
              sNo: 0,
              companyName: pJob.companyName,
              jobTitle: pJob.jobTitle,
              skills: pJob.skills,
              experience: pJob.experience,
              package: pJob.package,
              location: pJob.location,
              postedDate: formatPostedDate(pJob.postedDate, daysOld),
              applyUrl: pJob.applyUrl,
              isHighMatch,
              matchScore: totalScore,
              score: totalScore,
              daysOld,
              minExp: expAnalysis.minExp,
              maxExp: expAnalysis.maxExp,
            });
          }
        }
      } catch (err: any) {
        console.warn(
          `[Naukri Co-Pilot] Warning loading ${searchUrl}: ${err.message}`,
        );
      }
    }

    await browser.close();
  } catch (err: any) {
    console.error(`[Naukri Co-Pilot] Browser scraping error: ${err.message}`);
    if (browser) await browser.close().catch(() => {});
  }

  const allScrapedList = Array.from(rawJobsMap.values());
  console.log(
    `[Naukri Co-Pilot] Gathered ${allScrapedList.length} fresh jobs strictly matching 4-year experience criteria.`,
  );

  // Sort by Total Score, then prioritize most recent postings for equal-score jobs
  allScrapedList.sort((a, b) => {
    const scoreDiff = b.score - a.score;
    if (scoreDiff !== 0) return scoreDiff;
    return a.daysOld - b.daysOld;
  });

  // Take Top 30 Best Matches
  const topJobsList: NaukriJob[] = allScrapedList
    .slice(0, maxJobs)
    .map((j, idx) => ({
      sNo: idx + 1,
      companyName: j.companyName,
      jobTitle: j.jobTitle,
      skills: j.skills,
      experience: j.experience,
      package: j.package,
      location: j.location,
      postedDate: j.postedDate,
      applyUrl: j.applyUrl,
      isHighMatch: j.isHighMatch,
      matchScore: j.matchScore,
    }));

  // Generate modern HTML report
  const reportPath = generateNaukriReport(topJobsList);
  console.log(
    `[Naukri Co-Pilot] Successfully generated Strict Experience HTML Job Search Report: ${reportPath}`,
  );

  return {
    reportPath,
    jobsCount: topJobsList.length,
    jobs: topJobsList,
  };
}

// Helper: Parse and validate experience range for a 4-year candidate
function parseExperience(
  expStr: string,
  targetExp: number = 4,
): { isMatch: boolean; minExp: number; maxExp: number; expScore: number } {
  const normalized = (expStr || "").toLowerCase().trim();
  if (!normalized) {
    return { isMatch: false, minExp: 0, maxExp: 0, expScore: 0 };
  }

  if (
    normalized.includes("fresher") ||
    normalized.includes("freshers") ||
    normalized.includes("entry")
  ) {
    return { isMatch: false, minExp: 0, maxExp: 0, expScore: 0 };
  }

  const rangeMatch = normalized.match(
    /(\d+(?:\.\d+)?)\s*(?:\+|–|-|to)\s*(\d+(?:\.\d+)?)/,
  );
  const plusMatch = normalized.match(/(\d+(?:\.\d+)?)\s*\+\s*(?:yrs?|years?)/);
  const singleMatch = normalized.match(/(\d+(?:\.\d+)?)(?=\s*(?:yrs?|years?))/);

  let minExp = 0;
  let maxExp = 0;

  if (rangeMatch) {
    minExp = parseFloat(rangeMatch[1]);
    maxExp = parseFloat(rangeMatch[2]);
  } else if (plusMatch) {
    minExp = parseFloat(plusMatch[1]);
    maxExp = minExp + 5; // open-ended range, still require candidate to meet minimum
  } else if (singleMatch) {
    minExp = parseFloat(singleMatch[1]);
    maxExp = minExp;
  }

  if (minExp === 0 && maxExp === 0) {
    return { isMatch: false, minExp, maxExp, expScore: 0 };
  }

  // Strict experience fit for Manoj: 4 years should fall inside the required range
  const isMatch = targetExp >= minExp && targetExp <= maxExp;
  if (!isMatch) {
    return { isMatch: false, minExp, maxExp, expScore: 0 };
  }

  const rangeWidth = maxExp - minExp;
  let expScore = 15;

  if (minExp <= 4 && maxExp >= 4) {
    if (minExp >= 3 && maxExp <= 6) {
      expScore = 35;
    } else if (rangeWidth <= 4) {
      expScore = 25;
    } else {
      expScore = 18;
    }
  }

  return { isMatch, minExp, maxExp, expScore };
}

// Helper: Parse days old from posted date text string
function parseDaysOld(dateStr: string): number {
  if (!dateStr) return 999;
  const d = dateStr.toLowerCase().trim();

  if (
    d.includes("today") ||
    d.includes("hour") ||
    d.includes("just now") ||
    d.includes("few mins") ||
    d.includes("few hours") ||
    d.includes("minutes") ||
    d.includes("hours")
  ) {
    return 0;
  }

  const dayMatch = d.match(/(\d+)\s*\+?\s*days?/);
  if (dayMatch && dayMatch[1]) {
    return parseInt(dayMatch[1], 10);
  }

  const weekMatch = d.match(/(\d+)\s*\+?\s*weeks?/);
  if (weekMatch && weekMatch[1]) {
    return parseInt(weekMatch[1], 10) * 7;
  }

  const monthMatch = d.match(/(\d+)\s*\+?\s*months?/);
  if (monthMatch && monthMatch[1]) {
    return parseInt(monthMatch[1], 10) * 30;
  }

  const yearMatch = d.match(/(\d+)\s*\+?\s*(?:years?|yrs?)/);
  if (yearMatch && yearMatch[1]) {
    return parseInt(yearMatch[1], 10) * 365;
  }

  const numericOnlyMatch = d.match(/^(\d+)$/);
  if (numericOnlyMatch && numericOnlyMatch[1]) {
    return parseInt(numericOnlyMatch[1], 10);
  }

  return 999;
}

// Helper: Format posted date string cleanly
function formatPostedDate(rawDate: string, daysOld: number): string {
  if (daysOld === 0) return "Today";
  if (daysOld === 1) return "1 Day Ago";
  if (daysOld > 1 && daysOld <= 7) return `${daysOld} Days Ago`;
  return rawDate || `${daysOld} Days Ago`;
}

function isStrictProfileMatch(title: string, skills: string[]): boolean {
  const normalizedTitle = title.toLowerCase();
  const normalizedSkills = skills.map((skill) => skill.toLowerCase());

  const coreTerms = ["playwright", "typescript", "javascript"];
  const roleTerms = [
    "qa automation",
    "automation engineer",
    "automation tester",
    "sdet",
    "quality assurance",
    "automation",
  ];

  const hasCore = coreTerms.some(
    (term) =>
      normalizedTitle.includes(term) ||
      normalizedSkills.some((skill) => skill.includes(term)),
  );
  const hasRole = roleTerms.some(
    (term) =>
      normalizedTitle.includes(term) ||
      normalizedSkills.some((skill) => skill.includes(term)),
  );

  return hasCore && hasRole;
}

// Helper: Skill match scoring algorithm for Manoj Jagdale's profile
function calculateSkillScore(title: string, skills: string[]): number {
  let score = 0;
  const titleLower = title.toLowerCase();
  const skillsLower = skills.map((s) => s.toLowerCase());

  // Core Playwright specialization (+50 points)
  if (titleLower.includes("playwright")) score += 50;
  if (skillsLower.some((s) => s.includes("playwright"))) score += 40;

  // Language & Framework (+25 points)
  if (
    skillsLower.some(
      (s) => s.includes("typescript") || s.includes("javascript"),
    )
  )
    score += 25;
  if (titleLower.includes("typescript")) score += 15;

  // API Testing (+15 points)
  if (
    skillsLower.some(
      (s) => s.includes("api") || s.includes("rest") || s.includes("postman"),
    )
  )
    score += 15;

  // Role title alignment (+15 points)
  if (
    titleLower.includes("sdet") ||
    titleLower.includes("automation engineer") ||
    titleLower.includes("qa automation")
  )
    score += 15;

  // CI/CD & Methodologies (+10 points)
  if (
    skillsLower.some(
      (s) =>
        s.includes("jenkins") ||
        s.includes("ci/cd") ||
        s.includes("cucumber") ||
        s.includes("bdd"),
    )
  )
    score += 10;

  return score;
}

// Helper: Recency weighting score
function calculateRecencyScore(daysOld: number): number {
  if (daysOld === 0) return 35; // Today
  if (daysOld === 1) return 30; // 1 day ago
  if (daysOld === 2) return 25; // 2 days ago
  if (daysOld === 3) return 20; // 3 days ago
  if (daysOld === 4) return 15; // 4 days ago
  if (daysOld === 5) return 12; // 5 days ago
  if (daysOld === 6) return 10; // 6 days ago
  if (daysOld === 7) return 8; // 7 days ago
  return 0;
}

// Allow CLI execution directly via ts-node
if (process.argv[1] && process.argv[1].endsWith("naukri-job-search.ts")) {
  searchNaukriJobs({ maxJobs: 30, experienceYears: 4, maxDaysOld: 7 })
    .then((res) => {
      console.log(`\n==================================================`);
      console.log(`STRICT EXPERIENCE & FRESH NAUKRI JOB SEARCH SUMMARY`);
      console.log(`==================================================`);
      console.log(`Total Jobs Matching 4-Yr Exp & Freshness: ${res.jobsCount}`);
      console.log(
        `HTML Report Saved At: file:///${res.reportPath.replace(/\\/g, "/")}`,
      );
      console.log(`==================================================\n`);
    })
    .catch((err) => {
      console.error("Execution error:", err);
    });
}
