/* Klassenübergreifende Rechentricks mit erklärten Grenzen und Mini-Training. */
export function readMathNumber(raw) {
  const value = String(raw).trim().replace(',', '.');
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) && Number.isFinite(Number(value)) ? Number(value) : null;
}

export function percentSwap(a, b) {
  if (![a, b].every(Number.isFinite) || a < 0 || b < 0 || a > 1000 || b > 1000000) return null;
  return { a, b, result: a * b / 100 };
}

export async function renderMathTricks(root, { esc, fmt, store }) {
  const res = await fetch('content/mathe-tricks.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error('Die Mathe-Tricks konnten nicht geladen werden.');
  const data = await res.json();
  if (location.hash.split('/')[1] !== 'mathe-tricks') return;
  document.title = 'Mathe-Tricks · Lernen';
  const $ = s => root.querySelector(s);
  const saved = store.get('mathTricks', {});
  const progress = saved && typeof saved === 'object' && !Array.isArray(saved) ? { ...saved } : {};
  const nf = new Intl.NumberFormat('de-CH', { maximumFractionDigits: 8 });
  let category = 'Alle', level = 'Alle';
  root.innerHTML = `<a class="back" href="#/">‹ Zur Startseite</a>
    <header class="hero-banner"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Entdecken · verstehen · ausprobieren</p><h1>Mathe-Tricks</h1><p class="hero-banner__lead">Kleine Abkürzungen, die du erklären kannst. Fürs Kopfrechnen, für Brüche, für Prozente und für Zahlenmuster.</p></div></header>
    <section class="card lp-entry"><div><p class="eyebrow">Tägliches Training</p><h2>Math-Challenge</h2><p>Neue Aufgaben, drei Niveaus, freiwillige 5-Minuten-Runde und gezielte Wiederholung.</p></div><a class="btn" href="#/training/mathe-tricks">Training starten</a></section>
    <section class="card mt-lab" aria-labelledby="mt-lab-title"><p class="eyebrow">Interaktives Prozent-Labor</p><h2 id="mt-lab-title">Prozente dürfen die Plätze tauschen</h2>
      <p><strong>a % von b = b % von a.</strong> Nimm die Richtung, die sich leichter rechnen lässt.</p>
      <form id="mt-lab-form" class="row" novalidate><label>Prozentzahl<input id="mt-a" type="text" inputmode="decimal" value="8" autocomplete="off"></label><span aria-hidden="true">% von</span><label>Grundzahl<input id="mt-b" type="text" inputmode="decimal" value="50" autocomplete="off"></label><button class="btn" type="submit">Ausrechnen</button><button class="btn btn--ghost" type="button" id="mt-swap">Zahlen tauschen ⇄</button></form>
      <div id="mt-lab-result" role="status" aria-live="polite"></div>
      <p class="muted small">% bedeutet «von hundert». Beide Rechnungen sind a · b : 100. Deshalb funktioniert das Vertauschen. Eine Prozentzahl über 100 ist erlaubt und bedeutet mehr als das Ganze.</p>
    </section>
    <section class="home-section" aria-labelledby="mt-tricks-title"><div class="home-section__head"><h2 id="mt-tricks-title">Deine Trick-Sammlung</h2><span id="mt-progress" class="pill" role="status"></span></div><p class="muted">${esc(data.hinweis)} Start: Grundlagen · Aufbau: clevere Rechenwege · Knobel: Muster und Zusammenhänge.</p>
      <div class="row mt-filters"><label>Bereich<select id="mt-category">${['Alle', ...new Set(data.tricks.map(t => t.kategorie))].map(x => `<option>${esc(x)}</option>`).join('')}</select></label><label>Lernstand<select id="mt-level">${['Alle', 'Start', 'Aufbau', 'Knobel'].map(x => `<option>${x}</option>`).join('')}</select></label><span id="mt-count" class="muted small" role="status"></span></div><div id="mt-list" class="mt-list"></div>
    </section>`;
  const updateProgress = () => {
    const mastered = data.tricks.reduce((n, t) => n + t.aufgaben.filter((_, i) => progress[`${t.id}:${i}`] === true).length, 0);
    $('#mt-progress').textContent = `${mastered} / ${data.tricks.reduce((n, t) => n + t.aufgaben.length, 0)} selbst gelöst`;
    store.set('mathTricks', progress);
  };
  const drawLab = () => {
    const a = readMathNumber($('#mt-a').value), b = readMathNumber($('#mt-b').value);
    const state = a === null || b === null ? null : percentSwap(a, b);
    const out = $('#mt-lab-result');
    if (!state) {
      out.textContent = 'Gib zwei Zahlen ein: Prozentzahl von 0 bis 1000, Grundzahl von 0 bis 1’000’000. Komma und Punkt sind erlaubt.';
      return;
    }
    out.innerHTML = `<div class="mt-equation"><span>${nf.format(a)} % von ${nf.format(b)}</span><span aria-hidden="true">=</span><span>${nf.format(b)} % von ${nf.format(a)}</span><strong>= ${nf.format(state.result)}</strong></div><p>Rechenweg: ${nf.format(a)} · ${nf.format(b)} : 100 = ${nf.format(state.result)}.</p>`;
  };
  $('#mt-lab-form').addEventListener('submit', e => { e.preventDefault(); drawLab(); });
  $('#mt-swap').addEventListener('click', () => {
    const a = readMathNumber($('#mt-a').value), b = readMathNumber($('#mt-b').value);
    if (a === null || b === null || !percentSwap(a, b)) { drawLab(); return; }
    if (!percentSwap(b, a)) { $('#mt-lab-result').textContent = 'Zum Tauschen muss auch die zweite Zahl höchstens 1000 sein. Probiere zum Beispiel 8 und 50.'; return; }
    [$('#mt-a').value, $('#mt-b').value] = [$('#mt-b').value, $('#mt-a').value];
    drawLab();
  });
  // Auch geänderte Eingaben zeigen sofort eine passende Rechnung statt eines alten Resultats.
  for (const id of ['mt-a', 'mt-b']) $('#' + id).addEventListener('input', drawLab);
  drawLab();
  const drawList = () => {
    const list = data.tricks.filter(t => (category === 'Alle' || t.kategorie === category) && (level === 'Alle' || t.niveau === level));
    $('#mt-count').textContent = `${list.length} von ${data.tricks.length} Tricks`;
    $('#mt-list').innerHTML = list.length ? list.map(t => `<details class="card mt-trick" ${t.id === 'prozent-tauschen' ? 'open' : ''}><summary><span><span class="eyebrow">${esc(t.kategorie)} · ${esc(t.niveau)}</span><strong>${esc(t.titel)}</strong><span class="mt-rule">${esc(t.merksatz)}</span></span><span class="mt-toggle" aria-hidden="true">+</span></summary><div class="mt-content"><p class="mt-example">${esc(t.beispiel)}</p><ol>${t.schritte.map(s => `<li>${fmt(s)}</li>`).join('')}</ol><h3>Warum funktioniert das?</h3><p>${fmt(t.warum)}</p><p class="mt-caution"><strong>Darauf achtest du:</strong> ${fmt(t.achtung)}</p><section class="mt-practice" aria-label="Mini-Training: ${esc(t.titel)}" id="mt-practice-${esc(t.id)}"></section></div></details>`).join('') : '<p class="card">Für diese Auswahl gibt es keine Tricks. Wähle bei einem Filter «Alle».</p>';
    for (const trick of list) {
      const panel = $('#mt-practice-' + trick.id);
      let position = 0, revealed = false;
      const drawQuestion = () => {
        revealed = false;
        if (position >= trick.aufgaben.length) {
          const n = trick.aufgaben.filter((_, i) => progress[`${trick.id}:${i}`] === true).length;
          panel.innerHTML = `<h3>Runde geschafft!</h3><p>${n} von ${trick.aufgaben.length} Aufgaben selbst gelöst. Du kannst den Rechenweg oben nochmals anschauen.</p><button class="btn btn--ghost" type="button" data-restart>Nochmals üben</button>`;
          panel.querySelector('[data-restart]').addEventListener('click', () => {
            trick.aufgaben.forEach((_, i) => { delete progress[`${trick.id}:${i}`]; });
            updateProgress(); position = 0; drawQuestion(); panel.querySelector('input').focus();
          });
          return;
        }
        const task = trick.aufgaben[position];
        panel.innerHTML = `<h3>Jetzt du · ${position + 1} / ${trick.aufgaben.length}</h3><p>${esc(task.frage)}</p><form novalidate><label>Deine Antwort<input type="text" inputmode="decimal" autocomplete="off" aria-label="Deine Antwort: ${esc(task.frage)}"></label><div class="row"><button class="btn" type="submit">Prüfen</button><button class="btn btn--ghost" type="button" data-solution>Rechenweg zeigen</button><button class="btn btn--ghost" type="button" data-next hidden>${position + 1 === trick.aufgaben.length ? 'Runde abschliessen' : 'Nächste Aufgabe'}</button></div></form><p class="mt-feedback" role="status" aria-live="polite"></p>`;
        const form = panel.querySelector('form'), input = panel.querySelector('input'), feedback = panel.querySelector('[role="status"]');
        const finish = text => {
          revealed = true; feedback.textContent = text;
          form.querySelector('[type="submit"]').disabled = true;
          panel.querySelector('[data-solution]').disabled = true;
          input.disabled = true;
          panel.querySelector('[data-next]').hidden = false;
        };
        form.addEventListener('submit', e => {
          e.preventDefault(); if (revealed) return;
          const answer = readMathNumber(input.value);
          if (answer === null) { feedback.textContent = 'Gib zuerst eine Zahl ein. Komma und Punkt sind erlaubt.'; return; }
          if (Math.abs(answer - task.antwort) > 1e-9) { feedback.textContent = 'Noch nicht ganz. Nutze den Trick oben und versuche es nochmals.'; return; }
          progress[`${trick.id}:${position}`] = true; updateProgress();
          finish(`Richtig! ${task.weg}`);
        });
        panel.querySelector('[data-solution]').addEventListener('click', () => {
          if (!revealed) finish(`Zum Nachvollziehen: ${task.weg} Diese Lösung zählt nicht als selbst gelöst.`);
        });
        panel.querySelector('[data-next]').addEventListener('click', () => {
          if (!revealed) return;
          position++; drawQuestion(); panel.querySelector('input, button')?.focus();
        });
      };
      drawQuestion();
    }
  };
  $('#mt-category').addEventListener('change', e => { category = e.target.value; drawList(); });
  $('#mt-level').addEventListener('change', e => { level = e.target.value; drawList(); });
  updateProgress(); drawList();
}
