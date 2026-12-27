window.DSA_REGISTER_DS({
  "id": "circular-queues",
  "num": 12,
  "category": "A",
  "title": "Circular Queues",
  "shortDesc": "A fixed-size FIFO queue that wraps indices around using modulo arithmetic to reuse freed slots.",
  "intro": {
    "what": "A **Circular Queue** (or **ring buffer**) is a fixed-capacity FIFO queue implemented over an array whose end wraps logically back to index `0` using modulo arithmetic (`(i + 1) % CAP`).",
    "howItWorks": "Unlike a linear array queue that runs out of space even after dequeues free the front, a circular queue advances both `front` and `rear` modulo `CAP`. Tracking `count` (or keeping one slot empty) unambiguously separates full from empty states—no element shifting or heap allocation is ever needed.",
    "characteristics": [
      "Reuses every vacated slot in `O(1)` with zero element shifting.",
      "Fixed, predictable memory footprint and excellent CPU cache locality.",
      "Modulo wrap-around avoids false overflow of linear array queues.",
      "Full vs. empty ambiguity is resolved cleanly with a `count` variable or one sentinel slot."
    ],
    "whenUsed": "Use circular queues for audio/video streaming buffers, network packet rings, producer-consumer pipelines, embedded systems with bounded memory, and round-robin CPU task schedulers."
  },
  "algorithms": [
    {
      "name": "Ring Buffer Enqueue/Dequeue",
      "explanation": "Keep `front = 0`, `rear = 0`, and `count = 0`. On `enqueue(val)`, reject if `count == CAP`; otherwise store `arr[rear] = val`, advance `rear = (rear + 1) % CAP`, and increment `count`. On `dequeue`, reject if `count == 0`; otherwise advance `front = (front + 1) % CAP` and decrement `count`.",
      "pseudocode": "enqueue(val):\n  if count == CAP: return false\n  arr[rear] = val\n  rear = (rear + 1) % CAP\n  count = count + 1\n  return true\n\ndequeue():\n  if count == 0: return false\n  front = (front + 1) % CAP\n  count = count - 1\n  return true",
      "timeComplexity": "O(1) per operation",
      "spaceComplexity": "O(CAP)"
    },
    {
      "name": "Wrap-Around Full/Empty Detection",
      "explanation": "Without a `count` variable, `front == rear` means both empty and full. The classic sentinel-slot trick allocates `N + 1` slots for capacity `N`: the buffer is **empty** when `front == rear`, and **full** when `(rear + 1) % (N + 1) == front`.",
      "pseudocode": "isEmpty(): return front == rear\nisFull():  return (rear + 1) % SIZE == front\n\nsize():    return (rear - front + SIZE) % SIZE",
      "timeComplexity": "O(1)",
      "spaceComplexity": "O(N + 1)"
    },
    {
      "name": "Round-Robin Task Scheduler",
      "explanation": "Enqueue all ready tasks with their remaining execution times. Pop the front task and run it for `slice = min(quantum, task.remaining)`. Advance the clock by `slice`. If work remains, re-enqueue the task at the back; otherwise record its completion time.",
      "pseudocode": "roundRobin(tasks, quantum):\n  time = 0, q = circular queue of tasks\n  while !q.empty():\n    t = q.dequeue()\n    run = min(quantum, t.rem)\n    t.rem -= run; time += run\n    if t.rem > 0: q.enqueue(t)\n    else: print(t.name, \"done at\", time)",
      "timeComplexity": "O(totalTime / quantum)",
      "spaceComplexity": "O(n)"
    }
  ],
  "implementations": [
    {
      "name": "Ring Buffer Enqueue/Dequeue",
      "code": "#include <iostream>\nusing namespace std;\n\nclass RingBuffer {\n    static const int CAP = 4;\n    int arr[CAP];\n    int frontIdx = 0, rearIdx = 0, count = 0;\npublic:\n    bool enqueue(int val) {\n        if (count == CAP) return false;\n        arr[rearIdx] = val;\n        rearIdx = (rearIdx + 1) % CAP;\n        ++count;\n        return true;\n    }\n\n    bool dequeue(int& out) {\n        if (count == 0) return false;\n        out = arr[frontIdx];\n        frontIdx = (frontIdx + 1) % CAP;\n        --count;\n        return true;\n    }\n\n    bool empty() const { return count == 0; }\n};\n\nint main() {\n    RingBuffer rb;\n    rb.enqueue(10); rb.enqueue(20); rb.enqueue(30); rb.enqueue(40);\n    cout << \"Enqueue 50 when full: \" << (rb.enqueue(50) ? \"ok\" : \"full\") << \"\\n\";\n    int x = 0;\n    rb.dequeue(x); cout << \"Dequeued: \" << x << \"\\n\";\n    rb.enqueue(50);\n    cout << \"Remaining in order: \";\n    while (rb.dequeue(x)) cout << x << \" \";\n    cout << \"\\n\";\n    return 0;\n}",
      "output": "Enqueue 50 when full: full\nDequeued: 10\nRemaining in order: 20 30 40 50 "
    },
    {
      "name": "Wrap-Around Full/Empty Detection",
      "code": "#include <iostream>\nusing namespace std;\n\nclass SentinelCircularQueue {\n    static const int USABLE = 3;\n    static const int SIZE = USABLE + 1;\n    int arr[SIZE];\n    int frontIdx = 0, rearIdx = 0;\npublic:\n    bool empty() const { return frontIdx == rearIdx; }\n    bool full() const { return (rearIdx + 1) % SIZE == frontIdx; }\n    int size() const { return (rearIdx - frontIdx + SIZE) % SIZE; }\n\n    bool push(int val) {\n        if (full()) return false;\n        arr[rearIdx] = val;\n        rearIdx = (rearIdx + 1) % SIZE;\n        return true;\n    }\n\n    bool pop() {\n        if (empty()) return false;\n        frontIdx = (frontIdx + 1) % SIZE;\n        return true;\n    }\n};\n\nint main() {\n    SentinelCircularQueue q;\n    cout << \"Start empty=\" << q.empty() << \" full=\" << q.full() << \"\\n\";\n    q.push(1); q.push(2); q.push(3);\n    cout << \"After 3 pushes: size=\" << q.size() << \" full=\" << q.full() << \"\\n\";\n    q.pop(); q.push(4);\n    cout << \"After pop+wrap push: size=\" << q.size() << \" full=\" << q.full() << \"\\n\";\n    q.pop(); q.pop(); q.pop();\n    cout << \"After draining: size=\" << q.size() << \" empty=\" << q.empty() << \"\\n\";\n    return 0;\n}",
      "output": "Start empty=1 full=0\nAfter 3 pushes: size=3 full=1\nAfter pop+wrap push: size=3 full=1\nAfter draining: size=0 empty=1"
    },
    {
      "name": "Round-Robin Task Scheduler",
      "code": "#include <algorithm>\n#include <iostream>\nusing namespace std;\n\nstruct Task {\n    const char* name;\n    int rem;\n};\n\nint main() {\n    const int CAP = 8;\n    Task ring[CAP];\n    int head = 0, tail = 0, cnt = 0;\n    auto push = [&](Task t) { ring[tail] = t; tail = (tail + 1) % CAP; ++cnt; };\n    auto pop = [&]() { Task t = ring[head]; head = (head + 1) % CAP; --cnt; return t; };\n\n    push({\"P1\", 5});\n    push({\"P2\", 3});\n    push({\"P3\", 6});\n\n    int quantum = 2, time = 0;\n    while (cnt > 0) {\n        Task t = pop();\n        int run = min(quantum, t.rem);\n        t.rem -= run;\n        time += run;\n        cout << t.name << \" ran \" << run << \"s (t=\" << time << \")\";\n        if (t.rem > 0) {\n            push(t);\n            cout << \", rem=\" << t.rem << \"\\n\";\n        } else {\n            cout << \" [done]\\n\";\n        }\n    }\n    return 0;\n}",
      "output": "P1 ran 2s (t=2), rem=3\nP2 ran 2s (t=4), rem=1\nP3 ran 2s (t=6), rem=4\nP1 ran 2s (t=8), rem=1\nP2 ran 1s (t=9) [done]\nP3 ran 2s (t=11), rem=2\nP1 ran 1s (t=12) [done]\nP3 ran 2s (t=14) [done]"
    }
  ],
  "problems": [
    {
      "name": "Design Circular Queue",
      "description": "Implement a fixed-size circular queue supporting `enQueue`, `deQueue`, `Front`, `Rear`, `isEmpty`, and `isFull`.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/design-circular-queue/"
    },
    {
      "name": "Number of Students Unable to Eat Lunch",
      "description": "Rotate students from front to back of a queue until no one wants the top sandwich.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/number-of-students-unable-to-eat-lunch/"
    },
    {
      "name": "Find the Winner of the Circular Game",
      "description": "Eliminate every `k`-th player in a rotating circle by cycling elements through a queue.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/find-the-winner-of-the-circular-game/"
    },
    {
      "name": "Gas Station",
      "description": "Find a starting station on a circular route that lets you complete one full wrap-around trip.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/gas-station/"
    }
  ]
});
