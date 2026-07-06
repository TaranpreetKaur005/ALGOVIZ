/* ===== MAIN APP ===== */
(function () {

  // ---- NAVIGATION ----
  window.navigateTo = function (section, category) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    const sec = document.getElementById('section-' + section);
    if (sec) sec.classList.add('active');
    const btn = document.querySelector(`.nav-btn[data-section="${section}"]`);
    if (btn) btn.classList.add('active');
    if (category) {
      setTimeout(() => {
        const tab = document.querySelector(`.cat-tab[data-cat="${category}"]`);
        if (tab) tab.click();
      }, 50);
    }
  };

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.section));
  });

  // ---- TOAST ----
  function showToast(msg, duration = 2500) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.remove('hidden');
    setTimeout(() => t.classList.add('hidden'), duration);
  }

  // ---- HERO CANVAS ANIMATION ----
  function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const N = 28;
    const bars = Array.from({ length: N }, (_, i) => ({
      val: Math.random() * 0.8 + 0.1,
      target: Math.random() * 0.8 + 0.1,
      hue: 210 + i * 3,
      sorted: false,
      swap: 0
    }));
    let frame = 0;
    let sortPhase = 0;
    let sortI = 0, sortJ = 0;
    let sortArr = bars.map((b, i) => i);
    let comparing = [-1, -1], swapping = [-1, -1];

    // Quick sort driver for animation
    function bubbleSortStep() {
      if (sortI >= N - 1) {
        sortPhase = 2;
        comparing = [-1, -1]; swapping = [-1, -1];
        return;
      }
      const arr = bars;
      comparing = [sortJ, sortJ + 1];
      if (arr[sortJ].val > arr[sortJ + 1].val) {
        swapping = [sortJ, sortJ + 1];
        [arr[sortJ].val, arr[sortJ + 1].val] = [arr[sortJ + 1].val, arr[sortJ].val];
        [arr[sortJ].hue, arr[sortJ + 1].hue] = [arr[sortJ + 1].hue, arr[sortJ].hue];
      }
      sortJ++;
      if (sortJ >= N - sortI - 1) {
        bars[N - sortI - 1].sorted = true;
        sortJ = 0;
        sortI++;
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      // Dark background gradient
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0a0e16');
      bg.addColorStop(1, '#111827');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      const bw = W / bars.length;
      bars.forEach((bar, i) => {
        bar.val += (bar.target - bar.val) * 0.04;
        if (sortPhase === 0 && Math.abs(bar.val - bar.target) < 0.01) {
          bar.target = Math.random() * 0.8 + 0.1;
        }

        const h = bar.val * (H - 50);
        let color;
        if (sortPhase === 2 || bar.sorted) {
          color = `hsl(145, 70%, 50%)`;
        } else if (swapping.includes(i)) {
          color = `hsl(340, 80%, 65%)`;
        } else if (comparing.includes(i)) {
          color = `hsl(40, 90%, 60%)`;
        } else {
          color = `hsl(${bar.hue}, 65%, 55%)`;
        }

        // Bar gradient
        const grad = ctx.createLinearGradient(0, H - h - 24, 0, H - 24);
        grad.addColorStop(0, color);
        grad.addColorStop(1, color.replace('65%', '30%').replace('70%', '30%').replace('80%', '30%').replace('90%', '30%'));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(i * bw + 1.5, H - h - 24, bw - 3, h, [3, 3, 0, 0]);
        ctx.fill();
      });

      // Bottom baseline
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(0, H - 24, W, 1);

      // Phase label
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(
        sortPhase === 0 ? 'Idle' : sortPhase === 1 ? 'Bubble Sorting...' : '✓ Sorted',
        W - 12, 20
      );

      // Run sort animation every few frames
      if (sortPhase === 1 && frame % 4 === 0) {
        bubbleSortStep();
      }
      // Start sort after 90 frames
      if (frame === 90 && sortPhase === 0) {
        sortPhase = 1;
        sortI = 0; sortJ = 0;
        // Scramble
        for (let i = N - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [bars[i].val, bars[j].val] = [bars[j].val, bars[i].val];
          [bars[i].hue, bars[j].hue] = [bars[j].hue, bars[i].hue];
        }
        bars.forEach(b => b.sorted = false);
      }
      // Reset after sorted
      if (sortPhase === 2 && frame % 240 === 0) {
        sortPhase = 0;
        sortI = 0; sortJ = 0;
        frame = 0;
        bars.forEach(b => { b.target = Math.random() * 0.8 + 0.1; b.sorted = false; });
      }

      frame++;
      requestAnimationFrame(draw);
    }
    draw();
  }

  // ---- ALGORITHM DATA ----
  const catLabels = {
    sorting: 'Sorting Algorithms',
    searching: 'Searching Algorithms',
    graph: 'Graph Algorithms',
    dp: 'Dynamic Programming',
    greedy: 'Greedy Algorithms',
    ml: 'Machine Learning'
  };

  const algoLists = {
    sorting: [
      { id: 'bubble', name: 'Bubble Sort', complexity: 'O(n²)' },
      { id: 'selection', name: 'Selection Sort', complexity: 'O(n²)' },
      { id: 'insertion', name: 'Insertion Sort', complexity: 'O(n²)' },
      { id: 'merge', name: 'Merge Sort', complexity: 'O(n log n)' },
      { id: 'quick', name: 'Quick Sort', complexity: 'O(n log n)' },
      { id: 'heap', name: 'Heap Sort', complexity: 'O(n log n)' }
    ],
    searching: [
      { id: 'linear', name: 'Linear Search', complexity: 'O(n)' },
      { id: 'binary', name: 'Binary Search', complexity: 'O(log n)' },
      { id: 'jump', name: 'Jump Search', complexity: 'O(√n)' },
      { id: 'interpolation', name: 'Interpolation', complexity: 'O(log log n)' }
    ],
    graph: [
      { id: 'bfs', name: 'BFS', complexity: 'O(V+E)' },
      { id: 'dfs', name: 'DFS', complexity: 'O(V+E)' },
      { id: 'dijkstra', name: "Dijkstra's", complexity: 'O(V²)' },
      { id: 'kruskal', name: "Kruskal's MST", complexity: 'O(E log E)' },
      { id: 'prim', name: "Prim's MST", complexity: 'O(V²)' }
    ],
    dp: [
      { id: 'fibonacci', name: 'Fibonacci', complexity: 'O(n)' },
      { id: 'knapsack', name: '0/1 Knapsack', complexity: 'O(nW)' },
      { id: 'lcs', name: 'LCS', complexity: 'O(mn)' },
      { id: 'lis', name: 'LIS', complexity: 'O(n²)' },
      { id: 'coinchange', name: 'Coin Change', complexity: 'O(nA)' }
    ],
    greedy: [
      { id: 'activity', name: 'Activity Selection', complexity: 'O(n log n)' },
      { id: 'huffman', name: 'Huffman Coding', complexity: 'O(n log n)' },
      { id: 'fractional', name: 'Fractional Knapsack', complexity: 'O(n log n)' }
    ],
    ml: [
      { id: 'knn', name: 'K-Nearest Neighbors', complexity: 'O(n·d)' },
      { id: 'kmeans', name: 'K-Means Clustering', complexity: 'O(nkt)' },
      { id: 'linearreg', name: 'Linear Regression', complexity: 'O(n)' },
      { id: 'naivebayes', name: 'Naive Bayes', complexity: 'O(nd)' }
    ]
  };

  let selectedAlgo = null;
  let selectedCategory = 'sorting';
  let algoResult = null;

  // ---- RENDER ALGO LIST ----
  function renderAlgoList(cat) {
    const list = document.getElementById('algo-list');
    if (!list) return;
    const algos = algoLists[cat] || [];
    list.innerHTML = algos.map(a => `
      <div class="algo-item ${selectedAlgo === a.id && selectedCategory === cat ? 'selected' : ''}" data-id="${a.id}" data-cat="${cat}">
        <div class="algo-item-name">${a.name}</div>
        <div class="algo-item-complexity">${a.complexity}</div>
      </div>
    `).join('');
    list.querySelectorAll('.algo-item').forEach(item => {
      item.addEventListener('click', () => {
        list.querySelectorAll('.algo-item').forEach(i => i.classList.remove('selected'));
        item.classList.add('selected');
        selectedAlgo = item.dataset.id;
        selectedCategory = item.dataset.cat;
        const name = item.querySelector('.algo-item-name').textContent;
        const title = document.getElementById('viz-title');
        if (title) title.textContent = name;
        renderInputArea(cat);
        Visualizer.reset();
        algoResult = null;
      });
    });
  }

  // ---- RENDER INPUT AREA ----
  function renderInputArea(cat) {
    const area = document.getElementById('input-area');
    if (!area) return;

    const inp = (placeholder, id, type = 'textarea', value = '') => {
      const style = 'width:100%;background:var(--bg3);border:1px solid var(--border2);border-radius:8px;color:var(--text);padding:9px 12px;font-size:12px;font-family:JetBrains Mono,monospace;resize:vertical;margin-bottom:4px;';
      if (type === 'textarea') return `<textarea id="${id}" placeholder="${placeholder}" rows="2" style="${style}">${value}</textarea>`;
      return `<input type="${type}" id="${id}" placeholder="${placeholder}" value="${value}" style="${style.replace('resize:vertical;', '')}" />`;
    };

    if (cat === 'sorting') {
      area.innerHTML = inp('Array: e.g. 5, 2, 9, 1, 7, 3, 8', 'viz-input');
    } else if (cat === 'searching') {
      area.innerHTML = inp('Array: e.g. 5, 2, 9, 1, 7', 'viz-input')
        + inp('Target value to search', 'viz-target', 'number');
    } else if (cat === 'graph') {
      area.innerHTML = `<div style="font-size:11px;color:var(--text3);line-height:1.7;padding:6px 2px;">
        Using default graph: 6 nodes (A–F) with 8 weighted edges.<br>
        Graph algorithms will visualize on this structure.
      </div>`;
    } else if (cat === 'dp') {
      if (!selectedAlgo) { area.innerHTML = '<div style="font-size:11px;color:var(--text3);">Select an algorithm above.</div>'; return; }
      const inputs = {
        fibonacci: inp('n (e.g. 10)', 'viz-n', 'number', '10'),
        knapsack: inp('Weights: 2, 3, 4, 5', 'viz-weights', 'text', '2, 3, 4, 5')
          + inp('Values: 3, 4, 5, 6', 'viz-values', 'text', '3, 4, 5, 6')
          + inp('Capacity: 8', 'viz-capacity', 'number', '8'),
        lcs: inp('String 1: ABCBDAB', 'viz-str1', 'text', 'ABCBDAB')
          + inp('String 2: BDCAB', 'viz-str2', 'text', 'BDCAB'),
        lis: inp('Array: 10, 9, 2, 5, 3, 7, 101, 18', 'viz-input', 'textarea', '10, 9, 2, 5, 3, 7, 101, 18'),
        coinchange: inp('Coins: 1, 5, 10, 25', 'viz-coins', 'text', '1, 5, 10, 25')
          + inp('Amount: 41', 'viz-amount', 'number', '41')
      };
      area.innerHTML = inputs[selectedAlgo] || '<div style="font-size:11px;color:var(--text3);">Select an algorithm.</div>';
    } else if (cat === 'greedy') {
      area.innerHTML = `<div style="font-size:11px;color:var(--text3);line-height:1.7;padding:6px 2px;">
        Using predefined sample data for <strong style="color:var(--text2)">${selectedAlgo || 'the selected algorithm'}</strong>.<br>
        Click Run to visualize.
      </div>`;
    } else if (cat === 'ml') {
      area.innerHTML = `<div style="font-size:11px;color:var(--text3);line-height:1.7;padding:6px 2px;">
        Using built-in sample dataset for <strong style="color:var(--text2)">${selectedAlgo || 'the selected algorithm'}</strong>.<br>
        Click Run to start visualization.
      </div>`;
    }
  }

  // ---- PARSE INPUT ----
  function parseArr(str) {
    if (!str) return [];
    return str.split(/[\s,]+/).map(Number).filter(n => !isNaN(n) && String(n) !== '');
  }

  function showErr(msg) {
    const el = document.getElementById('input-error');
    if (el) { el.textContent = msg; el.classList.remove('hidden'); }
  }
  function clearErr() {
    const el = document.getElementById('input-error');
    if (el) el.classList.add('hidden');
  }

  function getInput() {
    clearErr();
    const cat = selectedCategory;
    const algo = selectedAlgo;

    if (cat === 'sorting') {
      const raw = document.getElementById('viz-input')?.value || '';
      const arr = parseArr(raw);
      if (arr.length < 2) { showErr('Enter at least 2 numbers.'); return null; }
      if (arr.length > 80) { showErr('Max 80 elements for clear visualization.'); return null; }
      return { arr };
    }
    if (cat === 'searching') {
      const arr = parseArr(document.getElementById('viz-input')?.value || '');
      const target = parseInt(document.getElementById('viz-target')?.value);
      if (arr.length < 2) { showErr('Enter at least 2 numbers.'); return null; }
      if (isNaN(target)) { showErr('Enter a target value.'); return null; }
      return { arr, target };
    }
    if (cat === 'graph') return { graph: GraphAlgorithms.defaultGraph() };
    if (cat === 'dp') {
      if (algo === 'fibonacci') {
        const n = parseInt(document.getElementById('viz-n')?.value);
        if (isNaN(n) || n < 1) { showErr('Enter a valid n ≥ 1.'); return null; }
        if (n > 40) { showErr('n max is 40 for display.'); return null; }
        return { n };
      }
      if (algo === 'knapsack') {
        const weights = parseArr(document.getElementById('viz-weights')?.value || '2,3,4,5');
        const values = parseArr(document.getElementById('viz-values')?.value || '3,4,5,6');
        const capacity = parseInt(document.getElementById('viz-capacity')?.value) || 8;
        if (!weights.length || !values.length) { showErr('Enter valid weights and values.'); return null; }
        return { weights, values, capacity };
      }
      if (algo === 'lcs') {
        const str1 = document.getElementById('viz-str1')?.value || 'ABCBDAB';
        const str2 = document.getElementById('viz-str2')?.value || 'BDCAB';
        return { str1, str2 };
      }
      if (algo === 'lis') {
        const arr = parseArr(document.getElementById('viz-input')?.value || '10,9,2,5,3,7,101,18');
        if (!arr.length) { showErr('Enter at least 1 number.'); return null; }
        return { arr };
      }
      if (algo === 'coinchange') {
        const coins = parseArr(document.getElementById('viz-coins')?.value || '1,5,10,25');
        const amount = parseInt(document.getElementById('viz-amount')?.value) || 41;
        return { coins, amount };
      }
      return {};
    }
    if (cat === 'greedy') return {};
    if (cat === 'ml') return {};
    return null;
  }

  // ---- RUN ----
  function runAlgorithm() {
    if (!selectedAlgo) { showToast('⚠ Select an algorithm first'); return; }
    const input = getInput();
    if (!input) return;

    let result = null;
    try {
      if (selectedCategory === 'sorting') result = SortingAlgorithms.run(selectedAlgo, [...input.arr]);
      else if (selectedCategory === 'searching') result = SearchingAlgorithms.run(selectedAlgo, [...input.arr], input.target);
      else if (selectedCategory === 'graph') {
        window._currentGraph = input.graph;
        result = GraphAlgorithms.run(selectedAlgo, input.graph);
      }
      else if (selectedCategory === 'dp') result = DPAlgorithms.run(selectedAlgo, input);
      else if (selectedCategory === 'greedy') result = GreedyAlgorithms.run(selectedAlgo, input);
      else if (selectedCategory === 'ml') result = MLAlgorithms.run(selectedAlgo, input);
    } catch (e) {
      showToast('Error running algorithm: ' + e.message);
      console.error(e);
      return;
    }

    if (!result) { showToast('Algorithm not found'); return; }
    algoResult = result;

    Visualizer.setAlgo(selectedCategory, selectedAlgo, result.steps, result.result, result.meta);

    // Time badge
    const statsEl = document.getElementById('viz-stats');
    if (statsEl && result.time !== undefined) {
      const timeBadge = document.createElement('div');
      timeBadge.className = 'stat-badge';
      timeBadge.innerHTML = `<span class="stat-val">${result.time.toFixed(2)}ms</span><span class="stat-lbl">Time</span>`;
      statsEl.appendChild(timeBadge);
    }

    Visualizer.run();
  }

  // ---- RANDOM INPUT ----
  function generateRandom() {
    const cat = selectedCategory;
    if (cat === 'sorting') {
      const arr = Array.from({ length: 20 }, () => Math.floor(Math.random() * 98) + 2);
      const el = document.getElementById('viz-input');
      if (el) el.value = arr.join(', ');
    } else if (cat === 'searching') {
      const arr = Array.from({ length: 15 }, () => Math.floor(Math.random() * 98) + 2);
      arr.sort((a, b) => a - b);
      const el = document.getElementById('viz-input');
      if (el) el.value = arr.join(', ');
      const target = arr[Math.floor(Math.random() * arr.length)];
      const tel = document.getElementById('viz-target');
      if (tel) tel.value = target;
    } else if (cat === 'dp' && selectedAlgo === 'lis') {
      const arr = Array.from({ length: 12 }, () => Math.floor(Math.random() * 30) + 1);
      const el = document.getElementById('viz-input');
      if (el) el.value = arr.join(', ');
    }
    showToast('🎲 Random data generated');
  }

  // ---- INIT ----
  function init() {
    initHeroCanvas();

    // Category tabs
    document.querySelectorAll('.cat-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        selectedCategory = tab.dataset.cat;
        selectedAlgo = null;
        const lbl = document.getElementById('cat-label-display');
        if (lbl) lbl.textContent = catLabels[selectedCategory] || '';
        renderAlgoList(selectedCategory);
        renderInputArea(selectedCategory);
        Visualizer.reset();
        const title = document.getElementById('viz-title');
        if (title) title.textContent = 'Select an Algorithm';
        algoResult = null;
      });
    });

    renderAlgoList('sorting');
    renderInputArea('sorting');
    const lbl = document.getElementById('cat-label-display');
    if (lbl) lbl.textContent = catLabels['sorting'];

    // Run controls
    document.getElementById('btn-run')?.addEventListener('click', () => {
      if (selectedAlgo && algoResult) {
        Visualizer.run();
      } else {
        runAlgorithm();
      }
    });

    document.getElementById('btn-step')?.addEventListener('click', () => {
      if (!selectedAlgo) { showToast('⚠ Select an algorithm first'); return; }
      if (!algoResult) {
        const input = getInput();
        if (!input) return;
        let result = null;
        if (selectedCategory === 'sorting') result = SortingAlgorithms.run(selectedAlgo, [...input.arr]);
        else if (selectedCategory === 'searching') result = SearchingAlgorithms.run(selectedAlgo, [...input.arr], input.target);
        else if (selectedCategory === 'graph') { window._currentGraph = input.graph; result = GraphAlgorithms.run(selectedAlgo, input.graph); }
        else if (selectedCategory === 'dp') result = DPAlgorithms.run(selectedAlgo, input);
        else if (selectedCategory === 'greedy') result = GreedyAlgorithms.run(selectedAlgo, input);
        else if (selectedCategory === 'ml') result = MLAlgorithms.run(selectedAlgo, input);
        if (!result) return;
        algoResult = result;
        Visualizer.setAlgo(selectedCategory, selectedAlgo, result.steps, result.result, result.meta);
      }
      Visualizer.step();
    });

    document.getElementById('btn-reset')?.addEventListener('click', () => {
      Visualizer.reset();
      algoResult = null;
    });

    document.getElementById('btn-random')?.addEventListener('click', generateRandom);

    document.getElementById('btn-clear-input')?.addEventListener('click', () => {
      document.querySelectorAll('#input-area input, #input-area textarea').forEach(el => el.value = '');
    });

    document.getElementById('btn-clear-log')?.addEventListener('click', () => {
      document.getElementById('step-log-content').innerHTML = '';
      const cnt = document.getElementById('log-count');
      if (cnt) cnt.textContent = '0 steps';
    });

    // Speed slider
    document.getElementById('speed-slider')?.addEventListener('input', (e) => {
      const lbl = document.getElementById('speed-label');
      if (lbl) lbl.textContent = e.target.value + 'x';
    });

    // Init comparator and learn
    Comparator.init();
    Learn.init();

    // Pre-fill random sorting input
    const arr = Array.from({ length: 18 }, () => Math.floor(Math.random() * 98) + 2);
    const el = document.getElementById('viz-input');
    if (el) el.value = arr.join(', ');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
