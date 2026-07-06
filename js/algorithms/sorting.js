/* ===== SORTING ALGORITHMS ===== */
window.SortingAlgorithms = {

  metadata: {
    bubble: {
      name: 'Bubble Sort',
      timeComplexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)' },
      spaceComplexity: 'O(1)',
      stable: true,
      description: 'Repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order.'
    },
    selection: {
      name: 'Selection Sort',
      timeComplexity: { best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)' },
      spaceComplexity: 'O(1)',
      stable: false,
      description: 'Divides the array into sorted and unsorted parts, repeatedly selects the minimum from the unsorted part.'
    },
    insertion: {
      name: 'Insertion Sort',
      timeComplexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)' },
      spaceComplexity: 'O(1)',
      stable: true,
      description: 'Builds the sorted array one element at a time by inserting each element into its correct position.'
    },
    merge: {
      name: 'Merge Sort',
      timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' },
      spaceComplexity: 'O(n)',
      stable: true,
      description: 'Divides the array in half, recursively sorts each half, then merges the sorted halves.'
    },
    quick: {
      name: 'Quick Sort',
      timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)' },
      spaceComplexity: 'O(log n)',
      stable: false,
      description: 'Picks a pivot element and partitions the array around it, recursively sorting each partition.'
    },
    heap: {
      name: 'Heap Sort',
      timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' },
      spaceComplexity: 'O(1)',
      stable: false,
      description: 'Builds a max-heap from the array, then repeatedly extracts the maximum element.'
    }
  },

  // Returns array of steps: { array, comparing, swapping, sorted, pivot, log, swaps, comparisons }
  bubbleSort(arr) {
    const steps = [];
    const a = [...arr];
    let swaps = 0, comparisons = 0;
    const sorted = new Set();

    for (let i = 0; i < a.length - 1; i++) {
      let swapped = false;
      for (let j = 0; j < a.length - i - 1; j++) {
        comparisons++;
        steps.push({ array: [...a], comparing: [j, j+1], swapping: [], sorted: [...sorted], swaps, comparisons, log: `Comparing a[${j}]=${a[j]} and a[${j+1}]=${a[j+1]}` });
        if (a[j] > a[j+1]) {
          [a[j], a[j+1]] = [a[j+1], a[j]];
          swaps++;
          swapped = true;
          steps.push({ array: [...a], comparing: [], swapping: [j, j+1], sorted: [...sorted], swaps, comparisons, log: `Swapped a[${j}] and a[${j+1}] → [${a[j]}, ${a[j+1]}]`, type: 'swap' });
        }
      }
      sorted.add(a.length - 1 - i);
      if (!swapped) break;
    }
    sorted.add(0);
    steps.push({ array: [...a], comparing: [], swapping: [], sorted: [...Array(a.length).keys()], swaps, comparisons, log: 'Array sorted!', type: 'success' });
    return steps;
  },

  selectionSort(arr) {
    const steps = [];
    const a = [...arr];
    let swaps = 0, comparisons = 0;
    const sorted = new Set();

    for (let i = 0; i < a.length - 1; i++) {
      let minIdx = i;
      for (let j = i + 1; j < a.length; j++) {
        comparisons++;
        steps.push({ array: [...a], comparing: [minIdx, j], swapping: [], sorted: [...sorted], pivot: [i], swaps, comparisons, log: `Finding min: comparing a[${j}]=${a[j]} with current min a[${minIdx}]=${a[minIdx]}` });
        if (a[j] < a[minIdx]) minIdx = j;
      }
      if (minIdx !== i) {
        [a[i], a[minIdx]] = [a[minIdx], a[i]];
        swaps++;
        steps.push({ array: [...a], comparing: [], swapping: [i, minIdx], sorted: [...sorted], swaps, comparisons, log: `Placed min ${a[i]} at position ${i}`, type: 'swap' });
      }
      sorted.add(i);
    }
    sorted.add(a.length - 1);
    steps.push({ array: [...a], comparing: [], swapping: [], sorted: [...Array(a.length).keys()], swaps, comparisons, log: 'Array sorted!', type: 'success' });
    return steps;
  },

  insertionSort(arr) {
    const steps = [];
    const a = [...arr];
    let swaps = 0, comparisons = 0;
    const sorted = new Set([0]);

    for (let i = 1; i < a.length; i++) {
      const key = a[i];
      let j = i - 1;
      steps.push({ array: [...a], comparing: [i], swapping: [], sorted: [...sorted], swaps, comparisons, log: `Inserting key=${key} at position ${i}` });
      while (j >= 0 && a[j] > key) {
        comparisons++;
        steps.push({ array: [...a], comparing: [j, j+1], swapping: [], sorted: [...sorted], swaps, comparisons, log: `a[${j}]=${a[j]} > key=${key}, shifting right` });
        a[j+1] = a[j];
        swaps++;
        steps.push({ array: [...a], comparing: [], swapping: [j, j+1], sorted: [...sorted], swaps, comparisons, log: `Shifted a[${j}]=${a[j]} to position ${j+1}`, type: 'swap' });
        j--;
      }
      a[j+1] = key;
      sorted.add(i);
      steps.push({ array: [...a], comparing: [], swapping: [], sorted: [...sorted], swaps, comparisons, log: `Placed key=${key} at position ${j+1}`, type: 'highlight' });
    }
    steps.push({ array: [...a], comparing: [], swapping: [], sorted: [...Array(a.length).keys()], swaps, comparisons, log: 'Array sorted!', type: 'success' });
    return steps;
  },

  mergeSort(arr) {
    const steps = [];
    const a = [...arr];
    let swaps = 0, comparisons = 0;

    const merge = (arr, l, m, r) => {
      const left = arr.slice(l, m+1);
      const right = arr.slice(m+1, r+1);
      let i = 0, j = 0, k = l;
      while (i < left.length && j < right.length) {
        comparisons++;
        steps.push({ array: [...arr], comparing: [l+i, m+1+j], swapping: [], sorted: [], swaps, comparisons, log: `Merging: comparing ${left[i]} and ${right[j]}` });
        if (left[i] <= right[j]) { arr[k++] = left[i++]; }
        else { arr[k++] = right[j++]; swaps++; }
        steps.push({ array: [...arr], comparing: [], swapping: [k-1], sorted: [], swaps, comparisons, log: `Placed ${arr[k-1]} at position ${k-1}`, type: 'swap' });
      }
      while (i < left.length) { arr[k++] = left[i++]; steps.push({ array: [...arr], comparing: [], swapping: [k-1], sorted: [], swaps, comparisons, log: `Placed ${arr[k-1]}` }); }
      while (j < right.length) { arr[k++] = right[j++]; steps.push({ array: [...arr], comparing: [], swapping: [k-1], sorted: [], swaps, comparisons, log: `Placed ${arr[k-1]}` }); }
    };

    const sort = (arr, l, r) => {
      if (l >= r) return;
      const m = Math.floor((l + r) / 2);
      steps.push({ array: [...arr], comparing: [l, r], swapping: [], sorted: [], swaps, comparisons, log: `Dividing array[${l}..${r}] at mid=${m}` });
      sort(arr, l, m);
      sort(arr, m+1, r);
      merge(arr, l, m, r);
    };

    sort(a, 0, a.length - 1);
    steps.push({ array: [...a], comparing: [], swapping: [], sorted: [...Array(a.length).keys()], swaps, comparisons, log: 'Array sorted!', type: 'success' });
    return steps;
  },

  quickSort(arr) {
    const steps = [];
    const a = [...arr];
    let swaps = 0, comparisons = 0;
    const sortedSet = new Set();

    const partition = (arr, low, high) => {
      const pivot = arr[high];
      steps.push({ array: [...arr], comparing: [], swapping: [], sorted: [...sortedSet], pivot: [high], swaps, comparisons, log: `Pivot selected: ${pivot} at index ${high}` });
      let i = low - 1;
      for (let j = low; j < high; j++) {
        comparisons++;
        steps.push({ array: [...arr], comparing: [j, high], swapping: [], sorted: [...sortedSet], pivot: [high], swaps, comparisons, log: `Comparing a[${j}]=${arr[j]} with pivot=${pivot}` });
        if (arr[j] <= pivot) {
          i++;
          if (i !== j) {
            [arr[i], arr[j]] = [arr[j], arr[i]];
            swaps++;
            steps.push({ array: [...arr], comparing: [], swapping: [i, j], sorted: [...sortedSet], pivot: [high], swaps, comparisons, log: `Swapped a[${i}]=${arr[i]} and a[${j}]=${arr[j]}`, type: 'swap' });
          }
        }
      }
      [arr[i+1], arr[high]] = [arr[high], arr[i+1]];
      swaps++;
      steps.push({ array: [...arr], comparing: [], swapping: [i+1, high], sorted: [...sortedSet], pivot: [i+1], swaps, comparisons, log: `Placed pivot ${pivot} at position ${i+1}`, type: 'swap' });
      sortedSet.add(i+1);
      return i + 1;
    };

    const sort = (arr, low, high) => {
      if (low < high) {
        const pi = partition(arr, low, high);
        sort(arr, low, pi - 1);
        sort(arr, pi + 1, high);
      }
    };

    sort(a, 0, a.length - 1);
    steps.push({ array: [...a], comparing: [], swapping: [], sorted: [...Array(a.length).keys()], swaps, comparisons, log: 'Array sorted!', type: 'success' });
    return steps;
  },

  heapSort(arr) {
    const steps = [];
    const a = [...arr];
    let swaps = 0, comparisons = 0;
    const sorted = new Set();

    const heapify = (arr, n, i) => {
      let largest = i;
      const l = 2*i+1, r = 2*i+2;
      comparisons++;
      steps.push({ array: [...arr], comparing: [i, l < n ? l : i], swapping: [], sorted: [...sorted], swaps, comparisons, log: `Heapifying at index ${i}, n=${n}` });
      if (l < n && arr[l] > arr[largest]) largest = l;
      if (r < n && arr[r] > arr[largest]) { comparisons++; largest = r; }
      if (largest !== i) {
        [arr[i], arr[largest]] = [arr[largest], arr[i]];
        swaps++;
        steps.push({ array: [...arr], comparing: [], swapping: [i, largest], sorted: [...sorted], swaps, comparisons, log: `Swapped a[${i}]=${arr[i]} and a[${largest}]=${arr[largest]}`, type: 'swap' });
        heapify(arr, n, largest);
      }
    };

    for (let i = Math.floor(a.length/2)-1; i >= 0; i--) heapify(a, a.length, i);
    steps.push({ array: [...a], comparing: [], swapping: [], sorted: [...sorted], swaps, comparisons, log: 'Max-heap built' });

    for (let i = a.length-1; i > 0; i--) {
      [a[0], a[i]] = [a[i], a[0]];
      swaps++;
      sorted.add(i);
      steps.push({ array: [...a], comparing: [], swapping: [0, i], sorted: [...sorted], swaps, comparisons, log: `Moved max ${a[i]} to position ${i}`, type: 'swap' });
      heapify(a, i, 0);
    }
    sorted.add(0);
    steps.push({ array: [...a], comparing: [], swapping: [], sorted: [...Array(a.length).keys()], swaps, comparisons, log: 'Array sorted!', type: 'success' });
    return steps;
  },

  run(name, arr) {
    const t0 = performance.now();
    let steps;
    switch(name) {
      case 'bubble': steps = this.bubbleSort(arr); break;
      case 'selection': steps = this.selectionSort(arr); break;
      case 'insertion': steps = this.insertionSort(arr); break;
      case 'merge': steps = this.mergeSort(arr); break;
      case 'quick': steps = this.quickSort(arr); break;
      case 'heap': steps = this.heapSort(arr); break;
      default: return null;
    }
    const time = performance.now() - t0;
    return { steps, time, result: steps[steps.length-1].array, meta: this.metadata[name] };
  }
};
