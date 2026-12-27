window.DSA_REGISTER_DS({
  "id": "arrays",
  "num": 1,
  "category": "A",
  "title": "Arrays",
  "shortDesc": "A fixed-size contiguous block of elements of the same type supporting O(1) index access.",
  "intro": {
    "what": "An array stores a fixed number of elements of the same data type side by side in memory. Each element is identified by a zero-based integer index.",
    "howItWorks": "Because every element has the same byte size and sits back to back, the address of index i is computed directly as base + i * elementSize. This gives instant O(1) reads and updates without traversing earlier elements.",
    "characteristics": [
      "Fixed size decided when the array is created",
      "Contiguous memory layout with great CPU cache locality",
      "O(1) random access by index, O(n) insertion/deletion in the middle",
      "Zero extra pointer memory per element"
    ],
    "whenUsed": "Use arrays when the maximum number of elements is known ahead of time and fast index lookup matters. They form the backbone of buffers, lookup tables, heaps, and dynamic arrays."
  },
  "algorithms": [
    {
      "name": "Binary Search",
      "explanation": "Repeatedly divides a sorted array in half by comparing the target with the middle element. Each step eliminates half of the remaining search range.",
      "pseudocode": "low = 0, high = n - 1\nwhile low <= high:\n    mid = low + (high - low) / 2\n    if arr[mid] == target: return mid\n    else if arr[mid] < target: low = mid + 1\n    else: high = mid - 1\nreturn -1",
      "timeComplexity": "O(log n)",
      "spaceComplexity": "O(1)"
    },
    {
      "name": "Bubble Sort",
      "explanation": "Repeatedly steps through the array, swapping adjacent elements that are out of order so the largest value bubbles to the end each pass. Stops early if a pass makes no swaps.",
      "pseudocode": "for i = 0 to n - 2:\n    swapped = false\n    for j = 0 to n - 2 - i:\n        if arr[j] > arr[j + 1]:\n            swap(arr[j], arr[j + 1])\n            swapped = true\n    if not swapped: break",
      "timeComplexity": "O(n^2)",
      "spaceComplexity": "O(1)"
    },
    {
      "name": "Two-Pointer Reverse",
      "explanation": "Places one pointer at the start and one at the end of the array, swapping their values while moving both pointers toward the center.",
      "pseudocode": "left = 0, right = n - 1\nwhile left < right:\n    swap(arr[left], arr[right])\n    left = left + 1\n    right = right - 1",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(1)"
    }
  ],
  "implementations": [
    {
      "name": "Binary Search",
      "code": "#include <iostream>\nusing namespace std;\n\nint binarySearch(const int arr[], int n, int target) {\n    int low = 0, high = n - 1;\n    while (low <= high) {\n        int mid = low + (high - low) / 2;\n        if (arr[mid] == target) {\n            return mid;\n        } else if (arr[mid] < target) {\n            low = mid + 1;\n        } else {\n            high = mid - 1;\n        }\n    }\n    return -1;\n}\n\nint main() {\n    int arr[] = {4, 11, 18, 25, 39, 47, 56};\n    int n = sizeof(arr) / sizeof(arr[0]);\n\n    cout << \"Index of 25: \" << binarySearch(arr, n, 25) << endl;\n    cout << \"Index of 30: \" << binarySearch(arr, n, 30) << endl;\n    return 0;\n}",
      "output": "Index of 25: 3\nIndex of 30: -1"
    },
    {
      "name": "Bubble Sort",
      "code": "#include <iostream>\n#include <utility>\nusing namespace std;\n\nvoid bubbleSort(int arr[], int n) {\n    for (int i = 0; i < n - 1; i++) {\n        bool swapped = false;\n        for (int j = 0; j < n - 1 - i; j++) {\n            if (arr[j] > arr[j + 1]) {\n                swap(arr[j], arr[j + 1]);\n                swapped = true;\n            }\n        }\n        if (!swapped) {\n            break;\n        }\n    }\n}\n\nvoid printArray(const int arr[], int n) {\n    for (int i = 0; i < n; i++) {\n        cout << arr[i] << (i + 1 < n ? \" \" : \"\");\n    }\n    cout << endl;\n}\n\nint main() {\n    int arr[] = {64, 25, 12, 22, 11};\n    int n = sizeof(arr) / sizeof(arr[0]);\n\n    cout << \"Before: \";\n    printArray(arr, n);\n    bubbleSort(arr, n);\n    cout << \"After:  \";\n    printArray(arr, n);\n    return 0;\n}",
      "output": "Before: 64 25 12 22 11\nAfter:  11 12 22 25 64"
    },
    {
      "name": "Two-Pointer Reverse",
      "code": "#include <iostream>\n#include <utility>\nusing namespace std;\n\nvoid reverseArray(int arr[], int n) {\n    int left = 0, right = n - 1;\n    while (left < right) {\n        swap(arr[left], arr[right]);\n        left++;\n        right--;\n    }\n}\n\nvoid printArray(const int arr[], int n) {\n    for (int i = 0; i < n; i++) {\n        cout << arr[i] << (i + 1 < n ? \" \" : \"\");\n    }\n    cout << endl;\n}\n\nint main() {\n    int arr[] = {10, 20, 30, 40, 50};\n    int n = sizeof(arr) / sizeof(arr[0]);\n\n    cout << \"Original: \";\n    printArray(arr, n);\n    reverseArray(arr, n);\n    cout << \"Reversed: \";\n    printArray(arr, n);\n    return 0;\n}",
      "output": "Original: 10 20 30 40 50\nReversed: 50 40 30 20 10"
    }
  ],
  "problems": [
    {
      "name": "Two Sum",
      "description": "Find two distinct indices in an array whose values add up to a given target.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/two-sum/"
    },
    {
      "name": "Best Time to Buy and Sell Stock",
      "description": "Choose one day to buy and a later day to sell a stock to maximize profit.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/"
    },
    {
      "name": "Maximum Subarray",
      "description": "Find the contiguous subarray with the largest possible sum.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/maximum-subarray/"
    },
    {
      "name": "Rotate Array",
      "description": "Rotate the elements of an array to the right by k steps in place.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/rotate-array/"
    }
  ]
});
