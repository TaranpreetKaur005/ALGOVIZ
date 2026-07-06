/* ===== MACHINE LEARNING ALGORITHMS ===== */
window.MLAlgorithms = {

  metadata: {
    knn: {
      name: 'K-Nearest Neighbors',
      timeComplexity: { best: 'O(n)', average: 'O(n·d)', worst: 'O(n·d)' },
      spaceComplexity: 'O(n)',
      description: 'Classifies a data point based on the majority class of its k nearest neighbors.'
    },
    kmeans: {
      name: 'K-Means Clustering',
      timeComplexity: { best: 'O(nkt)', average: 'O(nkt)', worst: 'O(n²kt)' },
      spaceComplexity: 'O(n+k)',
      description: 'Partitions data into k clusters by iteratively updating cluster centroids.'
    },
    linearreg: {
      name: 'Linear Regression',
      timeComplexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n²)' },
      spaceComplexity: 'O(1)',
      description: 'Fits a linear model to data by minimizing the sum of squared residuals.'
    },
    naivebayes: {
      name: 'Naive Bayes',
      timeComplexity: { best: 'O(nd)', average: 'O(nd)', worst: 'O(nd)' },
      spaceComplexity: 'O(nd)',
      description: 'Probabilistic classifier based on Bayes theorem with independence assumptions.'
    }
  },

  // Euclidean distance
  distance(a, b) {
    return Math.sqrt(a.reduce((sum, v, i) => sum + (v - b[i]) ** 2, 0));
  },

  knn(trainData, trainLabels, testData, k = 3) {
    const steps = [];
    const predictions = [];
    let iterations = 0;

    steps.push({ log: `KNN: k=${k}, training samples=${trainData.length}, test samples=${testData.length}` });

    for (let t = 0; t < testData.length; t++) {
      const point = testData[t];
      const distances = trainData.map((train, i) => ({
        index: i, label: trainLabels[i],
        dist: this.distance(point, train)
      })).sort((a, b) => a.dist - b.dist);

      const neighbors = distances.slice(0, k);
      const votes = {};
      neighbors.forEach(n => { votes[n.label] = (votes[n.label] || 0) + 1; });
      const predicted = Object.entries(votes).sort((a,b) => b[1]-a[1])[0][0];
      predictions.push(predicted);
      iterations++;

      steps.push({
        testPoint: point,
        neighbors: neighbors.map(n => ({ ...n, point: trainData[n.index] })),
        predicted,
        log: `Test[${t}]=${JSON.stringify(point)}: neighbors=[${neighbors.map(n => n.label).join(',')}], predicted=${predicted}`,
        type: 'highlight'
      });
    }

    steps.push({ predictions, log: `Predictions: [${predictions.join(', ')}]`, type: 'success' });
    return { steps, result: predictions.join(', '), predictions, iterations };
  },

  kmeans(data, k = 3, maxIter = 20) {
    const steps = [];
    let centroids = data.slice(0, k).map(p => [...p]);
    let assignments = new Array(data.length).fill(0);
    let iterations = 0;

    steps.push({ data, centroids: centroids.map(c => [...c]), assignments: [...assignments], log: `K-Means: k=${k}, n=${data.length} points` });

    for (let iter = 0; iter < maxIter; iter++) {
      // Assign
      const newAssignments = data.map(point => {
        const dists = centroids.map(c => this.distance(point, c));
        return dists.indexOf(Math.min(...dists));
      });

      steps.push({
        data, centroids: centroids.map(c => [...c]),
        assignments: [...newAssignments],
        log: `Iteration ${iter+1}: assigned all points to nearest centroid`,
        type: 'swap'
      });

      // Update centroids
      const newCentroids = centroids.map((_, ci) => {
        const clusterPoints = data.filter((_, i) => newAssignments[i] === ci);
        if (clusterPoints.length === 0) return centroids[ci];
        return clusterPoints[0].map((_, dim) =>
          clusterPoints.reduce((sum, p) => sum + p[dim], 0) / clusterPoints.length
        );
      });

      steps.push({
        data, centroids: newCentroids.map(c => [...c]),
        assignments: [...newAssignments],
        log: `Updated centroids: ${newCentroids.map(c => `[${c.map(v => v.toFixed(2)).join(',')}]`).join(' | ')}`,
        type: 'highlight'
      });

      const converged = centroids.every((c, i) => this.distance(c, newCentroids[i]) < 0.001);
      assignments = newAssignments;
      centroids = newCentroids;
      iterations++;

      if (converged) {
        steps.push({ data, centroids, assignments, log: `Converged after ${iter+1} iterations!`, type: 'success' });
        break;
      }
    }

    const clusterSizes = centroids.map((_, ci) => assignments.filter(a => a === ci).length);
    steps.push({ data, centroids, assignments, log: `Final clusters: ${clusterSizes.map((s,i) => `C${i}:${s}`).join(', ')}`, type: 'success' });
    return { steps, result: `${k} clusters formed`, centroids, assignments, iterations };
  },

  linearRegression(xData, yData) {
    const steps = [];
    const n = xData.length;
    let iterations = 0;

    steps.push({ log: `Linear Regression: ${n} data points` });

    const xMean = xData.reduce((s, v) => s + v, 0) / n;
    const yMean = yData.reduce((s, v) => s + v, 0) / n;
    steps.push({ log: `Mean X = ${xMean.toFixed(3)}, Mean Y = ${yMean.toFixed(3)}` });

    let ssxy = 0, ssxx = 0;
    for (let i = 0; i < n; i++) {
      ssxy += (xData[i] - xMean) * (yData[i] - yMean);
      ssxx += (xData[i] - xMean) ** 2;
      iterations++;
      steps.push({ log: `Point ${i}: x=${xData[i]}, y=${yData[i]}, contribution to ssxy=${((xData[i]-xMean)*(yData[i]-yMean)).toFixed(3)}` });
    }

    const slope = ssxy / ssxx;
    const intercept = yMean - slope * xMean;
    steps.push({ log: `Slope (m) = ${slope.toFixed(4)}, Intercept (b) = ${intercept.toFixed(4)}`, type: 'highlight' });

    // R² score
    const predictions = xData.map(x => slope * x + intercept);
    const ssTot = yData.reduce((s, y) => s + (y - yMean) ** 2, 0);
    const ssRes = yData.reduce((s, y, i) => s + (y - predictions[i]) ** 2, 0);
    const r2 = 1 - ssRes / ssTot;

    steps.push({ slope, intercept, predictions, xData, yData, log: `R² = ${r2.toFixed(4)}, Equation: y = ${slope.toFixed(3)}x + ${intercept.toFixed(3)}`, type: 'success' });
    return { steps, result: `y = ${slope.toFixed(3)}x + ${intercept.toFixed(3)}, R²=${r2.toFixed(4)}`, slope, intercept, r2, predictions, iterations };
  },

  naiveBayes(trainData, trainLabels, testData) {
    const steps = [];
    const classes = [...new Set(trainLabels)];
    const classCounts = {};
    const featureSums = {};
    const featureSqSums = {};
    let iterations = 0;

    classes.forEach(c => {
      classCounts[c] = 0;
      featureSums[c] = new Array(trainData[0].length).fill(0);
      featureSqSums[c] = new Array(trainData[0].length).fill(0);
    });

    trainData.forEach((point, i) => {
      const c = trainLabels[i];
      classCounts[c]++;
      point.forEach((v, j) => {
        featureSums[c][j] += v;
        featureSqSums[c][j] += v * v;
      });
    });

    const means = {}, variances = {};
    classes.forEach(c => {
      means[c] = featureSums[c].map(s => s / classCounts[c]);
      variances[c] = featureSqSums[c].map((sq, j) => sq / classCounts[c] - means[c][j] ** 2 + 1e-9);
    });

    steps.push({ log: `Naive Bayes: ${classes.length} classes, ${trainData[0].length} features` });
    classes.forEach(c => steps.push({ log: `Class ${c}: count=${classCounts[c]}, means=[${means[c].map(v => v.toFixed(2)).join(',')}]` }));

    const predictions = [];
    for (const point of testData) {
      const scores = {};
      classes.forEach(c => {
        const prior = Math.log(classCounts[c] / trainData.length);
        const likelihood = point.reduce((sum, v, j) => {
          const mu = means[c][j], sigma2 = variances[c][j];
          return sum - 0.5 * Math.log(2 * Math.PI * sigma2) - (v - mu) ** 2 / (2 * sigma2);
        }, 0);
        scores[c] = prior + likelihood;
      });
      const predicted = Object.entries(scores).sort((a,b) => b[1]-a[1])[0][0];
      predictions.push(predicted);
      iterations++;
      steps.push({ log: `Test ${JSON.stringify(point)}: scores=${JSON.stringify(Object.fromEntries(Object.entries(scores).map(([k,v]) => [k, v.toFixed(2)])))}, predicted=${predicted}`, type: 'highlight' });
    }

    steps.push({ predictions, log: `Predictions: [${predictions.join(', ')}]`, type: 'success' });
    return { steps, result: predictions.join(', '), predictions, iterations };
  },

  // Generate sample datasets
  sampleDatasets: {
    knn: {
      trainData: [[1,2],[2,3],[3,1],[6,5],[7,7],[8,6],[1,7],[2,8],[3,6]],
      trainLabels: ['A','A','A','B','B','B','C','C','C'],
      testData: [[4,4],[2,5],[7,3]]
    },
    kmeans: {
      data: [
        [1,1],[1.5,2],[3,4],[5,7],[3.5,5],[4.5,5],[3.5,4.5],
        [8,8],[9,7],[8.5,9],[7,8],[9,9],
        [1,8],[2,9],[1.5,7],[2.5,8]
      ]
    },
    linearreg: {
      xData: [1,2,3,4,5,6,7,8,9,10],
      yData: [2.1,3.9,6.2,7.8,10.1,12.0,13.9,16.1,18.0,20.2]
    },
    naivebayes: {
      trainData: [[1,2],[2,1],[1.5,1.5],[5,6],[6,5],[5.5,5.5],[1,6],[2,5],[1.5,5.5]],
      trainLabels: ['A','A','A','B','B','B','C','C','C'],
      testData: [[1.2,1.8],[5.5,5.2],[1.5,5.8]]
    }
  },

  run(name, input) {
    const t0 = performance.now();
    let res;
    const ds = this.sampleDatasets[name];
    switch(name) {
      case 'knn': res = this.knn(input.trainData || ds.trainData, input.trainLabels || ds.trainLabels, input.testData || ds.testData, input.k || 3); break;
      case 'kmeans': res = this.kmeans(input.data || ds.data, input.k || 3); break;
      case 'linearreg': res = this.linearRegression(input.xData || ds.xData, input.yData || ds.yData); break;
      case 'naivebayes': res = this.naiveBayes(input.trainData || ds.trainData, input.trainLabels || ds.trainLabels, input.testData || ds.testData); break;
      default: return null;
    }
    const time = performance.now() - t0;
    return { ...res, time, meta: this.metadata[name] };
  }
};
