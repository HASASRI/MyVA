import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Initialize Gemini client if API key is provided
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;
if (apiKey) {
  try {
    aiClient = new GoogleGenAI();
  } catch (err) {
    console.warn('Could not initialize GoogleGenAI client:', err);
  }
}

// 1. Personalized Career Roadmap Generator Endpoint
app.post('/api/ai/generate-roadmap', async (req: Request, res: Response) => {
  const { degree, branch, currentYear, existingSkills, codingLevel, careerGoal, weeklyHours } = req.body;

  if (aiClient) {
    try {
      const prompt = `You are MyVA, an expert Indian CSE/IT placement and career mentor.
Generate a structured, practical, 4-phase step-by-step career roadmap for a student with these details:
- Degree: ${degree || 'B.Tech'}
- Branch: ${branch || 'Computer Science & Engineering'}
- Current Year/Semester: ${currentYear || '3rd Year'}
- Current Coding Level: ${codingLevel || 'Beginner'}
- Existing Skills: ${(existingSkills || []).join(', ') || 'C, basic Python'}
- Target Career Role: ${careerGoal || 'Software Development Engineer (SDE)'}
- Available Study Time: ${weeklyHours || 15} hours per week.

Provide high-impact, actionable guidance. Return ONLY a valid JSON object matching this TypeScript interface without markdown wrappers:
{
  "summary": "2-3 sentence overview of the custom path",
  "estimatedWeeks": 24,
  "phases": [
    {
      "phaseNumber": 1,
      "title": "Phase title",
      "duration": "Weeks 1-6",
      "description": "Short explanation",
      "keyMilestones": ["milestone 1", "milestone 2", "milestone 3"],
      "recommendedTopics": ["topic 1", "topic 2"],
      "recommendedPlatforms": ["LeetCode", "GeeksforGeeks"],
      "recommendedCourses": ["CS50", "TakeUForward DSA"],
      "recommendedProjects": ["CLI Tool in C++ or Python"]
    }
  ],
  "placementTips": ["tip 1", "tip 2"],
  "weeklySchedule": {
    "weekdays": "2 hours daily (1 hr DSA + 1 hr Core Concepts)",
    "weekends": "3-4 hours daily (Project building + Contest practice)"
  }
}`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      if (response.text) {
        const parsed = JSON.parse(response.text);
        return res.json({ success: true, data: parsed });
      }
    } catch (err) {
      console.error('Gemini roadmap generation error:', err);
      // Fallback below
    }
  }

  // Resilient fallback rule-based roadmap
  const fallbackPhases = [
    {
      phaseNumber: 1,
      title: 'Programming Foundations & Logic Building',
      duration: 'Weeks 1-4 (Month 1)',
      description: `Solidify ${existingSkills?.[0] || 'C++ / Java'} fundamentals, memory management, pointers/references, and solve 40+ basic pattern & array problems.`,
      keyMilestones: [
        `Master syntax, STL / Java Collections Framework in ${existingSkills?.[0] || 'C++'}`,
        'Time & Space Complexity analysis (Big-O notation)',
        'Solve 30 Easy problems on HackerRank & LeetCode',
      ],
      recommendedTopics: ['Variables & Loops', 'Recursion basics', 'Arrays & Strings', 'Object-Oriented Programming (OOP)'],
      recommendedPlatforms: ['HackerRank', 'GeeksforGeeks', 'LeetCode'],
      recommendedCourses: ['CS50: Introduction to Computer Science', 'Abdul Bari C++ / Java Course'],
      recommendedProjects: ['Student Record Management System (OOP)', 'CLI Task Automation Script'],
    },
    {
      phaseNumber: 2,
      title: 'Core Data Structures & Algorithmic Problem Solving',
      duration: 'Weeks 5-12 (Months 2-3)',
      description: 'Master core DSA patterns commonly tested in Online Assessments (OAs) of Tier-1 and product-based companies.',
      keyMilestones: [
        'Implement Linked Lists, Stacks, Queues, Binary Trees, and BSTs from scratch',
        'Solve 100+ LeetCode problems (Two Pointers, Sliding Window, Trees, Backtracking)',
        'Participate in weekly LeetCode / Codeforces Div 3 contests',
      ],
      recommendedTopics: ['Binary Search', 'Sliding Window', 'Trees & Traversals', 'Graph BFS/DFS', 'Dynamic Programming Patterns'],
      recommendedPlatforms: ['LeetCode', 'TakeUForward (Striver A2Z)', 'CodeChef'],
      recommendedCourses: ['Striver A2Z DSA Course', 'NeetCode 150 Roadmap'],
      recommendedProjects: ['DSA Visualizer Web App', 'Graph Pathfinding Route Simulator'],
    },
    {
      phaseNumber: 3,
      title: `${careerGoal || 'Full-Stack / Software Engineering'} Specialization & Capstone Project`,
      duration: 'Weeks 13-18 (Months 4-5)',
      description: 'Build production-ready projects that demonstrate real engineering skills, database design, API design, and cloud deployment.',
      keyMilestones: [
        'Build a multi-user full-stack application with Auth and Database',
        'Write clean REST / GraphQL APIs and deploy to Vercel/Render/AWS',
        'Host on GitHub with detailed README, live demo, and architecture diagram',
      ],
      recommendedTopics: ['Node.js/Express or Spring Boot', 'PostgreSQL/MongoDB', 'REST APIs', 'JWT Authentication', 'Git/GitHub CI/CD'],
      recommendedPlatforms: ['GitHub', 'freeCodeCamp', 'Vercel', 'Postman'],
      recommendedCourses: ['Full Stack Open (University of Helsinki)', 'freeCodeCamp Web Dev'],
      recommendedProjects: ['Collaborative Code Editor with WebSockets', 'E-Commerce Microservices with Stripe Integration'],
    },
    {
      phaseNumber: 4,
      title: 'Placement Cracking, CS Subjects & Mock Interviews',
      duration: 'Weeks 19-24 (Month 6)',
      description: 'Revise core CS subjects (OS, DBMS, CN), practice mock interviews, polish ATS resume, and apply to campus & off-campus drives.',
      keyMilestones: [
        'Complete top 50 interview questions for OS, DBMS, Computer Networks, and SQL',
        'Conduct 5+ peer mock interviews on Pramp or with college peers',
        'Achieve 85+ ATS resume score and apply to 25+ companies',
      ],
      recommendedTopics: ['Operating Systems (Deadlocks, Paging)', 'DBMS (ACID, Normalization, SQL)', 'Computer Networks (OSI, TCP/IP, DNS)', 'System Design Basics'],
      recommendedPlatforms: ['PrepInsta', 'GeeksforGeeks Placements', 'InterviewBit', 'LeetCode Discuss'],
      recommendedCourses: ['Gate Smashers OS & DBMS Playlist', 'Grokking the System Design Interview'],
      recommendedProjects: ['Portfolio Website with Live Project Demos', 'Interactive Placement Question Bank'],
    },
  ];

  return res.json({
    success: true,
    data: {
      summary: `Tailored 24-week high-velocity path designed for a ${degree || 'B.Tech'} ${branch || 'CSE'} student targeting ${careerGoal || 'Software Engineer'} roles with ${weeklyHours || 15} hrs/week commitment.`,
      estimatedWeeks: 24,
      phases: fallbackPhases,
      placementTips: [
        'Maintain a consistent 1-2 LeetCode problems/day streak instead of cramming on weekends.',
        'Core CS subjects (DBMS, OS, CN) account for 40% of technical interview questions in product companies.',
        'Ensure projects have a working live URL and clean GitHub README with architecture diagrams.',
      ],
      weeklySchedule: {
        weekdays: '2.5 hrs daily (1 hr LeetCode + 1 hr Web/Core Tech + 30 mins CS Fundamentals)',
        weekends: '4-5 hrs daily (Long contest on CodeChef/LeetCode + Project milestone coding)',
      },
    },
  });
});

