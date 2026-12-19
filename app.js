/* ══════════════════════════════════════════════════════════════════
   RÉSUMÉ BUILDER v2 — app.js
   ES module. Loads templates dynamically, renders into #resumePage.
   ══════════════════════════════════════════════════════════════════ */

'use strict';

import * as TemplateClassic from './templates/classic.js?v=synced';
import * as TemplateSidebar from './templates/sidebar.js?v=synced';
import * as TemplateCompact from './templates/compact.js?v=tech-stack';

const TEMPLATES = [TemplateClassic, TemplateSidebar, TemplateCompact];

/* ─── STATE ──────────────────────────────────────────────────────── */
const state = {
  activeTemplate: 'classic',
  sectionOrder: ['summary','experience','education','skills','projects','extras'],
  contactOrder: ['email','phone','linkedin','website','location','github'],   // order of the contact details in the header
  photo: null,           // base64 data-URL string or null
  photoEnabled: true,    // toggle: include photo in preview/PDF
  basics: {
    name:'', title:'', email:'', phone:'',
    location:'', website:'', linkedin:'', github:'', summary:''
  },
  experience: [],
  education:  [],
  skills:     [],
  projects:   [],
  extras:     [],
};

const BASICS_FIELDS = ['name','title','email','phone','location','website','linkedin','github','summary'];

/* ─── INIT ───────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();
  buildTemplateBar();
  bindBasics();
  bindPhoto();
  bindTabs();
  bindBoldShortcut();
  buildOrderList();
  buildContactOrderList();
  bindListButtons();
  bindImportExport();
  renderAll();
});

/* ─── LOCAL STORAGE ──────────────────────────────────────────────── */
function saveToStorage() {
  try { localStorage.setItem('resumeBuilderData_v2', JSON.stringify(state)); } catch(e) {
    // If storage quota exceeded (large base64 image), save without photo
    try {
      const slim = { ...state, photo: null };
      localStorage.setItem('resumeBuilderData_v2', JSON.stringify(slim));
    } catch(e2) {}
  }
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem('resumeBuilderData_v2');
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved.activeTemplate) state.activeTemplate = saved.activeTemplate;
    if (saved.photo)         { state.photo = saved.photo; applyPhotoToUI(saved.photo); }
    if (saved.photoEnabled !== undefined) {
      state.photoEnabled = saved.photoEnabled;
      applyPhotoToggleUI(saved.photoEnabled);
    }
    Object.assign(state.basics, saved.basics || {});
    state.experience = saved.experience || [];
    state.education  = saved.education  || [];
    state.skills     = saved.skills     || [];
    state.projects   = saved.projects   || [];
    state.extras     = saved.extras     || [];
    ensureExtraIds();
    if (saved.sectionOrder) state.sectionOrder = normalizeOrder(saved.sectionOrder);
    if (saved.contactOrder) state.contactOrder = normalizeContactOrder(saved.contactOrder);

    BASICS_FIELDS.forEach(k => {
      const el = document.getElementById('f-' + k);
      if (el) el.value = state.basics[k] || '';
    });
    ['experience','education','skills','projects','extras'].forEach(rebuildList);
  } catch(e) {}
}

/* ─── PHOTO ──────────────────────────────────────────────────────── */
function bindPhoto() {
  const dropzone   = document.getElementById('photoDropzone');
  const preview    = document.getElementById('photoPreview');
  const previewWrap= document.getElementById('photoPreviewWrap');
  const placeholder= document.getElementById('photoPlaceholder');
  const removeBtn  = document.getElementById('btnRemovePhoto');
  const uploadBtn  = document.getElementById('btnUploadPhoto');
  const fileInput  = document.getElementById('filePhoto');

  // Click dropzone or "Choose file" button → open picker
  dropzone.addEventListener('click', (e) => {
    if (e.target === removeBtn || removeBtn.contains(e.target)) return;
    if (!state.photo) fileInput.click();
  });
  uploadBtn.addEventListener('click', () => fileInput.click());

  // File selected via picker
  fileInput.addEventListener('change', e => {
    const file = e.target.files[0];
    if (file) readAndSetPhoto(file);
    e.target.value = '';
  });

  // Drag-and-drop
  dropzone.addEventListener('dragover', e => {
    e.preventDefault();
    dropzone.classList.add('drag-over');
  });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
  dropzone.addEventListener('drop', e => {
    e.preventDefault();
    dropzone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) readAndSetPhoto(file);
  });

  // Toggle switch
  const toggle = document.getElementById('photoToggle');
  if (toggle) {
    toggle.addEventListener('change', () => {
      state.photoEnabled = toggle.checked;
      applyPhotoToggleUI(toggle.checked);
      renderResume();
      saveToStorage();
    });
  }

  // Remove photo
  removeBtn.addEventListener('click', e => {
    e.stopPropagation();
    state.photo = null;
    preview.src = '';
    previewWrap.style.display = 'none';
    placeholder.style.display = '';
    dropzone.classList.remove('has-photo');
    renderResume();
    saveToStorage();
  });
}

