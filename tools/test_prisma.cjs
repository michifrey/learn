/* Integration checks for planned Prisma topics and the existing exercise engine. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const index = JSON.parse(fs.readFileSync(path.join(root, 'content/index.json'), 'utf8'));
const view = { innerHTML: '', addEventListener() {} };
const empty = { addEventListener() {}, querySelectorAll: () => [], classList: { remove() {}, contains() { return false; } } };
let fetches = 0;
const context = {
  document: {
    querySelector: (selector) => selector === '#view' ? view : empty,
    querySelectorAll: () => [], documentElement: { dataset: {} }, body: empty,
    addEventListener() {},
  },
  localStorage: { getItem: () => null, setItem() {} },
  window: { addEventListener() {} }, console, Math, setInterval, clearInterval,
  fetch: async (url) => {
    fetches++;
    const filename = path.resolve(root, url);
    assert(filename.startsWith(root + path.sep));
    const exists = fs.existsSync(filename);
    return { ok: exists, json: async () => JSON.parse(fs.readFileSync(filename, 'utf8')) };
  },
};
vm.createContext(context);
const app = fs.readFileSync(path.join(root, 'assets/app.js'), 'utf8').split('/* ---------- Start ---------- */')[0];
vm.runInContext(app + `\nthis.api = { loadTopic, renderTopic, renderHome, aufgabeHTML, grade, maxPunkte, selfCheckHTML, deck, videoLinksHTML,
  seed: (index, klasse) => { INDEX = index; store.set('profile', { klasse, stufe: 'sek' }); } };`, context);
const api = context.api;
const catalog = index.themen.filter((t) => t.prismaThema);
assert.equal(catalog.length, 21);
assert.equal(new Set(catalog.map((t) => t.prismaThema)).size, 21);
assert.deepEqual(catalog.filter((t) => t.klasse === 7).map((t) => t.prismaThema), [1, 2, 3, 4, 5, 6, 7]);
assert.deepEqual(catalog.filter((t) => t.klasse === 8).map((t) => t.prismaThema), [8, 9, 10, 11, 12, 13, 14, 15]);
assert.deepEqual(catalog.filter((t) => t.klasse === 9).map((t) => t.prismaThema), [16, 17, 18, 19, 20, 21]);

