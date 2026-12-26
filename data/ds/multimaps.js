window.DSA_REGISTER_DS({
  "id": "multimaps",
  "num": 20,
  "category": "B",
  "title": "Multimaps",
  "shortDesc": "Associative key-value container that permits multiple entries with identical keys, supporting range lookups (equal_range), count(key), and per-entry or bulk deletion.",
  "parentRelationship": "Multi-key extension of map structures. Note the C++ distinction: `std::multimap` (`<map>`) is a **sorted Red-Black Tree** (`O(log n)`), whereas `std::unordered_multimap` (`<unordered_map>`) is its **hash-based sibling** (`O(1)` average) belonging to Category B.",
  "tags": [
    "Duplicate Keys",
    "equal_range",
    "Key-Value",
    "One-to-Many",
    "C++17"
  ],
  "intro": {
    "what": "A Multimap is a key-value associative container that allows **multiple values to share the same key** (a one-to-many mapping). Instead of rejecting or overwriting duplicate keys like a standard map, every `insert(key, value)` succeeds and appends another entry under `key`. Queries use `count(key)` and `equal_range(key)` to retrieve all values associated with a key.",
    "purpose": "To naturally model one-to-many relationships (e.g., author → books, student → grades, timestamp → events, bucket → items) without manually nesting `vector` values.",
    "whyDeveloped": "Unique-key maps force callers to write `map[k].push_back(v)` and manually clean up empty vectors on delete. Multimaps make duplicate-key storage, range retrieval, and single-entry erasure first-class operations.",
    "problemSolved": "Cleanly stores colliding or repeated keys in sorted order (`std::multimap`) or hashed buckets (`std::unordered_multimap`), preserving insertion order among equivalent keys since C++11.",
    "whereUsed": [
      "HTTP query parameters & headers where a key repeats (e.g., `Set-Cookie`, `?tag=a&tag=b`)",
      "Event schedulers mapping timestamps to multiple simultaneous callbacks",
      "Inverted indexes mapping a keyword to multiple document IDs",
      "Graph adjacency representations mapping vertex `u` to outgoing edges"
    ],
    "whenToUse": [
      "Duplicate keys are natural and you want every `(key, value)` stored as its own entry",
      "You need `equal_range(key)` or ordered range queries across duplicate keys (`std::multimap`)",
      "You want `O(1)` average multi-key grouping (`std::unordered_multimap`)"
    ],
    "whenToAvoid": [
      "Keys are strictly unique (use `map` or `unordered_map`)",
      "You need `operator[]` syntax (`map[k]`) — multimaps intentionally omit `operator[]` because a key can map to multiple values!",
      "You frequently append/index values per key by position — `map<K, vector<V>>` is often more cache-friendly and ergonomic"
    ]
  },
  "internalWorking": {
    "overview": "This page illustrates a **sorted BST-backed multimap** storing each unique key once with a `std::vector<V>` chain of values in insertion order (and compares it with C++17 `std::multimap`, which stores every `(key, value)` as its own node inside a **Red-Black Tree**). Hash-based `std::unordered_multimap` instead groups equivalent keys contiguously inside their hash bucket list.",
    "memoryLayout": "In our custom BST multimap, each tree `Node` holds `{key, vector<value>, left*, right*}`, keeping lookup `O(h)` (`O(log n)` balanced) while avoiding duplicate key storage. In `std::multimap`, every single `(key, value)` pair is its own Red-Black Tree node.",
    "organization": "Keys are ordered ascending (`left < node < right`); values under the same key remain in insertion order. Traversing in-order emits all `(key, value)` pairs grouped by key in sorted order.",
    "accessMechanism": "Walk the BST comparing `key` to jump to the matching key node (or call `equal_range(key)` in STL, returning `[first, last)` iterators spanning all duplicates of `key`).",
    "properties": [
      "**No `operator[]` or `at()`**: Ambiguous which value would be returned when a key maps to multiple entries.",
      "**Relative order guarantee (C++11+)**: Equivalent keys remain in insertion order.",
      "**Two deletion modes**: `erase(key)` deletes ALL entries for `key`; `erase(iterator)` deletes ONLY ONE specific entry.",
      "**Two variants in C++ STL**: `std::multimap` (`O(log n)`, sorted) vs `std::unordered_multimap` (`O(1)` avg, hashed)."
    ],
    "allocation": "Tree nodes are heap-allocated on new distinct keys; value chains grow dynamically inside the node (or per-pair node in STL).",
    "pointersRefs": "In STL `std::multimap`, iterators and references stay valid across all insertions and deletions of OTHER elements.",
    "diagram": "Sorted MultiMap (BST of key -> values[])\n\n             [30: \"c1\", \"c2\"]\n             /              \\\n     [10: \"a\"]            [40: \"d\"]\n          \\                     \\\n       [20: \"b1\", \"b2\"]      [50: \"e\"]\n\n  equal_range(20) -> [(20,\"b1\"), (20,\"b2\")]  (count = 2)\n  eraseOne(20, \"b1\") -> [20: \"b2\"] stays intact!"
  },
  "crud": {
    "create": {
      "summary": "Always succeeds: insert `(key, value)` even if `key` already exists in the multimap.",
      "details": [
        "Locate `key` in the BST; if present, append `value` to its value list.",
        "If absent, allocate a new key node initialized with `[value]`.",
        "In `std::multimap`, `insert()` returns an `iterator` directly (NOT a `pair<iterator, bool>` because insertion never fails!)."
      ]
    },
    "read": {
      "summary": "Retrieve ALL values matching `key` via `findAll(key)` / `equal_range(key)`, or get multiplicity via `count(key)`.",
      "details": [
        "`equal_range(k)` returns `pair<iter, iter>` covering every entry with key `k`.",
        "`find(k)` returns an iterator to one entry with key `k` (usually the first).",
        "`count(k)` returns the exact number of entries sharing key `k`."
      ]
    },
    "update": {
      "summary": "Update a specific `(key, oldVal)` entry to `newVal` (or update all values under `key`).",
      "details": [
        "Never assign via `mm[k] = v` — `operator[]` does not exist for multimaps!",
        "Use `equal_range(k)` (or our `updateOne(k, oldVal, newVal)`) to locate the exact entry and overwrite `it->second`.",
        "To change a key itself, erase the entry and reinsert under the new key."
      ]
    },
    "deleteOp": {
      "summary": "Support both single-entry deletion (`eraseOne`) and deleting all entries for a key (`eraseAll`).",
      "details": [
        "`eraseOne(k, val)` removes only the matching value; deletes the BST node only when its value vector becomes empty.",
        "`eraseAll(k)` removes the entire key node and all its values in one step.",
        "In STL `std::multimap`, `mm.erase(key)` removes ALL entries for `key` — pass an iterator `mm.erase(it)` to remove just ONE!"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Create CustomMultiMap",
        "state": "empty BST, totalEntries=0"
      },
      {
        "step": "2",
        "operation": "insert(10,100),(20,200),(20,205),(30,300),(40,400),(50,500)",
        "state": "total=6 | {10:[100], 20:[200,205], 30:[300], 40:[400], 50:[500]}"
      },
      {
        "step": "3",
        "operation": "findAll(20) & count(20)",
        "state": "findAll(20)=[200, 205], count(20)=2"
      },
      {
        "step": "4",
        "operation": "updateOne(30, 300, 35)",
        "state": "30 updated: {10:[100], 20:[200,205], 30:[35], 40:[400], 50:[500]}"
      },
      {
        "step": "5",
        "operation": "eraseOne(20, 200)",
        "state": "only 200 removed; (20,205) stays! total=5"
      },
      {
        "step": "6",
        "operation": "Final state",
        "state": "total=5 | {10:[100], 20:[205], 30:[35], 40:[400], 50:[500]}"
      }
    ],
    "specialCases": {
      "summary": "Multimaps have two classic traps: assuming `operator[]` exists, and accidentally deleting all duplicate keys with `erase(key)`.",
      "limitations": [
        {
          "title": "`erase(key)` Deletes ALL Entries for That Key",
          "explanation": "Calling `mm.erase(20)` wipes out every single `(20, value)` pair, not just one.",
          "workaround": "Call `auto it = mm.find(20); if (it != mm.end()) mm.erase(it);` (or filter with `equal_range`) to remove a single entry.",
          "complexity": "O(log n) tree / O(1) avg hash"
        },
        {
          "title": "Unbalanced BST Worst Case (`O(n)`)",
          "explanation": "A plain BST multimap degrades to a skewed chain when keys are inserted in sorted order `10, 20, 30, 40, 50`.",
          "workaround": "Use a self-balancing tree (AVL / Red-Black Tree, like `std::multimap`) for guaranteed `O(log n)` or hashing (`std::unordered_multimap`) for `O(1)` avg.",
          "complexity": "O(n) skewed BST"
        },
        {
          "title": "No `operator[]`",
          "explanation": "Writing `mm[k]` fails to compile because one key can have many values.",
          "workaround": "Always use `insert`/`emplace` to add and `equal_range`/`find` to read.",
          "complexity": "Compile-time guard"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <vector>\n#include <algorithm>\n\n// Sorted BST-backed Multimap (each distinct key holds its values in insertion order)\nclass CustomMultiMap {\nprivate:\n    struct Node {\n        int key;\n        std::vector<int> values;\n        Node* left;\n        Node* right;\n        Node(int k, int v) : key(k), values(1, v), left(nullptr), right(nullptr) {}\n    };\n\n    Node* root;\n    size_t totalEntries;\n\n    static void destroy(Node* node) {\n        if (node == nullptr) return;\n        destroy(node->left);\n        destroy(node->right);\n        delete node;\n    }\n\n    static Node* findNode(Node* node, int key) {\n        while (node != nullptr) {\n            if (key < node->key) node = node->left;\n            else if (key > node->key) node = node->right;\n            else return node;\n        }\n        return nullptr;\n    }\n\n    static Node* insertRec(Node* node, int key, int value) {\n        if (node == nullptr) return new Node(key, value);\n        if (key < node->key) node->left = insertRec(node->left, key, value);\n        else if (key > node->key) node->right = insertRec(node->right, key, value);\n        else node->values.push_back(value); // duplicate key allowed!\n        return node;\n    }\n\n    static Node* minNode(Node* node) {\n        while (node != nullptr && node->left != nullptr) node = node->left;\n        return node;\n    }\n\n    static Node* eraseNodeRec(Node* node, int key, size_t& removedCount) {\n        if (node == nullptr) return nullptr;\n        if (key < node->key) {\n            node->left = eraseNodeRec(node->left, key, removedCount);\n        } else if (key > node->key) {\n            node->right = eraseNodeRec(node->right, key, removedCount);\n        } else {\n            if (removedCount == 0) removedCount = node->values.size();\n            if (node->left == nullptr) {\n                Node* r = node->right;\n                delete node;\n                return r;\n            }\n            if (node->right == nullptr) {\n                Node* l = node->left;\n                delete node;\n                return l;\n            }\n            Node* succ = minNode(node->right);\n            node->key = succ->key;\n            node->values = succ->values;\n            size_t dummy = 1; // don't double-count successor's values\n            node->right = eraseNodeRec(node->right, succ->key, dummy);\n        }\n        return node;\n    }\n\n    static void inOrderPrint(const Node* node) {\n        if (node == nullptr) return;\n        inOrderPrint(node->left);\n        std::cout << node->key << \":[\";\n        for (size_t i = 0; i < node->values.size(); ++i) {\n            std::cout << node->values[i];\n            if (i + 1 < node->values.size()) std::cout << \",\";\n        }\n        std::cout << \"] \";\n        inOrderPrint(node->right);\n    }\n\npublic:\n    CustomMultiMap() : root(nullptr), totalEntries(0) {}\n    ~CustomMultiMap() { destroy(root); }\n\n    CustomMultiMap(const CustomMultiMap&) = delete;\n    CustomMultiMap& operator=(const CustomMultiMap&) = delete;\n\n    // CREATE: always inserts (duplicate keys append)\n    void insert(int key, int value) {\n        root = insertRec(root, key, value);\n        ++totalEntries;\n    }\n\n    // READ: return all values for a key\n    std::vector<int> findAll(int key) const {\n        Node* n = findNode(root, key);\n        return n ? n->values : std::vector<int>();\n    }\n\n    size_t count(int key) const {\n        Node* n = findNode(root, key);\n        return n ? n->values.size() : 0;\n    }\n\n    // UPDATE: replace first matching (key, oldVal) -> (key, newVal)\n    bool updateOne(int key, int oldVal, int newVal) {\n        Node* n = findNode(root, key);\n        if (n == nullptr) return false;\n        for (size_t i = 0; i < n->values.size(); ++i) {\n            if (n->values[i] == oldVal) {\n                n->values[i] = newVal;\n                return true;\n            }\n        }\n        return false;\n    }\n\n    // DELETE: remove a single (key, value) pair\n    bool eraseOne(int key, int value) {\n        Node* n = findNode(root, key);\n        if (n == nullptr) return false;\n        auto it = std::find(n->values.begin(), n->values.end(), value);\n        if (it == n->values.end()) return false;\n        n->values.erase(it);\n        --totalEntries;\n        if (n->values.empty()) {\n            size_t dummy = 1;\n            root = eraseNodeRec(root, key, dummy);\n        }\n        return true;\n    }\n\n    // DELETE: remove ALL pairs with this key\n    size_t eraseAll(int key) {\n        size_t removed = 0;\n        root = eraseNodeRec(root, key, removed);\n        totalEntries -= removed;\n        return removed;\n    }\n\n    size_t size() const { return totalEntries; }\n\n    void display() const {\n        std::cout << \"{ \";\n        inOrderPrint(root);\n        std::cout << \"} (total=\" << totalEntries << \")\\n\";\n    }\n};\n\nint main() {\n    CustomMultiMap mm;\n\n    std::cout << \"=== CREATE (including duplicate key 20) ===\\n\";\n    mm.insert(30, 300);\n    mm.insert(10, 100);\n    mm.insert(50, 500);\n    mm.insert(20, 200);\n    mm.insert(20, 205);\n    mm.insert(40, 400);\n    mm.display();\n\n    std::cout << \"=== READ (key 20) ===\\n\";\n    std::vector<int> vals = mm.findAll(20);\n    std::cout << \"count(20) = \" << mm.count(20) << \", values = [\";\n    for (size_t i = 0; i < vals.size(); ++i) {\n        std::cout << vals[i] << (i + 1 < vals.size() ? \", \" : \"\");\n    }\n    std::cout << \"]\\n\";\n\n    std::cout << \"=== UPDATE (30: 300 -> 35) ===\\n\";\n    mm.updateOne(30, 300, 35);\n    mm.display();\n\n    std::cout << \"=== DELETE ONE (20, 200) ===\\n\";\n    mm.eraseOne(20, 200);\n    mm.display();\n\n    std::cout << \"=== DELETE ALL (20) ===\\n\";\n    std::cout << \"removed count: \" << mm.eraseAll(20) << \"\\n\";\n    mm.display();\n    return 0;\n}",
    "scratchOutput": "=== CREATE (including duplicate key 20) ===\n{ 10:[100] 20:[200,205] 30:[300] 40:[400] 50:[500] } (total=6)\n=== READ (key 20) ===\ncount(20) = 2, values = [200, 205]\n=== UPDATE (30: 300 -> 35) ===\n{ 10:[100] 20:[200,205] 30:[35] 40:[400] 50:[500] } (total=6)\n=== DELETE ONE (20, 200) ===\n{ 10:[100] 20:[205] 30:[35] 40:[400] 50:[500] } (total=5)\n=== DELETE ALL (20) ===\nremoved count: 1\n{ 10:[100] 30:[35] 40:[400] 50:[500] } (total=4)",
    "codeSections": [
      {
        "title": "Key-Grouped BST Nodes",
        "explanation": "Each BST node stores one distinct `key` plus a `std::vector<int>` of all values inserted under that key, preserving insertion order."
      },
      {
        "title": "Always-Succeeding `insert()`",
        "explanation": "If `key` already exists, `insertRec` appends to `node->values`; otherwise it creates a new node."
      },
      {
        "title": "Targeted `updateOne()` & `eraseOne()`",
        "explanation": "Updates or removes only the matching value under `key`. If the vector becomes empty, `eraseNodeRec` safely deletes the BST node."
      },
      {
        "title": "Bulk `eraseAll(key)`",
        "explanation": "Tracks removed value count via `removedCount` while handling all 3 standard BST deletion cases (0, 1, or 2 children)."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::multimap",
    "stlNote": "`std::multimap<K, V>` (`<map>`) keeps duplicate keys **sorted** using a Red-Black Tree (`O(log n)`). For hash-based `O(1)` average duplicate-key mapping, use `std::unordered_multimap<K, V>` (`<unordered_map>`).",
    "stlCode": "#include <iostream>\n#include <map>\n#include <string>\n#include <utility>\n\nvoid printAll(const std::multimap<int, std::string>& mm, const char* label) {\n    std::cout << label << \"{ \";\n    for (auto it = mm.begin(); it != mm.end(); ++it) {\n        std::cout << it->first << \":\" << it->second << \" \";\n    }\n    std::cout << \"}(size=\" << mm.size() << \")\\n\";\n}\n\nint main() {\n    std::multimap<int, std::string> mm;\n\n    // CREATE (duplicate key 20 allowed; returns iterator directly)\n    mm.emplace(10, \"ten\");\n    mm.emplace(20, \"twenty-a\");\n    mm.emplace(20, \"twenty-b\");\n    mm.emplace(30, \"thirty\");\n    mm.emplace(40, \"forty\");\n    mm.emplace(50, \"fifty\");\n    printAll(mm, \"After CREATE: \");\n\n    // READ via count + equal_range\n    std::cout << \"count(20) = \" << mm.count(20) << \"\\n\";\n    auto range = mm.equal_range(20);\n    std::cout << \"equal_range(20): \";\n    for (auto it = range.first; it != range.second; ++it) {\n        std::cout << it->second << \" \";\n    }\n    std::cout << \"\\n\";\n\n    // UPDATE via iterator (no operator[]!)\n    auto it30 = mm.find(30);\n    if (it30 != mm.end()) it30->second = \"thirty-five\";\n    printAll(mm, \"After UPDATE (30): \");\n\n    // DELETE single entry vs all entries for key 20\n    auto first20 = mm.find(20);\n    if (first20 != mm.end()) mm.erase(first20);\n    printAll(mm, \"After erase(iterator for 20): \");\n\n    mm.emplace(20, \"twenty-c\");\n    size_t bulk = mm.erase(20); // deletes ALL 20s!\n    std::cout << \"erase(20) removed \" << bulk << \" entries.\\n\";\n    printAll(mm, \"Final: \");\n    return 0;\n}",
    "stlOutput": "After CREATE: { 10:ten 20:twenty-a 20:twenty-b 30:thirty 40:forty 50:fifty }(size=6)\ncount(20) = 2\nequal_range(20): twenty-a twenty-b \nAfter UPDATE (30): { 10:ten 20:twenty-a 20:twenty-b 30:thirty-five 40:forty 50:fifty }(size=6)\nAfter erase(iterator for 20): { 10:ten 20:twenty-b 30:thirty-five 40:forty 50:fifty }(size=5)\nerase(20) removed 2 entries.\nFinal: { 10:ten 30:thirty-five 40:forty 50:fifty }(size=4)",
    "stlHighlights": [
      {
        "aspect": "Sorted vs Hashed",
        "detail": "`std::multimap` (`<map>`) is a Red-Black Tree (`O(log n)`). `std::unordered_multimap` (`<unordered_map>`) is a hash table (`O(1)` avg)."
      },
      {
        "aspect": "`equal_range(k)`",
        "detail": "Returns `pair<iter, iter>` spanning every entry with key `k` in insertion order."
      },
      {
        "aspect": "No `operator[]`",
        "detail": "Multimaps forbid `mm[k]` because keys are not unique."
      },
      {
        "aspect": "Single vs Bulk Erase",
        "detail": "`mm.erase(it)` deletes ONE entry; `mm.erase(key)` deletes ALL entries matching `key`."
      }
    ]
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Initializes empty tree/bucket root."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(log n) tree / O(1) hash",
        "worst": "O(log n) RB / O(n) hash",
        "space": "O(1)",
        "why": "Always inserts without rejecting duplicates."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(log n + k) / O(1 + k)",
        "worst": "O(log n + k) / O(n)",
        "space": "O(1)",
        "why": "Locates key plus visits all `k` values sharing that key."
      },
      {
        "op": "Access",
        "best": "O(log n)",
        "avg": "O(log n) / O(1)",
        "worst": "O(log n) / O(n)",
        "space": "O(1)",
        "why": "Via `find(key)` or `equal_range(key)` (no `operator[]`)."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(log n) / O(1)",
        "worst": "O(log n) / O(n)",
        "space": "O(1)",
        "why": "Update `it->second` directly after locating the entry."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(log n) / O(1)",
        "worst": "O(log n + k) / O(n)",
        "space": "O(1)",
        "why": "Single iterator erase is `O(1)` amortized / `O(log n)`; bulk `erase(key)` removes all `k` matches."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Visits all stored `(key, value)` pairs in sorted (tree) or bucket (hash) order."
      }
    ],
    "note": "In the table above, tree bounds apply to balanced `std::multimap` (and balanced BSTs) while hash bounds apply to `std::unordered_multimap`. Our custom scratch BST is unbalanced, so sorted inputs take `O(n)`."
  },
  "practicalUses": {
    "realWorld": [
      "HTTP headers and URL query parameter parsers",
      "Event schedulers and calendar systems (multiple events at the same timestamp)",
      "Database non-unique secondary indexes"
    ],
    "programming": [
      "Grouping records by shared attribute without managing `vector` cleanup",
      "Inverted indexes (`word -> docId`)",
      "Storing duplicate-priority jobs or ties"
    ],
    "competitive": [
      "Sweep-line events happening at the same coordinate",
      "Grouping elements by value or remainder in sorted key order",
      "Reconstruct Itinerary / multi-edge graphs"
    ],
    "interviews": [
      "Why does `std::multimap` NOT have `operator[]`?",
      "Difference between `mm.erase(key)` and `mm.erase(it)`",
      "`std::multimap` vs `std::map<K, std::vector<V>>` trade-offs"
    ],
    "algorithms": [
      "Sweep-line interval processing",
      "Multi-key bucket grouping & range queries",
      "Topological/edge indexing"
    ],
    "problems": [
      "Vertical Order Traversal of a Binary Tree (LeetCode 987)",
      "Time Based Key-Value Store (LeetCode 981)",
      "Group Shifted Strings (LeetCode 249)",
      "My Calendar variants (LeetCode 729 / 731)"
    ]
  }
});
