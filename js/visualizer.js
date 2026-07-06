/* ===== VISUALIZER ENGINE ===== */
window.Visualizer = (function () {

  let currentAlgo = null;
  let currentCategory = 'sorting';
  let steps = [];
  let stepIndex = 0;
  let animTimer = null;
  let isRunning = false;
  let totalSteps = 0;
  let logCount = 0;

  // ---- Speed ----
  function getDelay() {
    const s = parseInt(document.getElementById('speed-slider')?.value || 5);
    return Math.max(40, 1200 - s * 110);
  }

  // ---- Logging ----
  function log(msg, type) {
    const el = document.getElementById('step-log-content');
    if (!el || !msg) return;
    const div = document.createElement('div');
    div.className = 'log-entry' + (type ? ' ' + type : '');
    div.textContent = '› ' + msg;
    el.appendChild(div);
    el.scrollTop = el.scrollHeight;
    logCount++;
    const cnt = document.getElementById('log-count');
    if (cnt) cnt.textContent = logCount + ' steps';
  }
  function clearLog() {
    const el = document.getElementById('step-log-content');
    if (el) el.innerHTML = '';
    logCount = 0;
    const cnt = document.getElementById('log-count');
    if (cnt) cnt.textContent = '0 steps';
  }

  // ---- Progress ----
  function updateProgress() {
    const wrap = document.getElementById('step-progress-wrap');
    const fill = document.getElementById('progress-bar-fill');
    const lbl = document.getElementById('step-progress-label');
    if (!wrap || !fill) return;
    if (totalSteps > 0) {
      wrap.style.display = 'flex';
      const pct = Math.min(100, (stepIndex / totalSteps) * 100);
      fill.style.width = pct + '%';
      if (lbl) lbl.textContent = `Step ${stepIndex} / ${totalSteps}`;
    } else {
      wrap.style.display = 'none';
    }
  }

  // ---- Stats Update ----
  function updateStats(step) {
    const el = document.getElementById('viz-stats');
    if (!el) return;
    const badges = [];
    if (step.comparisons !== undefined) badges.push({ val: step.comparisons, lbl: 'Comparisons' });
    if (step.swaps !== undefined) badges.push({ val: step.swaps, lbl: 'Swaps' });
    if (step.iterations !== undefined) badges.push({ val: step.iterations, lbl: 'Iterations' });
    el.innerHTML = badges.map(b =>
      `<div class="stat-badge"><span class="stat-val">${b.val}</span><span class="stat-lbl">${b.lbl}</span></div>`
    ).join('');
  }

  // ---- Set Legend ----
  function setLegend(items) {
    const el = document.getElementById('viz-legend');
    if (!el) return;
    el.innerHTML = items.map(item =>
      `<div class="legend-item"><div class="legend-dot" style="background:${item.color}"></div>${item.label}</div>`
    ).join('');
  }

  // ============================================================
  // SORTING VISUALIZATION
  // ============================================================
  function renderSortingStep(step) {
    const wrap = document.getElementById('viz-canvas-wrap');
    wrap.innerHTML = '';
    const arr = step.array || [];
    if (!arr.length) return;
    const maxVal = Math.max(...arr, 1);
    const totalWidth = wrap.clientWidth || 700;
    const barCount = arr.length;
    const showLabels = barCount <= 30;

    const outer = document.createElement('div');
    outer.className = 'bar-viz-wrap';
    const barsArea = document.createElement('div');
    barsArea.className = 'bars-area';
    barsArea.style.paddingBottom = showLabels ? '22px' : '8px';

    arr.forEach((val, i) => {
      const bar = document.createElement('div');
      bar.className = 'bar-item';
      const heightPct = Math.max(2, (val / maxVal) * 100);
      bar.style.height = heightPct + '%';

      // Determine color class
      let cls = 'bar-default';
      if (step.sorted && step.sorted.includes(i)) cls = 'bar-sorted';
      else if (step.swapping && step.swapping.includes(i)) cls = 'bar-swapping';
      else if (step.comparing && step.comparing.includes(i)) cls = 'bar-comparing';
      else if (step.pivot && step.pivot.includes(i)) cls = 'bar-pivot';
      else if (step.minIdx === i) cls = 'bar-min';
      bar.classList.add(cls);

      if (showLabels) {
        const lbl = document.createElement('span');
        lbl.className = 'bar-val-label';
        lbl.textContent = val;
        bar.appendChild(lbl);
      }
      barsArea.appendChild(bar);
    });

    outer.appendChild(barsArea);
    wrap.appendChild(outer);

    setLegend([
      { color: '#2d4a6e', label: 'Default' },
      { color: '#f5a623', label: 'Comparing' },
      { color: '#ff79a3', label: 'Swapping' },
      { color: '#34d963', label: 'Sorted' },
      { color: '#c084fc', label: 'Pivot' }
    ]);
    updateStats(step);
    if (step.log) log(step.log, step.type);
  }

  // ============================================================
  // SEARCHING VISUALIZATION
  // ============================================================
  function renderSearchingStep(step) {
    const wrap = document.getElementById('viz-canvas-wrap');
    wrap.innerHTML = '';
    const arr = step.array || [];

    const outer = document.createElement('div');
    outer.className = 'search-array-wrap';

    // Info bar
    const infoBar = document.createElement('div');
    infoBar.className = 'search-info-bar';
    if (step.range && step.range.length === 2) {
      infoBar.innerHTML += `<div class="search-info-item">Low: <strong>${step.range[0]}</strong></div>`;
      infoBar.innerHTML += `<div class="search-info-item">High: <strong>${step.range[1]}</strong></div>`;
      if (step.range[0] !== undefined && step.range[1] !== undefined) {
        const mid = Math.floor((step.range[0] + step.range[1]) / 2);
        infoBar.innerHTML += `<div class="search-info-item">Mid: <strong>${mid}</strong></div>`;
      }
    }
    if (step.comparisons !== undefined) {
      infoBar.innerHTML += `<div class="search-info-item">Comparisons: <strong>${step.comparisons}</strong></div>`;
    }
    if (infoBar.innerHTML) outer.appendChild(infoBar);

    // Cells
    const cells = document.createElement('div');
    cells.className = 'search-cells';

    arr.forEach((val, i) => {
      const cellWrap = document.createElement('div');
      cellWrap.className = 'search-cell';

      let classes = '';
      if (step.found === i) classes = 'found';
      else if (step.notFound === i) classes = 'not-found';
      else if (step.current === i) classes = 'current';
      else if (step.mid === i) classes = 'mid-pointer';
      else if (step.range && step.range.length === 2 && i >= step.range[0] && i <= step.range[1]) classes = 'in-range';
      if (classes) cellWrap.classList.add(classes);

      const cellVal = document.createElement('div');
      cellVal.className = 'search-cell-val';
      cellVal.textContent = val;

      const cellIdx = document.createElement('div');
      cellIdx.className = 'search-cell-idx';
      cellIdx.textContent = i;

      cellWrap.appendChild(cellVal);
      cellWrap.appendChild(cellIdx);
      cells.appendChild(cellWrap);
    });
    outer.appendChild(cells);
    wrap.appendChild(outer);

    setLegend([
      { color: '#2d4a6e', label: 'Default' },
      { color: 'rgba(79,156,255,0.3)', label: 'Search Range' },
      { color: '#f5a623', label: 'Current' },
      { color: '#c084fc', label: 'Mid' },
      { color: '#34d963', label: 'Found' },
      { color: '#ff5a5a', label: 'Not Found' }
    ]);
    if (step.log) log(step.log, step.type);
  }

  // ============================================================
  // GRAPH VISUALIZATION
  // ============================================================
  function renderGraphStep(step, graph) {
    if (!graph) return;
    const wrap = document.getElementById('viz-canvas-wrap');
    wrap.innerHTML = '';
    wrap.style.flexDirection = 'column';

    const W = wrap.clientWidth || 700;
    const H = 320;

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', H);
    svg.className = 'graph-svg';

    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    // Arrow marker
    const marker = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
    marker.setAttribute('id', 'arrow');
    marker.setAttribute('markerWidth', '8'); marker.setAttribute('markerHeight', '6');
    marker.setAttribute('refX', '8'); marker.setAttribute('refY', '3');
    marker.setAttribute('orient', 'auto');
    const arrowPoly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    arrowPoly.setAttribute('points', '0 0, 8 3, 0 6');
    arrowPoly.setAttribute('fill', '#3a4a5e');
    marker.appendChild(arrowPoly);
    defs.appendChild(marker);
    svg.appendChild(defs);

    // Draw edges
    graph.edges.forEach(edge => {
      const from = graph.nodes[edge.from];
      const to = graph.nodes[edge.to];
      const x1 = (from.x / 100) * W;
      const y1 = (from.y / 100) * H;
      const x2 = (to.x / 100) * W;
      const y2 = (to.y / 100) * H;

      const inMST = step.mst && step.mst.some(e =>
        (e.from === edge.from && e.to === edge.to) || (e.from === edge.to && e.to === edge.from));
      const isCurrent = step.current && typeof step.current === 'object' &&
        ((step.current.from === edge.from && step.current.to === edge.to) ||
          (step.current.from === edge.to && step.current.to === edge.from));

      // Edge background glow for MST
      if (inMST) {
        const glow = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        glow.setAttribute('x1', x1); glow.setAttribute('y1', y1);
        glow.setAttribute('x2', x2); glow.setAttribute('y2', y2);
        glow.setAttribute('stroke', '#34d963'); glow.setAttribute('stroke-width', '6');
        glow.setAttribute('stroke-opacity', '0.15');
        svg.appendChild(glow);
      }

      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', x1); line.setAttribute('y1', y1);
      line.setAttribute('x2', x2); line.setAttribute('y2', y2);
      line.setAttribute('stroke', inMST ? '#34d963' : isCurrent ? '#f5a623' : '#1e2d42');
      line.setAttribute('stroke-width', inMST ? '3' : isCurrent ? '2.5' : '1.5');
      line.className = 'graph-edge-line';
      svg.appendChild(line);

      // Weight label
      const wx = (x1 + x2) / 2, wy = (y1 + y2) / 2;
      const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      bg.setAttribute('x', wx - 9); bg.setAttribute('y', wy - 10);
      bg.setAttribute('width', '18'); bg.setAttribute('height', '14');
      bg.setAttribute('rx', '3'); bg.setAttribute('fill', '#111827');
      svg.appendChild(bg);
      const wt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      wt.setAttribute('x', wx); wt.setAttribute('y', wy);
      wt.setAttribute('text-anchor', 'middle');
      wt.setAttribute('dominant-baseline', 'middle');
      wt.setAttribute('fill', '#5a7294');
      wt.setAttribute('font-size', '10');
      wt.className = 'graph-weight-text';
      wt.textContent = edge.weight;
      svg.appendChild(wt);
    });

    // Draw nodes
    graph.nodes.forEach(node => {
      const x = (node.x / 100) * W;
      const y = (node.y / 100) * H;
      const isVisited = step.visited && step.visited.includes(node.id);
      const isCurrent = step.current === node.id;
      const isInMST = step.inMST && step.inMST.includes(node.id);

      // Shadow
      const shadow = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      shadow.setAttribute('cx', x); shadow.setAttribute('cy', y + 2); shadow.setAttribute('r', '22');
      shadow.setAttribute('fill', 'rgba(0,0,0,0.3)');
      svg.appendChild(shadow);

      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', x); circle.setAttribute('cy', y); circle.setAttribute('r', '20');
      circle.setAttribute('fill',
        isCurrent ? 'rgba(245,166,35,0.2)' :
          (isInMST || isVisited) ? 'rgba(79,156,255,0.2)' : 'var(--bg3)');
      circle.setAttribute('stroke',
        isCurrent ? '#f5a623' :
          (isInMST || isVisited) ? '#4f9cff' : '#1e2d42');
      circle.setAttribute('stroke-width', isCurrent || isInMST || isVisited ? '2.5' : '1.5');
      circle.className = 'graph-node-circle';
      svg.appendChild(circle);

      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', x); text.setAttribute('y', y);
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('dominant-baseline', 'middle');
      text.setAttribute('fill',
        isCurrent ? '#f5a623' :
          (isInMST || isVisited) ? '#4f9cff' : '#9aafc7');
      text.setAttribute('font-size', '13');
      text.setAttribute('font-weight', '700');
      text.className = 'graph-node-text';
      text.textContent = node.label;
      svg.appendChild(text);
    });

    // Distance panel for Dijkstra
    if (step.dist) {
      const panel = document.createElement('div');
      panel.className = 'graph-info-panel';
      graph.nodes.forEach(node => {
        const d = step.dist[node.id];
        const item = document.createElement('div');
        item.className = 'graph-dist-item';
        item.innerHTML = `${node.label}: <span>${d === Infinity ? '∞' : d}</span>`;
        panel.appendChild(item);
      });
      wrap.appendChild(svg);
      wrap.appendChild(panel);
    } else {
      wrap.appendChild(svg);
    }

    setLegend([
      { color: '#1e2d42', label: 'Unvisited' },
      { color: '#4f9cff', label: 'Visited/In MST' },
      { color: '#f5a623', label: 'Current' },
      { color: '#34d963', label: 'MST Edge' }
    ]);
    if (step.log) log(step.log, step.type);
  }

  // ============================================================
  // DP VISUALIZATION
  // ============================================================
  function renderDPStep(step, algoName) {
    const wrap = document.getElementById('viz-canvas-wrap');
    wrap.innerHTML = '';

    if (algoName === 'fibonacci' || algoName === 'lis' || algoName === 'coinchange') {
      const dp = step.dp || step.table || [];
      const outer = document.createElement('div');
      outer.className = 'dp-viz-wrap';
      const row = document.createElement('div');
      row.className = 'dp-array-row';
      dp.forEach((val, i) => {
        const cell = document.createElement('div');
        cell.className = 'dp-cell';
        const isActive = step.current === i;
        const isComputed = (val !== 0 && val !== '∞' && val !== undefined && val !== null);
        if (isActive) cell.classList.add('active');
        else if (isComputed) cell.classList.add('computed');
        else if (val === '∞') cell.classList.add('inf');
        else cell.classList.add('zero');

        const idx = document.createElement('div');
        idx.className = 'dp-idx';
        idx.textContent = i;
        const valEl = document.createElement('div');
        valEl.className = 'dp-val';
        valEl.textContent = val;
        cell.appendChild(idx);
        cell.appendChild(valEl);
        row.appendChild(cell);
      });
      outer.appendChild(row);

      // Show input array if available (for LIS)
      if (step.array) {
        const sep = document.createElement('div');
        sep.style.cssText = 'font-size:10px;color:var(--text3);text-align:center;margin:8px 0 4px;text-transform:uppercase;letter-spacing:0.5px;';
        sep.textContent = 'Input Array';
        outer.appendChild(sep);
        const arrRow = document.createElement('div');
        arrRow.className = 'dp-array-row';
        step.array.forEach((val, i) => {
          const cell = document.createElement('div');
          cell.className = 'dp-cell';
          if (step.current === i) cell.classList.add('active');
          else if (step.comparing === i) { cell.style.borderColor = 'var(--orange)'; cell.style.color = 'var(--orange)'; }
          const idx = document.createElement('div');
          idx.className = 'dp-idx';
          idx.textContent = i;
          const valEl = document.createElement('div');
          valEl.className = 'dp-val';
          valEl.textContent = val;
          cell.appendChild(idx);
          cell.appendChild(valEl);
          arrRow.appendChild(cell);
        });
        outer.appendChild(arrRow);
      }
      wrap.appendChild(outer);

    } else if (algoName === 'knapsack' || algoName === 'lcs') {
      const dp = step.dp || [];
      const outer = document.createElement('div');
      outer.className = 'dp-viz-wrap';
      const tableOuter = document.createElement('div');
      tableOuter.className = 'dp-table-outer';
      const table = document.createElement('table');
      table.className = 'dp-table';
      dp.forEach((rowData, ri) => {
        const tr = document.createElement('tr');
        rowData.forEach((val, ci) => {
          const td = document.createElement('td');
          if (step.i === ri && step.j === ci) td.className = 'cell-active';
          else if (val > 0) td.className = 'cell-done';
          td.textContent = val;
          tr.appendChild(td);
        });
        table.appendChild(tr);
      });
      tableOuter.appendChild(table);
      outer.appendChild(tableOuter);
      wrap.appendChild(outer);
    }

    if (step.log) log(step.log, step.type);
  }

  // ============================================================
  // GREEDY VISUALIZATION
  // ============================================================
  function renderGreedyStep(step, algoName) {
    const wrap = document.getElementById('viz-canvas-wrap');
    wrap.innerHTML = '';
    const outer = document.createElement('div');
    outer.className = 'greedy-wrap';

    if (algoName === 'activity') {
      const acts = step.activities || [];
      const maxEnd = Math.max(...acts.map(a => a.end), 1);
      const title = document.createElement('div');
      title.className = 'greedy-title';
      title.textContent = `Activity Selection — Timeline (Total time: 0–${maxEnd})`;
      outer.appendChild(title);
      const timeline = document.createElement('div');
      timeline.className = 'greedy-timeline';
      acts.forEach(act => {
        const row = document.createElement('div');
        row.className = 'greedy-row';
        const lbl = document.createElement('div');
        lbl.className = 'greedy-row-label';
        lbl.textContent = act.name;
        const track = document.createElement('div');
        track.className = 'greedy-row-track';
        const bar = document.createElement('div');
        bar.className = 'greedy-bar ' + (act.state || 'pending');
        bar.style.left = ((act.start / maxEnd) * 100) + '%';
        bar.style.width = (((act.end - act.start) / maxEnd) * 100) + '%';
        bar.textContent = `${act.start}–${act.end}`;
        track.appendChild(bar);
        row.appendChild(lbl);
        row.appendChild(track);
        timeline.appendChild(row);
      });
      outer.appendChild(timeline);
    } else if (algoName === 'fractional') {
      const items = step.items || [];
      const title = document.createElement('div');
      title.className = 'greedy-title';
      title.textContent = 'Fractional Knapsack — Items by Value/Weight Ratio';
      outer.appendChild(title);
      const grid = document.createElement('div');
      grid.className = 'greedy-items-grid';
      items.forEach(item => {
        const card = document.createElement('div');
        card.className = 'greedy-item-card ' + (item.state || 'pending');
        const name = document.createElement('div');
        name.className = 'greedy-item-name';
        name.textContent = item.name || 'Item';
        const stats = document.createElement('div');
        stats.className = 'greedy-item-stats';
        stats.innerHTML = `
          <div class="greedy-item-stat">Wt: <span>${item.weight}</span></div>
          <div class="greedy-item-stat">Val: <span>${item.value}</span></div>
          <div class="greedy-item-stat">Ratio: <span>${item.ratio ? item.ratio.toFixed(2) : '—'}</span></div>
          ${item.taken !== undefined ? `<div class="greedy-item-stat">Taken: <span>${typeof item.taken === 'number' ? item.taken.toFixed(1) : item.taken}</span></div>` : ''}
        `;
        const badge = document.createElement('div');
        badge.className = `greedy-item-badge badge-${item.state || 'pending'}`;
        badge.textContent = item.state || 'pending';
        card.appendChild(name);
        card.appendChild(stats);
        card.appendChild(badge);
        grid.appendChild(card);
      });
      outer.appendChild(grid);
    } else if (algoName === 'huffman') {
      const codes = step.codes || {};
      const nodes = step.nodes || [];
      if (Object.keys(codes).length > 0) {
        const title = document.createElement('div');
        title.className = 'greedy-title';
        title.textContent = 'Huffman Coding — Final Codewords';
        outer.appendChild(title);
        const grid = document.createElement('div');
        grid.className = 'huffman-grid';
        Object.entries(codes).forEach(([ch, code]) => {
          const card = document.createElement('div');
          card.className = 'huffman-card';
          card.innerHTML = `
            <div class="huffman-char">${ch}</div>
            <div class="huffman-code">${code}</div>
          `;
          grid.appendChild(card);
        });
        outer.appendChild(grid);
      } else if (nodes.length > 0) {
        const title = document.createElement('div');
        title.className = 'greedy-title';
        title.textContent = 'Building Huffman Tree — Priority Queue';
        outer.appendChild(title);
        const grid = document.createElement('div');
        grid.className = 'huffman-grid';
        nodes.forEach(n => {
          const card = document.createElement('div');
          card.className = 'huffman-card';
          card.innerHTML = `
            <div class="huffman-char">${n.char}</div>
            <div class="huffman-freq" style="color:var(--accent);font-weight:700;font-size:14px;">${n.freq}</div>
          `;
          grid.appendChild(card);
        });
        outer.appendChild(grid);
      }
    }

    wrap.appendChild(outer);
    if (step.log) log(step.log, step.type);
  }

  // ============================================================
  // ML VISUALIZATION
  // ============================================================
  function renderMLStep(step, algoName) {
    const wrap = document.getElementById('viz-canvas-wrap');
    wrap.innerHTML = '';
    const outer = document.createElement('div');
    outer.className = 'ml-viz-wrap';

    if (algoName === 'kmeans' && step.data) {
      const canvasWrap = document.createElement('div');
      canvasWrap.className = 'ml-canvas-wrap';
      const canvas = document.createElement('canvas');
      const CW = Math.min((wrap.clientWidth || 600) - 40, 520), CH = 280;
      canvas.width = CW; canvas.height = CH;
      const ctx = canvas.getContext('2d');
      const COLORS = ['#4f9cff', '#34d963', '#ff79a3', '#c084fc', '#f5a623', '#2dd4bf'];
      const { data, assignments = [], centroids = [] } = step;

      const xs = data.map(p => p[0]), ys = data.map(p => p[1]);
      const minX = Math.min(...xs), maxX = Math.max(...xs);
      const minY = Math.min(...ys), maxY = Math.max(...ys);
      const pad = 32;
      const sx = v => pad + ((v - minX) / (maxX - minX + 0.01)) * (CW - 2 * pad);
      const sy = v => CH - pad - ((v - minY) / (maxY - minY + 0.01)) * (CH - 2 * pad);

      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, CW, CH);

      // Grid
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      for (let g = 0; g <= 4; g++) {
        const gx = pad + (g / 4) * (CW - 2 * pad);
        const gy = pad + (g / 4) * (CH - 2 * pad);
        ctx.beginPath(); ctx.moveTo(gx, pad); ctx.lineTo(gx, CH - pad); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(pad, gy); ctx.lineTo(CW - pad, gy); ctx.stroke();
      }

      // Draw lines to centroids
      data.forEach((p, i) => {
        const c = centroids[assignments[i]];
        if (c) {
          ctx.beginPath();
          ctx.moveTo(sx(p[0]), sy(p[1]));
          ctx.lineTo(sx(c[0]), sy(c[1]));
          ctx.strokeStyle = COLORS[assignments[i] % COLORS.length] + '22';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });

      // Data points
      data.forEach((p, i) => {
        const c = COLORS[assignments[i] % COLORS.length] || '#6e7691';
        ctx.beginPath();
        ctx.arc(sx(p[0]), sy(p[1]), 5, 0, Math.PI * 2);
        ctx.fillStyle = c + 'aa';
        ctx.strokeStyle = c;
        ctx.lineWidth = 1.5;
        ctx.fill(); ctx.stroke();
      });

      // Centroids
      centroids.forEach((c, i) => {
        // Star shape
        ctx.beginPath();
        ctx.arc(sx(c[0]), sy(c[1]), 11, 0, Math.PI * 2);
        ctx.fillStyle = COLORS[i % COLORS.length];
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('C' + i, sx(c[0]), sy(c[1]));
      });

      canvasWrap.appendChild(canvas);
      outer.appendChild(canvasWrap);

      // Info
      const infoGrid = document.createElement('div');
      infoGrid.className = 'ml-info-grid';
      centroids.forEach((c, i) => {
        const clusterSize = assignments.filter(a => a === i).length;
        const card = document.createElement('div');
        card.className = 'ml-info-card';
        card.innerHTML = `
          <div class="ml-info-label" style="color:${COLORS[i % COLORS.length]}">Cluster ${i}</div>
          <div class="ml-info-value">${clusterSize} points</div>
          <div style="font-size:10px;color:var(--text3);font-family:monospace;margin-top:4px;">
            [${c.map(v => v.toFixed(2)).join(', ')}]
          </div>
        `;
        infoGrid.appendChild(card);
      });
      outer.appendChild(infoGrid);

    } else if (algoName === 'linearreg' && step.xData) {
      const canvasWrap = document.createElement('div');
      canvasWrap.className = 'ml-canvas-wrap';
      const canvas = document.createElement('canvas');
      const CW = Math.min((wrap.clientWidth || 600) - 40, 500), CH = 280;
      canvas.width = CW; canvas.height = CH;
      const ctx = canvas.getContext('2d');
      const { xData, yData, slope, intercept, predictions } = step;

      const pad = 44;
      const minX = Math.min(...xData), maxX = Math.max(...xData);
      const minY = Math.min(...yData, ...(predictions || []));
      const maxY = Math.max(...yData, ...(predictions || []));
      const sx = v => pad + ((v - minX) / (maxX - minX + 0.01)) * (CW - 2 * pad);
      const sy = v => CH - pad - ((v - minY) / (maxY - minY + 0.01)) * (CH - 2 * pad);

      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, CW, CH);

      // Axes
      ctx.strokeStyle = '#1e2d42';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(pad, pad); ctx.lineTo(pad, CH - pad); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad, CH - pad); ctx.lineTo(CW - pad, CH - pad); ctx.stroke();

      // Grid
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      for (let g = 1; g <= 4; g++) {
        const gy = pad + (g / 5) * (CH - 2 * pad);
        ctx.beginPath(); ctx.moveTo(pad, gy); ctx.lineTo(CW - pad, gy); ctx.stroke();
      }

      // Residual lines
      if (predictions) {
        xData.forEach((x, i) => {
          ctx.beginPath();
          ctx.moveTo(sx(x), sy(yData[i]));
          ctx.lineTo(sx(x), sy(predictions[i]));
          ctx.strokeStyle = 'rgba(255,90,90,0.25)';
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
        });
      }

      // Regression line
      if (slope !== undefined && intercept !== undefined) {
        const yAtMinX = slope * minX + intercept;
        const yAtMaxX = slope * maxX + intercept;
        ctx.beginPath();
        ctx.moveTo(sx(minX), sy(yAtMinX));
        ctx.lineTo(sx(maxX), sy(yAtMaxX));
        ctx.strokeStyle = '#4f9cff';
        ctx.lineWidth = 2.5;
        ctx.shadow = '0 0 12px rgba(79,156,255,0.5)';
        ctx.stroke();
      }

      // Data points
      xData.forEach((x, i) => {
        ctx.beginPath();
        ctx.arc(sx(x), sy(yData[i]), 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ff79a3';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.fill(); ctx.stroke();
      });

      // Axis labels
      ctx.fillStyle = '#5a7294';
      ctx.font = '10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('x', CW - pad + 14, CH - pad);
      ctx.textAlign = 'right';
      ctx.fillText('y', pad - 8, pad);

      canvasWrap.appendChild(canvas);
      outer.appendChild(canvasWrap);

      // Metrics
      const infoGrid = document.createElement('div');
      infoGrid.className = 'ml-info-grid';
      if (step.slope !== undefined) {
        infoGrid.innerHTML = `
          <div class="ml-info-card">
            <div class="ml-info-label">Slope (m)</div>
            <div class="ml-info-value">${step.slope.toFixed(4)}</div>
          </div>
          <div class="ml-info-card">
            <div class="ml-info-label">Intercept (b)</div>
            <div class="ml-info-value">${step.intercept !== undefined ? step.intercept.toFixed(4) : '—'}</div>
          </div>
          ${step.r2 !== undefined ? `<div class="ml-info-card"><div class="ml-info-label">R² Score</div><div class="ml-info-value" style="color:var(--green)">${step.r2.toFixed(4)}</div></div>` : ''}
        `;
      }
      outer.appendChild(infoGrid);

    } else if (algoName === 'knn' && step.neighbors) {
      const info = document.createElement('div');
      info.className = 'ml-info-grid';
      info.innerHTML = `
        <div class="ml-info-card">
          <div class="ml-info-label">Test Point</div>
          <div class="ml-info-value">[${step.testPoint ? step.testPoint.join(', ') : '—'}]</div>
        </div>
        <div class="ml-info-card">
          <div class="ml-info-label">Predicted Class</div>
          <div class="ml-info-value" style="color:var(--green)">${step.predicted || '—'}</div>
        </div>
        <div class="ml-info-card">
          <div class="ml-info-label">Neighbors</div>
          <div class="ml-info-value">${step.neighbors ? step.neighbors.map(n => n.label).join(', ') : '—'}</div>
        </div>
      `;
      outer.appendChild(info);
    } else {
      const info = document.createElement('div');
      info.style.cssText = 'padding:20px;font-family:monospace;font-size:13px;color:var(--text2);line-height:1.8;';
      info.textContent = step.log || 'Processing...';
      outer.appendChild(info);
    }

    if (step.predictions) {
      const predSection = document.createElement('div');
      predSection.innerHTML = '<div style="font-size:11px;color:var(--text3);margin-top:14px;margin-bottom:8px;text-transform:uppercase;letter-spacing:0.5px">Predictions</div>';
      const chips = document.createElement('div');
      chips.className = 'ml-predictions-list';
      const colors = { 'A': '#4f9cff', 'B': '#34d963', 'C': '#ff79a3', 'D': '#c084fc' };
      step.predictions.forEach((p, i) => {
        const chip = document.createElement('div');
        chip.className = 'ml-pred-chip';
        chip.style.background = (colors[p] || '#4f9cff') + '22';
        chip.style.color = colors[p] || '#4f9cff';
        chip.style.border = `1px solid ${(colors[p] || '#4f9cff')}44`;
        chip.textContent = `Test ${i}: ${p}`;
        chips.appendChild(chip);
      });
      predSection.appendChild(chips);
      outer.appendChild(predSection);
    }

    wrap.appendChild(outer);
    if (step.log) log(step.log, step.type);
  }

  // ============================================================
  // DISPATCH
  // ============================================================
  function renderStep(step) {
    if (!step) return;
    switch (currentCategory) {
      case 'sorting': renderSortingStep(step); break;
      case 'searching': renderSearchingStep(step); break;
      case 'graph': renderGraphStep(step, window._currentGraph || GraphAlgorithms.defaultGraph()); break;
      case 'dp': renderDPStep(step, currentAlgo); break;
      case 'greedy': renderGreedyStep(step, currentAlgo); break;
      case 'ml': renderMLStep(step, currentAlgo); break;
    }
    updateProgress();
  }

  // ============================================================
  // ANIMATION
  // ============================================================
  function playSteps() {
    if (stepIndex >= steps.length) {
      isRunning = false;
      const btn = document.getElementById('btn-run');
      if (btn) btn.textContent = '▶ Run';
      return;
    }
    renderStep(steps[stepIndex]);
    stepIndex++;
    animTimer = setTimeout(playSteps, getDelay());
  }

  function run() {
    if (isRunning) {
      // Pause
      clearTimeout(animTimer);
      isRunning = false;
      const btn = document.getElementById('btn-run');
      if (btn) btn.textContent = '▶ Run';
      return;
    }
    if (!currentAlgo) return;
    if (stepIndex === 0) clearLog();
    isRunning = true;
    const btn = document.getElementById('btn-run');
    if (btn) btn.textContent = '⏸ Pause';
    playSteps();
  }

  function step() {
    if (isRunning) { clearTimeout(animTimer); isRunning = false; }
    if (stepIndex < steps.length) {
      renderStep(steps[stepIndex]);
      stepIndex++;
    }
  }

  function reset() {
    clearTimeout(animTimer);
    isRunning = false;
    stepIndex = 0;
    steps = [];
    totalSteps = 0;
    currentAlgo = null;
    const btn = document.getElementById('btn-run');
    if (btn) btn.textContent = '▶ Run';
    const wrap = document.getElementById('viz-canvas-wrap');
    if (wrap) wrap.innerHTML = '<div class="viz-placeholder"><div class="viz-placeholder-icon">⚡</div><div class="viz-placeholder-text">Select an algorithm and click Run</div></div>';
    const rc = document.getElementById('result-content');
    if (rc) rc.textContent = '';
    const vs = document.getElementById('viz-stats');
    if (vs) vs.innerHTML = '';
    const leg = document.getElementById('viz-legend');
    if (leg) leg.innerHTML = '';
    const desc = document.getElementById('viz-algo-desc');
    if (desc) desc.textContent = '';
    const pw = document.getElementById('step-progress-wrap');
    if (pw) pw.style.display = 'none';
    clearLog();
  }

  function setAlgo(category, name, algoSteps, result, meta) {
    currentCategory = category;
    currentAlgo = name;
    steps = algoSteps;
    totalSteps = algoSteps.length;
    stepIndex = 0;

    const rc = document.getElementById('result-content');
    if (rc) rc.textContent = result || '';

    if (meta) {
      const statsEl = document.getElementById('viz-stats');
      if (statsEl) {
        statsEl.innerHTML = `
          <div class="stat-badge"><span class="stat-val" style="font-size:11px">${meta.timeComplexity.best}</span><span class="stat-lbl">Best</span></div>
          <div class="stat-badge"><span class="stat-val" style="font-size:11px">${meta.timeComplexity.worst}</span><span class="stat-lbl">Worst</span></div>
          <div class="stat-badge"><span class="stat-val" style="font-size:11px">${meta.spaceComplexity}</span><span class="stat-lbl">Space</span></div>
        `;
      }
      const desc = document.getElementById('viz-algo-desc');
      if (desc) desc.textContent = meta.description || '';
    }
  }

  return { run, step, reset, setAlgo, renderStep };
})();
