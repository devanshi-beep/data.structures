window.DSA_REGISTER_STL({
  "id": "stl-map",
  "title": "std::map",
  "header": "<map>",
  "underlying": "Self-Balancing Binary Search Tree (Red-Black Tree)",
  "shortDesc": "An ordered associative dictionary storing unique key-value pairs sorted by key with guaranteed O(log N) operations.",
  "overview": "`std::map<Key, T, Compare = std::less<Key>>` stores elements as `std::pair<const Key, T>` ordered strictly by `Key` inside a Red-Black Tree. Unlike `std::unordered_map`, keys stay sorted at all times, any key type supporting `<` works without a custom hash function, and worst-case time is guaranteed **O(log N)** (no hash-collision blowup). Initialization patterns include empty, initializer list (`std::map<std::string, int> m = {{\"a\", 1}, {\"b\", 2}};`), and custom comparator (`std::greater<Key>`).",
  "scratchVsStl": "Hand-building a sorted dictionary requires a self-balancing BST storing key-value nodes. `std::map` provides rock-solid O(log N) guarantees, sorted traversal, range queries (`lower_bound`/`upper_bound`), and clean `[]` / `at()` syntax. Note: prefer `m.find(k)` over `m[k]` when only *checking* membership, because `m[k]` silently **inserts** a default-constructed value if `k` is missing!",
  "crud": {
    "create": "O(log N) via `m[key] = val` (inserts or overwrites), `m.insert({key, val})` (no-op if key exists), `m.emplace(key, val)`, or C++17 `m.insert_or_assign(key, val)` / `m.try_emplace(key, args...)`.",
    "read": "O(log N) safe lookup via `m.find(key)` (returns iterator or `end()`), `m.count(key)` (`0`/`1`), or `m.at(key)` (throws `std::out_of_range` if missing). **Pitfall:** `m[key]` creates a default entry if `key` doesn't exist. Range queries use member `lower_bound(k)` / `upper_bound(k)`.",
    "update": "O(log N) value update via `m[key] = newVal`, `m.at(key) = newVal`, or `it->second = newVal` (O(1) with iterator). Keys (`it->first`) are `const` and cannot be modified directly—erase and re-insert to rename a key.",
    "deleteOp": "O(log N) by key (`m.erase(key)` returns `0` or `1`), amortized O(1) by iterator (`it = m.erase(it)`), or range erase. Clear all with `m.clear()`."
  },
  "iterators": "Provides **bidirectional iterators** (`begin`/`end`, `rbegin`/`rend`) yielding `std::pair<const Key, T>` sorted by key. Insertion never invalidates iterators; erasure invalidates only the iterator to the erased entry.",
  "traversal": "Supports range-based `for (const auto& kv : m)` (access `kv.first` and `kv.second`), forward iterators, and reverse iterators (`rbegin`/`rend`). Note: GCC 6.3 does not support C++17 structured bindings `auto [k, v]`, so use `kv.first` / `kv.second` for maximum portability.",
  "code": "#include <iostream>\n#include <map>\n#include <string>\nusing namespace std;\n\nint main() {\n    // 1. Declare a sorted key-value map\n    map<string, int> m;\n\n    // 2. Create (insert key-value pairs)\n    m[\"banana\"] = 5;\n    m[\"apple\"] = 3;\n    m.insert(make_pair(\"cherry\", 2));\n\n    // 3. Read and search\n    cout << \"apple: \" << m[\"apple\"] << \", count(date): \" << m.count(\"date\") << \"\\n\";\n    auto it = m.find(\"banana\");\n    if (it != m.end()) {\n        cout << \"Found banana -> \" << it->second << \"\\n\";\n    }\n\n    // 4. Update value for existing key\n    m[\"apple\"] = 10;\n\n    // 5. Delete by key\n    m.erase(\"cherry\");\n\n    // 6. Traverse (sorted by key)\n    cout << \"Map: \";\n    for (auto p : m) {\n        cout << p.first << \":\" << p.second << \" \";\n    }\n    cout << \"\\n\";\n\n    return 0;\n}\n",
  "output": "apple: 3, count(date): 0\nFound banana -> 5\nMap: apple:10 banana:5 ",
  "codeGuide": {
    "problem": "Demonstrate sorted key-value creation, safe lookup, update, delete, and traversal using `std::map`.",
    "approach": [
      "Insert `banana`, `apple`, and `cherry` counts into `map<string, int>`.",
      "Look up `apple` directly, check `count(\"date\")`, and search safely for `banana` with `find`.",
      "Update `apple` to `10`, erase `cherry`, and print all pairs in key-sorted order."
    ],
    "explanation": [
      {
        "line": "m[\"banana\"] = 5; m.insert(make_pair(\"cherry\", 2));",
        "note": "`[]` inserts or overwrites; `insert` adds only if the key is missing."
      },
      {
        "line": "auto it = m.find(\"banana\");",
        "note": "Safely looks up a key without accidentally creating a default entry."
      },
      {
        "line": "m[\"apple\"] = 10;",
        "note": "Overwrites the value stored for key `\"apple\"`."
      },
      {
        "line": "m.erase(\"cherry\");",
        "note": "Removes the entry with key `\"cherry\"`."
      },
      {
        "line": "for (auto p : m)",
        "note": "Iterates pairs in alphabetical (sorted) key order using `p.first` and `p.second`."
      }
    ],
    "dryRun": [
      {
        "step": "1. Create",
        "detail": "`{apple:3, banana:5, cherry:2}` (sorted by key)."
      },
      {
        "step": "2. Read & Search",
        "detail": "`apple=3`, `count(date)=0`, `banana->5`."
      },
      {
        "step": "3. Update & Delete",
        "detail": "`apple` becomes `10`, `cherry` removed -> `{apple:10, banana:5}`."
      },
      {
        "step": "4. Traverse",
        "detail": "Prints `apple:10 banana:5`."
      }
    ],
    "timeComplexity": "`insert`, `[]`, `find`, `count`, and `erase` are all **O(log N)**."
  },
  "methods": [
    {
      "name": "operator[](key)",
      "purpose": "Accesses value, **inserting default** if `key` is absent.",
      "complexity": "O(log N)"
    },
    {
      "name": "at(key)",
      "purpose": "Accesses value with bounds check (`std::out_of_range`).",
      "complexity": "O(log N)"
    },
    {
      "name": "insert({k, v}) / emplace(k, v)",
      "purpose": "Inserts only if key absent; returns `{it, inserted}`.",
      "complexity": "O(log N)"
    },
    {
      "name": "erase(key) / erase(it)",
      "purpose": "Removes entry by key or iterator.",
      "complexity": "O(log N) / Amortized O(1)"
    },
    {
      "name": "find(key)",
      "purpose": "Returns iterator to key-value pair or `end()`.",
      "complexity": "O(log N)"
    },
    {
      "name": "count(key)",
      "purpose": "Returns `1` if key exists, else `0`.",
      "complexity": "O(log N)"
    },
    {
      "name": "lower_bound(k) / upper_bound(k)",
      "purpose": "First key `>= k` / first key `> k`.",
      "complexity": "O(log N)"
    },
    {
      "name": "equal_range(k)",
      "purpose": "Returns `{lower_bound(k), upper_bound(k)}`.",
      "complexity": "O(log N)"
    },
    {
      "name": "size() / empty() / clear()",
      "purpose": "Element count or full clear.",
      "complexity": "O(1) / O(N)"
    }
  ],
  "complexities": [
    {
      "op": "Insert / Update / Erase by key",
      "time": "O(log N)",
      "note": "Worst-case guaranteed by Red-Black Tree."
    },
    {
      "op": "Find / Count / Bounds",
      "time": "O(log N)",
      "note": "Deterministic—immune to hash-attack test cases."
    },
    {
      "op": "Smallest / Largest key",
      "time": "O(1)",
      "note": "`begin()` and `rbegin()`."
    },
    {
      "op": "Sorted iteration",
      "time": "O(N)",
      "note": "Keys always visited in comparator order."
    }
  ],
  "interviewUses": [
    "My Calendar / Sweep-line difference map (`map<int, int> delta; delta[l]++; delta[r]--;`).",
    "Time-based key-value store or versioned map using `upper_bound(timestamp)`.",
    "Ordered frequency tables when output must be printed in sorted key order.",
    "Using `std::pair` or custom structs as keys without writing a hash function."
  ]
});
