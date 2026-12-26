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
    "scratchCode": "#include <iostream>\n#include <string>\nusing namespace std;\n\nconst int M = 50;\nbool bits[M];  // standard Bloom Filter bit array\nint cnt[M];    // counting variant (supports delete)\n\n// Three simple independent hash functions\nint h1(string s) {\n    int h = 0;\n    for (char c : s) h = (h * 31 + c) % M;\n    return h;\n}\n\nint h2(string s) {\n    int h = 7;\n    for (char c : s) h = (h * 17 + c) % M;\n    return h;\n}\n\nint h3(string s) {\n    int h = 13;\n    for (char c : s) h = (h * 53 + c) % M;\n    return h;\n}\n\nvoid addItem(string s) {\n    int a = h1(s), b = h2(s), c = h3(s);\n    bits[a] = bits[b] = bits[c] = true;\n    cnt[a]++; cnt[b]++; cnt[c]++;\n}\n\nbool mayContain(string s) {\n    return bits[h1(s)] && bits[h2(s)] && bits[h3(s)];\n}\n\n// Only the counting filter supports genuine deletion\nvoid removeCounting(string s) {\n    int idx[3] = {h1(s), h2(s), h3(s)};\n    for (int i = 0; i < 3; i++)\n        if (cnt[idx[i]] > 0) cnt[idx[i]]--;\n}\n\nbool mayContainCounting(string s) {\n    return cnt[h1(s)] > 0 && cnt[h2(s)] > 0 && cnt[h3(s)] > 0;\n}\n\nint main() {\n    for (string w : {\"apple\", \"mango\", \"banana\", \"grape\"})\n        addItem(w);\n\n    cout << \"Standard Bloom Filter (m=\" << M << \", k=3):\\n\";\n    cout << \"apple?  \" << (mayContain(\"apple\") ? \"probably yes\" : \"definitely no\") << \"\\n\";\n    cout << \"cherry? \" << (mayContain(\"cherry\") ? \"probably yes\" : \"definitely no\") << \"\\n\";\n\n    // Standard Bloom Filter cannot delete; use Counting Bloom Filter instead\n    cout << \"\\nCounting variant before delete banana: \"\n         << (mayContainCounting(\"banana\") ? \"probably yes\" : \"definitely no\") << \"\\n\";\n    removeCounting(\"banana\");\n    cout << \"Counting variant after delete banana:  \"\n         << (mayContainCounting(\"banana\") ? \"probably yes\" : \"definitely no\") << \"\\n\";\n    return 0;\n}",
    "scratchOutput": "Standard Bloom Filter (m=50, k=3):\napple?  probably yes\ncherry? definitely no\n\nCounting variant before delete banana: probably yes\nCounting variant after delete banana:  definitely no",
    "codeSections": [
      {
        "title": "bits[50] & cnt[50]",
        "explanation": "Stores a classic boolean bit array alongside a counting array so the optional counting variant supports deletion."
      },
      {
        "title": "h1, h2, h3",
        "explanation": "Three simple polynomial rolling hashes modulo `M = 50` map each string to three bit positions."
      },
      {
        "title": "addItem & mayContain",
        "explanation": "Sets all 3 bits on insert; returns `true` only if all 3 bits are set (zero false negatives)."
      },
      {
        "title": "removeCounting",
        "explanation": "Standard Bloom Filters cannot delete safely; decrementing `cnt[]` shows how Counting Bloom Filters solve deletion."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::bitset + std::hash",
    "stlNote": "C++17 has no dedicated Bloom Filter container, but `std::bitset<M>` paired with `std::hash` builds a fixed-size stack-allocated Bloom Filter in ~20 lines.",
    "stlCode": "#include <bitset>\n#include <functional>\n#include <iostream>\n#include <string>\nusing namespace std;\n\nconst int M = 50;\nbitset<M> bf;\nhash<string> hasher;\n\nint probe(string s, int salt) {\n    return (int)(hasher(s + to_string(salt)) % M);\n}\n\nvoid addItem(string s) {\n    for (int i = 0; i < 3; i++)\n        bf.set(probe(s, i));\n}\n\nbool mayContain(string s) {\n    for (int i = 0; i < 3; i++)\n        if (!bf.test(probe(s, i))) return false;\n    return true;\n}\n\nint main() {\n    addItem(\"apple\");\n    addItem(\"mango\");\n    addItem(\"banana\");\n\n    cout << \"Set bits: \" << bf.count() << \" / \" << M << \"\\n\";\n    cout << \"mango?  \" << (mayContain(\"mango\") ? \"probably yes\" : \"definitely no\") << \"\\n\";\n    cout << \"cherry? \" << (mayContain(\"cherry\") ? \"probably yes\" : \"definitely no\") << \"\\n\";\n    return 0;\n}",
    "stlOutput": "Set bits: 9 / 50\nmango?  probably yes\ncherry? definitely no",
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
    ],
    "codeGuide": {
      "problem": "Test whether an item might be in a huge set using very little memory, accepting rare false positives while guaranteeing zero false negatives.",
      "approach": [
        "Use a fixed array `bool bits[50]` initialized to `false`.",
        "Write 3 simple hash functions (`h1`, `h2`, `h3`) that map a string to an index in `[0..49]`.",
        "On insert, set `bits[h1(s)]`, `bits[h2(s)]`, and `bits[h3(s)]` to `true`.",
        "On lookup, if even one of the 3 bits is `false`, the item was definitely never inserted."
      ],
      "explanation": [
        {
          "line": "bits[a] = bits[b] = bits[c] = true;",
          "note": "Marks 3 positions in the bitset; collisions are allowed."
        },
        {
          "line": "return bits[h1(s)] && bits[h2(s)] && bits[h3(s)];",
          "note": "Short-circuits to `false` on the first unset bit (definitely absent)."
        },
        {
          "line": "if (cnt[idx[i]] > 0) cnt[idx[i]]--;",
          "note": "Counting variant safely decrements counters instead of clearing shared bits."
        }
      ],
      "dryRun": [
        {
          "step": "addItem(\"apple\"..\"grape\")",
          "detail": "Each word sets 3 indices in `bits[]` and increments 3 counters in `cnt[]`."
        },
        {
          "step": "mayContain(\"apple\")",
          "detail": "All 3 bits are `true` -> `probably yes`."
        },
        {
          "step": "mayContain(\"cherry\")",
          "detail": "At least one bit is `false` -> `definitely no`."
        },
        {
          "step": "removeCounting(\"banana\")",
          "detail": "Decrements banana's 3 counters so `mayContainCounting(\"banana\")` becomes `definitely no`."
        }
      ],
      "timeComplexity": "Insert / Query / Counting Delete: `O(k)` (`k = 3` hashes -> `O(1)`) | Space: `O(m)` bits (`O(m)` ints for counting variant)"
    },
    "stlGuide": {
      "problem": "Build a compact, stack-allocated Bloom Filter using standard C++ containers without manually writing polynomial hash loops.",
      "approach": [
        "Use `bitset<50>` so C++ packs 1 bit per flag instead of 1 byte per `bool`.",
        "Use `hash<string>` salted with `salt = 0, 1, 2` to generate 3 independent probe positions.",
        "Call `bf.set(...)`, `bf.test(...)`, and `bf.count()` directly."
      ],
      "explanation": [
        {
          "line": "bitset<M> bf;",
          "note": "Packs 50 bits compactly with built-in `set`, `test`, and `count` methods."
        },
        {
          "line": "hasher(s + to_string(salt)) % M",
          "note": "Reuses `std::hash<string>` with a small salt suffix to simulate 3 hash functions."
        },
        {
          "line": "bf.count()",
          "note": "Instantly reports how many bits are currently set."
        }
      ],
      "dryRun": [
        {
          "step": "add 3 words",
          "detail": "`apple`, `mango`, and `banana` set 9 distinct bits out of 50."
        },
        {
          "step": "mayContain(\"mango\")",
          "detail": "All 3 probes are `true` -> `probably yes`."
        },
        {
          "step": "mayContain(\"cherry\")",
          "detail": "Hits an unset bit -> `definitely no`."
        }
      ],
      "timeComplexity": "Insert / Query: `O(k)` (`O(1)` for fixed `k = 3`) | Space: `M` bits"
    }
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