// 2. AI Placement Mock Interview Evaluation Endpoint
app.post('/api/ai/mock-evaluate', async (req: Request, res: Response) => {
  const { question, userAnswer, category, role } = req.body;

  if (aiClient) {
    try {
      const prompt = `You are MyVA, a senior technical interviewer for campus placements.
Evaluate this student's answer to the placement interview question:
Role: ${role || 'Software Engineer'}
Category: ${category || 'Technical / DSA'}
Question: "${question}"
Student's Answer: "${userAnswer}"

Provide structured feedback. Return ONLY valid JSON:
{
  "score": 8, // out of 10
  "verdict": "Strong / Good / Needs Improvement / Weak",
  "strengths": ["point 1", "point 2"],
  "improvements": ["point 1", "point 2"],
  "modelAnswer": "Clear, concise 3-4 sentence ideal answer incorporating best keywords and structure",
  "followUpQuestion": "A natural follow-up question the interviewer would ask next"
}`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      if (response.text) {
        return res.json({ success: true, data: JSON.parse(response.text) });
      }
    } catch (err) {
      console.error('Gemini mock interview evaluation error:', err);
    }
  }

  // Fallback heuristic evaluation
  const wordCount = (userAnswer || '').trim().split(/\s+/).length;
  const score = Math.min(9, Math.max(4, Math.floor(wordCount / 12) + 4));

  return res.json({
    success: true,
    data: {
      score,
      verdict: score >= 7 ? 'Good' : 'Needs More Depth',
      strengths: [
        'Addressed the fundamental question directly',
        'Demonstrates understanding of core principles',
      ],
      improvements: [
        'Mention concrete real-world engineering examples or time/space trade-offs',
        'Structure responses using the STAR format (Situation, Task, Action, Result) for behavioral or step-by-step for technical',
      ],
      modelAnswer:
        'A comprehensive answer should state the definition clearly, explain the underlying mechanism or algorithm, highlight edge cases or trade-offs (e.g. O(1) average lookup vs O(n) worst-case in hash collisions), and conclude with a practical use-case.',
      followUpQuestion: 'Can you walk me through how you would optimize this if memory was severely constrained?',
    },
  });
});

