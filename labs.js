/* Interactive Step-by-Step Animations & Step Tables for CS6000 (Algorithms) & CS6001 (Operating Systems) */
(function () {
  "use strict";

  let activeTimer = null;
  function stopTimer() {
    if (activeTimer) {
      clearInterval(activeTimer);
      activeTimer = null;
    }
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function makePlayerControls(prefix, stepIdx, totalSteps, isPlaying, speed) {
    return `
      <div class="lab-player">
        <div class="lab-player-btns">
          <button class="btn" id="${prefix}-first" type="button" title="First step">⏮</button>
          <button class="btn" id="${prefix}-prev" type="button" title="Previous step">◀ Step</button>
          <button class="btn primary" id="${prefix}-play" type="button">${isPlaying ? "⏸ Pause" : "▶ Play"}</button>
          <button class="btn" id="${prefix}-next" type="button" title="Next step">Step ▶</button>
          <button class="btn" id="${prefix}-last" type="button" title="Last step">⏭</button>
        </div>
        <div class="lab-player-meta">
          <span class="pill">Step <strong>${stepIdx + 1}</strong> / ${totalSteps}</span>
          <label class="speed-label">Speed
            <input type="range" id="${prefix}-speed" min="150" max="1200" step="50" value="${speed}" />
          </label>
        </div>
      </div>
    `;
  }

  function wirePlayer(prefix, getState, setState, renderFn) {
    const bind = (id, fn) => {
      const el = document.getElementById(`${prefix}-${id}`);
      if (el) el.onclick = fn;
    };
    bind("first", () => { stopTimer(); setState({ idx: 0, playing: false }); renderFn(); });
    bind("prev", () => { stopTimer(); const s = getState(); setState({ idx: Math.max(0, s.idx - 1), playing: false }); renderFn(); });
    bind("next", () => { stopTimer(); const s = getState(); setState({ idx: Math.min(s.steps.length - 1, s.idx + 1), playing: false }); renderFn(); });
    bind("last", () => { stopTimer(); const s = getState(); setState({ idx: s.steps.length - 1, playing: false }); renderFn(); });
    bind("play", () => {
      const s = getState();
      if (s.playing) {
        stopTimer();
        setState({ playing: false });
        renderFn();
      } else {
        if (s.idx >= s.steps.length - 1) setState({ idx: 0 });
        setState({ playing: true });
        renderFn();
        stopTimer();
        activeTimer = setInterval(() => {
          const cur = getState();
          if (cur.idx >= cur.steps.length - 1) {
            stopTimer();
            setState({ playing: false });
            renderFn();
          } else {
            setState({ idx: cur.idx + 1 });
            renderFn();
          }
        }, 1350 - getState().speed);
      }
    });
    const sp = document.getElementById(`${prefix}-speed`);
    if (sp) {
      sp.oninput = (e) => {
        setState({ speed: Number(e.target.value) });
        if (getState().playing) {
          stopTimer();
          activeTimer = setInterval(() => {
            const cur = getState();
            if (cur.idx >= cur.steps.length - 1) {
              stopTimer();
              setState({ playing: false });
              renderFn();
            } else {
              setState({ idx: cur.idx + 1 });
              renderFn();
            }
          }, 1350 - getState().speed);
        }
      };
    }
  }

  /* ============================================================
     ALGORITHMS LAB 1: SORTING ANIMATOR + STEP TABLE
     ============================================================ */
  function generateSortSteps(algo, initArr) {
    const a = initArr.slice();
    const steps = [];
    let comps = 0, swaps = 0;
    const snap = (action, compare = [], swap = [], sorted = [], pivot = -1) => {
      steps.push({ arr: a.slice(), action, compare: compare.slice(), swap: swap.slice(), sorted: sorted.slice(), pivot, comps, swaps });
    };
    snap(`Initial array: [${a.join(", ")}]`);

    if (algo === "insertion") {
      const sorted = [0];
      for (let i = 1; i < a.length; i++) {
        const key = a[i];
        let j = i - 1;
        snap(`Pick key = ${key} at index ${i}`, [i], [], sorted);
        while (j >= 0 && a[j] > key) {
          comps++;
          a[j + 1] = a[j];
          swaps++;
          snap(`Shift ${a[j]} right (a[${j}] > ${key})`, [j, j + 1], [j + 1], sorted);
          j--;
        }
        if (j >= 0) comps++;
        a[j + 1] = key;
        sorted.push(i);
        snap(`Insert key ${key} at index ${j + 1}`, [], [j + 1], sorted);
      }
      snap(`Sorted! Total comparisons: ${comps}, shifts: ${swaps}`, [], [], a.map((_, idx) => idx));
    } else if (algo === "selection") {
      const sorted = [];
      for (let i = 0; i < a.length - 1; i++) {
        let minIdx = i;
        for (let j = i + 1; j < a.length; j++) {
          comps++;
          snap(`Compare a[${j}]=${a[j]} with current min a[${minIdx}]=${a[minIdx]}`, [j, minIdx], [], sorted);
          if (a[j] < a[minIdx]) minIdx = j;
        }
        if (minIdx !== i) {
          [a[i], a[minIdx]] = [a[minIdx], a[i]];
          swaps++;
          snap(`Swap min ${a[i]} into position ${i}`, [], [i, minIdx], sorted);
        }
        sorted.push(i);
      }
      sorted.push(a.length - 1);
      snap(`Sorted! Selection Sort always uses n(n-1)/2 = ${comps} comparisons.`, [], [], sorted);
    } else if (algo === "merge") {
      function mergeSort(l, r) {
        if (l >= r) return;
        const m = Math.floor((l + r) / 2);
        mergeSort(l, m);
        mergeSort(m + 1, r);
        const left = a.slice(l, m + 1), right = a.slice(m + 1, r + 1);
        let i = 0, j = 0, k = l;
        snap(`Merge [${left.join(",")}] & [${right.join(",")}] into indices ${l}..${r}`, Array.from({ length: r - l + 1 }, (_, x) => l + x));
        while (i < left.length && j < right.length) {
          comps++;
          if (left[i] <= right[j]) { a[k] = left[i++]; }
          else { a[k] = right[j++]; }
          swaps++;
          snap(`Write ${a[k]} at index ${k} during merge [${l}..${r}]`, [], [k]);
          k++;
        }
        while (i < left.length) { a[k] = left[i++]; swaps++; snap(`Copy remaining ${a[k]} to index ${k}`, [], [k]); k++; }
        while (j < right.length) { a[k] = right[j++]; swaps++; snap(`Copy remaining ${a[k]} to index ${k}`, [], [k]); k++; }
      }
      mergeSort(0, a.length - 1);
      snap(`Sorted via Merge Sort! Comparisons: ${comps}, writes: ${swaps}`, [], [], a.map((_, idx) => idx));
    } else if (algo === "quick") {
      const sorted = [];
      function qs(lo, hi) {
        if (lo > hi) return;
        if (lo === hi) { sorted.push(lo); return; }
        const piv = a[hi];
        let i = lo - 1;
        snap(`Partition [${lo}..${hi}] with Lomuto pivot = ${piv} (index ${hi})`, [], [], sorted, hi);
        for (let j = lo; j < hi; j++) {
          comps++;
          snap(`Compare a[${j}]=${a[j]} with pivot ${piv}`, [j], [], sorted, hi);
          if (a[j] <= piv) {
            i++;
            if (i !== j) {
              [a[i], a[j]] = [a[j], a[i]];
              swaps++;
              snap(`Swap a[${i}] and a[${j}] (≤ pivot ${piv})`, [], [i, j], sorted, hi);
            }
          }
        }
        [a[i + 1], a[hi]] = [a[hi], a[i + 1]];
        swaps++;
        sorted.push(i + 1);
        snap(`Place pivot ${piv} at final index ${i + 1}`, [], [i + 1, hi], sorted, i + 1);
        qs(lo, i);
        qs(i + 2, hi);
      }
      qs(0, a.length - 1);
      snap(`Sorted via QuickSort! Comparisons: ${comps}, swaps: ${swaps}`, [], [], a.map((_, idx) => idx));
    } else if (algo === "heap") {
      const n = a.length;
      const sorted = [];
      function heapify(size, i) {
        let largest = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < size) { comps++; if (a[l] > a[largest]) largest = l; }
        if (r < size) { comps++; if (a[r] > a[largest]) largest = r; }
        if (largest !== i) {
          [a[i], a[largest]] = [a[largest], a[i]];
          swaps++;
          snap(`Sift-down: swap a[${i}]=${a[i]} with a[${largest}]=${a[largest]}`, [i, largest], [i, largest], sorted);
          heapify(size, largest);
        }
      }
      for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);
      snap(`Max-Heap built: [${a.join(", ")}]`, [], [], sorted);
      for (let i = n - 1; i > 0; i--) {
        [a[0], a[i]] = [a[i], a[0]];
        swaps++;
        sorted.push(i);
        snap(`Extract max ${a[i]} to index ${i}, shrink heap to size ${i}`, [], [0, i], sorted);
        heapify(i, 0);
      }
      sorted.push(0);
      snap(`Sorted via HeapSort! Comparisons: ${comps}, swaps: ${swaps}`, [], [], sorted);
    }
    return steps;
  }

  function mountSortingLab(container) {
    let st = {
      algo: "quick",
      arrText: "38, 27, 43, 3, 9, 82, 10, 55",
      steps: [],
      idx: 0,
      playing: false,
      speed: 700,
    };
    function rebuild() {
      stopTimer();
      const parsed = st.arrText.split(/[\s,]+/).map(Number).filter(n => !Number.isNaN(n)).slice(0, 14);
      const arr = parsed.length >= 2 ? parsed : [38, 27, 43, 3, 9, 82, 10];
      st.steps = generateSortSteps(st.algo, arr);
      st.idx = 0;
      st.playing = false;
    }
    rebuild();

    function render() {
      const cur = st.steps[st.idx];
      const maxVal = Math.max(...cur.arr.map(Math.abs), 1);
      const bars = cur.arr.map((v, i) => {
        const h = Math.max(18, Math.round((Math.abs(v) / maxVal) * 170));
        let cls = "sort-bar";
        if (cur.swap.includes(i)) cls += " swap";
        else if (cur.pivot === i) cls += " pivot";
        else if (cur.compare.includes(i)) cls += " compare";
        else if (cur.sorted.includes(i)) cls += " sorted";
        return `
          <div class="sort-bar-col">
            <div class="sort-val">${v}</div>
            <div class="${cls}" style="height:${h}px"></div>
            <div class="sort-idx">${i}</div>
          </div>
        `;
      }).join("");

      const rows = st.steps.map((s, i) => `
        <tr class="${i === st.idx ? "step-row-active" : ""}" data-jump="${i}">
          <td><strong>${i + 1}</strong></td>
          <td>${esc(s.action)}</td>
          <td><code>[${s.arr.join(", ")}]</code></td>
          <td>${s.comps} / ${s.swaps}</td>
        </tr>
      `).join("");

      container.innerHTML = `
        <div class="lab-card">
          <div class="lab-head">
            <div>
              <h3>Sorting Algorithms Animator &amp; Step Table</h3>
              <p class="lab-sub">Watch comparisons, swaps, pivots, and partitions step-by-step across all 5 exam sorting algorithms.</p>
            </div>
            <div class="lab-controls">
              <select id="sort-algo">
                <option value="insertion" ${st.algo === "insertion" ? "selected" : ""}>Insertion Sort — O(n²) / O(n) best</option>
                <option value="selection" ${st.algo === "selection" ? "selected" : ""}>Selection Sort — Θ(n²) always</option>
                <option value="merge" ${st.algo === "merge" ? "selected" : ""}>Merge Sort — Θ(n log n) stable</option>
                <option value="quick" ${st.algo === "quick" ? "selected" : ""}>QuickSort (Lomuto) — O(n log n) avg</option>
                <option value="heap" ${st.algo === "heap" ? "selected" : ""}>HeapSort — Θ(n log n) in-place</option>
              </select>
              <input id="sort-input" type="text" value="${esc(st.arrText)}" style="width:220px" title="Comma-separated numbers" />
              <button class="btn" id="sort-apply" type="button">Apply</button>
              <button class="btn" id="sort-rev" type="button">Worst-Case (Reverse)</button>
            </div>
          </div>
          ${makePlayerControls("sort", st.idx, st.steps.length, st.playing, st.speed)}
          <div class="lab-narration">
            <span><strong>Step ${st.idx + 1}:</strong> ${esc(cur.action)}</span>
            <span class="legend">
              <i class="dot dot-cmp"></i>Compare
              <i class="dot dot-swp"></i>Swap/Write
              <i class="dot dot-piv"></i>Pivot
              <i class="dot dot-srt"></i>Sorted
            </span>
          </div>
          <div class="sort-stage">${bars}</div>
          <div class="step-table-wrap">
            <table class="step-table">
              <thead><tr><th>Step</th><th>Operation</th><th>Array State</th><th>Comps / Swaps</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById("sort-algo").onchange = (e) => { st.algo = e.target.value; rebuild(); render(); };
      document.getElementById("sort-apply").onclick = () => { st.arrText = document.getElementById("sort-input").value; rebuild(); render(); };
      document.getElementById("sort-rev").onclick = () => { st.arrText = "70, 60, 50, 40, 30, 20, 10"; rebuild(); render(); };
      container.querySelectorAll("tr[data-jump]").forEach(tr => {
        tr.onclick = () => { stopTimer(); st.idx = Number(tr.dataset.jump); st.playing = false; render(); };
      });
      wirePlayer("sort", () => st, (p) => Object.assign(st, p), render);
    }
    render();
  }

  /* ============================================================
     ALGORITHMS LAB 2: GRAPH TRAVERSAL (BFS & DFS)
     ============================================================ */
  const GRAPH_NODES = [
    { id: "A", x: 90, y: 120 },
    { id: "B", x: 220, y: 55 },
    { id: "C", x: 220, y: 185 },
    { id: "D", x: 370, y: 55 },
    { id: "E", x: 370, y: 185 },
    { id: "F", x: 510, y: 55 },
    { id: "G", x: 510, y: 185 },
  ];
  const GRAPH_EDGES = [
    ["A", "B"], ["A", "C"], ["B", "D"], ["B", "E"],
    ["C", "E"], ["D", "F"], ["E", "F"], ["E", "G"], ["F", "G"],
  ];
  const GRAPH_ADJ = {
    A: ["B", "C"], B: ["A", "D", "E"], C: ["A", "E"],
    D: ["B", "F"], E: ["B", "C", "F", "G"], F: ["D", "E", "G"], G: ["E", "F"],
  };

  function generateGraphSteps(mode, start) {
    const steps = [];
    const color = {};
    GRAPH_NODES.forEach(n => color[n.id] = "white");
    const treeEdges = [];
    if (mode === "bfs") {
      const dist = { [start]: 0 };
      const q = [start];
      color[start] = "gray";
      steps.push({ action: `Enqueue start node ${start} (dist=0)`, current: start, frontier: q.slice(), color: { ...color }, meta: { ...dist }, treeEdges: treeEdges.slice() });
      while (q.length) {
        const u = q.shift();
        steps.push({ action: `Dequeue ${u}, inspect neighbors [${GRAPH_ADJ[u].join(", ")}]`, current: u, frontier: q.slice(), color: { ...color }, meta: { ...dist }, treeEdges: treeEdges.slice() });
        for (const v of GRAPH_ADJ[u]) {
          if (color[v] === "white") {
            color[v] = "gray";
            dist[v] = dist[u] + 1;
            q.push(v);
            treeEdges.push([u, v]);
            steps.push({ action: `Discover ${v} from ${u} → dist[${v}] = ${dist[v]}, enqueue ${v}`, current: v, frontier: q.slice(), color: { ...color }, meta: { ...dist }, treeEdges: treeEdges.slice() });
          }
        }
        color[u] = "black";
        steps.push({ action: `Finish ${u} (all neighbors explored)`, current: u, frontier: q.slice(), color: { ...color }, meta: { ...dist }, treeEdges: treeEdges.slice() });
      }
    } else {
      let time = 0;
      const df = {};
      const stack = [];
      function dfs(u) {
        color[u] = "gray";
        time++;
        df[u] = `${time}/-`;
        stack.push(u);
        steps.push({ action: `Discover ${u} at d[${u}] = ${time}`, current: u, frontier: stack.slice(), color: { ...color }, meta: { ...df }, treeEdges: treeEdges.slice() });
        for (const v of GRAPH_ADJ[u]) {
          if (color[v] === "white") {
            treeEdges.push([u, v]);
            steps.push({ action: `Follow tree edge (${u} → ${v})`, current: v, frontier: stack.slice(), color: { ...color }, meta: { ...df }, treeEdges: treeEdges.slice() });
            dfs(v);
          }
        }
        color[u] = "black";
        time++;
        df[u] = df[u].replace("-", String(time));
        stack.pop();
        steps.push({ action: `Finish ${u} at f[${u}] = ${time} (backtrack)`, current: u, frontier: stack.slice(), color: { ...color }, meta: { ...df }, treeEdges: treeEdges.slice() });
      }
      dfs(start);
    }
    return steps;
  }

  function mountGraphLab(container) {
    let st = { mode: "bfs", start: "A", steps: [], idx: 0, playing: false, speed: 650 };
    function rebuild() { stopTimer(); st.steps = generateGraphSteps(st.mode, st.start); st.idx = 0; st.playing = false; }
    rebuild();

    function render() {
      const cur = st.steps[st.idx];
      const byId = Object.fromEntries(GRAPH_NODES.map(n => [n.id, n]));
      const isTree = (u, v) => cur.treeEdges.some(([a, b]) => (a === u && b === v) || (a === v && b === u));

      const edgesSvg = GRAPH_EDGES.map(([u, v]) => {
        const a = byId[u], b = byId[v];
        const hi = isTree(u, v);
        return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="${hi ? "g-edge active" : "g-edge"}" />`;
      }).join("");

      const nodesSvg = GRAPH_NODES.map(n => {
        const c = cur.color[n.id];
        const isCur = cur.current === n.id;
        const tag = cur.meta[n.id] !== undefined ? cur.meta[n.id] : "";
        return `
          <g class="g-node g-${c} ${isCur ? "g-current" : ""}">
            <circle cx="${n.x}" cy="${n.y}" r="22" />
            <text x="${n.x}" y="${n.y + 5}" text-anchor="middle" class="g-label">${n.id}</text>
            ${tag !== "" ? `<text x="${n.x}" y="${n.y + 38}" text-anchor="middle" class="g-meta">${st.mode === "bfs" ? "d=" + tag : tag}</text>` : ""}
          </g>
        `;
      }).join("");

      const rows = st.steps.map((s, i) => `
        <tr class="${i === st.idx ? "step-row-active" : ""}" data-jump="${i}">
          <td><strong>${i + 1}</strong></td>
          <td><code>${s.current}</code></td>
          <td>${esc(s.action)}</td>
          <td><code>[${s.frontier.join(", ")}]</code></td>
        </tr>
      `).join("");

      container.innerHTML = `
        <div class="lab-card">
          <div class="lab-head">
            <div>
              <h3>Graph Traversal Animator: BFS (Queue) vs DFS (Stack + d/f)</h3>
              <p class="lab-sub">Visualizes White → Gray → Black discovery, shortest-path levels (BFS), and discovery/finish timestamps (DFS).</p>
            </div>
            <div class="lab-controls">
              <select id="gt-mode">
                <option value="bfs" ${st.mode === "bfs" ? "selected" : ""}>BFS — Queue (FIFO) · Shortest Hops</option>
                <option value="dfs" ${st.mode === "dfs" ? "selected" : ""}>DFS — Recursion Stack · Timestamps (d/f)</option>
              </select>
              <select id="gt-start">
                ${GRAPH_NODES.map(n => `<option value="${n.id}" ${st.start === n.id ? "selected" : ""}>Start: ${n.id}</option>`).join("")}
              </select>
            </div>
          </div>
          ${makePlayerControls("gt", st.idx, st.steps.length, st.playing, st.speed)}
          <div class="lab-narration">
            <span><strong>Step ${st.idx + 1}:</strong> ${esc(cur.action)}</span>
            <span><strong>${st.mode === "bfs" ? "Queue (FIFO)" : "Call Stack"}:</strong> <code>[${cur.frontier.join(" , ") || "empty"}]</code></span>
          </div>
          <div class="svg-stage">
            <svg viewBox="0 0 600 245" class="lab-svg">${edgesSvg}${nodesSvg}</svg>
          </div>
          <div class="step-table-wrap">
            <table class="step-table">
              <thead><tr><th>Step</th><th>Node</th><th>Action</th><th>${st.mode === "bfs" ? "Queue State" : "Call Stack"}</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>
      `;
      document.getElementById("gt-mode").onchange = (e) => { st.mode = e.target.value; rebuild(); render(); };
      document.getElementById("gt-start").onchange = (e) => { st.start = e.target.value; rebuild(); render(); };
      container.querySelectorAll("tr[data-jump]").forEach(tr => {
        tr.onclick = () => { stopTimer(); st.idx = Number(tr.dataset.jump); st.playing = false; render(); };
      });
      wirePlayer("gt", () => st, (p) => Object.assign(st, p), render);
    }
    render();
  }

  /* ============================================================
     ALGORITHMS LAB 3: DIJKSTRA & KRUSKAL MST
     ============================================================ */
  const W_NODES = [
    { id: "A", x: 85, y: 120 },
    { id: "B", x: 225, y: 50 },
    { id: "C", x: 225, y: 190 },
    { id: "D", x: 385, y: 50 },
    { id: "E", x: 385, y: 190 },
    { id: "F", x: 520, y: 120 },
  ];
  const W_EDGES = [
    ["A", "B", 4], ["A", "C", 2], ["B", "C", 1], ["B", "D", 5],
    ["C", "D", 8], ["C", "E", 10], ["D", "E", 2], ["D", "F", 6], ["E", "F", 3],
  ];

  function generateWeightedSteps(mode) {
    const steps = [];
    if (mode === "dijkstra") {
      const dist = { A: 0, B: Infinity, C: Infinity, D: Infinity, E: Infinity, F: Infinity };
      const parent = { A: "—", B: "—", C: "—", D: "—", E: "—", F: "—" };
      const settled = new Set();
      const edges = [];
      steps.push({ action: "Initialize dist[A]=0, all other vertices = ∞", current: "A", settled: [], dist: { ...dist }, parent: { ...parent }, activeEdges: [], rejectedEdge: null });
      while (settled.size < W_NODES.length) {
        let u = null, best = Infinity;
        for (const n of W_NODES) if (!settled.has(n.id) && dist[n.id] < best) { best = dist[n.id]; u = n.id; }
        if (!u) break;
        settled.add(u);
        if (parent[u] !== "—") edges.push([parent[u], u]);
        steps.push({ action: `Extract-Min ${u} (dist=${dist[u]}) and settle it`, current: u, settled: [...settled], dist: { ...dist }, parent: { ...parent }, activeEdges: edges.slice(), rejectedEdge: null });
        for (const [a, b, w] of W_EDGES) {
          const v = a === u ? b : (b === u ? a : null);
          if (!v || settled.has(v)) continue;
          if (dist[u] + w < dist[v]) {
            const old = dist[v] === Infinity ? "∞" : dist[v];
            dist[v] = dist[u] + w;
            parent[v] = u;
            steps.push({ action: `Relax (${u}→${v}, w=${w}): dist[${v}] improves ${old} → ${dist[v]}`, current: v, settled: [...settled], dist: { ...dist }, parent: { ...parent }, activeEdges: edges.slice(), rejectedEdge: null });
          }
        }
      }
      steps.push({ action: "Dijkstra complete! All shortest paths from A finalized.", current: null, settled: [...settled], dist: { ...dist }, parent: { ...parent }, activeEdges: edges.slice(), rejectedEdge: null });
    } else {
      const sorted = W_EDGES.slice().sort((x, y) => x[2] - y[2]);
      const p = {};
      W_NODES.forEach(n => p[n.id] = n.id);
      const find = (x) => p[x] === x ? x : (p[x] = find(p[x]));
      const mst = [];
      let total = 0;
      steps.push({ action: `Sort ${sorted.length} edges by weight: ${sorted.map(e => `${e[0]}${e[1]}(${e[2]})`).join(", ")}`, current: null, settled: [], total, activeEdges: [], rejectedEdge: null });
      for (const [u, v, w] of sorted) {
        if (find(u) !== find(v)) {
          p[find(u)] = find(v);
          mst.push([u, v]);
          total += w;
          steps.push({ action: `ACCEPT edge (${u}–${v}, w=${w}): different components → Union(${u},${v}). MST weight = ${total}`, current: u, settled: [...new Set(mst.flat())], total, activeEdges: mst.slice(), rejectedEdge: null });
          if (mst.length === W_NODES.length - 1) break;
        } else {
          steps.push({ action: `REJECT edge (${u}–${v}, w=${w}): Find(${u}) == Find(${v}) → would create a cycle`, current: null, settled: [...new Set(mst.flat())], total, activeEdges: mst.slice(), rejectedEdge: [u, v] });
        }
      }
      steps.push({ action: `Kruskal MST Complete! ${mst.length} edges, Total Weight = ${total}.`, current: null, settled: W_NODES.map(n => n.id), total, activeEdges: mst.slice(), rejectedEdge: null });
    }
    return steps;
  }

  function mountWeightedLab(container) {
    let st = { mode: "dijkstra", steps: [], idx: 0, playing: false, speed: 700 };
    function rebuild() { stopTimer(); st.steps = generateWeightedSteps(st.mode); st.idx = 0; st.playing = false; }
    rebuild();

    function render() {
      const cur = st.steps[st.idx];
      const byId = Object.fromEntries(W_NODES.map(n => [n.id, n]));
      const matchEdge = (list, u, v) => list.some(([a, b]) => (a === u && b === v) || (a === v && b === u));

      const edgesSvg = W_EDGES.map(([u, v, w]) => {
        const a = byId[u], b = byId[v];
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        const isAct = matchEdge(cur.activeEdges, u, v);
        const isRej = cur.rejectedEdge && matchEdge([cur.rejectedEdge], u, v);
        return `
          <line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="g-edge ${isAct ? "active" : ""} ${isRej ? "rejected" : ""}" />
          <rect x="${mx - 12}" y="${my - 10}" width="24" height="20" rx="5" class="w-pill ${isAct ? "active" : ""}" />
          <text x="${mx}" y="${my + 4}" text-anchor="middle" class="w-text">${w}</text>
        `;
      }).join("");

      const nodesSvg = W_NODES.map(n => {
        const isSet = cur.settled.includes(n.id);
        const isCur = cur.current === n.id;
        const dTxt = st.mode === "dijkstra" ? (cur.dist[n.id] === Infinity ? "∞" : cur.dist[n.id]) : "";
        return `
          <g class="g-node ${isSet ? "g-black" : "g-white"} ${isCur ? "g-current" : ""}">
            <circle cx="${n.x}" cy="${n.y}" r="22" />
            <text x="${n.x}" y="${n.y + 5}" text-anchor="middle" class="g-label">${n.id}</text>
            ${dTxt !== "" ? `<text x="${n.x}" y="${n.y + 38}" text-anchor="middle" class="g-meta">d=${dTxt}</text>` : ""}
          </g>
        `;
      }).join("");

      const distStrip = st.mode === "dijkstra" ? `
        <div class="mini-table-wrap">
          <table class="step-table">
            <thead><tr><th>Vertex</th>${W_NODES.map(n => `<th>${n.id}</th>`).join("")}</tr></thead>
            <tbody>
              <tr><td><strong>dist[]</strong></td>${W_NODES.map(n => `<td><code>${cur.dist[n.id] === Infinity ? "∞" : cur.dist[n.id]}</code></td>`).join("")}</tr>
              <tr><td><strong>parent[]</strong></td>${W_NODES.map(n => `<td><code>${cur.parent[n.id]}</code></td>`).join("")}</tr>
            </tbody>
          </table>
        </div>
      ` : `<div class="lab-narration"><span><strong>MST Edges (${cur.activeEdges.length}/5):</strong> <code>${cur.activeEdges.map(e => e.join("–")).join(", ") || "none"}</code></span><span class="pill ok">Total Weight: ${cur.total}</span></div>`;

      const rows = st.steps.map((s, i) => `
        <tr class="${i === st.idx ? "step-row-active" : ""}" data-jump="${i}">
          <td><strong>${i + 1}</strong></td>
          <td>${esc(s.action)}</td>
        </tr>
      `).join("");

      container.innerHTML = `
        <div class="lab-card">
          <div class="lab-head">
            <div>
              <h3>Greedy Graph Algorithms: Dijkstra's Shortest Path &amp; Kruskal's MST</h3>
              <p class="lab-sub">Watch edge relaxation (Dijkstra) and Union-Find cycle rejection (Kruskal) step-by-step.</p>
            </div>
            <div class="lab-controls">
              <select id="wg-mode">
                <option value="dijkstra" ${st.mode === "dijkstra" ? "selected" : ""}>Dijkstra's Shortest Path (from A)</option>
                <option value="kruskal" ${st.mode === "kruskal" ? "selected" : ""}>Kruskal's Minimum Spanning Tree (Union-Find)</option>
              </select>
            </div>
          </div>
          ${makePlayerControls("wg", st.idx, st.steps.length, st.playing, st.speed)}
          <div class="lab-narration"><span><strong>Step ${st.idx + 1}:</strong> ${esc(cur.action)}</span></div>
          <div class="svg-stage"><svg viewBox="0 0 600 245" class="lab-svg">${edgesSvg}${nodesSvg}</svg></div>
          ${distStrip}
          <div class="step-table-wrap">
            <table class="step-table">
              <thead><tr><th>Step</th><th>Decision &amp; Trace</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>
      `;
      document.getElementById("wg-mode").onchange = (e) => { st.mode = e.target.value; rebuild(); render(); };
      container.querySelectorAll("tr[data-jump]").forEach(tr => {
        tr.onclick = () => { stopTimer(); st.idx = Number(tr.dataset.jump); st.playing = false; render(); };
      });
      wirePlayer("wg", () => st, (p) => Object.assign(st, p), render);
    }
    render();
  }

  /* ============================================================
     ALGORITHMS LAB 4: BST & MAX-HEAP VISUALIZER
     ============================================================ */
  function generateTreeSteps(mode, keys) {
    const steps = [];
    if (mode === "heap") {
      const h = [];
      steps.push({ action: "Start with empty Binary Max-Heap []", heap: [], highlight: [] });
      for (const k of keys) {
        h.push(k);
        let i = h.length - 1;
        steps.push({ action: `Insert ${k} at end (index ${i})`, heap: h.slice(), highlight: [i] });
        while (i > 0) {
          const p = Math.floor((i - 1) / 2);
          if (h[p] < h[i]) {
            [h[p], h[i]] = [h[i], h[p]];
            steps.push({ action: `Bubble-up: swap ${h[p]} with smaller parent ${h[i]} (idx ${i} ↔ ${p})`, heap: h.slice(), highlight: [p, i] });
            i = p;
          } else {
            steps.push({ action: `Heap property satisfied: parent ${h[p]} ≥ ${h[i]}`, heap: h.slice(), highlight: [p, i] });
            break;
          }
        }
      }
      steps.push({ action: `Max-Heap complete! Root = ${h[0]} (max element in O(1)).`, heap: h.slice(), highlight: [0] });
    } else {
      let root = null;
      const clone = (n) => n ? { v: n.v, l: clone(n.l), r: clone(n.r) } : null;
      steps.push({ action: "Start with empty Binary Search Tree", tree: null, highlight: null });
      for (const k of keys) {
        if (!root) {
          root = { v: k, l: null, r: null };
          steps.push({ action: `Insert ${k} as root`, tree: clone(root), highlight: k });
          continue;
        }
        let cur = root, path = [];
        while (true) {
          path.push(cur.v);
          if (k < cur.v) {
            if (!cur.l) { cur.l = { v: k, l: null, r: null }; break; }
            cur = cur.l;
          } else {
            if (!cur.r) { cur.r = { v: k, l: null, r: null }; break; }
            cur = cur.r;
          }
        }
        steps.push({ action: `Insert ${k}: path ${path.join(" → ")} → ${k}`, tree: clone(root), highlight: k });
      }
    }
    return steps;
  }

  function renderTreeSvg(mode, step) {
    let nodes = [], edges = [];
    if (mode === "heap") {
      const h = step.heap;
      const pos = (i) => {
        const lvl = Math.floor(Math.log2(i + 1));
        const idxInLvl = i - (Math.pow(2, lvl) - 1);
        const count = Math.pow(2, lvl);
        const x = (600 / (count + 1)) * (idxInLvl + 1);
        const y = 36 + lvl * 58;
        return { x, y };
      };
      h.forEach((v, i) => {
        const p = pos(i);
        nodes.push({ x: p.x, y: p.y, v, hi: step.highlight.includes(i), sub: `i=${i}` });
        if (i > 0) {
          const par = pos(Math.floor((i - 1) / 2));
          edges.push({ x1: par.x, y1: par.y, x2: p.x, y2: p.y });
        }
      });
    } else if (step.tree) {
      function walk(node, x, y, dx) {
        if (!node) return;
        nodes.push({ x, y, v: node.v, hi: step.highlight === node.v, sub: "" });
        if (node.l) {
          edges.push({ x1: x, y1: y, x2: x - dx, y2: y + 54 });
          walk(node.l, x - dx, y + 54, Math.max(28, dx / 2));
        }
        if (node.r) {
          edges.push({ x1: x, y1: y, x2: x + dx, y2: y + 54 });
          walk(node.r, x + dx, y + 54, Math.max(28, dx / 2));
        }
      }
      walk(step.tree, 300, 32, 130);
    }
    return `
      <svg viewBox="0 0 600 250" class="lab-svg">
        ${edges.map(e => `<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" class="g-edge" />`).join("")}
        ${nodes.map(n => `
          <g class="g-node ${n.hi ? "g-current g-black" : "g-white"}">
            <circle cx="${n.x}" cy="${n.y}" r="19" />
            <text x="${n.x}" y="${n.y + 5}" text-anchor="middle" class="g-label">${n.v}</text>
            ${n.sub ? `<text x="${n.x}" y="${n.y + 32}" text-anchor="middle" class="g-meta">${n.sub}</text>` : ""}
          </g>
        `).join("")}
      </svg>
    `;
  }

  function mountTreeLab(container) {
    let st = { mode: "heap", keysText: "20, 15, 30, 40, 10, 50, 25", steps: [], idx: 0, playing: false, speed: 700 };
    function rebuild() {
      stopTimer();
      const keys = st.keysText.split(/[\s,]+/).map(Number).filter(n => !Number.isNaN(n)).slice(0, 11);
      st.steps = generateTreeSteps(st.mode, keys.length ? keys : [20, 15, 30, 40, 10]);
      st.idx = 0; st.playing = false;
    }
    rebuild();

    function render() {
      const cur = st.steps[st.idx];
      const rows = st.steps.map((s, i) => `
        <tr class="${i === st.idx ? "step-row-active" : ""}" data-jump="${i}">
          <td><strong>${i + 1}</strong></td>
          <td>${esc(s.action)}</td>
          ${st.mode === "heap" ? `<td><code>[${s.heap.join(", ")}]</code></td>` : ""}
        </tr>
      `).join("");

      container.innerHTML = `
        <div class="lab-card">
          <div class="lab-head">
            <div>
              <h3>Tree &amp; Heap Animator (Binary Max-Heap &amp; BST)</h3>
              <p class="lab-sub">Compare balanced vs. degenerate BST insertion and Binary Heap bubble-up array indexing.</p>
            </div>
            <div class="lab-controls">
              <select id="tr-mode">
                <option value="heap" ${st.mode === "heap" ? "selected" : ""}>Binary Max-Heap (Insert &amp; Bubble-Up)</option>
                <option value="bst" ${st.mode === "bst" ? "selected" : ""}>Binary Search Tree (Insertions)</option>
              </select>
              <input id="tr-keys" type="text" value="${esc(st.keysText)}" style="width:190px" />
              <button class="btn" id="tr-apply" type="button">Apply</button>
              <button class="btn" id="tr-deg" type="button">Degenerate BST</button>
            </div>
          </div>
          ${makePlayerControls("tr", st.idx, st.steps.length, st.playing, st.speed)}
          <div class="lab-narration"><span><strong>Step ${st.idx + 1}:</strong> ${esc(cur.action)}</span></div>
          <div class="svg-stage">${renderTreeSvg(st.mode, cur)}</div>
          <div class="step-table-wrap">
            <table class="step-table">
              <thead><tr><th>Step</th><th>Operation</th>${st.mode === "heap" ? "<th>Heap Array</th>" : ""}</tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>
      `;
      document.getElementById("tr-mode").onchange = (e) => { st.mode = e.target.value; rebuild(); render(); };
      document.getElementById("tr-apply").onclick = () => { st.keysText = document.getElementById("tr-keys").value; rebuild(); render(); };
      document.getElementById("tr-deg").onclick = () => { st.mode = "bst"; st.keysText = "10, 20, 30, 40, 50"; rebuild(); render(); };
      container.querySelectorAll("tr[data-jump]").forEach(tr => {
        tr.onclick = () => { stopTimer(); st.idx = Number(tr.dataset.jump); st.playing = false; render(); };
      });
      wirePlayer("tr", () => st, (p) => Object.assign(st, p), render);
    }
    render();
  }

  /* ============================================================
     ALGORITHMS LAB 5: MASTER THEOREM & RECURSION TREE SOLVER
     ============================================================ */
  function mountMasterLab(container) {
    let st = { a: 2, b: 2, d: 1 };
    const presets = [
      { name: "Merge Sort (Case 2)", a: 2, b: 2, d: 1 },
      { name: "Binary Search (Case 2)", a: 1, b: 2, d: 0 },
      { name: "Strassen (Case 1)", a: 7, b: 2, d: 2 },
      { name: "Karatsuba (Case 1)", a: 3, b: 2, d: 1 },
      { name: "Root-Heavy (Case 3)", a: 2, b: 2, d: 2 },
      { name: "Leaf-Heavy (Case 1)", a: 4, b: 2, d: 1 },
    ];

    function render() {
      const { a, b, d } = st;
      const logba = Math.log(a) / Math.log(b);
      const eps = 1e-6;
      let caseLabel = "", verdict = "", reason = "";
      if (d < logba - eps) {
        caseLabel = "Case 1 (Leaves Dominate)";
        verdict = `Θ(n^${logba.toFixed(3).replace(/\.000$/, "")})`;
        reason = `f(n) = n^${d} grows polynomially slower than n^(log_${b} ${a}) = n^${logba.toFixed(3)}.`;
      } else if (Math.abs(d - logba) <= eps) {
        caseLabel = "Case 2 (Balanced Across Levels)";
        verdict = d === 0 ? "Θ(log n)" : (d === 1 ? "Θ(n log n)" : `Θ(n^${d} log n)`);
        reason = `f(n) = Θ(n^(log_${b} ${a})) → every level does the same work, multiplied by log_${b}(n) levels.`;
      } else {
        caseLabel = "Case 3 (Root Dominates)";
        verdict = d === 1 ? "Θ(n)" : `Θ(n^${d})`;
        const ratio = a / Math.pow(b, d);
        reason = `f(n) = n^${d} dominates n^${logba.toFixed(3)} AND regularity holds: a/b^d = ${ratio.toFixed(3)} < 1.`;
      }

      const levels = [0, 1, 2, 3].map(i => {
        const nodes = Math.pow(a, i);
        const sub = i === 0 ? "n" : `n / ${Math.pow(b, i)}`;
        const workRatio = Math.pow(a / Math.pow(b, d), i);
        return `
          <tr>
            <td>Level ${i}</td>
            <td>${nodes}</td>
            <td><code>${sub}</code></td>
            <td><code>${workRatio.toFixed(3).replace(/\.000$/, "")} · n^${d}</code></td>
          </tr>
        `;
      }).join("");

      container.innerHTML = `
        <div class="lab-card">
          <div class="lab-head">
            <div>
              <h3>Master Theorem &amp; Recursion Tree Calculator</h3>
              <p class="lab-sub">Solve <code>T(n) = a·T(n/b) + n^d</code> interactively and inspect level-by-level recursion tree work.</p>
            </div>
          </div>
          <div class="preset-row">
            ${presets.map((p, idx) => `<button class="btn" data-pre="${idx}" type="button">${p.name}</button>`).join("")}
          </div>
          <div class="master-inputs">
            <label>a (subproblems): <input type="number" id="mt-a" min="1" max="16" step="1" value="${a}" /></label>
            <label>b (shrink factor): <input type="number" id="mt-b" min="2" max="8" step="1" value="${b}" /></label>
            <label>d (combine exponent n^d): <input type="number" id="mt-d" min="0" max="5" step="0.5" value="${d}" /></label>
          </div>
          <div class="master-result">
            <div class="mr-eq">T(n) = ${a}·T(n/${b}) + n<sup>${d}</sup> &nbsp;⇒&nbsp; <span class="mr-ans">${verdict}</span></div>
            <div class="mr-meta"><strong>${caseLabel}</strong> · log<sub>${b}</sub>(${a}) = <code>${logba.toFixed(3)}</code> vs d = <code>${d}</code></div>
            <div class="mr-why">${reason}</div>
          </div>
          <div class="step-table-wrap">
            <table class="step-table">
              <thead><tr><th>Tree Level</th><th># of Nodes (a<sup>i</sup>)</th><th>Subproblem Size (n/b<sup>i</sup>)</th><th>Total Work at Level i</th></tr></thead>
              <tbody>
                ${levels}
                <tr class="step-row-active"><td>Leaves (i = log<sub>${b}</sub> n)</td><td>n<sup>${logba.toFixed(2)}</sup></td><td><code>1</code></td><td><code>Θ(n^${logba.toFixed(2)})</code></td></tr>
              </tbody>
            </table>
          </div>
        </div>
      `;
      container.querySelectorAll("button[data-pre]").forEach(btn => {
        btn.onclick = () => { const p = presets[Number(btn.dataset.pre)]; st = { a: p.a, b: p.b, d: p.d }; render(); };
      });
      ["a", "b", "d"].forEach(k => {
        document.getElementById("mt-" + k).onchange = (e) => {
          const val = Number(e.target.value);
          if (!Number.isNaN(val) && val >= (k === "b" ? 2 : (k === "a" ? 1 : 0))) { st[k] = val; render(); }
        };
      });
    }
    render();
  }

  /* ============================================================
     OS LAB 1: CPU SCHEDULING & ANIMATED GANTT CHART
     ============================================================ */
  const DEFAULT_PROCS = [
    { id: "P1", at: 0, bt: 8, color: "#0d9488" },
    { id: "P2", at: 1, bt: 4, color: "#2563eb" },
    { id: "P3", at: 2, bt: 9, color: "#7c3aed" },
    { id: "P4", at: 3, bt: 5, color: "#d97706" },
  ];

  function simulateCpu(algo, procs, quantum) {
    const ps = procs.map(p => ({ ...p, rem: p.bt, first: -1, ct: 0 }));
    const timeline = [];
    const steps = [];
    let t = 0, done = 0;

    if (algo === "fcfs" || algo === "sjf") {
      while (done < ps.length) {
        const ready = ps.filter(p => p.at <= t && p.rem > 0);
        if (!ready.length) {
          timeline.push({ id: "IDLE", start: t, end: t + 1, color: "#94a3b8" });
          t++;
          continue;
        }
        ready.sort((a, b) => algo === "sjf" ? (a.bt - b.bt || a.at - b.at) : (a.at - b.at));
        const cur = ready[0];
        cur.first = t;
        const start = t;
        t += cur.rem;
        cur.rem = 0;
        cur.ct = t;
        done++;
        timeline.push({ id: cur.id, start, end: t, color: cur.color });
        steps.push({ t, action: `Run ${cur.id} from t=${start} to t=${t} (Burst=${cur.bt})`, gantt: timeline.slice(), ready: ready.slice(1).map(x => x.id) });
      }
    } else if (algo === "srtf") {
      let curBlock = null;
      while (done < ps.length) {
        const ready = ps.filter(p => p.at <= t && p.rem > 0).sort((a, b) => a.rem - b.rem || a.at - b.at);
        if (!ready.length) { t++; continue; }
        const cur = ready[0];
        if (cur.first === -1) cur.first = t;
        cur.rem--;
        if (curBlock && curBlock.id === cur.id && curBlock.end === t) curBlock.end = t + 1;
        else { curBlock = { id: cur.id, start: t, end: t + 1, color: cur.color }; timeline.push(curBlock); }
        t++;
        if (cur.rem === 0) { cur.ct = t; done++; }
        steps.push({ t, action: `t=${t - 1}→${t}: Run ${cur.id} (rem=${cur.rem})${cur.rem === 0 ? " [COMPLETED]" : ""}`, gantt: timeline.map(b => ({ ...b })), ready: ready.slice(1).map(x => `${x.id}(${x.rem})`) });
      }
    } else if (algo === "rr") {
      const q = [];
      const inQ = new Set();
      const enqueueArrived = (now) => {
        ps.filter(p => p.at <= now && p.rem > 0 && !inQ.has(p.id)).sort((a, b) => a.at - b.at).forEach(p => { q.push(p); inQ.add(p.id); });
      };
      enqueueArrived(0);
      while (done < ps.length) {
        if (!q.length) { t++; enqueueArrived(t); continue; }
        const cur = q.shift();
        if (cur.first === -1) cur.first = t;
        const run = Math.min(quantum, cur.rem);
        const start = t;
        t += run;
        cur.rem -= run;
        timeline.push({ id: cur.id, start, end: t, color: cur.color });
        enqueueArrived(t);
        if (cur.rem === 0) { cur.ct = t; done++; }
        else { q.push(cur); }
        steps.push({ t, action: `Run ${cur.id} for ${run}ms (t=${start}→${t}, rem=${cur.rem})`, gantt: timeline.slice(), ready: q.map(x => x.id) });
      }
    }

    const metrics = ps.map(p => {
      const tat = p.ct - p.at;
      const wt = tat - p.bt;
      const rt = p.first - p.at;
      return { ...p, tat, wt, rt };
    });
    return { steps, metrics, totalTime: t };
  }

  function mountCpuLab(container) {
    let st = { algo: "srtf", quantum: 3, steps: [], metrics: [], totalTime: 26, idx: 0, playing: false, speed: 650 };
    function rebuild() {
      stopTimer();
      const res = simulateCpu(st.algo, DEFAULT_PROCS, st.quantum);
      st.steps = res.steps; st.metrics = res.metrics; st.totalTime = res.totalTime;
      st.idx = 0; st.playing = false;
    }
    rebuild();

    function render() {
      const cur = st.steps[st.idx];
      const ganttHtml = cur.gantt.map(b => {
        const pct = ((b.end - b.start) / st.totalTime) * 100;
        return `<div class="gantt-block" style="width:${pct}%;background:${b.color}"><span>${b.id}</span><small>${b.start}–${b.end}</small></div>`;
      }).join("");

      const avg = (k) => (st.metrics.reduce((s, m) => s + m[k], 0) / st.metrics.length).toFixed(2);
      const metricRows = st.metrics.map(m => `
        <tr>
          <td><span class="proc-dot" style="background:${m.color}"></span><strong>${m.id}</strong></td>
          <td>${m.at}</td><td>${m.bt}</td><td>${m.ct}</td>
          <td><strong>${m.tat}</strong></td><td><strong>${m.wt}</strong></td><td>${m.rt}</td>
        </tr>
      `).join("");

      const stepRows = st.steps.map((s, i) => `
        <tr class="${i === st.idx ? "step-row-active" : ""}" data-jump="${i}">
          <td><strong>${i + 1}</strong></td><td>t = ${s.t}</td><td>${esc(s.action)}</td><td><code>[${s.ready.join(", ") || "empty"}]</code></td>
        </tr>
      `).join("");

      container.innerHTML = `
        <div class="lab-card">
          <div class="lab-head">
            <div>
              <h3>CPU Scheduling &amp; Animated Gantt Chart Simulator</h3>
              <p class="lab-sub">Watch FCFS, SJF, SRTF (Preemptive), and Round Robin build the Gantt chart and compute TAT, WT, and RT.</p>
            </div>
            <div class="lab-controls">
              <select id="cpu-algo">
                <option value="fcfs" ${st.algo === "fcfs" ? "selected" : ""}>FCFS (Non-Preemptive)</option>
                <option value="sjf" ${st.algo === "sjf" ? "selected" : ""}>SJF (Non-Preemptive)</option>
                <option value="srtf" ${st.algo === "srtf" ? "selected" : ""}>SRTF (Preemptive SJF · Optimal Avg WT)</option>
                <option value="rr" ${st.algo === "rr" ? "selected" : ""}>Round Robin (Preemptive)</option>
              </select>
              ${st.algo === "rr" ? `<label class="speed-label">Quantum q=<input type="number" id="cpu-q" min="1" max="10" value="${st.quantum}" style="width:56px" /></label>` : ""}
            </div>
          </div>
          ${makePlayerControls("cpu", st.idx, st.steps.length, st.playing, st.speed)}
          <div class="lab-narration">
            <span><strong>Step ${st.idx + 1}:</strong> ${esc(cur.action)}</span>
            <span class="pill ok">Avg WT: ${avg("wt")} · Avg TAT: ${avg("tat")} · Avg RT: ${avg("rt")}</span>
          </div>
          <div class="gantt-wrap"><div class="gantt-track">${ganttHtml}</div></div>
          <div class="mini-table-wrap">
            <table class="step-table">
              <thead><tr><th>Process</th><th>Arrival (AT)</th><th>Burst (BT)</th><th>Completion (CT)</th><th>TAT (CT−AT)</th><th>WT (TAT−BT)</th><th>RT (First−AT)</th></tr></thead>
              <tbody>
                ${metricRows}
                <tr class="step-row-active"><td colspan="4"><strong>Averages</strong></td><td><strong>${avg("tat")}</strong></td><td><strong>${avg("wt")}</strong></td><td><strong>${avg("rt")}</strong></td></tr>
              </tbody>
            </table>
          </div>
          <div class="step-table-wrap">
            <table class="step-table">
              <thead><tr><th>Step</th><th>Clock</th><th>Scheduler Event</th><th>Ready Queue</th></tr></thead>
              <tbody>${stepRows}</tbody>
            </table>
          </div>
        </div>
      `;
      document.getElementById("cpu-algo").onchange = (e) => { st.algo = e.target.value; rebuild(); render(); };
      const qEl = document.getElementById("cpu-q");
      if (qEl) qEl.onchange = (e) => { st.quantum = Math.max(1, Number(e.target.value) || 2); rebuild(); render(); };
      container.querySelectorAll("tr[data-jump]").forEach(tr => {
        tr.onclick = () => { stopTimer(); st.idx = Number(tr.dataset.jump); st.playing = false; render(); };
      });
      wirePlayer("cpu", () => st, (p) => Object.assign(st, p), render);
    }
    render();
  }

  /* ============================================================
     OS LAB 2: PAGE REPLACEMENT & BELADY'S ANOMALY SIMULATOR
     ============================================================ */
  function simulatePaging(algo, refs, frameCount) {
    const frames = Array(frameCount).fill(null);
    const steps = [];
    let faults = 0, fifoPtr = 0;
    const lastUsed = {};

    refs.forEach((page, i) => {
      const hitIdx = frames.indexOf(page);
      let status = "HIT", evicted = null, placed = hitIdx;
      if (hitIdx === -1) {
        faults++;
        status = "FAULT";
        const emptyIdx = frames.indexOf(null);
        if (emptyIdx !== -1) {
          frames[emptyIdx] = page;
          placed = emptyIdx;
        } else if (algo === "fifo") {
          evicted = frames[fifoPtr];
          frames[fifoPtr] = page;
          placed = fifoPtr;
          fifoPtr = (fifoPtr + 1) % frameCount;
        } else if (algo === "lru") {
          let victim = 0, oldest = Infinity;
          frames.forEach((f, idx) => { if ((lastUsed[f] ?? -1) < oldest) { oldest = lastUsed[f] ?? -1; victim = idx; } });
          evicted = frames[victim];
          frames[victim] = page;
          placed = victim;
        } else if (algo === "opt") {
          let victim = 0, farthest = -1;
          frames.forEach((f, idx) => {
            const nextUse = refs.indexOf(f, i + 1);
            const dist = nextUse === -1 ? Infinity : nextUse;
            if (dist > farthest) { farthest = dist; victim = idx; }
          });
          evicted = frames[victim];
          frames[victim] = page;
          placed = victim;
        }
      }
      lastUsed[page] = i;
      steps.push({
        refIdx: i, page, status, evicted, placed, frames: frames.slice(), faults,
        action: status === "HIT"
          ? `Reference ${page}: PAGE HIT in Frame ${hitIdx}!`
          : `Reference ${page}: PAGE FAULT${evicted !== null ? ` — evict page ${evicted} from Frame ${placed}` : ` — load into empty Frame ${placed}`}.`,
      });
    });
    return steps;
  }

  function mountPagingLab(container) {
    let st = { algo: "fifo", frames: 3, refsText: "1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5", steps: [], idx: 0, playing: false, speed: 650 };
    function rebuild() {
      stopTimer();
      const refs = st.refsText.split(/[\s,]+/).map(Number).filter(n => !Number.isNaN(n)).slice(0, 20);
      st.steps = simulatePaging(st.algo, refs.length ? refs : [1, 2, 3, 4, 1, 2, 5], st.frames);
      st.idx = 0; st.playing = false;
    }
    rebuild();

    function render() {
      const cur = st.steps[st.idx];
      const totalFaults = st.steps[st.steps.length - 1].faults;
      const totalHits = st.steps.length - totalFaults;
      const hitRate = Math.round((totalHits / st.steps.length) * 100);

      const frameBoxes = cur.frames.map((f, fi) => {
        const cls = fi === cur.placed ? (cur.status === "HIT" ? "frame-box hit" : "frame-box fault") : "frame-box";
        return `<div class="${cls}"><small>Frame ${fi}</small><strong>${f === null ? "—" : f}</strong></div>`;
      }).join("");

      const headerCols = st.steps.map((s, i) => `<th class="${i === st.idx ? "col-active" : ""}">${s.page}</th>`).join("");
      const frameRows = Array.from({ length: st.frames }, (_, fi) => `
        <tr>
          <td><strong>Frame ${fi}</strong></td>
          ${st.steps.map((s, i) => `<td class="${i === st.idx ? "col-active" : ""}">${i <= st.idx ? (s.frames[fi] ?? "—") : ""}</td>`).join("")}
        </tr>
      `).join("");
      const statusRow = `
        <tr>
          <td><strong>Result</strong></td>
          ${st.steps.map((s, i) => `<td class="${i === st.idx ? "col-active" : ""} ${i <= st.idx ? (s.status === "HIT" ? "cell-ok" : "cell-err") : ""}">${i <= st.idx ? (s.status === "HIT" ? "H" : "F") : ""}</td>`).join("")}
        </tr>
      `;

      container.innerHTML = `
        <div class="lab-card">
          <div class="lab-head">
            <div>
              <h3>Virtual Memory Page Replacement Simulator</h3>
              <p class="lab-sub">Test FIFO, LRU, and Optimal (OPT). Try FIFO with 3 vs 4 frames on the default string to see Belady's Anomaly (9 → 10 faults)!</p>
            </div>
            <div class="lab-controls">
              <select id="pg-algo">
                <option value="fifo" ${st.algo === "fifo" ? "selected" : ""}>FIFO (Susceptible to Belady's Anomaly)</option>
                <option value="lru" ${st.algo === "lru" ? "selected" : ""}>LRU (Stack Algorithm · No Belady)</option>
                <option value="opt" ${st.algo === "opt" ? "selected" : ""}>Optimal / Belady's OPT (Minimum Faults)</option>
              </select>
              <select id="pg-frames">
                <option value="3" ${st.frames === 3 ? "selected" : ""}>3 Frames</option>
                <option value="4" ${st.frames === 4 ? "selected" : ""}>4 Frames</option>
              </select>
              <input id="pg-refs" type="text" value="${esc(st.refsText)}" style="width:210px" />
              <button class="btn" id="pg-apply" type="button">Apply</button>
            </div>
          </div>
          ${makePlayerControls("pg", st.idx, st.steps.length, st.playing, st.speed)}
          <div class="lab-narration">
            <span><strong>Step ${st.idx + 1}:</strong> ${esc(cur.action)}</span>
            <span class="pill err">Total Faults: ${totalFaults}</span>
            <span class="pill ok">Hits: ${totalHits} (${hitRate}%)</span>
          </div>
          <div class="frames-stage">${frameBoxes}</div>
          <div class="step-table-wrap">
            <table class="step-table">
              <thead><tr><th>Ref String</th>${headerCols}</tr></thead>
              <tbody>${frameRows}${statusRow}</tbody>
            </table>
          </div>
        </div>
      `;
      document.getElementById("pg-algo").onchange = (e) => { st.algo = e.target.value; rebuild(); render(); };
      document.getElementById("pg-frames").onchange = (e) => { st.frames = Number(e.target.value); rebuild(); render(); };
      document.getElementById("pg-apply").onclick = () => { st.refsText = document.getElementById("pg-refs").value; rebuild(); render(); };
      wirePlayer("pg", () => st, (p) => Object.assign(st, p), render);
    }
    render();
  }

  /* ============================================================
     OS LAB 3: BANKER'S ALGORITHM SAFETY STEPPER
     ============================================================ */
  function simulateBanker(safePreset) {
    const alloc = [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]];
    const max = [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]];
    const avail = safePreset ? [3, 3, 2] : [1, 0, 0];
    const need = max.map((m, i) => m.map((v, j) => v - alloc[i][j]));
    const work = avail.slice();
    const finish = [false, false, false, false, false];
    const seq = [];
    const steps = [{ action: `Initialize Work = Available = (${work.join(", ")})`, work: work.slice(), finish: finish.slice(), seq: [], active: -1, status: "init" }];

    let progress = true;
    while (progress && seq.length < 5) {
      progress = false;
      for (let i = 0; i < 5; i++) {
        if (finish[i]) continue;
        const ok = need[i].every((v, j) => v <= work[j]);
        if (ok) {
          const prevW = work.slice();
          for (let j = 0; j < 3; j++) work[j] += alloc[i][j];
          finish[i] = true;
          seq.push(`P${i}`);
          progress = true;
          steps.push({
            action: `P${i}: Need(${need[i].join(",")}) ≤ Work(${prevW.join(",")}) ✓ → Run P${i}, release Alloc(${alloc[i].join(",")}) → Work = (${work.join(",")})`,
            work: work.slice(), finish: finish.slice(), seq: seq.slice(), active: i, status: "ok",
          });
        } else {
          steps.push({
            action: `Check P${i}: Need(${need[i].join(",")}) > Work(${work.join(",")}) ✗ → Must wait`,
            work: work.slice(), finish: finish.slice(), seq: seq.slice(), active: i, status: "wait",
          });
        }
      }
    }
    const isSafe = finish.every(Boolean);
    steps.push({
      action: isSafe ? `SAFE STATE! Verified Safe Sequence: <${seq.join(", ")}>` : `UNSAFE STATE! No remaining process satisfies Need ≤ Work(${work.join(",")}).`,
      work: work.slice(), finish: finish.slice(), seq: seq.slice(), active: -1, status: isSafe ? "safe" : "unsafe",
    });
    return { alloc, max, need, avail, steps };
  }

  function mountBankerLab(container) {
    let st = { safe: true, data: null, idx: 0, playing: false, speed: 700 };
    function rebuild() { stopTimer(); st.data = simulateBanker(st.safe); st.idx = 0; st.playing = false; }
    rebuild();

    function render() {
      const { alloc, max, need, steps } = st.data;
      const cur = steps[st.idx];
      const matRows = alloc.map((al, i) => `
        <tr class="${cur.active === i ? "step-row-active" : ""} ${cur.finish[i] ? "cell-ok" : ""}">
          <td><strong>P${i}</strong></td>
          <td><code>(${al.join(", ")})</code></td>
          <td><code>(${max[i].join(", ")})</code></td>
          <td><code>(${need[i].join(", ")})</code></td>
          <td>${cur.finish[i] ? "✓ Finished" : "Waiting"}</td>
        </tr>
      `).join("");

      const stepRows = steps.map((s, i) => `
        <tr class="${i === st.idx ? "step-row-active" : ""}" data-jump="${i}">
          <td><strong>${i + 1}</strong></td><td>${esc(s.action)}</td><td><code>(${s.work.join(", ")})</code></td>
        </tr>
      `).join("");

      container.innerHTML = `
        <div class="lab-card">
          <div class="lab-head">
            <div>
              <h3>Banker's Algorithm Safety Stepper</h3>
              <p class="lab-sub">Watch <code>Need = Max − Allocation</code> checks against live <code>Work</code> vector to prove Safe vs. Unsafe state.</p>
            </div>
            <div class="lab-controls">
              <button class="btn ${st.safe ? "primary" : ""}" id="bk-safe" type="button">Safe State (Avail 3,3,2)</button>
              <button class="btn ${!st.safe ? "primary" : ""}" id="bk-unsafe" type="button">Unsafe State (Avail 1,0,0)</button>
            </div>
          </div>
          ${makePlayerControls("bk", st.idx, steps.length, st.playing, st.speed)}
          <div class="lab-narration">
            <span><strong>Step ${st.idx + 1}:</strong> ${esc(cur.action)}</span>
            <span class="pill">Work: (${cur.work.join(", ")})</span>
            <span class="pill ok">Safe Seq: &lt;${cur.seq.join(", ") || "—"}&gt;</span>
          </div>
          <div class="mini-table-wrap">
            <table class="step-table">
              <thead><tr><th>Process</th><th>Allocation (A,B,C)</th><th>Max (A,B,C)</th><th>Need = Max − Alloc</th><th>Status</th></tr></thead>
              <tbody>${matRows}</tbody>
            </table>
          </div>
          <div class="step-table-wrap">
            <table class="step-table">
              <thead><tr><th>Step</th><th>Safety Check</th><th>Work Vector</th></tr></thead>
              <tbody>${stepRows}</tbody>
            </table>
          </div>
        </div>
      `;
      document.getElementById("bk-safe").onclick = () => { st.safe = true; rebuild(); render(); };
      document.getElementById("bk-unsafe").onclick = () => { st.safe = false; rebuild(); render(); };
      container.querySelectorAll("tr[data-jump]").forEach(tr => {
        tr.onclick = () => { stopTimer(); st.idx = Number(tr.dataset.jump); st.playing = false; render(); };
      });
      wirePlayer("bk", () => ({ ...st, steps }), (p) => Object.assign(st, p), render);
    }
    render();
  }

  /* ============================================================
     OS LAB 4: DISK SCHEDULING VISUALIZER
     ============================================================ */
  function simulateDisk(algo, reqs, head) {
    let order = [head];
    const pending = reqs.slice();
    if (algo === "fcfs") {
      order = [head, ...pending];
    } else if (algo === "sstf") {
      let cur = head;
      while (pending.length) {
        let bestIdx = 0, bestD = Infinity;
        pending.forEach((r, i) => { const d = Math.abs(r - cur); if (d < bestD) { bestD = d; bestIdx = i; } });
        cur = pending.splice(bestIdx, 1)[0];
        order.push(cur);
      }
    } else if (algo === "scan") {
      const right = pending.filter(r => r >= head).sort((a, b) => a - b);
      const left = pending.filter(r => r < head).sort((a, b) => b - a);
      order = [head, ...right, ...(left.length ? [199, ...left] : [])];
    } else if (algo === "clook") {
      const right = pending.filter(r => r >= head).sort((a, b) => a - b);
      const left = pending.filter(r => r < head).sort((a, b) => a - b);
      order = [head, ...right, ...left];
    }

    const steps = [{ pos: head, from: head, dist: 0, total: 0, path: [head], action: `Start disk head at cylinder ${head}` }];
    let total = 0;
    for (let i = 1; i < order.length; i++) {
      const d = Math.abs(order[i] - order[i - 1]);
      total += d;
      steps.push({
        pos: order[i], from: order[i - 1], dist: d, total,
        path: order.slice(0, i + 1),
        action: `Move head ${order[i - 1]} → ${order[i]} (distance = ${d}, cumulative = ${total})`,
      });
    }
    return steps;
  }

  function mountDiskLab(container) {
    let st = { algo: "sstf", head: 53, reqsText: "98, 183, 37, 122, 14, 124, 65, 67", steps: [], idx: 0, playing: false, speed: 650 };
    function rebuild() {
      stopTimer();
      const reqs = st.reqsText.split(/[\s,]+/).map(Number).filter(n => !Number.isNaN(n) && n >= 0 && n <= 199);
      st.steps = simulateDisk(st.algo, reqs.length ? reqs : [98, 183, 37, 122, 14, 124, 65, 67], st.head);
      st.idx = 0; st.playing = false;
    }
    rebuild();

    function render() {
      const cur = st.steps[st.idx];
      const totalAll = st.steps[st.steps.length - 1].total;
      const sx = (c) => 30 + (c / 199) * 540;
      const sy = (i) => 32 + i * (185 / Math.max(st.steps.length - 1, 1));

      const pts = cur.path.map((c, i) => `${sx(c)},${sy(i)}`).join(" ");
      const dots = cur.path.map((c, i) => `
        <circle cx="${sx(c)}" cy="${sy(i)}" r="${i === cur.path.length - 1 ? 6 : 4}" class="${i === cur.path.length - 1 ? "disk-dot-cur" : "disk-dot"}" />
        <text x="${sx(c) + 8}" y="${sy(i) + 4}" class="g-meta">${c}</text>
      `).join("");

      const rows = st.steps.map((s, i) => `
        <tr class="${i === st.idx ? "step-row-active" : ""}" data-jump="${i}">
          <td><strong>${i}</strong></td><td>${s.from}</td><td>${s.pos}</td><td>${s.dist}</td><td><strong>${s.total}</strong></td>
        </tr>
      `).join("");

      container.innerHTML = `
        <div class="lab-card">
          <div class="lab-head">
            <div>
              <h3>Disk Scheduling Head-Movement Visualizer</h3>
              <p class="lab-sub">Compare FCFS, SSTF, SCAN (Elevator), and C-LOOK seek paths across cylinders 0–199.</p>
            </div>
            <div class="lab-controls">
              <select id="dk-algo">
                <option value="fcfs" ${st.algo === "fcfs" ? "selected" : ""}>FCFS (In Arrival Order)</option>
                <option value="sstf" ${st.algo === "sstf" ? "selected" : ""}>SSTF (Shortest Seek Time First)</option>
                <option value="scan" ${st.algo === "scan" ? "selected" : ""}>SCAN (Elevator → 199 → reverse)</option>
                <option value="clook" ${st.algo === "clook" ? "selected" : ""}>C-LOOK (Highest req → lowest req)</option>
              </select>
              <input id="dk-reqs" type="text" value="${esc(st.reqsText)}" style="width:210px" />
              <button class="btn" id="dk-apply" type="button">Apply</button>
            </div>
          </div>
          ${makePlayerControls("dk", st.idx, st.steps.length, st.playing, st.speed)}
          <div class="lab-narration">
            <span><strong>Step ${st.idx}:</strong> ${esc(cur.action)}</span>
            <span class="pill ok">Total Head Movement: ${totalAll} cylinders</span>
          </div>
          <div class="svg-stage">
            <svg viewBox="0 0 600 235" class="lab-svg">
              <line x1="30" y1="20" x2="570" y2="20" class="g-edge" />
              ${[0, 50, 100, 150, 199].map(t => `<text x="${sx(t)}" y="14" text-anchor="middle" class="g-meta">${t}</text>`).join("")}
              <polyline fill="none" points="${pts}" class="disk-line" />
              ${dots}
            </svg>
          </div>
          <div class="step-table-wrap">
            <table class="step-table">
              <thead><tr><th>Step</th><th>From</th><th>To</th><th>Distance |to − from|</th><th>Cumulative Seek</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>
      `;
      document.getElementById("dk-algo").onchange = (e) => { st.algo = e.target.value; rebuild(); render(); };
      document.getElementById("dk-apply").onclick = () => { st.reqsText = document.getElementById("dk-reqs").value; rebuild(); render(); };
      container.querySelectorAll("tr[data-jump]").forEach(tr => {
        tr.onclick = () => { stopTimer(); st.idx = Number(tr.dataset.jump); st.playing = false; render(); };
      });
      wirePlayer("dk", () => st, (p) => Object.assign(st, p), render);
    }
    render();
  }

  /* ============================================================
     PUBLIC MOUNT API
     ============================================================ */
  window.LABS = {
    stop: stopTimer,
    catalog: {
      os: [
        { id: "cpu", label: "⚡ CPU Scheduling & Gantt Chart", mount: mountCpuLab },
        { id: "paging", label: "🧠 Page Replacement & Belady's Anomaly", mount: mountPagingLab },
        { id: "banker", label: "🔒 Banker's Algorithm Safety Stepper", mount: mountBankerLab },
        { id: "disk", label: "💿 Disk Scheduling Head Movement", mount: mountDiskLab },
      ],
      algo: [
        { id: "sort", label: "📊 Sorting Algorithms (5 Sorts)", mount: mountSortingLab },
        { id: "graph", label: "🕸️ Graph Traversal (BFS & DFS)", mount: mountGraphLab },
        { id: "weighted", label: "🛣️ Dijkstra & Kruskal's MST", mount: mountWeightedLab },
        { id: "tree", label: "🌳 BST & Binary Max-Heap", mount: mountTreeLab },
        { id: "master", label: "📐 Master Theorem & Recursion Tree", mount: mountMasterLab },
      ],
    },
  };
})();
