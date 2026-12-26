window.DSA_REGISTER_DS({
  "id": "hash-sets",
  "num": 17,
  "category": "B",
  "title": "Hash Sets",
  "shortDesc": "Unordered collection of unique keys backed by a hash table, offering average O(1) membership tests, duplicate rejection, insertion, and deletion.",
  "parentRelationship": "Key-only specialization of `Hash Tables` (#15) (conceptually a `Hash Map` with no value field). Sibling to `Unordered Sets` (#19), `Multisets` (#21, allows duplicates), and `Ordered Sets` (#51, sorted BST).",
  "tags": [
    "Unique Keys",
    "Membership",
    "Deduplication",
    "Set Algebra",
    "Average O(1)"
  ],
  "intro": {
    "what": "A Hash Set stores a mathematical set of **distinct keys** with no associated values and no guaranteed ordering. Every insertion automatically checks whether the key is already present and **rejects duplicates**, while membership queries (`contains(x)`) complete in average `O(1)` time.",
    "purpose": "To answer 'have I seen this element before?' in constant average time and maintain a deduplicated collection efficiently.",
    "whyDeveloped": "When only presence/absence matters, storing a dummy value inside a Hash Map wastes memory and obscures intent. A Hash Set drops the value field while keeping the full speed of hashing.",
    "problemSolved": "Replaces slow `O(n)` duplicate checks on arrays/vectors and `O(log n)` lookups on balanced trees when sorted order is unnecessary.",
    "whereUsed": [
      "Visited-node tracking in BFS/DFS graph traversals with non-contiguous labels",
      "Email, URL, and username deduplication in pipelines and web crawlers",
      "Stop-word filtering and keyword allowlists/denylists",
      "Computing set union, intersection, and difference in query engines"
    ],
    "whenToUse": [
      "You need fast `O(1)` membership testing (`contains`) and automatic deduplication",
      "No value needs to be attached to each key",
      "Sorted order or range queries are not required"
    ],
    "whenToAvoid": [
      "You need to retain duplicate copies or frequencies (use `Multiset` or `Hash Map` of counts)",
      "You need sorted output or `lower_bound` / `upper_bound` (use `std::set`)",
      "Memory is tight and keys are small integers `0..N-1` (use `vector<bool>` or `std::bitset`)"
    ]
  },
  "internalWorking": {
    "overview": "A Hash Set uses a bucket array of size `B` plus a hash function `hash(k) % B`. When inserting `k`, it inspects only `buckets[idx]`. If `k` is already there, insertion is rejected (`return false`); otherwise `k` is added and `count` increases. When `count / B > maxLoadFactor`, the bucket array grows and all unique keys are rehashed.",
    "memoryLayout": "Using separate chaining, `buckets` is a contiguous `std::vector<Node*>` where each `Node` stores only `key` and `next*` (smaller than a map node because there is no `value` field).",
    "organization": "Every unique key resides in exactly one bucket chain; duplicate entries never exist anywhere in the structure.",
    "accessMechanism": "Hash the queried key to find bucket `idx`, then scan that short chain comparing `curr->key == key`. There is no positional index (`set[i]` is invalid).",
    "properties": [
      "**Strict uniqueness**: Duplicate inserts are silently ignored and return `false`.",
      "**Keys are conceptually immutable**: To 'update' element `oldKey -> newKey`, erase `oldKey` and insert `newKey`.",
      "**Average `O(1)` set algebra**: Checking intersection or difference loops over one set and calls `contains()` in the other in `O(|A| + |B|)` average time.",
      "**Unordered**: Iteration order depends on hash values and bucket count, not insertion order."
    ],
    "allocation": "Dynamic bucket vector + one node per distinct element. Automatic rehashing keeps load factor bounded.",
    "pointersRefs": "Pointer-based chains keep existing key addresses valid across insertions/rehashes; only erasing a key invalidates references to that key.",
    "diagram": "HashSet<int>  (B = 7, n = 5, alpha = 0.71)\n\n  [0] -> nullptr\n  [1] -> [50] -> nullptr\n  [2] -> [30] -> nullptr\n  [3] -> [10] -> nullptr\n  [4] -> nullptr\n  [5] -> [40] -> nullptr\n  [6] -> [20] -> nullptr\n\n  insert(30) -> found in bucket[2] -> REJECTED (duplicate!)\n  update(30, 35) -> erase(30) then insert(35) -> 35 moves to bucket[0]!"
  },
  "crud": {
    "create": {
      "summary": "Insert a key only if it is not already in the set; reject duplicates and return a status boolean.",
      "details": [
        "Hash `key` and scan its target bucket for equality.",
        "If present, return `false` without altering `count`.",
        "Otherwise rehash if load exceeds threshold, add node to bucket head, increment `count`, and return `true`."
      ]
    },
    "read": {
      "summary": "Test whether a key is present in the set (`contains`) in average `O(1)` time.",
      "details": [
        "Compute `idx = hash(key) % B` and scan `buckets[idx]`.",
        "Return `true` on match, `false` if chain ends.",
        "Because keys have no values, `read` is purely a membership test."
      ]
    },
    "update": {
      "summary": "Replace an existing element `oldKey` with `newKey` using an erase-then-insert operation.",
      "details": [
        "Keys cannot be overwritten in place because changing a key changes its hash bucket.",
        "Check `oldKey` exists (and decide how to handle if `newKey` already exists — avoid accidentally shrinking the set or losing `oldKey`).",
        "Remove `oldKey` and insert `newKey` so the new element lands in its correct bucket."
      ]
    },
    "deleteOp": {
      "summary": "Remove a key from its bucket chain if present and decrement `count`.",
      "details": [
        "Locate `key` inside `buckets[hash(key) % B]`.",
        "Unlink node, free memory, decrement `count`, and return `true`; return `false` if absent."
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Create HashSet(B=7)",
        "state": "B=7, n=0, {}"
      },
      {
        "step": "2",
        "operation": "insert(10, 20, 30, 40, 50) + insert(30)",
        "state": "n=5, duplicate 30 REJECTED | {10, 20, 30, 40, 50}"
      },
      {
        "step": "3",
        "operation": "contains(30) & contains(99)",
        "state": "contains(30)=true, contains(99)=false"
      },
      {
        "step": "4",
        "operation": "update(30, 35) [erase 30, insert 35]",
        "state": "n=5 | {10, 20, 35, 40, 50}"
      },
      {
        "step": "5",
        "operation": "remove(20)",
        "state": "n=4 | {10, 35, 40, 50}"
      },
      {
        "step": "6",
        "operation": "Final state",
        "state": "n=4, unique elements: {10, 35, 40, 50}"
      }
    ],
    "specialCases": {
      "summary": "Hash Sets are simple and fast, but watch out for non-existent in-place updates, duplicates, and hash collisions.",
      "limitations": [
        {
          "title": "No In-Place Key Mutation",
          "explanation": "Mutating a stored key changes its hash and makes it unreachable in future lookups.",
          "workaround": "Always perform `erase(oldKey)` followed by `insert(newKey)`.",
          "complexity": "O(1) avg"
        },
        {
          "title": "No Duplicate Counts",
          "explanation": "Inserting `30` five times stores only a single `30`.",
          "workaround": "Use `Multiset` (`std::multiset` / `std::unordered_multiset`) or `Hash Map<K, int>` if multiplicity matters.",
          "complexity": "O(1) avg"
        },
        {
          "title": "Unordered Set Operations",
          "explanation": "Intersection/union results are unsorted unless copied and sorted afterward.",
          "workaround": "Sort the output vector (`O(n log n)`) or use `std::set` directly when sorted output is required.",
          "complexity": "O(n log n) to sort"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <vector>\n#include <algorithm>\n\nclass HashSet {\nprivate:\n    struct Node {\n        int key;\n        Node* next;\n        Node(int k, Node* n) : key(k), next(n) {}\n    };\n\n    std::vector<Node*> buckets;\n    size_t count;\n    double maxLoad;\n\n    size_t hashIndex(int key, size_t cap) const {\n        long long k = static_cast<long long>(key);\n        long long m = static_cast<long long>(cap);\n        return static_cast<size_t>(((k % m) + m) % m);\n    }\n\n    void rehash(size_t newCap) {\n        std::vector<Node*> nextBuckets(newCap, nullptr);\n        for (size_t i = 0; i < buckets.size(); ++i) {\n            Node* curr = buckets[i];\n            while (curr != nullptr) {\n                Node* nxt = curr->next;\n                size_t idx = hashIndex(curr->key, newCap);\n                curr->next = nextBuckets[idx];\n                nextBuckets[idx] = curr;\n                curr = nxt;\n            }\n        }\n        buckets.swap(nextBuckets);\n    }\n\npublic:\n    explicit HashSet(size_t initialCap = 7, double loadThreshold = 0.75)\n        : buckets(initialCap > 0 ? initialCap : 7, nullptr),\n          count(0),\n          maxLoad(loadThreshold) {}\n\n    ~HashSet() { clear(); }\n\n    HashSet(const HashSet&) = delete;\n    HashSet& operator=(const HashSet&) = delete;\n\n    void clear() {\n        for (size_t i = 0; i < buckets.size(); ++i) {\n            Node* curr = buckets[i];\n            while (curr != nullptr) {\n                Node* nxt = curr->next;\n                delete curr;\n                curr = nxt;\n            }\n            buckets[i] = nullptr;\n        }\n        count = 0;\n    }\n\n    // CREATE: returns false if duplicate\n    bool insert(int key) {\n        size_t idx = hashIndex(key, buckets.size());\n        Node* curr = buckets[idx];\n        while (curr != nullptr) {\n            if (curr->key == key) return false;\n            curr = curr->next;\n        }\n        if (static_cast<double>(count + 1) / buckets.size() > maxLoad) {\n            rehash(buckets.size() * 2 + 1);\n            idx = hashIndex(key, buckets.size());\n        }\n        buckets[idx] = new Node(key, buckets[idx]);\n        ++count;\n        return true;\n    }\n\n    // READ: membership check\n    bool contains(int key) const {\n        size_t idx = hashIndex(key, buckets.size());\n        Node* curr = buckets[idx];\n        while (curr != nullptr) {\n            if (curr->key == key) return true;\n            curr = curr->next;\n        }\n        return false;\n    }\n\n    // DELETE\n    bool remove(int key) {\n        size_t idx = hashIndex(key, buckets.size());\n        Node* curr = buckets[idx];\n        Node* prev = nullptr;\n        while (curr != nullptr) {\n            if (curr->key == key) {\n                if (prev == nullptr) buckets[idx] = curr->next;\n                else prev->next = curr->next;\n                delete curr;\n                --count;\n                return true;\n            }\n            prev = curr;\n            curr = curr->next;\n        }\n        return false;\n    }\n\n    // UPDATE: safely replace oldKey with newKey (re-hashed!)\n    bool update(int oldKey, int newKey) {\n        if (!contains(oldKey)) return false;\n        if (oldKey == newKey) return true;\n        if (contains(newKey)) return false; // prevent collapsing two keys\n        remove(oldKey);\n        insert(newKey);\n        return true;\n    }\n\n    size_t size() const { return count; }\n    size_t bucketCount() const { return buckets.size(); }\n\n    std::vector<int> toSortedVector() const {\n        std::vector<int> out;\n        out.reserve(count);\n        for (size_t i = 0; i < buckets.size(); ++i) {\n            Node* curr = buckets[i];\n            while (curr != nullptr) {\n                out.push_back(curr->key);\n                curr = curr->next;\n            }\n        }\n        std::sort(out.begin(), out.end());\n        return out;\n    }\n\n    std::vector<int> intersectionWith(const HashSet& other) const {\n        std::vector<int> res;\n        const HashSet& smaller = (count <= other.count) ? *this : other;\n        const HashSet& larger  = (count <= other.count) ? other : *this;\n        for (size_t i = 0; i < smaller.buckets.size(); ++i) {\n            Node* curr = smaller.buckets[i];\n            while (curr != nullptr) {\n                if (larger.contains(curr->key)) res.push_back(curr->key);\n                curr = curr->next;\n            }\n        }\n        std::sort(res.begin(), res.end());\n        return res;\n    }\n\n    void displaySorted(const char* label) const {\n        std::vector<int> vals = toSortedVector();\n        std::cout << label << \"{ \";\n        for (size_t i = 0; i < vals.size(); ++i) {\n            std::cout << vals[i];\n            if (i + 1 < vals.size()) std::cout << \", \";\n        }\n        std::cout << \" } (size=\" << count << \", buckets=\" << buckets.size() << \")\\n\";\n    }\n};\n\nint main() {\n    HashSet hs(7, 0.75);\n\n    std::cout << \"=== CREATE ===\\n\";\n    hs.insert(10);\n    hs.insert(20);\n    hs.insert(30);\n    hs.insert(40);\n    hs.insert(50);\n    std::cout << \"duplicate insert(30): \" << (hs.insert(30) ? \"ADDED\" : \"REJECTED\") << \"\\n\";\n    hs.displaySorted(\"Set: \");\n\n    std::cout << \"=== READ ===\\n\";\n    std::cout << \"contains(30): \" << (hs.contains(30) ? \"true\" : \"false\") << \"\\n\";\n    std::cout << \"contains(99): \" << (hs.contains(99) ? \"true\" : \"false\") << \"\\n\";\n\n    std::cout << \"=== UPDATE (30 -> 35) ===\\n\";\n    hs.update(30, 35);\n    hs.displaySorted(\"After update: \");\n\n    std::cout << \"=== DELETE (20) ===\\n\";\n    hs.remove(20);\n    hs.displaySorted(\"After delete: \");\n\n    HashSet other;\n    other.insert(35);\n    other.insert(50);\n    other.insert(99);\n    std::vector<int> inter = hs.intersectionWith(other);\n    std::cout << \"Intersection with {35, 50, 99}: { \";\n    for (size_t i = 0; i < inter.size(); ++i) {\n        std::cout << inter[i] << (i + 1 < inter.size() ? \", \" : \" \");\n    }\n    std::cout << \"}\\n\";\n    return 0;\n}",
    "scratchOutput": "=== CREATE ===\nduplicate insert(30): REJECTED\nSet: { 10, 20, 30, 40, 50 } (size=5, buckets=7)\n=== READ ===\ncontains(30): true\ncontains(99): false\n=== UPDATE (30 -> 35) ===\nAfter update: { 10, 20, 35, 40, 50 } (size=5, buckets=7)\n=== DELETE (20) ===\nAfter delete: { 10, 35, 40, 50 } (size=4, buckets=7)\nIntersection with {35, 50, 99}: { 35, 50 }",
    "codeSections": [
      {
        "title": "Key-Only `Node`",
        "explanation": "Stores only `int key` and `Node* next`, saving memory compared to a key-value map node."
      },
      {
        "title": "Duplicate Rejection",
        "explanation": "`insert()` scans the bucket chain first and returns `false` if `key` is already stored, guaranteeing set uniqueness."
      },
      {
        "title": "Safe `update(oldKey, newKey)`",
        "explanation": "Refuses to overwrite if `oldKey` is missing or `newKey` already exists, then performs `remove(oldKey)` + `insert(newKey)` so `newKey` is placed in its true hash bucket."
      },
      {
        "title": "Set Intersection Helper",
        "explanation": "`intersectionWith` iterates the **smaller** set and probes the **larger** set in `O(min(|A|, |B|))` average time, returning a sorted `std::vector<int>` cleanly without copying the non-copyable `HashSet`."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::unordered_set",
    "stlNote": "The C++17 STL provides `std::unordered_set<Key>` in `<unordered_set>`, supporting automatic deduplication, `insert`, `find`, `count`, `erase`, and bucket tuning.",
    "stlCode": "#include <iostream>\n#include <unordered_set>\n#include <vector>\n#include <algorithm>\n\nvoid printSorted(const std::unordered_set<int>& s, const char* label) {\n    std::vector<int> v(s.begin(), s.end());\n    std::sort(v.begin(), v.end());\n    std::cout << label << \"{ \";\n    for (size_t i = 0; i < v.size(); ++i) {\n        std::cout << v[i];\n        if (i + 1 < v.size()) std::cout << \", \";\n    }\n    std::cout << \" }\\n\";\n}\n\nint main() {\n    std::unordered_set<int> s;\n\n    // CREATE\n    s.insert(10);\n    s.insert(20);\n    s.insert(30);\n    s.insert(40);\n    s.insert(50);\n    auto dup = s.insert(30);\n    std::cout << \"insert(30) again inserted? \" << (dup.second ? \"YES\" : \"NO\") << \"\\n\";\n    printSorted(s, \"After CREATE: \");\n\n    // READ\n    std::cout << \"count(30): \" << s.count(30) << \", found(99): \"\n              << (s.find(99) != s.end() ? \"YES\" : \"NO\") << \"\\n\";\n\n    // UPDATE (erase + insert)\n    if (s.erase(30) > 0) s.insert(35);\n    printSorted(s, \"After UPDATE (30->35): \");\n\n    // DELETE\n    s.erase(20);\n    printSorted(s, \"After DELETE (20): \");\n    std::cout << \"size=\" << s.size() << \", buckets=\" << s.bucket_count()\n              << \", load=\" << s.load_factor() << \"\\n\";\n    return 0;\n}",
    "stlOutput": "insert(30) again inserted? NO\nAfter CREATE: { 10, 20, 30, 40, 50 }\ncount(30): 1, found(99): NO\nAfter UPDATE (30->35): { 10, 20, 35, 40, 50 }\nAfter DELETE (20): { 10, 35, 40, 50 }\nsize=4, buckets=11, load=0.363636",
    "stlHighlights": [
      {
        "aspect": "Return Value of `insert()`",
        "detail": "`pair<iterator, bool>` — `.second` tells you immediately if the key was newly inserted (great for duplicate detection!)."
      },
      {
        "aspect": "Membership Check",
        "detail": "In C++17 (no `.contains()` yet — that arrived in C++20), use `s.find(x) != s.end()` or `s.count(x) > 0`."
      },
      {
        "aspect": "No Update Operator",
        "detail": "Keys are `const` inside `std::unordered_set`; update via `erase(old)` + `insert(new)` (or C++17 `extract()` node handle)."
      }
    ]
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(B)",
        "avg": "O(B)",
        "worst": "O(B)",
        "space": "O(B)",
        "why": "Allocates `B` empty buckets."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1) amort",
        "worst": "O(n)",
        "space": "O(1) amort",
        "why": "Hash check + prepend if unique; rare rehash amortizes to `O(1)`."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Membership scan touches only one bucket chain."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Key-only check (`contains`). No positional indexing exists."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Erase old key + insert new key = two `O(1)` avg operations."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Unlink key from its bucket chain."
      },
      {
        "op": "Traversal",
        "best": "O(n + B)",
        "avg": "O(n + B)",
        "worst": "O(n + B)",
        "space": "O(1)",
        "why": "Iterates across all buckets and stored unique keys."
      }
    ],
    "note": "To eliminate duplicate checks in `O(n)` total time when deduplicating an array of size `n`, inserting each element into a Hash Set achieves `O(n)` expected time vs `O(n log n)` for sorting."
  },
  "practicalUses": {
    "realWorld": [
      "URL visited filters in web crawlers and email blocklists",
      "Deduplicating database query results (`SELECT DISTINCT` via hash aggregate)",
      "Spell-check dictionary lookups and spam token filters"
    ],
    "programming": [
      "Checking for duplicates in an array or stream in one pass",
      "Tracking visited nodes/states during BFS, DFS, and cycle detection",
      "Computing set union, intersection, and symmetric difference"
    ],
    "competitive": [
      "Longest Consecutive Sequence (LeetCode 128) in `O(n)` expected time",
      "Happy Number cycle detection and Missing/Repeated element checks",
      "Fast lookup of forbidden cells/states"
    ],
    "interviews": [
      "Design HashSet without built-in hash table libraries (LeetCode 705)",
      "Explain why keys are immutable in a HashSet",
      "Contrast HashSet vs TreeSet vs Bloom Filter"
    ],
    "algorithms": [
      "Duplicate detection & cycle detection",
      "Set algebra (intersection / difference)",
      "Longest consecutive sequence expansion"
    ],
    "problems": [
      "Design HashSet (LeetCode 705)",
      "Contains Duplicate (LeetCode 217)",
      "Longest Consecutive Sequence (LeetCode 128)",
      "Intersection of Two Arrays (LeetCode 349)",
      "Happy Number (LeetCode 202)"
    ]
  }
});