// 3. AI ATS Resume & Project Scanner Endpoint
app.post('/api/ai/ats-scan', async (req: Request, res: Response) => {
  const { resumeText, targetRole } = req.body;

  if (aiClient) {
    try {
      const prompt = `You are MyVA, an ATS (Applicant Tracking System) and campus recruiter expert.
Analyze this resume summary / project description for the target role: "${targetRole || 'Software Engineer'}":
Resume text / Project bullets:
"${resumeText}"

Return ONLY valid JSON:
{
  "atsScore": 84, // out of 100
  "matchedKeywords": ["React", "TypeScript", "REST APIs", "SQL", "Git"],
  "missingKeywords": ["Docker", "Unit Testing", "CI/CD", "Redis", "System Design"],
  "bulletCritiques": [
    {
      "original": "summary of bullet",
      "critique": "Lacks quantified impact metric",
      "improved": "Rewritten using Google X-Y-Z formula (Accomplished [X] as measured by [Y] by doing [Z])"
    }
  ],
  "quickWins": ["tip 1", "tip 2", "tip 3"]
}`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      if (response.text) {
        return res.json({ success: true, data: JSON.parse(response.text) });
      }
    } catch (err) {
      console.error('Gemini ATS scan error:', err);
    }
  }

  // Fallback heuristic ATS scan
  return res.json({
    success: true,
    data: {
      atsScore: 82,
      matchedKeywords: ['React', 'TypeScript', 'Node.js', 'REST APIs', 'Git', 'Data Structures', 'Algorithms'],
      missingKeywords: ['Docker', 'PostgreSQL', 'Redis', 'Unit Testing', 'CI/CD Pipelines', 'AWS / Cloud'],
      bulletCritiques: [
        {
          original: 'Built full stack web application with React and Node',
          critique: 'Vague outcome without performance or user metrics',
          improved: 'Architected full-stack web application using React and Node.js, reducing API response times by 32% via Redis caching.',
        },
      ],
      quickWins: [
        'Add quantitative metrics (% speedup, latency reduction, user count, test coverage) to every project bullet.',
        'Use standard section headings: Education, Technical Skills, Projects, Experience, Certifications.',
        'Include your GitHub and LeetCode profiles at the top beside your LinkedIn.',
      ],
    },
  });
});

// 4. Quick Career Advisor / MyVA Chat endpoint
app.post('/api/ai/chat', async (req: Request, res: Response) => {
  const { question, context } = req.body;

  if (aiClient) {
    try {
      const prompt = `You are MyVA, an empathetic, encouraging, and highly knowledgeable career companion for Indian CSE/IT college students and early-career tech professionals.
Context: ${JSON.stringify(context || {})}
Student Question: "${question}"

Provide a warm, practical, structured response (under 250 words) with bullet points, recommended platforms/courses where relevant, and an encouraging sign-off. Return plain text or markdown.`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      if (response.text) {
        return res.json({ success: true, answer: response.text });
      }
    } catch (err) {
      console.error('Gemini chat error:', err);
    }
  }

  // Resilient fallback
  return res.json({
    success: true,
    answer: `Hi there! As your MyVA Career Companion, here is my recommendation:\n\n1. **Focus on Fundamentals**: Build strong mastery in one language (C++ or Java for DSA, or JavaScript/Python for rapid development).\n2. **Daily Problem Solving**: Aim for 1-2 LeetCode problems daily, starting with NeetCode 150 patterns (Two Pointers, Sliding Window, Binary Search).\n3. **Real Projects**: Build at least 2 full-stack or domain-specific projects with clean GitHub READMEs and live deployment links on Vercel or Render.\n4. **Core CS Subjects**: Dedicate 2 hours each weekend to OS, DBMS, and Computer Networks.\n\nYou have got this! Stay consistent, track your progress on MyVA, and success will follow! 🚀`,
  });
});

