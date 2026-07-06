/* ===== SEARCHING ALGORITHMS ===== */
window.SearchingAlgorithms = {

  metadata: {
    linear: {
      name: 'Linear Search',
      timeComplexity: { best: 'O(1)', average: 'O(n)', worst: 'O(n)' },
      spaceComplexity: 'O(1)',
      requiresSorted: false,
      description: 'Sequentially checks each element until the target is found or the list ends.'
    },
    binary: {
      name: 'Binary Search',
      timeComplexity: { best: 'O(1)', average: 'O(log n)', worst: 'O(log n)' },
      spaceComplexity: 'O(1)',
      requiresSorted: true,
      description: 'Repeatedly divides the search interval in half. Requires a sorted array.'
    },
    jump: {
      name: 'Jump Search',
      timeComplexity: { best: 'O(1)', average: 'O(√n)', worst: 'O(√n)' },
      spaceComplexity: 'O(1)',
      requiresSorted: true,
      description: 'Jumps ahead by fixed steps, then does linear search in the identified block.'
    },
    interpolation: {
      name: 'Interpolation Search',
      timeComplexity: { best: 'O(1)', average: 'O(log log n)', worst: 'O(n)' },
      spaceComplexity: 'O(1)',
      requiresSorted: true,
      description: 'Improved binary search that estimates the position of the target using interpolation formula.'
    }
  },

  linearSearch(arr, target) {
    const steps = [];
    let comparisons = 0;
    for (let i = 0; i < arr.length; i++) {
      comparisons++;
      steps.push({ array: [...arr], current: i, found: -1, range: [], comparisons, log: `Checking index ${i}: arr[${i}]=${arr[i]} == ${target}?` });
      if (arr[i] === target) {
        steps.push({ array: [...arr], current: -1, found: i, range: [], comparisons, log: `Found ${target} at index ${i}!`, type: 'success' });
        return { steps, result: i, comparisons };
      }
    }
    steps.push({ array: [...arr], current: -1, found: -1, range: [], comparisons, log: `${target} not found in array`, type: 'warning' });
    return { steps, result: -1, comparisons };
  },

  binarySearch(arr, target) {
    const steps = [];
    const sorted = [...arr].sort((a,b) => a-b);
    let low = 0, high = sorted.length - 1, comparisons = 0;

    steps.push({ array: [...sorted], current: -1, found: -1, range: [low, high], comparisons, log: `Array sorted. Searching for ${target} in [${low}, ${high}]` });

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      comparisons++;
      steps.push({ array: [...sorted], current: mid, found: -1, range: [low, high], comparisons, log: `mid=${mid}, arr[mid]=${sorted[mid]}, range=[${low},${high}]` });
      if (sorted[mid] === target) {
        steps.push({ array: [...sorted], current: -1, found: mid, range: [low, high], comparisons, log: `Found ${target} at index ${mid}!`, type: 'success' });
        return { steps, result: mid, comparisons };
      } else if (sorted[mid] < target) {
        steps.push({ array: [...sorted], current: mid, found: -1, range: [mid+1, high], comparisons, log: `${sorted[mid]} < ${target}, search right half [${mid+1}, ${high}]` });
        low = mid + 1;
      } else {
        steps.push({ array: [...sorted], current: mid, found: -1, range: [low, mid-1], comparisons, log: `${sorted[mid]} > ${target}, search left half [${low}, ${mid-1}]` });
        high = mid - 1;
      }
    }
    steps.push({ array: [...sorted], current: -1, found: -1, range: [], comparisons, log: `${target} not found`, type: 'warning' });
    return { steps, result: -1, comparisons };
  },

  jumpSearch(arr, target) {
    const steps = [];
    const sorted = [...arr].sort((a,b) => a-b);
    const n = sorted.length;
    const step = Math.floor(Math.sqrt(n));
    let prev = 0, comparisons = 0;

    steps.push({ array: [...sorted], current: -1, found: -1, range: [], comparisons, log: `Jump step = √${n} ≈ ${step}` });

    while (sorted[Math.min(step, n)-1] < target) {
      comparisons++;
      steps.push({ array: [...sorted], current: Math.min(step, n)-1, found: -1, range: [prev, Math.min(step,n)-1], comparisons, log: `Jumping: arr[${Math.min(step,n)-1}]=${sorted[Math.min(step,n)-1]} < ${target}` });
      prev = step;
      if (prev >= n) {
        steps.push({ array: [...sorted], current: -1, found: -1, range: [], comparisons, log: `${target} not found`, type: 'warning' });
        return { steps, result: -1, comparisons };
      }
    }

    steps.push({ array: [...sorted], current: prev, found: -1, range: [prev, Math.min(step,n)-1], comparisons, log: `Linear search in block [${prev}, ${Math.min(step,n)-1}]` });

    while (sorted[prev] < target) {
      comparisons++;
      steps.push({ array: [...sorted], current: prev, found: -1, range: [prev, Math.min(step,n)-1], comparisons, log: `Checking arr[${prev}]=${sorted[prev]}` });
      prev++;
      if (prev === Math.min(step, n)) {
        steps.push({ array: [...sorted], current: -1, found: -1, range: [], comparisons, log: `${target} not found`, type: 'warning' });
        return { steps, result: -1, comparisons };
      }
    }

    comparisons++;
    if (sorted[prev] === target) {
      steps.push({ array: [...sorted], current: -1, found: prev, range: [], comparisons, log: `Found ${target} at index ${prev}!`, type: 'success' });
      return { steps, result: prev, comparisons };
    }
    steps.push({ array: [...sorted], current: -1, found: -1, range: [], comparisons, log: `${target} not found`, type: 'warning' });
    return { steps, result: -1, comparisons };
  },

  interpolationSearch(arr, target) {
    const steps = [];
    const sorted = [...arr].sort((a,b) => a-b);
    let low = 0, high = sorted.length - 1, comparisons = 0;

    steps.push({ array: [...sorted], current: -1, found: -1, range: [low, high], comparisons, log: `Interpolation search for ${target}` });

    while (low <= high && target >= sorted[low] && target <= sorted[high]) {
      if (low === high) {
        comparisons++;
        if (sorted[low] === target) {
          steps.push({ array: [...sorted], current: -1, found: low, range: [], comparisons, log: `Found ${target} at index ${low}!`, type: 'success' });
          return { steps, result: low, comparisons };
        }
        break;
      }
      const pos = low + Math.floor(((target - sorted[low]) * (high - low)) / (sorted[high] - sorted[low]));
      comparisons++;
      steps.push({ array: [...sorted], current: pos, found: -1, range: [low, high], comparisons, log: `Interpolated pos=${pos}, arr[${pos}]=${sorted[pos]}` });
      if (sorted[pos] === target) {
        steps.push({ array: [...sorted], current: -1, found: pos, range: [], comparisons, log: `Found ${target} at index ${pos}!`, type: 'success' });
        return { steps, result: pos, comparisons };
      }
      if (sorted[pos] < target) { low = pos + 1; steps.push({ array: [...sorted], current: pos, found: -1, range: [low, high], comparisons, log: `${sorted[pos]} < ${target}, search right` }); }
      else { high = pos - 1; steps.push({ array: [...sorted], current: pos, found: -1, range: [low, high], comparisons, log: `${sorted[pos]} > ${target}, search left` }); }
    }
    steps.push({ array: [...sorted], current: -1, found: -1, range: [], comparisons, log: `${target} not found`, type: 'warning' });
    return { steps, result: -1, comparisons };
  },

  run(name, arr, target) {
    const t0 = performance.now();
    let res;
    switch(name) {
      case 'linear': res = this.linearSearch(arr, target); break;
      case 'binary': res = this.binarySearch(arr, target); break;
      case 'jump': res = this.jumpSearch(arr, target); break;
      case 'interpolation': res = this.interpolationSearch(arr, target); break;
      default: return null;
    }
    const time = performance.now() - t0;
    return { ...res, time, meta: this.metadata[name] };
  }
};