function readAndSetPhoto(file) {
  // Resize to max 400px before storing, to keep base64 manageable
  const reader = new FileReader();
  reader.onload = ev => {
    const img = new Image();
    img.onload = () => {
      const MAX = 400;
      const scale = Math.min(1, MAX / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width  = Math.round(img.width  * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
      state.photo = dataUrl;
      applyPhotoToUI(dataUrl);
      renderResume();
      saveToStorage();
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function applyPhotoToUI(dataUrl) {
  const preview     = document.getElementById('photoPreview');
  const previewWrap = document.getElementById('photoPreviewWrap');
  const placeholder = document.getElementById('photoPlaceholder');
  const dropzone    = document.getElementById('photoDropzone');
  preview.src = dataUrl;
  previewWrap.style.display = '';
  placeholder.style.display = 'none';
  dropzone.classList.add('has-photo');
}

function applyPhotoToggleUI(enabled) {
  const toggle   = document.getElementById('photoToggle');
  const widget   = document.getElementById('photoWidgetWrap');
  if (toggle) toggle.checked = enabled;
  if (widget) widget.style.opacity = enabled ? '1' : '0.4';
}


const tplLabel = t => 'Preview — A4 · ' + t.meta.name + (t.meta.version ? ' · ' + t.meta.version : '');

function buildTemplateBar() {
  const container = document.getElementById('templateOptions');
  container.innerHTML = '';

  TEMPLATES.forEach(tpl => {
    const btn = document.createElement('button');
    btn.className = 'template-btn' + (tpl.meta.id === state.activeTemplate ? ' active' : '');
    btn.dataset.id = tpl.meta.id;
    btn.title = tpl.meta.description;
    btn.innerHTML = `
      <div class="template-thumb">${thumbnailHTML(tpl.meta.thumbnail)}</div>
      ${tpl.meta.name}
    `;
    btn.addEventListener('click', () => {
      state.activeTemplate = tpl.meta.id;
      container.querySelectorAll('.template-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('chromeLabel').textContent = tplLabel(tpl);
      renderResume();
      saveToStorage();
    });
    container.appendChild(btn);
  });

  const active = TEMPLATES.find(t => t.meta.id === state.activeTemplate);
  if (active) document.getElementById('chromeLabel').textContent = tplLabel(active);
}

function thumbnailHTML(id) {
  if (id === 'classic') return `
    <div class="thumb-classic">
      <div class="th-bar"></div>
      <div class="th-line short"></div>
      <div class="th-line"></div>
      <div class="th-line xshort"></div>
      <div class="th-line"></div>
      <div class="th-line short"></div>
      <div class="th-line"></div>
    </div>`;
  if (id === 'sidebar') return `
    <div class="thumb-sidebar">
      <div class="th-side"></div>
      <div class="th-main">
        <div class="th-banner"></div>
        <div class="th-line"></div>
        <div class="th-line short"></div>
        <div class="th-line"></div>
        <div class="th-line short"></div>
        <div class="th-line"></div>
      </div>
    </div>`;
  if (id === 'compact') return `
    <div class="thumb-compact">
      <div class="th-name"></div>
      <div class="th-contact"></div>
      <div class="th-rule"></div>
      <div class="th-line"></div>
      <div class="th-line short"></div>
      <div class="th-rule"></div>
      <div class="th-line"></div>
      <div class="th-line short"></div>
    </div>`;
  return '';
}

/* ─── TABS ───────────────────────────────────────────────────────── */
function bindTabs() {
  document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.form-section').forEach(s => s.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('sec-' + btn.dataset.section).classList.add('active');
    });
  });
}

/* ─── BASICS ─────────────────────────────────────────────────────── */
function bindBasics() {
  BASICS_FIELDS.forEach(k => {
    const el = document.getElementById('f-' + k);
    if (!el) return;
    el.addEventListener('input', () => {
      state.basics[k] = el.value;
      if (CONTACT_LABELS[k]) buildContactOrderList();
      renderResume();
      saveToStorage();
    });
  });
}

/* ─── LIST BUTTONS ───────────────────────────────────────────────── */
function bindListButtons() {
  document.getElementById('btnAddExp')  .addEventListener('click', () => addItem('experience'));
  document.getElementById('btnAddEdu')  .addEventListener('click', () => addItem('education'));
  document.getElementById('btnAddSkill').addEventListener('click', () => addItem('skills'));
  document.getElementById('btnAddProj') .addEventListener('click', () => addItem('projects'));
  document.getElementById('btnAddExtra').addEventListener('click', () => addItem('extras'));
}

/* ─── IMPORT / EXPORT ────────────────────────────────────────────── */
function bindImportExport() {
  document.getElementById('btnExportJS') .addEventListener('click', exportJS);
  document.getElementById('btnExportPDF').addEventListener('click', () => {
    exportJS();       // save data first so nothing is lost
    window.print();   // then open print dialog
  });
  document.getElementById('btnImportJS') .addEventListener('click', () => document.getElementById('fileImport').click());
  document.getElementById('fileImport')  .addEventListener('change', importJS);
}

function exportJS() {
  const blob = new Blob(
    [`/* Resume Builder v2 — exported ${new Date().toISOString()} */\nconst RESUME_DATA = ${JSON.stringify(state, null, 2)};\n`],
    { type: 'application/javascript' }
  );
  triggerDownload(blob, `resume-data-${dateStamp()}.js`);
}

function importJS(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      let text = ev.target.result.trim();

      // Extract JSON from either a raw .json file or our exported .js wrapper.
      // We find the first '{' and last '}' at the top level — safe because the
      // JS wrapper is always "/* comment */\nconst RESUME_DATA = {...};\n"
      // and any '}' inside string values is balanced within the JSON itself.
      let jsonText;
      if (text.startsWith('{')) {
        // Plain JSON file
        jsonText = text;
      } else {
        // JS export — slice from first '{' to matching last '}'
        const start = text.indexOf('{');
        const end   = text.lastIndexOf('}');
        if (start === -1 || end === -1 || end <= start) throw new Error('No JSON object found');
        jsonText = text.slice(start, end + 1);
      }
      const parsed = JSON.parse(jsonText);

      if (parsed.activeTemplate) state.activeTemplate = parsed.activeTemplate;

      // Restore photo + toggle
      if (parsed.photo) {
        state.photo = parsed.photo;
        applyPhotoToUI(parsed.photo);
      } else {
        state.photo = null;
        const preview = document.getElementById('photoPreview');
        const previewWrap = document.getElementById('photoPreviewWrap');
        const placeholder = document.getElementById('photoPlaceholder');
        const dropzone = document.getElementById('photoDropzone');
        if (preview) preview.src = '';
        if (previewWrap) previewWrap.style.display = 'none';
        if (placeholder) placeholder.style.display = '';
        if (dropzone) dropzone.classList.remove('has-photo');
      }
      state.photoEnabled = parsed.photoEnabled !== undefined ? parsed.photoEnabled : true;
      applyPhotoToggleUI(state.photoEnabled);

      Object.assign(state.basics, parsed.basics || {});
      state.experience = parsed.experience || [];
      state.education  = parsed.education  || [];
      state.skills     = parsed.skills     || [];
      state.projects   = parsed.projects   || [];
      state.extras     = parsed.extras     || [];
      ensureExtraIds();
      state.sectionOrder = normalizeOrder(parsed.sectionOrder);
      state.contactOrder = normalizeContactOrder(parsed.contactOrder);
      buildOrderList();
      buildContactOrderList();

      BASICS_FIELDS.forEach(k => {
        const el = document.getElementById('f-' + k);
        if (el) el.value = state.basics[k] || '';
      });
      ['experience','education','skills','projects','extras'].forEach(rebuildList);
      buildTemplateBar();
      renderAll();
      saveToStorage();
    } catch(err) {
      alert('Could not parse the file. Make sure it\'s a valid resume-builder .js or .json export.');
    }
    e.target.value = '';
  };
  reader.readAsText(file);
}

