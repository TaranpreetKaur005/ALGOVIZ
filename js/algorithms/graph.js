/* ===== GRAPH ALGORITHMS ===== */
window.GraphAlgorithms = {

  metadata: {
    bfs: {
      name: 'BFS (Breadth-First Search)',
      timeComplexity: { best: 'O(V+E)', average: 'O(V+E)', worst: 'O(V+E)' },
      spaceComplexity: 'O(V)',
      description: 'Explores all neighbors at the current depth before moving to nodes at the next depth level.'
    },
    dfs: {
      name: 'DFS (Depth-First Search)',
      timeComplexity: { best: 'O(V+E)', average: 'O(V+E)', worst: 'O(V+E)' },
      spaceComplexity: 'O(V)',
      description: 'Explores as far as possible along each branch before backtracking.'
    },
    dijkstra: {
      name: "Dijkstra's Algorithm",
      timeComplexity: { best: 'O(V²)', average: 'O((V+E) log V)', worst: 'O(V²)' },
      spaceComplexity: 'O(V)',
      description: 'Finds the shortest path from a source node to all other nodes in a weighted graph.'
    },
    astar: {
      name: 'A* Search',
      timeComplexity: { best: 'O(E)', average: 'O(E log V)', worst: 'O(V²)' },
      spaceComplexity: 'O(V)',
      description: 'Uses heuristics to find the shortest path more efficiently than Dijkstra.'
    },
    kruskal: {
      name: "Kruskal's MST",
      timeComplexity: { best: 'O(E log E)', average: 'O(E log E)', worst: 'O(E log E)' },
      spaceComplexity: 'O(V)',
      description: 'Finds the Minimum Spanning Tree by sorting edges and adding them if they do not form a cycle.'
    },
    prim: {
      name: "Prim's MST",
      timeComplexity: { best: 'O(V²)', average: 'O(E log V)', worst: 'O(V²)' },
      spaceComplexity: 'O(V)',
      description: 'Builds the Minimum Spanning Tree by greedily adding the cheapest edge from the current tree.'
    }
  },

  // Default graph for visualization
  defaultGraph() {
    return {
      nodes: [
        { id: 0, label: 'A', x: 50, y: 50 },
        { id: 1, label: 'B', x: 25, y: 75 },
        { id: 2, label: 'C', x: 75, y: 75 },
        { id: 3, label: 'D', x: 15, y: 50 },
        { id: 4, label: 'E', x: 50, y: 25 },
        { id: 5, label: 'F', x: 85, y: 50 }
      ],
      edges: [
        { from: 0, to: 1, weight: 4 },
        { from: 0, to: 2, weight: 2 },
        { from: 1, to: 3, weight: 5 },
        { from: 1, to: 2, weight: 1 },
        { from: 2, to: 5, weight: 3 },
        { from: 3, to: 4, weight: 2 },
        { from: 4, to: 0, weight: 3 },
        { from: 5, to: 4, weight: 6 }
      ]
    };
  },

  buildAdjList(graph) {
    const adj = {};
    graph.nodes.forEach(n => adj[n.id] = []);
    graph.edges.forEach(e => {
      adj[e.from].push({ node: e.to, weight: e.weight });
      adj[e.to].push({ node: e.from, weight: e.weight });
    });
    return adj;
  },

  bfs(graph, start = 0) {
    const steps = [];
    const adj = this.buildAdjList(graph);
    const visited = new Set();
    const queue = [start];
    visited.add(start);
    const order = [];
    let iterations = 0;

    steps.push({ visited: [], current: start, queue: [start], path: [], log: `BFS starting from node ${graph.nodes[start].label}` });

    while (queue.length > 0) {
      const node = queue.shift();
      order.push(node);
      iterations++;
      steps.push({ visited: [...visited], current: node, queue: [...queue], path: [...order], log: `Visiting node ${graph.nodes[node].label}`, type: 'highlight' });

      for (const neighbor of adj[node]) {
        if (!visited.has(neighbor.node)) {
          visited.add(neighbor.node);
          queue.push(neighbor.node);
          steps.push({ visited: [...visited], current: node, queue: [...queue], path: [...order], log: `Discovered neighbor ${graph.nodes[neighbor.node].label}, added to queue` });
        }
      }
    }
    steps.push({ visited: [...visited], current: -1, queue: [], path: [...order], log: `BFS complete. Order: ${order.map(i => graph.nodes[i].label).join(' → ')}`, type: 'success' });
    return { steps, result: order.map(i => graph.nodes[i].label).join(' → '), iterations };
  },

  dfs(graph, start = 0) {
    const steps = [];
    const adj = this.buildAdjList(graph);
    const visited = new Set();
    const order = [];
    let iterations = 0;

    steps.push({ visited: [], current: start, queue: [], path: [], log: `DFS starting from node ${graph.nodes[start].label}` });

    const dfsHelper = (node) => {
      visited.add(node);
      order.push(node);
      iterations++;
      steps.push({ visited: [...visited], current: node, queue: [], path: [...order], log: `Visiting node ${graph.nodes[node].label}`, type: 'highlight' });
      for (const neighbor of adj[node]) {
        if (!visited.has(neighbor.node)) {
          steps.push({ visited: [...visited], current: node, queue: [], path: [...order], log: `Exploring edge ${graph.nodes[node].label} → ${graph.nodes[neighbor.node].label}` });
          dfsHelper(neighbor.node);
        }
      }
      steps.push({ visited: [...visited], current: node, queue: [], path: [...order], log: `Backtracking from ${graph.nodes[node].label}` });
    };

    dfsHelper(start);
    steps.push({ visited: [...visited], current: -1, queue: [], path: [...order], log: `DFS complete. Order: ${order.map(i => graph.nodes[i].label).join(' → ')}`, type: 'success' });
    return { steps, result: order.map(i => graph.nodes[i].label).join(' → '), iterations };
  },

  dijkstra(graph, start = 0) {
    const steps = [];
    const adj = this.buildAdjList(graph);
    const dist = {};
    const prev = {};
    const visited = new Set();
    graph.nodes.forEach(n => { dist[n.id] = Infinity; prev[n.id] = null; });
    dist[start] = 0;
    let iterations = 0;

    steps.push({ visited: [], current: start, dist: {...dist}, path: [], log: `Dijkstra from ${graph.nodes[start].label}. Initial distances set to ∞` });

    while (visited.size < graph.nodes.length) {
      let u = -1;
      for (const n of graph.nodes) {
        if (!visited.has(n.id) && (u === -1 || dist[n.id] < dist[u])) u = n.id;
      }
      if (dist[u] === Infinity) break;
      visited.add(u);
      iterations++;
      steps.push({ visited: [...visited], current: u, dist: {...dist}, path: [], log: `Processing node ${graph.nodes[u].label} with dist=${dist[u]}`, type: 'highlight' });

      for (const neighbor of adj[u]) {
        const alt = dist[u] + neighbor.weight;
        if (alt < dist[neighbor.node]) {
          dist[neighbor.node] = alt;
          prev[neighbor.node] = u;
          steps.push({ visited: [...visited], current: u, dist: {...dist}, path: [], log: `Updated dist[${graph.nodes[neighbor.node].label}] = ${alt} via ${graph.nodes[u].label}`, type: 'swap' });
        }
      }
    }

    const result = graph.nodes.map(n => `${n.label}:${dist[n.id] === Infinity ? '∞' : dist[n.id]}`).join(', ');
    steps.push({ visited: [...visited], current: -1, dist: {...dist}, path: [], log: `Shortest distances: ${result}`, type: 'success' });
    return { steps, result, iterations };
  },

  kruskal(graph) {
    const steps = [];
    const edges = [...graph.edges].sort((a,b) => a.weight - b.weight);
    const parent = {};
    const rank = {};
    graph.nodes.forEach(n => { parent[n.id] = n.id; rank[n.id] = 0; });
    const mst = [];
    let totalWeight = 0, iterations = 0;

    const find = (x) => { if (parent[x] !== x) parent[x] = find(parent[x]); return parent[x]; };
    const union = (x, y) => {
      const px = find(x), py = find(y);
      if (rank[px] < rank[py]) parent[px] = py;
      else if (rank[px] > rank[py]) parent[py] = px;
      else { parent[py] = px; rank[px]++; }
    };

    steps.push({ mst: [], current: null, log: `Kruskal's: sorted ${edges.length} edges by weight` });

    for (const edge of edges) {
      iterations++;
      steps.push({ mst: [...mst], current: edge, log: `Considering edge ${graph.nodes[edge.from].label}-${graph.nodes[edge.to].label} (weight=${edge.weight})` });
      if (find(edge.from) !== find(edge.to)) {
        union(edge.from, edge.to);
        mst.push(edge);
        totalWeight += edge.weight;
        steps.push({ mst: [...mst], current: edge, log: `Added edge ${graph.nodes[edge.from].label}-${graph.nodes[edge.to].label} to MST`, type: 'success' });
      } else {
        steps.push({ mst: [...mst], current: edge, log: `Skipped (would form cycle)`, type: 'warning' });
      }
    }
    steps.push({ mst: [...mst], current: null, log: `MST complete. Total weight: ${totalWeight}`, type: 'success' });
    return { steps, result: `MST weight: ${totalWeight}`, iterations };
  },

  prim(graph, start = 0) {
    const steps = [];
    const adj = this.buildAdjList(graph);
    const inMST = new Set([start]);
    const mst = [];
    let totalWeight = 0, iterations = 0;

    steps.push({ mst: [], inMST: [start], current: null, log: `Prim's MST starting from ${graph.nodes[start].label}` });

    while (inMST.size < graph.nodes.length) {
      let minEdge = null;
      for (const u of inMST) {
        for (const neighbor of adj[u]) {
          if (!inMST.has(neighbor.node)) {
            if (!minEdge || neighbor.weight < minEdge.weight) {
              minEdge = { from: u, to: neighbor.node, weight: neighbor.weight };
            }
          }
        }
      }
      if (!minEdge) break;
      inMST.add(minEdge.to);
      mst.push(minEdge);
      totalWeight += minEdge.weight;
      iterations++;
      steps.push({ mst: [...mst], inMST: [...inMST], current: minEdge, log: `Added edge ${graph.nodes[minEdge.from].label}-${graph.nodes[minEdge.to].label} (weight=${minEdge.weight})`, type: 'success' });
    }
    steps.push({ mst: [...mst], inMST: [...inMST], current: null, log: `MST complete. Total weight: ${totalWeight}`, type: 'success' });
    return { steps, result: `MST weight: ${totalWeight}`, iterations };
  },

  run(name, graph, start = 0) {
    const t0 = performance.now();
    let res;
    switch(name) {
      case 'bfs': res = this.bfs(graph, start); break;
      case 'dfs': res = this.dfs(graph, start); break;
      case 'dijkstra': res = this.dijkstra(graph, start); break;
      case 'kruskal': res = this.kruskal(graph); break;
      case 'prim': res = this.prim(graph, start); break;
      default: return null;
    }
    const time = performance.now() - t0;
    return { ...res, time, meta: this.metadata[name] };
  }
};
