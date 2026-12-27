window.DSA_REGISTER_DS({
  "id": "multisets",
  "num": 21,
  "category": "B",
  "title": "Multisets",
  "shortDesc": "Set-like container allowing duplicate elements (`std::multiset` / `std::unordered_multiset`), tracking sorted multiplicity with single vs bulk erasure.",
  "intro": {
    "what": "A **multiset** (also called a **bag**) is a set-like container that **allows duplicate elements**. Every inserted copy is preserved, so inserting `20` twice results in `size() == 2` and `count(20) == 2`.",
    "howItWorks": "C++'s `std::multiset` (`<set>`) is implemented as a **sorted Red-Black Tree** providing `O(log n)` insertion, lookup, and arbitrary element erasure while keeping all duplicates adjacent in non-decreasing order (`*begin()` is the minimum and `*rbegin()` is the maximum). For unordered `O(1)` average bag operations, C++ provides `std::unordered_multiset` (`<unordered_set>`).",
    "characteristics": [
      "**Duplicates preserved**: Insertions never reject existing values.",
      "**Sorted min/max access**: `*ms.begin()` gives the smallest element and `*ms.rbegin()` gives the largest in `O(1)`.",
      "**Arbitrary deletion**: Unlike `std::priority_queue`, you can erase any middle element by iterator in `O(log n)`.",
      "**Deletion trap**: `ms.erase(val)` removes **all** copies of `val`; use `ms.erase(ms.find(val))` to remove **only one** copy."
    ],
    "whenUsed": "Use a multiset when duplicates matter and you need dynamic sorted order plus arbitrary removals — such as sliding window median/min/max, order books with tied prices, dynamic leaderboards, and task schedulers supporting cancellation."
  },
  "algorithms": [
    {
      "name": "Sorted Duplicate Tracking",
      "explanation": "Insert elements (including duplicates) into a `std::multiset<int>`. Iteration automatically yields elements in sorted order with all copies adjacent. Use `count(x)` for multiplicity, `*begin()` / `*rbegin()` for extrema, and `lower_bound(x)` / `upper_bound(x)` to query sorted ranges.",
      "pseudocode": "ms = empty multiset\nfor x in arr: ms.insert(x)\nprint sorted ms\nprint count(target), min(*ms.begin()), max(*ms.rbegin())",
      "timeComplexity": "O(n log n) build, O(log n) query",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Sliding Window Median",
      "explanation": "Split the current window of size `k` across two multisets: `low` holds the smaller half (including the middle element when `k` is odd) and `high` holds the larger half, maintaining `low.size() == high.size()` or `low.size() == high.size() + 1`. As the window slides, insert the new element, erase **one copy** of the outgoing element using `erase(find(out))`, and rebalance one element if needed.",
      "pseudocode": "low, high = empty multisets\nfor i = 0 to n - 1:\n  insert nums[i] into low if <= *low.rbegin() else high\n  rebalance so 0 <= |low| - |high| <= 1\n  if i >= k:\n    erase ONE copy of nums[i - k] from low or high\n    rebalance\n  if i >= k - 1:\n    median = odd k ? *low.rbegin() : (*low.rbegin() + *high.begin()) / 2",
      "timeComplexity": "O(n log k)",
      "spaceComplexity": "O(k)"
    },
    {
      "name": "Erase One Occurrence vs All",
      "explanation": "Because `std::multiset` stores duplicates, passing a **value** (`ms.erase(x)`) deletes every occurrence of `x`. Passing an **iterator** returned by `find(x)` (`auto it = ms.find(x); if (it != ms.end()) ms.erase(it);`) safely deletes exactly one copy. Always check `it != ms.end()` before erasing to avoid undefined behavior.",
      "pseudocode": "// Erase ONE occurrence:\nit = ms.find(x)\nif it != ms.end(): ms.erase(it)\n// Erase ALL occurrences:\nremoved = ms.erase(x)",
      "timeComplexity": "O(log n + c)",
      "spaceComplexity": "O(1) extra"
    }
  ],
  "implementations": [
    {
      "name": "Sorted Duplicate Tracking",
      "code": "#include <iostream>\n#include <set>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> vals = {30, 10, 20, 40, 20, 10, 20, 50};\n    multiset<int> ms(vals.begin(), vals.end());\n\n    cout << \"Sorted elements:\";\n    for (int x : ms) cout << \" \" << x;\n    cout << \"\\n\";\n    cout << \"size=\" << ms.size()\n         << \", count(20)=\" << ms.count(20)\n         << \", min=\" << *ms.begin()\n         << \", max=\" << *ms.rbegin() << \"\\n\";\n    cout << \"lower_bound(25)=\" << *ms.lower_bound(25)\n         << \", upper_bound(20)=\" << *ms.upper_bound(20) << \"\\n\";\n    return 0;\n}",
      "output": "Sorted elements: 10 10 20 20 20 30 40 50\nsize=8, count(20)=3, min=10, max=50\nlower_bound(25)=30, upper_bound(20)=30"
    },
    {
      "name": "Sliding Window Median",
      "code": "#include <iomanip>\n#include <iostream>\n#include <set>\n#include <vector>\nusing namespace std;\n\nvector<double> medianSlidingWindow(const vector<int>& nums, int k) {\n    multiset<int> low, high;\n    auto rebalance = [&]() {\n        while (low.size() > high.size() + 1) {\n            high.insert(*low.rbegin());\n            low.erase(prev(low.end()));\n        }\n        while (low.size() < high.size()) {\n            low.insert(*high.begin());\n            high.erase(high.begin());\n        }\n    };\n\n    vector<double> medians;\n    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {\n        if (low.empty() || nums[i] <= *low.rbegin()) low.insert(nums[i]);\n        else high.insert(nums[i]);\n        rebalance();\n\n        if (i >= k) {\n            int out = nums[i - k];\n            auto it = low.find(out);\n            if (it != low.end()) low.erase(it);\n            else high.erase(high.find(out));\n            rebalance();\n        }\n        if (i >= k - 1) {\n            if (k % 2 == 1) medians.push_back(static_cast<double>(*low.rbegin()));\n            else medians.push_back((static_cast<double>(*low.rbegin()) + *high.begin()) / 2.0);\n        }\n    }\n    return medians;\n}\n\nint main() {\n    vector<int> nums = {1, 3, -1, -3, 5, 3, 6, 7};\n    int k = 3;\n    vector<double> res = medianSlidingWindow(nums, k);\n    cout << fixed << setprecision(1) << \"Medians (k=\" << k << \"):\";\n    for (double m : res) cout << \" \" << m;\n    cout << \"\\n\";\n    return 0;\n}",
      "output": "Medians (k=3): 1.0 -1.0 -1.0 3.0 5.0 6.0"
    },
    {
      "name": "Erase One Occurrence vs All",
      "code": "#include <iostream>\n#include <set>\n#include <string>\nusing namespace std;\n\nvoid printSet(const string& label, const multiset<int>& ms) {\n    cout << label << \" (size=\" << ms.size() << \"):\";\n    for (int x : ms) cout << \" \" << x;\n    cout << \"\\n\";\n}\n\nint main() {\n    multiset<int> ms = {10, 20, 20, 20, 30, 30, 40};\n    printSet(\"Initial\", ms);\n\n    auto it = ms.find(20);\n    if (it != ms.end()) {\n        ms.erase(it);\n    }\n    printSet(\"After erase(find(20))\", ms);\n\n    size_t removed = ms.erase(20);\n    cout << \"erase(20) removed \" << removed << \" copies\\n\";\n    printSet(\"After erase(20)\", ms);\n    return 0;\n}",
      "output": "Initial (size=7): 10 20 20 20 30 30 40\nAfter erase(find(20)) (size=6): 10 20 20 30 30 40\nerase(20) removed 2 copies\nAfter erase(20) (size=4): 10 30 30 40"
    }
  ],
  "problems": [
    {
      "name": "Sliding Window Median",
      "description": "Compute the median of every contiguous window of size `k` using two balanced multisets with single-copy deletion.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/sliding-window-median/"
    },
    {
      "name": "Intersection of Two Arrays II",
      "description": "Return the intersection of two arrays preserving duplicate multiplicities using a multiset or frequency map.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/intersection-of-two-arrays-ii/"
    },
    {
      "name": "Contains Duplicate III",
      "description": "Check if a sliding window contains two elements within a value difference threshold using a sorted multiset/set.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/contains-duplicate-iii/"
    },
    {
      "name": "Last Stone Weight",
      "description": "Repeatedly smash the two heaviest stones together and reinsert the remainder using a sorted multiset.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/last-stone-weight/"
    }
  ]
});