function triggerDownload(blob, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function dateStamp() { return new Date().toISOString().slice(0,10); }

/* ─── DYNAMIC CARDS ──────────────────────────────────────────────── */
const TPL_MAP  = { experience:'exp', education:'edu', skills:'skill', projects:'proj', extras:'extra' };
const LIST_IDS = { experience:'exp-list', education:'edu-list', skills:'skill-list', projects:'proj-list', extras:'extra-list' };

const DEFAULTS = {
  experience: { jobTitle:'', company:'', startDate:'', endDate:'Present', location:'', bullets:'' },
  education:  { degree:'', institution:'', location:'', startDate:'', endDate:'', grade:'', notes:'', coursework:[], courseworkEnabled:true, courseworkRelevant:false },
  skills:     { category:'', items:[] },
  projects:   { name:'', url:'', tech:'', dates:'', description:'' },
  extras:     { title:'', content:'', enabled:true },
};

function addItem(type) {
  const item = { ...DEFAULTS[type] };
  if (type === 'extras') item.id = newExtraId();
  state[type].push(item);
  const list = document.getElementById(LIST_IDS[type]);
  const newCard = createCard(type, state[type].length - 1);
  list.appendChild(newCard);
  if (type === 'extras') {
    buildOrderList();
    const t = newCard.querySelector('[data-key="title"]');
    if (t) { t.focus(); newCard.scrollIntoView({ block: 'nearest' }); }
  }
  renderResume();
  saveToStorage();
}

function rebuildList(type) {
  const list = document.getElementById(LIST_IDS[type]);
  list.innerHTML = '';
  state[type].forEach((_, idx) => list.appendChild(createCard(type, idx)));
}

function createCard(type, idx) {
  const tpl  = document.getElementById('tpl-' + TPL_MAP[type]);
  const node = tpl.content.cloneNode(true);
  const card = node.querySelector('.editor-card');
  card.dataset.index = idx;

  card.querySelectorAll('[data-key]').forEach(el => {
    const key = el.dataset.key;
    el.value = state[type][idx][key] || '';
    el.addEventListener('input', () => {
      const ci = Array.from(el.closest('.card-list').children).indexOf(el.closest('.editor-card'));
      if (state[type][ci] !== undefined) state[type][ci][key] = el.value;
      if (type === 'extras' && key === 'title') buildOrderList();
      renderResume();
      saveToStorage();
    });
  });

  // Extras cards — ON/OFF switch
  if (type === 'extras') bindExtraToggle(card, idx);

  // Coursework widget — education cards only
  if (type === 'education') {
    const cwSlot = card.querySelector('.coursework-slot');
    if (cwSlot) mountCourseworkWidget(cwSlot, idx);
  }

  // Skill items widget — skill cards only
  if (type === 'skills') {
    const siSlot = card.querySelector('.skill-items-slot');
    if (siSlot) mountSkillItemsWidget(siSlot, idx);
  }

  bindCardReorder(card, type);

  card.querySelector('.card-remove').addEventListener('click', () => {
    const ci = Array.from(card.parentNode.children).indexOf(card);
    state[type].splice(ci, 1);
    card.remove();
    if (type === 'extras') buildOrderList();   // drops the removed extra's row
    renderResume();
    saveToStorage();
  });

  return card;
}

/* ── Extras ON/OFF switch ──────────────────────────────────────────
   Off = the extra is hidden from the résumé (data is kept) and its
   Order-tab row is dimmed. Fields in the card are dimmed too.
   ──────────────────────────────────────────────────────────────── */
function bindExtraToggle(card, idx) {
  const cb = card.querySelector('.extra-enabled');
  if (!cb) return;
  const dim = on => card.querySelectorAll('[data-key]').forEach(g => { g.style.opacity = on ? '' : '0.45'; });
  const on0 = !state.extras[idx] || state.extras[idx].enabled !== false;
  cb.checked = on0;
  dim(on0);
  cb.addEventListener('change', () => {
    const ci = Array.from(card.parentNode.children).indexOf(card);
    const x = state.extras[ci];
    if (!x) return;
    x.enabled = cb.checked;
    dim(cb.checked);
    buildOrderList();
    renderResume();
    saveToStorage();
  });
}

/* ── Card reorder (Experience, Education, Skills, Projects, Extras) ──
   Drag a card by its ⠿ handle, or tap the ▲ ▼ buttons next to it (touch screens
   can't drag). The card is only draggable while the handle is pressed, so the
   pills inside Skills/Education cards keep their own drag-to-reorder.
   ──────────────────────────────────────────────────────────────── */
let cardDrag = null;   // { card, type } while a card is being dragged

function reorderCards(type, from, to) {
  const arr = state[type];
  if (from === to || from < 0 || to < 0 || from >= arr.length || to >= arr.length) return;
  const [moved] = arr.splice(from, 1);
  arr.splice(to, 0, moved);
  rebuildList(type);
  if (type === 'extras') buildOrderList();
  renderResume();
  saveToStorage();
}

function bindCardReorder(card, type) {
  const handle = card.querySelector('.card-drag-handle');
  if (!handle) return;
  const list  = () => card.parentNode;
  const index = () => Array.from(list().children).indexOf(card);
  const clear = () => list() && list().querySelectorAll('.editor-card').forEach(c => {
    c.classList.remove('card-drag-over'); c.style.outline = '';
  });

  /* ▲ ▼ buttons (tap) — sit right after the handle */
  const box = document.createElement('div');
  box.className = 'card-move';
  box.style.cssText = 'display:flex;flex-direction:column;gap:3px;justify-content:center;flex-shrink:0;';
  [['▲', -1, 'Move up'], ['▼', 1, 'Move down']].forEach(([txt, d, label]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = txt;
    btn.title = label;
    btn.setAttribute('aria-label', label);
    btn.style.cssText = 'padding:1px 6px;font-size:10px;line-height:1.3;cursor:pointer;border:1px solid currentColor;border-radius:4px;background:transparent;color:inherit;opacity:.75;';
    btn.addEventListener('click', e => { e.stopPropagation(); const i = index(); reorderCards(type, i, i + d); });
    box.appendChild(btn);
  });
  handle.insertAdjacentElement('afterend', box);

  /* drag by the ⠿ handle (desktop) */
  handle.style.cursor = 'grab';
  handle.addEventListener('mousedown', () => { card.draggable = true; });
  handle.addEventListener('mouseup',   () => { card.draggable = false; });

  card.addEventListener('dragstart', e => {
    if (e.target !== card) return;            // ignore pill drags bubbling up
    cardDrag = { card, type };
    card.classList.add('card-dragging');
    card.style.opacity = '0.5';
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', 'card');
  });
  card.addEventListener('dragend', () => {
    card.draggable = false;
    card.classList.remove('card-dragging');
    card.style.opacity = '';
    cardDrag = null;
    clear();
  });
  card.addEventListener('dragover', e => {
    if (!cardDrag || cardDrag.type !== type) return;   // a pill drag, or another list
    e.preventDefault();
    clear();
    if (card !== cardDrag.card) { card.classList.add('card-drag-over'); card.style.outline = '2px dashed currentColor'; }
  });
  card.addEventListener('drop', e => {
    if (!cardDrag || cardDrag.type !== type) return;
    e.preventDefault();
    e.stopPropagation();
    const from = Array.from(list().children).indexOf(cardDrag.card);
    const to   = index();
    cardDrag = null;
    clear();
    reorderCards(type, from, to);
  });
}

/* ── Coursework widget ─────────────────────────────────────────────
   Each course is stored as { text: string, enabled: bool }.
   Pill click = toggle dim/lit. ✕ on top-right = delete.
   ⊕ button always visible at the end of the pills row.
   ──────────────────────────────────────────────────────────────── */
function mountCourseworkWidget(slot, idx) {
  const edu = state.education[idx];
  // Migrate plain strings to objects if needed (from old saves)
  if (!edu.coursework) edu.coursework = [];
  edu.coursework = edu.coursework.map(c =>
    typeof c === 'string' ? { text: c, enabled: true } : c
  );

  // Helper: live card index (stable across card removals)
  const liveIdx = () => {
    const card = slot.closest('.editor-card');
    return Array.from(document.getElementById('edu-list').children).indexOf(card);
  };

  /* ── Build static DOM ── */
  const widget = document.createElement('div');
  widget.className = 'cw-widget';

  // Header: just the label, no toggle
  const header = document.createElement('div');
  header.className = 'cw-header';
  const labelSpan = document.createElement('span');
  labelSpan.className = 'cw-label';
  labelSpan.textContent = 'Coursework';
  header.appendChild(labelSpan);

  // "Relevant" pill — fixed (not removable). Lit = résumé says "Coursework (Relevant):"
  const relPill = document.createElement('button');
  relPill.type = 'button';
  relPill.className = 'cw-rel-pill' + (edu.courseworkRelevant ? '' : ' cw-pill-dim');
  relPill.textContent = 'Relevant';
  relPill.title = 'Click to toggle "(Relevant)" after Coursework on the résumé';
  relPill.addEventListener('click', () => {
    const rec = state.education[liveIdx()];
    if (!rec) return;
    rec.courseworkRelevant = !rec.courseworkRelevant;
    relPill.classList.toggle('cw-pill-dim', !rec.courseworkRelevant);
    renderResume();
    saveToStorage();
  });
  header.appendChild(relPill);

  // Pills row
  const pillsRow = document.createElement('div');
  pillsRow.className = 'cw-pills';

  // ⊕ add button (always last in the row)
  const addInput = document.createElement('input');
  addInput.type = 'text';
  addInput.className = 'cw-add-input';
  addInput.placeholder = 'Add course…';

  const addCircle = document.createElement('button');
  addCircle.className = 'cw-add-btn';
  addCircle.type = 'button';
  addCircle.title = 'Add course';
  addCircle.textContent = '⊕';

  const addWrap = document.createElement('span');
  addWrap.className = 'cw-add-wrap';
  addWrap.appendChild(addInput);
  addWrap.appendChild(addCircle);

  widget.appendChild(header);
  widget.appendChild(pillsRow);
  slot.appendChild(widget);

  /* ── Refresh: rebuild pills then re-append ⊕ ── */
  let dragSrcIdx = null;

  function refresh(forceIdx) {
    const ci  = forceIdx !== undefined ? forceIdx : liveIdx();
    const rec = state.education[ci];
    if (!rec) return;

    pillsRow.innerHTML = '';

    rec.coursework.forEach((course, pi) => {
      const pill = document.createElement('span');
      pill.className = 'cw-pill' + (course.enabled ? '' : ' cw-pill-dim');
      pill.title = course.enabled ? 'Click to exclude · Drag to reorder' : 'Click to include · Drag to reorder';
      pill.draggable = true;

      const pillText = document.createElement('span');
      pillText.className = 'cw-pill-text';
      pillText.innerHTML = boldHtml(course.text);

      const removeBtn = document.createElement('button');
      removeBtn.className = 'cw-pill-remove';
      removeBtn.type = 'button';
      removeBtn.title = 'Delete course';
      removeBtn.textContent = '✕';

      // ── Drag events ──
      pill.addEventListener('dragstart', e => {
        dragSrcIdx = pi;
        pill.classList.add('cw-pill-dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', pi); // required for Firefox
      });
      pill.addEventListener('dragend', () => {
        pill.classList.remove('cw-pill-dragging');
        pillsRow.querySelectorAll('.cw-pill').forEach(p => p.classList.remove('cw-pill-drag-over'));
      });
      pill.addEventListener('dragover', e => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        pillsRow.querySelectorAll('.cw-pill').forEach(p => p.classList.remove('cw-pill-drag-over'));
        if (pi !== dragSrcIdx) pill.classList.add('cw-pill-drag-over');
      });
      pill.addEventListener('drop', e => {
        e.preventDefault();
        e.stopPropagation();
        if (dragSrcIdx === null || dragSrcIdx === pi) return;
        const ci2 = liveIdx();
        const arr  = state.education[ci2].coursework;
        const [moved] = arr.splice(dragSrcIdx, 1);
        arr.splice(pi, 0, moved);
        dragSrcIdx = null;
        refresh();
        renderResume();
        saveToStorage();
      });

      // ── Click = toggle enabled ──
      pill.addEventListener('click', e => {
        if (e.target === removeBtn) return;
        const ci2 = liveIdx();
        state.education[ci2].coursework[pi].enabled = !state.education[ci2].coursework[pi].enabled;
        refresh();
        renderResume();
        saveToStorage();
      });

      // ── ✕ = delete ──
      removeBtn.addEventListener('click', e => {
        e.stopPropagation();
        state.education[liveIdx()].coursework.splice(pi, 1);
        refresh();
        renderResume();
        saveToStorage();
      });

      pill.appendChild(pillText);
      pill.appendChild(removeBtn);
      pillsRow.appendChild(pill);
    });

    // Always re-append the ⊕ add wrap at the end
    pillsRow.appendChild(addWrap);
  }

  /* ── Add course ── */
  function addCourse() {
    const val = addInput.value.trim();
    if (!val) return;
    state.education[liveIdx()].coursework.push({ text: val, enabled: true });
    addInput.value = '';
    refresh();
    renderResume();
    saveToStorage();
  }

  addInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); addCourse(); }
  });
  addCircle.addEventListener('click', addCourse);

  refresh(idx);
}

