window.DSA_REGISTER_DS({
  "id": "hash-maps",
  "num": 16,
  "category": "B",
  "title": "Hash Maps",
  "shortDesc": "Key-value dictionary built on top of a hash table, enforcing unique keys with average O(1) insert, upsert, lookup, update, and deletion.",
  "intro": {
    "what": "A **hash map** is a key-value associative container (dictionary) backed by a hash table where every key is **unique** and maps to exactly one value. It generalizes array indexing from dense integers `0..n-1` to arbitrary keys such as strings, IDs, or tuples.",
    "howItWorks": "Each key is hashed to a bucket index inside an internal hash table. Calling `put(k, v)` either inserts a new `(k, v)` entry or updates the existing value in place (upsert). Calling `get(k)` hashes `k` once to jump directly to its bucket and checks key equality along that short chain or probe sequence, automatically rehashing whenever the load factor grows too large.",
    "characteristics": [
      "**Unique keys**: Inserting an existing key updates its mapped value or leaves it unchanged depending on the API.",
      "**Average `O(1)` CRUD**: Constant expected time for insert, lookup, update, and delete.",
      "**Rich value associations**: Stores counts, indices, prefix sums, or structs alongside each key.",
      "**No ordering guarantee**: Iteration order depends on hash values and bucket count, not insertion or sorted order."
    ],
    "whenUsed": "Use a hash map whenever each unique key maps to a single value and you need fast lookup or aggregation without sorting — such as complement lookups (Two Sum), frequency counting, prefix-sum maps, caching, and configuration dictionaries."
  },
  "algorithms": [
    {
      "name": "Two Sum (Hash Lookup)",
      "explanation": "Scan the array once while maintaining a hash map `seen[value] = index`. For each element `nums[i]`, compute `need = target - nums[i]`. If `need` is already in `seen`, immediately return `{seen[need], i}`; otherwise record `seen[nums[i]] = i`. Checking before inserting prevents using the same element twice.",
      "pseudocode": "seen = empty map\nfor i = 0 to n - 1:\n  need = target - nums[i]\n  if need in seen:\n    return (seen[need], i)\n  seen[nums[i]] = i\nreturn (-1, -1)",
      "timeComplexity": "O(n) avg",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Frequency Counting",
      "explanation": "Traverse the input sequence once and increment `freq[x]++` for each element `x`. Because hash map lookup and insertion average `O(1)`, counting all elements takes linear expected time. When deterministic sorted output is needed, copy the pairs to a vector and sort them.",
      "pseudocode": "freq = empty map\nfor x in arr:\n  freq[x] = freq.get(x, 0) + 1\nitems = sort(list of (k, v) in freq by k)\noutput items",
      "timeComplexity": "O(n) avg (O(u log u) to sort u unique keys)",
      "spaceComplexity": "O(u)"
    },
    {
      "name": "Subarray Sum Equals K (Prefix Sum Map)",
      "explanation": "Track the running prefix sum `sum` and store how many times each prefix sum has appeared in `freq`. Initialize `freq[0] = 1` to count subarrays starting at index `0`. At each element, if `sum - k` has appeared `c` times before, there are `c` valid subarrays ending at the current index. This works even with **negative numbers**, where sliding window fails.",
      "pseudocode": "freq = {0: 1}, sum = 0, count = 0\nfor x in arr:\n  sum += x\n  if (sum - k) in freq:\n    count += freq[sum - k]\n  freq[sum] = freq.get(sum, 0) + 1\nreturn count",
      "timeComplexity": "O(n) avg",
      "spaceComplexity": "O(n)"
    }
  ],
  "implementations": [
    {
      "name": "Two Sum (Hash Lookup)",
      "code": "#include <iostream>\n#include <unordered_map>\n#include <utility>\n#include <vector>\nusing namespace std;\n\npair<int, int> twoSum(const vector<int>& nums, int target) {\n    unordered_map<int, int> seen;\n    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {\n        int need = target - nums[i];\n        auto it = seen.find(need);\n        if (it != seen.end()) {\n            return make_pair(it->second, i);\n        }\n        seen[nums[i]] = i;\n    }\n    return make_pair(-1, -1);\n}\n\nint main() {\n    vector<int> nums = {2, 7, 11, 15};\n    int target = 9;\n    pair<int, int> ans = twoSum(nums, target);\n    cout << \"Indices for target \" << target << \": \"\n         << ans.first << \", \" << ans.second << \"\\n\";\n    cout << \"Values: \" << nums[ans.first] << \" + \" << nums[ans.second]\n         << \" = \" << target << \"\\n\";\n    return 0;\n}",
      "output": "Indices for target 9: 0, 1\nValues: 2 + 7 = 9"
    },
    {
      "name": "Frequency Counting",
      "code": "#include <algorithm>\n#include <iostream>\n#include <unordered_map>\n#include <utility>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> nums = {4, 2, 4, 1, 2, 4, 3, 1, 1, 1};\n    unordered_map<int, int> freq;\n    for (int x : nums) {\n        ++freq[x];\n    }\n\n    vector<pair<int, int>> sortedFreq(freq.begin(), freq.end());\n    sort(sortedFreq.begin(), sortedFreq.end());\n\n    cout << \"Frequencies (sorted by key):\\n\";\n    for (const auto& entry : sortedFreq) {\n        cout << \"  \" << entry.first << \" -> \" << entry.second << \"\\n\";\n    }\n    return 0;\n}",
      "output": "Frequencies (sorted by key):\n  1 -> 4\n  2 -> 2\n  3 -> 1\n  4 -> 3"
    },
    {
      "name": "Subarray Sum Equals K (Prefix Sum Map)",
      "code": "#include <iostream>\n#include <unordered_map>\n#include <vector>\nusing namespace std;\n\nint subarraySum(const vector<int>& nums, int k) {\n    unordered_map<int, int> freq;\n    freq[0] = 1;\n    int prefix = 0;\n    int count = 0;\n    for (int x : nums) {\n        prefix += x;\n        auto it = freq.find(prefix - k);\n        if (it != freq.end()) {\n            count += it->second;\n        }\n        ++freq[prefix];\n    }\n    return count;\n}\n\nint main() {\n    vector<int> nums = {1, 2, 3, -2, 2, 1, -1};\n    int k = 3;\n    cout << \"Subarrays summing to \" << k << \": \" << subarraySum(nums, k) << \"\\n\";\n    return 0;\n}",
      "output": "Subarrays summing to 3: 6"
    }
  ],
  "problems": [
    {
      "name": "Two Sum",
      "description": "Find indices of two numbers in an array that add up to a given target using a single-pass hash map lookup.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/two-sum/"
    },
    {
      "name": "Subarray Sum Equals K",
      "description": "Count the total number of contiguous subarrays whose elements sum to `k` using prefix sums and a frequency map.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/subarray-sum-equals-k/"
    },
    {
      "name": "Top K Frequent Elements",
      "description": "Return the `k` most frequent elements from an array by counting frequencies with a hash map.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/top-k-frequent-elements/"
    },
    {
      "name": "Ransom Note",
      "description": "Determine whether a ransom note string can be constructed from the letters of a magazine using character counts.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/ransom-note/"
    }
  ]
});
