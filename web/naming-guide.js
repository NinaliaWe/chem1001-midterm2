/* English naming tutorial. Independent self-checks; no remote requests. */
(() => {
  'use strict';
  const normalize = value => String(value ?? '').trim().toLowerCase()
    .replace(/[‐‑‒–—−]/g, '-').replace(/\s+/g, ' ')
    .replace(/\s*,\s*/g, ',').replace(/\s*-\s*/g, '-');
  function grade(question, value) {
    if (question.answers) return question.answers.some(answer => normalize(answer) === normalize(value));
    return String(question.answer) === String(value);
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { normalize, grade };
  if (typeof document === 'undefined') return;
  const questions = JSON.parse(document.getElementById('naming-data').textContent);
  const byId = Object.fromEntries(questions.map(q => [q.id, q]));
  const key = 'chemistry-studio-naming-guide-20261208';
  let state = { version: 1, answers: {}, checked: {} };
  function store() {
    try { localStorage.setItem(key, JSON.stringify(state)); }
    catch { document.getElementById('guide-score').textContent += ' · 本页输入暂时无法保存，请保持页面打开。'; }
  }
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved?.version === 1) {
      for (const q of questions) {
        const value = saved.answers?.[q.id];
        if (typeof value === 'string' && value.length <= 160) state.answers[q.id] = value;
        if (saved.checked?.[q.id] === true && value != null) state.checked[q.id] = true;
      }
    }
  } catch { /* A damaged tutorial record never affects the main study bank. */ }
  function summary() {
    const checked = questions.filter(q => state.checked[q.id]);
    const right = checked.filter(q => grade(q, state.answers[q.id])).length;
    document.getElementById('guide-score').textContent = `已检查 ${checked.length} / ${questions.length} 题 · 当前正确 ${right} / ${questions.length}`;
  }
  function feedback(q) {
    const output = document.getElementById('result-' + q.id);
    if (!state.checked[q.id]) { output.textContent = ''; output.className = 'guide-result'; return; }
    const right = grade(q, state.answers[q.id]);
    output.className = 'guide-result ' + (right ? 'correct' : 'incorrect');
    output.textContent = right ? '正确。' + q.why : '再想一步：' + q.hint + ' 需要时展开下面的答案与拆解。';
  }
  function readAnswer(form) {
    const q = byId[form.dataset.question];
    if (q.answers) return form.querySelector('input[type=text]').value;
    return form.querySelector('input[type=radio]:checked')?.value ?? '';
  }
  for (const q of questions) {
    const form = document.querySelector(`form[data-question="${q.id}"]`);
    if (q.answers) form.querySelector('input[type=text]').value = state.answers[q.id] || '';
    else for (const input of form.querySelectorAll('input[type=radio]')) input.checked = input.value === state.answers[q.id];
    feedback(q);
  }
  document.addEventListener('input', event => {
    const form = event.target.closest('form[data-question]');
    if (!form) return;
    const id = form.dataset.question;
    state.answers[id] = readAnswer(form);
    delete state.checked[id];
    feedback(byId[id]);summary();store();
  });
  document.addEventListener('submit', event => {
    const form = event.target.closest('form[data-question]');
    if (!form) return;
    event.preventDefault();
    const q = byId[form.dataset.question], value = readAnswer(form);
    if (!value.trim()) {
      const result = document.getElementById('result-' + q.id);
      result.className = 'guide-result incorrect';
      result.textContent = q.answers ? '先写一个英文名称，再检查。' : '先选择一个结构，再检查。';
      return;
    }
    state.answers[q.id] = value;state.checked[q.id] = true;
    feedback(q);summary();store();
  });
  document.getElementById('guide-reset').addEventListener('click', () => {
    if (!window.confirm('清空这20题文字自测的输入和检查记录？网站原有错题、笔记和模拟记录不受影响。')) return;
    state = { version: 1, answers: {}, checked: {} };
    for (const form of document.querySelectorAll('form[data-question]')) form.reset();
    for (const q of questions) feedback(q);
    summary();store();
  });
  summary();
})();
