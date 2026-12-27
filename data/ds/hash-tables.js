window.DSA_REGISTER_DS({
  "id": "hash-tables",
  "num": 15,
  "category": "B",
  "title": "Hash Tables",
  "shortDesc": "Core associative structure that maps keys to bucket indices via a hash function, delivering average O(1) lookup, insertion, and deletion with collision resolution.",
  "intro": {
    "what": "A **hash table** is a data structure that stores `(key, value)` entries inside a fixed or dynamically resized array of slots called **buckets**. A deterministic **hash function** converts each key into a bucket index so lookups jump straight to the target slot instead of scanning every element.",
    "howItWorks": "For a key `k` and table capacity `m`, the table computes an index `i = h(k) % m`. When two distinct keys map to the same index (**collision**), the table resolves it either by **separate chaining** (linking colliding entries in a per-bucket list) or by **open addressing** (probing alternate array slots such as linear probing `(i + step) % m`). Keeping the **load factor** `alpha = n / m` low via rehashing preserves short chains and fast probe sequences.",
    "characteristics": [
      "**Average `O(1)` operations**: Insert, search, and delete run in constant expected time under a good hash function and bounded load factor.",
      "**Deterministic hashing**: Equal keys must always produce the same hash value (`k1 == k2` implies `h(k1) == h(k2)`).",
      "**Collision resolution**: Separate chaining handles high load gracefully with linked buckets; open addressing improves cache locality inside one flat array.",
      "**Unordered storage**: Keys are distributed pseudo-randomly across buckets, so sorted traversal and range queries are not natively supported.",
      "**Worst-case `O(n)`**: Pathological collisions (or adversarial keys targeting a weak hash) can degrade all operations to a linear scan."
    ],
    "whenUsed": "Use hash tables whenever you need fast average `O(1)` lookup, insertion, or deletion by arbitrary keys and do not require sorted order. They power compiler symbol tables, database hash indexes, caches, DNS lookups, and the underlying engines of `HashMap`, `HashSet`, `std::unordered_map`, and `std::unordered_set`."
  },
  "algorithms": [
    {
      "name": "Separate Chaining Insert, Search, and Delete",
      "explanation": "Maintain an array of `m` bucket lists. To **insert** `(key, value)`, hash `key` to bucket `idx`, scan the chain to update an existing key, or append the new pair if absent. **Search** scans only `buckets[idx]` for `key`. **Delete** unlinks the matching node from `buckets[idx]`. Because each bucket holds on average `alpha = n / m` entries, all three operations run in `O(1 + alpha)` expected time.",
      "pseudocode": "idx = ((key % m) + m) % m\nINSERT(k, v):\n  for pair in buckets[idx]:\n    if pair.key == k: pair.val = v; return\n  buckets[idx].append((k, v))\nSEARCH(k):\n  for pair in buckets[idx]:\n    if pair.key == k: return pair.val\n  return NOT_FOUND\nDELETE(k):\n  remove node with key == k from buckets[idx]",
      "timeComplexity": "O(1) avg, O(n) worst",
      "spaceComplexity": "O(n + m)"
    },
    {
      "name": "Linear Probing Open Addressing",
      "explanation": "Store all entries directly inside a flat array of size `m`, marking each slot as `EMPTY`, `OCCUPIED`, or `DELETED` (tombstone). When a collision occurs at `idx`, probe `(idx + 1) % m`, `(idx + 2) % m`, and so on. Tombstones are critical: deleting an entry marks it `DELETED` instead of `EMPTY` so searches do not stop prematurely before reaching keys that probed past that slot, while new insertions can reuse tombstone slots.",
      "pseudocode": "idx = ((key % m) + m) % m\nINSERT(k):\n  firstTombstone = -1\n  for step = 0 to m - 1:\n    pos = (idx + step) % m\n    if state[pos] == OCCUPIED and keys[pos] == k: return\n    if state[pos] == DELETED and firstTombstone == -1: firstTombstone = pos\n    if state[pos] == EMPTY:\n      target = (firstTombstone != -1) ? firstTombstone : pos\n      keys[target] = k; state[target] = OCCUPIED; return\nSEARCH(k): probe until EMPTY or match\nDELETE(k): if found at pos, set state[pos] = DELETED",
      "timeComplexity": "O(1) avg, O(m) worst",
      "spaceComplexity": "O(m)"
    },
    {
      "name": "Division Hash Function",
      "explanation": "The division method maps an integer key `k` into `[0, m - 1]` via `h(k) = ((k % m) + m) % m`, where adding `m` before the second modulo handles negative keys safely in C++. Choosing `m` as a **prime number** far from powers of 2 avoids clustering when keys share common factors (for example, multiples of 6 colliding under `m = 6`).",
      "pseudocode": "DIVISION_HASH(key, m):\n  return ((key % m) + m) % m\n\n// Compare collision counts for keys using:\n// composite m = 6  vs  prime m = 7",
      "timeComplexity": "O(1)",
      "spaceComplexity": "O(m)"
    }
  ],
  "implementations": [
    {
      "name": "Separate Chaining Insert, Search, and Delete",
      "code": "#include <iostream>\n#include <list>\n#include <string>\n#include <utility>\n#include <vector>\nusing namespace std;\n\nclass ChainedHashTable {\n    vector<list<pair<int, string>>> buckets;\n    int hashIdx(int k) const { int m = static_cast<int>(buckets.size()); return ((k % m) + m) % m; }\npublic:\n    explicit ChainedHashTable(int size) : buckets(size) {}\n    void insert(int k, const string& v) {\n        auto& chain = buckets[hashIdx(k)];\n        for (auto& e : chain) {\n            if (e.first == k) { e.second = v; return; }\n        }\n        chain.push_back(make_pair(k, v));\n    }\n    bool search(int k, string& out) const {\n        for (const auto& e : buckets[hashIdx(k)]) {\n            if (e.first == k) { out = e.second; return true; }\n        }\n        return false;\n    }\n    bool remove(int k) {\n        auto& chain = buckets[hashIdx(k)];\n        for (auto it = chain.begin(); it != chain.end(); ++it) {\n            if (it->first == k) { chain.erase(it); return true; }\n        }\n        return false;\n    }\n    void print() const {\n        for (size_t i = 0; i < buckets.size(); ++i) {\n            cout << \"[\" << i << \"]:\";\n            for (const auto& e : buckets[i]) cout << \" -> (\" << e.first << \",\" << e.second << \")\";\n            cout << \"\\n\";\n        }\n    }\n};\n\nint main() {\n    ChainedHashTable ht(5);\n    ht.insert(10, \"ten\");\n    ht.insert(15, \"fifteen\");\n    ht.insert(7, \"seven\");\n    ht.insert(12, \"twelve\");\n    ht.insert(10, \"TEN\");\n    string val;\n    cout << \"search(15): \" << (ht.search(15, val) ? val : \"missing\") << \"\\n\";\n    cout << \"remove(10): \" << (ht.remove(10) ? \"ok\" : \"missing\") << \"\\n\";\n    ht.print();\n    return 0;\n}",
      "output": "search(15): fifteen\nremove(10): ok\n[0]: -> (15,fifteen)\n[1]:\n[2]: -> (7,seven) -> (12,twelve)\n[3]:\n[4]:"
    },
    {
      "name": "Linear Probing Open Addressing",
      "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nenum State { EMPTY, OCCUPIED, DELETED };\n\nclass LinearProbingTable {\n    vector<int> keys;\n    vector<State> st;\n    int m;\n    int hashIdx(int k) const { return ((k % m) + m) % m; }\npublic:\n    explicit LinearProbingTable(int size) : keys(size, 0), st(size, EMPTY), m(size) {}\n    bool insert(int k) {\n        int s = hashIdx(k), del = -1;\n        for (int i = 0; i < m; ++i) {\n            int p = (s + i) % m;\n            if (st[p] == OCCUPIED && keys[p] == k) return false;\n            if (st[p] == DELETED && del == -1) del = p;\n            if (st[p] == EMPTY) {\n                int t = (del != -1) ? del : p;\n                keys[t] = k; st[t] = OCCUPIED; return true;\n            }\n        }\n        if (del != -1) { keys[del] = k; st[del] = OCCUPIED; return true; }\n        return false;\n    }\n    int search(int k) const {\n        int s = hashIdx(k);\n        for (int i = 0; i < m; ++i) {\n            int p = (s + i) % m;\n            if (st[p] == EMPTY) return -1;\n            if (st[p] == OCCUPIED && keys[p] == k) return p;\n        }\n        return -1;\n    }\n    bool remove(int k) {\n        int p = search(k);\n        if (p == -1) return false;\n        st[p] = DELETED; return true;\n    }\n    void print() const {\n        for (int i = 0; i < m; ++i) {\n            cout << i << \":\";\n            if (st[i] == EMPTY) cout << \"EMPTY\";\n            else if (st[i] == DELETED) cout << \"DEL\";\n            else cout << keys[i];\n            cout << (i + 1 < m ? \"  \" : \"\\n\");\n        }\n    }\n};\n\nint main() {\n    LinearProbingTable ht(7);\n    int vals[] = {10, 17, 24, 5, 12};\n    for (int v : vals) ht.insert(v);\n    cout << \"Before delete: \"; ht.print();\n    ht.remove(17);\n    cout << \"After del(17): \"; ht.print();\n    cout << \"search(24) idx: \" << ht.search(24) << \"\\n\";\n    return 0;\n}",
      "output": "Before delete: 0:12  1:EMPTY  2:EMPTY  3:10  4:17  5:24  6:5\nAfter del(17): 0:12  1:EMPTY  2:EMPTY  3:10  4:DEL  5:24  6:5\nsearch(24) idx: 5"
    },
    {
      "name": "Division Hash Function",
      "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint divisionHash(int key, int m) {\n    return ((key % m) + m) % m;\n}\n\nint countCollisions(const vector<int>& keys, int m) {\n    vector<int> freq(m, 0);\n    int collisions = 0;\n    for (int k : keys) {\n        int idx = divisionHash(k, m);\n        if (freq[idx] > 0) ++collisions;\n        ++freq[idx];\n    }\n    return collisions;\n}\n\nint main() {\n    vector<int> keys = {12, 18, 24, 30, 36, -6, 13};\n    cout << \"Composite m = 6:\\n\";\n    for (int k : keys) {\n        cout << \"  h(\" << k << \") = \" << divisionHash(k, 6) << \"\\n\";\n    }\n    cout << \"  Collisions: \" << countCollisions(keys, 6) << \"\\n\";\n\n    cout << \"Prime m = 7:\\n\";\n    for (int k : keys) {\n        cout << \"  h(\" << k << \") = \" << divisionHash(k, 7) << \"\\n\";\n    }\n    cout << \"  Collisions: \" << countCollisions(keys, 7) << \"\\n\";\n    return 0;\n}",
      "output": "Composite m = 6:\n  h(12) = 0\n  h(18) = 0\n  h(24) = 0\n  h(30) = 0\n  h(36) = 0\n  h(-6) = 0\n  h(13) = 1\n  Collisions: 5\nPrime m = 7:\n  h(12) = 5\n  h(18) = 4\n  h(24) = 3\n  h(30) = 2\n  h(36) = 1\n  h(-6) = 1\n  h(13) = 6\n  Collisions: 1"
    }
  ],
  "problems": [
    {
      "name": "Design HashMap",
      "description": "Implement a HashMap from scratch supporting `put`, `get`, and `remove` without using built-in hash table libraries.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/design-hashmap/"
    },
    {
      "name": "Design HashSet",
      "description": "Build a HashSet supporting `add`, `remove`, and `contains` using buckets and a hash function.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/design-hashset/"
    },
    {
      "name": "Separate Chaining in Hashing",
      "description": "Insert an array of integers into a hash table of given bucket size using separate chaining to resolve collisions.",
      "difficulty": "Easy",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/separate-chaining-in-hashing-1587115621/1"
    },
    {
      "name": "Linear Probing in Hashing",
      "description": "Place elements into a fixed-size hash table using linear probing `(hash + i) % m` while skipping duplicates.",
      "difficulty": "Easy",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/linear-probing-in-hashing-1587115620/1"
    }
  ]
});
