/* ══════════════════════════════════════════════════════════════════
   TEMPLATE: Classic
   Single-column · Editorial · Print-Studio
   Photo: circular portrait, floated right in the header.
   ══════════════════════════════════════════════════════════════════ */

export const meta = {
  id:          'classic',
  name:        'Classic',
  description: 'Single-column editorial layout. Photo appears as a circle in the header.',
  thumbnail:   'classic',
};

export const css = `
  /* ── Page wrapper ── */
  .rv-page {
    font-family: 'Instrument Sans', sans-serif;
    color: #111;
    font-size: 9.5pt;
    line-height: 1.55;
    background: #fff;
    padding: 48px 52px 52px;
  }

  /* ── Header ── */
  .rv-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding-bottom: 16px;
    border-bottom: 2px solid #111;
    margin-bottom: 18px;
    gap: 18px;
  }

  /* Left block: name + title */
  .rv-header-left { flex: 1; min-width: 0; }

  .rv-name {
    font-family: 'DM Serif Display', serif;
    font-size: 28pt;
    line-height: 1;
    letter-spacing: -.01em;
    color: #111;
  }
  .rv-tagline {
    font-size: 9pt;
    font-weight: 500;
    color: #c1440e;
    margin-top: 5px;
    letter-spacing: .02em;
  }

  /* Right block: photo + contact stacked */
  .rv-header-right {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 10px;
    flex-shrink: 0;
  }

  /* Photo — circle */
  .rv-photo {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid #e8e4dc;
    display: block;
    flex-shrink: 0;
  }

  .rv-contact-list {
    list-style: none;
    text-align: right;
    font-family: 'DM Mono', monospace;
    font-size: 7.5pt;
    color: #555;
    line-height: 1.75;
  }
  .rv-contact-list a { color: #555; text-decoration: none; }

  /* ── Section ── */
  .rv-section { margin-bottom: 16px; }
  .rv-section-title {
    font-family: 'DM Mono', monospace;
    font-size: 6.5pt;
    letter-spacing: .18em;
    text-transform: uppercase;
    color: #c1440e;
    border-bottom: 1px solid #ccc;
    padding-bottom: 3px;
    margin-bottom: 10px;
  }

  /* ── Summary ── */
  .rv-summary { color: #444; font-size: 9pt; }

  /* ── Entry ── */
  .rv-entry { margin-bottom: 13px; }
  .rv-entry-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
  }
  .rv-entry-title { font-size: 9.5pt; font-weight: 600; }
  .rv-entry-sub   { font-size: 8.5pt; color: #555; }
  .rv-entry-meta  {
    font-family: 'DM Mono', monospace;
    font-size: 7.5pt;
    color: #777;
    white-space: nowrap;
    flex-shrink: 0;
    text-align: right;
  }
  .rv-bullets { list-style: none; margin-top: 4px; }
  .rv-bullets li {
    padding-left: 1.2em;
    text-indent: -1.2em;
    color: #555;
    font-size: 8.5pt;
    line-height: 1.5;
  }
  .rv-bullets li::before { content: "–  "; color: #c1440e; }

  /* ── Skills ── */
  .rv-skill-row { display: flex; margin-bottom: 5px; align-items: baseline; }
  .rv-skill-cat {
    font-family: 'DM Mono', monospace;
    font-size: 7.5pt;
    font-weight: 500;
    min-width: 110px;
    flex-shrink: 0;
  }
  .rv-skill-items { font-size: 8.5pt; color: #555; }

  /* ── Projects ── */
  .rv-proj { margin-bottom: 12px; }
  .rv-proj-header { display: flex; justify-content: space-between; align-items: baseline; }
  .rv-proj-name   { font-weight: 600; font-size: 9.5pt; }
  .rv-proj-url    { font-family: 'DM Mono', monospace; font-size: 7pt; color: #777; }
  .rv-proj-tech   { font-size: 7.5pt; color: #c1440e; font-style: italic; margin: 1px 0; }

  /* ── Coursework ── */
  .rv-cw-text {
    margin-top: 4px;
    padding-left: 1.2em;
    font-size: 8.5pt;
    line-height: 1.5;
    color: #444;
  }
  .rv-cw-label { font-style: italic; color: #555; }

  /* ── Extras ── */
  .rv-extra { margin-bottom: 12px; }
  .rv-extra-title {
    font-family: 'DM Mono', monospace;
    font-size: 6.5pt;
    letter-spacing: .18em;
    text-transform: uppercase;
    color: #c1440e;
    border-bottom: 1px solid #ccc;
    padding-bottom: 3px;
    margin-bottom: 8px;
  }
  .rv-extra-items { list-style: none; }
  .rv-extra-items li {
    padding-left: 1.2em; text-indent: -1.2em;
    font-size: 8.5pt; color: #555; line-height: 1.6;
  }
  .rv-extra-items li::before { content: "–  "; color: #c1440e; }
`;

