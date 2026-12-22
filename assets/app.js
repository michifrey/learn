/* Lernen – statische Lern-App (GitHub Pages, kein Build-Schritt). */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const view = $("#view");

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Minimal inline markup after escaping: **fett**, *kursiv*, `code`, Zeilenumbruch.
const fmt = (s) =>
  esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, "$1<em>$2</em>")
    .replace(/`(.+?)`/g, "<code>$1</code>")
    .replace(/\n/g, "<br>");

const norm = (s) =>
  String(s ?? "")
    .toLowerCase()
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[\s.\-–_/()]+/g, " ")
    .trim();

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const parseNum = (s) => {
  const m = String(s ?? "").replace(/'/g, "").replace(",", ".").match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : NaN;
};

const round1 = (n) => Math.round(n * 10) / 10;
const fmtNum = (n) => String(round1(n)).replace(/\.0$/, "");
// Schweizer Notenskala: Note = 1 + 5 · Punkte / Maximum
const note = (p, max) => (max ? Math.max(1, Math.min(6, 1 + (5 * p) / max)) : 1);
const noteClass = (n) => (n >= 5 ? "good" : n >= 4 ? "ok" : "low");

/* ---------- Speicher (nur dieser Browser) ---------- */

const STORE_KEY = "learn:v1";
const store = (() => {
  let mem = {};
  try { mem = JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { mem = {}; }
  // Persist only changed keys to avoid overwriting unrelated learner records.
  const save = (...keys) => { try {
    const disk = JSON.parse(localStorage.getItem(STORE_KEY)) || {};
    for (const key of keys) disk[key] = mem[key];
    localStorage.setItem(STORE_KEY, JSON.stringify(disk));
  } catch { /* privat/voll */ } };
  // The original unprefixed namespace remains the first (legacy) learner.
  // Capture the active learner for this page lifetime: pending async work cannot
  // write to a different learner when switching; switching reloads the page.
  const learners = Array.isArray(mem.learnersV2) && mem.learnersV2.some(p => p.id === "legacy")
    ? mem.learnersV2 : [{ id: "legacy", name: "Mein Profil" }];
  const active = learners.some(p => p.id === mem.activeLearnerV2) ? mem.activeLearnerV2 : "legacy";
  const scoped = k => k === "theme" || active === "legacy" ? k : `learner:${active}:${k}`;
  return {
    get: (k, d) => Object.prototype.hasOwnProperty.call(mem, scoped(k)) ? mem[scoped(k)] : d,
    set: (k, v) => { mem[scoped(k)] = v; save(scoped(k)); },
    learners: () => learners.map(p => ({ ...p })),
    active: () => active,
    snapshot: id => {
      if (!learners.some(p => p.id === id)) return {};
      let disk; try { disk = JSON.parse(localStorage.getItem(STORE_KEY)) || mem; } catch { disk = mem; }
      const prefix = "learner:" + id + ":";
      return structuredClone(Object.fromEntries(Object.entries(disk)
        .filter(([k]) => id === "legacy" ? !k.startsWith("learner:") && !["learnersV2","activeLearnerV2","theme"].includes(k) : k.startsWith(prefix))
        .map(([k,v]) => [id === "legacy" ? k : k.slice(prefix.length), v])));
    },
    restoreNew: (name, data, allowed) => {
      // Fresh disk state and one atomic storage write. Never overwrite an existing namespace.
      try {
        if (typeof name !== "string" || !name.trim() || typeof allowed !== "function" || !Object.keys(data).every(allowed)) return null;
        const disk = JSON.parse(localStorage.getItem(STORE_KEY)) || {};
        const people = Array.isArray(disk.learnersV2) && disk.learnersV2.some(p=>p.id==="legacy") ? disk.learnersV2 : learners.map(p=>({...p}));
        if (people.length >= 20) return null;
        let n=1; while (people.some(p=>p.id==="p"+n) || Object.keys(disk).some(k=>k.startsWith("learner:p"+n+":"))) n++;
        const id="p"+n, person={id,name:name.trim().slice(0,40)};
        const next={...disk,learnersV2:[...people,person]};
        for(const [k,v] of Object.entries(data))next["learner:"+id+":"+k]=structuredClone(v);
        localStorage.setItem(STORE_KEY,JSON.stringify(next));
        return id;
      } catch { return null; }
    },
    rename: name => {
      const p = learners.find(p => p.id === active);
      if (!name.trim()) return false;
      p.name = name.trim().slice(0, 40); mem.learnersV2 = learners; save("learnersV2"); return true;
    },
    addLearner: name => {
      if (!name.trim() || learners.length >= 20) return null;
      let n = 1; while (learners.some(p => p.id === "p" + n)) n++;
      const p = { id: "p" + n, name: name.trim().slice(0, 40) };
      learners.push(p); mem.learnersV2 = learners; save("learnersV2"); return p.id;
    },
    switchLearner: id => {
      if (!learners.some(p => p.id === id)) return false;
      mem.activeLearnerV2 = id; save("activeLearnerV2"); return true;
    },
  };
})();

/* ---------- Theme ---------- */

const applyTheme = (t) => {
  if (t) document.documentElement.dataset.theme = t;
  else delete document.documentElement.dataset.theme;
};
applyTheme(store.get("theme"));
$("[data-theme-toggle]").addEventListener("click", () => {
  const dark = document.documentElement.dataset.theme
    ? document.documentElement.dataset.theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
  const t = dark ? "light" : "dark";
  store.set("theme", t);
  applyTheme(t);
});

/* ---------- Icons ---------- */

const ICONS = {
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>',
  mathe: '<path d="M5 7h6M8 4v6M14 7h5M5 17l5-5M10 17l-5-5M14 15h5M14 19h5"/>',
  bio: '<path d="M12 21c0-6 0-10 6-14-1 6-3 9-6 10"/><path d="M12 21c0-4-1-7-6-9 0 4 2 7 6 8"/>',
  deutsch: '<path d="M4 19h6M7 19V5h3a4 4 0 0 1 0 8H7"/><path d="M14 9h6M17 9v10"/>',
  englisch: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  franz: '<path d="M4 6h16v12H4z"/><path d="M9.3 6v12M14.7 6v12"/>',
  nt: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7 15h10"/>',
  rzg: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  nmg: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  wah: '<path d="M4 10h16l-1 10H5z"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  erg: '<path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/>',
  mi: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  musik: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  default: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/><path d="M8 7h6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  cards: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
  pencil: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  exam: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  next: '<path d="M9 18l6-6-6-6"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] ?? ICONS.default}</svg>`;

/* ---------- Daten ---------- */

let INDEX = null;
const topicCache = new Map();

async function loadIndex() {
  if (INDEX) return INDEX;
  const res = await fetch("content/index.json", { cache: "no-cache" });
  INDEX = await res.json();
  migrateTopicProgress();
  return INDEX;
}

async function loadTopic(id) {
  id = INDEX.themenAliase?.[id]?.ziel ?? id;
  if (topicCache.has(id)) return topicCache.get(id);
  const meta = INDEX.themen.find((t) => t.id === id);
  if (!meta) return null;
  let content = {};
  if (meta.status !== "geplant") {
    const res = await fetch(`content/${meta.datei}`, { cache: "no-cache" });
    if (!res.ok) throw new Error("Die Lerninhalte konnten nicht geladen werden.");
    content = await res.json();
  }
  const topic = { ...meta, ...content };
  topic.uebungen ??= [];
  topic.pruefungen ??= [];
  topic.karten ??= [];
  topic.lernziele ??= [];
  topic.lernen ??= [];
  topic.quellen ??= [];
  topicCache.set(id, topic);
  return topic;
}

const fachById = (id) => INDEX.faecher.find((f) => f.id === id) ?? { id, label: id, hue: 220 };
const stufeById = (id) => INDEX.stufen.find((s) => s.id === id);
const hasStufen = (klasse) => klasse >= INDEX.stufenAbKlasse;

function topicMatches(t, klasse, stufe) {
  if (t.bildungsweg && t.bildungsweg !== 'volksschule') return false;
  if (t.klasse !== klasse) return false;
  if (!hasStufen(klasse) || !t.stufen?.length) return true;
  return t.stufen.includes(stufe);
}

const bildungsweg = (p) => p?.bildungsweg ?? 'volksschule';
const isSek2 = (p) => ['kanti', 'bm'].includes(bildungsweg(p));
const wegById = (id) => INDEX.bildungswege?.find(w => w.id === id);
const subjectsForProfile = (p) => isSek2(p)
  ? ((p.bildungsweg === "bm" ? wegById("bm")?.ausrichtungen?.find(a => a.id === p.ausrichtung)?.faecher : null) ?? wegById(p.bildungsweg)?.faecher ?? []).map(id => ({ ...fachById(id), label: fachById(id).labels?.[p.bildungsweg] ?? fachById(id).sek2Label ?? fachById(id).label }))
  : INDEX.faecher.filter(f => (f.klassen ?? [1, 9]).length === 2 && p.klasse >= f.klassen[0] && p.klasse <= f.klassen[1]);
function topicMatchesProfile(t, p) {
  if (!p || bildungsweg(t) !== bildungsweg(p)) return false;
  if (!isSek2(p)) return topicMatches(t, p.klasse, p.stufe);
  if (p.jahr && t.jahr && p.jahr !== t.jahr) return false;
  if (p.ausrichtung && t.ausrichtungen?.length && !t.ausrichtungen.includes(p.ausrichtung)) return false;
  if (p.modell && t.modelle?.length && !t.modelle.includes(p.modell)) return false;
  if (p.schwerpunkt && t.schwerpunkte?.length && !t.schwerpunkte.some(s => norm(s) === norm(p.schwerpunkt))) return false;
  return true;
}
const topicLevelLabel = (t) => isSek2(t)
  ? `${wegById(t.bildungsweg)?.short ?? t.bildungsweg}${t.jahr ? ` · ${t.jahr}. Ausbildungsjahr` : ' · alle Ausbildungsjahre'}`
  : `${t.klasse}. Klasse`;
const materialFolder = (p) => isSek2(p)
  ? `material/${p.bildungsweg}/${p.jahr ? 'jahr-' + p.jahr : 'jahr-offen'}/${p.ausrichtung ? p.ausrichtung + '/' : ''}`
  : p ? `material/klasse-${p.klasse}${p.stufe ? '-' + p.stufe : ''}/` : 'material/klasse-8-sek/';

/* ---------- Profil (Bildungsweg / Ausbildungsjahr) ---------- */

const profile = () => store.get('profile', null);
function profileLabel(p) {
  if (!p) return 'Bildungsweg wählen';
  if (isSek2(p)) {
    const weg = wegById(p.bildungsweg);
    const extra = p.bildungsweg === 'bm' ? [p.modell?.toUpperCase(), weg?.ausrichtungen?.find(a => a.id === p.ausrichtung)?.label].filter(Boolean) : [p.schwerpunkt].filter(Boolean);
    return `${weg?.short ?? p.bildungsweg} · ${p.jahr ? p.jahr + '. Jahr' : 'alle Jahre'}${extra.length ? ' · ' + extra.join(' · ') : ''}`;
  }
  const s = hasStufen(p.klasse) && p.stufe ? ` · ${stufeById(p.stufe)?.short ?? p.stufe}` : '';
  return `${p.klasse}. Klasse${s}`;
}
function renderProfileBtn() {
  $('#profile-btn').setAttribute?.('aria-label', profile() ? `Bildungsweg wählen: ${profileLabel(profile())}` : 'Bildungsweg wählen');
  const person=store.learners().find(p=>p.id===store.active());
  $('#profile-btn').innerHTML = `${icon('nmg')}<span class="ux-profile-text"><strong>${esc(person?.name??"Mein Profil")}</strong><small>${esc(profileLabel(profile()))}</small></span>`;
}
$('#profile-btn').addEventListener('click', () => openProfilePicker());

function openProfilePicker(presetWeg) {
  const previous = profile() ?? {};
  let selection = typeof presetWeg === 'string' && wegById(presetWeg) ? { bildungsweg: presetWeg } : { ...previous, bildungsweg: bildungsweg(previous) };
  const dlg = document.createElement('dialog'); dlg.className = 'dialog dialog--education';
  const draw = () => {
    const p = selection, upper = isSek2(p), weg = wegById(p.bildungsweg);
    const ready = upper || (p.klasse && (!hasStufen(p.klasse) || p.stufe));
    dlg.innerHTML = `<form method="dialog" class="picker"><h2>Was passt zu deiner Ausbildung?</h2>
      <div class="education-options" role="group" aria-label="Bildungsweg">${(INDEX.bildungswege ?? [{ id: 'volksschule', label: 'Primar & Oberstufe', beschreibung: '1.–9. Klasse' }]).map(w => `<button type="button" class="education-option ${w.id === p.bildungsweg ? 'is-on' : ''}" data-weg="${w.id}" aria-pressed="${w.id === p.bildungsweg}"><strong>${esc(w.label)}</strong><small>${esc(w.beschreibung)}</small></button>`).join('')}</div>
      ${upper ? `<label for="profile-year">Ausbildungsjahr</label><select id="profile-year"><option value="">Alle Ausbildungsjahre</option>${weg.jahre.map(n => `<option value="${n}" ${p.jahr === n ? 'selected' : ''}>${n}. Ausbildungsjahr</option>`).join('')}</select>
        ${p.bildungsweg === 'bm' ? `<label for="profile-model">BM-Modell</label><select id="profile-model"><option value="">Noch offen / alle Modelle</option>${weg.modelle.map(m => `<option value="${m.id}" ${p.modell === m.id ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}</select><label for="profile-direction">Ausrichtung</label><select id="profile-direction"><option value="">Noch offen / alle Ausrichtungen</option>${weg.ausrichtungen.map(a => `<option value="${a.id}" ${p.ausrichtung === a.id ? 'selected' : ''}>${esc(a.label)}</option>`).join('')}</select><p class="muted small">Das Ausbildungsjahr bezieht sich auf den BM-Unterricht. Die Dauer hängt von Schule und Modell ab.</p>` : `<label for="profile-focus">Schwerpunktfach (freiwillig)</label><input id="profile-focus" type="text" maxlength="80" value="${esc(p.schwerpunkt ?? '')}" placeholder="z. B. Biologie und Chemie"><p class="muted small">Die Jahresauswahl orientiert sich am regulären vierjährigen Gymnasium im Aargau. Bei einem anderen Verlauf wähle «Alle Ausbildungsjahre».</p>`}
      ` : `<h3>Welche Klasse?</h3><div class="grade-grid">${[1,2,3,4,5,6,7,8,9].map(n => `<button type="button" class="grade ${n === p.klasse ? 'is-on' : ''}" data-k="${n}">${n}<small>${n <= 6 ? 'Primar' : 'Oberstufe'}</small></button>`).join('')}</div>${p.klasse && hasStufen(p.klasse) ? `<h3>Welche Stufe?</h3><div class="stufe-row">${INDEX.stufen.map(st => `<button type="button" class="chip ${st.id === p.stufe ? 'is-on' : ''}" data-s="${st.id}"><strong>${esc(st.short)}</strong> ${esc(st.label)}</button>`).join('')}</div>` : ''}`}
      <div class="picker__actions"><button class="btn btn--ghost" value="cancel">Abbrechen</button><button class="btn" value="ok" ${ready ? '' : 'disabled'}>Los geht's</button></div></form>`;
    $$('[data-weg]', dlg).forEach(b => b.addEventListener('click', () => { selection = { bildungsweg: b.dataset.weg }; draw(); }));
    $$('[data-k]', dlg).forEach(b => b.addEventListener('click', () => { selection.klasse = +b.dataset.k; if (!hasStufen(selection.klasse)) selection.stufe = null; draw(); }));
    $$('[data-s]', dlg).forEach(b => b.addEventListener('click', () => { selection.stufe = b.dataset.s; draw(); }));
    $('#profile-year', dlg)?.addEventListener('change', e => selection.jahr = e.target.value ? +e.target.value : null);
    $('#profile-model', dlg)?.addEventListener('change', e => selection.modell = e.target.value);
    $('#profile-direction', dlg)?.addEventListener('change', e => selection.ausrichtung = e.target.value);
    $('#profile-focus', dlg)?.addEventListener('input', e => selection.schwerpunkt = e.target.value.trim());
  };
  dlg.onclose = () => {
    if (dlg.returnValue === 'ok') {
      const p = selection;
      store.set('profile', isSek2(p) ? { bildungsweg:p.bildungsweg, jahr:p.jahr ?? null, modell:p.bildungsweg === 'bm' ? p.modell ?? '' : '', ausrichtung:p.bildungsweg === 'bm' ? p.ausrichtung ?? '' : '', schwerpunkt:p.bildungsweg === 'kanti' ? p.schwerpunkt ?? '' : '' } : { klasse:p.klasse, stufe:hasStufen(p.klasse) ? p.stufe : null });
      renderProfileBtn();
      if (location.hash !== '#/') location.hash = '#/'; else route();
    }
    dlg.remove();
  };
  draw(); document.body.append(dlg); dlg.showModal();
}

/* ---------- Kantonsschule und Berufsmaturität ---------- */

const profileForPath = (path) => bildungsweg(profile()) === path ? profile() : { bildungsweg:path, jahr:null };
const subjectForTopic = (t) => { const f = fachById(t.fach); return isSek2(t) ? { ...f, label:f.labels?.[t.bildungsweg] ?? f.sek2Label ?? f.label } : f; };
function educationEntrypoints() {
  return `<section class="home-section" aria-labelledby="education-title"><div class="home-section__head"><h2 id="education-title">Weiterführende Schulen</h2></div><div class="education-entry-grid">${(INDEX.bildungswege ?? []).filter(w => ['kanti','bm'].includes(w.id)).map(w => `<a class="card education-entry" href="#/bildung/${w.id}"><span class="tag-label">Sekundarstufe II</span><h3>${esc(w.label)}</h3><p>${esc(w.beschreibung)}</p><span class="pill">Bereich vorbereitet</span></a>`).join('')}</div></section>`;
}
function renderSek2Home(p) {
  const weg = wegById(p.bildungsweg); if (!weg) return;
  document.title = `${weg.label} · Lernen`;
  const topics = INDEX.themen.filter(t => topicMatchesProfile(t, p)), ready = topics.filter(t => t.status !== 'geplant');
  const subjects = subjectsForProfile(p);
  view.innerHTML = `<a class="back" href="#/alle">${icon('back')} Alle Bildungswege</a><header class="hero-banner">${HERO_DECOR}<div class="hero-banner__body"><p class="hero-banner__eyebrow">${esc(profileLabel(p))}</p><h1>${esc(weg.label)}</h1><p class="hero-banner__lead">${ready.length ? `${ready.length} Lernpakete für dein Profil.` : 'Der Bereich ist vorbereitet. Das erste Lernpaket entsteht aus euren Unterlagen und Lernzielen.'}</p><button class="btn btn--light" id="sek2-profile">Ausbildung auswählen</button></div></header>
    ${learningDashboardEntry()}${mathTricksEntry()}<section class="card sek2-intro"><h2>Prüfungsvorbereitung aus deinem Unterricht</h2><p>Ein Thema verbindet die schulischen Lernziele mit Erklärungen, Lernkarten, mehrschrittigen Übungen, Musterlösungen und einer Probeprüfung. Bei offenen Aufgaben helfen Bewertungskriterien beim Überprüfen.</p>${!ready.length ? '<p class="sek2-status"><strong>Noch keine ausgearbeiteten Lernpakete für dieses Profil.</strong> Fächer und Materialvorbereitung stehen bereit.</p>' : ''}<a class="btn" href="#/material/${p.bildungsweg}">${icon('file')} Erstes oder weiteres Lernpaket vorbereiten</a></section>
    <section class="home-section"><div class="home-section__head"><h2>Fächer und Lernpakete</h2></div><p class="muted">Die Auswahl ist ein Einstieg. Fächerangebot, Anforderungen und Reihenfolge richten sich nach Schule, Ausbildungsjahr und ${p.bildungsweg === 'bm' ? 'Ausrichtung' : 'Schwerpunktfach'}.</p><div class="sek2-subjects">${subjects.map(f => { const list = topics.filter(t => t.fach === f.id), count = list.filter(t => t.status !== 'geplant').length; return `<article class="card sek2-subject" style="--h:${f.hue}"><h3>${icon(f.icon ?? f.id)} ${esc(f.label)}</h3><p class="muted small">${count ? count + ' Lernpakete bereit' : 'Unterlagen noch ergänzen'}</p>${list.length ? list.map(topicRow).join('') : `<a class="link" href="#/material/${p.bildungsweg}/${f.id}">Material für dieses Fach vorbereiten</a>`}</article>`; }).join('')}</div></section>
    <section class="card"><h2>So starten wir mit einem Thema</h2><ol class="steps-list"><li>Ein aktuelles Dossier oder Skript und die Lernziele aus dem Unterricht zusammentragen.</li><li>Schule, Ausbildungsjahr, Fach und Prüfungsanforderungen in der Materialvorbereitung festhalten.</li><li>Unterlagen und vorbereitete Anfrage im Chat teilen. Daraus wird das Lernpaket erstellt und geprüft.</li></ol><p class="muted small">${p.bildungsweg === 'bm' ? 'BM 1 und BM 2 sowie die Ausrichtungen können getrennt zugeordnet werden.' : 'Ein Schwerpunktfach kannst du im Ausbildungsprofil ergänzen.'} Die Auswahl erstellt noch keine Lerninhalte automatisch.</p><a class="link" href="${esc(weg.quelle.url)}" target="_blank" rel="noopener noreferrer">${esc(weg.quelle.titel)}</a></section>`;
  $('#sek2-profile').addEventListener('click', () => openProfilePicker(p.bildungsweg === bildungsweg(profile()) ? undefined : p.bildungsweg));
}
function sek2MaterialPrompt(p, draft) {
  const weg = wegById(p.bildungsweg), f = subjectsForProfile(p).find(f => f.id === draft.fach);
  return `Bitte erstelle für Learn ein Lernpaket aus den separat angehängten Schulunterlagen.\n\nBildungsweg: ${weg?.label ?? p.bildungsweg}\nAusbildungsprofil: ${profileLabel(p)}\nSchule: ${draft.schule?.trim() || 'noch offen'}\nSchuljahr / Lehrplan: ${draft.schuljahr?.trim() || 'mit den Unterlagen abgleichen'}\nFach: ${f?.label ?? 'noch offen'}\nThema: ${draft.thema?.trim() || 'noch ergänzen'}\n\nOriginal-Lernziele aus dem Unterricht:\n${draft.ziele?.trim() || 'Noch nicht beigefügt. Eigene abgeleitete Ziele ausdrücklich als solche kennzeichnen.'}\n\nVorgehen:\n1. Alle Unterlagen lesen. Original-Lernziele im Wortlaut und in der Reihenfolge übernehmen.\n2. Passende Erklärungen, Skizzen und durchgerechnete Beispiele für dieses Niveau erstellen.\n3. Lernkarten sowie mehrschrittige Übungen und Begründungsaufgaben mit Lösungen ergänzen.\n4. Eine Probeprüfung mit Richtzeit, Punkten, Musterlösungen und Bewertungskriterien erstellen.\n5. Falls bearbeitete Aufgaben vorliegen: Fehlerursachen erklären und gezielte Wiederholungsaufgaben ergänzen.\n6. Schulmaterial und eigene Ergänzungen klar unterscheiden. Fehlende Angaben offen benennen.\n\nAblage: ${materialFolder(p)}${draft.fach || '<fach>'}/<thema>/\nMetadaten: bildungsweg=${p.bildungsweg}; jahr=${p.jahr ?? 'offen'}${p.ausrichtung ? '; ausrichtungen=' + p.ausrichtung : ''}${p.modell ? '; modelle=' + p.modell : ''}${p.schwerpunkt ? '; schwerpunkte=' + p.schwerpunkt : ''}.\nDie Dateien werden separat angehängt; diese Anfrage allein enthält keine Dossiers.`;
}
function renderSek2Material(p, requestedFach) {
  const weg = wegById(p.bildungsweg), subjects = subjectsForProfile(p), key = `sek2Draft:${p.bildungsweg}`;
  const draft = { fach:subjects[0]?.id ?? '', thema:'', schule:'', schuljahr:'', ziele:'', ...store.get(key, {}) };
  if (subjects.some(f => f.id === requestedFach)) draft.fach = requestedFach;
  if (!subjects.some(f => f.id === draft.fach)) draft.fach = subjects[0]?.id ?? '';
  document.title = `Material vorbereiten · ${weg.short} · Lernen`;
  view.innerHTML = `<a class="back" href="#/bildung/${p.bildungsweg}">${icon('back')} ${esc(weg.label)}</a><header class="page-banner">${HERO_DECOR}<div class="page-banner__body"><p class="hero-banner__eyebrow">${esc(profileLabel(p))}</p><h1>Lernpaket vorbereiten</h1><p class="hero-banner__lead">Halte die Angaben für ein Thema fest. Kopiere danach die Anfrage und hänge eure Unterlagen im Chat an.</p></div></header><section class="card sek2-material"><button class="btn btn--ghost" id="sek2-change-profile">Ausbildungsprofil ändern</button><p class="muted small">Der Entwurf bleibt in diesem Browser. Er wird hier weder versendet noch als Lernpaket veröffentlicht.</p><div class="sek2-form-grid"><label>Fach<select id="sek2-fach">${subjects.map(f => `<option value="${f.id}" ${draft.fach === f.id ? 'selected' : ''}>${esc(f.label)}</option>`).join('')}</select></label><label>Thema<input id="sek2-thema" maxlength="120" value="${esc(draft.thema)}" placeholder="Thema aus eurem Unterricht"></label><label>Schule (freiwillig)<input id="sek2-schule" maxlength="120" value="${esc(draft.schule)}"></label><label>Schuljahr / Lehrplan (freiwillig)<input id="sek2-schuljahr" maxlength="120" value="${esc(draft.schuljahr)}" placeholder="z. B. 2026/27"></label></div><label for="sek2-ziele">Lernziele im Originalwortlaut (falls vorhanden)</label><textarea id="sek2-ziele" rows="7" maxlength="10000" placeholder="Oder die Lernzielseite separat als Foto oder PDF anhängen">${esc(draft.ziele)}</textarea><p class="small">Geeignete Unterlagen: Lernzielblatt, Dossier oder Skript, Beispielaufgaben und – falls vorhanden – ein früherer Test oder eigene Lösungen.</p><h2>Deine Anfrage</h2><textarea id="sek2-prompt" rows="14" readonly aria-label="Vorbereitete Anfrage zum Kopieren">${esc(sek2MaterialPrompt(p, draft))}</textarea><button class="btn" id="sek2-copy">${icon('copy')} Anfrage kopieren</button><p id="sek2-copy-status" role="status"></p><p class="muted small">Dateien separat im Chat anhängen. Kopierter Text allein lädt keine Unterlagen hoch.</p></section>`;
  const saveDraft = () => {
    for (const k of ['fach','thema','schule','schuljahr','ziele']) draft[k] = $('#sek2-' + k).value;
    store.set(key, draft); $('#sek2-prompt').value = sek2MaterialPrompt(p, draft);
    $('#sek2-copy-status').textContent = '';
  };
  for (const k of ['fach','thema','schule','schuljahr','ziele']) $('#sek2-' + k).addEventListener(k === 'fach' ? 'change' : 'input', saveDraft);
  $('#sek2-change-profile').addEventListener('click', () => openProfilePicker(bildungsweg(profile()) === p.bildungsweg ? undefined : p.bildungsweg));
  $('#sek2-copy').addEventListener('click', async () => {
    if (!draft.thema.trim()) { $('#sek2-copy-status').textContent = 'Gib zuerst das Thema ein.'; $('#sek2-thema').focus(); return; }
    try { await navigator.clipboard.writeText($('#sek2-prompt').value); $('#sek2-copy-status').textContent = 'Kopiert. Jetzt zusammen mit den Unterlagen im Chat einfügen.'; }
    catch { $('#sek2-prompt').focus(); $('#sek2-prompt').select(); $('#sek2-copy-status').textContent = 'Bitte den markierten Text selbst kopieren.'; }
  });
}

/* ---------- Fortschritt ---------- */

const progressKey = (topicId) => `p:${topicId}`;
const getProgress = (topicId) => store.get(progressKey(topicId), { aufgaben: {}, karten: {}, pruefungen: {} });
const setProgress = (topicId, p) => store.set(progressKey(topicId), p);

// Consolidated topics keep old bookmarks and browser-local learning records.
function migrateTopicProgress() {
  for (const [oldId, alias] of Object.entries(INDEX.themenAliase ?? {})) {
    const marker = `migration:topic:${oldId}:${alias.ziel}`;
    if (store.get(marker, false)) continue;
    const previous = store.get(progressKey(oldId), null);
    if (!previous) continue;
    const merged = structuredClone(getProgress(alias.ziel));
    merged.aufgaben ??= {};
    merged.karten ??= {};
    merged.pruefungen ??= {};
    for (const [id, record] of Object.entries(previous.aufgaben ?? {})) {
      const current = merged.aufgaben[id];
      if (!current || (record.t ?? 0) > (current.t ?? 0)) merged.aufgaben[id] = record;
    }
    for (const [id, box] of Object.entries(previous.karten ?? {})) {
      const target = alias.karten?.[id] ?? id;
      merged.karten[target] = Math.max(merged.karten[target] ?? 0, box);
    }
    for (const [id, records] of Object.entries(previous.pruefungen ?? {})) {
      const combined = [...(merged.pruefungen[id] ?? [])];
      for (const record of records) {
        if (!combined.some(r => r.id === record.id)) combined.push(record);
      }
      merged.pruefungen[id] = combined;
    }
    setProgress(alias.ziel, merged);
    store.set(marker, true);
  }
}

function topicRoute(id, tab = 'lernen', sub) {
  const alias = INDEX.themenAliase?.[id];
  if (!alias) return { id, tab, sub };
  if (tab === 'lernen') sub = alias.kapitel?.[sub] ?? sub;
  if (tab === 'ueben') sub = alias.lernziele?.[sub] ?? sub;
  return { id: alias.ziel, tab, sub };
}

/* Evidence-aware review records; legacy ok and t fields stay compatible. */
function recordLearningAttempt(previous, ok, method, now = Date.now()) {
  const old = previous?.review;
  const outcome = !ok ? "wrong" : method === "self" ? "self" : method === "hint" ? "assisted" : "correct";
  const early = outcome === "correct" && old?.streak > 0 && old.due > now;
  const streak = outcome === "correct" ? (early ? old.streak : Math.min(4, (old?.streak || 0) + 1)) : 0;
  const due = early ? old.due : now + (streak ? [1,3,7,14][streak-1] * 86400000 : outcome === "self" ? 86400000 : 0);
  const event = { t: now, outcome };
  return { ok: Boolean(ok), t: now, review: { outcome, streak, due, attempts: (old?.attempts || 0) + 1,
    history: [...(Array.isArray(old?.history) ? old.history : []), event].slice(-12) } };
}

function lernzielStatus(topic, lzId) {
  const prog = getProgress(topic.id);
  const tasks = topic.uebungen.filter((a) => lzList(a).includes(lzId));
  if (!tasks.length) return null;
  const done = tasks.filter((a) => prog.aufgaben[a.id]?.ok).length;
  return { done, total: tasks.length };
}

function topicSummary(topic) {
  const prog = getProgress(topic.id);
  const ueb = topic.uebungen.length;
  const ok = topic.uebungen.filter((a) => prog.aufgaben[a.id]?.ok).length;
  const best = Object.values(prog.pruefungen ?? {}).flat().reduce((m, r) => Math.max(m, r.note ?? 0), 0);
  return { ueb, ok, best };
}

/* ---------- Toast: kurze, nicht blockierende Rückmeldung ---------- */

function toast(msg, kind = "info") {
  let box = document.getElementById("toasts");
  if (!box) {
    box = document.createElement("div");
    box.id = "toasts"; box.className = "toasts"; box.setAttribute("role", "status"); box.setAttribute("aria-live", "polite");
    document.body.append(box);
  }
  const t = document.createElement("div");
  t.className = `toast toast--${kind}`;
  t.textContent = msg;
  box.append(t);
  setTimeout(() => { t.classList.add("is-leaving"); setTimeout(() => t.remove(), 300); }, 2400);
}

// Taste "/" springt in die Themensuche (wenn vorhanden)
document.addEventListener("keydown", (e) => {
  if (e.key !== "/" || e.target.closest?.("input, textarea, select, [contenteditable]")) return;
  const q = document.getElementById("f-q");
  if (q) { e.preventDefault(); q.focus(); }
});

/* ---------- Router ---------- */

function parseHash() {
  const h = location.hash.replace(/^#\/?/, "");
  const parts = h.split("/").filter(Boolean);
  return parts;
}

/* Workspaces are navigation, not access control. Existing hashes remain canonical. */
function workspaceRoute(a){
  if(["family","eltern","profile","sicherung"].includes(a))return {area:"family",nav:a};
  if(["redaktion","curriculum","studio","designer","material"].includes(a))return {area:"studio",nav:a};
  if(["training","mathe-tricks","trainieren","lernspiele","science","chemielabor","weltraumlabor","pflanzenlabor","physiklabor","geoexplorer"].includes(a))return {area:"learn",nav:"trainieren"};
  if(["mein-lernen","missionen","coach","lernplan","wiederholen"].includes(a))return {area:"learn",nav:a};
  return {area:"learn",nav:"home"};
}
function renderWorkspaceNav(a){
  const {area,nav}=workspaceRoute(a);
  document.documentElement.dataset.workspace=area;
  $$(".ux-workspaces a[data-workspace]").forEach(el=>{
    const on=el.dataset.workspace===area;el.classList.toggle("is-on",on);
    if(on)el.setAttribute("aria-current","true");else el.removeAttribute("aria-current");
  });
  $$("[data-workspace-nav]").forEach(el=>{el.hidden=el.dataset.workspaceNav!==area;});
  $$(".topnav [data-nav]").forEach(el=>{
    const on=el.dataset.nav===nav;el.classList.toggle("is-on",on);
    if(on)el.setAttribute("aria-current","page");else el.removeAttribute("aria-current");
  });
}
const workspaceCards={
  family:[
    ["#/eltern","Lernstand","Prüfungstermine, fällige Wiederholungen und Fortschritte pro Profil.","nmg"],
    ["#/profile","Lernprofile","Profile wechseln, anlegen und umbenennen; Bildungsweg einstellen.","nmg"],
    ["#/sicherung","Datensicherung","Verschlüsselte Profile exportieren und als neues Profil wiederherstellen.","file"],
    ["#/lernplan","Prüfungskalender","Termine und tägliches Lernzeitbudget im aktiven Profil bearbeiten.","book"]
  ],
  studio:[
    ["#/curriculum","Curriculum Center","Geprüfte Aargauer Lehrplanreferenzen und offene Zuordnungen.","book"],
    ["#/studio","Content Studio","Lerninhalte bearbeiten, validieren und als JSON-Entwurf exportieren.","file"],
    ["#/designer","Learning Path Designer","Lernstationen, Reihenfolge und Voraussetzungen gestalten.","play"],
    ["#/material","Schulmaterial","Material und Lernziele für neue Lernpakete vorbereiten.","upload"]
  ],
  train:[
    ["#/t/mathe-plus-minus-1000/spiel","Recheninsel","Kopfrechnen mit Zahlenbrücke, Zahlenwaage und drei weiteren Spielen.","play"],
    ["#/t/mathe-plus-minus-1000/aktiv/plus","Plus und Minus bis 1’000","3. Klasse: Rechenschritte, Hunderter/Zehner/Einer und Zahlenmauern.","mathe"],
    ["#/geoexplorer/cantons","Schweiz-Kartentrainer","Kantone, Hauptorte, Flüsse, Seen und Berge auf einer Karte erkennen.","nmg"],
    ["#/geoexplorer","Geo Explorer","Koordinaten, Weltorientierung, Zeit, Klima und Schweiz.","nmg"],
    ["#/physiklabor/newton","Physik Visual Labs","22 Experimente: Mechanik, Strom, Wellen, Optik und Fluide.","nmg"],
    ["#/physiklabor/circle","Mechaniklabor","Einen Puck auf der Kreisbahn lösen, eine Drehscheibe beobachten und einen Ball werfen.","nmg"],
    ["#/physiklabor","Optik und Akustik","Licht am Spiegel und im Glas verfolgen. Schall am Mikrofon untersuchen.","nmg"],
    ["#/pflanzenlabor","Pflanzenlabor","Fotosynthese, Osmose, Wassertransport und Wachstum erkunden.","nmg"],
    ["#/weltraumlabor","Weltraumlabor","Planeten, Mondphasen und Jahreszeiten selbst erkunden.","nmg"],
    ["#/science","Science Explorer","Alle 118 Elemente entdecken und Atome bauen.","nmg"],
    ["#/chemielabor","Chemielabor","Moleküle zusammensetzen und Reaktionsgleichungen ausgleichen.","nmg"],
    ["#/lernspiele","Lernspiele","Memory, Zuordnungen, Quiz, Schreibtraining und Zeitstrahl.","play"],
    ["#/training/lesen","Lesetraining","Silbenteppiche, Hörlücken und Geschichten zum Vorlesen.","book"],
    ["#/mathe-tricks","Mathe-Tricks","Rechentricks mit Erklärungen und Mini-Übungen.","mathe"],
    ["#/training/mathe-tricks","Math-Challenge","5-Minuten-Training, Einstiegscheck und adaptive Wiederholung.","play"],
    ["#/training/pythagoras","Pythagoras-Training","Grundlagen, Anwendung, Transfer und neue Aufgaben.","mathe"],
    ["#/wiederholen","Wiederholungszentrum","Fällige Aufgaben aus deinen Lernpaketen üben.","book"]
  ]
};
function workspaceCardHTML(cards,heading="h2"){
  return '<div class="ux-card-grid">'+cards.map(([href,title,desc,symbol])=>'<a class="card ux-action" href="'+esc(href)+'"><span class="ux-action__icon">'+icon(symbol)+'</span><div><'+heading+'>'+esc(title)+'</'+heading+'><p>'+esc(desc)+'</p></div><span aria-hidden="true" class="ux-action__arrow">›</span></a>').join("")+'</div>';
}
function trainingGroups(){
  const groups=new Map([["Üben und wiederholen",[]],["Physik",[]],["Natur und Geografie",[]]]);
  for(const card of workspaceCards.train){
    const [href,,,symbol]=card;
    const group=href.startsWith("#/physiklabor")?"Physik":symbol==="nmg"?"Natur und Geografie":"Üben und wiederholen";
    groups.get(group).push(card);
  }
  return Array.from(groups,([title,cards])=>'<section class="train-group"><h2>'+esc(title)+'</h2>'+workspaceCardHTML(cards,"h3")+'</section>').join("");
}
function renderWorkspaceHome(area){
  const data=area==="family"?["Family","Deine Familie beim Lernen begleiten","Lernprofile, Fortschritt und Datensicherung."]:area==="studio"?["Studio","Lerninhalte gestalten","Lehrplanreferenzen, Lernpakete und geführte Lernwege."]:["Learn","Training","Kurze Übungen, Rechentricks und Wiederholungen."];
  document.title=data[0]+" · Learn";
  view.innerHTML='<header class="hero-banner ux-hero"><div class="hero-banner__body"><p class="hero-banner__eyebrow">'+data[0]+'</p><h1>'+data[1]+'</h1><p class="hero-banner__lead">'+data[2]+'</p></div></header>'+(area==="train"?trainingGroups():workspaceCardHTML(workspaceCards[area]))+
    (area==="family"?'<p class="muted small">Profile bleiben in diesem Browser. Family ist ein Navigationsbereich, kein geschützter Elternzugang.</p>':area==="studio"?'<p class="muted small">Redaktionelle Entwürfe bleiben lokal. Veröffentlichung nur nach fachlicher Freigabe und GitHub-CI. Dieser Bereich ist keine Zugriffssperre.</p>':'');
}
function renderProfileManagement(){
  document.title="Lernprofile · Family";
  const learners=store.learners(),active=learners.find(p=>p.id===store.active());
  view.innerHTML='<a class="back" href="#/family">‹ Family</a><header class="hero-banner ux-hero"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Family</p><h1>Lernprofile</h1><p class="hero-banner__lead">Ein persönlicher Lernstand pro Profil.</p></div></header><section class="card lp-profiles ux-profile-management"><h2>Aktives Profil</h2><p><strong>'+esc(active.name)+'</strong> · '+esc(profileLabel(profile()))+'</p><div class="row"><label>Profil wechseln <select id="family-person">'+learners.map(p=>'<option value="'+esc(p.id)+'" '+(p.id===active.id?"selected":"")+'>'+esc(p.name)+'</option>').join("")+'</select></label><button class="btn btn--ghost" id="family-education">Bildungsweg wählen</button></div><form id="family-profile-form"><label>Profilname <input id="family-name" maxlength="40" required placeholder="Name oder Kürzel"></label><div class="row"><button class="btn" type="submit">Neues Profil anlegen</button><button class="btn btn--ghost" type="button" id="family-rename">Aktives Profil umbenennen</button></div></form><p id="family-status" role="status"></p><p class="muted small">Neue Profile starten ohne Lernfortschritt. Vorhandene Profile bleiben erhalten. Keine Anmeldung oder Synchronisation.</p><a class="link" href="#/sicherung">Profile sichern und wiederherstellen</a></section>';
  const go=id=>{if(store.switchLearner(id))location.reload();};
  $("#family-person").addEventListener("change",e=>go(e.target.value));
  $("#family-education").addEventListener("click",()=>openProfilePicker());
  $("#family-profile-form").addEventListener("submit",e=>{e.preventDefault();const id=store.addLearner($("#family-name").value);if(id)go(id);else $("#family-status").textContent="Bitte einen Namen eingeben (maximal 20 Profile).";});
  $("#family-rename").addEventListener("click",()=>{if(store.rename($("#family-name").value))location.reload();else $("#family-status").textContent="Bitte einen Profilnamen eingeben.";});
}

let disposeReading = null;
async function route() {
  disposeReading?.();
  disposeReading = null;
  await loadIndex();
  document.title = "Lernen";
  renderProfileBtn();
  const [a, b, c, d] = parseHash();
  renderWorkspaceNav(a);
  stopTimer();
  try {
    if (a === "t" && b) {
      const target = topicRoute(b, c || 'lernen', d);
      if (target.id !== b) {
        location.replace(`#/t/${target.id}/${target.tab}${target.sub ? '/' + encodeURIComponent(target.sub) : ''}`);
        return;
      }
      await renderTopic(target.id, target.tab, target.sub);
    }
    else if (a === "training" && b === "lesen") {
      const readingHash = location.hash;
      const { renderReadingTraining } = await import("./reading-training.js?v=2");
      const stillHere = () => location.hash === readingHash;
      if (stillHere()) disposeReading = renderReadingTraining(view, { esc, store, stillHere, library: c === "bibliothek", storyId: d });
    }
    else if (a === "training" && ["mathe-tricks","pythagoras"].includes(b)) {
      const { renderTraining } = await import("./learning-training.js?v=2");
      if (parseHash()[0] !== "training" || parseHash()[1] !== b) return;
      renderTraining(view, b, { esc, store, stillHere: () => parseHash()[0] === "training" && parseHash()[1] === b });
    }
    else if (a === "family") renderWorkspaceHome("family");
    else if (a === "redaktion") renderWorkspaceHome("studio");
    else if (a === "trainieren") renderWorkspaceHome("train");
    else if (a === "profile") renderProfileManagement();
    else if (a === "geoexplorer" && ["cantons","capitals","rivers","lakes","mountains","aarau"].includes(b)) {
      const [{renderSwissTrainer},{CANTONS},response]=await Promise.all([import("./swiss-trainer.js?v=1"),import("./geo-regions.js?v=3"),fetch("content/geo/ch-cantons-2025.json")]);
      if(!response.ok)throw Error("Kantonskarte konnte nicht geladen werden.");
      const geometry=await response.json();
      if(parseHash()[0]!=="geoexplorer"||parseHash()[1]!==b)return;
      renderSwissTrainer(view,{esc,store,initial:b,cantons:CANTONS,geometry});
    }
    else if (a === "geoexplorer" && ["climate","swiss"].includes(b)) {
      const {renderRegionalGeo}=await import("./geo-regions.js?v=3");
      if(parseHash()[0]!=="geoexplorer"||parseHash()[1]!==b)return;
      renderRegionalGeo(view,{esc,store,initial:b});
    }
    else if (a === "geoexplorer") {
      const [{renderGeo},timeEngine]=await Promise.all([import("./geo-explorer.js?v=3"),import("./zeitzonen-modell.js?v=2")]);
      if(parseHash()[0]!=="geoexplorer"||parseHash()[1]!==b)return;
      renderGeo(view,{esc,store,initial:b,timeEngine});
    }
    else if (a === "physiklabor") {
      if(["circle","coriolis","projectile"].includes(b)){const {renderMechanics}=await import("./mechanics-lab.js?v=2");if(parseHash()[0]!=="physiklabor"||parseHash()[1]!==b)return;renderMechanics(view,{esc,initial:b,stillHere:()=>parseHash()[0]==="physiklabor"&&parseHash()[1]===b});return;}
      if(["newton","centrifugal","friction","drag","pendulum","collision","lever","energy","circuit","ohm","series","magnetic","induction","doppler","interference","lens","spectrum","soundwave","buoyancy","pressure","bernoulli","gas"].includes(b)){
        const {renderPhysicsLabs}=await import("./physics-visual-labs.js?v=9");
        const stillHere=()=>{
          const [section,lab,sub]=parseHash();
          return section===a&&lab===b&&sub===c;
        };
        if(!stillHere())return;
        renderPhysicsLabs(view,{esc,initial:b,variant:c,stillHere});
        return;
      }
      const {renderPhysics}=await import("./physics-explorer.js?v=3");
      if(parseHash()[0]!=="physiklabor"||parseHash()[1]!==b)return;
      renderPhysics(view,{esc,store,initial:b});
    }
    else if (a === "pflanzenlabor") {
      const {renderPlant}=await import("./plant-explorer.js?v=2");
      if(parseHash()[0]!=="pflanzenlabor"||parseHash()[1]!==b)return;
      renderPlant(view,{esc,store,initial:b});
    }
    else if (a === "weltraumlabor") {
      const {renderSpace}=await import("./space-explorer.js?v=1");
      if(parseHash()[0]!=="weltraumlabor"||parseHash()[1]!==b)return;
      renderSpace(view,{esc,store,initial:b});
    }
    else if (a === "chemielabor") {
      const {renderChemistry}=await import("./chemistry-lab.js?v=1");
      if(parseHash()[0]!=="chemielabor"||parseHash()[1]!==b)return;
      renderChemistry(view,{esc,store,initial:b});
    }
    else if (a === "science") {
      const [{renderScience},{renderFullTable}]=await Promise.all([import("./science-explorer.js?v=3"),import("./periodic-table.js?v=2")]);
      if(parseHash()[0]!=="science"||parseHash()[1]!==b)return;
      renderScience(view,{esc,store,initial:b,fullTable:renderFullTable});
    }
    else if (a === "lernspiele") {
      const {renderGames}=await import("./learning-games.js?v=8");
      if(parseHash()[0]!=="lernspiele"||parseHash()[1]!==b)return;
      await renderGames(view,{esc,store,topics:INDEX.themen,loadTopic,deck,topicMatchesProfile,preselect:b,stillHere:()=>parseHash()[0]==="lernspiele"&&parseHash()[1]===b});
    }
    else if (a === "missionen") {
      const [{renderMissions},review,planner,coachEngine]=await Promise.all([import("./learning-missions.js?v=2"),import("./learning-review.js?v=1"),import("./exam-planner.js?v=1"),import("./learning-coach.js?v=1")]);
      if(parseHash()[0]!=="missionen")return;
      await renderMissions(view,{esc,store,topics:INDEX.themen,loadTopic,topicMatchesProfile,review,planner,coachEngine,stillHere:()=>parseHash()[0]==="missionen"});
    }
    else if (a === "coach") {
      const [{renderCoach},review,planner]=await Promise.all([import("./learning-coach.js?v=1"),import("./learning-review.js?v=1"),import("./exam-planner.js?v=1")]);
      if(parseHash()[0]!=="coach")return;
      await renderCoach(view,{esc,store,topics:INDEX.themen,loadTopic,topicMatchesProfile,review,planner,stillHere:()=>parseHash()[0]==="coach"});
    }
    else if (a === "eltern") {
      const [{renderParent},review,planner]=await Promise.all([import("./parent-dashboard.js?v=2"),import("./learning-review.js?v=1"),import("./exam-planner.js?v=1")]);
      if(parseHash()[0]!=="eltern")return;
      await renderParent(view,{esc,store,topics:INDEX.themen,loadTopic,profileLabel,topicMatchesProfile,review,planner,stillHere:()=>parseHash()[0]==="eltern"});
    }
    else if (a === "sicherung") {
      const {renderBackup}=await import("./profile-backup.js?v=12");
      if(parseHash()[0]!=="sicherung")return;
      renderBackup(view,{esc,store,stillHere:()=>parseHash()[0]==="sicherung"});
    }
    else if (a === "designer") {
      const [engine,{renderDesigner}]=await Promise.all([import("./learning-path.js?v=12"),import("./path-designer.js?v=2")]);
      if(parseHash()[0]!=="designer"||parseHash()[1]!==b)return;
      await renderDesigner(view,{esc,store,topics:INDEX.themen,preselect:b,loadTopic,deck,engine,stillHere:()=>parseHash()[0]==="designer"&&parseHash()[1]===b});
    }
    else if (a === "studio") {
      const { renderStudio } = await import("./content-studio.js?v=3");
      if (parseHash()[0] !== "studio" || parseHash()[1] !== b) return;
      await renderStudio(view,{esc,store,topics:INDEX.themen,preselect:b,stillHere:()=>parseHash()[0]==="studio"&&parseHash()[1]===b});
    }
    else if (a === "curriculum") {
      const { renderCurriculum } = await import("./curriculum.js?v=2");
      if (parseHash()[0] !== "curriculum") return;
      await renderCurriculum(view,{esc,topics:INDEX.themen.filter(t=>(t.bildungsweg??"volksschule")==="volksschule"),subjectLabel:id=>id==="bio"?"Natur und Technik":fachById(id).label,stillHere:()=>parseHash()[0]==="curriculum"});
    }
    else if (a === "wiederholen") {
      const { renderReviewCenter } = await import("./learning-review.js?v=1");
      if (parseHash()[0] !== "wiederholen") return;
      const p=profile();
      const topics=INDEX.themen.filter(t=>t.status!=="geplant" && (!p || topicMatchesProfile(t,p) || Object.keys(getProgress(t.id).aufgaben ?? {}).length));
      await renderReviewCenter(view,{esc,store,topics,loadTopic,getProgress,subjectLabel:t=>subjectForTopic(t).label,stillHere:()=>parseHash()[0]==="wiederholen"});
    }
    else if (a === "lernplan") {
      const { renderPlanner } = await import("./exam-planner.js?v=1");
      if (parseHash()[0] !== "lernplan" || parseHash()[1] !== b) return;
      const p = profile();
      const ready = INDEX.themen.filter(t => t.status !== "geplant" && (!p || topicMatchesProfile(t,p) || t.id === b));
      await renderPlanner(view,{esc,store,topics:ready,loadTopic,getProgress,preselect:b,stillHere:()=>parseHash()[0]==="lernplan"&&parseHash()[1]===b});
    }
    else if (a === "mein-lernen") {
      const { renderDashboard } = await import("./learning-path.js?v=12");
      if (parseHash()[0] !== "mein-lernen") return;
      await renderDashboard(view, { esc, store, profile: profile(), profileLabel: profileLabel(profile()),
        chooseEducation: () => openProfilePicker(), topics: INDEX.themen.filter(t => t.status !== "geplant" && topicMatchesProfile(t, profile())),
        loadTopic, getProgress, stillHere: () => parseHash()[0] === "mein-lernen" });
    }
    else if (a === "mathe-tricks") {
      const { renderMathTricks } = await import("./mathe-tricks.js?v=2");
      await renderMathTricks(view, { esc, fmt, store });
    }
    else if (a === "material") await renderMaterial(b, c);
    else if (a === "bildung" && ["kanti", "bm"].includes(b)) renderSek2Home(profileForPath(b));
    else if (a === "alle") await renderAll();
    else renderHome();
  } catch (err) {
    console.error(err);
    view.innerHTML = `<div class="empty"><h2>Da ist etwas schiefgelaufen</h2><p>${esc(err.message)}</p><a class="btn" href="#/">Zur Startseite</a></div>`;
  }
}
window.addEventListener("hashchange", () => { route(); window.scrollTo(0, 0); });

/* ---------- Startseite ---------- */

const HERO_DECOR = `<span class="hero-banner__dots" aria-hidden="true"></span><span class="hero-banner__ring" aria-hidden="true"></span><span class="hero-banner__stripes" aria-hidden="true"></span>`;

// Summe einer Angebots-Kennzahl ("24 Übungen") über mehrere Themen
const angebotSum = (topics, word) => topics.reduce((sum, t) => {
  const hit = (t.angebot ?? []).find((x) => new RegExp(`^\\d+\\s+${word}`).test(x));
  return sum + (hit ? parseInt(hit, 10) : 0);
}, 0);

function learningDashboardEntry() {
  return `<section class="ux-start"><h2>Dein Lernbereich</h2><div class="ux-quick-grid"><a class="card ux-quick" href="#/missionen"><span class="ux-action__icon">${icon("play")}</span><strong>Heute lernen</strong><span class="muted small">Deine Lernmissionen</span></a><a class="card ux-quick" href="#/mein-lernen"><span class="ux-action__icon">${icon("book")}</span><strong>Mein Lernen</strong><span class="muted small">Lernstand und Lernpfade</span></a><a class="card ux-quick" href="#/lernplan"><span class="ux-action__icon">${icon("file")}</span><strong>Prüfungen</strong><span class="muted small">Termine und Lernplan</span></a><a class="card ux-quick" href="#/wiederholen"><span class="ux-action__icon">${icon("mathe")}</span><strong>Wiederholen</strong><span class="muted small">Fällige Aufgaben</span></a></div></section>`;
}
function mathTricksEntry() {
  return `<section class="card math-tricks-entry"><div><p class="eyebrow">Mathematik · für verschiedene Lernstände</p><h2>Mathe-Tricks</h2><p>Schneller im Kopf rechnen: Rechentricks mit Erklärung und Mini-Übungen. Entdecke zum Beispiel, warum 8 % von 50 dasselbe ist wie 50 % von 8.</p></div><a class="btn" href="#/mathe-tricks">Tricks entdecken ${icon("next")}</a></section>`;
}

function homeHighlights() {
  const topics = INDEX.themen.filter((t) => t.startseite && t.status !== "geplant");
  if (!topics.length) return "";
  return `<section class="home-section" aria-labelledby="home-highlights-title">
    <div class="home-section__head"><h2 id="home-highlights-title">Neu in Learn</h2><span class="muted small">Unabhängig von deiner Klasse</span></div>
    <div class="topic-grid topic-grid--scroll">${topics.map((t) => topicCard(t)).join("")}</div>
  </section>`;
}

function renderHome() {
  const p = profile();
  if (isSek2(p)) { renderSek2Home(p); return; }
  if (!p) {
    view.innerHTML = `
      <section class="home-intro home-intro--welcome">
        <div class="home-intro__text">
          <h1>Lernen, üben, <mark>Prüfung bestehen.</mark></h1>
          <p class="lead">Erklärungen, Karteikarten, Übungen und Testprüfungen – erstellt aus deinen Unterlagen aus der Schule.</p>
          <button class="btn btn--big" id="start">${icon("nmg")} Bildungsweg wählen</button>
          <p class="muted small">Klasse und Stufe kannst du später jederzeit oben rechts ändern.</p>
        </div>
      </section>
      ${howItWorks()}
      ${homeHighlights()}
      ${homeMore()}`;
    $("#start").addEventListener("click", openProfilePicker);
    return;
  }
  const topics = INDEX.themen.filter((t) => topicMatchesProfile(t, p));
  const planned = topics.filter((t) => t.status === "geplant").length;
  const ready = topics.length - planned;
  const readyTopics = topics.filter((t) => t.status !== "geplant");
  const faecher = subjectsForProfile(p);
  const fachIds = new Set(topics.map((t) => t.fach));
  const withTopics = faecher.filter((f) => fachIds.has(f.id));
  const without = faecher.filter((f) => !fachIds.has(f.id));
  const countIn = (fid) => topics.filter((t) => t.fach === fid && t.status !== "geplant").length;

  // Filterzustand bleibt im Browser gespeichert (Suche nicht)
  const flt = { fach: "", stand: "alle", ansicht: "karten", geplant: false, ...store.get("homeFilter", {}), q: "" };
  if (flt.fach && !fachIds.has(flt.fach)) flt.fach = "";
  if (!ready) flt.geplant = true; // nur Geplantes vorhanden → trotzdem zeigen
  const save = () => store.set("homeFilter", { fach: flt.fach, stand: flt.stand, ansicht: flt.ansicht, geplant: flt.geplant });

  view.innerHTML = `
    <section class="home-intro">
      <div class="home-intro__text">
        <h1>Was lernst du <mark>heute</mark>?</h1>
        <p class="lead">${esc(profileLabel(p))} · ${topics.length ? `${ready} ${ready === 1 ? "Thema" : "Themen"} zum Lernen${planned ? ` · ${planned} weitere geplant` : ""}.` : "Für deine Klasse gibt es noch keine Themen."}</p>
      </div>
      ${topics.length ? `
      <label class="search search--hero">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input id="f-q" type="search" placeholder="Thema suchen, z. B. Kreis, Zelle, Rabatt …" autocomplete="off" aria-label="Thema suchen">
        <kbd class="search__key" aria-hidden="true">/</kbd>
      </label>` : `<a class="btn btn--big" href="#/material">${icon("upload")} Material ergänzen</a>`}
    </section>
    <section id="home-continue" class="home-section" hidden></section>
    ${topics.length ? `
    <section class="home-section home-browse">
      <div class="home-section__head">
        <h2>Themen</h2>
        <div class="filters filters--bar">
          <div class="segmented" role="group" aria-label="Lernstand">
            ${[["alle", "Alle"], ["neu", "Neu"], ["angefangen", "Angefangen"]].map(([v, l]) => `<button type="button" data-stand="${v}">${l}</button>`).join("")}
          </div>
          ${planned ? `<label class="toggle"><input type="checkbox" id="f-geplant"> Geplante (${planned})</label>` : ""}
          <div class="segmented filters__view" role="group" aria-label="Ansicht">
            <button type="button" data-ansicht="karten" aria-label="Als Karten">Karten</button>
            <button type="button" data-ansicht="liste" aria-label="Als Liste">Liste</button>
          </div>
        </div>
      </div>
      <div class="subject-chips" role="group" aria-label="Fach">
        <button type="button" class="subject-chip" style="--h:225" data-fach="">Alle <span class="subject-chip__n">${ready}</span></button>
        ${withTopics.map((f) => `<button type="button" class="subject-chip" style="--h:${f.hue}" data-fach="${f.id}"><span class="subject-chip__icon">${icon(f.icon ?? f.id)}</span>${esc(f.label)} <span class="subject-chip__n">${countIn(f.id)}</span></button>`).join("")}
      </div>
      <div id="home-results" aria-live="polite"></div>
    </section>` : `<div id="home-results"></div>`}
    ${homeHighlights()}
    ${homeMore(without)}`;

  const started = (t) => {
    const prog = getProgress(t.id);
    return ["aufgaben", "karten", "pruefungen"].some((k) => Object.keys(prog[k] ?? {}).length > 0);
  };
  const hay = (t) => norm([t.titel, t.untertitel, t.kapitel, fachById(t.fach).label, ...(t.tags ?? [])].join(" "));

  const drawContinue = async () => {
    const box = $("#home-continue");
    const list = readyTopics.filter(started).slice(0, 4);
    if (!box || !list.length) return;
    try { await Promise.all(list.map((t) => loadTopic(t.id))); } catch { /* dann ohne Prozent */ }
    if (!box.isConnected) return;
    box.innerHTML = `
      <div class="home-section__head"><h2>Weiterlernen</h2></div>
      <div class="continue-row">${list.map(continueCard).join("")}</div>`;
    box.hidden = false;
  };

  const draw = () => {
    $$("[data-fach]").forEach((b) => { b.classList.toggle("is-on", b.dataset.fach === flt.fach); b.setAttribute("aria-pressed", b.dataset.fach === flt.fach); });
    $$("[data-stand]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.stand === flt.stand));
    $$("[data-ansicht]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.ansicht === flt.ansicht));
    const terms = norm(flt.q).split(" ").filter(Boolean);
    const list = topics.filter((t) =>
      (!flt.fach || t.fach === flt.fach) &&
      (flt.geplant || t.status !== "geplant") &&
      (flt.stand === "alle" || t.status === "geplant" || (flt.stand === "angefangen") === started(t)) &&
      terms.every((w) => hay(t).includes(w)));
    const groups = withTopics.map((f) => [f, list.filter((t) => t.fach === f.id)]).filter(([, l]) => l.length);
    const out = $("#home-results");
    if (!out) return;
    out.innerHTML = list.length
      ? groups.map(([f, l]) => `
        <section class="fach" style="--h:${f.hue}">
          <h2 class="fach__title"><span class="fach__icon">${icon(f.icon ?? f.id)}</span>${esc(f.label)} <span class="fach__n">${l.length}</span></h2>
          ${flt.ansicht === "liste"
            ? `<div class="topic-list">${l.map(topicRow).join("")}</div>`
            : `<div class="topic-grid">${l.map((t) => topicCard(t, { grouped: true })).join("")}</div>`}
        </section>`).join("")
      : topics.length ? `<div class="empty card"><h2>Nichts gefunden</h2><p class="muted">Kein Thema passt zu diesen Filtern.</p><button class="btn btn--ghost" id="f-reset">Filter zurücksetzen</button></div>` : "";
    $("#f-reset")?.addEventListener("click", () => {
      Object.assign(flt, { fach: "", q: "", stand: "alle" });
      if ($("#f-q")) $("#f-q").value = "";
      save(); draw();
    });
  };

  $("#f-q")?.addEventListener("input", (e) => { flt.q = e.target.value; draw(); });
  $("#f-q")?.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.target.value = ""; flt.q = ""; draw(); } });
  $$("[data-fach]").forEach((b) => b.addEventListener("click", () => { flt.fach = flt.fach === b.dataset.fach ? "" : b.dataset.fach; save(); draw(); }));
  $$("[data-stand]").forEach((b) => b.addEventListener("click", () => { flt.stand = b.dataset.stand; save(); draw(); }));
  $$("[data-ansicht]").forEach((b) => b.addEventListener("click", () => { flt.ansicht = b.dataset.ansicht; save(); draw(); }));
  const g = $("#f-geplant");
  if (g) { g.checked = flt.geplant; g.addEventListener("change", () => { flt.geplant = g.checked; save(); draw(); }); }
  draw();
  drawContinue();
}

function continueCard(t) {
  const f = subjectForTopic(t);
  const cached = topicCache.get(t.id);
  const s = cached ? topicSummary(cached) : null;
  const pct = s && s.ueb ? Math.round((100 * s.ok) / s.ueb) : 0;
  return `
    <a class="continue-card" href="#/t/${esc(t.id)}${t.startTab ? "/" + esc(t.startTab) : ""}" style="--h:${f.hue}">
      <span class="continue-card__icon">${icon(f.icon ?? f.id)}</span>
      <span class="continue-card__main">
        <small>${esc(f.label)}</small>
        <strong>${esc(t.titel)}</strong>
        <span class="continue-card__foot">
          <span class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Fortschritt"><span style="width:${pct}%"></span></span>
          <span class="small muted">${s ? `${s.ok}/${s.ueb} Übungen` : "Angefangen"}</span>
        </span>
      </span>
      <span class="continue-card__go">Weiter ${icon("next")}</span>
    </a>`;
}

function topicRow(t) {
  const f = subjectForTopic(t);
  const cached = topicCache.get(t.id);
  const s = cached ? topicSummary(cached) : null;
  const pct = s && s.ueb ? Math.round((100 * s.ok) / s.ueb) : null;
  return `
    <a class="topic-row" href="#/t/${esc(t.id)}${t.startTab ? "/" + esc(t.startTab) : ""}" style="--h:${f.hue}">
      <span class="topic-row__icon">${icon(f.icon ?? f.id)}</span>
      <span class="topic-row__main"><strong>${esc(t.titel)}</strong><small>${esc(t.untertitel ?? "")}</small></span>
      ${t.status === "geplant" ? `<span class="pill">Geplant</span>` : ""}
      ${pct ? `<span class="topic-row__pct" title="Übungen richtig">${pct} %</span>` : ""}
      ${s?.best ? `<span class="note note--${noteClass(s.best)}" title="Beste Note">${fmtNum(s.best)}</span>` : ""}
      ${icon("next")}
    </a>`;
}

function topicCard(t, { grouped = false } = {}) {
  const f = subjectForTopic(t);
  const cached = topicCache.get(t.id);
  const s = cached ? topicSummary(cached) : null;
  const stufen = t.stufen?.length && hasStufen(t.klasse) ? t.stufen.map((id) => stufeById(id)?.short ?? id).join(" · ") : "";
  const pct = s && s.ok ? Math.round((100 * s.ok) / s.ueb) : null;
  const own = grouped && !isSek2(t) && t.klasse === profile()?.klasse;
  const level = own ? "" : `${isSek2(t) ? esc(topicLevelLabel(t)) : t.klasse + ". Kl."}${stufen ? ` · ${esc(stufen)}` : ""}`;
  const meta = (t.angebot ?? []).slice(0, 3).map(esc).join(" · ");
  return `
    <a class="topic-card${grouped ? " topic-card--grouped" : ""}${t.status === "geplant" ? " is-planned" : ""}" href="#/t/${esc(t.id)}${t.startTab ? "/" + esc(t.startTab) : ""}" style="--h:${f.hue}">
      ${grouped && !level ? "" : `<span class="topic-card__top">
        ${grouped ? "<span></span>" : `<span class="topic-card__subject"><span class="topic-card__glyph">${icon(f.icon ?? f.id)}</span>${esc(f.label)}</span>`}
        ${level ? `<span class="topic-card__kl">${level}</span>` : ""}
      </span>`}
      <strong class="topic-card__title">${esc(t.titel)}</strong>
      <span class="topic-card__sub">${esc(t.untertitel ?? "")}</span>
      <span class="topic-card__meta">
        ${t.status === "geplant" ? `<span class="pill">Geplant</span>` : ""}
        ${t.prismaBand ? `<span class="pill">Prisma ${t.prismaBand} · Thema ${t.prismaThema}</span>` : ""}
        ${meta ? `<span class="topic-card__facts">${meta}</span>` : ""}
      </span>
      ${pct !== null ? `<span class="topic-card__prog" title="${s.ok} von ${s.ueb} Übungen richtig"><span class="progress"><span style="width:${pct}%"></span></span><small>${pct} %</small></span>` : ""}
    </a>`;
}

function homeMore(without = []) {
  const links = [
    ["#/trainieren", "play", "Training", "Labore, Lernspiele und Rechentricks"],
    ["#/mathe-tricks", "mathe", "Mathe-Tricks", "Schneller im Kopf rechnen"],
    ["#/material", "upload", "Material hochladen", without.length ? `Noch ohne Inhalte: ${without.slice(0, 3).map((f) => f.label).join(", ")}${without.length > 3 ? " …" : ""}` : "Aus Unterlagen entstehen neue Themen"],
    ["#/alle", "book", "Alle Themen", "Alle Klassen und weiterführende Schulen"],
  ];
  return `<section class="home-section home-more" aria-labelledby="home-more-title">
    <div class="home-section__head"><h2 id="home-more-title">Mehr entdecken</h2></div>
    <div class="more-grid">${links.map(([href, ic, title, desc]) => `<a class="more-link" href="${href}"><span class="more-link__icon">${icon(ic)}</span><span><strong>${esc(title)}</strong><small>${esc(desc)}</small></span>${icon("next")}</a>`).join("")}</div>
  </section>`;
}

function howItWorks() {
  return `
    <section class="steps">
      <div class="step"><span class="step__n">1</span><h3>Material hochladen</h3><p>Arbeitsblätter, Merkblätter, Lernziele oder Fotos aus dem Unterricht.</p></div>
      <div class="step"><span class="step__n">2</span><h3>Lerninhalt entsteht</h3><p>Erklärungen, Lernziele mit Antworten, Karteikarten und Übungen.</p></div>
      <div class="step"><span class="step__n">3</span><h3>Testprüfung schreiben</h3><p>Mit Richtzeit, Punkten, Lösungen und Note – online oder ausgedruckt.</p></div>
    </section>`;
}

async function renderAll() {
  const groups = new Map();
  for (const t of INDEX.themen) {
    const key = isSek2(t) ? `${t.bildungsweg}:${t.jahr ?? 0}` : `volksschule:${t.klasse}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(t);
  }
  const order = { volksschule:0, kanti:1, bm:2 };
  const keys = [...groups.keys()].sort((a,b) => { const [wa,ja] = a.split(':'), [wb,jb] = b.split(':'); return order[wa]-order[wb] || +ja-+jb; });
  document.title = 'Alle Bildungswege · Lernen';
  view.innerHTML = `<a class="back" href="#/">${icon('back')} Zurück</a><header class="page-banner">${HERO_DECOR}<div class="page-banner__body"><p class="hero-banner__eyebrow">Übersicht</p><h1>Alle Themen und Bildungswege</h1><p class="hero-banner__lead">${INDEX.themen.filter(t => t.status !== 'geplant').length} ausgearbeitete Themen. Weiterführende Bildungswege stehen für neues Schulmaterial bereit.</p></div></header>${educationEntrypoints()}${keys.map(k => { const list = groups.get(k); return `<section class="fach"><h2 class="fach__title">${esc(topicLevelLabel(list[0]))}</h2><div class="topic-grid">${list.map((t) => topicCard(t)).join('')}</div></section>`; }).join('')}`;
}

/* ---------- Thema ---------- */

const TABS = [
  { id: "lernen", label: "Lernen", icon: "book" },
  { id: "ziele", label: "Lernziele", icon: "target" },
  { id: "karten", label: "Karteikarten", icon: "cards" },
  { id: "aktiv", label: "Entdecken & üben", icon: "target" },
  { id: "ueben", label: "Üben", icon: "pencil" },
  { id: "spiel", label: "Lernspiel", icon: "target" },
  { id: "pruefung", label: "Testprüfung", icon: "exam" },
  { id: "material", label: "Material", icon: "file" },
];

async function renderTopic(id, tab, sub) {
  const topic = await loadTopic(id);
  if (!topic) {
    view.innerHTML = `<div class="empty"><h2>Thema nicht gefunden</h2><a class="btn" href="#/">Zur Startseite</a></div>`;
    return;
  }
  const f = subjectForTopic(topic);
  document.title = `${topic.titel} · Lernen`;
  if (topic.status === "geplant") {
    view.innerHTML = `<div class="topic" style="--h:${f.hue}">
      <a class="back" href="#/">${icon("back")} Übersicht</a>
      <header class="topic__head topic-banner"><span class="topic-banner__icon" aria-hidden="true">${icon(f.icon ?? f.id)}</span><div class="topic-banner__body"><p class="topic-banner__eyebrow">${esc(f.label)} · ${esc(topicLevelLabel(topic))}${topic.kapitel ? ` · ${esc(topic.kapitel)}` : ""}</p><h1>${esc(topic.titel)}</h1></div></header>
      <section class="card"><span class="pill">Geplant</span><h2>Dieses Thema ist vorgemerkt</h2>
      <p>Die Themenübersicht ist angelegt. Lerntexte, Übungen und Testprüfung werden später ergänzt.</p>
      <p>Unterlagen und Lernziele aus der Schule helfen, das Thema passend auszuarbeiten.</p>
      <a class="btn" href="#/material">Unterlagen ergänzen</a></section></div>`;
    return;
  }
  const counts = {
    lernpfad: topic.lernziele.length || topic.lernen.length || topic.uebungen.length || topic.pruefungen.length || topic.karten.length || topic.aktiv || topic.lernspiel ? 1 : 0,
    lernen: topic.lernen.length,
    ziele: topic.lernziele.length,
    karten: deck(topic).length,
    ueben: topic.uebungen.length,
    pruefung: topic.pruefungen.length,
    material: topic.quellen.length,
    spiel: ["wortschatz", "recheninsel"].includes(topic.lernspiel?.typ) ? 1 : topic.lernspiel?.aufgaben?.length ?? 0,
    aktiv: topic.aktiv ? 1 : 0,
  };
  view.innerHTML = `
    <div class="topic" style="--h:${f.hue}">
      <nav class="crumbs" aria-label="Brotkrumen"><a href="#/">Themen</a><span aria-hidden="true">/</span><span>${esc(f.label)}</span><span aria-hidden="true">/</span><span aria-current="page">${esc(topic.titel)}</span></nav>
      <header class="topic__head topic-banner">
        <span class="topic-banner__icon" aria-hidden="true">${icon(f.icon ?? f.id)}</span>
        <div class="topic-banner__body">
          <p class="topic-banner__eyebrow">${esc(f.label)} · ${esc(topicLevelLabel(topic))}${topic.kapitel ? ` · ${esc(topic.kapitel)}` : ""}</p>
          <h1>${esc(topic.titel)}</h1>
          ${topic.untertitel ? `<p class="topic-banner__lead">${esc(topic.untertitel)}</p>` : ""}
          <ul class="topic-banner__facts">
            ${counts.ziele ? `<li>${icon("target")} ${counts.ziele} Lernziele</li>` : ""}
            ${counts.ueben ? `<li>${icon("pencil")} ${counts.ueben} Übungen</li>` : ""}
            ${counts.karten ? `<li>${icon("cards")} ${counts.karten} Karteikarten</li>` : ""}
            ${topic.lernzielBasis === "selbst-formuliert" ? `<li class="topic-banner__note" title="Die Lernziele wurden passend zum Thema formuliert. Gleiche sie vor einer Prüfung mit den Vorgaben deiner Lehrperson ab.">${icon("target")} Eigene Lernziele</li>` : ""}
          </ul>
        </div>
      </header>
      ${["deutsch-blitzlesen-1","deutsch-blitzlesen-2"].includes(topic.id)?
        '<p><a class="btn btn--ghost" href="#/training/lesen">Zum Lesetraining mit Silben und Hörlücken</a></p>':""}
      <nav class="tabs" role="tablist">
        ${counts.lernpfad ? `<a role="tab" class="tab ${tab === "lernpfad" ? "is-on" : ""}" aria-selected="${tab === "lernpfad"}" href="#/t/${topic.id}/lernpfad">${icon("target")}<span>Lernpfad</span></a>` : ""}
        ${TABS.filter((t) => counts[t.id]).map((t) => `<a role="tab" class="tab ${t.id === tab ? "is-on" : ""}" aria-selected="${t.id === tab}" href="#/t/${topic.id}/${t.id}">${icon(t.icon)}<span>${t.label}</span>${["ziele", "karten", "ueben"].includes(t.id) ? `<span class="tab__n">${counts[t.id]}</span>` : ""}</a>`).join("")}
      </nav>
      <div id="tab-body" class="tab-body"></div>
    </div>`;
  const body = $("#tab-body");
  if (tab === "lernpfad") {
    const { renderLearningPath } = await import("./learning-path.js?v=12");
    if (!body.isConnected) return;
    renderLearningPath(body, topic, { esc, store, getProgress, deck });
    return;
  }
  const renderers = { lernen: tabLernen, ziele: tabZiele, karten: tabKarten, ueben: tabUeben, pruefung: tabPruefung, material: tabMaterial, spiel: tabLernspiel, aktiv: tabAktiv };
  (renderers[tab] ?? tabLernen)(topic, body, sub);
}

async function tabAktiv(topic, body, sub) {
  body.innerHTML = '<p role="status">Übungen werden geladen …</p>';
  try {
    if (topic.aktiv?.typ === "plus-minus-1000") {
      const { renderPlusMinus } = await import("./plus-minus-1000.js?v=2");
      if (body.isConnected) renderPlusMinus(topic, body, sub, { esc, store });
      return;
    }
    if (topic.aktiv?.typ === "pythagoras") {
      const { renderPythagorasLab } = await import("./pythagoras-labor.js?v=1");
      if (body.isConnected) renderPythagorasLab(topic, body, sub, { esc });
      return;
    }
    const { renderEarthLab } = await import("./erde-aktiv.js?v=tidenkurve-5");
    const renderTideTraining = sub === "tidenkurve" ? (await import("./gezeiten-training.js?v=1")).renderTideTraining : null;
    const renderPolarSun = sub === "polar" ? (await import("./polar-sonnenstand.js?v=1")).renderPolarSun : null;
    const renderSchoolTime = sub === "schulzeit" ? (await import("./zeit-schultraining.js?v=1")).renderSchoolTime : null;
    const renderTimeModel = sub === "zeitmodell" ? (await import("./zeitzonen-modell.js?v=2")).renderTimeModel : null;
    const renderSolarSystem = sub === "sonnensystem" ? (await import("./sonnensystem-simulator.js?v=1")).renderSolarSystem : null;
    if (body.isConnected) renderEarthLab(topic, body, sub, { esc, fmt, shuffle, aufgabeHTML, grade, feedbackHTML, lockTask, renderTimeModel, renderSolarSystem, renderSchoolTime, renderPolarSun, renderTideTraining });
  } catch {
    if (body.isConnected) body.innerHTML = '<p>Die Übungen konnten nicht geladen werden. Lade die Seite neu.</p>';
  }
}

/* ----- Lernen ----- */

function videoLinksHTML(videos = []) {
  const links = videos.filter((v) => v?.titel && typeof v.url === "string" && /^https:\/\//i.test(v.url));
  if (!links.length) return "";
  const linkHTML = (v) => `<a class="video-link" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">
    ${icon("play")}<span><strong>${esc(v.titel)}</strong><small>${[v.anbieter, v.dauer, v.sprache, v.niveau].filter(Boolean).map(esc).join(" · ")}</small>${v.hinweis ? `<span class="video-link__hint">${esc(v.hinweis)}</span>` : ""}</span></a>`;
  const main = links.filter((v) => !v.ergaenzung);
  const extra = links.filter((v) => v.ergaenzung);
  return `<section class="video-links" aria-label="Erklärvideos"><h4>${main.length > 1 ? "Kurze Erklärvideos" : "Kurzes Erklärvideo"}</h4>${main.map(linkHTML).join("")}${extra.length ? `<details class="video-links__extra"><summary>Ergänzend anschauen</summary>${extra.map(linkHTML).join("")}</details>` : ""}</section>`;
}

function blockHTML(b) {
  switch (b.t) {
    case "p": return `<p>${fmt(b.text)}</p>`;
    case "h": return `<h3>${fmt(b.text)}</h3>`;
    case "merke": return `<div class="box box--merke">${b.titel ? `<strong class="box__title">${fmt(b.titel)}</strong>` : ""}<div>${fmt(b.text)}</div></div>`;
    case "achtung": return `<div class="box box--achtung">${b.titel ? `<strong class="box__title">${fmt(b.titel)}</strong>` : `<strong class="box__title">Achtung</strong>`}<div>${fmt(b.text)}</div></div>`;
    case "formel": return `<div class="formel"><span class="formel__f">${fmt(b.text)}</span>${b.notiz ? `<span class="formel__n">${fmt(b.notiz)}</span>` : ""}</div>`;
    case "liste": return `<ul class="list">${b.items.map((i) => `<li>${fmt(i)}</li>`).join("")}</ul>`;
    case "schritte": return `${b.titel ? `<h4>${fmt(b.titel)}</h4>` : ""}<ol class="steps-list">${b.items.map((i) => `<li>${fmt(i)}</li>`).join("")}</ol>`;
    case "tabelle": return `<div class="table-wrap"><table>${b.kopf ? `<thead><tr>${b.kopf.map((k) => `<th>${fmt(k)}</th>`).join("")}</tr></thead>` : ""}<tbody>${b.zeilen.map((z) => `<tr>${z.map((c) => `<td>${fmt(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    case "beispiel": return `<div class="beispiel">${b.titel ? `<strong class="beispiel__t">${fmt(b.titel)}</strong>` : ""}${b.aufgabe ? `<p>${fmt(b.aufgabe)}</p>` : ""}<div class="rechnung">${b.zeilen.map((z) => `<div>${fmt(z)}</div>`).join("")}</div>${b.notiz ? `<p class="muted small">${fmt(b.notiz)}</p>` : ""}</div>`;
    case "bild": return `<figure class="figure ${b.klein ? "figure--small" : ""} ${b.gross ? "figure--large" : ""}">${b.gross ? `<a href="${esc(b.src)}" target="_blank" rel="noopener" aria-label="Schaubild vergrössern">` : ""}<img src="${esc(b.src)}" alt="${esc(b.alt ?? "")}" loading="lazy">${b.gross ? "</a>" : ""}${b.caption ? `<figcaption>${fmt(b.caption)}</figcaption>` : ""}</figure>`;
    case "svg": return `<figure class="figure figure--svg ${b.klein ? "figure--small" : ""}">${b.svg}${b.caption ? `<figcaption>${fmt(b.caption)}</figcaption>` : ""}</figure>`;
    case "spalten": return `<div class="cols">${b.spalten.map((col) => `<div>${col.map(blockHTML).join("")}</div>`).join("")}</div>`;
    default: return "";
  }
}

const SUMMARY_RE = /lernspick|merkblatt|zusammenfassung|auf einen blick/i;

function lzGroups(topic) {
  const groups = [];
  for (const lz of topic.lernziele) {
    const g = lz.gruppe ?? "";
    if (!groups.length || groups.at(-1).g !== g) groups.push({ g, items: [] });
    groups.at(-1).items.push(lz);
  }
  return groups;
}

// Kapitel im Lernen-Tab: immer zuerst die Lernziele, am Schluss immer eine Zusammenfassung.
// Hat das Thema schon einen Lernspick/ein Merkblatt als letztes Kapitel, dient dieses als Zusammenfassung.
function lernKapitel(topic) {
  const last = topic.lernen.at(-1);
  const hasSummary = last && SUMMARY_RE.test(`${last.id} ${last.titel}`);
  const intro = { id: "lernziele", titel: "Deine Lernziele", auto: "ziele" };
  const outro = hasSummary ? [] : [{ id: "zusammenfassung", titel: "Zusammenfassung", auto: "zusammenfassung" }];
  return [intro, ...topic.lernen, ...outro];
}

function autoKapitelHTML(topic, k, chapters) {
  const chapterFor = (lz) => topic.lernen.find((c) => c.lernziele?.includes(lz.id) && !SUMMARY_RE.test(`${c.id} ${c.titel}`));
  if (k.auto === "ziele") {
    return `
      <p class="lead">Das musst du am Ende dieses Themas können. Lies die Lernziele zuerst durch. Am Schluss findest du eine Zusammenfassung.</p>
      ${lzGroups(topic).map((g) => `
        ${g.g ? `<h3 class="lz-group__t">${esc(g.g)}</h3>` : ""}
        <ol class="goal-list">${g.items.map((lz) => {
          const c = chapterFor(lz);
          return `<li><span class="lz__n">${esc(lz.nr ?? lz.id)}</span><span class="goal-list__t">${fmt(lz.text)}${c ? ` <a class="link small" href="#/t/${topic.id}/lernen/${c.id}">${icon("book")} ${esc(c.titel)}</a>` : ""}</span></li>`;
        }).join("")}</ol>`).join("")}
      ${topic.lernzielBasis === "selbst-formuliert" ? `<div class="box box--tipp"><strong class="box__title">Eigene Lernziele</strong><div>Gleiche sie vor einer Prüfung mit den Vorgaben deiner Lehrperson ab.</div></div>` : ""}`;
  }
  return `
    <p class="lead">Alle Lernziele mit der wichtigsten Antwort auf einen Blick. Kannst du jede Antwort selbst erklären?</p>
    ${lzGroups(topic).map((g) => `
      ${g.g ? `<h3 class="lz-group__t">${esc(g.g)}</h3>` : ""}
      <ol class="goal-list goal-list--sum">${g.items.map((lz) => `<li><span class="lz__n">${esc(lz.nr ?? lz.id)}</span><span class="goal-list__t"><strong>${fmt(lz.kurz ?? lz.text)}</strong><br>${fmt(lz.antwort ?? "")}</span></li>`).join("")}</ol>`).join("")}
    <div class="box box--merke"><strong class="box__title">Bereit?</strong><div>Teste dich jetzt mit den Karteikarten, den Übungen und der Testprüfung.</div></div>`;
}

function tabLernen(topic, body, sub) {
  const chapters = lernKapitel(topic);
  const idx = Math.max(0, chapters.findIndex((k) => k.id === sub));
  const k = chapters[idx];
  const prev = chapters[idx - 1];
  const next = chapters[idx + 1];
  const isSummary = k.auto === "zusammenfassung" || (idx === chapters.length - 1 && idx > 0);
  const lzLabel = !k.auto && k.lernziele?.length && !isSummary ? ` · Lernziel ${k.lernziele.map((id) => topic.lernziele.find((lz) => lz.id === id)?.nr ?? id).join(", ")}` : "";
  body.innerHTML = `
    <div class="learn">
      <aside class="toc">
        <p class="side-label">Kapitel</p>
        <ol>${chapters.map((x, i) => `<li><a class="${i === idx ? "is-on" : ""}" href="#/t/${topic.id}/lernen/${x.id}"><span class="toc__n">${i + 1}</span>${esc(x.titel)}</a></li>`).join("")}</ol>
      </aside>
      <article class="lesson card">
        <p class="eyebrow">Kapitel ${idx + 1} von ${chapters.length}${idx === 0 ? " · Lernziele" : isSummary ? " · Zusammenfassung" : lzLabel}</p>
        <h2>${esc(k.titel)}</h2>
        ${k.auto ? autoKapitelHTML(topic, k, chapters) : `${k.intro ? `<p class="lead">${fmt(k.intro)}</p>` : ""}${!isSummary ? videoLinksHTML(topic.lernziele.filter((lz) => k.lernziele?.includes(lz.id)).flatMap((lz) => lz.videos ?? [])) : ""}${k.bloecke.map(blockHTML).join("")}`}
        <div class="pager">
          ${prev ? `<a class="btn btn--ghost" href="#/t/${topic.id}/lernen/${prev.id}">${icon("back")} ${esc(prev.titel)}</a>` : "<span></span>"}
          ${next ? `<a class="btn" href="#/t/${topic.id}/lernen/${next.id}">${esc(next.titel)} ${icon("next")}</a>` : `<a class="btn" href="#/t/${topic.id}/ueben">Jetzt üben ${icon("next")}</a>`}
        </div>
      </article>
    </div>`;
}

/* ----- Lernziele (Lernspick) ----- */

function tabZiele(topic, body) {
  const groups = lzGroups(topic);
  body.innerHTML = `
    <div class="toolbar">
      <p class="muted">Decke die Antworten zuerst ab und sage sie dir selbst auf. Dann aufdecken und vergleichen.</p>
      <div class="toolbar__actions">
        <button class="btn btn--ghost" id="lz-toggle">Alle aufdecken</button>
        <button class="btn btn--ghost" id="lz-print">${icon("print")} Lernspick drucken</button>
        ${topic.lernkartenDatei ? `<a class="btn btn--ghost" href="${esc(topic.lernkartenDatei)}" target="_blank" rel="noopener">${icon("file")} Lernkarten als PDF</a>` : ""}
      </div>
    </div>
    ${groups.map((g) => `
      <section class="lz-group">
        ${g.g ? `<h3 class="lz-group__t">${esc(g.g)}</h3>` : ""}
        ${g.items.map((lz) => {
          const st = lernzielStatus(topic, lz.id);
          return `
          <details class="lz card">
            <summary>
              <span class="lz__n">${esc(lz.nr ?? lz.id)}</span>
              <span class="lz__text">${fmt(lz.text)}</span>
              ${st ? `<span class="lz__st ${st.done === st.total ? "is-done" : ""}" title="Übungen richtig gelöst">${st.done}/${st.total}</span>` : ""}
            </summary>
            <div class="lz__answer">${fmt(lz.antwort)}${videoLinksHTML(lz.videos)}${lz.bild ? `${lz.bildGross ? `<a href="${esc(lz.bild)}" target="_blank" rel="noopener" aria-label="Schaubild vergrössern">` : ""}<img class="${lz.bildGross ? "lz__diagram" : ""}" src="${esc(lz.bild)}" alt="${esc(lz.bildAlt ?? "Lernskizze zum Lernziel")}" loading="lazy">${lz.bildGross ? "</a>" : ""}` : ""}
              <div class="lz__links">
                ${topic.aktiv?.typ === "plus-minus-1000" ? `<a class="link" href="#/t/${topic.id}/aktiv/${esc(topic.aktiv.zielRouten[lz.id] ?? "plus")}">Schritt für Schritt üben</a>` : topic.aktiv?.typ === "pythagoras" ? `<a class="link" href="#/t/${topic.id}/aktiv/${esc(topic.aktiv.zielRouten[lz.id] ?? "dreieck")}">Simulator öffnen</a>` : topic.aktiv ? `<a class="link" href="#/t/${topic.id}/aktiv/${({"1":"planeten","2":"mond","3":"gezeiten","4":"zeit","5":"jahreszeiten"})[lz.id] ?? "startcheck"}">Bildtrainer öffnen</a>${lz.id === "4" ? ` · <a class="link" href="#/t/${topic.id}/aktiv/zeitmodell">Zeitzonen-Modell mit Reglern</a>` : lz.id === "1" ? ` · <a class="link" href="#/t/${topic.id}/aktiv/sonnensystem">Sonnensystem-Simulator</a>` : ""}` : ""}
                ${topic.lernen.filter((k) => k.lernziele?.includes(lz.id)).map((k) => `<a class="link" href="#/t/${topic.id}/lernen/${k.id}">${icon("book")} ${esc(k.titel)}</a>`).join("")}
                ${st ? `<a class="link" href="#/t/${topic.id}/ueben/${encodeURIComponent(lz.id)}">${icon("pencil")} Dazu üben</a>` : ""}
              </div>
            </div>
          </details>`;
        }).join("")}
      </section>`).join("")}`;
  let open = false;
  $("#lz-toggle").addEventListener("click", (e) => {
    open = !open;
    $$("details.lz", body).forEach((d) => (d.open = open));
    e.currentTarget.textContent = open ? "Alle zudecken" : "Alle aufdecken";
  });
  $("#lz-print").addEventListener("click", () => printSpick(topic));
}

function printSpick(topic) {
  printHTML(`
    <h1>${esc(topic.titel)} – Lernspick</h1>
    <p class="muted">${esc(subjectForTopic(topic).label)} · ${esc(topicLevelLabel(topic))}</p>
    ${topic.lernzielBasis === "selbst-formuliert" ? `<p class="small"><strong>Eigene Lernziele:</strong> Vor einer Prüfung mit den Vorgaben der Lehrperson abgleichen.</p>` : ""}
    <div class="print-cols">
      ${topic.lernziele.map((lz) => `<div class="print-lz"><strong>${esc(lz.nr ?? lz.id)}. ${fmt(lz.text)}</strong><div>→ ${fmt(lz.antwort)}</div></div>`).join("")}
    </div>`);
}

/* ----- Karteikarten ----- */

function deck(topic) {
  const fromLz = topic.lernziele.filter((lz) => lz.karte !== false).map((lz) => ({
    id: `lz-${lz.id}`, vorne: lz.frage ?? lz.text, hinten: lz.antwort, lernziel: lz.id,
    bildHinten: lz.bild, bildAlt: lz.bildAlt,
  }));
  return [...topic.karten.map((k, i) => ({ id: k.id ?? `k${i}`, ...k })), ...fromLz];
}

function tabKarten(topic, body) {
  const allCards = deck(topic);
  const pictureCards = allCards.filter((c) => c.bild);
  let picturesOnly = Boolean(topic.bildkartenStart && pictureCards.length);
  let cards = picturesOnly ? pictureCards : allCards;
  const prog = getProgress(topic.id);
  // Einfache Leitner-Boxen 0–3: Karten mit tiefer Box kommen zuerst.
  let queue = shuffle(cards).sort((a, b) => (prog.karten[a.id] ?? 0) - (prog.karten[b.id] ?? 0));
  let i = 0;
  let flipped = false;

  const boxes = () => [0, 1, 2, 3].map((n) => cards.filter((c) => (getProgress(topic.id).karten[c.id] ?? 0) === n).length);

  const draw = () => {
    const c = queue[i];
    const bx = boxes();
    body.innerHTML = `
      <div class="flash">
        ${topic.lernkartenDatei ? `<div class="toolbar"><p class="muted">${cards.length} digitale Lernkarten. ${esc(topic.lernkartenHinweis ?? `Im PDF: ${topic.lernziele.length} Schaubilder zu den Lernzielen.`)}</p><a class="btn btn--ghost" href="${esc(topic.lernkartenDatei)}" target="_blank" rel="noopener">${icon("file")} Lernkarten als PDF</a></div>` : ""}
        ${pictureCards.length ? `<div class="toolbar"><p class="muted">${picturesOnly ? "Bild anschauen und laut erklären. Dann umdrehen und vergleichen." : "Alle Lernkarten werden gezeigt."}</p><button class="btn btn--ghost" id="cards-mode" type="button" aria-pressed="${picturesOnly}">${picturesOnly ? "Alle Karten zeigen" : "Nur Bildkarten zeigen"}</button></div>` : ""}
        <div class="flash__stats">
          ${["Neu", "Nochmal", "Fast", "Sitzt"].map((l, n) => `<span class="box-stat b${n}"><strong>${bx[n]}</strong> ${l}</span>`).join("")}
        </div>
        ${c ? `
          <button class="flashcard ${c.bildHinten || c.bild ? "flashcard--illustrated" : ""} ${flipped ? "is-flipped" : ""}" id="card" type="button" aria-label="Karte umdrehen">
            <span class="flashcard__face flashcard__front" aria-hidden="${flipped}">
              <span class="flashcard__hint">Frage · ${i + 1}/${queue.length}</span>
              <span class="flashcard__text">${fmt(c.vorne)}</span>
              ${c.bild ? `<img class="flashcard__diagram" src="${esc(c.bild)}" alt="${esc(c.bildAlt ?? "Bild zum Beschreiben")}">` : ""}
              <span class="flashcard__tap">Tippen oder Leertaste zum Umdrehen</span>
            </span>
            <span class="flashcard__face flashcard__back" aria-hidden="${!flipped}">
              <span class="flashcard__hint">Antwort</span>
              <span class="flashcard__text">${fmt(c.hinten)}</span>
              ${c.bildHinten ? `<img class="flashcard__diagram" src="${esc(c.bildHinten)}" alt="${esc(c.bildAlt ?? "Lernskizze zur Antwort")}">` : ""}
            </span>
          </button>
          <div class="flash__actions" ${flipped ? "" : "hidden"}>
            <button class="btn btn--bad" data-r="0">${icon("x")} Nochmal <kbd>1</kbd></button>
            <button class="btn btn--ok" data-r="1">Fast <kbd>2</kbd></button>
            <button class="btn btn--good" data-r="2">${icon("check")} Gewusst <kbd>3</kbd></button>
          </div>` : `
          <div class="empty card"><h2>Runde geschafft! 🎉</h2><p>Alle Karten einmal durch.</p><button class="btn" id="again">${icon("refresh")} Neue Runde</button></div>`}
      </div>`;
    $("#cards-mode")?.addEventListener("click", () => {
      picturesOnly = !picturesOnly;
      cards = picturesOnly ? pictureCards : allCards;
      queue = shuffle(cards).sort((a, b) => (getProgress(topic.id).karten[a.id] ?? 0) - (getProgress(topic.id).karten[b.id] ?? 0));
      i = 0; flipped = false; draw();
    });
    $("#card")?.addEventListener("click", () => { flipped = !flipped; draw(); });
    $$("[data-r]", body).forEach((b) => b.addEventListener("click", () => {
      const p = getProgress(topic.id);
      const cur = p.karten[c.id] ?? 0;
      const r = +b.dataset.r;
      p.karten[c.id] = r === 0 ? 1 : r === 1 ? Math.max(2, cur) : Math.min(3, Math.max(cur, 1) + 1);
      setProgress(topic.id, p);
      if (r === 0) queue.push(c); // falsch → später nochmal
      i++; flipped = false; draw();
    }));
    $("#again")?.addEventListener("click", () => {
      const p = getProgress(topic.id);
      queue = shuffle(cards).sort((a, b) => (p.karten[a.id] ?? 0) - (p.karten[b.id] ?? 0));
      i = 0; draw();
    });
  };
  const onKey = (e) => {
    if (!body.isConnected) { document.removeEventListener("keydown", onKey); return; }
    if (e.target.closest?.("input, textarea, select")) return;
    if (e.key === " " && $("#card")) { e.preventDefault(); $("#card").click(); return; }
    if (flipped && ["1", "2", "3"].includes(e.key)) $(`[data-r="${+e.key - 1}"]`, body)?.click();
  };
  document.addEventListener("keydown", onKey);
  draw();
}

/* ---------- Aufgaben-Engine ---------- */

const lzList = (a) => (Array.isArray(a.lernziel) ? a.lernziel : a.lernziel ? [a.lernziel] : []);

function maxPunkte(a) {
  if (a.punkte != null) return a.punkte;
  if (a.typ === "offen") return (a.kriterien ?? []).reduce((s, k) => s + k.punkte, 0) || 1;
  // Ohne Angabe: 1 Punkt pro Teilantwort
  if (a.typ === "zuordnen") return a.paare.length;
  if (a.typ === "reihenfolge") return a.items.length;
  if (a.typ === "luecke") return a.luecken.length;
  return 1;
}

// Rendert eine Aufgabe. `order` hält zufällige Reihenfolgen stabil, solange die Aufgabe sichtbar ist.
function aufgabeHTML(a, { nr, showPoints = true } = {}) {
  const pts = maxPunkte(a);
  const head = `
    <header class="task__head">
      ${nr != null ? `<span class="task__nr">${esc(nr)}</span>` : ""}
      <div class="task__q">${a.titel ? `<strong>${fmt(a.titel)}</strong><br>` : ""}${fmt(a.frage)}</div>
      ${showPoints ? `<span class="task__pts">${fmtNum(pts)} P</span>` : ""}
    </header>
    ${a.bild ? `<figure class="figure figure--task"><img src="${esc(a.bild)}" alt="${esc(a.bildAlt ?? "Abbildung zur Aufgabe")}" loading="lazy"></figure>` : ""}
    ${a.svg ? `<figure class="figure figure--svg figure--task">${a.svg}</figure>` : ""}`;
  let inner = "";
  const name = `a-${a.id}-${Math.random().toString(36).slice(2, 7)}`;
  switch (a.typ) {
    case "mc": {
      const multi = Array.isArray(a.richtig);
      const order = a.mischen === false ? a.optionen.map((_, i) => i) : shuffle(a.optionen.map((_, i) => i));
      inner = `<div class="options">${order.map((i) => `
        <label class="option"><input type="${multi ? "checkbox" : "radio"}" name="${name}" value="${i}"><span>${fmt(a.optionen[i])}</span></label>`).join("")}</div>
        ${multi ? `<p class="muted small">Mehrere Antworten möglich.</p>` : ""}`;
      break;
    }
    case "zahl":
      inner = `<label class="num">${a.vor ? `<span>${fmt(a.vor)}</span>` : ""}<input type="text" inputmode="decimal" autocomplete="off" data-in>${a.einheit ? `<span class="num__unit">${fmt(a.einheit)}</span>` : ""}</label>`;
      break;
    case "luecke": {
      let n = 0;
      inner = `<p class="cloze">${esc(a.text).replace(/\{\{(\d+)\}\}/g, (_, k) => `<input type="text" autocomplete="off" spellcheck="false" data-gap="${k}" size="${Math.max(6, Math.min(22, (a.luecken[k]?.[0] ?? "").length + 2))}" aria-label="Lücke ${++n}">`).replace(/\n/g, "<br>")}</p>`;
      if (a.woerter) inner = `<div class="wordbank">${shuffle(a.woerter).map((w) => `<span class="pill">${esc(w)}</span>`).join("")}</div>` + inner;
      break;
    }
    case "zuordnen": {
      const rights = shuffle([...new Set([...a.paare.map((p) => p[1]), ...(a.ablenker ?? [])])]);
      inner = `<div class="match">${a.paare.map((p, i) => `
        <label class="match__row"><span class="match__l">${fmt(p[0])}</span>
          <select data-pair="${i}"><option value="">– wählen –</option>${rights.map((r) => `<option>${esc(r)}</option>`).join("")}</select>
        </label>`).join("")}</div>`;
      break;
    }
    case "reihenfolge": {
      const order = shuffle(a.items.map((_, i) => i));
      inner = `<div class="match">${order.map((i) => `
        <label class="match__row"><select data-ord="${i}" class="ord"><option value="">#</option>${a.items.map((_, k) => `<option value="${k}">${k + 1}</option>`).join("")}</select>
          <span class="match__l">${fmt(a.items[i])}</span></label>`).join("")}</div>`;
      break;
    }
    case "offen":
      inner = `<textarea rows="${a.zeilen ?? 4}" placeholder="${a.skizze ? "Skizze auf Papier zeichnen – hier Notizen / Rechenweg" : "Deine Antwort / dein Rechenweg"}" data-in></textarea>
        ${a.skizze ? `<p class="muted small">${icon("pencil")} Zeichne die Skizze auf ein Blatt. Vergleiche danach mit der Lösung.</p>` : ""}`;
      break;
  }
  return `<article class="task card" data-task="${esc(a.id)}">${head}<div class="task__body">${inner}</div><div class="task__fb" hidden></div></article>`;
}

function loesungText(a) {
  switch (a.typ) {
    case "mc": return (Array.isArray(a.richtig) ? a.richtig : [a.richtig]).map((i) => a.optionen[i]).join(" · ");
    case "zahl": return `${a.vor ? a.vor + " " : ""}${String(a.antwort).replace(".", ".")}${a.einheit ? " " + a.einheit : ""}`;
    case "luecke": return a.luecken.map((l) => l[0]).join(" · ");
    case "zuordnen": return a.paare.map((p) => `${p[0]} → ${p[1]}`).join("\n");
    case "reihenfolge": return a.items.map((t, i) => `${i + 1}. ${t}`).join("\n");
    default: return "";
  }
}

// Bewertet automatisch korrigierbare Aufgaben. Gibt {punkte, max, ok, auto} zurück.
function grade(a, el) {
  const max = maxPunkte(a);
  const r = (frac) => ({ punkte: Math.round(max * frac * 2) / 2, max, ok: frac >= 0.999, auto: true, frac });
  switch (a.typ) {
    case "mc": {
      const sel = $$("input:checked", el).map((x) => +x.value).sort();
      const want = (Array.isArray(a.richtig) ? a.richtig : [a.richtig]).slice().sort();
      return r(sel.length === want.length && sel.every((v, i) => v === want[i]) ? 1 : 0);
    }
    case "zahl": {
      const v = parseNum($("[data-in]", el).value);
      const tol = a.toleranz ?? 0.05;
      const ok = [a.antwort, ...(a.auchRichtig ?? [])].some((x) => Math.abs(v - x) <= tol + 1e-9);
      return r(ok ? 1 : 0);
    }
    case "luecke": {
      const gaps = $$("[data-gap]", el);
      let good = 0;
      // Orthography tasks must preserve case, umlauts and punctuation.
      const normalizeGap = a.exakt
        ? (value) => String(value ?? "").normalize("NFC").trim()
        : norm;
      gaps.forEach((g) => {
        const acc = a.luecken[+g.dataset.gap].map(normalizeGap);
        const ok = acc.includes(normalizeGap(g.value));
        g.classList.toggle("is-ok", ok); g.classList.toggle("is-bad", !ok);
        if (ok) good++;
      });
      return r(good / gaps.length);
    }
    case "zuordnen": {
      const sels = $$("[data-pair]", el);
      let good = 0;
      sels.forEach((s) => {
        const ok = s.value === a.paare[+s.dataset.pair][1];
        s.classList.toggle("is-ok", ok); s.classList.toggle("is-bad", !ok);
        if (ok) good++;
      });
      return r(good / sels.length);
    }
    case "reihenfolge": {
      const sels = $$("[data-ord]", el);
      let good = 0;
      sels.forEach((s) => {
        const ok = s.value !== "" && +s.value === +s.dataset.ord;
        s.classList.toggle("is-ok", ok); s.classList.toggle("is-bad", !ok);
        if (ok) good++;
      });
      return r(good / sels.length);
    }
    default:
      return { punkte: 0, max, ok: false, auto: false, frac: 0 };
  }
}

function lockTask(el) {
  $$("input, select, textarea", el).forEach((x) => (x.disabled = true));
}

function musterHTML(a) {
  const m = Array.isArray(a.musterloesung) ? a.musterloesung : [a.musterloesung ?? ""];
  return `<div class="muster"><strong>Musterlösung</strong>${a.loesungBild ? `<img src="${esc(a.loesungBild)}" alt="Lösungsskizze">` : ""}<div class="rechnung">${m.map((z) => `<div>${fmt(z)}</div>`).join("")}</div></div>`;
}

function feedbackHTML(a, g) {
  if (!g.auto) return "";
  const cls = g.ok ? "good" : g.punkte > 0 ? "ok" : "bad";
  const head = g.ok ? "Richtig!" : g.punkte > 0 ? `Teilweise richtig (${fmtNum(g.punkte)} von ${fmtNum(g.max)} P)` : "Leider falsch.";
  return `<div class="fb fb--${cls}"><strong>${icon(g.ok ? "check" : "x")} ${head}</strong>
    ${!g.ok ? `<div class="fb__sol"><span class="muted small">Lösung:</span> ${fmt(loesungText(a))}</div>` : ""}
    ${a.erklaerung ? `<div class="fb__exp">${fmt(a.erklaerung)}</div>` : ""}</div>`;
}

// Selbstbewertung offener Aufgaben über Kriterien (Bewertungsraster).
function selfCheckHTML(a) {
  const krit = a.kriterien?.length ? a.kriterien : [{ text: "Antwort stimmt mit der Musterlösung überein", punkte: maxPunkte(a) }];
  return `${musterHTML(a)}
    ${a.erklaerung ? `<div class="fb__exp">${fmt(a.erklaerung)}</div>` : ""}
    <div class="selfcheck"><strong>Bewerte dich selbst – ehrlich!</strong>
      ${krit.map((k, i) => `<label class="option option--crit"><input type="checkbox" data-crit="${i}" data-p="${k.punkte}"><span>${fmt(k.text)}</span><em>${fmtNum(k.punkte)} P</em></label>`).join("")}
    </div>`;
}
const selfPoints = (el) => $$("[data-crit]:checked", el).reduce((s, x) => s + +x.dataset.p, 0);

/* ----- Kurzes Lernspiel mit vorhandener Aufgabenbewertung ----- */

async function tabLernspiel(topic, body, sub) {
  const game = topic.lernspiel;
  if (game?.typ === "recheninsel") {
    body.innerHTML = '<p role="status">Die Recheninsel wird geladen …</p>';
    try {
      const { renderRecheninsel } = await import("./recheninsel.js?v=2");
      if (body.isConnected) renderRecheninsel(topic, body, sub, { esc, store });
    } catch {
      if (body.isConnected) body.innerHTML = '<p>Die Recheninsel konnte nicht geladen werden. Lade die Seite neu.</p>';
    }
    return;
  }
  if (game?.typ === "wortschatz") {
    body.innerHTML = '<p role="status">Wörtchenspiel wird geladen …</p>';
    try {
      const { renderWordGame } = await import("./woertchenspiel.js?v=4");
      if (body.isConnected) renderWordGame(topic, body, { esc });
    } catch {
      if (body.isConnected) body.innerHTML = '<p>Das Wörtchenspiel konnte nicht geladen werden. Lade die Seite neu.</p>';
    }
    return;
  }
  const rounds = game?.aufgaben ?? [];
  let position = 0;
  let correct = 0;
  const repeatGoals = [];

  const draw = () => {
    const task = rounds[position];
    const progress = `<ol class="game-stations" aria-label="Spielstationen">${rounds.map((round, index) => `<li class="${index < position ? "is-done" : index === position ? "is-current" : ""}" ${index === position ? 'aria-current="step"' : ""}>${index + 1}. ${esc(round.station)}</li>`).join("")}</ol>`;
    if (!task) {
      body.innerHTML = `<section class="learning-game card"><h2>${esc(game?.titel ?? "Lernspiel")}</h2>${progress}
        <h3>Mission abgeschlossen</h3><p class="game-result">${correct} von ${rounds.length} Stationen richtig gelöst.</p>
        ${repeatGoals.length ? `<p>Diese Zusammenhänge kannst du nochmals anschauen.</p><ul>${repeatGoals.map(id => { const goal = topic.lernziele.find(item => item.id === id); const chapter = topic.lernen.find(item => item.lernziele?.includes(id)); return `<li><a href="#/t/${topic.id}/lernen/${esc(chapter?.id ?? "lernziele")}">${esc(goal?.kurz ?? id)}</a></li>`; }).join("")}</ul>` : "<p>Du hast alle fünf Zusammenhänge richtig zugeordnet.</p>"}
        <button class="btn" id="game-restart" type="button">Noch einmal spielen</button></section>`;
      $("#game-restart", body).addEventListener("click", () => { position = 0; correct = 0; repeatGoals.length = 0; draw(); });
      return;
    }
    body.innerHTML = `<section class="learning-game"><header class="card game-intro"><h2>${esc(game.titel)}</h2><p>${esc(game.hinweis)}</p>${progress}</header>
      ${aufgabeHTML(task, { nr: position + 1, showPoints: false })}
      <p id="game-message" role="status" aria-live="polite"></p>
      <div class="practice__actions"><button class="btn" id="game-check" type="button">Antwort prüfen</button><button class="btn" id="game-next" type="button" hidden>${position === rounds.length - 1 ? "Ergebnis ansehen" : "Nächste Station"}</button></div></section>`;
    const taskElement = $("[data-task]", body);
    const check = $("#game-check", body);
    const next = $("#game-next", body);
    check.addEventListener("click", () => {
      if (check.disabled) return;
      const missing = task.typ === "mc" ? !$$("input:checked", taskElement).length : $$("input, select", taskElement).some(input => !input.value.trim());
      if (missing || (task.typ === "zahl" && !Number.isFinite(parseNum($("[data-in]", taskElement).value)))) {
        $("#game-message", body).textContent = task.typ === "reihenfolge" ? "Gib jedem Planeten eine Position von 1 bis 8." : task.typ === "zahl" ? "Gib eine Zahl ein." : "Wähle eine Antwort aus.";
        return;
      }
      const result = grade(task, taskElement);
      if (result.ok) correct++;
      else repeatGoals.push(task.lernziel);
      const feedback = $(".task__fb", taskElement);
      feedback.innerHTML = feedbackHTML(task, result);
      feedback.hidden = false;
      feedback.setAttribute("role", "status");
      lockTask(taskElement);
      $("#game-message", body).textContent = "";
      check.disabled = true;
      next.hidden = false;
    });
    next.addEventListener("click", () => { if (!check.disabled) return; position++; draw(); });
  };
  draw();
}

/* ----- Üben ----- */

function tabUeben(topic, body, lzFilter) {
  const lzSel = lzFilter ? decodeURIComponent(lzFilter) : "";
  let plannedIds = null;
  const reviewMode=lzSel.startsWith("review:"), pathMode=lzSel.startsWith("path:");
  if (lzSel.startsWith("plan:") || reviewMode || pathMode) {
    try { const ids=JSON.parse(lzSel.slice(reviewMode ? 7 : 5)); if(Array.isArray(ids)&&ids.every(id=>typeof id==="string")) plannedIds=ids; else plannedIds=[]; } catch { plannedIds=[]; }
  }
  const pool = plannedIds ? plannedIds.map(id=>topic.uebungen.find(a=>a.id===id)).filter(Boolean) : topic.uebungen.filter((a) => !lzSel || lzList(a).includes(lzSel));
  const prog = getProgress(topic.id);
  const lzOptions = topic.lernziele.filter((lz) => topic.uebungen.some((a) => lzList(a).includes(lz.id)));
  let mode = plannedIds ? "alle" : store.get("uebenModus", "alle");
  const pick = () => {
    let list = pool;
    if (mode === "offen") list = pool.filter((a) => !prog.aufgaben[a.id]?.ok);
    return mode === "mix" ? shuffle(list) : list;
  };
  let list = pick();
  let i = 0;
  let score = { p: 0, max: 0, n: 0 };

  const header = () => `
    <div class="toolbar">
      <label class="select">Lernziel
        <select id="lz-filter">${plannedIds ? `<option value="${esc(lzSel)}" selected>${reviewMode ? "Wiederholungsaufgaben" : pathMode ? "Lernpfadaufgaben" : "Geplante Aufgaben"} (${pool.length})</option>` : ""}<option value="">Alle Lernziele (${topic.uebungen.length})</option>
          ${lzOptions.map((lz) => `<option value="${esc(lz.id)}" ${lz.id === lzSel ? "selected" : ""}>${esc(lz.nr ?? lz.id)}. ${esc(lz.kurz ?? lz.text).slice(0, 60)}</option>`).join("")}
        </select></label>
      <div class="segmented" role="group" aria-label="Reihenfolge">
        ${[["alle", "Der Reihe nach"], ["mix", "Gemischt"], ["offen", "Nur noch nicht gekonnte"]].map(([v, l]) => `<button type="button" data-mode="${v}" aria-pressed="${mode === v}">${l}</button>`).join("")}
      </div>
    </div>`;

  const draw = () => {
    const a = list[i];
    const done = pool.filter((x) => prog.aufgaben[x.id]?.ok).length;
    body.innerHTML = `${reviewMode ? '<p><a class="link" href="#/wiederholen">‹ Zum Wiederholungszentrum</a></p>' : pathMode ? '<p><a class="link" href="#/t/'+encodeURIComponent(topic.id)+'/lernpfad">‹ Zum Lernpfad</a></p>' : plannedIds ? '<p><a class="link" href="#/lernplan">‹ Zum Lernplan</a></p>' : ""}${header()}
      <div class="practice">
        <div class="practice__bar"><span class="progress"><span style="width:${list.length ? (100 * i) / list.length : 100}%"></span></span>
          <span class="muted small">${Math.min(i + 1, list.length)} / ${list.length} · insgesamt ${done}/${pool.length} gekonnt</span></div>
        ${a ? aufgabeHTML(a, { nr: i + 1 }) + `
          <div class="practice__actions">
            ${a.hilfe ? `<button class="btn btn--ghost" id="hint">💡 Tipp</button>` : ""}
            <button class="btn btn--ghost" id="skip">Überspringen</button>
            <button class="btn" id="check">${a.typ === "offen" ? "Lösung zeigen" : "Prüfen"}</button>
          </div>
          ${a.hilfe ? `<div class="box box--tipp" id="hint-box" hidden>${fmt(a.hilfe)}</div>` : ""}` : `
          <div class="empty card">
            <h2>${list.length ? "Fertig! 🎉" : "Keine Aufgaben"}</h2>
            ${list.length ? `<p>${fmtNum(score.p)} von ${fmtNum(score.max)} Punkten in dieser Runde.</p>` : `<p>${mode === "offen" ? "Du kannst schon alle Aufgaben. Stark!" : ""}</p>`}
            <div class="row"><button class="btn" id="restart">${icon("refresh")} Nochmal</button>
            <a class="btn btn--ghost" href="#/t/${topic.id}/pruefung">Zur Testprüfung</a></div>
          </div>`}
      </div>`;
    $("#lz-filter").addEventListener("change", (e) => { location.hash = `#/t/${topic.id}/ueben${e.target.value ? "/" + encodeURIComponent(e.target.value) : ""}`; });
    $$("[data-mode]", body).forEach((b) => b.addEventListener("click", () => { mode = b.dataset.mode; store.set("uebenModus", mode); list = pick(); i = 0; draw(); }));
    $("#restart")?.addEventListener("click", () => { list = pick(); i = 0; score = { p: 0, max: 0, n: 0 }; draw(); });
    if (!a) return;
    const el = $(".task", body);
    let usedHint = false;
    $("#hint")?.addEventListener("click", () => { usedHint = true; $("#hint-box").hidden = false; });
    $("#skip").addEventListener("click", () => { i++; draw(); });
    const fb = $(".task__fb", el);
    const record = (ok, method) => {
      prog.aufgaben[a.id] = recordLearningAttempt(prog.aufgaben[a.id], ok, method);
      setProgress(topic.id, prog);
    };
    const toNext = (btn) => {
      btn.textContent = i + 1 < list.length ? "Weiter" : "Abschliessen";
      btn.onclick = () => { i++; draw(); };
      $("#skip").hidden = true;
      btn.focus();
    };
    $("#check").addEventListener("click", function onCheck(e) {
      const btn = e.currentTarget;
      btn.removeEventListener("click", onCheck);
      if (a.typ === "offen") {
        lockTask(el);
        fb.hidden = false;
        fb.innerHTML = selfCheckHTML(a);
        btn.textContent = "Bewertung übernehmen";
        btn.onclick = () => {
          const p = selfPoints(fb);
          const max = maxPunkte(a);
          score.p += p; score.max += max;
          record(p >= max * 0.8, "self");
          $$("[data-crit]", fb).forEach((x) => (x.disabled = true));
          fb.insertAdjacentHTML("beforeend", `<div class="fb fb--${p >= max * 0.8 ? "good" : p > 0 ? "ok" : "bad"}"><strong>${fmtNum(p)} von ${fmtNum(max)} Punkten</strong></div>`);
          toNext(btn);
        };
        return;
      }
      const g = grade(a, el);
      score.p += g.punkte; score.max += g.max;
      record(g.ok, usedHint ? "hint" : "independent");
      lockTask(el);
      el.classList.add(g.ok ? "is-correct" : g.punkte > 0 ? "is-partial" : "is-wrong");
      fb.hidden = false;
      fb.innerHTML = feedbackHTML(a, g);
      toNext(btn);
    });
    // Enter in einem Eingabefeld = Prüfen
    $$("input[type=text]", el).forEach((inp) => inp.addEventListener("keydown", (e) => { if (e.key === "Enter") $("#check").click(); }));
  };
  draw();
}

/* ----- Testprüfung ----- */

let timerId = null;
const stopTimer = () => { if (timerId) clearInterval(timerId); timerId = null; };

function examMax(ex) { return ex.aufgaben.reduce((s, a) => s + maxPunkte(a), 0); }

function tabPruefung(topic, body, exId) {
  const ex = topic.pruefungen.find((e) => e.id === exId);
  if (!ex) return examOverview(topic, body);
  examRun(topic, ex, body);
}

function examOverview(topic, body) {
  const prog = getProgress(topic.id);
  body.innerHTML = `<div class="exam-list">${topic.pruefungen.map((ex) => {
    const hist = prog.pruefungen?.[ex.id] ?? [];
    const best = hist.reduce((m, r) => Math.max(m, r.note), 0);
    return `
      <article class="card exam-card">
        <div>
          <p class="eyebrow">${icon("exam")} Testprüfung</p>
          <h2>${esc(ex.titel)}</h2>
          ${ex.hinweis ? `<p class="muted">${fmt(ex.hinweis)}</p>` : ""}
          <ul class="facts">
            <li>${icon("clock")} Richtzeit ${ex.richtzeit} Min.</li>
            <li>${icon("target")} ${fmtNum(examMax(ex))} Punkte</li>
            <li>${icon("pencil")} ${ex.aufgaben.length} Aufgaben</li>
          </ul>
          ${hist.length ? `<p class="small">Bisher: ${hist.slice(-5).map((r) => `<span class="note note--${noteClass(r.note)}">${fmtNum(r.note)}</span>`).join(" ")} · Beste Note <strong>${fmtNum(best)}</strong></p>` : ""}
        </div>
        <div class="exam-card__actions">
          <a class="btn btn--big" href="#/t/${topic.id}/pruefung/${ex.id}">Prüfung starten</a>
          <button class="btn btn--ghost" data-print="${ex.id}">${icon("print")} Ausdrucken</button>
          <button class="btn btn--ghost" data-print-sol="${ex.id}">${icon("print")} Lösungen drucken</button>
        </div>
      </article>`;
  }).join("")}
  <p class="muted small">Tipp: Schreibe die Prüfung wie in der Schule – ohne Unterlagen, mit Uhr. Danach korrigierst du mit den Lösungen und erhältst eine Note (Note = 1 + 5 · Punkte / Maximum).</p></div>`;
  $$("[data-print]", body).forEach((b) => b.addEventListener("click", () => printExam(topic, topic.pruefungen.find((e) => e.id === b.dataset.print), false)));
  $$("[data-print-sol]", body).forEach((b) => b.addEventListener("click", () => printExam(topic, topic.pruefungen.find((e) => e.id === b.dataset.printSol), true)));
}

function examRun(topic, ex, body) {
  const max = examMax(ex);
  const start = Date.now();
  let submitted = false;
  body.innerHTML = `
    <div class="exam">
      <div class="exam__bar">
        <a class="link" href="#/t/${topic.id}/pruefung">${icon("back")} Abbrechen</a>
        <strong>${esc(ex.titel)}</strong>
        <span class="timer" id="timer">${icon("clock")} <span>0:00</span> / ${ex.richtzeit}:00</span>
      </div>
      ${ex.hinweis ? `<div class="box box--merke">${fmt(ex.hinweis)}</div>` : ""}
      ${ex.aufgaben.map((a, i) => `${a.abschnitt ? `<h3 class="exam__section">${esc(a.abschnitt)}</h3>` : ""}${aufgabeHTML(a, { nr: a.nr ?? i + 1 })}`).join("")}
      <div class="exam__submit card">
        <p>Fertig? Kontrolliere nochmals deine Antworten und alle Teilaufträge.</p>
        <button class="btn btn--big" id="submit">Prüfung abgeben</button>
      </div>
      <div id="result"></div>
    </div>`;
  const timer = $("#timer span");
  const tick = () => {
    const s = Math.floor((Date.now() - start) / 1000);
    timer.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    $("#timer").classList.toggle("is-over", s > ex.richtzeit * 60);
  };
  timerId = setInterval(tick, 1000);

  $("#submit").addEventListener("click", () => {
    if (submitted) return;
    const empty = ex.aufgaben.filter((a, i) => {
      const el = $$(".task", body)[i];
      return !$$("input:checked, input[type=text], select, textarea", el).some((x) => (x.type === "radio" || x.type === "checkbox" ? x.checked : x.value.trim()));
    }).length;
    if (empty && !confirm(`${empty} Aufgabe(n) sind noch leer. Trotzdem abgeben?`)) return;
    submitted = true;
    stopTimer();
    const minutes = Math.round((Date.now() - start) / 60000);
    const els = $$(".task", body);
    const results = ex.aufgaben.map((a, i) => {
      const el = els[i];
      const g = grade(a, el);
      lockTask(el);
      const fb = $(".task__fb", el);
      fb.hidden = false;
      if (a.typ === "offen") {
        fb.innerHTML = selfCheckHTML(a);
      } else {
        fb.innerHTML = feedbackHTML(a, g);
        el.insertAdjacentHTML("afterbegin", `<span class="task__score task__score--${g.ok ? "good" : g.punkte > 0 ? "ok" : "bad"}">${fmtNum(g.punkte)}/${fmtNum(g.max)}</span>`);
      }
      return { a, g, el, fb };
    });
    $(".exam__submit", body).hidden = true;
    const runId = Date.now();
    const update = () => {
      const pts = results.reduce((s, r) => s + (r.a.typ === "offen" ? selfPoints(r.fb) : r.g.punkte), 0);
      const n = note(pts, max);
      const openCount = results.filter((r) => r.a.typ === "offen").length;
      $("#result").innerHTML = `
        <div class="result card">
          <div class="result__note note--${noteClass(n)}"><span>Note</span><strong>${fmtNum(n)}</strong></div>
          <div>
            <h2>${fmtNum(pts)} von ${fmtNum(max)} Punkten</h2>
            <p class="muted">Zeit: ${minutes} Min. (Richtzeit ${ex.richtzeit} Min.)${openCount ? ` · ${openCount} offene Aufgaben: hake bei jeder Aufgabe oben die erfüllten Kriterien an – die Note passt sich an.` : ""}</p>
            ${weakSpots(topic, results)}
            <div class="row">
              <a class="btn" href="#/t/${topic.id}/pruefung">Zur Übersicht</a>
              <button class="btn btn--ghost" id="retry">${icon("refresh")} Nochmal schreiben</button>
            </div>
          </div>
        </div>`;
      $("#retry").addEventListener("click", () => examRun(topic, ex, body));
      const prog = getProgress(topic.id);
      prog.pruefungen ??= {};
      const hist = (prog.pruefungen[ex.id] ??= []);
      const rec = { id: runId, punkte: pts, max, note: round1(n), min: minutes };
      const at = hist.findIndex((r) => r.id === runId);
      if (at >= 0) hist[at] = rec; else hist.push(rec);
      setProgress(topic.id, prog);
    };
    body.addEventListener("change", (e) => { if (e.target.matches("[data-crit]")) update(); });
    update();
    $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

function weakSpots(topic, results) {
  const miss = new Map();
  for (const r of results) {
    const frac = r.a.typ === "offen" ? selfPoints(r.fb) / maxPunkte(r.a) : r.g.frac;
    if (frac < 0.75) for (const lz of lzList(r.a)) miss.set(lz, (miss.get(lz) ?? 0) + 1);
  }
  if (!miss.size) return `<p class="fb fb--good">Super – keine klaren Lücken!</p>`;
  const items = [...miss.keys()].map((id) => topic.lernziele.find((lz) => lz.id === id)).filter(Boolean);
  if (!items.length) return "";
  return `<div class="weak"><strong>Das solltest du nochmals anschauen:</strong><ul>${items.map((lz) => `<li><a class="link" href="#/t/${topic.id}/ueben/${encodeURIComponent(lz.id)}">Lernziel ${esc(lz.nr ?? lz.id)}: ${esc(lz.kurz ?? lz.text)}</a></li>`).join("")}</ul></div>`;
}

/* ----- Drucken ----- */

function printHTML(html) {
  const area = $("#print-area");
  area.innerHTML = html;
  document.body.classList.add("is-printing");
  const done = () => { document.body.classList.remove("is-printing"); area.innerHTML = ""; window.removeEventListener("afterprint", done); };
  window.addEventListener("afterprint", done);
  // Bilder laden lassen, dann drucken
  const imgs = $$("img", area).filter((i) => !i.complete);
  Promise.all(imgs.map((i) => new Promise((r) => { i.onload = i.onerror = r; }))).then(() => window.print());
}

function printTask(a, nr, withSol) {
  const pts = maxPunkte(a);
  let body = "";
  if (!withSol) {
    switch (a.typ) {
      case "mc": body = `<ul class="p-opts">${a.optionen.map((o) => `<li>☐ ${fmt(o)}</li>`).join("")}</ul>`; break;
      case "zahl": body = `<div class="p-lines" style="--n:${a.zeilen ?? 3}"></div>`; break;
      case "luecke": body = `<p>${esc(a.text).replace(/\{\{\d+\}\}/g, "<span class='p-gap'></span>").replace(/\n/g, "<br>")}</p>`; break;
      case "zuordnen": body = `<table class="p-match">${a.paare.map((p) => `<tr><td>${fmt(p[0])}</td><td class="p-blank"></td></tr>`).join("")}</table>${a.woerterDruck !== false ? `<p class="small">Auswahl: ${shuffle([...new Set([...a.paare.map((p) => p[1]), ...(a.ablenker ?? [])])]).map(esc).join(" · ")}</p>` : ""}`; break;
      case "reihenfolge": body = `<ul class="p-opts">${shuffle(a.items).map((t) => `<li>___ ${fmt(t)}</li>`).join("")}</ul>`; break;
      case "offen": body = a.skizze ? `<div class="p-box" style="--h:${a.druckHoehe ?? 6}cm"></div>` : `<div class="p-lines" style="--n:${a.zeilen ?? 4}"></div>`; break;
    }
  } else {
    body = a.typ === "offen"
      ? `${musterHTML(a)}${a.kriterien?.length ? `<ul class="small">${a.kriterien.map((k) => `<li>${fmt(k.text)} (${fmtNum(k.punkte)} P)</li>`).join("")}</ul>` : ""}`
      : `<div class="muster"><strong>Lösung:</strong> ${fmt(loesungText(a))}${a.erklaerung ? `<div class="small">${fmt(a.erklaerung)}</div>` : ""}</div>`;
  }
  return `<section class="p-task"><div class="p-task__head"><strong>${esc(nr)} ${a.titel ? fmt(a.titel) + " – " : ""}</strong>${fmt(a.frage)}<span class="p-pts">___ / ${fmtNum(pts)} P</span></div>
    ${a.bild ? `<img class="p-img" src="${esc(a.bild)}" alt="">` : ""}${a.svg ? `<div class="p-img">${a.svg}</div>` : ""}${body}</section>`;
}

function printExam(topic, ex, withSol) {
  printHTML(`
    <header class="p-head">
      <div><p class="small">${esc(subjectForTopic(topic).label)} · ${esc(topicLevelLabel(topic))} · ${withSol ? "LÖSUNGEN" : "TESTPRÜFUNG"}</p><h1>${esc(ex.titel)}</h1></div>
      ${withSol ? "" : `<div class="p-name">Name: ____________________<br>Datum: ____________<br>Punkte: _____ / ${fmtNum(examMax(ex))} · Note: _____</div>`}
    </header>
    <p class="small">Richtzeit: ${ex.richtzeit} Minuten · Total ${fmtNum(examMax(ex))} Punkte${ex.hinweis ? ` · ${fmt(ex.hinweis)}` : ""}</p>
    ${ex.aufgaben.map((a, i) => `${a.abschnitt ? `<h2 class="p-section">${esc(a.abschnitt)}</h2>` : ""}${printTask(a, a.nr ?? i + 1, withSol)}`).join("")}`);
}

/* ----- Material ----- */

// Native players fetch uploaded media only when the learner chooses to play it.
function topicMediaHTML(items = []) {
  const valid = items.filter(m => m?.titel && ["lesen", "audio", "video"].includes(m.typ) && typeof m.src === "string" && /^material\/[a-zA-Z0-9_./-]+$/.test(m.src) && !m.src.split("/").includes(".."));
  if (!valid.length) return "";
  return `<section class="topic-media"><h2>Ergänzende Lernmaterialien</h2>${valid.map(m => `<article class="card topic-media__item">
    <h3>${esc(m.titel)}</h3>${m.dauer ? `<p class="small muted">${m.typ === "audio" ? "Hörmaterial" : "Video"} · ${esc(m.dauer)}</p>` : ""}
    ${m.hinweis ? `<p>${fmt(m.hinweis)}</p>` : ""}
    ${m.korrekturen?.length ? `<div class="box box--achtung"><strong class="box__title">Vor dem Anschauen: fachliche Korrekturen</strong><ul>${m.korrekturen.map(k => `<li>${fmt(k)}</li>`).join("")}</ul></div>` : ""}
    ${m.typ === "lesen" ? `<a class="btn" href="${esc(m.src)}" target="_blank" rel="noopener">Lernleitfaden lesen oder drucken</a>` : m.typ === "audio" ? `<audio controls preload="none" aria-label="${esc(m.titel)}"><source src="${esc(m.src)}" type="audio/mp4">Dein Browser unterstützt die Audiowiedergabe nicht.</audio>` : `<details class="topic-media__video"><summary>Zusätzliches Video mit den Hinweisen anschauen</summary><video controls playsinline preload="none" aria-label="${esc(m.titel)}"><source src="${esc(m.src)}" type="video/mp4">Dein Browser unterstützt die Videowiedergabe nicht.</video></details>`}
    ${m.typ !== "lesen" ? `<p><a class="link" href="${esc(m.src)}" target="_blank" rel="noopener">${m.typ === "audio" ? "Audiodatei" : "Videodatei"} separat öffnen</a></p>` : ""}
  </article>`).join("")}</section>`;
}

function tabMaterial(topic, body) {
  body.innerHTML = `
    <div class="card">
      <h2>Unterlagen zu diesem Thema</h2>
      <p class="muted">Aus diesen Dateien wurden die Lerninhalte, Übungen und Prüfungen erstellt.</p>
      <ul class="files">${topic.quellen.map((q) => `<li><a class="file" href="${esc(q.datei)}" target="_blank" rel="noopener">${icon("file")}<span><strong>${esc(q.titel)}</strong><small>${esc(q.art ?? "")}${q.seiten ? ` · ${q.seiten} Seiten` : ""}</small></span></a></li>`).join("")}</ul>
    </div>
    ${topic.lernziele?.some(lz => lz.videos?.length) ? `<section class="card topic-media__videos"><h2>Deutschsprachige Erklärvideos</h2><p>Wähle zuerst das Video zum Lernziel. Decke danach die Erklärung zu und beschreibe den Zusammenhang selbst.</p>${topic.lernziele.filter(lz => lz.videos?.length).map(lz => `<h3>${esc(lz.nr ?? lz.id)}. ${esc(lz.kurz ?? lz.text)}</h3>${videoLinksHTML(lz.videos)}`).join("")}</section>` : ""}
    ${topicMediaHTML(topic.medien)}`;
}

async function renderMaterial(path, fach) {
  const selected = ["kanti", "bm"].includes(path) ? profileForPath(path) : profile();
  if (isSek2(selected)) { renderSek2Material(selected, fach); return; }
  document.title = "Material · Lernen";
  const repo = INDEX.repo;
  const p = profile();
  const folder = p ? `material/klasse-${p.klasse}${p.stufe ? "-" + p.stufe : ""}/` : "material/klasse-8-sek/";
  const prompt = `Ich habe neues Material hochgeladen: ${folder}<fach>/<thema>/\nBitte erstelle daraus Lerninhalt, Lernziele, Karteikarten, Übungen und eine Testprüfung für die App (siehe CLAUDE.md).`;
  await Promise.all(INDEX.themen.map((t) => loadTopic(t.id)));
  view.innerHTML = `
    <a class="back" href="#/">${icon("back")} Zurück</a>
    <header class="page-banner">${HERO_DECOR}<div class="page-banner__body"><p class="hero-banner__eyebrow">Material</p><h1>Material hochladen</h1><p class="hero-banner__lead">Aus deinen Unterlagen entstehen Lerninhalte, Karteikarten, Übungen und Testprüfungen. So geht's:</p></div></header>
    <ol class="howto">
      <li class="card">
        <span class="howto__n">1</span><h3>Dateien hochladen</h3>
        <p>PDFs, Fotos (JPG/PNG) oder Word-Dateien: Arbeitsblätter, Lernziele, Merkblätter, alte Prüfungen. Je mehr, desto besser – besonders die <strong>Lernziele</strong>.</p>
        <p>Ordner-Schema: <code>${esc(folder)}&lt;fach&gt;/&lt;thema&gt;/</code><br><span class="muted small">z. B. <code>material/klasse-8-sek/mathe/pythagoras/</code></span></p>
        <div class="row">
          <a class="btn" href="https://github.com/${esc(repo)}/upload/main/${esc(folder)}" target="_blank" rel="noopener">${icon("upload")} Auf GitHub hochladen</a>
          <span class="muted small">oder die Dateien direkt im Chat mit Claude anhängen.</span>
        </div>
      </li>
      <li class="card">
        <span class="howto__n">2</span><h3>Claude Bescheid geben</h3>
        <p>In Claude Code (Web oder App) mit diesem Repository:</p>
        <pre class="prompt" id="prompt">${esc(prompt)}</pre>
        <button class="btn btn--ghost" id="copy">${icon("copy")} Text kopieren</button>
      </li>
      <li class="card">
        <span class="howto__n">3</span><h3>Lernen</h3>
        <p>Nach dem Merge ist das neue Thema nach ca. einer Minute hier in der App – unter der passenden Klasse und dem Fach.</p>
      </li>
    </ol>
    <h2 class="page-sub">Bereits verarbeitetes Material</h2>
    ${INDEX.themen.filter((t) => t.status !== "geplant").map((t) => {
      const topic = topicCache.get(t.id);
      return `<div class="card mat-row" style="--h:${fachById(t.fach).hue}"><span class="tag-label">${icon(fachById(t.fach).icon ?? t.fach)} ${esc(fachById(t.fach).label)}</span> <a class="link" href="#/t/${t.id}"><strong>${esc(t.titel)}</strong></a> <span class="muted small">${esc(topicLevelLabel(t))}</span>
        <ul class="files files--compact">${topic.quellen.map((q) => `<li><a class="file" href="${esc(q.datei)}" target="_blank" rel="noopener">${icon("file")}<span>${esc(q.titel)}</span></a></li>`).join("")}</ul></div>`;
    }).join("")}`;
  $("#copy").addEventListener("click", async (e) => {
    try { await navigator.clipboard.writeText(prompt); e.currentTarget.textContent = "Kopiert ✓"; toast("Text kopiert", "good"); } catch { /* ignore */ }
  });
}

/* ---------- Start ---------- */

$("#skip-content")?.addEventListener("click",e=>{e.preventDefault();view.focus();view.scrollIntoView({block:"start"});});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.body.classList.contains("is-printing")) document.body.classList.remove("is-printing");
});

loadIndex().then(() => {
  // Themen der aktuellen Klasse vorladen, damit Fortschrittsbalken erscheinen
  const p = profile();
  const pre = p ? INDEX.themen.filter((t) => topicMatchesProfile(t, p)) : [];
  Promise.all(pre.map((t) => loadTopic(t.id))).finally(route);
});


