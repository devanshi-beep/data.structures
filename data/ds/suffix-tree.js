window.DSA_REGISTER_DS({
  "id": "suffix-tree",
  "num": 59,
  "category": "F",
  "title": "Suffix Tree",
  "shortDesc": "Compressed trie of all suffixes of a string built in O(n) time via Ukkonen's algorithm for O(m) substring search.",
  "intro": {
    "what": "A **Suffix Tree** is a compressed trie containing every suffix of a string `s` (usually terminated with a unique sentinel `$`). Single-child paths are merged into single edges labeled by index intervals `[start, end]` into the original string.",
    "howItWorks": "**Ukkonen's algorithm** constructs the tree online in `O(n)` time by extending one character at a time. It maintains an **active point** (`activeNode`, `activeEdge`, `activeLength`), a global leaf `end` pointer so all leaves extend in `O(1)`, and **suffix links** that jump directly from an internal node representing `xα` to the node representing `α`.",
    "characteristics": [
      "Linear **`O(n)` construction** via Ukkonen's algorithm",
      "Exact substring search takes **`O(m)` time**, independent of text length `n`",
      "Stores edge labels as `[start, *end]` index pairs, keeping total space strictly `O(n)`",
      "With a unique sentinel `$`, there are **exactly `n` leaves** — one per suffix",
      "Powers longest repeated substring, longest common substring, and suffix-array derivation in `O(n)`"
    ],
    "whenUsed": "Use a Suffix Tree when you need blazing-fast `O(m)` exact pattern matching or deep structural string queries (like bioinformatics motif search or longest common substring across texts). For tighter memory usage in practice, prefer a Suffix Array."
  },
  "algorithms": [
    {
      "name": "Ukkonen's Construction & Substring Search",
      "explanation": "Builds the implicit suffix tree incrementally phase by phase. Each phase increments global `leafEnd`, inserts remaining suffixes using the active point, splits edges when a mismatch occurs, and chains newly created internal nodes with suffix links. Search walks from root matching characters along edge slices in `O(m)`.",
      "pseudocode": "for pos = 0..n - 1:\n    leafEnd = pos; remaining++\n    while remaining > 0:\n        if activeLength == 0: activeEdge = pos\n        if no edge starting with s[activeEdge]:\n            create leaf edge [pos, leafEnd]\n            link lastNewNode if any\n        else:\n            walk down if activeLength >= edgeLen\n            if s[edgeStart + activeLength] == s[pos]:\n                activeLength++; break  // Rule 3\n            split edge, create internal + new leaf\n            link lastNewNode to internal node\n        remaining-- and advance active point via suffix link",
      "timeComplexity": "O(n) build, O(m) search",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Print Edges & Leaf Count",
      "explanation": "Runs a DFS over the finished Ukkonen tree (built with terminal `$`). Every edge prints its slice `s[node.start .. *node.end]` and depth, while counting nodes with no outgoing children verifies there is exactly one leaf per suffix of the terminated string.",
      "pseudocode": "function dfs(node, depth):\n    if node != root:\n        print slice s[node.start .. *node.end]\n    if node has no children:\n        return 1  // leaf\n    leaves = 0\n    for each child edge of node:\n        leaves += dfs(child, depth + 1)\n    return leaves",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(n)"
    }
  ],
  "implementations": [
    {
      "name": "Ukkonen's Construction & Substring Search",
      "code": "#include <iostream>\n#include <map>\n#include <string>\n#include <vector>\nusing namespace std;\n\nstruct Node {\n    map<char, Node*> next;\n    int start;\n    int* end;\n    Node* suffixLink;\n\n    Node(int s, int* e, Node* link = nullptr)\n        : start(s), end(e), suffixLink(link) {}\n};\n\nclass SuffixTree {\n    string text;\n    Node* root;\n    Node* activeNode;\n    int activeEdge;\n    int activeLength;\n    int remaining;\n    int leafEnd;\n    vector<Node*> allNodes;\n    vector<int*> allEnds;\n\n    Node* makeNode(int s, int* e) {\n        Node* node = new Node(s, e, root);\n        allNodes.push_back(node);\n        return node;\n    }\n\n    int edgeLength(Node* node) const {\n        return (*node->end) - node->start + 1;\n    }\n\n    bool walkDown(Node* cur) {\n        int len = edgeLength(cur);\n        if (activeLength >= len) {\n            activeEdge += len;\n            activeLength -= len;\n            activeNode = cur;\n            return true;\n        }\n        return false;\n    }\n\n    void extend(int pos) {\n        leafEnd = pos;\n        remaining++;\n        Node* lastNewNode = nullptr;\n\n        while (remaining > 0) {\n            if (activeLength == 0) activeEdge = pos;\n            char ch = text[activeEdge];\n\n            if (activeNode->next.find(ch) == activeNode->next.end()) {\n                activeNode->next[ch] = makeNode(pos, &leafEnd);\n                if (lastNewNode) {\n                    lastNewNode->suffixLink = activeNode;\n                    lastNewNode = nullptr;\n                }\n            } else {\n                Node* nxt = activeNode->next[ch];\n                if (walkDown(nxt)) continue;\n\n                if (text[nxt->start + activeLength] == text[pos]) {\n                    if (lastNewNode && activeNode != root) {\n                        lastNewNode->suffixLink = activeNode;\n                        lastNewNode = nullptr;\n                    }\n                    activeLength++;\n                    break;\n                }\n\n                int* splitEnd = new int(nxt->start + activeLength - 1);\n                allEnds.push_back(splitEnd);\n                Node* split = makeNode(nxt->start, splitEnd);\n                activeNode->next[ch] = split;\n\n                split->next[text[pos]] = makeNode(pos, &leafEnd);\n                nxt->start += activeLength;\n                split->next[text[nxt->start]] = nxt;\n\n                if (lastNewNode) {\n                    lastNewNode->suffixLink = split;\n                }\n                lastNewNode = split;\n            }\n\n            remaining--;\n            if (activeNode == root && activeLength > 0) {\n                activeLength--;\n                activeEdge = pos - remaining + 1;\n            } else if (activeNode != root) {\n                activeNode = activeNode->suffixLink;\n            }\n        }\n    }\n\npublic:\n    SuffixTree(const string& s)\n        : text(s + \"$\"), root(nullptr), activeNode(nullptr),\n          activeEdge(-1), activeLength(0), remaining(0), leafEnd(-1) {\n        int* rootEnd = new int(-1);\n        allEnds.push_back(rootEnd);\n        root = makeNode(-1, rootEnd);\n        activeNode = root;\n        for (int i = 0; i < (int)text.size(); i++) {\n            extend(i);\n        }\n    }\n\n    ~SuffixTree() {\n        for (int i = 0; i < (int)allNodes.size(); i++) delete allNodes[i];\n        for (int i = 0; i < (int)allEnds.size(); i++) delete allEnds[i];\n    }\n\n    bool contains(const string& pat) const {\n        Node* cur = root;\n        int i = 0;\n        int m = (int)pat.size();\n        while (i < m) {\n            map<char, Node*>::const_iterator it = cur->next.find(pat[i]);\n            if (it == cur->next.end()) return false;\n            Node* nxt = it->second;\n            int len = edgeLength(nxt);\n            for (int j = 0; j < len && i < m; j++, i++) {\n                if (text[nxt->start + j] != pat[i]) return false;\n            }\n            cur = nxt;\n        }\n        return true;\n    }\n};\n\nint main() {\n    SuffixTree st(\"banana\");\n    vector<string> queries = {\"ban\", \"ana\", \"nan\", \"nana\", \"apple\"};\n    for (int i = 0; i < (int)queries.size(); i++) {\n        cout << \"contains(\\\"\" << queries[i] << \"\\\") = \"\n             << (st.contains(queries[i]) ? \"true\" : \"false\") << endl;\n    }\n    return 0;\n}",
      "output": "contains(\"ban\") = true\ncontains(\"ana\") = true\ncontains(\"nan\") = true\ncontains(\"nana\") = true\ncontains(\"apple\") = false"
    },
    {
      "name": "Print Edges & Leaf Count",
      "code": "#include <iostream>\n#include <map>\n#include <string>\n#include <vector>\nusing namespace std;\n\nstruct Node {\n    map<char, Node*> next;\n    int start;\n    int* end;\n    Node* suffixLink;\n\n    Node(int s, int* e, Node* link = nullptr)\n        : start(s), end(e), suffixLink(link) {}\n};\n\nclass SuffixTree {\n    string text;\n    Node* root;\n    Node* activeNode;\n    int activeEdge;\n    int activeLength;\n    int remaining;\n    int leafEnd;\n    vector<Node*> allNodes;\n    vector<int*> allEnds;\n\n    Node* makeNode(int s, int* e) {\n        Node* node = new Node(s, e, root);\n        allNodes.push_back(node);\n        return node;\n    }\n\n    int edgeLength(Node* node) const {\n        return (*node->end) - node->start + 1;\n    }\n\n    bool walkDown(Node* cur) {\n        int len = edgeLength(cur);\n        if (activeLength >= len) {\n            activeEdge += len;\n            activeLength -= len;\n            activeNode = cur;\n            return true;\n        }\n        return false;\n    }\n\n    void extend(int pos) {\n        leafEnd = pos;\n        remaining++;\n        Node* lastNewNode = nullptr;\n\n        while (remaining > 0) {\n            if (activeLength == 0) activeEdge = pos;\n            char ch = text[activeEdge];\n\n            if (activeNode->next.find(ch) == activeNode->next.end()) {\n                activeNode->next[ch] = makeNode(pos, &leafEnd);\n                if (lastNewNode) {\n                    lastNewNode->suffixLink = activeNode;\n                    lastNewNode = nullptr;\n                }\n            } else {\n                Node* nxt = activeNode->next[ch];\n                if (walkDown(nxt)) continue;\n\n                if (text[nxt->start + activeLength] == text[pos]) {\n                    if (lastNewNode && activeNode != root) {\n                        lastNewNode->suffixLink = activeNode;\n                        lastNewNode = nullptr;\n                    }\n                    activeLength++;\n                    break;\n                }\n\n                int* splitEnd = new int(nxt->start + activeLength - 1);\n                allEnds.push_back(splitEnd);\n                Node* split = makeNode(nxt->start, splitEnd);\n                activeNode->next[ch] = split;\n\n                split->next[text[pos]] = makeNode(pos, &leafEnd);\n                nxt->start += activeLength;\n                split->next[text[nxt->start]] = nxt;\n\n                if (lastNewNode) lastNewNode->suffixLink = split;\n                lastNewNode = split;\n            }\n\n            remaining--;\n            if (activeNode == root && activeLength > 0) {\n                activeLength--;\n                activeEdge = pos - remaining + 1;\n            } else if (activeNode != root) {\n                activeNode = activeNode->suffixLink;\n            }\n        }\n    }\n\n    int printDfs(Node* node, int depth) const {\n        if (node != root) {\n            for (int i = 0; i < depth - 1; i++) cout << \"  \";\n            cout << \"|-- \" << text.substr(node->start, edgeLength(node)) << endl;\n        }\n        if (node->next.empty()) return 1;\n        int leaves = 0;\n        for (map<char, Node*>::const_iterator it = node->next.begin(); it != node->next.end(); ++it) {\n            leaves += printDfs(it->second, depth + 1);\n        }\n        return leaves;\n    }\n\npublic:\n    SuffixTree(const string& s)\n        : text(s + \"$\"), root(nullptr), activeNode(nullptr),\n          activeEdge(-1), activeLength(0), remaining(0), leafEnd(-1) {\n        int* rootEnd = new int(-1);\n        allEnds.push_back(rootEnd);\n        root = makeNode(-1, rootEnd);\n        activeNode = root;\n        for (int i = 0; i < (int)text.size(); i++) extend(i);\n    }\n\n    ~SuffixTree() {\n        for (int i = 0; i < (int)allNodes.size(); i++) delete allNodes[i];\n        for (int i = 0; i < (int)allEnds.size(); i++) delete allEnds[i];\n    }\n\n    void printEdgesAndLeaves() const {\n        cout << \"Suffix Tree edges for \\\"\" << text << \"\\\":\" << endl;\n        int leaves = printDfs(root, 0);\n        cout << \"Total leaves: \" << leaves << \" (string length with $: \" << text.size() << \")\" << endl;\n    }\n};\n\nint main() {\n    SuffixTree st(\"ababa\");\n    st.printEdgesAndLeaves();\n    return 0;\n}",
      "output": "Suffix Tree edges for \"ababa$\":\n|-- $\n|-- a\n  |-- $\n  |-- ba\n    |-- $\n    |-- ba$\n|-- ba\n  |-- $\n  |-- ba$\nTotal leaves: 6 (string length with $: 6)"
    }
  ],
  "problems": [
    {
      "name": "Longest Common Substring",
      "description": "Find the longest common substring of two strings; solvable in `O(n + m)` via a generalized Suffix Tree.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/longest-common-substring1452/1"
    },
    {
      "name": "Longest Duplicate Substring",
      "description": "Find the deepest internal node in the Suffix Tree to locate the longest repeated substring.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/longest-duplicate-substring/"
    },
    {
      "name": "Find the Index of the First Occurrence in a String",
      "description": "Classic pattern search solved in `O(m)` time by walking a Suffix Tree built on the haystack.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/"
    },
    {
      "name": "Count of Distinct Substrings",
      "description": "Sum all edge lengths of a Suffix Tree (excluding sentinel `$`) to count distinct substrings in `O(n)`.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/count-of-distinct-substrings/1"
    }
  ]
});
