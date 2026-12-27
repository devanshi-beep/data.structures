window.DSA_REGISTER_DS({
  "id": "bloom-filter",
  "num": 57,
  "category": "F",
  "title": "Bloom Filter",
  "shortDesc": "Space-efficient probabilistic bit array that guarantees zero false negatives for set membership queries using k hash functions.",
  "intro": {
    "what": "A **Bloom Filter** is a compact probabilistic data structure that tests whether an element belongs to a set. It can say **\"definitely not present\"** with 100% certainty, or **\"possibly present\"** with a small tunable false-positive rate.",
    "howItWorks": "It stores a bit array of size `m` (all initially 0) and uses `k` independent hash functions. Inserting a key sets the `k` hashed bit positions to `1`. Querying checks those same `k` bits: if any bit is `0`, the element was definitely never inserted; if all are `1`, it is probably in the set (though collisions from other keys can cause a false positive).",
    "characteristics": [
      "**Zero false negatives**: if an item was added, its bits stay `1` forever",
      "Small tunable **false-positive rate** determined by bit-array size `m`, hashes `k`, and items `n`",
      "`O(k)` constant-time insert and lookup independent of dataset size",
      "Extremely memory efficient because it never stores the actual keys",
      "Standard Bloom Filters **cannot delete**; a Counting Bloom Filter uses integer counters to allow deletion"
    ],
    "whenUsed": "Use a Bloom Filter to cheaply filter out non-existent keys before hitting an expensive disk, database, or network lookup — such as malicious URL checks, LSM-tree SSTable filtering (LevelDB/RocksDB), and web cache penetration protection."
  },
  "algorithms": [
    {
      "name": "Insert & Probabilistic Lookup",
      "explanation": "Uses `k` distinct hash functions (here computed via double hashing `h1(x) + i * h2(x)`) mapped modulo `m`. Insert flips `bits[pos] = true` for each `i` in `0..k-1`. Lookup returns `false` the moment any hashed bit is `false`, or `true` if all `k` bits are set.",
      "pseudocode": "function insert(key):\n    for i = 0..k - 1:\n        pos = (h1(key) + i * h2(key)) mod m\n        bits[pos] = 1\n\nfunction mightContain(key):\n    for i = 0..k - 1:\n        pos = (h1(key) + i * h2(key)) mod m\n        if bits[pos] == 0: return false\n    return true",
      "timeComplexity": "O(k) per insert/lookup",
      "spaceComplexity": "O(m) bits"
    },
    {
      "name": "Counting Bloom Filter (with Delete)",
      "explanation": "Replaces each single bit with a small integer counter. Insertion increments all `k` counters, lookup checks that all `k` counters are `> 0`, and deletion (for an element known to be inserted) decrements all `k` counters without breaking overlapping keys.",
      "pseudocode": "function insert(key):\n    for i = 0..k - 1:\n        counts[hash(key, i) mod m]++\n\nfunction remove(key):\n    if not mightContain(key): return\n    for i = 0..k - 1:\n        counts[hash(key, i) mod m]--\n\nfunction mightContain(key):\n    for i = 0..k - 1:\n        if counts[hash(key, i) mod m] == 0: return false\n    return true",
      "timeComplexity": "O(k) per insert/lookup/delete",
      "spaceComplexity": "O(m) counters"
    }
  ],
  "implementations": [
    {
      "name": "Insert & Probabilistic Lookup",
      "code": "#include <cstdint>\n#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\n\nclass BloomFilter {\n    int m;\n    int k;\n    vector<bool> bits;\n\n    uint64_t hash1(const string& s) const {\n        uint64_t h = 5381;\n        for (int i = 0; i < (int)s.size(); i++) {\n            h = h * 33 + (unsigned char)s[i];\n        }\n        return h;\n    }\n\n    uint64_t hash2(const string& s) const {\n        uint64_t h = 2166136261u;\n        for (int i = 0; i < (int)s.size(); i++) {\n            h ^= (unsigned char)s[i];\n            h *= 16777619u;\n        }\n        return (h | 1ULL);\n    }\n\npublic:\n    BloomFilter(int size, int numHashes) : m(size), k(numHashes), bits(size, false) {}\n\n    void insert(const string& key) {\n        uint64_t h1 = hash1(key);\n        uint64_t h2 = hash2(key);\n        for (int i = 0; i < k; i++) {\n            bits[(h1 + (uint64_t)i * h2) % m] = true;\n        }\n    }\n\n    bool mightContain(const string& key) const {\n        uint64_t h1 = hash1(key);\n        uint64_t h2 = hash2(key);\n        for (int i = 0; i < k; i++) {\n            if (!bits[(h1 + (uint64_t)i * h2) % m]) {\n                return false;\n            }\n        }\n        return true;\n    }\n};\n\nint main() {\n    BloomFilter bf(64, 3);\n    bf.insert(\"apple\");\n    bf.insert(\"banana\");\n    bf.insert(\"cherry\");\n\n    vector<string> tests = {\"apple\", \"banana\", \"grape\", \"mango\", \"cherry\"};\n    for (int i = 0; i < (int)tests.size(); i++) {\n        cout << tests[i] << \": \"\n             << (bf.mightContain(tests[i]) ? \"Possibly Present\" : \"Definitely Not Present\")\n             << endl;\n    }\n    return 0;\n}",
      "output": "apple: Possibly Present\nbanana: Possibly Present\ngrape: Definitely Not Present\nmango: Definitely Not Present\ncherry: Possibly Present"
    },
    {
      "name": "Counting Bloom Filter (with Delete)",
      "code": "#include <cstdint>\n#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\n\nclass CountingBloomFilter {\n    int m;\n    int k;\n    vector<int> counts;\n\n    uint64_t hash1(const string& s) const {\n        uint64_t h = 5381;\n        for (int i = 0; i < (int)s.size(); i++) {\n            h = h * 33 + (unsigned char)s[i];\n        }\n        return h;\n    }\n\n    uint64_t hash2(const string& s) const {\n        uint64_t h = 2166136261u;\n        for (int i = 0; i < (int)s.size(); i++) {\n            h ^= (unsigned char)s[i];\n            h *= 16777619u;\n        }\n        return (h | 1ULL);\n    }\n\npublic:\n    CountingBloomFilter(int size, int numHashes) : m(size), k(numHashes), counts(size, 0) {}\n\n    void insert(const string& key) {\n        uint64_t h1 = hash1(key);\n        uint64_t h2 = hash2(key);\n        for (int i = 0; i < k; i++) {\n            counts[(h1 + (uint64_t)i * h2) % m]++;\n        }\n    }\n\n    bool mightContain(const string& key) const {\n        uint64_t h1 = hash1(key);\n        uint64_t h2 = hash2(key);\n        for (int i = 0; i < k; i++) {\n            if (counts[(h1 + (uint64_t)i * h2) % m] == 0) {\n                return false;\n            }\n        }\n        return true;\n    }\n\n    void remove(const string& key) {\n        if (!mightContain(key)) return;\n        uint64_t h1 = hash1(key);\n        uint64_t h2 = hash2(key);\n        for (int i = 0; i < k; i++) {\n            int pos = (int)((h1 + (uint64_t)i * h2) % m);\n            if (counts[pos] > 0) counts[pos]--;\n        }\n    }\n};\n\nint main() {\n    CountingBloomFilter cbf(64, 3);\n    cbf.insert(\"alpha\");\n    cbf.insert(\"beta\");\n    cbf.insert(\"gamma\");\n\n    cout << \"Before delete - beta: \" << (cbf.mightContain(\"beta\") ? \"Present\" : \"Absent\") << endl;\n    cbf.remove(\"beta\");\n    cout << \"After delete  - beta: \" << (cbf.mightContain(\"beta\") ? \"Present\" : \"Absent\") << endl;\n    cout << \"Still present - alpha: \" << (cbf.mightContain(\"alpha\") ? \"Present\" : \"Absent\") << endl;\n    cout << \"Still present - gamma: \" << (cbf.mightContain(\"gamma\") ? \"Present\" : \"Absent\") << endl;\n    return 0;\n}",
      "output": "Before delete - beta: Present\nAfter delete  - beta: Absent\nStill present - alpha: Present\nStill present - gamma: Present"
    }
  ],
  "problems": [
    {
      "name": "Design HashSet",
      "description": "Exact membership set; contrast its memory cost and zero false-positive guarantee with a Bloom Filter.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/design-hashset/"
    },
    {
      "name": "Contains Duplicate",
      "description": "Detect repeated elements in a stream; Bloom Filters solve approximate duplicate detection in tight memory.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/contains-duplicate/"
    },
    {
      "name": "Bloom Filters - Introduction and Implementation",
      "description": "Core probabilistic bit-array mechanics, optimal hash count formulas, and false-positive analysis.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/bloom-filters-introduction-and-implementation/"
    },
    {
      "name": "Counting Bloom Filters - Introduction and Implementation",
      "description": "Extend Bloom Filters with counter buckets to safely support element deletion.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/counting-bloom-filters-introduction-and-implementation/"
    }
  ]
});
