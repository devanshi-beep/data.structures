window.DSA_REGISTER_COMP({
  "id": "sparse-table-vs-segment-tree",
  "title": "Sparse Table vs Segment Tree",
  "leftName": "Sparse Table",
  "rightName": "Segment Tree",
  "summary": "A sparse table answers static idempotent range queries (min, max, GCD) in O(1) time with O(n log n) build/space, whereas a segment tree uses O(n) space to support dynamic updates and any associative query in O(log n) time.",
  "table": [
    {
      "aspect": "Memory Layout",
      "left": "2D table st[K][n] (where K = floor(log2 n) + 1) storing aggregates over power-of-two intervals [i, i + 2^j - 1].",
      "right": "Flat implicit binary tree of size 4*n (recursive) or 2*n (iterative) storing disjoint segment aggregates."
    },
    {
      "aspect": "Time Complexity (Access / Search)",
      "left": "Build: O(n log n). Idempotent query (min/max/GCD/AND/OR): O(1)! Non-idempotent query (sum/XOR): O(log n) decomposing into powers of 2.",
      "right": "Build: O(n). Any associative range query [l, r]: O(log n)."
    },
    {
      "aspect": "Time Complexity (Insert / Delete)",
      "left": "Static ONLY — point/range updates are not supported (any update forces O(n log n) rebuild).",
      "right": "Point update: O(log n). Range update (with lazy propagation): O(log n)."
    },
    {
      "aspect": "Memory Usage & Overhead",
      "left": "O(n log n) — e.g., for n = 2*10^5 ints, ~20 * 2*10^5 * 4 ≈ 16 MB.",
      "right": "O(n) — 4*n ints for recursive (~3.2 MB) or 2*n for iterative (~1.6 MB) at n = 2*10^5."
    },
    {
      "aspect": "Cache Locality",
      "left": "Good — row-major st[j][i] makes level-by-level build sequential, and O(1) query performs just two array lookups.",
      "right": "Moderate — tree traversals jump across array levels, touching ~O(log n) nodes per query."
    },
    {
      "aspect": "CRUD — Create",
      "left": "Fill st[0][i] = a[i]; for j = 1..K-1 combine st[j-1][i] and st[j-1][i + 2^(j-1)] in O(n log n).",
      "right": "Build bottom-up or recursively combining left and right children in O(n)."
    },
    {
      "aspect": "CRUD — Read",
      "left": "For idempotent ops: let k = floor(log2(r - l + 1)); return merge(st[k][l], st[k][r - 2^k + 1]) in O(1) — overlapping ranges are fine!",
      "right": "Merge O(log n) non-overlapping canonical segments covering [l, r]; works for both idempotent and non-idempotent ops."
    },
    {
      "aspect": "CRUD — Update",
      "left": "Not supported dynamically (requires full O(n log n) rebuild).",
      "right": "Point update or lazy range update in O(log n)."
    },
    {
      "aspect": "CRUD — Delete",
      "left": "Not supported dynamically (immutable snapshot after preprocessing).",
      "right": "Logically delete by updating position to identity element in O(log n)."
    },
    {
      "aspect": "Practical Applications",
      "left": "Static RMQ (min/max), static range GCD/AND/OR, LCA via Euler tour + RMQ in O(1) per query, binary lifting over subarrays.",
      "right": "Dynamic RMQ/range sum/GCD with updates, lazy range assign/add, maximum subarray sum in range, order statistics, merge sort trees."
    },
    {
      "aspect": "C++17 STL Equivalent",
      "left": "None in STL (custom ~15–20 line table; use std::__lg(len) or precomputed log[] array for O(1) query).",
      "right": "None in STL (custom 30–60 line iterative or recursive class)."
    }
  ],
  "leftPros": [
    "True O(1) query time for idempotent operations (min, max, GCD, bitwise AND/OR).",
    "Very short, clean code (~15 lines) with practically zero chance of subtle bugs.",
    "Unbeatable when answering millions of read-only queries on an immutable array (e.g., O(1) LCA via Euler tour)."
  ],
  "leftCons": [
    "Cannot handle updates — strictly static/offline array.",
    "O(n log n) preprocessing time and O(n log n) memory (5x–10x more RAM than segment tree for large n).",
    "Cannot answer sum/XOR queries in O(1) because overlapping intervals double-count/cancel (falls back to O(log n) where prefix sums are strictly better!)."
  ],
  "rightPros": [
    "Full support for dynamic point updates and lazy range updates in O(log n).",
    "Uses only O(n) space and O(n) build time.",
    "Works for ALL associative operations — idempotent or not (sum, XOR, matrix multiply, max subarray sum)."
  ],
  "rightCons": [
    "Queries take O(log n) instead of O(1) on static idempotent RMQ problems.",
    "More code and higher constant factor than a sparse table."
  ],
  "chooseLeft": [
    "The array never changes (static) AND the query operation is idempotent (min, max, GCD, AND, OR).",
    "Query volume Q is huge (e.g., Q >= 10^6) and O(1) per query makes the difference between AC and TLE.",
    "You are implementing O(1) LCA via Euler tour + RMQ."
  ],
  "chooseRight": [
    "The array receives point or range updates interleaved with queries (dynamic).",
    "Memory is tight and O(n log n) space would exceed the limit.",
    "The operation is non-idempotent and cannot be solved with simple prefix sums (e.g., max subarray sum, matrix product)."
  ],
  "practicalNote": "First ask two questions: (1) Are there updates? (2) Is the operation idempotent (f(x, x) = x, like min/max/GCD/AND/OR)? Static + Sum/XOR = Prefix Sum (O(1) query, O(n) space). Static + Idempotent = Sparse Table (O(1) query, O(n log n) space). Dynamic + Anything = Segment Tree (or Fenwick Tree for invertible sums)."
});
