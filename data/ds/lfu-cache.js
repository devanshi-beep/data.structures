window.DSA_REGISTER_DS({
  "id": "lfu-cache",
  "num": 61,
  "category": "F",
  "title": "LFU Cache",
  "shortDesc": "Bounded O(1) cache evicting the least frequently used key (breaking ties by LRU) using frequency buckets and minFreq.",
  "intro": {
    "what": "An **LFU (Least Frequently Used) Cache** is a bounded key-value store that provides **`O(1)` average time** for `get` and `put`. When full, it evicts the key with the **lowest access frequency**, breaking ties by evicting the **least recently used** key inside that frequency tier.",
    "howItWorks": "It stores three coordinated structures: `keyMap` mapping each key to its `{value, freq, listIter}`, `freqLists` mapping each frequency `f` to a doubly linked list of keys (MRU at front, LRU at back), and an integer `minFreq`. Every touch removes the key from `freqLists[f]`, inserts it at the front of `freqLists[f+1]`, and increments `minFreq` if `freqLists[minFreq]` becomes empty.",
    "characteristics": [
      "**`O(1)` average time** for both `get` and `put` with zero heaps or sorting",
      "Frequency buckets group keys by exact hit count",
      "Ties within the same frequency bucket are broken in **LRU order**",
      "`minFreq` always points to the lowest non-empty frequency list for instant eviction",
      "Protects frequently accessed \"hot\" items against one-time scan bursts"
    ],
    "whenUsed": "Use an LFU Cache when hot items stay popular over time and you want to prevent sequential scans from polluting the cache (e.g., database block caches, CDN popularity caches, and high-throughput API gateways)."
  },
  "algorithms": [
    {
      "name": "Get & Put with Frequency Lists + minFreq",
      "explanation": "Every `get(key)` or update `put(key, val)` calls `touch(key)` to promote the key from bucket `f` to the front of bucket `f + 1`, bumping `minFreq` if bucket `minFreq` becomes empty. Inserting a new key at full capacity evicts `freqLists[minFreq].back()`, then inserts the new key into bucket `1` and resets `minFreq = 1`.",
      "pseudocode": "function touch(key):\n    remove key from freqLists[freq[key]]\n    if freqLists[minFreq] is empty: minFreq++\n    freq[key]++\n    push key to front of freqLists[freq[key]]\n\nfunction put(key, val):\n    if capacity == 0: return\n    if key exists: update val; touch(key); return\n    if size == capacity:\n        evict freqLists[minFreq].back() from maps & list\n    insert key at front of freqLists[1] with freq=1\n    minFreq = 1",
      "timeComplexity": "O(1) average per get/put",
      "spaceComplexity": "O(capacity)"
    },
    {
      "name": "Frequency Eviction Trace",
      "explanation": "Instrumenting the same `O(1)` LFU cache to log every promotion, tie-break, and eviction makes the bucket state transparent. Demonstrates how a single hot key survives repeated misses while colder keys with tied frequency are evicted oldest-first.",
      "pseudocode": "on each operation:\n    execute get/put with O(1) frequency bucket promotion\n    if eviction occurs:\n        log evicted key and minFreq bucket\n    print active buckets sorted by frequency (MRU -> LRU)",
      "timeComplexity": "O(1) per cache operation (O(capacity) to print trace)",
      "spaceComplexity": "O(capacity)"
    }
  ],
  "implementations": [
    {
      "name": "Get & Put with Frequency Lists + minFreq",
      "code": "#include <iostream>\n#include <list>\n#include <unordered_map>\nusing namespace std;\n\nclass LFUCache {\n    struct Entry {\n        int val;\n        int freq;\n        list<int>::iterator it;\n    };\n\n    int cap;\n    int minFreq;\n    unordered_map<int, Entry> keyMap;\n    unordered_map<int, list<int>> freqLists;\n\n    void touch(int key) {\n        Entry& e = keyMap[key];\n        int f = e.freq;\n        freqLists[f].erase(e.it);\n        if (freqLists[f].empty()) {\n            freqLists.erase(f);\n            if (minFreq == f) minFreq++;\n        }\n        e.freq = f + 1;\n        freqLists[f + 1].push_front(key);\n        e.it = freqLists[f + 1].begin();\n    }\n\npublic:\n    LFUCache(int capacity) : cap(capacity), minFreq(0) {}\n\n    int get(int key) {\n        if (cap == 0 || keyMap.find(key) == keyMap.end()) return -1;\n        touch(key);\n        return keyMap[key].val;\n    }\n\n    void put(int key, int val) {\n        if (cap == 0) return;\n        if (keyMap.find(key) != keyMap.end()) {\n            keyMap[key].val = val;\n            touch(key);\n            return;\n        }\n        if ((int)keyMap.size() == cap) {\n            int victim = freqLists[minFreq].back();\n            freqLists[minFreq].pop_back();\n            if (freqLists[minFreq].empty()) freqLists.erase(minFreq);\n            keyMap.erase(victim);\n        }\n        minFreq = 1;\n        freqLists[1].push_front(key);\n        Entry e;\n        e.val = val;\n        e.freq = 1;\n        e.it = freqLists[1].begin();\n        keyMap[key] = e;\n    }\n};\n\nint main() {\n    LFUCache cache(2);\n    cache.put(1, 10);\n    cache.put(2, 20);\n    cout << \"get(1) = \" << cache.get(1) << endl; // freq(1)=2, freq(2)=1\n    cache.put(3, 30);                            // evicts 2 (freq=1)\n    cout << \"get(2) = \" << cache.get(2) << endl;\n    cout << \"get(3) = \" << cache.get(3) << endl; // freq(3)=2\n    cache.put(4, 40);                            // tie freq=2: evicts 1 (LRU)\n    cout << \"get(1) = \" << cache.get(1) << endl;\n    cout << \"get(3) = \" << cache.get(3) << endl;\n    cout << \"get(4) = \" << cache.get(4) << endl;\n    return 0;\n}",
      "output": "get(1) = 10\nget(2) = -1\nget(3) = 30\nget(1) = -1\nget(3) = 30\nget(4) = 40"
    },
    {
      "name": "Frequency Eviction Trace",
      "code": "#include <algorithm>\n#include <iostream>\n#include <list>\n#include <unordered_map>\n#include <vector>\nusing namespace std;\n\nclass TracedLFUCache {\n    struct Entry {\n        int val;\n        int freq;\n        list<int>::iterator it;\n    };\n\n    int cap;\n    int minFreq;\n    unordered_map<int, Entry> keyMap;\n    unordered_map<int, list<int>> freqLists;\n\n    void touch(int key) {\n        Entry& e = keyMap[key];\n        int f = e.freq;\n        freqLists[f].erase(e.it);\n        if (freqLists[f].empty()) {\n            freqLists.erase(f);\n            if (minFreq == f) minFreq++;\n        }\n        e.freq = f + 1;\n        freqLists[f + 1].push_front(key);\n        e.it = freqLists[f + 1].begin();\n    }\n\npublic:\n    TracedLFUCache(int capacity) : cap(capacity), minFreq(0) {}\n\n    void put(int key, int val) {\n        if (cap == 0) return;\n        if (keyMap.find(key) != keyMap.end()) {\n            keyMap[key].val = val;\n            touch(key);\n            cout << \"put(\" << key << \",\" << val << \") -> updated\" << endl;\n            return;\n        }\n        if ((int)keyMap.size() == cap) {\n            int victim = freqLists[minFreq].back();\n            cout << \"put(\" << key << \",\" << val << \") -> EVICT key \" << victim\n                 << \" (minFreq=\" << minFreq << \")\" << endl;\n            freqLists[minFreq].pop_back();\n            if (freqLists[minFreq].empty()) freqLists.erase(minFreq);\n            keyMap.erase(victim);\n        } else {\n            cout << \"put(\" << key << \",\" << val << \") -> inserted\" << endl;\n        }\n        minFreq = 1;\n        freqLists[1].push_front(key);\n        Entry e;\n        e.val = val;\n        e.freq = 1;\n        e.it = freqLists[1].begin();\n        keyMap[key] = e;\n    }\n\n    int get(int key) {\n        if (keyMap.find(key) == keyMap.end()) {\n            cout << \"get(\" << key << \") -> miss (-1)\" << endl;\n            return -1;\n        }\n        touch(key);\n        cout << \"get(\" << key << \") -> \" << keyMap[key].val\n             << \" (freq=\" << keyMap[key].freq << \")\" << endl;\n        return keyMap[key].val;\n    }\n\n    void printBuckets() const {\n        vector<int> freqs;\n        for (unordered_map<int, list<int>>::const_iterator it = freqLists.begin(); it != freqLists.end(); ++it) {\n            freqs.push_back(it->first);\n        }\n        sort(freqs.begin(), freqs.end());\n        cout << \"  Buckets [minFreq=\" << minFreq << \"]: \";\n        for (int i = 0; i < (int)freqs.size(); i++) {\n            int f = freqs[i];\n            cout << \"f\" << f << \"[\";\n            const list<int>& lst = freqLists.at(f);\n            bool first = true;\n            for (list<int>::const_iterator it = lst.begin(); it != lst.end(); ++it) {\n                if (!first) cout << \",\";\n                cout << *it;\n                first = false;\n            }\n            cout << \"] \";\n        }\n        cout << endl;\n    }\n};\n\nint main() {\n    TracedLFUCache cache(3);\n    cache.put(1, 10);\n    cache.put(2, 20);\n    cache.put(3, 30);\n    cache.printBuckets();\n\n    cache.get(1);\n    cache.get(1);\n    cache.get(2);\n    cache.printBuckets();\n\n    cache.put(4, 40); // evicts key 3 (minFreq=1)\n    cache.printBuckets();\n\n    cache.get(4);     // freq(4)=2, ties with key 2\n    cache.printBuckets();\n\n    cache.put(5, 50); // tie freq=2: evicts key 2 (LRU inside f2)\n    cache.printBuckets();\n    return 0;\n}",
      "output": "put(1,10) -> inserted\nput(2,20) -> inserted\nput(3,30) -> inserted\n  Buckets [minFreq=1]: f1[3,2,1] \nget(1) -> 10 (freq=2)\nget(1) -> 10 (freq=3)\nget(2) -> 20 (freq=2)\n  Buckets [minFreq=1]: f1[3] f2[2] f3[1] \nput(4,40) -> EVICT key 3 (minFreq=1)\n  Buckets [minFreq=1]: f1[4] f2[2] f3[1] \nget(4) -> 40 (freq=2)\n  Buckets [minFreq=2]: f2[4,2] f3[1] \nput(5,50) -> EVICT key 2 (minFreq=2)\n  Buckets [minFreq=1]: f1[5] f2[4] f3[1] "
    }
  ],
  "problems": [
    {
      "name": "LFU Cache",
      "description": "Design a cache supporting `get` and `put` in `O(1)` time, evicting the least frequently used key (ties by LRU).",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/lfu-cache/"
    },
    {
      "name": "LFU Cache",
      "description": "Implement the frequency-bucket LFU cache eviction strategy with constant-time updates.",
      "difficulty": "Hard",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/lfu-cache/1"
    },
    {
      "name": "All O`one Data Structure",
      "description": "Maintain string counts with `O(1)` `inc`, `dec`, `getMaxKey`, and `getMinKey` using bucketed doubly linked lists.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/all-oone-data-structure/"
    },
    {
      "name": "LRU Cache",
      "description": "Simpler single-list recency cache that serves as the tie-breaking layer inside every LFU bucket.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/lru-cache/"
    }
  ]
});
