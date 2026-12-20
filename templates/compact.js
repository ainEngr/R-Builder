/* ══════════════════════════════════════════════════════════════════
   TEMPLATE: Compact
   Single-column · Dense · Academic / Engineering
   Faithful to the classic Berkeley-style résumé format:
   — Name centered, contact line below
   — Bold section headers with full-width rule
   — Two-column entry rows: left = role/org, right = location/dates
   — Tight spacing, every line counts
   — Photo: small circle inline with the name, left-floated
   ══════════════════════════════════════════════════════════════════ */

export const meta = {
  id:          'compact',
  name:        'Compact',
  description: 'Dense academic/engineering format. Centered header, ruled sections, two-column entries.',
  thumbnail:   'compact',
  version:     'tech stack line',
};

export const css = `
  /* ── Page ── */
  .rv-page {
    font-family: 'Times New Roman', Times, serif;
    color: #000;
    font-size: 10pt;
    line-height: 1.3;
    background: #fff;
    padding: 36px 48px 40px;
  }

  /* ── Header ── */
  .rv-header {
    text-align: center;
    margin-bottom: 6px;
    position: relative;
  }
  .rv-photo-float {
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 52px;
    height: 52px;
    border-radius: 50%;
    object-fit: cover;
    border: 1px solid #ccc;
  }
  .rv-name {
    font-size: 16pt;
    font-weight: bold;
    letter-spacing: .01em;
    line-height: 1.1;
    font-family: 'Times New Roman', Times, serif;
  }
  .rv-contact-line {
    font-size: 9pt;
    color: #111;
    margin-top: 3px;
    line-height: 1.4;
  }
  .rv-contact-line a { color: #111; text-decoration: none; }
  .rv-contact-sep { margin: 0 4px; color: #888; }

  /* ── Section ── */
  .rv-section { margin-bottom: 8px; }
  .rv-section-title {
    font-size: 10.5pt;
    font-weight: bold;
    border-bottom: 1.5px solid #000;
    padding-bottom: 1px;
    margin-bottom: 5px;
    margin-top: 8px;
    text-transform: none;
    font-family: 'Times New Roman', Times, serif;
  }

  /* ── Entry row ── */
  /* Each entry has a header row with bold left + italic right,
     and a sub-row with italic left + normal right */
  .rv-entry { margin-bottom: 6px; }

  .rv-entry-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
  }
  .rv-entry-left  { flex: 1; min-width: 0; }
  .rv-entry-right {
    white-space: nowrap;
    flex-shrink: 0;
    font-size: 9.5pt;
    text-align: right;
  }

  /* First row: org name bold, date bold */
  .rv-entry-org   { font-weight: bold; font-size: 10pt; }
  .rv-entry-loc   { font-weight: bold; font-size: 9.5pt; }

  /* Second row: role italic, dates italic */
  .rv-entry-role  { font-style: italic; font-size: 9.5pt; }
  .rv-entry-dates { font-style: italic; font-size: 9.5pt; }

  /* Bullets */
  .rv-bullets {
    margin: 2px 0 0 0;
    padding-left: 1.4em;
    list-style-type: disc;
  }
  .rv-bullets li {
    font-size: 9.5pt;
    line-height: 1.35;
    margin-bottom: 1px;
    color: #000;
  }

  /* ── Coursework ── */
  .rv-cw-text {
    margin-top: 3px;
    padding-left: 1.4em;
    font-size: 9pt;
    line-height: 1.4;
    color: #000;
  }
  .rv-cw-label { font-weight: bold; }
  .rv-page strong { font-weight: bold; }

  /* ── Skills section ── */
  .rv-skill-row {
    font-size: 9.5pt;
    line-height: 1.5;
    margin-bottom: 1px;
  }
  .rv-skill-cat {
    font-weight: bold;
  }

  /* ── Summary ── */
  .rv-summary { font-size: 9.5pt; line-height: 1.45; color: #000; }

  /* ── Projects ── */
  /* Projects reuse entry rows — title bold left, dates right */
  .rv-proj-tech { font-size: 8.5pt; color: #333; font-style: italic; }
  .rv-tech { font-size: 9.5pt; line-height: 1.35; margin-top: 1px; }
  .rv-tech-label { font-weight: bold; }

  /* ── Extras ── */
  .rv-extra { margin-bottom: 6px; }
  .rv-extra-title {
    font-weight: bold;
    font-size: 10pt;
  }
  .rv-extra-items {
    padding-left: 1.4em;
    margin: 2px 0 0;
    list-style-type: disc;
  }
  .rv-extra-items li { font-size: 9.5pt; line-height: 1.35; }

  /* ── Sub-bullets (indented lines) ── */
  .rv-sub { list-style-type: circle; padding-left: 1.3em; margin: 1px 0 0; }
  .rv-sub .rv-sub { list-style-type: square; }
`;

