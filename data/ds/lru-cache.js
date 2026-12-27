window.DSA_REGISTER_DS({
  "id": "lru-cache",
  "num": 60,
  "category": "F",
  "title": "LRU Cache",
  "shortDesc": "Bounded O(1) cache evicting the least recently used key via a doubly linked list paired with a hash map.",
  "intro": {
    "what": "An **LRU (Least Recently Used) Cache** is a fixed-capacity key-value store that provides **`O(1)` average time** for both `get` and `put`. When full, it evicts whichever key has gone unused for the longest time.",
    "howItWorks": "It combines two structures: a **doubly linked list** ordered from most recently used (front) to least recently used (back), and a **hash map** mapping each key directly to its list node pointer/iterator. Every `get` or `put` moves the accessed node to the front in `O(1)`. On overflow, the tail node is evicted and erased from the hash map.",
    "characteristics": [
      "**`O(1)` average time** for both `get(key)` and `put(key, value)`",
      "Doubly linked list tracks exact recency order with zero shifting",
      "Hash map eliminates linear list scans by storing direct node pointers/iterators",
      "Evicts strictly from the tail (the oldest untouched entry)",
      "Simple and cache-effective for workloads exhibiting **temporal locality**"
    ],
    "whenUsed": "Use an LRU Cache in OS page replacement, database buffer pools, DNS/CDN edge caches, and memoization layers whenever recently accessed items are likely to be requested again soon."
  },
  "algorithms": [
    {
      "name": "Get & Put with Doubly Linked List + Hash Map",
      "explanation": "Maintains sentinel `head` and `tail` nodes to eliminate null checks during unlinking and front-insertion. `get(key)` moves the node right after `head` and returns its value. `put(key, val)` updates existing nodes and moves them to front, or inserts a new node at front while evicting `tail->prev` if size exceeds `capacity`.",
      "pseudocode": "function get(key):\n    if key not in map: return -1\n    node = map[key]\n    moveToFront(node)\n    return node.val\n\nfunction put(key, val):\n    if key in map:\n        node = map[key]; node.val = val; moveToFront(node)\n    else:\n        if size == capacity:\n            evict tail.prev; remove from map\n        insert new node(key, val) at front; map[key] = node",
      "timeComplexity": "O(1) average per get/put",
      "spaceComplexity": "O(capacity)"
    },
    {
      "name": "STL list::splice LRU Cache",
      "explanation": "Replaces manual pointer rewiring with `std::list<pair<int,int>>` and `unordered_map<int, list::iterator>`. Because `list::splice` transfers an existing node to `begin()` in `O(1)` without allocating or invalidating iterators, the entire cache fits in under 25 lines of clean C++.",
      "pseudocode": "function get(key):\n    if key not in map: return -1\n    cache.splice(cache.begin(), cache, map[key])\n    return map[key]->second\n\nfunction put(key, val):\n    if key in map:\n        map[key]->second = val\n        cache.splice(cache.begin(), cache, map[key])\n        return\n    if cache.size() == capacity:\n        map.erase(cache.back().first)\n        cache.pop_back()\n    cache.push_front({key, val})\n    map[key] = cache.begin()",
      "timeComplexity": "O(1) average per get/put",
      "spaceComplexity": "O(capacity)"
    }
  ],
  "implementations": [
    {
      "name": "Get & Put with Doubly Linked List + Hash Map",
      "code": "#include <iostream>\n#include <unordered_map>\nusing namespace std;\n\nstruct Node {\n    int key, val;\n    Node* prev;\n    Node* next;\n    Node(int k, int v) : key(k), val(v), prev(nullptr), next(nullptr) {}\n};\n\nclass LRUCache {\n    int cap;\n    Node* head;\n    Node* tail;\n    unordered_map<int, Node*> mp;\n\n    void unlink(Node* node) {\n        node->prev->next = node->next;\n        node->next->prev = node->prev;\n    }\n\n    void addFront(Node* node) {\n        node->next = head->next;\n        node->prev = head;\n        head->next->prev = node;\n        head->next = node;\n    }\n\npublic:\n    LRUCache(int capacity) : cap(capacity) {\n        head = new Node(-1, -1);\n        tail = new Node(-1, -1);\n        head->next = tail;\n        tail->prev = head;\n    }\n\n    ~LRUCache() {\n        Node* cur = head;\n        while (cur) {\n            Node* nxt = cur->next;\n            delete cur;\n            cur = nxt;\n        }\n    }\n\n    int get(int key) {\n        unordered_map<int, Node*>::iterator it = mp.find(key);\n        if (it == mp.end()) return -1;\n        Node* node = it->second;\n        unlink(node);\n        addFront(node);\n        return node->val;\n    }\n\n    void put(int key, int val) {\n        unordered_map<int, Node*>::iterator it = mp.find(key);\n        if (it != mp.end()) {\n            Node* node = it->second;\n            node->val = val;\n            unlink(node);\n            addFront(node);\n            return;\n        }\n        if ((int)mp.size() == cap) {\n            Node* lru = tail->prev;\n            unlink(lru);\n            mp.erase(lru->key);\n            delete lru;\n        }\n        Node* node = new Node(key, val);\n        addFront(node);\n        mp[key] = node;\n    }\n};\n\nint main() {\n    LRUCache cache(2);\n    cache.put(1, 10);\n    cache.put(2, 20);\n    cout << \"get(1) = \" << cache.get(1) << endl;\n    cache.put(3, 30); // evicts key 2\n    cout << \"get(2) = \" << cache.get(2) << endl;\n    cache.put(4, 40); // evicts key 1\n    cout << \"get(1) = \" << cache.get(1) << endl;\n    cout << \"get(3) = \" << cache.get(3) << endl;\n    cout << \"get(4) = \" << cache.get(4) << endl;\n    return 0;\n}",
      "output": "get(1) = 10\nget(2) = -1\nget(1) = -1\nget(3) = 30\nget(4) = 40"
    },
    {
      "name": "STL list::splice LRU Cache",
      "code": "#include <iostream>\n#include <list>\n#include <unordered_map>\n#include <utility>\nusing namespace std;\n\nclass LRUCacheSTL {\n    int cap;\n    list<pair<int, int>> order;\n    unordered_map<int, list<pair<int, int>>::iterator> pos;\n\npublic:\n    LRUCacheSTL(int capacity) : cap(capacity) {}\n\n    int get(int key) {\n        unordered_map<int, list<pair<int, int>>::iterator>::iterator it = pos.find(key);\n        if (it == pos.end()) return -1;\n        order.splice(order.begin(), order, it->second);\n        return it->second->second;\n    }\n\n    void put(int key, int val) {\n        unordered_map<int, list<pair<int, int>>::iterator>::iterator it = pos.find(key);\n        if (it != pos.end()) {\n            it->second->second = val;\n            order.splice(order.begin(), order, it->second);\n            return;\n        }\n        if ((int)order.size() == cap) {\n            pos.erase(order.back().first);\n            order.pop_back();\n        }\n        order.push_front(make_pair(key, val));\n        pos[key] = order.begin();\n    }\n\n    void printOrder() const {\n        cout << \"MRU->LRU: \";\n        for (list<pair<int, int>>::const_iterator it = order.begin(); it != order.end(); ++it) {\n            cout << \"(\" << it->first << \":\" << it->second << \") \";\n        }\n        cout << endl;\n    }\n};\n\nint main() {\n    LRUCacheSTL cache(3);\n    cache.put(1, 100);\n    cache.put(2, 200);\n    cache.put(3, 300);\n    cache.printOrder();\n\n    cout << \"get(1) = \" << cache.get(1) << endl;\n    cache.printOrder();\n\n    cache.put(4, 400); // evicts key 2\n    cache.printOrder();\n    cout << \"get(2) = \" << cache.get(2) << endl;\n    return 0;\n}",
      "output": "MRU->LRU: (3:300) (2:200) (1:100) \nget(1) = 100\nMRU->LRU: (1:100) (3:300) (2:200) \nMRU->LRU: (4:400) (1:100) (3:300) \nget(2) = -1"
    }
  ],
  "problems": [
    {
      "name": "LRU Cache",
      "description": "Design a fixed-capacity cache supporting `get` and `put` in `O(1)` time with least-recently-used eviction.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/lru-cache/"
    },
    {
      "name": "LRU Cache",
      "description": "Implement the LRU eviction policy using a doubly linked list and hash map.",
      "difficulty": "Hard",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/lru-cache/1"
    },
    {
      "name": "LFU Cache",
      "description": "Natural follow-up extending recency eviction with access frequency counts.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/lfu-cache/"
    }
  ]
});