/* ── Skill Items widget ────────────────────────────────────────────
   Same pill pattern as coursework.
   Each item: { text, enabled }. Dim = excluded from résumé.
   Old comma-string saves are migrated on load.
   ──────────────────────────────────────────────────────────────── */
function mountSkillItemsWidget(slot, idx) {
  const skill = state.skills[idx];
  // Migrate old comma-string to array
  if (!skill.items || typeof skill.items === 'string') {
    skill.items = skill.items
      ? skill.items.split(',').map(t => ({ text: t.trim(), enabled: true })).filter(i => i.text)
      : [];
  }
  skill.items = skill.items.map(i =>
    typeof i === 'string' ? { text: i, enabled: true } : i
  );

  const liveIdx = () => {
    const card = slot.closest('.editor-card');
    return Array.from(document.getElementById('skill-list').children).indexOf(card);
  };

  /* ── Build static DOM ── */
  const widget = document.createElement('div');
  widget.className = 'cw-widget';

  const header = document.createElement('div');
  header.className = 'cw-header';
  const labelSpan = document.createElement('span');
  labelSpan.className = 'cw-label';
  labelSpan.textContent = 'Items';
  header.appendChild(labelSpan);

  const pillsRow = document.createElement('div');
  pillsRow.className = 'cw-pills';

  const addInput = document.createElement('input');
  addInput.type = 'text';
  addInput.className = 'cw-add-input';
  addInput.placeholder = 'Add skill…';

  const addCircle = document.createElement('button');
  addCircle.className = 'cw-add-btn';
  addCircle.type = 'button';
  addCircle.title = 'Add skill';
  addCircle.textContent = '⊕';

  const addWrap = document.createElement('span');
  addWrap.className = 'cw-add-wrap';
  addWrap.appendChild(addInput);
  addWrap.appendChild(addCircle);

  widget.appendChild(header);
  widget.appendChild(pillsRow);
  slot.appendChild(widget);

  let dragSrcIdx = null;

  function refresh(forceIdx) {
    const ci  = forceIdx !== undefined ? forceIdx : liveIdx();
    const rec = state.skills[ci];
    if (!rec) return;

    pillsRow.innerHTML = '';

    rec.items.forEach((item, pi) => {
      const pill = document.createElement('span');
      pill.className = 'cw-pill' + (item.enabled ? '' : ' cw-pill-dim');
      pill.title = item.enabled ? 'Click to exclude · Drag to reorder' : 'Click to include · Drag to reorder';
      pill.draggable = true;

      const pillText = document.createElement('span');
      pillText.className = 'cw-pill-text';
      pillText.innerHTML = boldHtml(item.text);

      const removeBtn = document.createElement('button');
      removeBtn.className = 'cw-pill-remove';
      removeBtn.type = 'button';
      removeBtn.title = 'Delete item';
      removeBtn.textContent = '✕';

      // ── Drag events ──
      pill.addEventListener('dragstart', e => {
        dragSrcIdx = pi;
        pill.classList.add('cw-pill-dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', pi); // required for Firefox
      });
      pill.addEventListener('dragend', () => {
        pill.classList.remove('cw-pill-dragging');
        pillsRow.querySelectorAll('.cw-pill').forEach(p => p.classList.remove('cw-pill-drag-over'));
      });
      pill.addEventListener('dragover', e => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        pillsRow.querySelectorAll('.cw-pill').forEach(p => p.classList.remove('cw-pill-drag-over'));
        if (pi !== dragSrcIdx) pill.classList.add('cw-pill-drag-over');
      });
      pill.addEventListener('drop', e => {
        e.preventDefault();
        e.stopPropagation();
        if (dragSrcIdx === null || dragSrcIdx === pi) return;
        const arr = state.skills[liveIdx()].items;
        const [moved] = arr.splice(dragSrcIdx, 1);
        arr.splice(pi, 0, moved);
        dragSrcIdx = null;
        refresh();
        renderResume();
        saveToStorage();
      });

      pill.addEventListener('click', e => {
        if (e.target === removeBtn) return;
        const ci2 = liveIdx();
        state.skills[ci2].items[pi].enabled = !state.skills[ci2].items[pi].enabled;
        refresh();
        renderResume();
        saveToStorage();
      });

      removeBtn.addEventListener('click', e => {
        e.stopPropagation();
        state.skills[liveIdx()].items.splice(pi, 1);
        refresh();
        renderResume();
        saveToStorage();
      });

      pill.appendChild(pillText);
      pill.appendChild(removeBtn);
      pillsRow.appendChild(pill);
    });

    pillsRow.appendChild(addWrap);
  }

  function addItem() {
    const val = addInput.value.trim();
    if (!val) return;
    state.skills[liveIdx()].items.push({ text: val, enabled: true });
    addInput.value = '';
    refresh();
    renderResume();
    saveToStorage();
  }

  addInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); addItem(); }
  });
  addCircle.addEventListener('click', addItem);

  refresh(idx);
}


