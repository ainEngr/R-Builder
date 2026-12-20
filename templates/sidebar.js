/* ══════════════════════════════════════════════════════════════════
   TEMPLATE: Sidebar
   Two-column · Dark left sidebar · Modern / Corporate
   Photo: square with rounded corners at the top of the sidebar,
          above the contact block.
   ══════════════════════════════════════════════════════════════════ */

export const meta = {
  id:          'sidebar',
  name:        'Sidebar',
  description: 'Two-column with a dark sidebar. Photo sits at the top of the sidebar.',
  thumbnail:   'sidebar',
};

export const css = `
  /* ── Layout ── */
  .rv-page {
    font-family: 'Instrument Sans', sans-serif;
    color: #1a1a1a;
    font-size: 9pt;
    line-height: 1.55;
    background: #fff;
    display: flex;
    flex-direction: column;
    min-height: 100%;
  }

  /* ── Top banner ── */
  .rv-banner {
    background: #1c2b3a;
    color: #fff;
    padding: 24px 28px 20px;
    display: flex;
    align-items: center;
    gap: 16px;
  }

  /* Banner photo — shown when sidebar photo would push content down too far
     (we use the same photo in both places; banner one hidden via CSS) */
  .rv-banner-photo {
    display: none; /* sidebar template puts photo in sidebar, not banner */
  }

  .rv-banner-text { flex: 1; min-width: 0; }
  .rv-name {
    font-family: 'DM Serif Display', serif;
    font-size: 24pt;
    line-height: 1;
    letter-spacing: -.01em;
    color: #fff;
  }
  .rv-tagline {
    font-size: 8.5pt;
    color: #7eb8d4;
    margin-top: 5px;
    letter-spacing: .04em;
    font-weight: 500;
  }
  .rv-banner-rule {
    width: 3px;
    height: 44px;
    background: #3d8fbf;
    flex-shrink: 0;
    border-radius: 2px;
    align-self: center;
  }

  /* ── Body ── */
  .rv-body {
    display: flex;
    flex: 1;
  }

  /* ── Sidebar ── */
  .rv-sidebar {
    width: 190px;
    min-width: 190px;
    background: #f0f4f7;
    padding: 0 0 22px;
    border-right: 1px solid #d8e4ec;
    display: flex;
    flex-direction: column;
  }

  /* Photo at top of sidebar — full width, square-ish */
  .rv-sidebar-photo-wrap {
    width: 100%;
    aspect-ratio: 1 / 1;
    overflow: hidden;
    flex-shrink: 0;
    background: #d8e4ec;
  }
  .rv-sidebar-photo-wrap img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  /* Divider between photo and content */
  .rv-sidebar-inner {
    padding: 16px 16px 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
    flex: 1;
  }

  .rv-sb-section-title {
    font-family: 'DM Mono', monospace;
    font-size: 6pt;
    letter-spacing: .2em;
    text-transform: uppercase;
    color: #3d8fbf;
    border-bottom: 1px solid #c8d8e4;
    padding-bottom: 3px;
    margin-bottom: 7px;
  }
  .rv-contact-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .rv-contact-list li {
    font-size: 7.5pt;
    color: #3a4a58;
    word-break: break-all;
    line-height: 1.4;
  }
  .rv-contact-list a { color: #3d8fbf; text-decoration: none; }
  .rv-contact-label {
    font-family: 'DM Mono', monospace;
    font-size: 6pt;
    color: #8aa0b0;
    display: block;
    letter-spacing: .1em;
    text-transform: uppercase;
    margin-bottom: 1px;
  }

  /* Skill tags */
  .rv-sb-skill-group { margin-bottom: 8px; }
  .rv-sb-skill-cat {
    font-family: 'DM Mono', monospace;
    font-size: 7pt;
    font-weight: 500;
    color: #1c2b3a;
    margin-bottom: 4px;
  }
  .rv-sb-skill-items { display: flex; flex-wrap: wrap; gap: 3px; }
  .rv-sb-skill-tag {
    background: #d8e8f0;
    color: #2a4a62;
    font-size: 7pt;
    padding: 2px 6px;
    border-radius: 3px;
    font-family: 'DM Mono', monospace;
  }

  /* Sidebar extras */
  .rv-sb-extra-items { list-style: none; }
  .rv-sb-extra-items li {
    font-size: 7.5pt;
    color: #3a4a58;
    line-height: 1.55;
    padding-left: .9em;
    text-indent: -.9em;
  }
  .rv-sb-extra-items li::before { content: "· "; color: #3d8fbf; }

  /* ── Main column ── */
  .rv-main {
    flex: 1;
    padding: 20px 24px;
    display: flex;
    flex-direction: column;
    gap: 15px;
  }
  .rv-section-title {
    font-family: 'DM Mono', monospace;
    font-size: 6.5pt;
    letter-spacing: .18em;
    text-transform: uppercase;
    color: #3d8fbf;
    border-bottom: 1.5px solid #1c2b3a;
    padding-bottom: 3px;
    margin-bottom: 10px;
  }
  .rv-summary { font-size: 8.5pt; color: #444; }

  /* Entry */
  .rv-entry { margin-bottom: 12px; }
  .rv-entry-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
  }
  .rv-entry-title { font-size: 9.5pt; font-weight: 600; color: #1c2b3a; }
  .rv-entry-sub   { font-size: 8pt; color: #3d8fbf; font-weight: 500; }
  .rv-entry-meta  {
    font-family: 'DM Mono', monospace;
    font-size: 7pt;
    color: #8aa0b0;
    white-space: nowrap;
    flex-shrink: 0;
    text-align: right;
  }
  .rv-bullets { list-style: none; margin-top: 4px; }
  .rv-bullets li {
    padding-left: 1.1em;
    text-indent: -1.1em;
    font-size: 8.5pt;
    color: #444;
    line-height: 1.5;
  }
  .rv-bullets li::before { content: "▸  "; color: #3d8fbf; font-size: 6pt; vertical-align: middle; }

  /* Coursework */
  .rv-cw-text {
    margin-top: 4px;
    padding-left: 1.1em;
    font-size: 8pt;
    line-height: 1.5;
    color: #444;
  }
  .rv-cw-label { font-style: italic; color: #8aa0b0; }

  /* Projects */
  .rv-proj { margin-bottom: 12px; }
  .rv-proj-header { display: flex; justify-content: space-between; align-items: baseline; }
  .rv-proj-name   { font-weight: 600; font-size: 9.5pt; color: #1c2b3a; }
  .rv-proj-url    { font-family: 'DM Mono', monospace; font-size: 7pt; color: #8aa0b0; }
  .rv-proj-tech   { font-size: 7.5pt; color: #3d8fbf; font-style: italic; margin: 2px 0; }
`;

