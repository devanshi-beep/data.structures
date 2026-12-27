window.DSA_REGISTER_DS({
  "id": "dynamic-arrays",
  "num": 2,
  "category": "A",
  "title": "Dynamic Arrays",
  "shortDesc": "A resizable contiguous array that automatically grows its capacity when full.",
  "intro": {
    "what": "A dynamic array wraps a heap-allocated array and tracks both its current element count (size) and its allocated space (capacity). Unlike a static array, it grows automatically as more elements are appended.",
    "howItWorks": "When size reaches capacity, the array allocates a new buffer (typically double the capacity), copies existing elements over, and frees the old buffer. Doubling makes occasional resizes rare enough that appending takes O(1) amortized time.",
    "characteristics": [
      "O(1) random access by index like a static array",
      "O(1) amortized append at the end via capacity doubling",
      "O(n) worst-case resize step when capacity is exceeded",
      "May hold unused reserved capacity at the end of the buffer"
    ],
    "whenUsed": "Use dynamic arrays when you need fast indexed access and cache locality, but do not know the final number of elements in advance."
  },
  "algorithms": [
    {
      "name": "Dynamic Resize (Append)",
      "explanation": "Appends a value at the end of the array, doubling capacity and copying existing elements into a larger buffer whenever the current buffer is full.",
      "pseudocode": "if size == capacity:\n    newCap = (capacity == 0) ? 1 : capacity * 2\n    newData = allocate(newCap)\n    for i = 0 to size - 1:\n        newData[i] = data[i]\n    free(data); data = newData; capacity = newCap\ndata[size] = value; size = size + 1",
      "timeComplexity": "O(1) amortized",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Linear Search",
      "explanation": "Scans active elements from index 0 to size - 1 until the target value is found or the end is reached. Works even when elements are unsorted.",
      "pseudocode": "for i = 0 to size - 1:\n    if data[i] == target:\n        return i\nreturn -1",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(1)"
    },
    {
      "name": "Remove by Shifting",
      "explanation": "Removes the element at a given index by shifting every subsequent element one slot to the left and decrementing size.",
      "pseudocode": "if index < 0 or index >= size: return false\nfor i = index to size - 2:\n    data[i] = data[i + 1]\nsize = size - 1\nreturn true",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(1)"
    }
  ],
  "implementations": [
    {
      "name": "Dynamic Resize (Append)",
      "code": "#include <iostream>\nusing namespace std;\n\nclass DynamicArray {\n    int* data;\n    int size;\n    int capacity;\n\n    void resize(int newCap) {\n        int* newData = new int[newCap];\n        for (int i = 0; i < size; i++) {\n            newData[i] = data[i];\n        }\n        delete[] data;\n        data = newData;\n        capacity = newCap;\n    }\n\npublic:\n    DynamicArray(int initCap = 2) : data(new int[initCap]), size(0), capacity(initCap) {}\n    ~DynamicArray() { delete[] data; }\n\n    void pushBack(int value) {\n        if (size == capacity) {\n            cout << \"Resizing: \" << capacity << \" -> \" << capacity * 2 << endl;\n            resize(capacity * 2);\n        }\n        data[size++] = value;\n    }\n\n    void print() const {\n        cout << \"Elements (size=\" << size << \", cap=\" << capacity << \"): \";\n        for (int i = 0; i < size; i++) {\n            cout << data[i] << (i + 1 < size ? \" \" : \"\");\n        }\n        cout << endl;\n    }\n};\n\nint main() {\n    DynamicArray arr(2);\n    arr.pushBack(10);\n    arr.pushBack(20);\n    arr.pushBack(30);\n    arr.pushBack(40);\n    arr.pushBack(50);\n    arr.print();\n    return 0;\n}",
      "output": "Resizing: 2 -> 4\nResizing: 4 -> 8\nElements (size=5, cap=8): 10 20 30 40 50"
    },
    {
      "name": "Linear Search",
      "code": "#include <iostream>\nusing namespace std;\n\nint linearSearch(const int data[], int size, int target) {\n    for (int i = 0; i < size; i++) {\n        if (data[i] == target) {\n            return i;\n        }\n    }\n    return -1;\n}\n\nint main() {\n    int capacity = 6;\n    int size = 5;\n    int* data = new int[capacity]{14, 7, 23, 9, 42};\n\n    cout << \"Index of 23: \" << linearSearch(data, size, 23) << endl;\n    cout << \"Index of 99: \" << linearSearch(data, size, 99) << endl;\n\n    delete[] data;\n    return 0;\n}",
      "output": "Index of 23: 2\nIndex of 99: -1"
    },
    {
      "name": "Remove by Shifting",
      "code": "#include <iostream>\nusing namespace std;\n\nbool removeAt(int data[], int& size, int index) {\n    if (index < 0 || index >= size) {\n        return false;\n    }\n    for (int i = index; i < size - 1; i++) {\n        data[i] = data[i + 1];\n    }\n    size--;\n    return true;\n}\n\nvoid printArray(const int data[], int size) {\n    for (int i = 0; i < size; i++) {\n        cout << data[i] << (i + 1 < size ? \" \" : \"\");\n    }\n    cout << endl;\n}\n\nint main() {\n    int capacity = 6;\n    int size = 5;\n    int* data = new int[capacity]{10, 20, 30, 40, 50};\n\n    cout << \"Before: \";\n    printArray(data, size);\n    removeAt(data, size, 2);\n    cout << \"After removing index 2: \";\n    printArray(data, size);\n\n    delete[] data;\n    return 0;\n}",
      "output": "Before: 10 20 30 40 50\nAfter removing index 2: 10 20 40 50"
    }
  ],
  "problems": [
    {
      "name": "Concatenation of Array",
      "description": "Build a new array of length 2n by appending a copy of the given array to itself.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/concatenation-of-array/"
    },
    {
      "name": "Remove Element",
      "description": "Remove all occurrences of a target value from an array in place and return the new length.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/remove-element/"
    },
    {
      "name": "Remove Duplicates from Sorted Array",
      "description": "Remove duplicate elements from a sorted array in place while keeping relative order.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/remove-duplicates-from-sorted-array/"
    },
    {
      "name": "Merge Sorted Array",
      "description": "Merge two sorted arrays into the first array in non-decreasing order in place.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/merge-sorted-array/"
    }
  ]
});