/* ── Bold shortcut ─────────────────────────────────────────────────
   Bold is written as **text** (Markdown style).
   Ctrl/Cmd+B in any text field or textarea wraps the selection in **,
   or removes the ** if the selection is already bold.
   ──────────────────────────────────────────────────────────────── */
function isBoldable(el) {
  return !!el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && el.type === 'text'));
}

function bindBoldShortcut() {
  const panel = document.querySelector('.editor-panel');
  const btn   = document.getElementById('btnBold');
  if (!panel) return;

  // Remember the last text field + its selection, so the B button still works
  // after the field loses focus (touch keyboards often blur on button tap).
  let lastField = null, lastSel = [0, 0];
  const remember = el => { lastField = el; lastSel = [el.selectionStart, el.selectionEnd]; };

  panel.addEventListener('focusin',  e => { if (isBoldable(e.target)) lastField = e.target; });
  panel.addEventListener('focusout', e => { if (isBoldable(e.target)) remember(e.target); });

  // Desktop: Ctrl/Cmd+B
  panel.addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== 'b') return;
    if (!isBoldable(e.target)) return;
    e.preventDefault();
    toggleBold(e.target);
  });

  // Indent / outdent the selected lines (sub-bullets): ⇥ ⇤ buttons for touch, Ctrl/Cmd+] and + [ on desktop
  const withField = fn => {
    const active = document.activeElement;
    if (isBoldable(active) && panel.contains(active)) fn(active);
    else if (lastField && document.body.contains(lastField)) {
      lastField.focus({ preventScroll: true });
      lastField.setSelectionRange(lastSel[0], lastSel[1]);
      fn(lastField);
    }
  };
  [['btnIndent', 1], ['btnOutdent', -1]].forEach(([id, dir]) => {
    const b = document.getElementById(id);
    if (!b) return;
    b.addEventListener('mousedown', e => e.preventDefault());   // keep the selection
    b.addEventListener('click', () => withField(el => shiftIndent(el, dir)));
  });
  panel.addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || (e.key !== ']' && e.key !== '[')) return;
    if (!isBoldable(e.target)) return;
    e.preventDefault();
    shiftIndent(e.target, e.key === ']' ? 1 : -1);
  });

  // Touch / Android: tap the B button
  if (btn) {
    // keep focus and selection in the field while tapping the button
    btn.addEventListener('mousedown', e => e.preventDefault());
    btn.addEventListener('click', () => {
      const active = document.activeElement;
      if (isBoldable(active) && panel.contains(active)) {
        toggleBold(active);
      } else if (lastField && document.body.contains(lastField)) {
        lastField.focus({ preventScroll: true });
        lastField.setSelectionRange(lastSel[0], lastSel[1]);
        toggleBold(lastField);
      }
    });
  }
}

