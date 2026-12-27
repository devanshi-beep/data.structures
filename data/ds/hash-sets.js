window.DSA_REGISTER_DS({
  "id": "hash-sets",
  "num": 17,
  "category": "B",
  "title": "Hash Sets",
  "shortDesc": "Unordered collection of unique keys backed by a hash table, offering average O(1) membership tests, duplicate rejection, insertion, and deletion.",
  "intro": {
    "what": "A **hash set** stores a mathematical set of **distinct keys** with no associated values and no guaranteed order. Every insertion checks whether the key is already present and automatically rejects duplicates.",
    "howItWorks": "Internally, a hash set works just like a hash map without the value field. It hashes each key into a bucket index, inspects only that bucket's short chain (or probe sequence), and adds the key only if absent. Membership queries (`find` / `contains`) perform the same single-bucket lookup in average `O(1)` time.",
    "characteristics": [
      "**Strict uniqueness**: Duplicate insertions are ignored, making deduplication automatic.",
      "**Average `O(1)` membership**: Answers whether an element has been seen before in constant expected time.",
      "**Keys are immutable**: Changing an element requires erasing the old key and inserting the new one.",
      "**Unordered storage**: Sort elements explicitly after extraction if deterministic ascending output is required."
    ],
    "whenUsed": "Use a hash set when you only need presence/absence tracking, deduplication, visited-node tracking in BFS/DFS, or linear-time set operations such as intersection and consecutive-sequence discovery."
  },
  "algorithms": [
    {
      "name": "Duplicate Detection",
      "explanation": "Iterate through the input while inserting each element into a hash set `seen`. If an element is already present in `seen` (`insert` returns `false`), it is a duplicate. Using a second set collects each duplicated value only once, avoiding repeated reports.",
      "pseudocode": "seen = empty set, dups = empty set\nfor x in arr:\n  if not seen.insert(x):\n    dups.insert(x)\nreturn sort(dups)",
      "timeComplexity": "O(n) avg",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Longest Consecutive Sequence",
      "explanation": "Insert all numbers into a hash set for `O(1)` lookups. Loop through each distinct number `x`, and **only start counting** a streak when `x - 1` is not in the set (ensuring `x` is the true start of a sequence). Expand `x + 1, x + 2, ...` while present. Each element is visited at most twice, achieving linear expected time without sorting.",
      "pseudocode": "s = set(arr), bestLen = 0, bestStart = 0\nfor x in s:\n  if (x - 1) not in s:\n    cur = x\n    while (cur + 1) in s: cur += 1\n    if cur - x + 1 > bestLen:\n      bestLen = cur - x + 1; bestStart = x\nreturn bestLen, bestStart",
      "timeComplexity": "O(n) avg",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Array Intersection",
      "explanation": "Load all elements of the first array into a hash set `inA`. Scan the second array: whenever an element `y` is found in `inA`, record `y` in the result and erase it from `inA` so duplicates in the second array are never added twice. Sort the final output vector for deterministic ordering.",
      "pseudocode": "inA = set(A), result = []\nfor y in B:\n  if y in inA:\n    result.append(y)\n    inA.erase(y)\nreturn sort(result)",
      "timeComplexity": "O(n + m) avg",
      "spaceComplexity": "O(min(n, m)) or O(n)"
    }
  ],
  "implementations": [
    {
      "name": "Duplicate Detection",
      "code": "#include <algorithm>\n#include <iostream>\n#include <unordered_set>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> nums = {5, 3, 8, 3, 9, 5, 1, 5, 8};\n    unordered_set<int> seen;\n    unordered_set<int> dupSet;\n\n    for (int x : nums) {\n        if (!seen.insert(x).second) {\n            dupSet.insert(x);\n        }\n    }\n\n    vector<int> dups(dupSet.begin(), dupSet.end());\n    sort(dups.begin(), dups.end());\n\n    cout << \"Has duplicates: \" << (dups.empty() ? \"no\" : \"yes\") << \"\\n\";\n    cout << \"Duplicate values:\";\n    for (int d : dups) cout << \" \" << d;\n    cout << \"\\n\";\n    return 0;\n}",
      "output": "Has duplicates: yes\nDuplicate values: 3 5 8"
    },
    {
      "name": "Longest Consecutive Sequence",
      "code": "#include <iostream>\n#include <unordered_set>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> nums = {100, 4, 200, 1, 3, 2, 2, 5};\n    unordered_set<int> values(nums.begin(), nums.end());\n\n    int bestLen = 0;\n    int bestStart = 0;\n    for (int x : values) {\n        if (values.find(x - 1) == values.end()) {\n            int cur = x;\n            while (values.find(cur + 1) != values.end()) {\n                ++cur;\n            }\n            int len = cur - x + 1;\n            if (len > bestLen || (len == bestLen && x < bestStart)) {\n                bestLen = len;\n                bestStart = x;\n            }\n        }\n    }\n\n    cout << \"Longest length: \" << bestLen << \"\\n\";\n    cout << \"Sequence:\";\n    for (int i = 0; i < bestLen; ++i) cout << \" \" << (bestStart + i);\n    cout << \"\\n\";\n    return 0;\n}",
      "output": "Longest length: 5\nSequence: 1 2 3 4 5"
    },
    {
      "name": "Array Intersection",
      "code": "#include <algorithm>\n#include <iostream>\n#include <unordered_set>\n#include <vector>\nusing namespace std;\n\nvector<int> intersection(const vector<int>& a, const vector<int>& b) {\n    unordered_set<int> inA(a.begin(), a.end());\n    vector<int> result;\n    for (int y : b) {\n        if (inA.erase(y) > 0) {\n            result.push_back(y);\n        }\n    }\n    sort(result.begin(), result.end());\n    return result;\n}\n\nint main() {\n    vector<int> a = {4, 9, 5, 4, 2};\n    vector<int> b = {9, 4, 9, 8, 4, 2};\n    vector<int> res = intersection(a, b);\n    cout << \"Intersection:\";\n    for (int x : res) cout << \" \" << x;\n    cout << \"\\n\";\n    return 0;\n}",
      "output": "Intersection: 2 4 9"
    }
  ],
  "problems": [
    {
      "name": "Contains Duplicate",
      "description": "Return true if any integer appears at least twice in the array by tracking seen elements in a hash set.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/contains-duplicate/"
    },
    {
      "name": "Longest Consecutive Sequence",
      "description": "Find the length of the longest sequence of consecutive integers in an unsorted array in `O(n)` average time.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/longest-consecutive-sequence/"
    },
    {
      "name": "Intersection of Two Arrays",
      "description": "Return the unique elements present in both input arrays using hash set lookups.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/intersection-of-two-arrays/"
    },
    {
      "name": "Single Number",
      "description": "Identify the element that appears only once when every other element appears twice (solvable with a hash set or XOR).",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/single-number/"
    }
  ]
});