(async () => {
  api.seed(index, 7);
  for (const meta of catalog.filter((t) => t.status === 'geplant')) {
    const before = fetches;
    await api.renderTopic(meta.id, 'lernen');
    assert.equal(fetches, before, 'Planned topics must not fetch missing content');
    assert.match(view.innerHTML, /Dieses Thema ist vorgemerkt/);
    assert(!view.innerHTML.includes('role="tab"'), 'No unusable study tabs for planned content');
  }
  api.renderHome();
  assert.match(view.innerHTML, /0 Themen zum Lernen · 7 weitere geplant/);
  api.seed(index, 9); api.renderHome();
  assert.match(view.innerHTML, /0 Themen zum Lernen · 6 weitere geplant/);
  api.seed(index, 8); api.renderHome();
  assert(!view.innerHTML.includes('weitere geplant'));

  let automatic = 0; let open = 0;
  for (const meta of catalog.filter((t) => t.lernzielBasis === 'selbst-formuliert' || t.id === 'prisma-atombau-periodensystem')) {
    const topic = await api.loadTopic(meta.id);
    const schoolGoals = meta.id === 'prisma-atombau-periodensystem';
    assert.equal(topic.lernziele.length, schoolGoals ? 11 : 8);
    assert.equal(topic.lernen.length, schoolGoals ? 13 : 9);
    assert.equal(topic.uebungen.length, schoolGoals ? 41 : 24);
    assert.equal(api.deck(topic).length, schoolGoals ? 41 : 20);
    assert.equal(topic.pruefungen.length, schoolGoals ? 5 : 1);
    assert.equal((schoolGoals ? topic.pruefungen.find(p => p.id === "schulziele-test") : topic.pruefungen[0]).aufgaben.reduce((s, a) => s + a.punkte, 0), schoolGoals ? 33 : 32);
    await api.renderTopic(meta.id, 'lernen', schoolGoals ? 'schulziel-1' : 'lz-1');
    if (schoolGoals) {
      const cards = topic.karten.filter(c => c.id.startsWith('vertiefung-'));
      assert.equal(cards.length, 22);
      assert.equal(new Set(cards.map(c => c.id)).size, 22);
      assert.equal(new Set(cards.map(c => c.vorne)).size, 22);
      for (const lz of topic.lernziele) {
        assert.equal(cards.filter(c => c.lernziel === lz.id).length, 2);
      }
      for (const c of cards) {
        assert(c.vorne && c.hinten);
        assert(fs.existsSync(path.join(root, c.bildHinten)));
      }
      for (const [id, points, minutes, type] of [
        ['wissenstest-22', 22, 20, 'automatic'],
        ['anwendungstest-44', 44, 50, 'offen'],
        ['probepruefung-b-60', 60, 60, 'offen'],
      ]) {
        const added = topic.pruefungen.find(p => p.id === id);
        assert(added, id);
        assert.equal(added.aufgaben.length, 11);
        assert.equal(added.richtzeit, minutes);
        assert.equal(added.aufgaben.reduce((sum, a) => sum + a.punkte, 0), points);
        assert.deepEqual(Array.from(added.aufgaben, a => a.lernziel), Array.from(topic.lernziele, lz => lz.id));
        assert(added.aufgaben.every(a => type === 'automatic' ? a.typ !== 'offen' : a.typ === 'offen'));
        for (const a of added.aufgaben) {
          for (const file of [a.bild, a.loesungBild].filter(Boolean)) assert(fs.existsSync(path.join(root, file)));
        }
      }
      const quick = topic.pruefungen.find(p => p.id === 'wissenstest-22');
      assert.equal(quick.aufgaben[1].antwort, 23 - 11);
      assert.equal(quick.aufgaben[4].antwort, 0.25 * 24 + 0.75 * 26);
      const nitrogenTask = topic.pruefungen.find(p => p.id === 'anwendungstest-44').aufgaben[5];
      for (const file of [nitrogenTask.bild, nitrogenTask.loesungBild]) {
        const svg = fs.readFileSync(path.join(root, file), 'utf8');
        for (const [element, count] of [['H', 6], ['N', 2]]) {
          const labels = Array.from(svg.matchAll(new RegExp(`<text x="([0-9.]+)"[^>]*>${element}</text>`, 'g')));
          assert.equal(labels.filter(m => +m[1] < 285).length, count, `${element} atoms before`);
          assert.equal(labels.filter(m => +m[1] > 350).length, file === nitrogenTask.loesungBild ? count : 0, `${element} atoms after`);
        }
      }
      const exam = topic.pruefungen.find(p => p.id === 'test-60-beschriften');
      assert(exam);
      assert.equal(exam.richtzeit, 60);
      assert.equal(exam.aufgaben.length, 11);
      assert.equal(exam.aufgaben.reduce((s, a) => s + a.punkte, 0), 60);
      assert.deepEqual(Array.from(exam.aufgaben, a => a.lernziel), Array.from(topic.lernziele, lz => lz.id));
      assert.equal(exam.aufgaben.filter(a => a.bild).length, 5);
      for (const a of exam.aufgaben) {
        if (a.bild) {
          assert(fs.existsSync(path.join(root, a.bild)));
          assert(api.aufgabeHTML(a).includes(a.bild), 'Exam renders its blank diagram');
        }
        if (a.loesungBild) assert(fs.existsSync(path.join(root, a.loesungBild)));
      }
      assert(topic.quellen.some(q => q.url?.endsWith('Chemie_Uebungspruefung_11_Lernziele.pdf') || q.datei?.endsWith('Chemie_Uebungspruefung_11_Lernziele.pdf')));
      assert(!view.innerHTML.includes('Eigene Lernziele'));
      assert.match(empty.innerHTML, /Lernziel 1</, 'Show school numbering, not internal IDs');
      await api.renderTopic(meta.id, 'lernen');
      assert.match(empty.innerHTML, /Kapitel 1 von 14 · Lernziele/, 'First chapter always lists the goals');
      assert.match(empty.innerHTML, /lernen\/schulziel-1/, 'Goal overview links to its chapter');
      await api.renderTopic(meta.id, 'lernen', 'lernspick');
      assert.match(empty.innerHTML, /Kapitel 14 von 14 · Zusammenfassung/, 'Existing Lernspick serves as summary');
      for (const [i, lz] of topic.lernziele.entries()) {
        assert.equal(lz.nr, String(i + 1));
        assert(topic.lernen.some(k => k.id !== 'lernspick' && k.lernziele.includes(lz.id)));
        assert.equal(topic.uebungen.filter(a => a.lernziel === lz.id && a.id.startsWith('schulziel-')).length, 3);
        assert(topic.pruefungen[0].aufgaben.some(a => a.lernziel === lz.id));
        const card = api.deck(topic).find(c => c.id === `lz-${lz.id}`);
        assert.equal(card.bildHinten, lz.bild, 'Goal diagrams reach the flashcard answer');
        assert(fs.existsSync(path.join(root, card.bildHinten)));
        assert.equal(lz.videos.filter(v => !v.ergaenzung).length, 1, `One main video per goal: ${lz.nr}`);
        for (const video of lz.videos) {
          assert.equal(new URL(video.url).protocol, 'https:');
          assert(video.titel && video.anbieter && video.sprache === 'Deutsch');
        }
        await api.renderTopic(meta.id, 'lernen', `schulziel-${lz.nr}`);
        assert(empty.innerHTML.includes(lz.videos[0].url), 'Chapter exposes its own goal video');
      }
      await api.renderTopic(meta.id, 'ziele');
      assert.match(empty.innerHTML, /lernen\/schulziel-1/, 'Goal links must resolve by ID');
      assert.equal((empty.innerHTML.match(/aria-label="Erklärvideos"/g) || []).length, 11);
      for (const lz of topic.lernziele) assert(empty.innerHTML.includes(lz.videos[0].url));
      assert(!empty.innerHTML.includes('<iframe'), 'Videos remain external links');
      assert.equal(api.videoLinksHTML([{ titel: 'Unsafe', url: 'javascript:alert(1)' }]), '');
      const escapedVideo = api.videoLinksHTML([{ titel: '<img src=x onerror=alert(1)>', url: 'https://example.com/?a=1&b=2', anbieter: 'Test' }]);
      assert(escapedVideo.includes('&lt;img') && !escapedVideo.includes('<img'));
      assert(escapedVideo.includes('target="_blank"') && escapedVideo.includes('noopener noreferrer'));
      await api.renderTopic(meta.id, 'karten');
      assert.match(empty.innerHTML, /flashcard__diagram/);
      assert.match(empty.innerHTML, /Lernkarten als PDF/);
      assert.match(empty.innerHTML, /41 digitale Lernkarten/);
      assert.match(empty.innerHTML, /11 Schaubilder/);
    } else assert.match(view.innerHTML, /Eigene Lernziele/);
    for (const a of [...topic.uebungen, ...topic.pruefungen.flatMap(p => p.aufgaben)]) {
      assert(!api.aufgabeHTML(a).includes('undefined'), a.id);
      assert(api.maxPunkte(a) > 0);
      if (a.typ === 'offen') {
        assert.equal(a.kriterien.reduce((s, k) => s + k.punkte, 0), a.punkte);
        assert(api.selfCheckHTML(a).includes('Musterlösung')); open++; continue;
      }
      const cl = { toggle() {} }; let elements = [];
      if (a.typ === 'mc') elements = (Array.isArray(a.richtig) ? a.richtig : [a.richtig]).map((i) => ({ value: String(i) }));
      if (a.typ === 'luecke') elements = a.luecken.map((xs, i) => ({ dataset: { gap: String(i) }, value: xs[0], classList: cl }));
      if (a.typ === 'zuordnen') elements = a.paare.map((xs, i) => ({ dataset: { pair: String(i) }, value: xs[1], classList: cl }));
      if (a.typ === 'reihenfolge') elements = a.items.map((_, i) => ({ dataset: { ord: String(i) }, value: String(i), classList: cl }));
      const el = { querySelectorAll: () => elements, querySelector: () => ({ value: String(a.antwort) }) };
      assert.equal(api.grade(a, el).ok, true, `${meta.id}/${a.id}`);
      if (a.typ === 'mc' && !Array.isArray(a.richtig)) {
        const wrong = { querySelectorAll: () => [{ value: String((a.richtig + 1) % a.optionen.length) }] };
        assert.equal(api.grade(a, wrong).ok, false, 'Wrong MC choices must be rejected');
      }
      automatic++;
    }
  }
  assert.equal(automatic, 134); assert.equal(open, 154);
  console.log(`✓ 21 Prisma topics, 13 planned routes without missing requests, ${automatic} auto-graded and ${open} open tasks checked.`);
})().catch((error) => { console.error(error); process.exitCode = 1; });
