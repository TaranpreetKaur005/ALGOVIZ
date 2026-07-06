/* ===== GREEDY ALGORITHMS ===== */
window.GreedyAlgorithms = {

  metadata: {
    activity: {
      name: 'Activity Selection',
      timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' },
      spaceComplexity: 'O(1)',
      description: 'Selects the maximum number of non-overlapping activities from a set of activities with start and end times.'
    },
    huffman: {
      name: 'Huffman Coding',
      timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' },
      spaceComplexity: 'O(n)',
      description: 'Builds an optimal prefix-free binary code for data compression based on character frequencies.'
    },
    fractional: {
      name: 'Fractional Knapsack',
      timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' },
      spaceComplexity: 'O(1)',
      description: 'Maximizes value in a knapsack by taking fractions of items, sorted by value/weight ratio.'
    }
  },

  activitySelection(activities) {
    const steps = [];
    // activities: [{name, start, end}]
    const sorted = [...activities].sort((a, b) => a.end - b.end);
    const selected = [];
    let lastEnd = -Infinity;
    let iterations = 0;

    steps.push({ activities: sorted.map(a => ({...a, state: 'default'})), selected: [], log: `Sorted ${sorted.length} activities by end time` });

    for (const act of sorted) {
      iterations++;
      const state = act.start >= lastEnd ? 'selected' : 'rejected';
      steps.push({
        activities: sorted.map(a => ({
          ...a,
          state: a === act ? 'current' : selected.includes(a) ? 'selected' : 'default'
        })),
        selected: [...selected],
        log: `Activity "${act.name}" [${act.start}-${act.end}]: start=${act.start} >= lastEnd=${lastEnd}? ${state === 'selected' ? 'YES ✓' : 'NO ✗'}`
      });
      if (act.start >= lastEnd) {
        selected.push(act);
        lastEnd = act.end;
        steps.push({
          activities: sorted.map(a => ({
            ...a,
            state: selected.includes(a) ? 'selected' : 'default'
          })),
          selected: [...selected],
          log: `Selected "${act.name}", lastEnd updated to ${lastEnd}`,
          type: 'success'
        });
      }
    }

    steps.push({
      activities: sorted.map(a => ({ ...a, state: selected.includes(a) ? 'selected' : 'rejected' })),
      selected: [...selected],
      log: `Selected ${selected.length} activities: ${selected.map(a => a.name).join(', ')}`,
      type: 'success'
    });
    return { steps, result: `${selected.length} activities: ${selected.map(a => a.name).join(', ')}`, iterations };
  },

  huffman(frequencies) {
    const steps = [];
    // frequencies: [{char, freq}]
    let nodes = frequencies.map(f => ({ char: f.char, freq: f.freq, left: null, right: null }));
    let iterations = 0;

    steps.push({ nodes: nodes.map(n => ({...n})), tree: null, log: `Building Huffman tree for ${nodes.length} characters` });

    while (nodes.length > 1) {
      nodes.sort((a, b) => a.freq - b.freq);
      const left = nodes.shift();
      const right = nodes.shift();
      const merged = { char: `${left.char}+${right.char}`, freq: left.freq + right.freq, left, right };
      nodes.push(merged);
      iterations++;
      steps.push({ nodes: nodes.map(n => ({...n})), tree: merged, log: `Merged "${left.char}"(${left.freq}) + "${right.char}"(${right.freq}) = ${merged.freq}`, type: 'swap' });
    }

    const root = nodes[0];
    const codes = {};
    const buildCodes = (node, code) => {
      if (!node.left && !node.right) { codes[node.char] = code || '0'; return; }
      if (node.left) buildCodes(node.left, code + '0');
      if (node.right) buildCodes(node.right, code + '1');
    };
    buildCodes(root, '');

    const codeStr = Object.entries(codes).map(([c, code]) => `${c}:${code}`).join(', ');
    steps.push({ nodes: [], tree: root, codes, log: `Huffman codes: ${codeStr}`, type: 'success' });
    return { steps, result: codeStr, codes, tree: root, iterations };
  },

  fractionalKnapsack(items, capacity) {
    const steps = [];
    // items: [{name, weight, value}]
    const sorted = items.map(item => ({ ...item, ratio: item.value / item.weight }))
                        .sort((a, b) => b.ratio - a.ratio);
    let totalValue = 0, remaining = capacity;
    const selected = [];
    let iterations = 0;

    steps.push({ items: sorted.map(i => ({...i, state: 'default', taken: 0})), log: `Sorted by value/weight ratio. Capacity=${capacity}` });

    for (const item of sorted) {
      iterations++;
      if (remaining <= 0) break;
      const take = Math.min(item.weight, remaining);
      const fraction = take / item.weight;
      const value = fraction * item.value;
      totalValue += value;
      remaining -= take;
      selected.push({ ...item, taken: take, fraction, value });

      steps.push({
        items: sorted.map(i => ({
          ...i,
          state: selected.find(s => s.name === i.name) ? 'selected' : i === item ? 'current' : 'default',
          taken: selected.find(s => s.name === i.name)?.taken || 0
        })),
        log: `Take ${take.toFixed(2)}/${item.weight} of "${item.name}" (ratio=${item.ratio.toFixed(2)}), value=${value.toFixed(2)}, remaining=${remaining.toFixed(2)}`,
        type: fraction === 1 ? 'success' : 'highlight'
      });
    }

    steps.push({
      items: sorted.map(i => ({
        ...i,
        state: selected.find(s => s.name === i.name) ? 'selected' : 'rejected',
        taken: selected.find(s => s.name === i.name)?.taken || 0
      })),
      log: `Total value = ${totalValue.toFixed(2)}`,
      type: 'success'
    });
    return { steps, result: `Max value: ${totalValue.toFixed(2)}`, iterations };
  },

  run(name, input) {
    const t0 = performance.now();
    let res;
    switch(name) {
      case 'activity':
        res = this.activitySelection(input.activities || [
          { name: 'A1', start: 1, end: 4 },
          { name: 'A2', start: 3, end: 5 },
          { name: 'A3', start: 0, end: 6 },
          { name: 'A4', start: 5, end: 7 },
          { name: 'A5', start: 3, end: 9 },
          { name: 'A6', start: 5, end: 9 },
          { name: 'A7', start: 6, end: 10 },
          { name: 'A8', start: 8, end: 11 }
        ]);
        break;
      case 'huffman':
        res = this.huffman(input.frequencies || [
          { char: 'a', freq: 45 }, { char: 'b', freq: 13 },
          { char: 'c', freq: 12 }, { char: 'd', freq: 16 },
          { char: 'e', freq: 9 }, { char: 'f', freq: 5 }
        ]);
        break;
      case 'fractional':
        res = this.fractionalKnapsack(
          input.items || [
            { name: 'Item1', weight: 10, value: 60 },
            { name: 'Item2', weight: 20, value: 100 },
            { name: 'Item3', weight: 30, value: 120 }
          ],
          input.capacity || 50
        );
        break;
      default: return null;
    }
    const time = performance.now() - t0;
    return { ...res, time, meta: this.metadata[name] };
  }
};