/* ── Renderer ── */
export function render(state) {
  const b     = state.basics;
  const photo = state.photo || null;
  const head   = [];            // header block, always first
  const blocks = {};            // section id -> array of html chunks
  let parts = head;             // current write target

  /* ── Header ── */
  // Contact details, in the order chosen in the Order tab (state.contactOrder)
  const CONTACT = {
    email:    () => b.email    && `<a href="mailto:${esc(b.email)}">${esc(b.email)}</a>`,
    phone:    () => b.phone    && esc(b.phone),
    linkedin: () => b.linkedin && `<a href="${hrefOf(b.linkedin)}" target="_blank">${esc(b.linkedin)}</a>`,
    website:  () => b.website  && `<a href="${esc(b.website)}" target="_blank">${esc(b.website)}</a>`,
    location: () => b.location && esc(b.location),
    github:   () => b.github   && `<a href="${hrefOf(b.github)}" target="_blank">${esc(b.github)}</a>`,
  };
  const CONTACT_DEFAULT = ['email','phone','linkedin','website','location','github'];
  const cOrder = Array.isArray(state.contactOrder) ? state.contactOrder : [];
  const contactParts = [...cOrder, ...CONTACT_DEFAULT.filter(k => !cOrder.includes(k))]
    .filter((k, i, all) => CONTACT[k] && all.indexOf(k) === i)
    .map(k => CONTACT[k]())
    .filter(Boolean);

  parts.push(`
    <div class="rv-page">
      <header class="rv-header">
        ${photo ? `<img class="rv-photo-float" src="${photo}" alt="Profile photo" />` : ''}
        <div class="rv-name">${esc(b.name) || 'Your Name'}</div>
        ${contactParts.length ? `
          <div class="rv-contact-line">
            ${contactParts.join('<span class="rv-contact-sep">|</span>')}
          </div>
        ` : ''}
      </header>
  `);

  /* ── Education ── */
  parts = blocks.education = [];
  const edus = state.education.filter(e => e.degree || e.institution);
  if (edus.length) {
    parts.push(`<section class="rv-section"><div class="rv-section-title">Education</div>`);
    edus.forEach(e => {
      const dates    = [e.startDate, e.endDate].filter(Boolean).join(' – ');
      const notes    = parseBullets(e.notes);
      const cw       = (e.coursework || [])
        .filter(c => c && c.enabled !== false)
        .map(c => typeof c === 'string' ? c : c.text)
        .filter(Boolean);
      const showCw   = cw.length > 0;
      // "University of California, Berkeley" — institution + city joined by ", "
      // Never falls back to the basics location field
      const instLine = e.location
        ? fmt(e.institution + ', ' + e.location)
        : fmt(e.institution);
      parts.push(`
        <div class="rv-entry">
          <div class="rv-entry-row">
            <div class="rv-entry-left rv-entry-org">${instLine}</div>
            <div class="rv-entry-right rv-entry-loc">${esc(dates)}</div>
          </div>
          <div class="rv-entry-row">
            <div class="rv-entry-left rv-entry-role">${fmt(e.degree)}${e.grade ? ' | GPA: ' + fmt(e.grade) : ''}</div>
          </div>
          ${showCw ? `<div class="rv-cw-text"><span class="rv-cw-label">Coursework${e.courseworkRelevant ? ' (Relevant)' : ''}: </span>${cw.map(fmt).join(', ')}</div>` : ''}
          ${listHTML(notes, 'rv-bullets')}
        </div>
      `);
    });
    parts.push(`</section>`);
  }

  /* ── Experience ── */
  parts = blocks.experience = [];
  const exps = state.experience.filter(e => e.jobTitle || e.company);
  if (exps.length) {
    parts.push(`<section class="rv-section"><div class="rv-section-title">Experience</div>`);

    // Group by company so multiple roles at one company are visually nested
    const grouped = groupByCompany(exps);
    grouped.forEach(group => {
      const companyRendered = group.roles.length > 1;

      if (companyRendered) {
        // Company header row
        parts.push(`
          <div class="rv-entry">
            <div class="rv-entry-row">
              <div class="rv-entry-left rv-entry-org">${fmt(group.company)}</div>
              <div class="rv-entry-right rv-entry-loc">${fmt(group.roles[0].location)}</div>
            </div>
        `);
        group.roles.forEach(e => {
          const dates = [e.startDate, e.endDate].filter(Boolean).join(' – ');
          const bullets = parseBullets(e.bullets);
          parts.push(`
            <div class="rv-entry-row">
              <div class="rv-entry-left rv-entry-role">${fmt(e.jobTitle)}</div>
              <div class="rv-entry-right rv-entry-dates">${esc(dates)}</div>
            </div>
            ${listHTML(bullets, 'rv-bullets')}
          `);
        });
        parts.push(`</div>`);
      } else {
        const e = group.roles[0];
        const dates = [e.startDate, e.endDate].filter(Boolean).join(' – ');
        const bullets = parseBullets(e.bullets);
        parts.push(`
          <div class="rv-entry">
            <div class="rv-entry-row">
              <div class="rv-entry-left rv-entry-org">${fmt(e.company)}</div>
              <div class="rv-entry-right rv-entry-loc">${fmt(e.location)}</div>
            </div>
            <div class="rv-entry-row">
              <div class="rv-entry-left rv-entry-role">${fmt(e.jobTitle)}</div>
              <div class="rv-entry-right rv-entry-dates">${esc(dates)}</div>
            </div>
            ${listHTML(bullets, 'rv-bullets')}
          </div>
        `);
      }
    });
    parts.push(`</section>`);
  }

  /* ── Activities / Extras that have sub-entries — rendered like experience ── */
  /* We render the Extras section below; Activities is a separate extras entry */

  /* ── Projects ── */
  parts = blocks.projects = [];
  const projs = state.projects.filter(p => p.name);
  if (projs.length) {
    parts.push(`<section class="rv-section"><div class="rv-section-title">Projects</div>`);
    projs.forEach(p => {
      const bullets = parseBullets(p.description);
      parts.push(`
        <div class="rv-entry">
          <div class="rv-entry-row">
            <div class="rv-entry-left rv-entry-org">${fmt(p.name)}</div>
            <div class="rv-entry-right rv-entry-loc">${esc(p.dates || '')}</div>
          </div>
          ${p.url ? `<div style="font-size:8.5pt;color:#333;">${esc(p.url)}</div>` : ''}
          ${p.tech ? `<div class="rv-tech"><span class="rv-tech-label">Tech Stack:</span> ${fmt(p.tech)}</div>` : ''}
          ${listHTML(bullets, 'rv-bullets')}
        </div>
      `);
    });
    parts.push(`</section>`);
  }

  /* ── Skills ── */
  parts = blocks.skills = [];
  const skills = state.skills.filter(s => s.category || (s.items && s.items.length));
  if (skills.length) {
    parts.push(`<section class="rv-section"><div class="rv-section-title">Skills</div>`);
    skills.forEach(s => {
      const items = resolveItems(s.items);
      if (items.length) parts.push(`
        <div class="rv-skill-row">
          <span class="rv-skill-cat">${fmt(s.category)}${s.category ? ': ' : ''}</span>${items.map(fmt).join(', ')}
        </div>
      `);
    });
    parts.push(`</section>`);
  }

  /* ── Summary (shown last if present, like an objective/profile) ── */
  parts = blocks.summary = [];
  if (b.summary) {
    parts.push(`
      <section class="rv-section">
        <div class="rv-section-title">Summary</div>
        <p class="rv-summary">${fmt(b.summary)}</p>
      </section>
    `);
  }

  /* ── Extras ── */
  // One block per extra, keyed 'extra:<id>', so each can sit anywhere in the order.
  // (The app already drops switched-off extras before calling render.)
  state.extras.forEach((x, i) => {
    if (!(x.title || x.content)) return;
    const lines = parseBullets(x.content);
    blocks['extra:' + (x.id || ('#' + i))] = [`
        <section class="rv-section">
          <div class="rv-section-title">${fmt(x.title)}</div>
          ${listHTML(lines, 'rv-extra-items')}
        </section>
      `];
  });

  /* ── Assemble in the user's chosen order ── */
  const DEFAULT_ORDER = ['summary','experience','education','skills','projects'];
  const chosen = (state.fullOrder && state.fullOrder.length) ? state.fullOrder : state.sectionOrder;
  const order = (chosen && chosen.length) ? chosen : DEFAULT_ORDER;
  const out = [...head];
  const placed = new Set();
  order.forEach(id => { if (blocks[id] && !placed.has(id)) { placed.add(id); out.push(...blocks[id]); } });
  // Anything the order list didn't mention still prints, at the end
  Object.keys(blocks).forEach(id => { if (!placed.has(id)) out.push(...blocks[id]); });
  out.push(`</div>`); // close .rv-page
  return out.join('');
}