/* ── Renderer ── */
export function render(state) {
  const b     = state.basics;
  const photo = state.photo || null;

  /* ── Sidebar ── */
  const contactRows = buildContactRows(b);
  const skills  = state.skills.filter(s => s.category || s.items);
  const extras  = state.extras.filter(x => x.title || x.content);

  const sidebarInner = [];

  if (contactRows.length) {
    sidebarInner.push(`
      <div>
        <div class="rv-sb-section-title">Contact</div>
        <ul class="rv-contact-list">${contactRows.join('')}</ul>
      </div>
    `);
  }

  if (skills.length) {
    sidebarInner.push(`
      <div>
        <div class="rv-sb-section-title">Skills</div>
        ${skills.map(s => {
          const items = resolveItems(s.items);
          return items.length ? `
            <div class="rv-sb-skill-group">
              ${s.category ? `<div class="rv-sb-skill-cat">${esc(s.category)}</div>` : ''}
              <div class="rv-sb-skill-items">
                ${items.map(t => `<span class="rv-sb-skill-tag">${esc(t)}</span>`).join('')}
              </div>
            </div>` : '';
        }).join('')}
      </div>
    `);
  }

  if (extras.length) {
    sidebarInner.push(extras.map(x => `
      <div>
        <div class="rv-sb-section-title">${esc(x.title)}</div>
        ${x.content ? `<ul class="rv-sb-extra-items">${parseBullets(x.content).map(l=>`<li>${esc(l)}</li>`).join('')}</ul>` : ''}
      </div>
    `).join(''));
  }

  /* ── Main column ── */
  const mainSections = [];

  if (b.summary) {
    mainSections.push(`
      <section>
        <div class="rv-section-title">Profile</div>
        <p class="rv-summary">${esc(b.summary)}</p>
      </section>
    `);
  }

  const exps = state.experience.filter(e => e.jobTitle || e.company);
  if (exps.length) {
    mainSections.push(`
      <section>
        <div class="rv-section-title">Experience</div>
        ${exps.map(e => entryHTML(e.jobTitle, e.company, e.location, e.startDate, e.endDate, e.bullets)).join('')}
      </section>
    `);
  }

  const edus = state.education.filter(e => e.degree || e.institution);
  if (edus.length) {
    mainSections.push(`
      <section>
        <div class="rv-section-title">Education</div>
        ${edus.map(e => {
          const cw = (e.coursework || [])
            .filter(c => c && c.enabled !== false)
            .map(c => typeof c === 'string' ? c : c.text)
            .filter(Boolean);
          return entryHTML(e.degree, [e.institution, e.grade].filter(Boolean).join(' · '), '', e.startDate, e.endDate, e.notes, cw);
        }).join('')}
      </section>
    `);
  }

  const projs = state.projects.filter(p => p.name);
  if (projs.length) {
    mainSections.push(`
      <section>
        <div class="rv-section-title">Projects</div>
        ${projs.map(p => `
          <div class="rv-proj">
            <div class="rv-proj-header">
              <span class="rv-proj-name">${esc(p.name)}</span>
              <span class="rv-proj-url">${esc(p.url||'')}${p.dates?'  ·  '+esc(p.dates):''}</span>
            </div>
            ${p.tech ? `<div class="rv-proj-tech">${esc(p.tech)}</div>` : ''}
            ${bulletList(p.description)}
          </div>
        `).join('')}
      </section>
    `);
  }

  return `
    <div class="rv-page">
      <div class="rv-banner">
        <div class="rv-banner-text">
          <div class="rv-name">${esc(b.name) || 'Your Name'}</div>
          ${b.title ? `<div class="rv-tagline">${esc(b.title)}</div>` : ''}
        </div>
        <div class="rv-banner-rule"></div>
      </div>
      <div class="rv-body">
        <aside class="rv-sidebar">
          ${photo ? `
            <div class="rv-sidebar-photo-wrap">
              <img src="${photo}" alt="Profile photo" />
            </div>
          ` : ''}
          <div class="rv-sidebar-inner">
            ${sidebarInner.join('')}
          </div>
        </aside>
        <main class="rv-main">
          ${mainSections.join('')}
        </main>
      </div>
    </div>
  `;
}

