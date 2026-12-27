window.DSA_REGISTER_DS({
  "id": "multimaps",
  "num": 20,
  "category": "B",
  "title": "Multimaps",
  "shortDesc": "Associative key-value container permitting duplicate keys (`std::multimap` / `std::unordered_multimap`), supporting equal_range(), count(), and single vs bulk erase.",
  "intro": {
    "what": "A **multimap** is an associative key-value container that allows **multiple entries with the same key** (a one-to-many mapping). Instead of overwriting or rejecting duplicate keys like a regular map, every `insert` succeeds and stores another `(key, value)` pair.",
    "howItWorks": "In C++ STL, `std::multimap` (`<map>`) keeps every `(key, value)` pair sorted in a **Red-Black Tree** (`O(log n)` operations), while `std::unordered_multimap` (`<unordered_map>`) groups equivalent keys inside the same hash bucket (`O(1)` average). Because one key can map to multiple values, multimaps intentionally omit `operator[]` and `at()`; instead you query all entries for a key using `equal_range(key)` and `count(key)`.",
    "characteristics": [
      "**Duplicate keys allowed**: Every `insert` returns an `iterator` directly (never fails).",
      "**Insertion order preserved (C++11+)**: Equivalent keys stay in the relative order in which they were inserted.",
      "**No `operator[]` or `at()`**: Ambiguous when a key has multiple associated values.",
      "**Two erasure modes**: `erase(iterator)` removes only one entry, whereas `erase(key)` removes **all** entries matching `key`."
    ],
    "whenUsed": "Use a multimap to model one-to-many relationships directly — such as repeated HTTP query parameters, event schedulers with multiple callbacks per timestamp, inverted indexes, or grouped student scores — especially when you want sorted key iteration and range queries via `equal_range`."
  },
  "algorithms": [
    {
      "name": "Insert & Range Query (equal_range)",
      "explanation": "Insert `(key, value)` pairs into a `std::multimap` where keys may repeat. To retrieve every value for a target key, call `equal_range(key)`, which returns a `[first, last)` iterator pair covering all contiguous entries matching `key`. Calling `count(key)` reports how many values belong to that key.",
      "pseudocode": "mm.insert((k1, v1)), mm.insert((k2, v2)), ...\n(lo, hi) = mm.equal_range(targetKey)\nfor it = lo while it != hi: ++it\n  print(it.key, it.value)",
      "timeComplexity": "O(log n + c) (c = matches)",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Group Scores by Key",
      "explanation": "Store `(student, score)` pairs in a `std::multimap<string, int>`. Because equal keys are stored adjacently in sorted order, you can jump directly from one distinct key group to the next using `it = mm.upper_bound(it->first)`. Compute the count, list of scores, and average inside each group without nesting vectors.",
      "pseudocode": "it = mm.begin()\nwhile it != mm.end():\n  key = it.key\n  endGroup = mm.upper_bound(key)\n  sum = 0, cnt = 0\n  for p = it while p != endGroup: ++p\n    sum += p.value; cnt += 1\n  print(key, sum / cnt)\n  it = endGroup",
      "timeComplexity": "O(n log n) build, O(n) scan",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Erase Single vs All Entries",
      "explanation": "Deleting by key (`mm.erase(key)`) removes **every** entry with that key and returns the count erased. To delete only one specific `(key, value)` entry, iterate over `mm.equal_range(key)` to find the matching iterator and call `mm.erase(it)` — leaving all other entries for that key intact.",
      "pseudocode": "// Remove single matching (key, val):\n(lo, hi) = mm.equal_range(key)\nfor it = lo while it != hi: ++it\n  if it.value == targetVal:\n    mm.erase(it); break\n// Remove all entries for key:\nremoved = mm.erase(key)",
      "timeComplexity": "O(log n + c)",
      "spaceComplexity": "O(1) extra"
    }
  ],
  "implementations": [
    {
      "name": "Insert & Range Query (equal_range)",
      "code": "#include <iostream>\n#include <map>\n#include <string>\nusing namespace std;\n\nint main() {\n    multimap<int, string> events;\n    events.insert(make_pair(20, \"backup\"));\n    events.insert(make_pair(10, \"start\"));\n    events.insert(make_pair(20, \"sync\"));\n    events.insert(make_pair(30, \"report\"));\n    events.insert(make_pair(20, \"notify\"));\n\n    cout << \"All events (sorted by time):\\n\";\n    for (const auto& e : events) {\n        cout << \"  t=\" << e.first << \" -> \" << e.second << \"\\n\";\n    }\n\n    int target = 20;\n    auto range = events.equal_range(target);\n    cout << \"equal_range(\" << target << \") count=\" << events.count(target) << \":\";\n    for (auto it = range.first; it != range.second; ++it) {\n        cout << \" \" << it->second;\n    }\n    cout << \"\\n\";\n    return 0;\n}",
      "output": "All events (sorted by time):\n  t=10 -> start\n  t=20 -> backup\n  t=20 -> sync\n  t=20 -> notify\n  t=30 -> report\nequal_range(20) count=3: backup sync notify"
    },
    {
      "name": "Group Scores by Key",
      "code": "#include <iomanip>\n#include <iostream>\n#include <map>\n#include <string>\nusing namespace std;\n\nint main() {\n    multimap<string, int> grades;\n    grades.insert(make_pair(\"Alice\", 90));\n    grades.insert(make_pair(\"Bob\", 75));\n    grades.insert(make_pair(\"Alice\", 84));\n    grades.insert(make_pair(\"Cara\", 95));\n    grades.insert(make_pair(\"Bob\", 85));\n    grades.insert(make_pair(\"Alice\", 96));\n\n    cout << fixed << setprecision(1);\n    for (auto it = grades.begin(); it != grades.end(); ) {\n        string name = it->first;\n        auto endGroup = grades.upper_bound(name);\n        int sum = 0, cnt = 0;\n        cout << name << \": [\";\n        for (auto p = it; p != endGroup; ++p) {\n            cout << (cnt ? \", \" : \"\") << p->second;\n            sum += p->second;\n            ++cnt;\n        }\n        cout << \"] avg = \" << (static_cast<double>(sum) / cnt) << \"\\n\";\n        it = endGroup;\n    }\n    return 0;\n}",
      "output": "Alice: [90, 84, 96] avg = 90.0\nBob: [75, 85] avg = 80.0\nCara: [95] avg = 95.0"
    },
    {
      "name": "Erase Single vs All Entries",
      "code": "#include <iostream>\n#include <map>\n#include <string>\nusing namespace std;\n\nvoid printMap(const string& label, const multimap<int, string>& mm) {\n    cout << label << \" (size=\" << mm.size() << \"):\";\n    for (const auto& e : mm) {\n        cout << \" (\" << e.first << \",\" << e.second << \")\";\n    }\n    cout << \"\\n\";\n}\n\nint main() {\n    multimap<int, string> mm;\n    mm.insert(make_pair(1, \"alpha\"));\n    mm.insert(make_pair(2, \"beta\"));\n    mm.insert(make_pair(2, \"gamma\"));\n    mm.insert(make_pair(2, \"delta\"));\n    mm.insert(make_pair(3, \"epsilon\"));\n    printMap(\"Initial\", mm);\n\n    auto range = mm.equal_range(2);\n    for (auto it = range.first; it != range.second; ++it) {\n        if (it->second == \"gamma\") {\n            mm.erase(it);\n            break;\n        }\n    }\n    printMap(\"After erase one (2,gamma)\", mm);\n\n    size_t removed = mm.erase(2);\n    cout << \"erase(2) removed \" << removed << \" entries\\n\";\n    printMap(\"After erase all key=2\", mm);\n    return 0;\n}",
      "output": "Initial (size=5): (1,alpha) (2,beta) (2,gamma) (2,delta) (3,epsilon)\nAfter erase one (2,gamma) (size=4): (1,alpha) (2,beta) (2,delta) (3,epsilon)\nerase(2) removed 2 entries\nAfter erase all key=2 (size=2): (1,alpha) (3,epsilon)"
    }
  ],
  "problems": [
    {
      "name": "Find Players With Zero or One Losses",
      "description": "Group match outcomes per player and report players with exactly zero or one recorded loss in sorted order.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/find-players-with-zero-or-one-losses/"
    },
    {
      "name": "Display Table of Food Orders in a Restaurant",
      "description": "Aggregate multiple food item entries per table number and output rows ordered by table and column name.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/display-table-of-food-orders-in-a-restaurant/"
    },
    {
      "name": "My Calendar I",
      "description": "Maintain sorted booked time intervals and reject overlapping bookings using ordered map range checks.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/my-calendar-i/"
    },
    {
      "name": "Time Based Key-Value Store",
      "description": "Store multiple timestamped values per key and query the latest value at or before a given timestamp.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/time-based-key-value-store/"
    }
  ]
});
