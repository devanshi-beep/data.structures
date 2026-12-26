window.DSA_REGISTER_COMP({
  "id": "bst-vs-avl-tree",
  "title": "BST vs AVL Tree",
  "leftName": "BST (Unbalanced)",
  "rightName": "AVL Tree (Self-Balancing)",
  "summary": "An unbalanced BST offers simple insertions with no rebalancing overhead but degrades to O(n) height on sorted input, whereas an AVL tree enforces a strict height balance factor in {-1, 0, +1} via rotations to guarantee O(log n) worst-case height.",
  "table": [
    {
      "aspect": "Memory Layout",
      "left": "Nodes with key, left, and right pointers (no height/balance field needed).",
      "right": "Nodes with key, left, right pointers plus an integer height (or 2-bit balance factor) field."
    },
    {
      "aspect": "Time Complexity (Access / Search)",
      "left": "Average (random input): O(log n). Worst case (skewed): O(n).",
      "right": "Guaranteed worst case: O(log n) — max height is strictly bounded by ~1.44 * log2(n + 2)."
    },
    {
      "aspect": "Time Complexity (Insert / Delete)",
      "left": "Average: O(log n). Worst case: O(n). Zero rotations.",
      "right": "Guaranteed worst case: O(log n). Insert performs at most 1 single or 1 double rotation; delete may perform O(log n) rotations walking up to root."
    },
    {
      "aspect": "Memory Usage & Overhead",
      "left": "2 child pointers per node (plus optional parent pointer).",
      "right": "2 child pointers + height/balance metadata per node (4–8 extra bytes per node due to struct alignment)."
    },
    {
      "aspect": "Cache Locality",
      "left": "Poor — scattered heap nodes; catastrophic pointer-chasing chain when skewed.",
      "right": "Poor due to heap pointers, though strictly shorter tree height limits worst-case pointer hops."
    },
    {
      "aspect": "CRUD — Create",
      "left": "Walk to null leaf and attach node; no rotations or height updates.",
      "right": "Insert as BST, update ancestor heights going up, and apply LL, RR, LR, or RL rotation if |balance| == 2."
    },
    {
      "aspect": "CRUD — Read",
      "left": "In-order traversal sorted; search takes O(h) which may be O(n) if skewed.",
      "right": "In-order traversal sorted; search is strictly O(log n) and actually slightly faster than Red-Black trees due to tighter height bound (~1.44 vs ~2.0 log n)."
    },
    {
      "aspect": "CRUD — Update",
      "left": "Mapped value updates in place in O(h); key changes require delete + insert.",
      "right": "Mapped value updates in place in O(log n); key changes require delete + insert with rebalancing."
    },
    {
      "aspect": "CRUD — Delete",
      "left": "Standard 3-case BST delete in O(h); no rotations.",
      "right": "Standard 3-case BST delete followed by bottom-up height updates and rotations up to the root in O(log n)."
    },
    {
      "aspect": "Practical Applications",
      "left": "Teaching/educational prototypes, small datasets with guaranteed random insertion order.",
      "right": "Read-heavy in-memory indexes, dictionaries, symbol tables, real-time systems needing strict worst-case lookup latency."
    },
    {
      "aspect": "C++17 STL Equivalent",
      "left": "None in STL (custom implementation only).",
      "right": "None directly (std::map / std::set use Red-Black Trees, which allow looser height ~2 log n for fewer rotations on updates)."
    }
  ],
  "leftPros": [
    "Simpler implementation with less code and fewer edge cases (no LL/RR/LR/RL rotations).",
    "Slightly smaller node size (no height/balance field).",
    "Lower constant factor per insert when input is known to be randomly shuffled."
  ],
  "leftCons": [
    "Sorted or nearly sorted input creates a degenerate linked list with O(n) height.",
    "Risk of stack overflow during recursive traversals on skewed trees.",
    "Unpredictable worst-case latency makes it unsafe for production/adversarial inputs."
  ],
  "rightPros": [
    "Strict worst-case O(log n) guarantee for search, insert, and delete regardless of input order.",
    "Tighter height bound (~1.44 log n) yields faster lookups than Red-Black Trees (~2 log n).",
    "At most 2 rotations (one single or one double) needed per insertion."
  ],
  "rightCons": [
    "More complex code to implement and debug (four rotation cases + height maintenance).",
    "Deletion can trigger up to O(log n) rotations up the ancestor path (Red-Black Trees cap delete rotations at 3).",
    "Extra per-node memory for height/balance factor."
  ],
  "chooseLeft": [
    "You are learning/teaching BST fundamentals before adding balancing.",
    "The tree is built once from shuffled data in a tiny controlled prototype."
  ],
  "chooseRight": [
    "Reads/lookups heavily outnumber writes and you need the tightest possible O(log n) worst-case height.",
    "Input can arrive sorted, reverse-sorted, or adversarially ordered.",
    "When writes are frequent in C++, prefer std::map/std::set (Red-Black Tree) or a sorted flat array/B-tree."
  ],
  "practicalNote": "Memorize the balance triad: Unbalanced BST = O(n) worst case; AVL Tree = strictest height (<= 1.44 log n), best for read-heavy workloads; Red-Black Tree (C++ std::map/std::set) = slightly taller (<= 2 log n) with fewer rotations on write-heavy workloads. Know the 4 AVL rotations: LL (right rotate), RR (left rotate), LR (left then right), RL (right then left)."
});
