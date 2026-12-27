window.DSA_REGISTER_DS({
  "id": "unordered-sets",
  "num": 19,
  "category": "B",
  "title": "Unordered Sets",
  "shortDesc": "C++ STL hash-bucket unique-key container (`std::unordered_set`) offering average O(1) insert, find, erase, and reserve()/rehash() controls.",
  "intro": {
    "what": "An **unordered set** (`std::unordered_set<Key, Hash, KeyEqual>`) is C++'s standard hash-based container of **unique, immutable keys**. It drops the mapped value of `std::unordered_map` to focus purely on fast membership testing and deduplication.",
    "howItWorks": "Keys are hashed into a dynamic bucket array using separate chaining. Inserting a key checks whether it already exists in its bucket; duplicates are ignored and `insert(k).second` returns `false`. When the load factor exceeds `max_load_factor()`, the container rehashes to a larger prime bucket count. Note that in C++17 (prior to C++20 `.contains()`), membership is tested via `find(k) != end()` or `count(k) > 0`.",
    "characteristics": [
      "**Duplicate rejection**: Only one copy of each distinct key is stored.",
      "**Average `O(1)` lookup**: `insert`, `find`, and `erase` run in constant expected time.",
      "**Immutable elements**: Stored keys are `const`; update by erasing the old key and inserting the new one.",
      "**Unordered buckets**: Iteration order is unspecified and changes across rehashes."
    ],
    "whenUsed": "Use `std::unordered_set` for fast order-preserving deduplication, cycle detection (such as visited states in Happy Number or graph traversals), complement checks for pair sums, and allowlist/blocklist lookups."
  },
  "algorithms": [
    {
      "name": "Unique Elements Filter",
      "explanation": "Scan the input vector from left to right and attempt to insert each value into an `unordered_set<int> seen`. Append the element to the output vector only when `seen.insert(x).second` is `true`. This removes duplicates in linear expected time while **preserving the original first-seen order**.",
      "pseudocode": "seen = empty set, unique = []\nfor x in arr:\n  if seen.insert(x) is true:\n    unique.append(x)\nreturn unique",
      "timeComplexity": "O(n) avg",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Happy Number Cycle Check",
      "explanation": "Repeatedly replace `n` with the sum of the squares of its digits. Track every visited value in an `unordered_set<int> seen`. If `n` reaches `1`, it is a happy number; if `n` repeats a value already in `seen`, it has entered a cycle and will never reach `1`.",
      "pseudocode": "seen = empty set\nwhile n != 1 and n not in seen:\n  seen.insert(n)\n  n = sum of squared digits of n\nreturn (n == 1)",
      "timeComplexity": "O(log n) per step (bounded cycle)",
      "spaceComplexity": "O(k) visited states"
    },
    {
      "name": "Pair With Given Sum",
      "explanation": "Walk the array once maintaining `unordered_set<int> seen`. For each value `x`, compute `need = target - x`. If `need` is already in `seen`, record the normalized pair `(min(x, need), max(x, need))`. Insert `x` into `seen` afterward so an element cannot pair with itself. Deduplicate and sort the pairs before printing.",
      "pseudocode": "seen = empty set, pairs = []\nfor x in arr:\n  need = target - x\n  if need in seen:\n    pairs.append((min(x, need), max(x, need)))\n  seen.insert(x)\nreturn sorted unique pairs",
      "timeComplexity": "O(n) avg",
      "spaceComplexity": "O(n)"
    }
  ],
  "implementations": [
    {
      "name": "Unique Elements Filter",
      "code": "#include <iostream>\n#include <unordered_set>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> input = {7, 3, 5, 3, 9, 7, 1, 5, 2};\n    unordered_set<int> seen;\n    vector<int> unique;\n\n    for (int x : input) {\n        if (seen.insert(x).second) {\n            unique.push_back(x);\n        }\n    }\n\n    cout << \"Input size: \" << input.size() << \", Unique size: \" << unique.size() << \"\\n\";\n    cout << \"Order-preserving unique:\";\n    for (int x : unique) cout << \" \" << x;\n    cout << \"\\n\";\n    return 0;\n}",
      "output": "Input size: 9, Unique size: 6\nOrder-preserving unique: 7 3 5 9 1 2"
    },
    {
      "name": "Happy Number Cycle Check",
      "code": "#include <iostream>\n#include <unordered_set>\nusing namespace std;\n\nint sumSquareDigits(int n) {\n    int total = 0;\n    while (n > 0) {\n        int d = n % 10;\n        total += d * d;\n        n /= 10;\n    }\n    return total;\n}\n\nbool isHappy(int n) {\n    unordered_set<int> seen;\n    while (n != 1 && seen.find(n) == seen.end()) {\n        seen.insert(n);\n        n = sumSquareDigits(n);\n    }\n    return n == 1;\n}\n\nint main() {\n    int tests[] = {19, 2, 7, 20};\n    for (int n : tests) {\n        cout << n << \" -> \" << (isHappy(n) ? \"happy\" : \"not happy (cycle)\") << \"\\n\";\n    }\n    return 0;\n}",
      "output": "19 -> happy\n2 -> not happy (cycle)\n7 -> happy\n20 -> not happy (cycle)"
    },
    {
      "name": "Pair With Given Sum",
      "code": "#include <algorithm>\n#include <iostream>\n#include <unordered_set>\n#include <utility>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> nums = {3, 5, 2, -4, 8, 11, 5, 2};\n    int target = 7;\n    unordered_set<int> seen;\n    vector<pair<int, int>> pairs;\n\n    for (int x : nums) {\n        int need = target - x;\n        if (seen.find(need) != seen.end()) {\n            pairs.push_back(make_pair(min(x, need), max(x, need)));\n        }\n        seen.insert(x);\n    }\n\n    sort(pairs.begin(), pairs.end());\n    pairs.erase(unique(pairs.begin(), pairs.end()), pairs.end());\n\n    cout << \"Pairs summing to \" << target << \":\\n\";\n    for (const auto& p : pairs) {\n        cout << \"  (\" << p.first << \", \" << p.second << \")\\n\";\n    }\n    return 0;\n}",
      "output": "Pairs summing to 7:\n  (-4, 11)\n  (2, 5)"
    }
  ],
  "problems": [
    {
      "name": "Happy Number",
      "description": "Determine whether repeatedly summing the squares of a number's digits reaches 1 or loops forever using a hash set.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/happy-number/"
    },
    {
      "name": "Jewels and Stones",
      "description": "Count how many characters in `stones` appear in `jewels` using an `unordered_set<char>` lookup.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/jewels-and-stones/"
    },
    {
      "name": "Unique Number of Occurrences",
      "description": "Verify that no two distinct elements share the same frequency by inserting counts into an `unordered_set`.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/unique-number-of-occurrences/"
    },
    {
      "name": "Find All Numbers Disappeared in an Array",
      "description": "Identify missing values in `[1, n]` by storing present numbers in a hash set and scanning the range.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/find-all-numbers-disappeared-in-an-array/"
    }
  ]
});