// Indent (+1) or outdent (-1) every line touched by the selection, two spaces per level, max two levels
function shiftIndent(el, dir) {
  if (el.tagName !== 'TEXTAREA') return;
  const v = el.value, a = el.selectionStart, b = el.selectionEnd;
  const ls  = v.lastIndexOf('\n', a - 1) + 1;
  const end = (b > a && v[b - 1] === '\n') ? b - 1 : b;
  let le = v.indexOf('\n', end);
  if (le === -1) le = v.length;
  const out = v.slice(ls, le).split('\n').map(l =>
    dir > 0 ? (l.startsWith('    ') ? l : '  ' + l) : l.replace(/^(?: {1,2}|\t)/, '')
  ).join('\n');
  el.value = v.slice(0, ls) + out + v.slice(le);
  el.setSelectionRange(ls, ls + out.length);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function toggleBold(el) {
  const v = el.value, a = el.selectionStart, b = el.selectionEnd;
  const sel = v.slice(a, b);
  let next, ns, ne;
  if (v.slice(a - 2, a) === '**' && v.slice(b, b + 2) === '**' && a >= 2) {
    // markers sit just outside the selection → remove them
    next = v.slice(0, a - 2) + sel + v.slice(b + 2);
    ns = a - 2; ne = b - 2;
  } else if (sel.length >= 4 && sel.startsWith('**') && sel.endsWith('**')) {
    // markers are inside the selection → remove them
    const inner = sel.slice(2, -2);
    next = v.slice(0, a) + inner + v.slice(b);
    ns = a; ne = a + inner.length;
  } else {
    next = v.slice(0, a) + '**' + sel + '**' + v.slice(b);
    ns = a + 2; ne = b + 2;
  }
  el.value = next;
  el.setSelectionRange(ns, ne);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

/* ── Section order ─────────────────────────────────────────────────
   state.sectionOrder is an array of section ids.
   Drag rows in the Order tab to rearrange.
   ──────────────────────────────────────────────────────────────── */
const SECTION_LABELS = {
  summary: 'Summary', experience: 'Experience', education: 'Education',
  skills: 'Skills', projects: 'Projects'
};
const BASE_ORDER = ['summary','experience','education','skills','projects'];

/* Each Extras card is its own row in the order list, keyed 'extra:<id>'.
   Every extra carries a stable id so its position survives add/remove/reorder. */
const extraKey = x => 'extra:' + x.id;
const newExtraId = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// Give old saves/exports (no id, no enabled flag) the new fields
function ensureExtraIds() {
  const used = new Set();
  state.extras.forEach(x => {
    if (!x.id || used.has(x.id)) x.id = newExtraId();
    used.add(x.id);
    if (x.enabled === undefined) x.enabled = true;
  });
}

function orderLabel(id) {
  if (id.startsWith('extra:')) {
    const x = state.extras.find(e => extraKey(e) === id);
    const t = x ? String(x.title || '').replace(/\*\*/g, '').trim() : '';
    return 'Extra | ' + (t || 'Untitled');
  }
  return SECTION_LABELS[id];
}

// Keep only known ids, no duplicates, and append any that are missing.
// An old-style 'extras' entry expands into one row per extra, in place.
function normalizeOrder(order) {
  const valid = new Set([...BASE_ORDER, ...state.extras.map(extraKey)]);
  const seen = new Set();
  const out = [];
  const add = id => { if (valid.has(id) && !seen.has(id)) { seen.add(id); out.push(id); } };
  (Array.isArray(order) ? order : []).forEach(id => {
    if (id === 'extras') state.extras.forEach(x => add(extraKey(x)));
    else add(id);
  });
  BASE_ORDER.forEach(add);
  state.extras.forEach(x => add(extraKey(x)));
  return out;
}

function buildOrderList() {
  const list = document.getElementById('order-list');
  if (!list) return;
  state.sectionOrder = normalizeOrder(state.sectionOrder);
  list.innerHTML = '';
  let dragSrc = null;

  state.sectionOrder.forEach((id, i) => {
    const row = document.createElement('div');
    row.className = 'order-row';
    row.draggable = true;
    row.dataset.id = id;
    row.innerHTML = `<span class="order-grip">⠿</span><span class="order-label">${escHtml(orderLabel(id))}</span><span class="order-num">${i + 1}</span>`;
    if (id.startsWith('extra:')) {
      const x = state.extras.find(e => extraKey(e) === id);
      if (x && x.enabled === false) row.style.opacity = '0.45';   // switched off
    }

    // ▲ ▼ buttons — tap to move a row (drag-and-drop doesn't work on touch screens)
    const move = d => {
      const j = i + d, arr = state.sectionOrder;
      if (j < 0 || j >= arr.length) return;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      buildOrderList();
      renderResume();
      saveToStorage();
    };
    const mkBtn = (txt, d, label) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = txt;
      btn.title = label;
      btn.setAttribute('aria-label', label + ' ' + orderLabel(id));
      btn.className = 'order-move';
      btn.style.cssText = 'margin-left:6px;padding:2px 9px;font-size:12px;line-height:1.4;cursor:pointer;border:1px solid currentColor;border-radius:4px;background:transparent;color:inherit;opacity:.8;';
      const edge = (d < 0 && i === 0) || (d > 0 && i === state.sectionOrder.length - 1);
      if (edge) { btn.disabled = true; btn.style.opacity = '.25'; btn.style.cursor = 'default'; }
      btn.addEventListener('click', e => { e.stopPropagation(); move(d); });
      return btn;
    };
    row.appendChild(mkBtn('▲', -1, 'Move up'));
    row.appendChild(mkBtn('▼', 1, 'Move down'));

    row.addEventListener('dragstart', e => {
      dragSrc = i;
      row.classList.add('order-dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', i);
    });
    row.addEventListener('dragend', () => {
      row.classList.remove('order-dragging');
      list.querySelectorAll('.order-row').forEach(r => r.classList.remove('order-drag-over'));
    });
    row.addEventListener('dragover', e => {
      e.preventDefault();
      list.querySelectorAll('.order-row').forEach(r => r.classList.remove('order-drag-over'));
      if (i !== dragSrc) row.classList.add('order-drag-over');
    });
    row.addEventListener('drop', e => {
      e.preventDefault();
      if (dragSrc === null || dragSrc === i) return;
      const [moved] = state.sectionOrder.splice(dragSrc, 1);
      state.sectionOrder.splice(i, 0, moved);
      dragSrc = null;
      buildOrderList();
      renderResume();
      saveToStorage();
    });

    list.appendChild(row);
  });
}

/* ── Contact order ─────────────────────────────────────────────────
   state.contactOrder is an array of contact field ids (email, phone, …).
   Listed in the Order tab under the sections; drag rows or tap ▲ ▼.
   Empty fields are dimmed because they don't print.
   ──────────────────────────────────────────────────────────────── */
const CONTACT_LABELS = {
  email: 'Email', phone: 'Phone', location: 'Location',
  website: 'Website / Portfolio', linkedin: 'LinkedIn', github: 'GitHub'
};
const DEFAULT_CONTACT_ORDER = ['email','phone','linkedin','website','location','github'];

// Keep only known ids, no duplicates, and append any that are missing
function normalizeContactOrder(order) {
  const seen = new Set();
  const out = (Array.isArray(order) ? order : []).filter(id => {
    if (!CONTACT_LABELS[id] || seen.has(id)) return false;
    seen.add(id); return true;
  });
  DEFAULT_CONTACT_ORDER.forEach(id => { if (!seen.has(id)) out.push(id); });
  return out;
}

function buildContactOrderList() {
  const list = document.getElementById('contact-order-list');
  if (!list) return;
  state.contactOrder = normalizeContactOrder(state.contactOrder);
  list.innerHTML = '';
  let dragSrc = null;
  const changed = () => { buildContactOrderList(); renderResume(); saveToStorage(); };

  state.contactOrder.forEach((id, i) => {
    const row = document.createElement('div');
    row.className = 'order-row';
    row.draggable = true;
    row.dataset.id = id;
    row.innerHTML = `<span class="order-grip">⠿</span><span class="order-label">${escHtml(CONTACT_LABELS[id])}</span><span class="order-num">${i + 1}</span>`;
    if (!String(state.basics[id] || '').trim()) row.style.opacity = '0.45';   // empty → not printed

    const move = d => {
      const j = i + d, arr = state.contactOrder;
      if (j < 0 || j >= arr.length) return;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      changed();
    };
    const mkBtn = (txt, d, label) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = txt;
      btn.title = label;
      btn.setAttribute('aria-label', label + ' ' + CONTACT_LABELS[id]);
      btn.className = 'order-move';
      btn.style.cssText = 'margin-left:6px;padding:2px 9px;font-size:12px;line-height:1.4;cursor:pointer;border:1px solid currentColor;border-radius:4px;background:transparent;color:inherit;opacity:.8;';
      const edge = (d < 0 && i === 0) || (d > 0 && i === state.contactOrder.length - 1);
      if (edge) { btn.disabled = true; btn.style.opacity = '.25'; btn.style.cursor = 'default'; }
      btn.addEventListener('click', e => { e.stopPropagation(); move(d); });
      return btn;
    };
    row.appendChild(mkBtn('▲', -1, 'Move up'));
    row.appendChild(mkBtn('▼', 1, 'Move down'));

    row.addEventListener('dragstart', e => {
      dragSrc = i;
      row.classList.add('order-dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', i);
    });
    row.addEventListener('dragend', () => {
      row.classList.remove('order-dragging');
      list.querySelectorAll('.order-row').forEach(r => r.classList.remove('order-drag-over'));
    });
    row.addEventListener('dragover', e => {
      e.preventDefault();
      list.querySelectorAll('.order-row').forEach(r => r.classList.remove('order-drag-over'));
      if (i !== dragSrc) row.classList.add('order-drag-over');
    });
    row.addEventListener('drop', e => {
      e.preventDefault();
      if (dragSrc === null || dragSrc === i) return;
      const [moved] = state.contactOrder.splice(dragSrc, 1);
      state.contactOrder.splice(i, 0, moved);
      dragSrc = null;
      changed();
    });

    list.appendChild(row);
  });
}

