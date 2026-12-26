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
  "code": "#include <iostream>\n#include <map>\n#include <string>\n\nvoid printMap(const std::map<std::string, int>& m, const char* label) {\n    std::cout << label << \" (size=\" << m.size() << \"): {\";\n    bool first = true;\n    for (const auto& kv : m) {\n        if (!first) std::cout << \", \";\n        first = false;\n        std::cout << kv.first << \":\" << kv.second;\n    }\n    std::cout << \"}\\n\";\n}\n\nint main() {\n    // Declaration and initialization (always sorted by key)\n    std::map<std::string, int> scores = {\n        {\"charlie\", 88},\n        {\"alice\", 95}\n    };\n    printMap(scores, \"Init\");\n\n    // CREATE\n    scores[\"bob\"] = 91;\n    scores.insert(std::make_pair(\"diana\", 84));\n    scores.emplace(\"eve\", 97);\n    auto res = scores.insert(std::make_pair(\"alice\", 50)); // ignored, key exists\n    std::cout << \"Duplicate insert alice ok=\" << (res.second ? \"true\" : \"false\") << \"\\n\";\n    printMap(scores, \"After create\");\n\n    // READ & SEARCH (safe: find / at, avoid [] for pure reads)\n    auto it = scores.find(\"bob\");\n    if (it != scores.end()) {\n        std::cout << \"find(bob)=\" << it->second << \", at(alice)=\" << scores.at(\"alice\") << \"\\n\";\n    }\n    std::cout << \"count(frank)=\" << scores.count(\"frank\") << \"\\n\";\n\n    // Ordered bounds\n    auto lb = scores.lower_bound(\"c\"); // first key >= \"c\"\n    if (lb != scores.end()) {\n        std::cout << \"lower_bound('c') -> \" << lb->first << \":\" << lb->second << \"\\n\";\n    }\n    std::cout << \"First=\" << scores.begin()->first << \", Last=\" << scores.rbegin()->first << \"\\n\";\n\n    // UPDATE\n    scores[\"bob\"] = 93;\n    scores.at(\"diana\") = 89;\n    if (it != scores.end()) it->second += 1; // 93 -> 94 via stable iterator\n    printMap(scores, \"After update\");\n\n    // DELETE\n    scores.erase(\"diana\");\n    for (auto cur = scores.begin(); cur != scores.end(); ) {\n        if (cur->second < 90) {\n            cur = scores.erase(cur);\n        } else {\n            ++cur;\n        }\n    }\n    printMap(scores, \"After delete (<90)\");\n\n    // Classic interview demo: ordered interval / frequency map\n    std::map<int, int> freq;\n    int arr[] = {3, 1, 2, 1, 3, 3};\n    for (int x : arr) freq[x]++;\n    std::cout << \"Sorted frequencies: \";\n    for (const auto& kv : freq) {\n        std::cout << kv.first << \"->\" << kv.second << \" \";\n    }\n    std::cout << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Init (size=2): {alice:95, charlie:88}\nDuplicate insert alice ok=false\nAfter create (size=5): {alice:95, bob:91, charlie:88, diana:84, eve:97}\nfind(bob)=91, at(alice)=95\ncount(frank)=0\nlower_bound('c') -> charlie:88\nFirst=alice, Last=eve\nAfter update (size=5): {alice:95, bob:94, charlie:88, diana:89, eve:97}\nAfter delete (<90) (size=3): {alice:95, bob:94, eve:97}\nSorted frequencies: 1->2 2->1 3->3",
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
