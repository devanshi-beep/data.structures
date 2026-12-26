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
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nconst int SIZE = 10;\n\nstruct Node {\n    int key;\n    Node* next;\n};\n\nNode* table[SIZE];\n\nint hashFunc(int key) {\n    return ((key % SIZE) + SIZE) % SIZE;\n}\n\nbool contains(int key) {\n    int idx = hashFunc(key);\n    for (Node* temp = table[idx]; temp != nullptr; temp = temp->next)\n        if (temp->key == key) return true;\n    return false;\n}\n\nvoid insert(int key) {\n    if (contains(key)) {\n        cout << \"Duplicate \" << key << \" rejected\\n\";\n        return;\n    }\n    int idx = hashFunc(key);\n    table[idx] = new Node{key, table[idx]};\n}\n\nvoid removeKey(int key) {\n    int idx = hashFunc(key);\n    Node* temp = table[idx];\n    Node* prev = nullptr;\n    while (temp != nullptr) {\n        if (temp->key == key) {\n            if (prev == nullptr) table[idx] = temp->next;\n            else prev->next = temp->next;\n            delete temp;\n            cout << \"Deleted \" << key << \"\\n\";\n            return;\n        }\n        prev = temp;\n        temp = temp->next;\n    }\n    cout << key << \" not found\\n\";\n}\n\nvoid update(int oldKey, int newKey) {\n    if (!contains(oldKey)) {\n        cout << oldKey << \" not found\\n\";\n        return;\n    }\n    if (oldKey != newKey && contains(newKey)) {\n        cout << newKey << \" already exists\\n\";\n        return;\n    }\n    removeKey(oldKey);\n    insert(newKey);\n}\n\nvoid display() {\n    bool empty = true;\n    for (int i = 0; i < SIZE; i++) {\n        if (table[i] == nullptr) continue;\n        empty = false;\n        cout << \"[\" << i << \"] -> \";\n        for (Node* temp = table[i]; temp != nullptr; temp = temp->next)\n            cout << temp->key << \" \";\n        cout << \"\\n\";\n    }\n    if (empty) cout << \"(empty set)\\n\";\n}\n\nint main() {\n    insert(10);\n    insert(20);\n    insert(35);\n    insert(20);\n    display();\n    cout << \"contains(35): \" << (contains(35) ? \"Yes\" : \"No\") << \"\\n\";\n    cout << \"contains(99): \" << (contains(99) ? \"Yes\" : \"No\") << \"\\n\";\n    update(35, 37);\n    removeKey(10);\n    removeKey(99);\n    display();\n    return 0;\n}",
    "scratchOutput": "Duplicate 20 rejected\n[0] -> 20 10 \n[5] -> 35 \ncontains(35): Yes\ncontains(99): No\nDeleted 35\nDeleted 10\n99 not found\n[0] -> 20 \n[7] -> 37 ",
    "codeSections": [
      {
        "title": "Key-Only Bucket Storage",
        "explanation": "Each `Node` stores only `key` and `next` (no value field), saving memory for membership-only collections."
      },
      {
        "title": "Duplicate Check in `insert()`",
        "explanation": "`insert` calls `contains(key)` first so every element in the hash set stays strictly unique."
      },
      {
        "title": "Safe `update(oldKey, newKey)`",
        "explanation": "Because changing a key changes its hash bucket, `update` verifies preconditions then deletes `oldKey` and inserts `newKey`."
      },
      {
        "title": "Edge-Case Handling",
        "explanation": "`removeKey` and `display` cleanly handle missing keys and an empty set."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::unordered_set",
    "stlNote": "The C++17 STL provides `std::unordered_set<Key>` in `<unordered_set>`, supporting automatic deduplication, `insert`, `find`, `count`, `erase`, and bucket tuning.",
    "stlCode": "#include <iostream>\n#include <unordered_set>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nvoid printSorted(const unordered_set<int>& s) {\n    vector<int> v(s.begin(), s.end());\n    sort(v.begin(), v.end());\n    cout << \"{ \";\n    for (int x : v) cout << x << \" \";\n    cout << \"}\\n\";\n}\n\nint main() {\n    unordered_set<int> s;\n    s.insert(10);\n    s.insert(20);\n    s.insert(35);\n    auto res = s.insert(20);\n    cout << \"insert(20) again? \" << (res.second ? \"Yes\" : \"No\") << \"\\n\";\n    printSorted(s);\n\n    cout << \"contains(35): \" << (s.count(35) ? \"Yes\" : \"No\") << \"\\n\";\n    cout << \"contains(99): \" << (s.find(99) != s.end() ? \"Yes\" : \"No\") << \"\\n\";\n\n    if (s.erase(35)) s.insert(37);\n    s.erase(10);\n    printSorted(s);\n    cout << \"size=\" << s.size() << \", buckets=\" << s.bucket_count() << \"\\n\";\n    return 0;\n}",
    "stlOutput": "insert(20) again? No\n{ 10 20 35 }\ncontains(35): Yes\ncontains(99): No\n{ 20 37 }\nsize=2, buckets=5",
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
    ],
    "codeGuide": {
      "problem": "Build a Hash Set from scratch that stores unique integers and supports insert, membership check, update, delete, and display.",
      "approach": [
        "Use a fixed bucket array `Node* table[SIZE]` (`SIZE = 10`) with key-only linked list nodes.",
        "Reject duplicate insertions using `contains(key)`.",
        "Update a key safely by deleting `oldKey` and inserting `newKey` so it re-hashes to its new bucket."
      ],
      "explanation": [
        {
          "line": "struct Node { int key; Node* next; };",
          "note": "No value field is needed because a set stores only keys."
        },
        {
          "line": "if (contains(key)) { ... return; }",
          "note": "Enforces uniqueness on every insertion."
        },
        {
          "line": "removeKey(oldKey); insert(newKey);",
          "note": "Moves the updated key to its correct hash bucket."
        }
      ],
      "dryRun": [
        {
          "step": "1. Insert 10, 20, 35, 20",
          "detail": "10 and 20 go to bucket 0; 35 goes to bucket 5; duplicate 20 is rejected."
        },
        {
          "step": "2. contains(35) & contains(99)",
          "detail": "Returns Yes for 35 and No for 99."
        },
        {
          "step": "3. update(35, 37)",
          "detail": "Deletes 35 from bucket 5 and inserts 37 into bucket 7."
        },
        {
          "step": "4. removeKey(10) & removeKey(99)",
          "detail": "Removes 10 from bucket 0; 99 prints not found."
        }
      ],
      "timeComplexity": "Average O(1) for insert, contains, update, and delete; worst case O(n) if all keys collide. Space: O(n + SIZE)."
    },
    "stlGuide": {
      "problem": "Demonstrate unique-key storage and duplicate detection using `std::unordered_set`.",
      "approach": [
        "Use `s.insert(x)` and inspect `.second` to detect duplicates.",
        "Use `s.count(x)` or `s.find(x) != s.end()` for C++17 membership checks.",
        "Update keys with `erase(old)` followed by `insert(new)`, and sort before printing."
      ],
      "explanation": [
        {
          "line": "auto res = s.insert(20);",
          "note": "`res.second` is `false` when 20 is already in the set."
        },
        {
          "line": "s.find(99) != s.end()",
          "note": "C++17 membership check since `.contains()` arrived in C++20."
        },
        {
          "line": "if (s.erase(35)) s.insert(37);",
          "note": "Replaces immutable key 35 with 37 safely."
        }
      ],
      "dryRun": [
        {
          "step": "1. Insert 10, 20, 35, 20",
          "detail": "Second 20 returns false; set has { 10 20 35 }."
        },
        {
          "step": "2. Check 35 & 99",
          "detail": "35 -> Yes, 99 -> No."
        },
        {
          "step": "3. Replace 35->37 & erase 10",
          "detail": "Final set: { 20 37 }, size=2."
        }
      ],
      "timeComplexity": "Average O(1) per set operation; O(n log n) only to sort output for display."
    }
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
