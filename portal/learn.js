(() => {
  const form = document.querySelector('#learn-search');
  const query = form.elements.q;
  const subject = form.elements.subject;
  const reset = document.querySelector('#learn-reset');
  const switches = Array.from(document.querySelectorAll('[data-stage-filter]'));
  const labels = new Map(switches.map(button => [button.dataset.stageFilter, button.textContent.trim()]));
  const results = document.querySelector('#apps');
  const heading = document.querySelector('#apps-title');
  const count = document.querySelector('#learn-count b');
  const empty = document.querySelector('#learn-empty');
  const quickStart = document.querySelector('#quick-start');
  const quickLink = quickStart.querySelector('.hero-launch');
  let stage = 'all';

  function normalize(text) {
    return text.normalize('NFKC').toLowerCase()
      .replace(/[ァ-ヶ]/g, character => String.fromCharCode(character.charCodeAt(0) - 0x60));
  }

  function createHelp(uses) {
    if (!uses) return null;
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    details.className = 'stage-help';
    summary.textContent = '学年ごとの使い方';
    uses.before(details);
    details.append(summary, uses);
    return details;
  }

  const cards = Array.from(document.querySelectorAll('[data-student-id]'), card => {
    const name = card.querySelector('h3').textContent;
    const link = card.querySelector('.card-actions .launch');
    const uses = card.querySelector('.student-uses');
    const stages = card.dataset.stages.split(' ');
    const notes = Array.from(card.querySelectorAll('[data-stage-note]'), element => ({
      element,
      stage: element.dataset.stageNote,
      target: element.querySelector('[data-stage-launch]'),
      text: normalize(element.textContent)
    }));
    return {
      card, name, link, stages, notes, uses, help: createHelp(uses),
      baseHref: link.getAttribute('href'),
      baseLabel: link.getAttribute('aria-label'),
      image: card.querySelector('.student-card-heading img').getAttribute('src'),
      subjects: card.dataset.subjects.split(' '),
      text: normalize([name, card.dataset.subjects, card.dataset.aliases, card.querySelector('.student-description').textContent].join(' '))
    };
  });

  function applyFilters() {
    const words = normalize(query.value.trim()).split(/\s+/).filter(Boolean);
    let first = null;
    let total = 0;
    switches.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.stageFilter === stage)));

    for (const item of cards) {
      const stageMatches = stage === 'all' || item.stages.includes(stage);
      const subjectMatches = !subject.value || item.subjects.includes(subject.value);
      const notes = stage === 'all' ? item.notes : item.notes.filter(note => note.stage === stage);
      const stageNames = stage === 'all' ? item.stages.map(key => labels.get(key)).join(' ') : labels.get(stage);
      const searchable = [item.text, stageNames, ...notes.map(note => note.text)].join(' ');
      const show = stageMatches && subjectMatches && words.every(word => searchable.includes(word));
      item.card.hidden = !show;
      if (!show) {
        item.card.querySelectorAll('video').forEach(video => { if (!video.paused) video.pause(); });
        continue;
      }
      for (const note of item.notes) {
        note.element.hidden = stage !== 'all' && stage !== note.stage;
        if (note.target) note.target.hidden = stage !== 'all';
      }
      if (item.uses) {
        const showSummary = stage === 'all';
        if (showSummary && item.uses.parentNode !== item.help) item.help.append(item.uses);
        if (!showSummary && item.uses.parentNode === item.help) item.help.after(item.uses);
        item.help.hidden = !showSummary;
        item.uses.hidden = !notes.length;
      }
      const target = stage !== 'all' && notes[0]?.target;
      item.link.setAttribute('href', target ? target.getAttribute('href') : item.baseHref);
      item.link.setAttribute('aria-label', target ? item.name + 'の' + labels.get(stage) + '向けアプリを開く' : item.baseLabel);
      if (!first) first = item;
      total++;
    }

    quickStart.hidden = !first;
    if (first && quickLink) {
      quickLink.dataset.launch = first.card.dataset.studentId;
      quickLink.setAttribute('href', first.link.getAttribute('href'));
      quickLink.setAttribute('aria-label', first.link.getAttribute('aria-label'));
      const icon = quickLink.querySelector('img');
      if (icon.getAttribute('src') !== first.image) icon.setAttribute('src', first.image);
      quickLink.querySelector('span').textContent = first.name;
    }
    heading.textContent = stage === 'all' ? '学習アプリ一覧' : labels.get(stage) + 'の学習アプリ';
    if (count.textContent !== String(total)) count.textContent = String(total);
    empty.hidden = total !== 0;
    reset.hidden = stage === 'all' && !subject.value && !query.value;
  }

  function restoreFilters() {
    const params = new URL(location.href).searchParams;
    const requestedStage = params.get('stage');
    stage = labels.has(requestedStage) ? requestedStage : 'all';
    const requestedSubject = params.get('subject');
    subject.value = Array.from(subject.options).some(option => option.value === requestedSubject) ? requestedSubject : '';
    query.value = params.get('q') || '';
    applyFilters();
  }

  function saveFilters(newEntry) {
    const url = new URL(location.href);
    for (const [key, value] of [['stage', stage === 'all' ? '' : stage], ['subject', subject.value], ['q', query.value.trim()]]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href === location.href) return;
    if (newEntry) history.pushState(null, '', url.href);
    else history.replaceState(null, '', url.href);
  }

  switches.forEach(button => button.addEventListener('click', () => {
    stage = button.dataset.stageFilter;
    applyFilters();
    saveFilters(true);
  }));
  subject.addEventListener('change', () => {
    applyFilters();
    saveFilters(true);
  });
  function searchAsYouType(event) {
    if (event.isComposing) return;
    applyFilters();
    saveFilters(false);
  }
  query.addEventListener('input', searchAsYouType);
  query.addEventListener('compositionend', searchAsYouType);
  form.addEventListener('submit', event => {
    event.preventDefault();
    applyFilters();
    saveFilters(false);
    results.focus();
    results.scrollIntoView({ block: 'start' });
  });
  reset.addEventListener('click', () => {
    form.reset();
    stage = 'all';
    applyFilters();
    saveFilters(true);
    query.focus();
  });
  window.addEventListener('popstate', restoreFilters);
  window.addEventListener('pageshow', restoreFilters);
  restoreFilters();
  document.documentElement.classList.add('js');
})();