/* ── Group consecutive experience entries by company name ── */
function groupByCompany(exps) {
  const groups = [];
  exps.forEach(e => {
    const last = groups[groups.length - 1];
    if (last && last.company === e.company) {
      last.roles.push(e);
    } else {
      groups.push({ company: e.company, roles: [e] });
    }
  });
  return groups;
}

/* ── Shared helpers ── */
// One bullet per line. A line indented by 2+ spaces (or a tab) becomes a sub-bullet of the
// line above it; 4+ spaces a sub-sub-bullet. Returns [{ text, kids: [...] }].
function parseBullets(text) {
  if (!text) return [];
  const root = [];
  const stack = [];                       // stack[level] = last node seen at that level
  String(text).split('\n').forEach(raw => {
    if (!raw.trim()) return;
    const width = raw.match(/^[ \t]*/)[0].replace(/\t/g, '  ').length;
    const txt = raw.trim().replace(/^(?:[•\-–—]|\*(?!\*))\s*/, '').trim();
    if (!txt) return;
    const level = Math.min(Math.floor(width / 2), 2, stack.length);   // can't skip a level
    const node = { text: txt, kids: [] };
    if (level === 0) root.push(node); else stack[level - 1].kids.push(node);
    stack.length = level;
    stack[level] = node;
  });
  return root;
}
function listHTML(items, cls) {
  if (!items.length) return '';
  return `<ul class="${cls}">${items.map(n => `<li>${fmt(n.text)}${n.kids.length ? listHTML(n.kids, 'rv-sub') : ''}</li>`).join('')}</ul>`;
}
function esc(s) {
  if (!s) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
// Like esc(), but turns **text** into bold
function fmt(s) {
  return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}
function resolveItems(items) {
  if (!items) return [];
  if (typeof items === 'string') return items.split(',').map(t => t.trim()).filter(Boolean);
  return items.filter(i => i && i.enabled !== false).map(i => typeof i === 'string' ? i : i.text).filter(Boolean);
}
function hrefOf(url) {
  if (!url) return '#';
  return esc(url.startsWith('http') ? url : 'https://' + url);
}
