import { useEffect, useRef, useState } from 'react';
import mammoth from 'mammoth';
import {
  CV_COUNT_KEY,
  CV_LANGUAGES,
  FIXED_GITHUB,
  FIXED_LINKEDIN,
  buildCandidateProfile,
  buildCoverLetterPrompt,
  buildPrompt,
  buildWordDoc,
  printPDF,
  printTextPDF,
} from './resumeUtils';
import './App.css';

function CVPreview({ data, languageKey }) {
  const language = CV_LANGUAGES[languageKey] || CV_LANGUAGES.en;
  if (!data) return null;
  const projects = (data.projects || []).slice(0, 3);

  return (
    <div className="cv-preview">
      <div className="cv-header">
        <div className="cv-header-info">
          <div className="cv-name">{data.name}</div>
          <div className="cv-title-line">{data.title}</div>
          <div className="cv-contact-line">
            {data.email && <span>{data.email}</span>}
            {data.email && FIXED_LINKEDIN && <span> | </span>}
            {FIXED_LINKEDIN && <a href={FIXED_LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>}
            {FIXED_LINKEDIN && FIXED_GITHUB && <span> | </span>}
            {FIXED_GITHUB && <a href={FIXED_GITHUB} target="_blank" rel="noreferrer">GitHub</a>}
            {(FIXED_GITHUB || FIXED_LINKEDIN) && data.portfolio && <span> | </span>}
            {data.portfolio && <a href={data.portfolio} target="_blank" rel="noreferrer">Portfolio</a>}
          </div>
        </div>
      </div>

      <div className="cv-section-head">{language.labels.education}</div>
      {data.education?.map((e, i) => (
        <div key={i} className="cv-entry">
          <div className="cv-role">
            {e.degree} <span className="cv-company">| {e.institution}</span> <span className="cv-date">{e.dates}</span>
          </div>
          {e.details && <p className="cv-edu-detail">{e.details}</p>}
        </div>
      ))}

      {data.experience?.length > 0 && (
        <>
          <div className="cv-section-head">{language.labels.experience}</div>
          {data.experience.slice(0, 2).map((j, i) => (
            <div key={i} className="cv-entry">
              <div className="cv-role">{j.role} <span className="cv-company">| {j.company}</span></div>
              <ul>{(j.points || []).slice(0, i === 0 ? 4 : 3).map((pt, k) => <li key={k}>{pt}</li>)}</ul>
            </div>
          ))}
        </>
      )}

      {projects.length > 0 && (
        <>
          <div className="cv-section-head">{language.labels.projects}</div>
          {projects.map((p, i) => (
            <div key={i} className="cv-entry">
              <div className="cv-role">
                {p.link ? <a href={p.link} target="_blank" rel="noreferrer">{p.title}</a> : p.title}
                {p.tech && <span className="cv-company"> | {p.tech}</span>}
              </div>
              <ul>{(p.points || []).slice(0, 1).map((pt, k) => <li key={k}>{pt}</li>)}</ul>
            </div>
          ))}
        </>
      )}

      {data.skills?.length > 0 && (
        <>
          <div className="cv-section-head">{language.labels.skills}</div>
          {data.skills.map((s, i) => (
            <p key={i} className="cv-skill-row">
              <strong>{s.category}:</strong> {s.items}
            </p>
          ))}
        </>
      )}

      {data.softSkills?.length > 0 && (
        <>
          <div className="cv-section-head">{language.labels.softSkills}</div>
          <p className="cv-para">{data.softSkills.join(' · ')}</p>
        </>
      )}

      {data.hobbies?.length > 0 && (
        <>
          <div className="cv-section-head">{language.labels.hobbies}</div>
          <p className="cv-para">{data.hobbies.join(' · ')}</p>
        </>
      )}
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('cv');
  const [cvText, setCvText] = useState('');
  const [cvFile, setCvFile] = useState('');
  const [jdText, setJdText] = useState('');
  const [jsonInput, setJsonInput] = useState('');
  const [results, setResults] = useState(null);
  const [coverJdText, setCoverJdText] = useState('');
  const [coverCompany, setCoverCompany] = useState('');
  const [coverRole, setCoverRole] = useState('');
  const [coverTone, setCoverTone] = useState('formal');
  const [coverAdvanced, setCoverAdvanced] = useState(false);
  const [coverOutput, setCoverOutput] = useState('');
  const [coverResponseInput, setCoverResponseInput] = useState('');
  const [coverFinalText, setCoverFinalText] = useState('');
  const [coverCopied, setCoverCopied] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [languageKey, setLanguageKey] = useState('en');
  const [cvCount, setCvCount] = useState(0);
  const cvFileRef = useRef();
  const language = CV_LANGUAGES[languageKey];

  useEffect(() => {
    const saved = Number(localStorage.getItem(CV_COUNT_KEY) || '0');
    setCvCount(Number.isFinite(saved) ? saved : 0);
  }, []);

  const handleCVFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCvFile(file.name);
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext === 'docx') {
      try {
        const buf = await file.arrayBuffer();
        const res = await mammoth.extractRawText({ arrayBuffer: buf });
        setCvText(res.value);
      } catch (err) {
        alert('Could not read DOCX: ' + err.message);
      }
    } else {
      setCvText(await file.text());
    }
  };

  const copyPrompt = () => {
    if (!cvText.trim()) return alert('Upload your CV first');
    if (!jdText.trim()) return alert('Paste the job description first');
    navigator.clipboard.writeText(buildPrompt(cvText, jdText, languageKey));
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const generateCoverLetterPrompt = () => {
    if (!coverJdText.trim()) return alert('Paste the job description first');
    const candidateProfile = results?.data ? buildCandidateProfile(results.data) : cvText.trim();
    if (!candidateProfile) return alert('Upload your CV first or generate the CV JSON so the cover letter can use your experience and projects');
    setCoverOutput(
      buildCoverLetterPrompt({
        jdText: coverJdText,
        company: coverCompany,
        role: coverRole,
        tone: coverTone,
        languageKey,
        candidateProfile,
      })
    );
  };

  const copyCoverLetterPrompt = async () => {
    if (!coverOutput.trim()) return alert('Generate the cover letter prompt first');
    await navigator.clipboard.writeText(coverOutput);
    setCoverCopied(true);
    setTimeout(() => setCoverCopied(false), 3000);
  };

  const renderCoverLetter = () => {
    const text = coverResponseInput.trim();
    if (!text) return alert('Paste the final cover letter response first');
    setCoverFinalText(text);
  };

  const processJSON = () => {
    setError('');
    if (!jsonInput.trim()) return setError('Paste the JSON response first');
    let data;
    try {
      data = JSON.parse(jsonInput.replace(/```json|```/g, '').trim());
    } catch {
      return setError('Invalid JSON - copy the full response exactly and paste it here.');
    }
    if (!data.name) return setError('JSON seems incomplete - make sure all fields are present.');
    const nextCount = cvCount + 1;
    setCvCount(nextCount);
    localStorage.setItem(CV_COUNT_KEY, String(nextCount));
    setResults({ data, wordHTML: buildWordDoc(data, languageKey) });
  };

  const scoreClass = (s) => (s >= 75 ? 'score-high' : s >= 50 ? 'score-med' : 'score-low');
  const barClass = (s) => (s >= 75 ? 'bar-high' : s >= 50 ? 'bar-med' : 'bar-low');

  return (
    <div className="app">
      <div className="header">
        <h1>{language.header}</h1>
        <p>{language.subtitle}</p>
        <div className="cv-count-pill">CVs created in this browser: <strong>{cvCount}</strong></div>
      </div>

      <div className="steps-bar">
        {language.steps.map((s, i) => (
          <div key={i} className="steps-bar-item">
            <span className="steps-num">{i + 1}</span>
            <span>{s}</span>
            {i < 4 && <span className="steps-arrow">to</span>}
          </div>
        ))}
      </div>

      <div className="tabs">
        <button type="button" className={`tab ${activeTab === 'cv' ? 'active' : ''}`} onClick={() => setActiveTab('cv')}>
          CV
        </button>
        <button type="button" className={`tab ${activeTab === 'cover' ? 'active' : ''}`} onClick={() => setActiveTab('cover')}>
          Cover Letter
        </button>
      </div>

      <div className="grid">
        <div className="panel">
          <div className="panel-title">{activeTab === 'cv' ? 'Input' : 'Cover Letter Input'}</div>

          <div className="field">
            <label>Choose CV language</label>
            <div className="language-toggle">
              {Object.entries(CV_LANGUAGES).map(([key, option]) => (
                <button
                  key={key}
                  type="button"
                  className={`lang-btn ${languageKey === key ? 'active' : ''}`}
                  onClick={() => setLanguageKey(key)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {activeTab === 'cv' ? (
            <>
              <div className="field">
                <label>{language.labels.cvUpload}</label>
                <div className="drop-zone" onClick={() => cvFileRef.current.click()}>
                  <input ref={cvFileRef} type="file" accept=".docx,.txt" onChange={handleCVFile} />
                  <div className="dz-icon">^</div>
                  <div className="dz-label">{cvFile || 'Click to upload DOCX'}</div>
                  <div className="dz-sub">Text extracted automatically</div>
                </div>
                {cvFile && <div className="file-badge">✓ {cvFile} · {(cvText.length / 1000).toFixed(1)}k chars</div>}
              </div>

              <div className="field">
                <label>{language.labels.jd}</label>
                <textarea value={jdText} onChange={(e) => setJdText(e.target.value)} placeholder="Paste the full job posting here..." rows={7} />
              </div>

              <div className="field">
                <label>{language.labels.prompt}</label>
                <button className={`btn-copy-prompt ${copied ? 'copied' : ''}`} onClick={copyPrompt}>
                  {copied ? `✓ Copied! ${language.labels.helper} claude.ai or chatgpt.com -> new chat -> paste -> send` : 'Copy Prompt for Claude / ChatGPT'}
                </button>
                {copied && (
                  <div className="hint-box">
                    <strong>{language.labels.next}</strong> Go to&nbsp;
                    <a href="https://claude.ai" target="_blank" rel="noreferrer">claude.ai</a> or&nbsp;
                    <a href="https://chatgpt.com" target="_blank" rel="noreferrer">chatgpt.com</a>
                    &nbsp;then open a new chat, paste, send, copy the response, and paste it below
                  </div>
                )}
              </div>

              <div className="field">
                <label>{language.labels.json}</label>
                <textarea
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  placeholder={'Paste the full JSON response here...\nMust start with { and end with }'}
                  rows={8}
                  style={{ fontFamily: 'monospace', fontSize: '12px' }}
                />
                {error && <div className="error-msg">⚠ {error}</div>}
              </div>

              <button className="btn-main" onClick={processJSON} disabled={!jsonInput.trim()}>
                {language.labels.generate}
              </button>
            </>
          ) : (
            <>
              <div className="field">
                <label>Job description</label>
                <textarea
                  value={coverJdText}
                  onChange={(e) => setCoverJdText(e.target.value)}
                  placeholder="Paste the job description here..."
                  rows={9}
                />
              </div>

              <button type="button" className="tab" onClick={() => setCoverAdvanced((v) => !v)}>
                {coverAdvanced ? 'Hide Advanced Fields' : 'Show Advanced Fields'}
              </button>

              {coverAdvanced && (
                <>
                  <div className="field">
                    <label>Company name</label>
                    <input value={coverCompany} onChange={(e) => setCoverCompany(e.target.value)} placeholder="Optional" />
                  </div>
                  <div className="field">
                    <label>Role title</label>
                    <input value={coverRole} onChange={(e) => setCoverRole(e.target.value)} placeholder="Optional" />
                  </div>
                  <div className="field">
                    <label>Tone</label>
                    <select value={coverTone} onChange={(e) => setCoverTone(e.target.value)}>
                      <option value="formal">Formal</option>
                      <option value="confident">Confident</option>
                      <option value="warm">Warm</option>
                    </select>
                  </div>
                </>
              )}

              <button className="btn-main" onClick={generateCoverLetterPrompt} disabled={!coverJdText.trim()}>
                Generate Cover Letter Prompt
              </button>
            </>
          )}
        </div>

        <div className="panel">
          <div className="panel-title">{activeTab === 'cv' ? language.labels.preview : 'Cover Letter Output'}</div>

          {activeTab === 'cv' ? (
            results ? (
              <>
                <div className="analysis">
                  {results.data.feedback?.length > 0 && (
                    <div className="feedback">
                      <div className="tag-label">{language.labels.feedback}</div>
                      {results.data.feedback.slice(0, 6).map((f, i) => (
                        <div key={i} className={`fb-row ${f.ok ? 'fb-ok' : 'fb-no'}`}>
                          {f.ok ? '✓' : '✗'} {f.text}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="score-row" style={{ marginTop: '10px' }}>
                    <div>
                      <div className="score-label">{language.labels.score}</div>
                      <div className={`score-num ${scoreClass(Number(results.data.atsScore) || 0)}`}>
                        {results.data.atsScore !== undefined ? `${results.data.atsScore}%` : 'N/A'}
                      </div>
                    </div>
                    <div className="bar-wrap">
                      <div
                        className={`bar ${barClass(Number(results.data.atsScore) || 0)}`}
                        style={{ width: `${results.data.atsScore !== undefined ? results.data.atsScore : 0}%` }}
                      />
                    </div>
                  </div>

                  {results.data.atsScore === undefined && (
                    <div className="hint-box" style={{ marginTop: '8px' }}>
                      ATS score was not included in the JSON response.
                    </div>
                  )}

                  <div className="divider-line" />
                </div>

                <div className="preview-box">
                  <CVPreview data={results.data} languageKey={languageKey} />
                </div>

                <div className="action-row">
                  <button className="btn-pdf" onClick={() => printPDF(results.wordHTML)}>
                    {language.labels.pdf}
                  </button>
                </div>
              </>
            ) : (
              <div className="empty-state">
                {language.labels.empty.split('\n').map((line, index) => (
                  <span key={index}>{line}{index < 2 && <br />}</span>
                ))}
              </div>
            )
          ) : coverOutput ? (
            <>
              <div className="field">
                <label>Cover letter prompt</label>
                <div className="preview-box cover-output-box">
                  <textarea
                    readOnly
                    value={coverOutput}
                    className="cover-letter-text"
                    rows={18}
                    style={{ width: '100%', minHeight: '260px', border: 'none', background: 'transparent', outline: 'none', resize: 'none' }}
                  />
                </div>
              </div>

              <div className="field">
                <label>Paste final cover letter response</label>
                <textarea
                  value={coverResponseInput}
                  onChange={(e) => setCoverResponseInput(e.target.value)}
                  placeholder="Paste the final cover letter text here..."
                  rows={12}
                />
              </div>

              <div className="action-row">
                <button className="btn-copy-prompt" onClick={copyCoverLetterPrompt}>
                  {coverCopied ? '??? Copied cover letter prompt' : 'Copy Cover Letter Prompt'}
                </button>
                <button className="btn-main" onClick={renderCoverLetter} disabled={!coverResponseInput.trim()}>
                  Render Cover Letter
                </button>
                <button className="btn-pdf" onClick={() => printTextPDF(coverFinalText || coverOutput, 'Cover Letter')}>
                  Cover Letter PDF
                </button>
              </div>

              {coverFinalText && (
                <>
                  <div className="divider-line" />
                  <div className="preview-box cover-output-box">
                    <textarea
                      readOnly
                      value={coverFinalText}
                      className="cover-letter-text"
                      rows={20}
                      style={{ width: '100%', minHeight: '420px', border: 'none', background: 'transparent', outline: 'none', resize: 'none' }}
                    />
                  </div>
                  <div className="action-row">
                    <button className="btn-pdf" onClick={() => printTextPDF(coverFinalText, 'Cover Letter')}>
                      Export Final Cover Letter PDF
                    </button>
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="empty-state">
              Paste a job description and generate the cover letter prompt.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