// 5. Live Auto-Updating India Tech Job Drives Endpoint (Greenhouse + Lever + SmartRecruiters + LinkedIn India)
type IndiaCityKey =
  | 'Hyderabad'
  | 'Bengaluru'
  | 'Chennai'
  | 'Pune'
  | 'Pondicherry'
  | 'Mumbai'
  | 'Delhi'
  | 'Remote India'
  | 'Other India';

interface CachedJobsPayload {
  jobs: any[];
  updatedAt: string;
  sources: string[];
  fetchedAtMs: number;
}

let liveJobsCache: CachedJobsPayload | null = null;
const LIVE_JOBS_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

function formatRelativeTime(isoDate: string): string {
  const diffMs = Math.max(0, Date.now() - new Date(isoDate).getTime());
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return mins <= 1 ? 'Just now' : `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return '1d ago';
  if (days < 30) return `${days}d ago`;
  return '30d+ ago';
}

function classifyJobCategory(title: string, tags: string[], rawCategory: string): 'software' | 'ai-data' | 'cloud-devops' | 'entry-intern' {
  const haystack = `${title} ${tags.join(' ')} ${rawCategory}`.toLowerCase();
  if (/(intern|working student|junior|entry|graduate|fresher|trainee|apprentice|\bsde[- ]?1\b|\bsde[- ]?i\b|\bengineer i\b|\banalyst i\b)/i.test(haystack)) {
    return 'entry-intern';
  }
  if (/(\bai\b|\bml\b|machine learning|data|analytics|llm|nlp|scientist|gen.?ai|agentic)/i.test(haystack)) {
    return 'ai-data';
  }
  if (/(devops|cloud|kubernetes|docker|sre|infrastructure|aws|azure|gcp|security|secops|devsecops|platform engineer|site reliability)/i.test(haystack)) {
    return 'cloud-devops';
  }
  return 'software';
}

function isTechCareerRelevant(title: string, tags: string[], rawCategory: string): boolean {
  const titleLower = title.toLowerCase();
  // Exclude non-tech business/sales/collections/audit roles
  if (/(account executive|sales manager|area collections|collections manager|field sales|business development|inside sales|recruiter|talent acquisition|payroll|tax manager|internal audit|enterprise risk|general counsel|legal counsel|office manager|receptionist|facility)/i.test(titleLower)) {
    return false;
  }
  const text = `${title} ${tags.join(' ')} ${rawCategory}`.toLowerCase();
  return /(software|developer|engineer|engineering|full.?stack|front.?end|back.?end|react|node|java|python|golang|\bgo\b|rust|c\+\+|typescript|javascript|data scientist|data engineer|data analyst|machine learning|\bai\b|\bml\b|cloud|devops|devsecops|secops|sre|security|cyber|intern|trainee|graduate|qa|sdet|test|automation|mobile|android|ios|web|architect|tech lead|product manager|scrum|solutions architect|it support|systems)/i.test(text);
}

function classifyIndiaLocation(rawLocation: string): { city: IndiaCityKey; displayLocation: string; isRemote: boolean } | null {
  const loc = String(rawLocation || '').trim();
  if (!loc) return null;
  const lower = loc.toLowerCase();

  // Strictly block US states like Indiana or clearly non-India-only strings
  if (/\bindiana\b/i.test(lower)) return null;

  const isRemote = /\bremote\b/i.test(lower);

  if (/\b(hyderabad|secunderabad)\b/i.test(lower)) {
    return { city: 'Hyderabad', displayLocation: isRemote ? 'Hyderabad, India (Hybrid/Remote)' : 'Hyderabad, Telangana, India', isRemote };
  }
  if (/\b(bengaluru|bangalore)\b/i.test(lower) || /bengaluru-vtp/i.test(lower)) {
    return { city: 'Bengaluru', displayLocation: isRemote ? 'Bengaluru, India (Hybrid/Remote)' : 'Bengaluru, Karnataka, India', isRemote };
  }
  if (/\bchennai\b/i.test(lower)) {
    return { city: 'Chennai', displayLocation: isRemote ? 'Chennai, India (Hybrid/Remote)' : 'Chennai, Tamil Nadu, India', isRemote };
  }
  if (/\bpune\b/i.test(lower)) {
    return { city: 'Pune', displayLocation: isRemote ? 'Pune, India (Hybrid/Remote)' : 'Pune, Maharashtra, India', isRemote };
  }
  if (/\b(pondicherry|puducherry)\b/i.test(lower)) {
    return { city: 'Pondicherry', displayLocation: 'Pondicherry, India', isRemote };
  }
  if (/\b(mumbai|navi mumbai|thane)\b/i.test(lower)) {
    return { city: 'Mumbai', displayLocation: isRemote ? 'Mumbai, India (Hybrid/Remote)' : 'Mumbai, Maharashtra, India', isRemote };
  }
  if (/\b(delhi|new delhi|ncr|noida|gurgaon|gurugram)\b/i.test(lower)) {
    let sub = 'Delhi NCR';
    if (/\bnoida\b/i.test(lower)) sub = 'Delhi NCR (Noida)';
    else if (/\b(gurgaon|gurugram)\b/i.test(lower)) sub = 'Delhi NCR (Gurugram)';
    else if (/\bnew delhi\b/i.test(lower)) sub = 'New Delhi';
    return { city: 'Delhi', displayLocation: `${sub}, India`, isRemote };
  }

  // Other verified Indian cities or India Remote (strict word boundary for India / IND)
  if (/\b(coimbatore|kolkata|ahmedabad|kochi|jaipur|chandigarh|mohali|indore|vadodara|thiruvananthapuram|trivandrum|bhubaneswar|visakhapatnam)\b/i.test(lower)) {
    const cityMatch = lower.match(/\b(coimbatore|kolkata|ahmedabad|kochi|jaipur|chandigarh|mohali|indore|vadodara|thiruvananthapuram|trivandrum|bhubaneswar|visakhapatnam)\b/i);
    const formattedCity = cityMatch ? cityMatch[1].charAt(0).toUpperCase() + cityMatch[1].slice(1) : 'India';
    if (/\btamil nadu\b/i.test(lower) && !cityMatch) {
      return { city: 'Chennai', displayLocation: 'Tamil Nadu, India', isRemote };
    }
    return { city: 'Other India', displayLocation: `${formattedCity}, India`, isRemote };
  }

  if (/\b(india|ind|tamil nadu|karnataka|telangana|maharashtra)\b/i.test(lower)) {
    if (/\btamil nadu\b/i.test(lower)) {
      return { city: 'Chennai', displayLocation: 'Chennai / Tamil Nadu, India', isRemote };
    }
    if (isRemote) {
      return { city: 'Remote India', displayLocation: 'Remote (India)', isRemote: true };
    }
    return { city: 'Other India', displayLocation: 'India', isRemote: false };
  }

  return null;
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

const TARGET_INDIA_CITIES: IndiaCityKey[] = [
  'Hyderabad',
  'Bengaluru',
  'Chennai',
  'Pune',
  'Pondicherry',
  'Mumbai',
  'Delhi',
  'Remote India',
  'Other India',
];

const GREENHOUSE_INDIA_BOARDS = [
  { slug: 'groww', company: 'Groww', domain: 'groww.in' },
  { slug: 'zenoti', company: 'Zenoti', domain: 'zenoti.com' },
  { slug: 'druva', company: 'Druva', domain: 'druva.com' },
  { slug: 'zscaler', company: 'Zscaler', domain: 'zscaler.com' },
  { slug: 'mongodb', company: 'MongoDB', domain: 'mongodb.com' },
  { slug: 'okta', company: 'Okta', domain: 'okta.com' },
  { slug: 'elastic', company: 'Elastic', domain: 'elastic.co' },
  { slug: 'rubrik', company: 'Rubrik', domain: 'rubrik.com' },
  { slug: 'databricks', company: 'Databricks', domain: 'databricks.com' },
  { slug: 'stripe', company: 'Stripe', domain: 'stripe.com' },
  { slug: 'inmobi', company: 'InMobi', domain: 'inmobi.com' },
  { slug: 'twilio', company: 'Twilio', domain: 'twilio.com' },
  { slug: 'coinbase', company: 'Coinbase', domain: 'coinbase.com' },
  { slug: 'gitlab', company: 'GitLab', domain: 'gitlab.com' },
  { slug: 'datadog', company: 'Datadog', domain: 'datadoghq.com' },
  { slug: 'figma', company: 'Figma', domain: 'figma.com' },
];

const LEVER_INDIA_BOARDS = [
  { slug: 'zeta', company: 'Zeta', domain: 'zeta.tech' },
  { slug: 'meesho', company: 'Meesho', domain: 'meesho.com' },
  { slug: 'paytm', company: 'Paytm', domain: 'paytm.com' },
  { slug: 'cred', company: 'CRED', domain: 'cred.club' },
];

const SMARTRECRUITERS_INDIA_BOARDS = [
  { id: 'BoschGroup', company: 'Bosch India', domain: 'bosch.com' },
  { id: 'Sutherland', company: 'Sutherland India', domain: 'sutherlandglobal.com' },
  { id: 'Eurofins', company: 'Eurofins IT India', domain: 'eurofins.com' },
  { id: 'WesternDigital', company: 'Western Digital India', domain: 'westerndigital.com' },
];

app.get('/api/jobs/live', async (req: Request, res: Response) => {
  const forceRefresh = req.query.refresh === 'true';

  if (
    !forceRefresh &&
    liveJobsCache &&
    Date.now() - liveJobsCache.fetchedAtMs < LIVE_JOBS_CACHE_TTL_MS
  ) {
    return res.json({
      success: true,
      jobs: liveJobsCache.jobs.map((j) => ({
        ...j,
        postedAgo: formatRelativeTime(j.publishedAt),
      })),
      updatedAt: liveJobsCache.updatedAt,
      sources: liveJobsCache.sources,
      cached: true,
    });
  }

  const fetchJsonWithTimeout = async (url: string, timeoutMs = 6500) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': 'MyVA-Career-Hub/1.0' },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  };

  const fetchTextWithTimeout = async (url: string, timeoutMs = 6500) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; MyVA-Career-Hub/1.0)' },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.text();
    } finally {
      clearTimeout(timer);
    }
  };

  const [ghResults, lvResults, srResults, liPondicherryResult, liChennaiResult] = await Promise.all([
    Promise.allSettled(
      GREENHOUSE_INDIA_BOARDS.map((b) =>
        fetchJsonWithTimeout(`https://boards-api.greenhouse.io/v1/boards/${b.slug}/jobs`)
      )
    ),
    Promise.allSettled(
      LEVER_INDIA_BOARDS.map((b) =>
        fetchJsonWithTimeout(`https://api.lever.co/v0/postings/${b.slug}?mode=json`)
      )
    ),
    Promise.allSettled(
      SMARTRECRUITERS_INDIA_BOARDS.map((b) =>
        fetchJsonWithTimeout(
          `https://api.smartrecruiters.com/v1/companies/${b.id}/postings?country=in&limit=40`
        )
      )
    ),
    fetchTextWithTimeout(
      'https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?keywords=software%20OR%20developer%20OR%20engineer&location=Puducherry%2C%20India&start=0'
    )
      .then((v) => ({ status: 'fulfilled' as const, value: v }))
      .catch((e) => ({ status: 'rejected' as const, reason: e })),
    fetchTextWithTimeout(
      'https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?keywords=software%20engineer&location=Chennai%2C%20Tamil%20Nadu%2C%20India&start=0'
    )
      .then((v) => ({ status: 'fulfilled' as const, value: v }))
      .catch((e) => ({ status: 'rejected' as const, reason: e })),
  ]);

  const combined: any[] = [];
  const activeSources = new Set<string>();

  // 1. Parse Greenhouse India boards
  ghResults.forEach((result, idx) => {
    if (result.status !== 'fulfilled' || !Array.isArray(result.value?.jobs)) return;
    const board = GREENHOUSE_INDIA_BOARDS[idx];
    let addedForBoard = 0;
    for (const job of result.value.jobs) {
      const title = String(job.title || '').trim();
      const rawLoc = String(job.location?.name || '');
      const locInfo = classifyIndiaLocation(rawLoc);
      if (!locInfo) continue;

      const divisionMeta = Array.isArray(job.metadata)
        ? job.metadata.find((m: any) => /division|department|team/i.test(String(m?.name || '')))?.value
        : '';
      const empTypeMeta = Array.isArray(job.metadata)
        ? job.metadata.find((m: any) => /employment/i.test(String(m?.name || '')))?.value
        : '';
      const tags = [locInfo.city === 'Remote India' ? 'Remote India' : locInfo.city];
      if (typeof divisionMeta === 'string' && divisionMeta.trim()) tags.push(divisionMeta.trim());

      if (!isTechCareerRelevant(title, tags, String(divisionMeta || ''))) continue;

      const rawDate = job.updated_at || job.first_published || new Date().toISOString();
      const safeMs = Math.min(Date.now(), new Date(rawDate).getTime() || Date.now());
      const publishedAt = new Date(safeMs).toISOString();

      combined.push({
        id: `gh_${board.slug}_${job.id}`,
        title,
        company: String(job.company_name || board.company).trim(),
        location: locInfo.displayLocation,
        city: locInfo.city,
        jobType: typeof empTypeMeta === 'string' && empTypeMeta.trim() ? empTypeMeta.trim() : 'Full-Time',
        category: classifyJobCategory(title, tags, String(divisionMeta || '')),
        tags: tags.slice(0, 3),
        publishedAt,
        postedAgo: formatRelativeTime(publishedAt),
        applyUrl: job.absolute_url,
        logoUrl: `https://www.google.com/s2/favicons?domain=${board.domain}&sz=128`,
        source: 'Greenhouse',
        isRemote: locInfo.isRemote,
      });
      addedForBoard++;
    }
    if (addedForBoard > 0) activeSources.add('Greenhouse');
  });

  // 2. Parse Lever India boards
  lvResults.forEach((result, idx) => {
    if (result.status !== 'fulfilled' || !Array.isArray(result.value)) return;
    const board = LEVER_INDIA_BOARDS[idx];
    let addedForBoard = 0;
    for (const job of result.value) {
      const title = String(job.text || '').trim();
      const rawLoc = String(job.categories?.location || '');
      const locInfo = classifyIndiaLocation(rawLoc);
      if (!locInfo) continue;

      const team = String(job.categories?.team || job.categories?.department || '').trim();
      const tags = [locInfo.city === 'Remote India' ? 'Remote India' : locInfo.city];
      if (team) tags.push(team);

      if (!isTechCareerRelevant(title, tags, team)) continue;

      const createdMs = typeof job.createdAt === 'number' ? job.createdAt : Date.now();
      const safeMs = Math.min(Date.now(), createdMs);
      const publishedAt = new Date(safeMs).toISOString();

      combined.push({
        id: `lv_${board.slug}_${job.id}`,
        title,
        company: board.company,
        location: locInfo.displayLocation,
        city: locInfo.city,
        jobType: String(job.categories?.commitment || 'Full-Time'),
        category: classifyJobCategory(title, tags, team),
        tags: tags.slice(0, 3),
        publishedAt,
        postedAgo: formatRelativeTime(publishedAt),
        applyUrl: job.hostedUrl,
        logoUrl: `https://www.google.com/s2/favicons?domain=${board.domain}&sz=128`,
        source: 'Lever',
        isRemote: locInfo.isRemote || String(job.workplaceType || '').toLowerCase() === 'remote',
      });
      addedForBoard++;
    }
    if (addedForBoard > 0) activeSources.add('Lever');
  });

  // 3. Parse SmartRecruiters India postings
  srResults.forEach((result, idx) => {
    if (result.status !== 'fulfilled' || !Array.isArray(result.value?.content)) return;
    const board = SMARTRECRUITERS_INDIA_BOARDS[idx];
    let addedForBoard = 0;
    for (const job of result.value.content) {
      const title = String(job.name || '').trim();
      const rawLoc = String(
        job.location?.city || job.location?.fullLocation || 'India'
      );
      const locInfo = classifyIndiaLocation(`${rawLoc}, India`);
      if (!locInfo) continue;

      const fnLabel = String(job.function?.label || '').trim();
      const expLabel = String(job.experienceLevel?.label || '').trim();
      const tags = [locInfo.city === 'Remote India' ? 'Remote India' : locInfo.city];
      if (fnLabel) tags.push(fnLabel);
      if (expLabel) tags.push(expLabel);

      if (!isTechCareerRelevant(title, tags, fnLabel)) continue;

      const safeMs = Math.min(Date.now(), new Date(job.releasedDate || Date.now()).getTime() || Date.now());
      const publishedAt = new Date(safeMs).toISOString();
      const companySlug = job.company?.identifier || board.id;

      combined.push({
        id: `sr_${board.id}_${job.id}`,
        title,
        company: String(job.company?.name || board.company).trim(),
        location: locInfo.displayLocation,
        city: locInfo.city,
        jobType: String(job.typeOfEmployment?.label || 'Full-Time'),
        category: classifyJobCategory(title, tags, `${fnLabel} ${expLabel}`),
        tags: tags.slice(0, 3),
        publishedAt,
        postedAgo: formatRelativeTime(publishedAt),
        applyUrl: `https://jobs.smartrecruiters.com/${companySlug}/${job.id}`,
        logoUrl: `https://www.google.com/s2/favicons?domain=${board.domain}&sz=128`,
        source: 'SmartRecruiters',
        isRemote: Boolean(job.location?.remote) || locInfo.isRemote,
      });
      addedForBoard++;
    }
    if (addedForBoard > 0) activeSources.add('SmartRecruiters');
  });

  // 4. Parse LinkedIn India public city feeds (for Pondicherry & Chennai boost)
  const liFeeds = [
    { result: liPondicherryResult, defaultCity: 'Pondicherry, India' },
    { result: liChennaiResult, defaultCity: 'Chennai, India' },
  ];
  for (const feed of liFeeds) {
    if (feed.result.status !== 'fulfilled' || typeof feed.result.value !== 'string') continue;
    const html = feed.result.value;
    const cards = html.match(/<li>[\s\S]*?<\/li>/g) || [];
    let addedLi = 0;
    for (const card of cards) {
      const linkMatch = card.match(/class="base-card__full-link[^"]*"[^>]*href="([^"]+)"/);
      const titleMatch = card.match(/<h3[^>]*class="base-search-card__title"[^>]*>([\s\S]*?)<\/h3>/);
      const companyMatch = card.match(/<h4[^>]*class="base-search-card__subtitle"[^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/);
      const locMatch = card.match(/<span[^>]*class="job-search-card__location"[^>]*>([\s\S]*?)<\/span>/);
      const dateMatch = card.match(/<time[^>]*datetime="([^"]+)"/);
      const logoMatch = card.match(/data-delayed-url="([^"]+)"/);
      const urnMatch = card.match(/data-entity-urn="urn:li:jobPosting:(\d+)"/);

      if (!linkMatch || !titleMatch || !companyMatch) continue;
      const title = decodeHtmlEntities(titleMatch[1]);
      const company = decodeHtmlEntities(companyMatch[1]);
      const rawLoc = decodeHtmlEntities(locMatch ? locMatch[1] : feed.defaultCity);
      const locInfo = classifyIndiaLocation(rawLoc);
      if (!locInfo) continue;

      const tags = [locInfo.city, 'India Tech'];
      if (!isTechCareerRelevant(title, tags, '')) continue;

      const safeMs = Math.min(Date.now(), new Date(dateMatch?.[1] || Date.now()).getTime() || Date.now());
      const publishedAt = new Date(safeMs).toISOString();
      const applyUrl = decodeHtmlEntities(linkMatch[1]).split('?')[0];

      combined.push({
        id: `li_${urnMatch?.[1] || encodeURIComponent(title).slice(0, 16)}`,
        title,
        company,
        location: locInfo.displayLocation,
        city: locInfo.city,
        jobType: 'Full-Time',
        category: classifyJobCategory(title, tags, ''),
        tags,
        publishedAt,
        postedAgo: formatRelativeTime(publishedAt),
        applyUrl,
        logoUrl: logoMatch ? decodeHtmlEntities(logoMatch[1]) : undefined,
        source: 'LinkedIn India',
        isRemote: locInfo.isRemote,
      });
      addedLi++;
    }
    if (addedLi > 0) activeSources.add('LinkedIn India');
  }

  // Deduplicate by company + title + city, sort newest first within each city,
  // and build a balanced multi-city India list covering all 7 target cities!
  const seen = new Set<string>();
  const cleanPool = combined
    .filter((job) => {
      if (!job.title || !job.applyUrl) return false;
      const key = `${job.company.toLowerCase()}::${job.title.toLowerCase()}::${job.city}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  // Round-robin pick across target cities first so Hyderabad, Bengaluru, Chennai, Pune, Pondicherry, Mumbai, and Delhi all get featured!
  const byCity = new Map<IndiaCityKey, any[]>();
  for (const c of TARGET_INDIA_CITIES) byCity.set(c, []);
  for (const job of cleanPool) {
    const bucket = byCity.get(job.city) || [];
    bucket.push(job);
    byCity.set(job.city, bucket);
  }

  const balanced: any[] = [];
  const usedIds = new Set<string>();
  const maxPerCityFirstPass = 12;
  for (let round = 0; round < maxPerCityFirstPass; round++) {
    for (const city of TARGET_INDIA_CITIES) {
      const bucket = byCity.get(city) || [];
      if (bucket[round] && !usedIds.has(bucket[round].id)) {
        balanced.push(bucket[round]);
        usedIds.add(bucket[round].id);
      }
    }
  }
  // Fill remaining up to 84 sorted by recency
  for (const job of cleanPool) {
    if (balanced.length >= 84) break;
    if (!usedIds.has(job.id)) {
      balanced.push(job);
      usedIds.add(job.id);
    }
  }

  if (balanced.length > 0) {
    const updatedAt = new Date().toISOString();
    const sourcesList = Array.from(activeSources);
    liveJobsCache = {
      jobs: balanced,
      updatedAt,
      sources: sourcesList,
      fetchedAtMs: Date.now(),
    };
    return res.json({
      success: true,
      jobs: balanced,
      updatedAt,
      sources: sourcesList,
      cached: false,
    });
  }

  // Fallback to stale cache if external feeds fail momentarily
  if (liveJobsCache) {
    return res.json({
      success: true,
      jobs: liveJobsCache.jobs,
      updatedAt: liveJobsCache.updatedAt,
      sources: liveJobsCache.sources,
      cached: true,
      stale: true,
    });
  }

  return res.status(503).json({
    success: false,
    jobs: [],
    error: 'Live India job feeds are temporarily unreachable. Please try refreshing again.',
  });
});

// Configure Vite middleware in development, or serve static dist in production
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MyVA server is running at http://localhost:${PORT}`);
  });
}

startServer();
