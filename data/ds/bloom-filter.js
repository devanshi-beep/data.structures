window.DSA_REGISTER_DS({
  "id": "bloom-filter",
  "num": 57,
  "category": "F",
  "title": "Bloom Filter",
  "shortDesc": "Space-efficient probabilistic bit array guaranteeing zero false negatives while answering set membership in O(k) time.",
  "parentRelationship": "Probabilistic cousin of **Hash Sets** (#17). Discards storing keys altogether and retains only a compact `m`-bit fingerprint array with `k` hash probes.",
  "tags": [
    "Probabilistic",
    "Bit Array",
    "Zero False Negatives",
    "Streaming",
    "Databases"
  ],
  "intro": {
    "what": "A **Bloom Filter** is an `m`-bit array paired with `k` independent hash functions that tests whether an element is a member of a set. It can return **false positives** (claiming an absent key might exist), but **never false negatives** (if it says absent, the key was definitely never inserted).",
    "purpose": "To filter out guaranteed misses cheaply in memory before issuing expensive disk, network, or database lookups.",
    "whyDeveloped": "Introduced by Burton Howard Bloom in 1970 to save scarce memory in spell-checkers and hyphenation dictionaries when exact hash tables exceeded RAM.",
    "problemSolved": "Reduces membership-test memory footprint from bytes-per-key down to ~10 bits per key (for ~1% false positive rate) with constant `O(k)` query time.",
    "whereUsed": [
      "LSM-Tree SSTables (RocksDB, LevelDB, Cassandra) to skip non-matching disk files",
      "Browser safe-browsing URL blocklists (Chrome)",
      "CDN one-hit-wonder caching guards",
      "Distributed web crawlers (URL deduplication)"
    ],
    "whenToUse": [
      "Memory is scarce and a tiny false-positive rate (e.g., 0.1%–1%) is acceptable",
      "You need a fast pre-filter in front of slow SSD/network lookups",
      "Elements are mostly inserted, rarely removed"
    ],
    "whenToAvoid": [
      "Zero false positives are strictly required (use a Hash Set)",
      "You must retrieve actual stored keys/values or iterate elements",
      "Frequent deletions are required (use a Counting Bloom Filter or Cuckoo Filter)"
    ]
  },
  "internalWorking": {
    "overview": "On `insert(x)`, compute `k` bit positions via **double hashing** (`(h1(x) + i · h2(x)) mod m`) using independent FNV-1a and SplitMix64 hashes, and set those `k` bits to `1`. On `mayContain(x)`, check the same `k` bits: if ANY bit is `0`, `x` is **definitely absent**; if all are `1`, `x` is **probably present**.",
    "memoryLayout": "Flat bit vector of size `m` bits (packed or byte-per-slot for speed). A Counting Bloom Filter replaces each 1-bit slot with a small counter (typically 4–8 bits).",
    "organization": "No buckets, chains, or stored keys — bits are shared across all inserted items.",
    "accessMechanism": "Fixed `k` independent hash evaluations and `k` array lookups (`O(k)` independent of `n`).",
    "properties": [
      "**Zero false negatives**: bits only flip `0 -> 1` in a standard Bloom Filter",
      "Optimal hash count: `k ≈ (m / n) ln 2`",
      "Approximate false positive rate: `(1 - e^(-kn/m))^k`",
      "Standard Bloom Filters **cannot delete** a single item because clearing a shared bit could erase other keys",
      "Counting Bloom Filters allow deletion via counters at 4×–8× memory cost"
    ],
    "allocation": "Single contiguous `std::vector<uint8_t>` allocation of size `m`. Zero pointers.",
    "pointersRefs": "None. Pure index arithmetic modulo `m`.",
    "diagram": "m = 12 bits, k = 3:\nInitial:   [0 0 0 0 0 0 0 0 0 0 0 0]\ninsert(A): h={1, 4, 9}  -> [0 1 0 0 1 0 0 0 0 1 0 0]\ninsert(B): h={2, 4, 11} -> [0 1 1 0 1 0 0 0 0 1 0 1]\n\nmayContain(C): h={1, 6, 9} -> bit[6]==0 ==> DEFINITELY NO!\nmayContain(D): h={1, 2, 4} -> all 1s    ==> PROBABLY YES (false positive!)"
  },
  "crud": {
    "create": {
      "summary": "Hash the key `k` times and set each resulting bit position to `1` in `O(k)` time.",
      "details": [
        "Double hashing computes `h_i = (h1 + i * (h2 | 1)) % m` from FNV-1a and SplitMix64",
        "Inserting duplicates is idempotent in a standard Bloom Filter"
      ]
    },
    "read": {
      "summary": "Probe the same `k` positions in `O(k)`. Any `0` guarantees absence; all `1`s mean probably present.",
      "details": [
        "Exact value retrieval and full key enumeration are impossible (keys are discarded)",
        "Reports estimated false positive rate from `(m, k, n)`"
      ]
    },
    "update": {
      "summary": "Standard Bloom Filters do not support in-place updates; you can only insert new keys or clear and rebuild.",
      "details": [
        "Updating a key `old -> new` requires rebuilding the filter (standard) or `remove(old)` + `insert(new)` (Counting Bloom Filter)"
      ]
    },
    "deleteOp": {
      "summary": "Clearing a bit in a standard Bloom Filter risks **false negatives** for colliding keys; use rebuild or a **Counting Bloom Filter**.",
      "details": [
        "Standard Bloom Filter offers `clear()` + re-insert remaining keys",
        "Included `CountingBloomFilter` decrements per-bucket counters safely when removing a known-inserted element"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "BloomFilter bf(64, 3);",
        "state": "all 64 bits = 0, n = 0"
      },
      {
        "step": "2",
        "operation": "insert(k10, k20, k30, k40, k50)",
        "state": "n = 5, hashed bits set to 1"
      },
      {
        "step": "3",
        "operation": "mayContain(k30), mayContain(k99)",
        "state": "k30: probably yes, k99: definitely no"
      },
      {
        "step": "4",
        "operation": "CountingBloomFilter insert k10, k20, k30",
        "state": "bucket counters incremented (not just 0/1)"
      },
      {
        "step": "5",
        "operation": "bf.clear()+rebuild w/o k20; cbf.remove(k20)",
        "state": "k20 absent in both; k30 still present"
      },
      {
        "step": "6",
        "operation": "estFPR reported",
        "state": "low theoretical FPR matching m=64, k=3"
      }
    ],
    "specialCases": {
      "summary": "Never rely on a Bloom Filter for exact negative-free decisions without a fallback source of truth.",
      "limitations": [
        {
          "title": "Deletion breaks zero-false-negative guarantee",
          "explanation": "Multiple keys share the same bit positions; flipping a bit back to `0` silently deletes unrelated keys.",
          "workaround": "Rebuild periodically or switch to `CountingBloomFilter` (or Cuckoo Filter).",
          "complexity": "O(k)"
        },
        {
          "title": "Filter saturation",
          "explanation": "Inserting far more than the planned capacity `n` fills most bits with `1`, driving FPR toward `100%`.",
          "workaround": "Size `m = -(n ln p) / (ln 2)^2` up front, or use a Scalable Bloom Filter.",
          "complexity": "O(1)"
        },
        {
          "title": "Deleting an absent key in Counting Bloom Filter",
          "explanation": "Removing a key that was never inserted (if it hits a false positive) decrements other keys' counters.",
          "workaround": "Only call `remove(key)` when the caller confirms `key` truly existed in the primary store.",
          "complexity": "O(k)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <cmath>\n#include <cstdint>\n#include <iomanip>\n#include <iostream>\n#include <string>\n#include <vector>\n\nnamespace HashUtil {\n    // 64-bit FNV-1a hash\n    uint64_t fnv1a(const std::string& key) {\n        uint64_t h = 14695981039346656037ULL;\n        for (unsigned char c : key) {\n            h ^= static_cast<uint64_t>(c);\n            h *= 1099511628211ULL;\n        }\n        return h;\n    }\n\n    // MurmurHash3-style 64-bit avalanche mixer (independent second hash)\n    uint64_t splitmix64(const std::string& key) {\n        uint64_t h = 0x9e3779b97f4a7c15ULL ^ static_cast<uint64_t>(key.size());\n        for (unsigned char c : key) {\n            h += static_cast<uint64_t>(c) + 0x9e3779b97f4a7c15ULL;\n            uint64_t z = h;\n            z = (z ^ (z >> 30)) * 0xbf58476d1ce4e5b9ULL;\n            z = (z ^ (z >> 27)) * 0x94d049bb133111ebULL;\n            h = z ^ (z >> 31);\n        }\n        return h;\n    }\n}\n\nclass BloomFilter {\nprivate:\n    size_t m;                // number of bits\n    size_t k;                // number of hash probes\n    size_t insertedCount;\n    std::vector<uint8_t> bits;\n\n    size_t probe(uint64_t h1, uint64_t h2, size_t i) const {\n        // Double hashing: h_i(x) = (h1 + i * h2) mod m\n        return static_cast<size_t>((h1 + i * (h2 | 1ULL)) % m);\n    }\n\npublic:\n    BloomFilter(size_t numBits = 64, size_t numHashes = 3)\n        : m(numBits < 8 ? 8 : numBits),\n          k(numHashes < 1 ? 1 : numHashes),\n          insertedCount(0),\n          bits(m, 0) {}\n\n    // CREATE / INSERT in O(k)\n    void insert(const std::string& key) {\n        uint64_t h1 = HashUtil::fnv1a(key);\n        uint64_t h2 = HashUtil::splitmix64(key);\n        for (size_t i = 0; i < k; ++i) {\n            bits[probe(h1, h2, i)] = 1;\n        }\n        ++insertedCount;\n    }\n\n    // READ: probabilistic membership test in O(k)\n    // false -> DEFINITELY NOT present\n    // true  -> PROBABLY present (false positives possible)\n    bool mayContain(const std::string& key) const {\n        uint64_t h1 = HashUtil::fnv1a(key);\n        uint64_t h2 = HashUtil::splitmix64(key);\n        for (size_t i = 0; i < k; ++i) {\n            if (bits[probe(h1, h2, i)] == 0) {\n                return false;\n            }\n        }\n        return true;\n    }\n\n    // DELETE is NOT supported in a standard Bloom filter (reset/rebuild instead)\n    void clear() {\n        bits.assign(m, 0);\n        insertedCount = 0;\n    }\n\n    size_t setBitCount() const {\n        size_t cnt = 0;\n        for (uint8_t b : bits) cnt += b;\n        return cnt;\n    }\n\n    double estimatedFPR() const {\n        double expTerm = std::exp(-static_cast<double>(k * insertedCount) / static_cast<double>(m));\n        return std::pow(1.0 - expTerm, static_cast<double>(k));\n    }\n\n    void displayStats() const {\n        std::cout << \"BloomFilter(m=\" << m << \", k=\" << k\n                  << \", n=\" << insertedCount\n                  << \", setBits=\" << setBitCount()\n                  << \", estFPR=\" << std::fixed << std::setprecision(4)\n                  << estimatedFPR() << \")\\n\";\n    }\n};\n\n// Counting Bloom Filter variant: replaces bits with counters to allow deletion\nclass CountingBloomFilter {\nprivate:\n    size_t m;\n    size_t k;\n    std::vector<uint8_t> counters; // saturating at 255\n\n    size_t probe(uint64_t h1, uint64_t h2, size_t i) const {\n        return static_cast<size_t>((h1 + i * (h2 | 1ULL)) % m);\n    }\n\npublic:\n    CountingBloomFilter(size_t numBuckets = 64, size_t numHashes = 3)\n        : m(numBuckets < 8 ? 8 : numBuckets),\n          k(numHashes < 1 ? 1 : numHashes),\n          counters(m, 0) {}\n\n    void insert(const std::string& key) {\n        uint64_t h1 = HashUtil::fnv1a(key);\n        uint64_t h2 = HashUtil::splitmix64(key);\n        for (size_t i = 0; i < k; ++i) {\n            size_t idx = probe(h1, h2, i);\n            if (counters[idx] < 255) ++counters[idx];\n        }\n    }\n\n    bool mayContain(const std::string& key) const {\n        uint64_t h1 = HashUtil::fnv1a(key);\n        uint64_t h2 = HashUtil::splitmix64(key);\n        for (size_t i = 0; i < k; ++i) {\n            if (counters[probe(h1, h2, i)] == 0) return false;\n        }\n        return true;\n    }\n\n    // DELETE: only safe if key was previously inserted!\n    bool remove(const std::string& key) {\n        if (!mayContain(key)) return false;\n        uint64_t h1 = HashUtil::fnv1a(key);\n        uint64_t h2 = HashUtil::splitmix64(key);\n        for (size_t i = 0; i < k; ++i) {\n            size_t idx = probe(h1, h2, i);\n            if (counters[idx] > 0) --counters[idx];\n        }\n        return true;\n    }\n};\n\nint main() {\n    BloomFilter bf(64, 3);\n    std::vector<std::string> items = {\"k10\", \"k20\", \"k30\", \"k40\", \"k50\"};\n    for (const std::string& s : items) {\n        bf.insert(s);\n    }\n    bf.displayStats();\n\n    std::cout << \"mayContain(k30): \" << (bf.mayContain(\"k30\") ? \"probably yes\" : \"definitely no\") << \"\\n\";\n    std::cout << \"mayContain(k99): \" << (bf.mayContain(\"k99\") ? \"probably yes\" : \"definitely no\") << \"\\n\";\n\n    // Rebuild without k20 (standard Bloom filter cannot delete a single bit safely)\n    bf.clear();\n    for (const std::string& s : {\"k10\", \"k30\", \"k40\", \"k50\"}) {\n        bf.insert(s);\n    }\n    std::cout << \"After rebuild without k20 -> mayContain(k20): \"\n              << (bf.mayContain(\"k20\") ? \"probably yes\" : \"definitely no\") << \"\\n\";\n\n    // Counting Bloom Filter supports deletion via counters\n    CountingBloomFilter cbf(64, 3);\n    cbf.insert(\"k10\");\n    cbf.insert(\"k20\");\n    cbf.insert(\"k30\");\n    std::cout << \"CBF before delete k20: \" << (cbf.mayContain(\"k20\") ? \"yes\" : \"no\") << \"\\n\";\n    cbf.remove(\"k20\");\n    std::cout << \"CBF after delete k20: \" << (cbf.mayContain(\"k20\") ? \"yes\" : \"no\") << \"\\n\";\n    std::cout << \"CBF still has k30: \" << (cbf.mayContain(\"k30\") ? \"yes\" : \"no\") << \"\\n\";\n\n    return 0;\n}\n",
    "scratchOutput": "BloomFilter(m=64, k=3, n=5, setBits=14, estFPR=0.0091)\nmayContain(k30): probably yes\nmayContain(k99): definitely no\nAfter rebuild without k20 -> mayContain(k20): definitely no\nCBF before delete k20: yes\nCBF after delete k20: no\nCBF still has k30: yes",
    "codeSections": [
      {
        "title": "HashUtil::fnv1a & splitmix64",
        "explanation": "Two independent 64-bit hashes enable Kirsch–Mitzenmacher double hashing (`h1 + i * h2`) for any number of probes `k`."
      },
      {
        "title": "BloomFilter::insert & mayContain",
        "explanation": "Classic bit-setting and short-circuit checking returning `false` on the very first zero bit."
      },
      {
        "title": "estimatedFPR()",
        "explanation": "Computes theoretical false-positive probability `(1 - e^(-kn/m))^k` directly from live state."
      },
      {
        "title": "CountingBloomFilter",
        "explanation": "Demonstrates honest deletion by replacing bits with saturating 8-bit counters."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::bitset + std::hash",
    "stlNote": "C++17 has no dedicated Bloom Filter container, but `std::bitset<M>` paired with `std::hash` builds a fixed-size stack-allocated Bloom Filter in ~20 lines.",
    "stlCode": "#include <bitset>\n#include <functional>\n#include <iostream>\n#include <string>\n\ntemplate <size_t M = 64>\nclass BitsetBloomFilter {\nprivate:\n    std::bitset<M> bits;\n    std::hash<std::string> hasher;\n\n    size_t h1(const std::string& s) const { return hasher(s) % M; }\n    size_t h2(const std::string& s) const { return (hasher(\"seed#\" + s) * 2654435761ULL) % M; }\n    size_t h3(const std::string& s) const { return (hasher(s + \"#alt\") * 11400714819323198485ULL) % M; }\n\npublic:\n    void insert(const std::string& s) {\n        bits.set(h1(s));\n        bits.set(h2(s));\n        bits.set(h3(s));\n    }\n\n    bool mayContain(const std::string& s) const {\n        return bits.test(h1(s)) && bits.test(h2(s)) && bits.test(h3(s));\n    }\n\n    void clear() { bits.reset(); }\n    size_t countSetBits() const { return bits.count(); }\n};\n\nint main() {\n    BitsetBloomFilter<64> bf;\n    bf.insert(\"alpha\");\n    bf.insert(\"beta\");\n    bf.insert(\"gamma\");\n    std::cout << \"Set bits: \" << bf.countSetBits() << \"/64\\n\";\n    std::cout << \"mayContain(beta): \" << (bf.mayContain(\"beta\") ? \"probably yes\" : \"no\") << \"\\n\";\n    std::cout << \"mayContain(delta): \" << (bf.mayContain(\"delta\") ? \"probably yes\" : \"no\") << \"\\n\";\n    bf.clear();\n    std::cout << \"After clear, set bits: \" << bf.countSetBits() << \"\\n\";\n    return 0;\n}\n",
    "stlOutput": "Set bits: 9/64\nmayContain(beta): probably yes\nmayContain(delta): no\nAfter clear, set bits: 0",
    "stlHighlights": [
      {
        "aspect": "Bit packing",
        "detail": "`std::bitset<M>` packs 8 bits per byte with compile-time fixed size and zero heap allocation."
      },
      {
        "aspect": "Built-in ops",
        "detail": "`set()`, `test()`, `reset()`, and `count()` map cleanly onto Bloom Filter operations."
      },
      {
        "aspect": "Dynamic size",
        "detail": "If `m` is only known at runtime, use `std::vector<bool>` or `std::vector<uint8_t>` instead of `std::bitset`."
      }
    ]
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(m)",
        "avg": "O(m)",
        "worst": "O(m)",
        "space": "O(m)",
        "why": "Zero-initializes the `m`-bit (or `m`-counter) array."
      },
      {
        "op": "Insertion",
        "best": "O(k)",
        "avg": "O(k)",
        "worst": "O(k)",
        "space": "O(1)",
        "why": "Evaluates `k` hashes and sets `k` bits independent of `n`."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(k)",
        "worst": "O(k)",
        "space": "O(1)",
        "why": "Stops early on first `0` bit; worst case checks all `k` probes."
      },
      {
        "op": "Access",
        "best": "N/A",
        "avg": "N/A",
        "worst": "N/A",
        "space": "O(1)",
        "why": "Original keys/values are not stored and cannot be retrieved."
      },
      {
        "op": "Updating",
        "best": "O(m)",
        "avg": "O(m + nk)",
        "worst": "O(m + nk)",
        "space": "O(m)",
        "why": "Standard Bloom Filter must rebuild; Counting variant swaps old/new in `O(k)`."
      },
      {
        "op": "Deletion",
        "best": "O(k)*",
        "avg": "O(m + nk)",
        "worst": "O(m + nk)",
        "space": "O(1)",
        "why": "Impossible in standard filter (requires rebuild); Counting Bloom Filter deletes in `O(k)`."
      },
      {
        "op": "Traversal",
        "best": "N/A",
        "avg": "N/A",
        "worst": "N/A",
        "space": "O(1)",
        "why": "Stored elements cannot be enumerated; only raw bits can be scanned in `O(m)`."
      }
    ],
    "note": "Here `k` is the small constant number of hash probes (often `5–10`), making both insert and membership check effectively **O(1)**."
  },
  "practicalUses": {
    "realWorld": [
      "RocksDB, LevelDB, and Apache Cassandra SSTable read acceleration",
      "Chrome Safe Browsing malicious URL pre-check",
      "Akamai CDN preventing one-hit-wonder cache pollution",
      "Bitcoin SPV lightweight wallet transaction filtering"
    ],
    "programming": [
      "Fast negative-lookup caches in front of RPC/SQL calls",
      "Duplicate detection in streaming ETL pipelines",
      "Spell-checker pre-filters"
    ],
    "competitive": [
      "Memory-bounded approximate set queries (rare vs exact hashing)"
    ],
    "interviews": [
      "System design: preventing cache penetration with a Bloom Filter",
      "Deriving false positive probability and why deletion needs a Counting Bloom Filter",
      "Comparing Bloom Filter vs Hash Set vs Cuckoo Filter"
    ],
    "algorithms": [
      "Double hashing (Kirsch–Mitzenmacher optimization)",
      "Scalable Bloom Filters for unbounded streams",
      "HyperLogLog & Count-Min Sketch (sibling probabilistic sketches)"
    ],
    "problems": [
      "Design a malicious URL checker fitting in 10 MB RAM",
      "Prevent cache penetration on a high-traffic API",
      "Calculate optimal `m` and `k` for `n = 10^6` and `FPR = 1%`"
    ]
  }
});