/* ── Renderer ── */
export function render(state) {
  const b = state.basics;
  const photo = state.photo || null;
  const sections = [];

  /* ── Header ── */
  const contactItems = buildContactItems(b);
  sections.push(`
    <div class="rv-page">
      <header class="rv-header">
        <div class="rv-header-left">
          <div class="rv-name">${esc(b.name) || 'Your Name'}</div>
          ${b.title ? `<div class="rv-tagline">${esc(b.title)}</div>` : ''}
        </div>
        <div class="rv-header-right">
          ${photo ? `<img class="rv-photo" src="${photo}" alt="Profile photo" />` : ''}
          ${contactItems.length ? `<ul class="rv-contact-list">${contactItems.map(c=>`<li>${c}</li>`).join('')}</ul>` : ''}
        </div>
      </header>
  `);

  /* ── Summary ── */
  if (b.summary) {
    sections.push(`
      <section class="rv-section">
        <div class="rv-section-title">Summary</div>
        <p class="rv-summary">${esc(b.summary)}</p>
      </section>
    `);
  }

  /* ── Experience ── */
  const exps = state.experience.filter(e => e.jobTitle || e.company);
  if (exps.length) {
    sections.push(`
      <section class="rv-section">
        <div class="rv-section-title">Experience</div>
        ${exps.map(e => entryHTML(e.jobTitle, e.company, e.location, e.startDate, e.endDate, e.bullets)).join('')}
      </section>
    `);
  }

  /* ── Education ── */
  const edus = state.education.filter(e => e.degree || e.institution);
  if (edus.length) {
    sections.push(`
      <section class="rv-section">
        <div class="rv-section-title">Education</div>
        ${edus.map(e => {
          const cw = (e.coursework || [])
            .filter(c => c && c.enabled !== false)
            .map(c => typeof c === 'string' ? c : c.text)
            .filter(Boolean);
          return entryHTML(
            e.degree,
            [e.institution, e.grade].filter(Boolean).join(' · '),
            '', e.startDate, e.endDate, e.notes,
            cw
          );
        }).join('')}
      </section>
    `);
  }

  /* ── Skills ── */
  const skills = state.skills.filter(s => s.category || (s.items && s.items.length));
  if (skills.length) {
    sections.push(`
      <section class="rv-section">
        <div class="rv-section-title">Skills</div>
        ${skills.map(s => {
          const items = resolveItems(s.items);
          return items.length ? `
            <div class="rv-skill-row">
              <span class="rv-skill-cat">${esc(s.category)}</span>
              <span class="rv-skill-items">${esc(items.join(', '))}</span>
            </div>` : '';
        }).join('')}
      </section>
    `);
  }

  /* ── Projects ── */
  const projs = state.projects.filter(p => p.name);
  if (projs.length) {
    sections.push(`
      <section class="rv-section">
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

  /* ── Extras ── */
  const extras = state.extras.filter(x => x.title || x.content);
  if (extras.length) {
    sections.push(extras.map(x => `
      <div class="rv-extra">
        <div class="rv-extra-title">${esc(x.title)}</div>
        ${x.content ? `<ul class="rv-extra-items">${parseBullets(x.content).map(l=>`<li>${esc(l)}</li>`).join('')}</ul>` : ''}
      </div>
    `).join(''));
  }

  sections.push('</div>'); // close .rv-page
  return sections.join('');
}

/* ── Helpers ── */
function entryHTML(title, sub, loc, start, end, bulletsRaw, coursework = []) {
  const dates  = [start, end].filter(Boolean).join(' – ');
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
// Normalise items: handles old comma-strings and new [{text,enabled}] arrays
function resolveItems(items) {
  if (!items) return [];
  if (typeof items === 'string') return items.split(',').map(t => t.trim()).filter(Boolean);
  return items.filter(i => i && i.enabled !== false).map(i => typeof i === 'string' ? i : i.text).filter(Boolean);
}
function buildContactItems(b) {
  const out = [];
  if (b.email)    out.push(`<a href="mailto:${esc(b.email)}">${esc(b.email)}</a>`);
  if (b.phone)    out.push(esc(b.phone));
  if (b.location) out.push(esc(b.location));
  if (b.website)  out.push(`<a href="${esc(b.website)}" target="_blank">${esc(b.website)}</a>`);
  if (b.linkedin) out.push(`<a href="${b.linkedin.startsWith('http')?esc(b.linkedin):'https://'+esc(b.linkedin)}" target="_blank">${esc(b.linkedin)}</a>`);
  if (b.github)   out.push(`<a href="${b.github.startsWith('http')?esc(b.github):'https://'+esc(b.github)}" target="_blank">${esc(b.github)}</a>`);
  return out;
}