/* ─── RENDER ─────────────────────────────────────────────────────── */
function renderAll() { renderResume(); }

function renderResume() {
  const tpl  = TEMPLATES.find(t => t.meta.id === state.activeTemplate) || TEMPLATES[0];
  const page = document.getElementById('resumePage');

  let styleEl = document.getElementById('tplStyleTag');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'tplStyleTag';
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = tpl.css;

  // Pass photo as null when toggled off — templates see no photo without any data loss.
  // Extras: switched-off ones are hidden, the rest follow their order-list sequence.
  // fullOrder carries one 'extra:<id>' entry per extra (templates that understand it can
  // place each extra separately). sectionOrder is the collapsed form with a single 'extras'
  // slot, so a template that doesn't know about per-extra ordering still prints them all.
  const pos = id => state.sectionOrder.indexOf(id);
  const extras = state.extras
    .filter(x => x.enabled !== false)
    .sort((a, b) => pos(extraKey(a)) - pos(extraKey(b)));
  let extrasPlaced = false;
  const collapsed = [];
  state.sectionOrder.forEach(id => {
    if (!id.startsWith('extra:')) { collapsed.push(id); return; }
    if (!extrasPlaced) { extrasPlaced = true; collapsed.push('extras'); }
  });
  const renderState = {
    ...state,
    photo: (state.photo && state.photoEnabled) ? state.photo : null,
    extras,
    sectionOrder: collapsed,
    fullOrder: state.sectionOrder,
  };
  page.innerHTML = tpl.render(renderState);
}

function boldHtml(s) {
  return escHtml(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

function escHtml(s) {
  if (!s) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