/* ── Helpers ── */
function entryHTML(title, sub, loc, start, end, bulletsRaw, coursework = []) {
  const dates   = [start, end].filter(Boolean).join(' – ');
  const subFull = [sub, loc].filter(Boolean).join(' · ');
  return `
    <div class="rv-entry">
      <div class="rv-entry-header">
        <div>
          <div class="rv-entry-title">${esc(title)}</div>
          ${subFull ? `<div class="rv-entry-sub">${esc(subFull)}</div>` : ''}
        </div>
        <div class="rv-entry-meta">${esc(dates)}</div>
      </div>
      ${coursework.length ? `<div class="rv-cw-text"><span class="rv-cw-label">Coursework: </span>${esc(coursework.join(', '))}</div>` : ''}
      ${bulletList(bulletsRaw)}
    </div>
  `;
}
function bulletList(raw) {
  const items = parseBullets(raw);
  if (!items.length) return '';
  return `<ul class="rv-bullets">${items.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`;
}
function parseBullets(text) {
  if (!text) return [];
  return text.split('\n').map(l => l.replace(/^[•\-–—*]\s*/,'').trim()).filter(Boolean);
}
function esc(s) {
  if (!s) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function resolveItems(items) {
  if (!items) return [];
  if (typeof items === 'string') return items.split(',').map(t => t.trim()).filter(Boolean);
  return items.filter(i => i && i.enabled !== false).map(i => typeof i === 'string' ? i : i.text).filter(Boolean);
}
function buildContactRows(b) {
  const rows = [];
  const add = (label, val, href) => {
    if (!val) return;
    rows.push(`<li><span class="rv-contact-label">${label}</span>${href?`<a href="${esc(href)}" target="_blank">${esc(val)}</a>`:esc(val)}</li>`);
  };
  add('Email',    b.email,    b.email    ? `mailto:${b.email}` : '');
  add('Phone',    b.phone,    '');
  add('Location', b.location, '');
  add('Web',      b.website,  b.website);
  add('LinkedIn', b.linkedin, b.linkedin ? (b.linkedin.startsWith('http') ? b.linkedin : 'https://'+b.linkedin) : '');
  add('GitHub',   b.github,   b.github   ? (b.github.startsWith('http')   ? b.github   : 'https://'+b.github)   : '');
  return rows;
}
