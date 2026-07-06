/* ===== LEARN MODULE ===== */
window.Learn = (function () {

  const topics = {
    sorting: {
      label: 'Sorting Algorithms',
      items: [
        { id: 'bubble', name: 'Bubble Sort' },
        { id: 'selection', name: 'Selection Sort' },
        { id: 'insertion', name: 'Insertion Sort' },
        { id: 'merge', name: 'Merge Sort' },
        { id: 'quick', name: 'Quick Sort' },
        { id: 'heap', name: 'Heap Sort' }
      ]
    },
    searching: {
      label: 'Searching Algorithms',
      items: [
        { id: 'linear', name: 'Linear Search' },
        { id: 'binary', name: 'Binary Search' },
        { id: 'jump', name: 'Jump Search' },
        { id: 'interpolation', name: 'Interpolation Search' }
      ]
    },
    graph: {
      label: 'Graph Algorithms',
      items: [
        { id: 'bfs', name: 'BFS' },
        { id: 'dfs', name: 'DFS' },
        { id: 'dijkstra', name: "Dijkstra's Shortest Path" },
        { id: 'kruskal', name: "Kruskal's MST" },
        { id: 'prim', name: "Prim's MST" }
      ]
    },
    dp: {
      label: 'Dynamic Programming',
      items: [
        { id: 'fibonacci', name: 'Fibonacci (DP)' },
        { id: 'knapsack', name: '0/1 Knapsack' },
        { id: 'lcs', name: 'Longest Common Subsequence' },
        { id: 'lis', name: 'Longest Increasing Subsequence' },
        { id: 'coinchange', name: 'Coin Change' }
      ]
    },
    greedy: {
      label: 'Greedy Algorithms',
      items: [
        { id: 'activity', name: 'Activity Selection' },
        { id: 'huffman', name: 'Huffman Coding' },
        { id: 'fractional', name: 'Fractional Knapsack' }
      ]
    },
    ml: {
      label: 'Machine Learning',
      items: [
        { id: 'knn', name: 'K-Nearest Neighbors' },
        { id: 'kmeans', name: 'K-Means Clustering' },
        { id: 'linearreg', name: 'Linear Regression' },
        { id: 'naivebayes', name: 'Naive Bayes' }
      ]
    }
  };

  const articles = {
    bubble: {
      title: 'Bubble Sort', category: 'Sorting',
      complexity: { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)' }, stable: true,
      content: `<p>Bubble Sort is the simplest comparison-based sorting algorithm. It works by repeatedly stepping through the list, comparing adjacent elements and swapping them if they are in the wrong order. The largest unsorted element "bubbles up" to its correct position in each pass.</p>
        <h2>How It Works</h2>
        <p>After each outer iteration, the largest element settles at the end. An early exit optimization stops the algorithm if no swaps occur in a full pass — giving O(n) on nearly sorted data.</p>
        <h2>Pseudocode</h2>
        <pre><code>for i from 0 to n-1:
  swapped = false
  for j from 0 to n-i-2:
    if arr[j] > arr[j+1]:
      swap(arr[j], arr[j+1])
      swapped = true
  if not swapped: break   // Already sorted</code></pre>
        <h2>When to Use</h2>
        <ul>
          <li>Teaching and education — conceptually simple</li>
          <li>Nearly sorted arrays (benefits from early exit)</li>
          <li>When simplicity beats performance needs</li>
        </ul>
        <h2>Key Properties</h2>
        <ul>
          <li><strong>Stable:</strong> Equal elements maintain their relative order</li>
          <li><strong>In-place:</strong> O(1) extra memory</li>
          <li><strong>Adaptive:</strong> Best case O(n) with optimization</li>
        </ul>`
    },
    selection: {
      title: 'Selection Sort', category: 'Sorting',
      complexity: { best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)' }, stable: false,
      content: `<p>Selection Sort divides the array into sorted and unsorted regions. It repeatedly finds the minimum element from the unsorted region and moves it to the beginning of the sorted region.</p>
        <h2>How It Works</h2>
        <p>For position i, scan arr[i..n-1] to find the minimum, then swap it with arr[i]. After n-1 iterations the array is sorted. Unlike Bubble Sort, it makes at most n-1 swaps regardless of input.</p>
        <h2>Pseudocode</h2>
        <pre><code>for i from 0 to n-2:
  minIdx = i
  for j from i+1 to n-1:
    if arr[j] < arr[minIdx]:
      minIdx = j
  swap(arr[i], arr[minIdx])</code></pre>
        <h2>Key Property: Minimal Swaps</h2>
        <p>Selection Sort always performs exactly n-1 swaps. This makes it ideal when write operations are expensive (e.g., flash memory).</p>`
    },
    insertion: {
      title: 'Insertion Sort', category: 'Sorting',
      complexity: { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)' }, stable: true,
      content: `<p>Insertion Sort builds the sorted array one element at a time. It picks each element and inserts it into its correct position among the already-sorted elements — like sorting a hand of playing cards.</p>
        <h2>Pseudocode</h2>
        <pre><code>for i from 1 to n-1:
  key = arr[i]
  j = i - 1
  while j >= 0 and arr[j] > key:
    arr[j+1] = arr[j]
    j--
  arr[j+1] = key</code></pre>
        <h2>When to Use</h2>
        <ul>
          <li>Small arrays (n &lt; 20) — low constant factors</li>
          <li>Nearly sorted data — approaches O(n)</li>
          <li>Online algorithms — can sort while data arrives</li>
          <li>Used as a subroutine in Timsort and Introsort</li>
        </ul>`
    },
    merge: {
      title: 'Merge Sort', category: 'Sorting',
      complexity: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' }, stable: true,
      content: `<p>Merge Sort is a divide-and-conquer algorithm. It splits the array in half, recursively sorts each half, then merges the sorted halves. The key insight: merging two sorted arrays is O(n), and we recurse O(log n) levels deep.</p>
        <h2>Pseudocode</h2>
        <pre><code>function mergeSort(arr, l, r):
  if l >= r: return
  mid = (l + r) / 2
  mergeSort(arr, l, mid)
  mergeSort(arr, mid+1, r)
  merge(arr, l, mid, r)   // Merge sorted halves</code></pre>
        <h2>Advantages</h2>
        <ul>
          <li>Guaranteed O(n log n) — no worst-case degradation</li>
          <li>Stable sort — preserves order of equal elements</li>
          <li>Excellent for linked lists (no random access needed)</li>
          <li>Foundation for external sorting (large datasets on disk)</li>
        </ul>
        <h2>Disadvantage</h2>
        <p>Requires O(n) extra space for the merge step. Not in-place.</p>`
    },
    quick: {
      title: 'Quick Sort', category: 'Sorting',
      complexity: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)' }, stable: false,
      content: `<p>Quick Sort is the fastest sorting algorithm in practice. It picks a pivot, partitions the array so all elements smaller than pivot come before it, then recursively sorts each side.</p>
        <h2>Partition Step</h2>
        <pre><code>function partition(arr, low, high):
  pivot = arr[high]
  i = low - 1
  for j from low to high-1:
    if arr[j] <= pivot:
      i++; swap(arr[i], arr[j])
  swap(arr[i+1], arr[high])
  return i + 1

function quickSort(arr, low, high):
  if low < high:
    pi = partition(arr, low, high)
    quickSort(arr, low, pi-1)
    quickSort(arr, pi+1, high)</code></pre>
        <h2>Pivot Selection Strategies</h2>
        <ul>
          <li><strong>Last element:</strong> Simple, but O(n²) on sorted arrays</li>
          <li><strong>Random element:</strong> Avoids worst case in practice</li>
          <li><strong>Median-of-three:</strong> Good balance, used in practice</li>
        </ul>`
    },
    heap: {
      title: 'Heap Sort', category: 'Sorting',
      complexity: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)' }, stable: false,
      content: `<p>Heap Sort uses the binary heap data structure. It first builds a max-heap from the array (ensuring the largest element is always at root), then repeatedly extracts the maximum to build the sorted array in-place.</p>
        <h2>Pseudocode</h2>
        <pre><code>// Phase 1: Build max-heap
for i from n/2-1 downto 0:
  heapify(arr, n, i)

// Phase 2: Extract elements
for i from n-1 downto 1:
  swap(arr[0], arr[i])   // Move max to end
  heapify(arr, i, 0)     // Restore heap property</code></pre>
        <h2>heapify Function</h2>
        <pre><code>function heapify(arr, n, i):
  largest = i
  left = 2*i + 1, right = 2*i + 2
  if left < n and arr[left] > arr[largest]: largest = left
  if right < n and arr[right] > arr[largest]: largest = right
  if largest != i:
    swap(arr[i], arr[largest])
    heapify(arr, n, largest)</code></pre>
        <h2>Key Properties</h2>
        <ul>
          <li>In-place O(1) extra space</li>
          <li>Guaranteed O(n log n) regardless of input</li>
          <li>Not stable — poor cache performance vs Quick Sort</li>
        </ul>`
    },
    linear: {
      title: 'Linear Search', category: 'Searching',
      complexity: { best: 'O(1)', avg: 'O(n)', worst: 'O(n)', space: 'O(1)' }, stable: true,
      content: `<p>Linear Search sequentially checks each element until the target is found or the list ends. It is the simplest search and works on unsorted data.</p>
        <h2>Pseudocode</h2>
        <pre><code>for i from 0 to n-1:
  if arr[i] == target:
    return i
return -1</code></pre>
        <h2>When to Use</h2>
        <ul>
          <li>Unsorted or unindexed data</li>
          <li>Small datasets where sorting overhead is not worth it</li>
          <li>Linked lists (no random access)</li>
          <li>One-time searches</li>
        </ul>`
    },
    binary: {
      title: 'Binary Search', category: 'Searching',
      complexity: { best: 'O(1)', avg: 'O(log n)', worst: 'O(log n)', space: 'O(1)' }, stable: true,
      content: `<p>Binary Search efficiently finds a target in a sorted array by repeatedly halving the search space. With each comparison, half the remaining elements are eliminated.</p>
        <h2>Pseudocode</h2>
        <pre><code>low = 0, high = n - 1
while low <= high:
  mid = (low + high) / 2
  if arr[mid] == target: return mid
  elif arr[mid] < target: low = mid + 1
  else: high = mid - 1
return -1  // Not found</code></pre>
        <h2>Why O(log n)?</h2>
        <p>Each step halves the search space. Starting with n elements, after k steps we have n/2^k elements. When n/2^k = 1, k = log₂(n).</p>
        <h2>Requirements</h2>
        <ul>
          <li>Array must be sorted</li>
          <li>Random access (arrays, not linked lists)</li>
        </ul>`
    },
    jump: {
      title: 'Jump Search', category: 'Searching',
      complexity: { best: 'O(1)', avg: 'O(√n)', worst: 'O(√n)', space: 'O(1)' }, stable: true,
      content: `<p>Jump Search works on sorted arrays. It jumps ahead by √n steps to find the block containing the target, then performs linear search in that block.</p>
        <h2>Pseudocode</h2>
        <pre><code>step = √n
prev = 0
while arr[min(step, n)-1] < target:
  prev = step; step += √n
  if prev >= n: return -1
// Linear search in block [prev, step]
while arr[prev] < target:
  prev++
  if prev == min(step, n): return -1
if arr[prev] == target: return prev
return -1</code></pre>
        <h2>Why √n Jumps?</h2>
        <p>With block size b, we make n/b jumps forward and b-1 linear steps. Total: n/b + b. Minimize by setting b = √n, giving O(√n) total.</p>`
    },
    interpolation: {
      title: 'Interpolation Search', category: 'Searching',
      complexity: { best: 'O(1)', avg: 'O(log log n)', worst: 'O(n)', space: 'O(1)' }, stable: true,
      content: `<p>Interpolation Search improves upon Binary Search by estimating where the target might be based on its value, similar to how humans search a phone book.</p>
        <h2>Interpolation Formula</h2>
        <pre><code>pos = low + ((target - arr[low]) * (high - low)) 
           / (arr[high] - arr[low])</code></pre>
        <h2>When is it O(log log n)?</h2>
        <p>When data is uniformly distributed. Each step reduces the search space by a square root, giving O(log log n) in the average case — much faster than Binary Search's O(log n).</p>
        <h2>Worst Case O(n)</h2>
        <p>When data is not uniformly distributed (e.g., exponentially distributed), the interpolated position may always be at one extreme, degrading to O(n).</p>`
    },
    bfs: {
      title: 'Breadth-First Search', category: 'Graph',
      complexity: { best: 'O(V+E)', avg: 'O(V+E)', worst: 'O(V+E)', space: 'O(V)' }, stable: true,
      content: `<p>BFS explores a graph level by level, visiting all neighbors before going deeper. It uses a queue and guarantees shortest path in unweighted graphs.</p>
        <h2>Pseudocode</h2>
        <pre><code>queue = [start], visited = {start}
while queue not empty:
  node = queue.dequeue()
  process(node)
  for neighbor in adj[node]:
    if neighbor not visited:
      visited.add(neighbor)
      queue.enqueue(neighbor)</code></pre>
        <h2>Applications</h2>
        <ul>
          <li>Shortest path in unweighted graphs</li>
          <li>Level-order tree traversal</li>
          <li>Finding all connected components</li>
          <li>Web crawlers, social network analysis</li>
          <li>Bipartite graph checking</li>
        </ul>`
    },
    dfs: {
      title: 'Depth-First Search', category: 'Graph',
      complexity: { best: 'O(V+E)', avg: 'O(V+E)', worst: 'O(V+E)', space: 'O(V)' }, stable: true,
      content: `<p>DFS explores as far as possible along each branch before backtracking. It uses a stack (implicit via recursion).</p>
        <h2>Pseudocode</h2>
        <pre><code>function dfs(node, visited):
  visited.add(node)
  process(node)
  for neighbor in adj[node]:
    if neighbor not visited:
      dfs(neighbor, visited)</code></pre>
        <h2>Applications</h2>
        <ul>
          <li>Topological sorting</li>
          <li>Cycle detection in directed/undirected graphs</li>
          <li>Maze and puzzle solving</li>
          <li>Finding strongly connected components (Tarjan, Kosaraju)</li>
          <li>Backtracking problems</li>
        </ul>`
    },
    dijkstra: {
      title: "Dijkstra's Algorithm", category: 'Graph',
      complexity: { best: 'O(V²)', avg: 'O((V+E) log V)', worst: 'O(V²)', space: 'O(V)' }, stable: true,
      content: `<p>Dijkstra's algorithm finds the shortest path from a source node to all other nodes in a weighted graph. It uses a greedy approach, always extending the shortest known path.</p>
        <h2>Pseudocode</h2>
        <pre><code>dist[source] = 0, dist[all others] = ∞
while unvisited nodes exist:
  u = unvisited node with minimum dist
  mark u as visited
  for each neighbor v of u:
    if dist[u] + weight(u,v) < dist[v]:
      dist[v] = dist[u] + weight(u,v)   // Relaxation</code></pre>
        <h2>Complexity</h2>
        <ul>
          <li>Simple array: O(V²)</li>
          <li>Binary heap: O((V+E) log V)</li>
          <li>Fibonacci heap: O(E + V log V)</li>
        </ul>
        <h2>Limitation</h2>
        <p>Does not work with negative edge weights. Use Bellman-Ford for negative weights.</p>`
    },
    kruskal: {
      title: "Kruskal's MST Algorithm", category: 'Graph',
      complexity: { best: 'O(E log E)', avg: 'O(E log E)', worst: 'O(E log E)', space: 'O(V)' }, stable: true,
      content: `<p>Kruskal's algorithm finds the Minimum Spanning Tree by sorting all edges by weight and adding them one by one, skipping edges that would form a cycle.</p>
        <h2>Pseudocode</h2>
        <pre><code>Sort all edges by weight
MST = {}
for each edge (u, v, w) in sorted order:
  if adding (u,v) doesn't form a cycle:
    MST.add(u, v, w)
    union(u, v)  // Union-Find</code></pre>
        <h2>Union-Find Data Structure</h2>
        <p>Cycle detection uses Union-Find (Disjoint Set Union). Two nodes are in the same set if they're already connected — adding an edge between them would form a cycle.</p>`
    },
    prim: {
      title: "Prim's MST Algorithm", category: 'Graph',
      complexity: { best: 'O(V²)', avg: 'O(E log V)', worst: 'O(V²)', space: 'O(V)' }, stable: true,
      content: `<p>Prim's algorithm builds the MST by starting from an arbitrary node and greedily adding the cheapest edge that connects a new node to the current tree.</p>
        <h2>Pseudocode</h2>
        <pre><code>inMST = {start}, MST = {}
while MST.size < V-1:
  find min-weight edge (u, v) where u in MST, v not in MST
  MST.add(u, v)
  inMST.add(v)</code></pre>
        <h2>Kruskal vs Prim</h2>
        <ul>
          <li>Prim is better for dense graphs (many edges)</li>
          <li>Kruskal is better for sparse graphs</li>
          <li>Both produce a valid MST</li>
        </ul>`
    },
    fibonacci: {
      title: 'Fibonacci — Dynamic Programming', category: 'DP',
      complexity: { best: 'O(n)', avg: 'O(n)', worst: 'O(n)', space: 'O(n)' }, stable: true,
      content: `<p>Computing Fibonacci naively has O(2^n) time due to overlapping subproblems. DP stores each result once, reducing to O(n).</p>
        <h2>Naive vs DP</h2>
        <pre><code>// Naive: O(2^n) - exponential
function fib(n):
  if n <= 1: return n
  return fib(n-1) + fib(n-2)

// Bottom-up DP: O(n)
dp[0] = 0, dp[1] = 1
for i from 2 to n:
  dp[i] = dp[i-1] + dp[i-2]</code></pre>
        <h2>Space Optimization</h2>
        <p>We only need the last two values, reducing space to O(1):</p>
        <pre><code>a, b = 0, 1
for i from 2 to n:
  a, b = b, a + b
return b</code></pre>`
    },
    knapsack: {
      title: '0/1 Knapsack Problem', category: 'DP',
      complexity: { best: 'O(nW)', avg: 'O(nW)', worst: 'O(nW)', space: 'O(nW)' }, stable: true,
      content: `<p>Given n items with weights and values, and a knapsack of capacity W, find the maximum value subset that fits without exceeding weight limit.</p>
        <h2>Recurrence Relation</h2>
        <pre><code>dp[i][w] = max(
  dp[i-1][w],                     // Skip item i
  dp[i-1][w - weights[i]] + values[i]  // Take item i (if fits)
)
Base case: dp[0][w] = 0 for all w</code></pre>
        <h2>Key Insight</h2>
        <p>The "0/1" constraint means each item is either taken or not (no fractions). This requires DP — a greedy approach does not guarantee optimality here.</p>`
    },
    lcs: {
      title: 'Longest Common Subsequence', category: 'DP',
      complexity: { best: 'O(mn)', avg: 'O(mn)', worst: 'O(mn)', space: 'O(mn)' }, stable: true,
      content: `<p>LCS finds the longest subsequence present in both strings (not necessarily contiguous). It's foundational in diff algorithms and bioinformatics.</p>
        <h2>Recurrence</h2>
        <pre><code>if X[i] == Y[j]:
  dp[i][j] = dp[i-1][j-1] + 1
else:
  dp[i][j] = max(dp[i-1][j], dp[i][j-1])</code></pre>
        <h2>Example</h2>
        <p>LCS("ABCBDAB", "BDCAB") = "BCAB" or "BDAB" (length 4)</p>
        <h2>Applications</h2>
        <ul>
          <li>Git diff and patch tools</li>
          <li>DNA sequence alignment</li>
          <li>File comparison utilities</li>
        </ul>`
    },
    lis: {
      title: 'Longest Increasing Subsequence', category: 'DP',
      complexity: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)', space: 'O(n)' }, stable: true,
      content: `<p>LIS finds the length of the longest subsequence of a given sequence such that all elements are in strictly increasing order.</p>
        <h2>O(n²) DP Approach</h2>
        <pre><code>dp[i] = 1  // Minimum LIS ending at index i
for i from 1 to n-1:
  for j from 0 to i-1:
    if arr[j] < arr[i]:
      dp[i] = max(dp[i], dp[j] + 1)
return max(dp)</code></pre>
        <h2>O(n log n) Approach</h2>
        <p>Using patience sorting + binary search, we can achieve O(n log n) by maintaining a list of "tails" of potential increasing subsequences.</p>`
    },
    coinchange: {
      title: 'Coin Change Problem', category: 'DP',
      complexity: { best: 'O(nA)', avg: 'O(nA)', worst: 'O(nA)', space: 'O(A)' }, stable: true,
      content: `<p>Given coin denominations and a target amount, find the minimum number of coins needed to make that amount.</p>
        <h2>Recurrence</h2>
        <pre><code>dp[0] = 0, dp[i] = ∞ for i > 0
for amount from 1 to target:
  for each coin c:
    if c <= amount:
      dp[amount] = min(dp[amount], dp[amount - c] + 1)</code></pre>
        <h2>Why Greedy Fails</h2>
        <p>Greedy (always take largest coin) fails for some denominations. E.g., coins [1, 3, 4] for amount 6: Greedy → 4+1+1=3 coins, DP → 3+3=2 coins.</p>`
    },
    activity: {
      title: 'Activity Selection Problem', category: 'Greedy',
      complexity: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)' }, stable: true,
      content: `<p>Given n activities with start and finish times, select the maximum number of non-overlapping activities.</p>
        <h2>Greedy Strategy</h2>
        <p>Always select the activity that finishes earliest. This greedy choice is optimal — choosing the earliest-finishing activity leaves maximum time for remaining activities.</p>
        <h2>Pseudocode</h2>
        <pre><code>Sort activities by finish time
selected = [first activity]
lastEnd = activities[0].end
for each activity a in sorted order:
  if a.start >= lastEnd:
    selected.add(a)
    lastEnd = a.end</code></pre>
        <h2>Proof of Optimality</h2>
        <p>If we replace the earliest-finishing activity with any other in an optimal solution, the result still works. Thus, greedy is optimal by exchange argument.</p>`
    },
    huffman: {
      title: 'Huffman Coding', category: 'Greedy',
      complexity: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' }, stable: true,
      content: `<p>Huffman Coding is a lossless data compression algorithm. It assigns shorter codes to more frequent characters and longer codes to rare ones, using a priority queue to build a prefix-free binary tree.</p>
        <h2>Algorithm</h2>
        <pre><code>1. Create leaf nodes for each character with their frequency
2. Build a min-heap / priority queue
3. While more than 1 node in queue:
   a. Extract two nodes with minimum frequency
   b. Create new internal node with freq = sum of both
   c. Left child = first, right child = second
   d. Insert new node back
4. Remaining node is the root — assign codes by traversal</code></pre>
        <h2>Property: Prefix-Free</h2>
        <p>No codeword is a prefix of another — this allows unambiguous decoding without delimiters.</p>`
    },
    fractional: {
      title: 'Fractional Knapsack', category: 'Greedy',
      complexity: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)' }, stable: true,
      content: `<p>Unlike 0/1 Knapsack, in Fractional Knapsack you can take fractions of items. This allows a greedy approach to be optimal.</p>
        <h2>Greedy Strategy</h2>
        <p>Sort items by value/weight ratio (descending). Fill the knapsack by taking as much as possible of each item in order.</p>
        <h2>Pseudocode</h2>
        <pre><code>Sort items by value/weight ratio (desc)
totalValue = 0, remaining = capacity
for each item i in sorted order:
  take = min(item.weight, remaining)
  totalValue += (take / item.weight) * item.value
  remaining -= take
  if remaining == 0: break</code></pre>
        <h2>Why Greedy Works Here</h2>
        <p>Because fractions are allowed, taking items by ratio maximizes value per unit weight — a local optimal choice that leads to global optimum.</p>`
    },
    knn: {
      title: 'K-Nearest Neighbors', category: 'Machine Learning',
      complexity: { best: 'O(n)', avg: 'O(n·d)', worst: 'O(n·d)', space: 'O(n)' }, stable: true,
      content: `<p>KNN is a non-parametric, lazy learning algorithm. To classify a new point, it finds the k closest training points by distance and takes a majority vote.</p>
        <h2>Algorithm</h2>
        <pre><code>for each test point p:
  distances = [dist(p, train_i) for all i]
  sort by distance
  k_nearest = first k neighbors
  predict = majority_class(k_nearest)</code></pre>
        <h2>Choosing K</h2>
        <ul>
          <li>Small k: low bias, high variance (overfitting)</li>
          <li>Large k: high bias, low variance (underfitting)</li>
          <li>Use odd k to avoid ties in binary classification</li>
          <li>Use cross-validation to find optimal k</li>
        </ul>
        <h2>Distance Metrics</h2>
        <ul>
          <li><strong>Euclidean:</strong> √Σ(xᵢ - yᵢ)² — most common</li>
          <li><strong>Manhattan:</strong> Σ|xᵢ - yᵢ| — robust to outliers</li>
          <li><strong>Minkowski:</strong> Generalization of both</li>
        </ul>`
    },
    kmeans: {
      title: 'K-Means Clustering', category: 'Machine Learning',
      complexity: { best: 'O(nkt)', avg: 'O(nkt)', worst: 'O(n²kt)', space: 'O(n+k)' }, stable: true,
      content: `<p>K-Means partitions n data points into k clusters. Each point belongs to the cluster with the nearest centroid. The algorithm alternates between assignment and update steps.</p>
        <h2>Algorithm</h2>
        <pre><code>1. Initialize k centroids (random or k-means++)
2. Repeat until convergence:
   a. Assign each point to nearest centroid
   b. Update centroids = mean of assigned points
3. Converged when assignments don't change</code></pre>
        <h2>Choosing K — Elbow Method</h2>
        <p>Plot inertia (sum of squared distances to centroids) vs k. The "elbow" point where adding more clusters stops significantly reducing inertia is the optimal k.</p>
        <h2>Limitations</h2>
        <ul>
          <li>Assumes spherical clusters of similar size</li>
          <li>Sensitive to initialization (use k-means++)</li>
          <li>Must specify k in advance</li>
        </ul>`
    },
    linearreg: {
      title: 'Linear Regression', category: 'Machine Learning',
      complexity: { best: 'O(n)', avg: 'O(n)', worst: 'O(n²)', space: 'O(1)' }, stable: true,
      content: `<p>Linear Regression models the relationship between dependent variable y and independent variable x as y = mx + b, minimizing the sum of squared residuals.</p>
        <h2>Ordinary Least Squares</h2>
        <pre><code>x̄ = mean(x), ȳ = mean(y)
m = Σ(xᵢ - x̄)(yᵢ - ȳ) / Σ(xᵢ - x̄)²
b = ȳ - m·x̄</code></pre>
        <h2>Evaluation Metrics</h2>
        <ul>
          <li><strong>R²:</strong> Proportion of variance explained. R²=1 is perfect fit.</li>
          <li><strong>MSE:</strong> Mean Squared Error</li>
          <li><strong>RMSE:</strong> Root Mean Squared Error (same units as y)</li>
          <li><strong>MAE:</strong> Mean Absolute Error (robust to outliers)</li>
        </ul>
        <h2>Assumptions</h2>
        <ul>
          <li>Linear relationship between X and Y</li>
          <li>Independence of observations</li>
          <li>Homoscedasticity (constant variance of residuals)</li>
          <li>Normality of residuals</li>
        </ul>`
    },
    naivebayes: {
      title: 'Naive Bayes Classifier', category: 'Machine Learning',
      complexity: { best: 'O(nd)', avg: 'O(nd)', worst: 'O(nd)', space: 'O(nd)' }, stable: true,
      content: `<p>Naive Bayes is a probabilistic classifier based on Bayes' theorem with the "naive" assumption that all features are independent given the class.</p>
        <h2>Bayes' Theorem</h2>
        <pre><code>P(Class | Features) ∝ P(Class) × P(Features | Class)
                     = P(Class) × ΠP(featureᵢ | Class)</code></pre>
        <h2>Gaussian Naive Bayes</h2>
        <p>For continuous features, assumes each feature follows a Gaussian (normal) distribution within each class:</p>
        <pre><code>P(x | class) = (1/√(2πσ²)) × exp(-(x-μ)²/(2σ²))</code></pre>
        <h2>Why "Naive"?</h2>
        <p>The independence assumption is almost always false in practice, but Naive Bayes still works surprisingly well on text classification, spam filtering, and medical diagnosis.</p>
        <h2>Advantages</h2>
        <ul>
          <li>Very fast training and prediction</li>
          <li>Works well with small training data</li>
          <li>Handles multi-class naturally</li>
          <li>Robust to irrelevant features</li>
        </ul>`
    }
  };

  let allTopicItems = [];

  function renderTopics(filter = '') {
    const container = document.getElementById('learn-topics');
    if (!container) return;
    let html = '';
    allTopicItems = [];
    Object.entries(topics).forEach(([cat, group]) => {
      const matching = group.items.filter(item =>
        !filter || item.name.toLowerCase().includes(filter.toLowerCase())
      );
      if (!matching.length) return;
      html += `<div class="learn-topic-group">${group.label}</div>`;
      matching.forEach(item => {
        allTopicItems.push(item.id);
        html += `<div class="learn-topic-item" data-id="${item.id}">${item.name}</div>`;
      });
    });
    container.innerHTML = html || '<div style="padding:12px;color:var(--text3);font-size:12px;">No results found.</div>';
    container.querySelectorAll('.learn-topic-item').forEach(el => {
      el.addEventListener('click', () => {
        container.querySelectorAll('.learn-topic-item').forEach(e => e.classList.remove('active'));
        el.classList.add('active');
        showArticle(el.dataset.id);
      });
    });
  }

  function showArticle(id) {
    const content = document.getElementById('learn-content');
    if (!content) return;
    const article = articles[id];
    if (!article) {
      content.innerHTML = `<div class="learn-placeholder"><span>📖</span><p>Coming soon for "${id}"</p></div>`;
      return;
    }

    const stableTag = article.stable
      ? '<span class="tag tag-green">✓ Stable</span>'
      : '<span class="tag tag-orange">✗ Unstable</span>';

    const complexityColor = (c) => {
      if (!c) return 'var(--text2)';
      if (c.includes('log n') && !c.includes('n²') && !c.includes('n³')) return 'var(--green)';
      if (c.includes('n²') || c.includes('n³') || c === 'O(n)') return 'var(--orange)';
      if (c.includes('2^n') || c.includes('n!')) return 'var(--red)';
      if (c === 'O(1)' || c === 'O(log n)') return 'var(--green)';
      return 'var(--text2)';
    };

    content.innerHTML = `
      <div class="learn-article fade-in">
        <h1>${article.title}</h1>
        <div class="learn-meta">
          <span>📁 ${article.category}</span>
          <span>Best: <code>${article.complexity.best}</code></span>
          <span>Avg: <code>${article.complexity.avg}</code></span>
          <span>Worst: <code>${article.complexity.worst}</code></span>
          <span>Space: <code>${article.complexity.space}</code></span>
          ${stableTag}
        </div>

        <table class="complexity-table">
          <thead>
            <tr><th>Case</th><th>Time Complexity</th><th>Space</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>Best</td>
              <td class="good">${article.complexity.best}</td>
              <td>${article.complexity.space}</td>
            </tr>
            <tr>
              <td>Average</td>
              <td class="ok">${article.complexity.avg}</td>
              <td>${article.complexity.space}</td>
            </tr>
            <tr>
              <td>Worst</td>
              <td class="bad">${article.complexity.worst}</td>
              <td>${article.complexity.space}</td>
            </tr>
          </tbody>
        </table>

        ${article.content}

        <div style="margin-top:28px;padding-top:20px;border-top:1px solid var(--border);display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-primary" onclick="navigateTo('visualizer')">▶ Visualize This Algorithm</button>
          <button class="btn btn-secondary" onclick="navigateTo('comparator')">⚖️ Compare Algorithms</button>
        </div>
      </div>
    `;
  }

  function init() {
    renderTopics();
    const search = document.getElementById('learn-search');
    if (search) {
      search.addEventListener('input', () => renderTopics(search.value));
    }
  }

  return { init, showArticle };
})();
