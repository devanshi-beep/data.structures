window.DSA_REGISTER_COMP({
  "id": "hash-map-vs-ordered-map",
  "title": "Hash Map vs Ordered Map",
  "leftName": "Hash Map",
  "rightName": "Ordered Map",
  "summary": "A hash map trades key ordering for O(1) average lookup, insert, and delete using hashing, whereas an ordered map uses a self-balancing BST (Red-Black Tree) to keep keys sorted and guarantee O(log n) worst-case operations plus range queries.",
  "table": [
    {
      "aspect": "Memory Layout",
      "left": "Array of buckets storing linked lists (separate chaining in STL) or inline slots (open addressing).",
      "right": "Node-based balanced binary search tree (typically a Red-Black Tree) with left/right/parent pointers and color bit."
    },
    {
      "aspect": "Time Complexity (Access / Search)",
      "left": "Average: O(1). Worst case (hash collisions / adversarial input): O(n).",
      "right": "Guaranteed worst case: O(log n) for lookup, lower_bound, upper_bound."
    },
    {
      "aspect": "Time Complexity (Insert / Delete)",
      "left": "Average: O(1) amortized (O(n) on rehash). Worst case: O(n).",
      "right": "Guaranteed worst case: O(log n) (rotations are O(1) and at most 2–3 per update)."
    },
    {
      "aspect": "Memory Usage & Overhead",
      "left": "Bucket pointer array + load-factor slack + node pointer per entry (open addressing uses less overhead than chaining).",
      "right": "3 pointers (parent/left/right) + color metadata per node (typically ~32 bytes overhead per node on 64-bit), no empty bucket array."
    },
    {
      "aspect": "Cache Locality",
      "left": "Moderate-to-poor for chaining (bucket jump + node chase); strong for flat open-addressing tables (e.g., absl::flat_hash_map).",
      "right": "Poor — tree nodes are scattered across the heap, causing cache misses on each level down."
    },
    {
      "aspect": "CRUD — Create",
      "left": "Hash key -> bucket index -> insert node in O(1) avg; rehashes entire table when load factor exceeds max_load_factor.",
      "right": "Compare keys down tree -> allocate node -> rebalance Red-Black Tree in O(log n)."
    },
    {
      "aspect": "CRUD — Read",
      "left": "Exact key lookup only: find(k) / operator[] in O(1) avg. Cannot answer range or min/max queries efficiently.",
      "right": "Exact lookup, min (begin()), max (rbegin()), lower_bound/upper_bound, predecessor/successor all in O(log n) (min is O(1) amortized/cached)."
    },
    {
      "aspect": "CRUD — Update",
      "left": "O(1) avg overwrite of mapped value; key is immutable (changing key requires erase + reinsert).",
      "right": "O(log n) lookup then overwrite value; key is immutable."
    },
    {
      "aspect": "CRUD — Delete",
      "left": "O(1) avg erase by key or iterator; worst-case O(n) on collision chain.",
      "right": "O(log n) erase by key (or O(1) amortized by iterator) with Red-Black rebalancing."
    },
    {
      "aspect": "Practical Applications",
      "left": "Frequency counting, caching, memoization, deduplication, Two Sum / subarray-sum-k, symbol tables.",
      "right": "Range queries [L, R], coordinate ordering, interval scheduling, event timelines, order books, adversarial competitive programming inputs."
    },
    {
      "aspect": "C++17 STL Equivalent",
      "left": "std::unordered_map<K, V> (and std::unordered_set<K>).",
      "right": "std::map<K, V> (and std::set<K>)."
    }
  ],
  "leftPros": [
    "O(1) average time for lookup, insert, and delete — typically fastest for pure exact-key lookups.",
    "Simple key requirement: only needs hash function and equality (no strict weak ordering required).",
    "Works well for strings and composite keys via custom hashers."
  ],
  "leftCons": [
    "Keys are unordered — no sorted traversal, min/max, lower_bound, or range queries.",
    "Vulnerable to O(n) worst-case hash collisions (hash-flooding attacks / anti-hash tests on Codeforces).",
    "Rehashing invalidates all iterators (though references to values stay valid in std::unordered_map)."
  ],
  "rightPros": [
    "Guaranteed O(log n) worst-case time — completely immune to hash collisions.",
    "Maintains keys in sorted order for in-order iteration, predecessor/successor, and range queries [L, R].",
    "Never rehashes; iterators and references remain valid across insertions (and deletions of other keys).",
    "Supports custom key types like std::pair<int,int> out of the box (std::unordered_map lacks a default hash for pairs)."
  ],
  "rightCons": [
    "Slower than a good hash map for pure exact-key queries by a constant + log n factor.",
    "Higher per-node pointer overhead (parent, left, right, color).",
    "Requires strict weak ordering (operator<) on keys."
  ],
  "chooseLeft": [
    "You only need exact-key lookup/insert/delete and key order does not matter.",
    "Input is trusted (or you supply a randomized hash like splitmix64) to avoid collision attacks.",
    "Maximum average throughput matters more than worst-case latency guarantees."
  ],
  "chooseRight": [
    "You need sorted iteration, min/max, predecessor/successor, or range queries via lower_bound/upper_bound.",
    "Worst-case O(log n) latency is required (real-time systems, untrusted inputs, competitive programming anti-hash tests).",
    "Keys are pairs/tuples or custom comparable types without writing a custom hash function."
  ],
  "practicalNote": "Use std::unordered_map (with reserve() or a custom splitmix64 hash on untrusted inputs) when you only need exact-key lookups. Switch to std::map the moment you need sorted order, lower_bound/upper_bound, std::pair keys without boilerplate, or guaranteed O(log n) worst-case bounds."
});
