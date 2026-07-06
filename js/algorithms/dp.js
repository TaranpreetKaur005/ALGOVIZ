/* ===== DYNAMIC PROGRAMMING ALGORITHMS ===== */
window.DPAlgorithms = {

  metadata: {
    fibonacci: {
      name: 'Fibonacci (DP)',
      timeComplexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)' },
      spaceComplexity: 'O(n)',
      description: 'Computes Fibonacci numbers using memoization to avoid redundant calculations.'
    },
    knapsack: {
      name: '0/1 Knapsack',
      timeComplexity: { best: 'O(nW)', average: 'O(nW)', worst: 'O(nW)' },
      spaceComplexity: 'O(nW)',
      description: 'Finds the maximum value subset of items that fits within a weight capacity.'
    },
    lcs: {
      name: 'Longest Common Subsequence',
      timeComplexity: { best: 'O(mn)', average: 'O(mn)', worst: 'O(mn)' },
      spaceComplexity: 'O(mn)',
      description: 'Finds the longest subsequence common to two sequences.'
    },
    lis: {
      name: 'Longest Increasing Subsequence',
      timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)' },
      spaceComplexity: 'O(n)',
      description: 'Finds the length of the longest subsequence where elements are in increasing order.'
    },
    coinchange: {
      name: 'Coin Change',
      timeComplexity: { best: 'O(nA)', average: 'O(nA)', worst: 'O(nA)' },
      spaceComplexity: 'O(A)',
      description: 'Finds the minimum number of coins needed to make a given amount.'
    }
  },

  fibonacci(n) {
    const steps = [];
    const dp = new Array(n + 1).fill(0);
    dp[0] = 0;
    if (n > 0) dp[1] = 1;
    let iterations = 0;

    steps.push({ dp: [...dp], current: 0, log: `F(0) = 0, F(1) = 1 (base cases)`, type: 'highlight' });

    for (let i = 2; i <= n; i++) {
      dp[i] = dp[i-1] + dp[i-2];
      iterations++;
      steps.push({ dp: [...dp], current: i, log: `F(${i}) = F(${i-1}) + F(${i-2}) = ${dp[i-1]} + ${dp[i-2]} = ${dp[i]}`, type: 'swap' });
    }
    steps.push({ dp: [...dp], current: -1, log: `F(${n}) = ${dp[n]}`, type: 'success' });
    return { steps, result: dp[n], table: dp, iterations };
  },

  knapsack(weights, values, capacity) {
    const n = weights.length;
    const dp = Array.from({ length: n+1 }, () => new Array(capacity+1).fill(0));
    const steps = [];
    let iterations = 0;

    steps.push({ dp: dp.map(r => [...r]), i: 0, w: 0, log: `Knapsack: ${n} items, capacity=${capacity}` });

    for (let i = 1; i <= n; i++) {
      for (let w = 0; w <= capacity; w++) {
        if (weights[i-1] <= w) {
          dp[i][w] = Math.max(dp[i-1][w], dp[i-1][w - weights[i-1]] + values[i-1]);
        } else {
          dp[i][w] = dp[i-1][w];
        }
        iterations++;
        steps.push({ dp: dp.map(r => [...r]), i, w, log: `dp[${i}][${w}] = ${dp[i][w]} (item ${i}: w=${weights[i-1]}, v=${values[i-1]})`, type: 'swap' });
      }
    }

    // Backtrack to find items
    const selected = [];
    let w = capacity;
    for (let i = n; i > 0; i--) {
      if (dp[i][w] !== dp[i-1][w]) { selected.push(i-1); w -= weights[i-1]; }
    }

    steps.push({ dp: dp.map(r => [...r]), i: -1, w: -1, log: `Max value = ${dp[n][capacity]}, items: [${selected.reverse().join(', ')}]`, type: 'success' });
    return { steps, result: dp[n][capacity], table: dp, iterations };
  },

  lcs(str1, str2) {
    const m = str1.length, n = str2.length;
    const dp = Array.from({ length: m+1 }, () => new Array(n+1).fill(0));
    const steps = [];
    let iterations = 0;

    steps.push({ dp: dp.map(r => [...r]), i: 0, j: 0, log: `LCS of "${str1}" and "${str2}"` });

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (str1[i-1] === str2[j-1]) {
          dp[i][j] = dp[i-1][j-1] + 1;
          steps.push({ dp: dp.map(r => [...r]), i, j, log: `Match: '${str1[i-1]}' at (${i},${j}), dp[${i}][${j}]=${dp[i][j]}`, type: 'success' });
        } else {
          dp[i][j] = Math.max(dp[i-1][j], dp[i][j-1]);
          steps.push({ dp: dp.map(r => [...r]), i, j, log: `No match at (${i},${j}), dp[${i}][${j}]=max(${dp[i-1][j]},${dp[i][j-1]})=${dp[i][j]}` });
        }
        iterations++;
      }
    }

    // Backtrack LCS string
    let lcsStr = '', i = m, j = n;
    while (i > 0 && j > 0) {
      if (str1[i-1] === str2[j-1]) { lcsStr = str1[i-1] + lcsStr; i--; j--; }
      else if (dp[i-1][j] > dp[i][j-1]) i--;
      else j--;
    }

    steps.push({ dp: dp.map(r => [...r]), i: -1, j: -1, log: `LCS length = ${dp[m][n]}, LCS = "${lcsStr}"`, type: 'success' });
    return { steps, result: `Length: ${dp[m][n]}, LCS: "${lcsStr}"`, table: dp, iterations };
  },

  lis(arr) {
    const n = arr.length;
    const dp = new Array(n).fill(1);
    const steps = [];
    let iterations = 0;

    steps.push({ dp: [...dp], array: [...arr], current: 0, log: `LIS: initialize all dp[i]=1` });

    for (let i = 1; i < n; i++) {
      for (let j = 0; j < i; j++) {
        iterations++;
        steps.push({ dp: [...dp], array: [...arr], current: i, comparing: j, log: `Comparing arr[${j}]=${arr[j]} < arr[${i}]=${arr[i]}?` });
        if (arr[j] < arr[i]) {
          dp[i] = Math.max(dp[i], dp[j] + 1);
          steps.push({ dp: [...dp], array: [...arr], current: i, comparing: j, log: `dp[${i}] updated to ${dp[i]}`, type: 'swap' });
        }
      }
    }

    const maxLen = Math.max(...dp);
    steps.push({ dp: [...dp], array: [...arr], current: -1, log: `LIS length = ${maxLen}`, type: 'success' });
    return { steps, result: maxLen, table: dp, iterations };
  },

  coinChange(coins, amount) {
    const dp = new Array(amount + 1).fill(Infinity);
    dp[0] = 0;
    const steps = [];
    let iterations = 0;

    steps.push({ dp: [...dp], current: 0, log: `Coin Change: coins=[${coins}], amount=${amount}` });

    for (let i = 1; i <= amount; i++) {
      for (const coin of coins) {
        if (coin <= i && dp[i - coin] + 1 < dp[i]) {
          dp[i] = dp[i - coin] + 1;
          steps.push({ dp: dp.map(v => v === Infinity ? '∞' : v), current: i, log: `dp[${i}] = dp[${i-coin}]+1 = ${dp[i]} (using coin ${coin})`, type: 'swap' });
        }
        iterations++;
      }
      if (dp[i] === Infinity) steps.push({ dp: dp.map(v => v === Infinity ? '∞' : v), current: i, log: `dp[${i}] = ∞ (not reachable)` });
    }

    const result = dp[amount] === Infinity ? 'Not possible' : dp[amount];
    steps.push({ dp: dp.map(v => v === Infinity ? '∞' : v), current: -1, log: `Min coins for ${amount}: ${result}`, type: 'success' });
    return { steps, result, table: dp, iterations };
  },

  run(name, input) {
    const t0 = performance.now();
    let res;
    switch(name) {
      case 'fibonacci': res = this.fibonacci(input.n || 10); break;
      case 'knapsack': res = this.knapsack(input.weights || [2,3,4,5], input.values || [3,4,5,6], input.capacity || 8); break;
      case 'lcs': res = this.lcs(input.str1 || 'ABCBDAB', input.str2 || 'BDCAB'); break;
      case 'lis': res = this.lis(input.arr || [10,9,2,5,3,7,101,18]); break;
      case 'coinchange': res = this.coinChange(input.coins || [1,5,10,25], input.amount || 41); break;
      default: return null;
    }
    const time = performance.now() - t0;
    return { ...res, time, meta: this.metadata[name] };
  }
};
