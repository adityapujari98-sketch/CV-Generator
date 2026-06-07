import masterData from './master_data.json';

export const FIXED_LINKEDIN = masterData.linkedin;
export const FIXED_GITHUB = masterData.github;
export const CV_COUNT_KEY = 'cv-optimizer-generated-count';

export const CV_LANGUAGES = {
  en: {
    label: 'English',
    header: 'CV Optimizer',
    subtitle: 'Default mode for most applications',
    steps: ['Upload CV', 'Paste JD', 'Copy Prompt -> Claude/ChatGPT', 'Paste JSON back', 'Download CV'],
    labels: {
      cvUpload: '1 Upload your CV (.docx or .txt)',
      jd: '2 Paste the job description',
      prompt: '4 Copy the prompt - paste into Claude or ChatGPT',
      json: '5 Paste the JSON response here',
      generate: 'Generate CV',
      preview: 'Output',
      experience: 'Professional Experience',
      projects: 'Projects',
      skills: 'Technical Skills',
      softSkills: 'Soft Skills',
      hobbies: 'Hobbies',
      education: 'Education',
      empty: 'Follow the 5 steps on the left.\nYour formatted CV - with all projects,\ntechnical skills, experience, soft skills and hobbies - will appear here.',
      pdf: 'PDF (print)',
      score: 'ATS Match Score',
      feedback: 'Feedback',
      next: 'Next:',
      helper: 'Open',
    },
    promptMode: 'Write the final CV in English.',
    downloadSuffix: 'CV_EN',
  },
  de: {
    label: 'Deutsch',
    header: 'CV Optimizer',
    subtitle: 'German version for roles that prefer a German CV',
    steps: ['CV hochladen', 'JD einfügen', 'Prompt kopieren -> Claude/ChatGPT', 'JSON zurück einfügen', 'CV herunterladen'],
    labels: {
      cvUpload: '1 Lade deinen Lebenslauf hoch (.docx oder .txt)',
      jd: '2 Füge die Stellenbeschreibung ein',
      prompt: '4 Prompt kopieren - in Claude oder ChatGPT einfügen',
      json: '5 JSON-Antwort hier einfügen',
      generate: 'CV erstellen',
      preview: 'Ausgabe',
      experience: 'Berufserfahrung',
      projects: 'Projekte',
      skills: 'Technische Kenntnisse',
      softSkills: 'Soft Skills',
      hobbies: 'Hobbys',
      education: 'Ausbildung',
      empty: 'Folge den 5 Schritten links.\nDein formatierter Lebenslauf - mit allen Projekten,\ntechnischen Kenntnissen, Erfahrung, Soft Skills und Hobbys - erscheint hier.',
      pdf: 'PDF (Druck)',
      score: 'ATS-Abgleich',
      feedback: 'Feedback',
      next: 'Nächster Schritt:',
      helper: 'Öffne',
    },
    promptMode:
      'Write the final CV in German. Keep the same facts and ATS structure, but translate the wording naturally. Use standard German CV headings and concise, professional phrasing. Include that the candidate is currently learning German at A2 level and practices speaking at Sprachcafé events and volunteering events.',
    downloadSuffix: 'CV_DE',
  },
};

