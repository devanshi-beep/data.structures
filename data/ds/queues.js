window.DSA_REGISTER_DS({
  "id": "queues",
  "num": 11,
  "category": "A",
  "title": "Queues",
  "shortDesc": "A linear FIFO (First-In, First-Out) container where items enter at the rear and leave from the front.",
  "intro": {
    "what": "A **Queue** is a linear data structure following the **First-In, First-Out (FIFO)** rule: the element inserted earliest is always removed first, just like people waiting in a ticket line.",
    "howItWorks": "Items are added at the `rear` (`enqueue` / `push`) and removed from the `front` (`dequeue` / `pop`). A simple linear array queue advances `front` and `rear` indices forward (which can waste freed front slots unless made circular). C++ provides `std::queue` built on `std::deque` by default.",
    "characteristics": [
      "Strict FIFO ordering guarantees fair, arrival-order processing.",
      "`enqueue`, `dequeue`, `front`, and `empty` run in `O(1)` time.",
      "Linear array queues drift rightward and suffer false overflow (solved by Circular Queues #12).",
      "No random access to middle elements."
    ],
    "whenUsed": "Use queues for breadth-first search (BFS), level-order tree traversal, print/job spooling, message buffers, sliding-window arrival tracking, and rate limiting."
  },
  "algorithms": [
    {
      "name": "Array Queue (Enqueue/Dequeue)",
      "explanation": "Store elements in an array with `front = 0` and `rear = 0` (index of next free slot). `enqueue` writes `arr[rear++] = val` if `rear < CAP`. `dequeue` increments `front` if `front < rear`. Notice that freed slots before `front` cannot be reused without shifting or wrapping around.",
      "pseudocode": "enqueue(val):\n  if rear == CAP: overflow\n  arr[rear++] = val\n\ndequeue():\n  if front == rear: underflow\n  front = front + 1\n\npeekFront():\n  if front == rear: return error\n  return arr[front]",
      "timeComplexity": "O(1) per operation",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Level-Order Generation (Binary Numbers 1..N)",
      "explanation": "Start by pushing `\"1\"` into a queue. Repeat `n` times: pop the front string `s`, output it, and enqueue `s + \"0\"` and `s + \"1\"`. This performs a breadth-first traversal of the implicit binary tree of bit strings, producing `1` through `n` in exact numeric order.",
      "pseudocode": "generateBinary(n):\n  q = queue initialized with \"1\"\n  for i = 1 to n:\n    s = q.front(); q.pop()\n    print(s)\n    q.push(s + \"0\")\n    q.push(s + \"1\")",
      "timeComplexity": "O(n log n) total string work",
      "spaceComplexity": "O(n log n)"
    },
    {
      "name": "Queue Using Two Stacks",
      "explanation": "Keep an `inStack` for pushes and an `outStack` for pops. Enqueue simply pushes onto `inStack` in `O(1)`. On dequeue or front peek, if `outStack` is empty, pour all elements from `inStack` into `outStack`, reversing their order so the oldest item sits on top. Each element moves between stacks at most once.",
      "pseudocode": "push(x): inStack.push(x)\n\nshift():\n  if outStack.empty():\n    while !inStack.empty():\n      outStack.push(inStack.top())\n      inStack.pop()\n\npop():\n  shift()\n  val = outStack.top(); outStack.pop()\n  return val",
      "timeComplexity": "O(1) amortized per operation",
      "spaceComplexity": "O(n)"
    }
  ],
  "implementations": [
    {
      "name": "Array Queue (Enqueue/Dequeue)",
      "code": "#include <iostream>\nusing namespace std;\n\nclass LinearQueue {\n    static const int CAP = 5;\n    int arr[CAP];\n    int frontIdx = 0;\n    int rearIdx = 0;\npublic:\n    bool empty() const { return frontIdx == rearIdx; }\n    bool full() const { return rearIdx == CAP; }\n\n    void enqueue(int val) {\n        if (full()) { cout << \"Queue full\\n\"; return; }\n        arr[rearIdx++] = val;\n    }\n\n    void dequeue() {\n        if (empty()) { cout << \"Queue empty\\n\"; return; }\n        ++frontIdx;\n    }\n\n    int front() const { return empty() ? -1 : arr[frontIdx]; }\n};\n\nint main() {\n    LinearQueue q;\n    q.enqueue(10);\n    q.enqueue(20);\n    q.enqueue(30);\n    cout << \"Front: \" << q.front() << \"\\n\";\n    q.dequeue();\n    cout << \"After dequeue, front: \" << q.front() << \"\\n\";\n    cout << \"Remaining: \";\n    while (!q.empty()) {\n        cout << q.front() << \" \";\n        q.dequeue();\n    }\n    cout << \"\\n\";\n    return 0;\n}",
      "output": "Front: 10\nAfter dequeue, front: 20\nRemaining: 20 30 "
    },
    {
      "name": "Level-Order Generation (Binary Numbers 1..N)",
      "code": "#include <iostream>\n#include <queue>\n#include <string>\nusing namespace std;\n\nvoid generateBinary(int n) {\n    queue<string> q;\n    q.push(\"1\");\n    for (int i = 1; i <= n; ++i) {\n        string cur = q.front();\n        q.pop();\n        cout << cur << (i == n ? \"\\n\" : \" \");\n        q.push(cur + \"0\");\n        q.push(cur + \"1\");\n    }\n}\n\nint main() {\n    int n = 8;\n    cout << \"Binary 1..\" << n << \": \";\n    generateBinary(n);\n    return 0;\n}",
      "output": "Binary 1..8: 1 10 11 100 101 110 111 1000"
    },
    {
      "name": "Queue Using Two Stacks",
      "code": "#include <iostream>\n#include <stack>\nusing namespace std;\n\nclass TwoStackQueue {\n    stack<int> inSt, outSt;\n\n    void shift() {\n        if (outSt.empty()) {\n            while (!inSt.empty()) {\n                outSt.push(inSt.top());\n                inSt.pop();\n            }\n        }\n    }\npublic:\n    void push(int x) { inSt.push(x); }\n\n    int pop() {\n        shift();\n        int val = outSt.top();\n        outSt.pop();\n        return val;\n    }\n\n    int front() {\n        shift();\n        return outSt.top();\n    }\n\n    bool empty() const { return inSt.empty() && outSt.empty(); }\n};\n\nint main() {\n    TwoStackQueue q;\n    q.push(1);\n    q.push(2);\n    cout << \"Pop: \" << q.pop() << \"\\n\";\n    q.push(3);\n    q.push(4);\n    cout << \"Remaining: \";\n    while (!q.empty()) cout << q.pop() << \" \";\n    cout << \"\\n\";\n    return 0;\n}",
      "output": "Pop: 1\nRemaining: 2 3 4 "
    }
  ],
  "problems": [
    {
      "name": "Implement Queue using Stacks",
      "description": "Implement a FIFO queue supporting `push`, `pop`, `peek`, and `empty` using only two LIFO stacks.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/implement-queue-using-stacks/"
    },
    {
      "name": "Number of Recent Calls",
      "description": "Count how many requests occurred in the last 3000 ms by evicting expired timestamps from a queue.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/number-of-recent-calls/"
    },
    {
      "name": "Generate Binary Numbers",
      "description": "Generate binary string representations of all integers from `1` to `n` using a BFS queue.",
      "difficulty": "Easy",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/generate-binary-numbers-1587115620/1"
    },
    {
      "name": "Time Needed to Buy Tickets",
      "description": "Compute how many seconds it takes person `k` to buy all their tickets in a FIFO ticket line.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/time-needed-to-buy-tickets/"
    }
  ]
});
