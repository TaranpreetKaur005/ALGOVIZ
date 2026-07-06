/* ===== COMPARATOR ENGINE ===== */
window.Comparator = (function () {

  const ALGO_COLORS = ['#4f9cff', '#34d963', '#ff79a3', '#c084fc', '#f5a623', '#2dd4bf'];

  function parseInput(str) {
    return str.split(/[\s,]+/).map(Number).filter(n => !isNaN(n) && String(n) !== '');
  }

  function getAlgosForCategory(cat) {
    const maps = {
      sorting: SortingAlgorithms.metadata,
      searching: SearchingAlgorithms.metadata,
      dp: DPAlgorithms.metadata,
      greedy: GreedyAlgorithms.metadata
    };
    return Object.entries(maps[cat] || {}).map(([k, v]) => ({ id: k, name: v.name }));
  }

  function renderAlgoSelect(cat) {
    const container = document.getElementById('comp-algo-select');
    if (!container) return;
    const algos = getAlgosForCategory(cat);
    container.innerHTML = algos.map((a, i) => `
      <div class="comp-algo-item" data-id="${a.id}">
        <input type="checkbox" id="comp-chk-${a.id}" value="${a.id}" />
        <label for="comp-chk-${a.id}" style="color:${ALGO_COLORS[i % ALGO_COLORS.length]}">${a.name}</label>
      </div>
    `).join('');

    container.querySelectorAll('.comp-algo-item').forEach(item => {
      item.addEventListener('click', e => {
        if (e.target.tagName === 'INPUT') return;
        const chk = item.querySelector('input');
        chk.checked = !chk.checked;
        item.classList.toggle('selected', chk.checked);
      });
      item.querySelector('input').addEventListener('change', e => {
        item.classList.toggle('selected', e.target.checked);
      });
    });
  }

  function getSelectedAlgos() {
    return [...document.querySelectorAll('#comp-algo-select input:checked')].map(i => i.value);
  }

  function runComparison() {
    const cat = document.getElementById('comp-category').value;
    const selected = getSelectedAlgos();
    const errEl = document.getElementById('comp-error');

    if (selected.length < 2) {
      errEl.textContent = 'Select at least 2 algorithms to compare.';
      errEl.classList.remove('hidden');
      return;
    }
    errEl.classList.add('hidden');

    const inputStr = document.getElementById('comp-input').value.trim();
    const arr = parseInput(inputStr);
    if (arr.length < 2 && cat !== 'greedy') {
      errEl.textContent = 'Enter at least 2 numbers in the input array.';
      errEl.classList.remove('hidden');
      return;
    }

    const container = document.getElementById('comp-results');
    container.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;min-height:200px;gap:14px;flex-direction:column;">
      <div class="spinner"></div><div style="color:var(--text2);font-size:14px">Running comparison...</div>
    </div>`;

    setTimeout(() => {
      const results = [];
      selected.forEach((algoId, idx) => {
        let res = null;
        try {
          if (cat === 'sorting') {
            res = SortingAlgorithms.run(algoId, [...arr]);
            if (res) {
              const last = res.steps[res.steps.length - 1];
              results.push({
                id: algoId, name: res.meta.name,
                color: ALGO_COLORS[idx % ALGO_COLORS.length],
                time: res.time,
                comparisons: last.comparisons || 0,
                swaps: last.swaps || 0,
                steps: res.steps.length,
                output: (res.result || []).slice(0, 12).join(', ') + (res.result.length > 12 ? '...' : ''),
                meta: res.meta
              });
            }
          } else if (cat === 'searching') {
            const target = arr[Math.floor(arr.length / 2)];
            res = SearchingAlgorithms.run(algoId, [...arr], target);
            if (res) {
              results.push({
                id: algoId, name: res.meta.name,
                color: ALGO_COLORS[idx % ALGO_COLORS.length],
                time: res.time,
                comparisons: res.comparisons || 0,
                swaps: 0,
                steps: res.steps.length,
                output: res.result === -1 ? '✗ Not found' : `✓ Found at index ${res.result}`,
                meta: res.meta
              });
            }
          } else if (cat === 'dp') {
            res = DPAlgorithms.run(algoId, { arr });
            if (res) {
              results.push({
                id: algoId, name: res.meta.name,
                color: ALGO_COLORS[idx % ALGO_COLORS.length],
                time: res.time,
                comparisons: res.iterations || 0,
                swaps: 0,
                steps: res.steps.length,
                output: String(res.result),
                meta: res.meta
              });
            }
          } else if (cat === 'greedy') {
            res = GreedyAlgorithms.run(algoId, {});
            if (res) {
              results.push({
                id: algoId, name: res.meta.name,
                color: ALGO_COLORS[idx % ALGO_COLORS.length],
                time: res.time,
                comparisons: res.iterations || 0,
                swaps: 0,
                steps: res.steps.length,
                output: String(res.result),
                meta: res.meta
              });
            }
          }
        } catch (e) {
          console.warn('Error running', algoId, e);
        }
      });

      renderResults(results, cat, arr.length);
    }, 100);
  }

  function renderResults(results, cat, inputSize) {
    const container = document.getElementById('comp-results');
    if (!results.length) {
      container.innerHTML = '<p style="color:var(--text3);padding:24px;">No results to display.</p>';
      return;
    }

    const maxTime = Math.max(...results.map(r => r.time), 0.001);
    const maxComp = Math.max(...results.map(r => r.comparisons), 1);
    const maxSwaps = Math.max(...results.map(r => r.swaps), 1);
    const maxSteps = Math.max(...results.map(r => r.steps), 1);
    const fastestIdx = results.reduce((mi, r, i) => r.time < results[mi].time ? i : mi, 0);
    const fewestIdx = results.reduce((mi, r, i) => r.comparisons < results[mi].comparisons ? i : mi, 0);

    const html = `
    <div class="comp-dashboard fade-in">
      <div class="comp-dashboard-header">
        <div class="comp-dashboard-title">📊 Comparison Results</div>
        <div class="comp-dashboard-sub">${results.length} algorithms · ${cat} category · ${inputSize > 0 ? inputSize + ' elements' : 'default input'}</div>
      </div>

      <!-- Summary Cards -->
      <div class="comp-summary-cards">
        ${results.map((r, i) => `
          <div class="comp-summary-card" style="border-top:3px solid ${r.color}">
            <div class="algo-name">
              ${r.name}
              ${i === fastestIdx ? '<span class="winner-badge">🏆 Fastest</span>' : ''}
              ${i === fewestIdx && fewestIdx !== fastestIdx ? '<span class="winner-badge" style="background:rgba(79,156,255,0.1);color:var(--accent);border-color:rgba(79,156,255,0.25);">⚡ Fewest Ops</span>' : ''}
            </div>
            <div class="metric-row"><span class="metric-label">Exec Time</span><span class="metric-value ${i === fastestIdx ? 'best' : ''}">${r.time.toFixed(3)}ms</span></div>
            <div class="metric-row"><span class="metric-label">Comparisons</span><span class="metric-value ${i === fewestIdx ? 'best' : ''}">${r.comparisons}</span></div>
            ${r.swaps > 0 ? `<div class="metric-row"><span class="metric-label">Swaps</span><span class="metric-value">${r.swaps}</span></div>` : ''}
            <div class="metric-row"><span class="metric-label">Total Steps</span><span class="metric-value">${r.steps}</span></div>
            <div class="metric-row"><span class="metric-label">Best Case</span><span class="metric-value">${r.meta.timeComplexity.best}</span></div>
            <div class="metric-row"><span class="metric-label">Worst Case</span><span class="metric-value worst">${r.meta.timeComplexity.worst}</span></div>
            <div class="metric-row"><span class="metric-label">Space</span><span class="metric-value">${r.meta.spaceComplexity}</span></div>
          </div>
        `).join('')}
      </div>

      <!-- Execution Time Chart -->
      <div class="comp-bar-chart">
        <div class="comp-bar-chart-title">⏱ Execution Time</div>
        ${results.map((r, i) => `
          <div class="comp-bar-row">
            <span class="comp-bar-label">${r.name}</span>
            <div class="comp-bar-track">
              <div class="comp-bar-fill" style="width:${Math.max(6, (r.time / maxTime) * 100)}%;background:${r.color}">
                ${r.time.toFixed(3)}ms
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Comparisons Chart -->
      <div class="comp-bar-chart">
        <div class="comp-bar-chart-title">🔢 Number of Comparisons / Iterations</div>
        ${results.map((r, i) => `
          <div class="comp-bar-row">
            <span class="comp-bar-label">${r.name}</span>
            <div class="comp-bar-track">
              <div class="comp-bar-fill" style="width:${Math.max(6, (r.comparisons / maxComp) * 100)}%;background:${r.color}">
                ${r.comparisons}
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      ${results.some(r => r.swaps > 0) ? `
      <!-- Swaps Chart -->
      <div class="comp-bar-chart">
        <div class="comp-bar-chart-title">🔄 Number of Swaps</div>
        ${results.map((r, i) => `
          <div class="comp-bar-row">
            <span class="comp-bar-label">${r.name}</span>
            <div class="comp-bar-track">
              <div class="comp-bar-fill" style="width:${Math.max(6, (r.swaps / maxSwaps) * 100)}%;background:${r.color}">
                ${r.swaps}
              </div>
            </div>
          </div>
        `).join('')}
      </div>` : ''}

      <!-- Total Steps Chart -->
      <div class="comp-bar-chart">
        <div class="comp-bar-chart-title">📋 Total Animation Steps</div>
        ${results.map((r, i) => `
          <div class="comp-bar-row">
            <span class="comp-bar-label">${r.name}</span>
            <div class="comp-bar-track">
              <div class="comp-bar-fill" style="width:${Math.max(6, (r.steps / maxSteps) * 100)}%;background:${r.color};opacity:0.85">
                ${r.steps}
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Output Comparison -->
      <div class="comp-output-section">
        <div class="comp-output-title">📤 Output Results</div>
        <div class="comp-output-grid">
          ${results.map(r => `
            <div class="comp-output-item">
              <div class="comp-output-algo" style="color:${r.color}">${r.name}</div>
              <div class="comp-output-val">${r.output}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Complexity Table -->
      <div class="comp-table-wrap">
        <div class="comp-table-title">📊 Full Complexity Analysis</div>
        <div style="overflow-x:auto">
          <table class="comp-table">
            <thead>
              <tr>
                <th>Metric</th>
                ${results.map(r => `<th style="color:${r.color}">${r.name}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Best Case</td>
                ${results.map(r => `<td class="cell-best">${r.meta.timeComplexity.best}</td>`).join('')}
              </tr>
              <tr>
                <td>Average Case</td>
                ${results.map(r => `<td class="cell-mid">${r.meta.timeComplexity.average}</td>`).join('')}
              </tr>
              <tr>
                <td>Worst Case</td>
                ${results.map(r => `<td class="cell-worst">${r.meta.timeComplexity.worst}</td>`).join('')}
              </tr>
              <tr>
                <td>Space</td>
                ${results.map(r => `<td>${r.meta.spaceComplexity}</td>`).join('')}
              </tr>
              <tr>
                <td>Exec Time</td>
                ${results.map((r, i) => `<td class="${i === fastestIdx ? 'cell-best' : ''}">${r.time.toFixed(3)}ms${i === fastestIdx ? ' 🏆' : ''}</td>`).join('')}
              </tr>
              <tr>
                <td>Comparisons</td>
                ${results.map((r, i) => `<td class="${i === fewestIdx ? 'cell-best' : ''}">${r.comparisons}</td>`).join('')}
              </tr>
              ${results.some(r => r.swaps > 0) ? `
              <tr>
                <td>Swaps</td>
                ${results.map(r => `<td>${r.swaps}</td>`).join('')}
              </tr>` : ''}
              <tr>
                <td>Steps</td>
                ${results.map(r => `<td>${r.steps}</td>`).join('')}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Stable? -->
      ${cat === 'sorting' ? `
      <div class="comp-table-wrap">
        <div class="comp-table-title">🏷️ Properties</div>
        <div style="overflow-x:auto">
          <table class="comp-table">
            <thead><tr><th>Property</th>${results.map(r => `<th style="color:${r.color}">${r.name}</th>`).join('')}</tr></thead>
            <tbody>
              <tr><td>Stable</td>${results.map(r => `<td>${r.meta.stable ? '<span style="color:var(--green)">✓ Yes</span>' : '<span style="color:var(--red)">✗ No</span>'}</td>`).join('')}</tr>
              <tr><td>In-Place</td>${results.map(r => `<td>${r.meta.spaceComplexity === 'O(1)' ? '<span style="color:var(--green)">✓ Yes</span>' : '<span style="color:var(--orange)">— No</span>'}</td>`).join('')}</tr>
            </tbody>
          </table>
        </div>
      </div>` : ''}

      <!-- Legend -->
      <div class="color-legend">
        ${results.map(r => `<div class="legend-item"><div class="legend-dot" style="background:${r.color}"></div>${r.name}</div>`).join('')}
      </div>
    </div>`;

    container.innerHTML = html;
  }

  function init() {
    const catSel = document.getElementById('comp-category');
    if (catSel) {
      renderAlgoSelect(catSel.value);
      catSel.addEventListener('change', () => renderAlgoSelect(catSel.value));
    }

    document.getElementById('btn-compare')?.addEventListener('click', runComparison);

    document.getElementById('comp-random')?.addEventListener('click', () => {
      const arr = Array.from({ length: 20 }, () => Math.floor(Math.random() * 100) + 1);
      const el = document.getElementById('comp-input');
      if (el) el.value = arr.join(', ');
    });

    document.getElementById('comp-random-large')?.addEventListener('click', () => {
      const arr = Array.from({ length: 100 }, () => Math.floor(Math.random() * 1000) + 1);
      const el = document.getElementById('comp-input');
      if (el) el.value = arr.join(', ');
    });
  }

  return { init, renderAlgoSelect };
})();
