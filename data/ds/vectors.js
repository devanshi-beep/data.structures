window.DSA_REGISTER_DS({
  "id": "vectors",
  "num": 5,
  "category": "A",
  "title": "Vectors",
  "shortDesc": "C++ STL's standard resizable contiguous array with automatic memory management and iterator support.",
  "intro": {
    "what": "std::vector is the C++ Standard Library implementation of a dynamic array. It stores elements contiguously, grows automatically on demand, and frees its own memory when destroyed.",
    "howItWorks": "Internally, a vector holds a pointer to a heap buffer along with its current size and allocated capacity. When push_back exceeds capacity, it allocates a larger buffer, moves elements over, and releases the old memory.",
    "characteristics": [
      "Automatic RAII memory management (no manual new or delete[])",
      "O(1) random access and O(1) amortized push_back",
      "Works directly with STL algorithms like sort, remove, and binary_search",
      "Supports bounds-checked access via .at() and unchecked access via []"
    ],
    "whenUsed": "In modern C++, prefer std::vector as your default sequence container unless you have a specific need for a fixed stack array or a linked structure."
  },
  "algorithms": [
    {
      "name": "Sort & Binary Search",
      "explanation": "Sorts the vector in ascending order with std::sort and then locates a target value efficiently using std::lower_bound.",
      "pseudocode": "sort(vec)\nit = lower_bound(vec, target)\nif it != end(vec) and *it == target:\n    return index of it\nreturn -1",
      "timeComplexity": "O(n log n)",
      "spaceComplexity": "O(log n)"
    },
    {
      "name": "Erase-Remove",
      "explanation": "Compacts all elements not equal to the target to the front using std::remove, then trims the trailing leftover slots with vector::erase.",
      "pseudocode": "newEnd = remove(vec.begin(), vec.end(), target)\nvec.erase(newEnd, vec.end())",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(1)"
    },
    {
      "name": "Two-Pointer Partition",
      "explanation": "Moves two pointers inward from both ends to place all even numbers before all odd numbers in place without extra storage.",
      "pseudocode": "left = 0, right = size(vec) - 1\nwhile left < right:\n    while left < right and vec[left] is even: left += 1\n    while left < right and vec[right] is odd: right -= 1\n    if left < right: swap(vec[left], vec[right])",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(1)"
    }
  ],
  "implementations": [
    {
      "name": "Sort & Binary Search",
      "code": "#include <algorithm>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> nums = {38, 12, 54, 7, 29, 19};\n    sort(nums.begin(), nums.end());\n\n    cout << \"Sorted: \";\n    for (int i = 0; i < static_cast<int>(nums.size()); i++) {\n        cout << nums[i] << (i + 1 < static_cast<int>(nums.size()) ? \" \" : \"\");\n    }\n    cout << endl;\n\n    int target = 29;\n    auto it = lower_bound(nums.begin(), nums.end(), target);\n    if (it != nums.end() && *it == target) {\n        cout << \"Found \" << target << \" at index \" << (it - nums.begin()) << endl;\n    } else {\n        cout << target << \" not found\" << endl;\n    }\n    return 0;\n}",
      "output": "Sorted: 7 12 19 29 38 54\nFound 29 at index 3"
    },
    {
      "name": "Erase-Remove",
      "code": "#include <algorithm>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nvoid printVector(const vector<int>& v) {\n    for (int i = 0; i < static_cast<int>(v.size()); i++) {\n        cout << v[i] << (i + 1 < static_cast<int>(v.size()) ? \" \" : \"\");\n    }\n    cout << endl;\n}\n\nint main() {\n    vector<int> nums = {3, 1, 4, 1, 5, 1, 9};\n    cout << \"Before: \";\n    printVector(nums);\n\n    int target = 1;\n    nums.erase(remove(nums.begin(), nums.end(), target), nums.end());\n\n    cout << \"After removing \" << target << \": \";\n    printVector(nums);\n    return 0;\n}",
      "output": "Before: 3 1 4 1 5 1 9\nAfter removing 1: 3 4 5 9"
    },
    {
      "name": "Two-Pointer Partition",
      "code": "#include <iostream>\n#include <utility>\n#include <vector>\nusing namespace std;\n\nvoid partitionEvenOdd(vector<int>& nums) {\n    int left = 0;\n    int right = static_cast<int>(nums.size()) - 1;\n    while (left < right) {\n        while (left < right && nums[left] % 2 == 0) {\n            left++;\n        }\n        while (left < right && nums[right] % 2 != 0) {\n            right--;\n        }\n        if (left < right) {\n            swap(nums[left], nums[right]);\n        }\n    }\n}\n\nint main() {\n    vector<int> nums = {7, 4, 3, 8, 5, 2, 9, 6};\n    partitionEvenOdd(nums);\n\n    cout << \"Partitioned (even first): \";\n    for (int i = 0; i < static_cast<int>(nums.size()); i++) {\n        cout << nums[i] << (i + 1 < static_cast<int>(nums.size()) ? \" \" : \"\");\n    }\n    cout << endl;\n    return 0;\n}",
      "output": "Partitioned (even first): 6 4 2 8 5 3 9 7"
    }
  ],
  "problems": [
    {
      "name": "Pascal's Triangle",
      "description": "Generate the first numRows rows of Pascal's triangle as a vector of vectors.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/pascals-triangle/"
    },
    {
      "name": "Move Zeroes",
      "description": "Move all zeroes to the end of a vector while preserving the order of non-zero elements.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/move-zeroes/"
    },
    {
      "name": "Merge Intervals",
      "description": "Sort and merge all overlapping intervals into a list of disjoint intervals.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/merge-intervals/"
    },
    {
      "name": "Product of Array Except Self",
      "description": "Return a vector where each element is the product of all other elements without using division.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/product-of-array-except-self/"
    }
  ]
});