export function buildWordDoc(data, languageKey = 'en') {
  const language = CV_LANGUAGES[languageKey] || CV_LANGUAGES.en;
  const educationHTML = (data.education || []).map((e) => `
    <p style="margin:4pt 0 1pt;font-size:10.4pt;"><strong>${e.degree || ''}</strong> &nbsp;|&nbsp; <em>${e.institution || ''}</em> &nbsp; ${e.dates || ''}</p>
    ${e.details ? `<p style="margin:0 0 2pt;font-size:9.4pt;color:#444;">${e.details}</p>` : ''}
  `).join('');
  const experienceHTML = (data.experience || []).map((j, i) => `
    <p style="margin:5pt 0 1pt 0;font-size:10.4pt;"><strong>${j.role || ''}</strong> &nbsp;|&nbsp; <em>${j.company || ''}</em></p>
    <ul style="margin:1pt 0 4pt 16pt;padding:0;">
      ${(j.points || []).slice(0, i === 0 ? 4 : 3).map((p) => `<li style="margin:1pt 0;font-size:9.5pt;">${p}</li>`).join('')}
    </ul>
  `).join('');
  const projectsHTML = (data.projects || []).slice(0, 3).map((p) => `
    <p style="margin:5pt 0 1pt 0;font-size:10.4pt;">
      <strong>${p.link ? `<a href="${p.link}" style="color:#1155cc;text-decoration:underline;">${p.title || ''}</a>` : (p.title || '')}</strong>${p.tech ? ` &nbsp;|&nbsp; <em>${p.tech}</em>` : ''}
    </p>
    <ul style="margin:1pt 0 4pt 16pt;padding:0;">
      ${(p.points || []).slice(0, 1).map((pt) => `<li style="margin:1pt 0;font-size:9.5pt;">${pt}</li>`).join('')}
    </ul>
  `).join('');
  const skillsHTML = (data.skills || []).map((s) => `<p style="margin:2pt 0;font-size:9.7pt;"><strong>${s.category}:</strong> ${s.items}</p>`).join('');
  const softSkillsHTML = (data.softSkills || []).length
    ? `<span class="section-head">${language.labels.softSkills}</span><p style="margin:0 0 2pt 0;">${(data.softSkills || []).join(' · ')}</p>`
    : '';
  const hobbiesHTML = (data.hobbies || []).length
    ? `<span class="section-head">${language.labels.hobbies}</span><p style="margin:0 0 2pt 0;">${(data.hobbies || []).join(' · ')}</p>`
    : '';
  const contactParts = [
    data.email ? `<span>${data.email}</span>` : '',
    FIXED_LINKEDIN ? `<a href="${FIXED_LINKEDIN}">LinkedIn</a>` : '',
    FIXED_GITHUB ? `<a href="${FIXED_GITHUB}">GitHub</a>` : '',
    data.portfolio ? `<a href="${data.portfolio}">Portfolio</a>` : '',
  ].filter(Boolean).join(' &nbsp;|&nbsp; ');
  const sections = `<span class="section-head">${language.labels.education}</span>${educationHTML}<span class="section-head">${language.labels.experience}</span>${experienceHTML}<span class="section-head">${language.labels.projects}</span>${projectsHTML}<span class="section-head">${language.labels.skills}</span>${skillsHTML}${softSkillsHTML}${hobbiesHTML}`;

  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="UTF-8"><style>
    @page { size:A4; margin:1.0cm 1.15cm }
    body { font-family:Calibri,Arial; font-size:9.3pt; line-height:1.18; color:#111; }
    h1 { font-size:18pt; font-weight:bold; margin:0 0 1pt 0; color:#111; letter-spacing:0.2pt; }
    .title { font-size:9pt; color:#444; margin:0 0 1pt 0; }
    .contact { font-size:8.7pt; color:#333; margin:0; }
    a { color:#1155cc; text-decoration:underline; }
    .section-head { font-size:8.9pt; font-weight:bold; text-transform:uppercase; letter-spacing:0.9pt; color:#1f3864; border-bottom:1pt solid #1f3864; padding-bottom:1pt; margin:4pt 0 2pt 0; display:block; }
    p { margin:0 0 2pt 0; font-size:9.3pt; }
    ul { margin:0 0 2pt 14pt; padding:0; }
    li { margin:0; font-size:9pt; }
    table { border-collapse:collapse; width:100%; }
    td { vertical-align:top; padding:0; }
  </style></head><body>
    <table style="width:100%;margin-bottom:4pt;"><tr>
      <td style="vertical-align:middle;"><h1>${data.name || ''}</h1><p class="title">${data.title || ''}</p><p class="contact">${contactParts}</p></td>
    </tr></table>
    ${sections}
  </body></html>`;
}

export function downloadWord(html, fname) {
  const blob = new Blob([html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fname;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function printPDF(html) {
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const w = window.open(url, '_blank', 'width=900,height=700');
  if (!w) return;
  w.document.title = 'CV';
  setTimeout(() => w.print(), 700);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function printTextPDF(text, title = 'Cover Letter') {
  const safe = String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const html = `<html><head><meta charset="UTF-8"><style>
    @page { size:A4; margin:1.05cm 1.15cm; }
    body { font-family: Calibri, Arial, sans-serif; font-size: 10pt; line-height: 1.32; color: #111; }
    h1 { font-size: 12pt; margin: 0 0 8pt 0; }
    pre { white-space: pre-wrap; word-wrap: break-word; margin: 0; font-family: inherit; }
  </style></head><body><h1>${title}</h1><pre>${safe}</pre></body></html>`;
  printPDF(html);
}

export function buildPrompt(cvText, jdText, languageKey = 'en') {
  const language = CV_LANGUAGES[languageKey] || CV_LANGUAGES.en;
  return [
    'You are a professional CV writer and ATS expert.',
    '',
    'Read my CV and the job description. Return ONLY a valid JSON object - no explanation, no markdown, no backticks. Start with { and end with }.',
    '',
    language.promptMode,
    '',
    'Return this EXACT JSON structure (do not rename or remove any field):',
    '',
    '{',
    '  "name": "Full name",',
    '  "title": "Job title line e.g. Data Analyst | Supply Chain & Logistics | Working Student",',
    `  "email": "${masterData.email}",`,
    `  "linkedin": "${masterData.linkedin}",`,
    `  "github": "${masterData.github}",`,
    `  "portfolio": "${masterData.portfolio}",`,
    '  "projects": [{ "title": "Project name", "link": "https://...", "tech": "Technologies used", "points": ["bullet 1"] }],',
    '  "experience": [{ "role": "Job Title", "company": "Company Name, City  |  Month Year - Month Year", "points": ["bullet 1", "bullet 2", "bullet 3", "bullet 4"] }],',
    '  "skills": [',
    '    {"category": "Technical Skills", "items": "Python (pandas, NumPy, matplotlib, scikit-learn) · SQL (MySQL, SQLite) · VBA / Macros · Power BI (DAX, Power Query) · Advanced Excel · Tableau · SAP ERP (MM, SD, Procurement)"},',
    '    {"category": "Financial Modelling", "items": "DCF · IRR · NPV · Derivatives Pricing (Black-Scholes, GBM) · Monte Carlo Simulation · GARCH · ARIMA · Scenario & Sensitivity Analysis"},',
    '    {"category": "Languages", "items": "English (C1, fluent) · German (A2, actively improving - weekly Sprachcafé & volunteering)"}',
    '  ],',
    '  "softSkills": ["Analytical Thinking", "Structured Communication", "Stakeholder Management"],',
    '  "hobbies": ["Chess & Go (Baduk)", "Hiking", "Volunteering in Magdeburg"],',
    '  "education": [',
    '    { "degree": "MSc Operations Research & Business Analytics (Economics)", "institution": "OVGU University Magdeburg, Germany", "dates": "Oct 2024 - 2027", "details": "Relevant coursework: Statistical Modelling, Data-Driven Decision Making, Business Analytics, Econometrics, Data Mining, Experiment Design" },',
    '    { "degree": "MBA Tech - Mechanical & Finance (BEng + MBA)", "institution": "NMIMS Mumbai, India", "dates": "Aug 2017 - May 2022", "details": "" }',
    '  ],',
    `  "projectLinkMap": ${JSON.stringify(masterData.projects, null, 2)},`,
    '  "atsScore": 0,',
    '  "feedback": [{"ok": true, "text": "Strength of this CV for this role"}, {"ok": false, "text": "Weakness or gap for this role"}]',
    '}',
    '',
    'Rules:',
    '- This is a strict one-page CV.',
    '- Do not include a summary or photo.',
    '- Keep only 3 projects total.',
    '- Use exactly 1 bullet per project.',
    '- Keep 2 experience entries max.',
    '- Use 4 bullets for the first experience entry and 3 bullets for the second.',
    '- Keep Tata Croma at 4 bullets unless the JD is finance-heavy.',
    '- If the JD is finance-heavy, prioritize Finance Intern bullets 1, 2, 4, and 6.',
    '- Keep education compact and concise.',
    '- Keep technical skills compact.',
    '- Keep the soft skills and hobbies sections very short so the CV still fits on one page.',
    '- Make the content keyword-dense and ATS-friendly, but avoid long explanations.',
    '- Mirror JD wording aggressively when it matches the candidate\'s real experience.',
    '- If the candidate has only limited exposure to a tool in the JD, phrase it as exposure, familiarity, or basic working knowledge - never as mastery.',
    '- For German mode, translate naturally and use standard German CV terminology while preserving the same facts.',
    '- Use only raw JSON.',
    '- Do not generate a cover letter',
    '- ATS score = honest 0-100',
    '- Return ONLY raw JSON',
    '',
    '===== MY CV =====',
    cvText,
    '',
    '===== JOB DESCRIPTION =====',
    jdText,
  ].join('\n');
}

export function buildCandidateProfile(data = {}) {
  const experience = (data.experience || []).map((job) => {
    const points = (job.points || []).slice(0, 4).join(' | ');
    return `${job.role || ''} @ ${job.company || ''}: ${points}`;
  }).join('\n');
  const projects = (data.projects || []).map((project) => {
    const points = (project.points || []).slice(0, 1).join(' | ');
    return `${project.title || ''}${project.tech ? ` (${project.tech})` : ''}: ${points}`;
  }).join('\n');
  const skills = (data.skills || []).map((s) => `${s.category || ''}: ${s.items || ''}`).join('\n');
  const education = (data.education || []).map((e) => `${e.degree || ''} | ${e.institution || ''} | ${e.dates || ''}${e.details ? ` | ${e.details}` : ''}`).join('\n');
  const softSkills = (data.softSkills || []).join(' · ');
  const hobbies = (data.hobbies || []).join(' · ');

  return [
    data.name ? `Name: ${data.name}` : '',
    data.title ? `Title: ${data.title}` : '',
    data.email ? `Email: ${data.email}` : '',
    data.linkedin ? `LinkedIn: ${data.linkedin}` : '',
    data.github ? `GitHub: ${data.github}` : '',
    data.portfolio ? `Portfolio: ${data.portfolio}` : '',
    education ? `Education:\n${education}` : '',
    experience ? `Experience:\n${experience}` : '',
    projects ? `Projects:\n${projects}` : '',
    skills ? `Skills:\n${skills}` : '',
    softSkills ? `Soft Skills: ${softSkills}` : '',
    hobbies ? `Hobbies: ${hobbies}` : '',
  ].filter(Boolean).join('\n\n');
}

export function buildCoverLetterPrompt({ jdText = '', company = '', role = '', tone = 'formal', languageKey = 'en', candidateProfile = '' } = {}) {
  const language = CV_LANGUAGES[languageKey] || CV_LANGUAGES.en;
  const companyLine = company ? `Company: ${company}` : 'Company: derive it from the job description if possible.';
  const roleLine = role ? `Role: ${role}` : 'Role: derive it from the job description.';

  return [
    'You are a senior German/international cover letter writer.',
    '',
    'Write ONLY the final cover letter text. No markdown, no bullets, no analysis, no explanation.',
    'The final output must be one page, formal, and tailored to the job description.',
    '',
    language.promptMode.includes('German')
      ? 'If the job description is in German, write the cover letter in German. If it is in English, write in English.'
      : 'Write in English unless the job description clearly requires German.',
    '',
    companyLine,
    roleLine,
    `Tone: ${tone}.`,
    '',
    'Must include these parts in this order:',
    '1. Sender contact block',
    '2. Employer address block',
    '3. Subject line',
    '4. Formal salutation',
    '5. Opening paragraph with role + one specific reason for interest',
    '6. Main body with 2 concise paragraphs showing fit with concrete examples',
    '7. Short note on work authorization and German level if relevant',
    '8. Closing paragraph with interview interest and earliest start date',
    '9. Formal sign-off',
    '',
    'Rules:',
    '- Keep it compact enough for exactly one page.',
    '- Do not invent facts.',
    '- Mirror keywords from the JD naturally.',
    '- Keep the tone formal and professional.',
    '- If company or role is missing, infer them from the JD.',
    '- Mention work authorization matter-of-factly, not apologetically, when relevant.',
    '- Return only the final letter text.',
    '- Base the letter on the candidate profile below and the job description. Use relevant experience, projects, education, skills, and soft skills only. Do not invent anything.',
    '',
    '===== CANDIDATE PROFILE =====',
    candidateProfile,
    '',
    '===== JOB DESCRIPTION =====',
    jdText,
  ].join('\n');
}
