window.DSA_REGISTER_DS({
  "id": "suffix-tree",
  "num": 59,
  "category": "F",
  "title": "Suffix Tree",
  "shortDesc": "Compressed trie of all suffixes constructed in linear O(n) time via Ukkonen's algorithm for optimal O(|P|) substring queries.",
  "parentRelationship": "Compressed (radix/Patricia) form of a **Trie** (#34) built over all suffixes of a string. Theoretical twin of **Suffix Array** (#58) — faster queries (`O(|P|)` vs `O(|P| log n)`) at higher memory cost.",
  "tags": [
    "Ukkonen",
    "O(n) Build",
    "Strings",
    "Compressed Trie",
    "O(|P|) Search"
  ],
  "intro": {
    "what": "A **Suffix Tree** is a compressed trie containing every suffix of a string `S$` (where `$` is a unique sentinel character not in the alphabet). Instead of storing characters individually, each edge stores an index interval `[start, end]` referencing the original text, keeping total nodes `≤ 2n`.",
    "purpose": "To construct a complete full-text index in **O(n)** time and answer substring existence and occurrence-count queries in **O(|P|)** time — completely independent of text length `n`.",
    "whyDeveloped": "Naive insertion of all `n` suffixes into a trie takes `O(n^2)` time and space. Esko Ukkonen (1995) created an online, linear-time construction algorithm using suffix links, edge compression, an active point, and a shared global leaf end pointer.",
    "problemSolved": "Achieves theoretically optimal linear build `O(n)` and optimal query `O(|P|)` for exact pattern matching, longest repeated substring, and longest common substring.",
    "whereUsed": [
      "Bioinformatics exact genome pattern matching (MUMmer)",
      "Computational linguistics & plagiarism analysis",
      "Theoretical stringology and fast generalized multi-string indexing"
    ],
    "whenToUse": [
      "You need guaranteed `O(n)` build and `O(|P|)` substring/occurrence queries",
      "Working with small alphabets where edge maps stay compact",
      "Solving complex string problems (palindromes, LCS across strings, repeat counts)"
    ],
    "whenToAvoid": [
      "Memory is tight (`10×–20×` text size vs `4×–8×` for Suffix Array)",
      "High cache locality matters (prefer Suffix Array + LCP)",
      "Text changes frequently (edits trigger an `O(n)` rebuild)"
    ]
  },
  "internalWorking": {
    "overview": "**Ukkonen's algorithm** builds the implicit suffix tree incrementally for prefixes `text[0..pos]`. Four tricks achieve `O(n)` time: (1) **Edge compression** (`[start, end]` index ranges), (2) **Global `leafEnd`** (all open leaves extend automatically in `O(1)` when `leafEnd = pos`), (3) **Active point** `(activeNode, activeEdge, activeLength)` remembering where the next extension begins, and (4) **Suffix links** jumping directly from suffix `xα` to `α` without restarting from the root.",
    "memoryLayout": "Pointer-based tree with at most `2n` nodes. Each node stores `(start, endVal, isLeaf, leafCount, suffixLink, next)` where `next` maps first edge character to child pointer.",
    "organization": "Appending the unique sentinel `$` ensures no suffix is a proper prefix of another, guaranteeing every suffix terminates at its own explicit leaf.",
    "accessMechanism": "Walk from `root` matching edge labels character by character against `pattern`. Reached node's precomputed `leafCount` immediately gives the exact occurrence count.",
    "properties": [
      "Total internal + leaf nodes is strictly bounded by `2n` for a string of length `n`",
      "Every leaf extends in `O(1)` per phase simply by incrementing `leafEnd`",
      "Rule 3 ('character already exists') acts as a showstopper ending the current phase immediately",
      "DFS post-order sums `leafCount` so `countOccurrences(P)` runs in strictly `O(|P|)`",
      "Unique sentinel `$` guarantees an **explicit** suffix tree"
    ],
    "allocation": "Heap nodes freed cleanly by post-order `destroy(root)`. Using a `bool isLeaf` flag referencing `leafEnd` eliminates heap-allocated `int*` end pointers.",
    "pointersRefs": "Each node holds child pointers (`std::map<char, Node*>`) and a non-owning `suffixLink` pointer.",
    "diagram": "Suffix Tree for \"banana$\":\n\n(root)\n  |-- \"$\"       (leaf)\n  |-- \"a\"       (occ=3)\n  |     |-- \"$\"   (leaf: \"a$\")\n  |     |-- \"na\"  (occ=2)\n  |           |-- \"$\"   (leaf: \"ana$\")\n  |           |-- \"na$\" (leaf: \"anana$\")\n  |-- \"banana$\" (leaf)\n  |-- \"na\"      (occ=2)\n        |-- \"$\"   (leaf: \"na$\")\n        |-- \"na$\" (leaf: \"nana$\")"
  },
  "crud": {
    "create": {
      "summary": "Build the complete explicit suffix tree in **O(n)** amortized time via Ukkonen's algorithm.",
      "details": [
        "Appends unique sentinel `$` and runs `extend(pos)` for `pos = 0..n`",
        "Handles Rule 2 (new leaf / edge split), Rule 3 (showstopper), suffix-link chaining (`lastNewNode`), and `walkDown`"
      ]
    },
    "read": {
      "summary": "Substring existence (`contains`) and occurrence counting (`countOccurrences`) both run in **O(|P|)**.",
      "details": [
        "`matchPattern` follows compressed edge labels without allocating substrings",
        "Returns `node->leafCount` immediately once `pattern` finishes matching"
      ]
    },
    "update": {
      "summary": "Modifying the indexed string rebuilds the suffix tree cleanly in `O(n)`.",
      "details": [
        "`replaceFirst(oldSub, newSub)` mutates `rawText` and invokes `rebuild()`"
      ]
    },
    "deleteOp": {
      "summary": "Removing a substring edits `rawText` and rebuilds the tree in `O(n)`.",
      "details": [
        "`deleteFirst(sub)` returns `false` if absent, else erases and calls `rebuild()`"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "SuffixTree st;",
        "state": "root only (\"$\")"
      },
      {
        "step": "2",
        "operation": "st.build(\"banana\")",
        "state": "Ukkonen O(n) builds compressed edges for \"banana$\""
      },
      {
        "step": "3",
        "operation": "contains(\"nan\"), countOccurrences(\"ana\")",
        "state": "nan: yes, occ(\"ana\")=2, occ(\"a\")=3"
      },
      {
        "step": "4",
        "operation": "replaceFirst(\"ana\", \"ona\")",
        "state": "rawText=\"bonana\", tree rebuilt in O(n)"
      },
      {
        "step": "5",
        "operation": "deleteFirst(\"na\")",
        "state": "rawText=\"bona\", tree rebuilt in O(n)"
      },
      {
        "step": "6",
        "operation": "displayEdges()",
        "state": "clean compressed edges for \"bona$\""
      }
    ],
    "specialCases": {
      "summary": "Ukkonen's algorithm is famously subtle — sentinel handling and active-point updates must stay exact.",
      "limitations": [
        {
          "title": "Sentinel collision",
          "explanation": "If the input string itself contains `'$'`, suffixes might stop at internal nodes instead of explicit leaves.",
          "workaround": "Pick a sentinel character guaranteed outside the input alphabet (or append an out-of-band token).",
          "complexity": "O(1)"
        },
        {
          "title": "High memory footprint",
          "explanation": "Each node carries a map/array of children plus suffix link (~10–20× input bytes).",
          "workaround": "Switch to a **Suffix Array** (#58) + LCP when indexing multi-megabyte texts.",
          "complexity": "O(n) large constant"
        },
        {
          "title": "Dynamic updates require rebuild",
          "explanation": "Ukkonen's is online for appends at the **end** of the text, not arbitrary interior edits.",
          "workaround": "Batch arbitrary edits/deletes and invoke `rebuild()` in `O(n)`.",
          "complexity": "O(n)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <map>\n#include <string>\n#include <vector>\n\nclass SuffixTree {\nprivate:\n    struct Node {\n        int start;\n        int endVal;     // valid when isLeaf == false\n        bool isLeaf;    // when true, effective end is outer `leafEnd`\n        int leafCount;  // number of real-suffix leaves in subtree\n        Node* suffixLink;\n        std::map<char, Node*> next;\n\n        Node(int s, int e, bool leaf, Node* link = nullptr)\n            : start(s), endVal(e), isLeaf(leaf), leafCount(0), suffixLink(link) {}\n    };\n\n    std::string rawText;\n    std::string text; // rawText + sentinel '$'\n    Node* root;\n    Node* activeNode;\n    Node* lastNewNode;\n    int activeEdge;\n    int activeLength;\n    int remaining;\n    int leafEnd;\n\n    void destroy(Node* node) {\n        if (!node) return;\n        for (auto it = node->next.begin(); it != node->next.end(); ++it) {\n            destroy(it->second);\n        }\n        delete node;\n    }\n\n    int edgeLength(const Node* node) const {\n        if (node == root) return 0;\n        int e = node->isLeaf ? leafEnd : node->endVal;\n        return e - node->start + 1;\n    }\n\n    bool walkDown(Node* curNode) {\n        int len = edgeLength(curNode);\n        if (activeLength >= len) {\n            activeEdge += len;\n            activeLength -= len;\n            activeNode = curNode;\n            return true;\n        }\n        return false;\n    }\n\n    // Ukkonen's phase `pos` (amortized O(1) per character -> O(n) total)\n    void extend(int pos) {\n        leafEnd = pos;\n        ++remaining;\n        lastNewNode = nullptr;\n\n        while (remaining > 0) {\n            if (activeLength == 0) {\n                activeEdge = pos;\n            }\n            char ch = text[activeEdge];\n            auto it = activeNode->next.find(ch);\n\n            if (it == activeNode->next.end()) {\n                // Rule 2: create a new leaf directly under activeNode\n                activeNode->next[ch] = new Node(pos, -1, true, root);\n                if (lastNewNode) {\n                    lastNewNode->suffixLink = activeNode;\n                    lastNewNode = nullptr;\n                }\n            } else {\n                Node* nextNode = it->second;\n                if (walkDown(nextNode)) {\n                    continue;\n                }\n                // Rule 3: character already exists on the edge (showstopper)\n                if (text[nextNode->start + activeLength] == text[pos]) {\n                    if (lastNewNode && activeNode != root) {\n                        lastNewNode->suffixLink = activeNode;\n                        lastNewNode = nullptr;\n                    }\n                    ++activeLength;\n                    break;\n                }\n                // Rule 2: split edge and attach a new internal node + new leaf\n                Node* split = new Node(nextNode->start, nextNode->start + activeLength - 1, false, root);\n                activeNode->next[ch] = split;\n\n                split->next[text[pos]] = new Node(pos, -1, true, root);\n                nextNode->start += activeLength;\n                split->next[text[nextNode->start]] = nextNode;\n\n                if (lastNewNode) {\n                    lastNewNode->suffixLink = split;\n                }\n                lastNewNode = split;\n            }\n\n            --remaining;\n            if (activeNode == root && activeLength > 0) {\n                --activeLength;\n                activeEdge = pos - remaining + 1;\n            } else if (activeNode != root) {\n                activeNode = activeNode->suffixLink;\n            }\n        }\n    }\n\n    int computeLeafCounts(Node* node) {\n        if (node->isLeaf) {\n            node->leafCount = 1;\n            return 1;\n        }\n        int sum = 0;\n        for (auto it = node->next.begin(); it != node->next.end(); ++it) {\n            sum += computeLeafCounts(it->second);\n        }\n        node->leafCount = sum;\n        return sum;\n    }\n\n    Node* matchPattern(const std::string& pattern) const {\n        if (pattern.empty()) return root;\n        Node* cur = root;\n        size_t p = 0;\n        while (p < pattern.size()) {\n            auto it = cur->next.find(pattern[p]);\n            if (it == cur->next.end()) return nullptr;\n            Node* child = it->second;\n            int e = child->isLeaf ? leafEnd : child->endVal;\n            int len = e - child->start + 1;\n            for (int k = 0; k < len && p < pattern.size(); ++k, ++p) {\n                if (text[child->start + k] != pattern[p]) {\n                    return nullptr;\n                }\n            }\n            cur = child;\n        }\n        return cur;\n    }\n\n    void printEdgesHelper(Node* node, int depth) const {\n        for (auto it = node->next.begin(); it != node->next.end(); ++it) {\n            Node* child = it->second;\n            int e = child->isLeaf ? leafEnd : child->endVal;\n            std::string label = text.substr(child->start, e - child->start + 1);\n            std::cout << std::string(depth * 2, ' ')\n                      << \"|-- \\\"\" << label << \"\\\"\";\n            if (child->isLeaf) {\n                std::cout << \" (leaf)\";\n            } else {\n                std::cout << \" (occ=\" << child->leafCount << \")\";\n            }\n            std::cout << \"\\n\";\n            printEdgesHelper(child, depth + 1);\n        }\n    }\n\n    void rebuild() {\n        destroy(root);\n        root = new Node(-1, -1, false, nullptr);\n        root->suffixLink = root;\n        activeNode = root;\n        lastNewNode = nullptr;\n        activeEdge = -1;\n        activeLength = 0;\n        remaining = 0;\n        leafEnd = -1;\n\n        text = rawText + \"$\"; // unique sentinel guarantees explicit leaf per suffix\n        for (int i = 0; i < static_cast<int>(text.size()); ++i) {\n            extend(i);\n        }\n        computeLeafCounts(root);\n    }\n\npublic:\n    SuffixTree() : root(nullptr), activeNode(nullptr), lastNewNode(nullptr),\n                   activeEdge(-1), activeLength(0), remaining(0), leafEnd(-1) {\n        rebuild();\n    }\n\n    explicit SuffixTree(const std::string& s)\n        : rawText(s), root(nullptr), activeNode(nullptr), lastNewNode(nullptr),\n          activeEdge(-1), activeLength(0), remaining(0), leafEnd(-1) {\n        rebuild();\n    }\n\n    ~SuffixTree() {\n        destroy(root);\n    }\n\n    SuffixTree(const SuffixTree&) = delete;\n    SuffixTree& operator=(const SuffixTree&) = delete;\n\n    // CREATE / REBUILD in O(n)\n    void build(const std::string& s) {\n        rawText = s;\n        rebuild();\n    }\n\n    // READ: substring existence in O(|P|)\n    bool contains(const std::string& pattern) const {\n        return matchPattern(pattern) != nullptr;\n    }\n\n    // READ: exact occurrence count in O(|P|)\n    int countOccurrences(const std::string& pattern) const {\n        if (pattern.empty()) return 0;\n        Node* node = matchPattern(pattern);\n        return node ? node->leafCount : 0;\n    }\n\n    // UPDATE: replace first occurrence and rebuild in O(n)\n    bool replaceFirst(const std::string& oldSub, const std::string& newSub) {\n        size_t pos = rawText.find(oldSub);\n        if (pos == std::string::npos) return false;\n        rawText.replace(pos, oldSub.size(), newSub);\n        rebuild();\n        return true;\n    }\n\n    // DELETE: remove first occurrence and rebuild in O(n)\n    bool deleteFirst(const std::string& sub) {\n        size_t pos = rawText.find(sub);\n        if (pos == std::string::npos) return false;\n        rawText.erase(pos, sub.size());\n        rebuild();\n        return true;\n    }\n\n    void displayEdges() const {\n        std::cout << \"SuffixTree(\\\"\" << rawText << \"$\\\"):\\n\";\n        printEdgesHelper(root, 0);\n    }\n};\n\nint main() {\n    SuffixTree st(\"banana\");\n    st.displayEdges();\n\n    std::cout << \"contains(\\\"nan\\\"): \" << (st.contains(\"nan\") ? \"yes\" : \"no\") << \"\\n\";\n    std::cout << \"contains(\\\"xyz\\\"): \" << (st.contains(\"xyz\") ? \"yes\" : \"no\") << \"\\n\";\n    std::cout << \"countOccurrences(\\\"ana\\\"): \" << st.countOccurrences(\"ana\") << \"\\n\";\n    std::cout << \"countOccurrences(\\\"a\\\"): \" << st.countOccurrences(\"a\") << \"\\n\";\n    std::cout << \"countOccurrences(\\\"na\\\"): \" << st.countOccurrences(\"na\") << \"\\n\";\n\n    // Update: \"banana\" -> \"bonana\"\n    st.replaceFirst(\"ana\", \"ona\");\n    std::cout << \"\\nAfter replaceFirst(\\\"ana\\\", \\\"ona\\\"):\\n\";\n    std::cout << \"contains(\\\"bona\\\"): \" << (st.contains(\"bona\") ? \"yes\" : \"no\") << \"\\n\";\n    std::cout << \"contains(\\\"bon\\\"): \" << (st.contains(\"bon\") ? \"yes\" : \"no\") << \"\\n\";\n    std::cout << \"countOccurrences(\\\"a\\\"): \" << st.countOccurrences(\"a\") << \"\\n\";\n\n    // Delete: \"bonana\" -> \"bona\"\n    st.deleteFirst(\"na\");\n    std::cout << \"\\nAfter deleteFirst(\\\"na\\\"):\\n\";\n    st.displayEdges();\n\n    return 0;\n}\n",
    "scratchOutput": "SuffixTree(\"banana$\"):\n|-- \"$\" (leaf)\n|-- \"a\" (occ=3)\n  |-- \"$\" (leaf)\n  |-- \"na\" (occ=2)\n    |-- \"$\" (leaf)\n    |-- \"na$\" (leaf)\n|-- \"banana$\" (leaf)\n|-- \"na\" (occ=2)\n  |-- \"$\" (leaf)\n  |-- \"na$\" (leaf)\ncontains(\"nan\"): yes\ncontains(\"xyz\"): no\ncountOccurrences(\"ana\"): 2\ncountOccurrences(\"a\"): 3\ncountOccurrences(\"na\"): 2\n\nAfter replaceFirst(\"ana\", \"ona\"):\ncontains(\"bona\"): yes\ncontains(\"bon\"): yes\ncountOccurrences(\"a\"): 2\n\nAfter deleteFirst(\"na\"):\nSuffixTree(\"bona$\"):\n|-- \"$\" (leaf)\n|-- \"a$\" (leaf)\n|-- \"bona$\" (leaf)\n|-- \"na$\" (leaf)\n|-- \"ona$\" (leaf)",
    "codeSections": [
      {
        "title": "Node (isLeaf + endVal)",
        "explanation": "Clean design where leaves read the shared `leafEnd` integer and internal nodes use `endVal` — zero dangling `int*` pointers."
      },
      {
        "title": "walkDown(curNode)",
        "explanation": "Implements the skip/count trick so `activeLength` never exceeds the current edge length."
      },
      {
        "title": "extend(pos)",
        "explanation": "Core Ukkonen phase handling Rule 2 (leaf & edge split), Rule 3 (showstopper break), suffix link wiring, and active point reset."
      },
      {
        "title": "computeLeafCounts & matchPattern",
        "explanation": "Post-order DFS caches exact occurrence counts per node so `countOccurrences(P)` answers in `O(|P|)`."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "C++17 STL does not include a Suffix Tree. In practice, C++ developers often prefer a **Suffix Array** (#58) unless `O(|P|)` worst-case queries are strictly required.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": []
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Ukkonen's algorithm with constant alphabet (`O(n log |Σ|)` with `std::map` transitions)."
      },
      {
        "op": "Insertion",
        "best": "O(1) amort",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Append-only extension is `O(1)` amortized; interior insert rebuilds in `O(n)`."
      },
      {
        "op": "Searching",
        "best": "O(|P|)",
        "avg": "O(|P|)",
        "worst": "O(|P|)",
        "space": "O(1)",
        "why": "Single top-down walk matching pattern characters (`O(|P| log |Σ|)` with `std::map`)."
      },
      {
        "op": "Access",
        "best": "O(|P|)",
        "avg": "O(|P|)",
        "worst": "O(|P|)",
        "space": "O(1)",
        "why": "No random access by index; access is by substring prefix."
      },
      {
        "op": "Updating",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Replacing text modifies suffixes and triggers an `O(n)` rebuild."
      },
      {
        "op": "Deletion",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Deleting a substring triggers an `O(n)` rebuild."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "DFS visits at most `2n` compressed nodes and edges."
      }
    ],
    "note": "With a fixed array `Node* next[256]` (or alphabet-sized array), Ukkonen's build is strictly **O(n)** and substring search is strictly **O(|P|)**. Using `std::map` saves memory and guarantees sorted edge printing at a tiny `log |Σ|` factor."
  },
  "practicalUses": {
    "realWorld": [
      "Bioinformatics maximal exact match (MEM) finding in MUMmer",
      "Suffix-tree document clustering and plagiarism detection",
      "Real-time streaming substring matchers"
    ],
    "programming": [
      "Exact `O(|P|)` substring existence and occurrence counting",
      "Longest repeated substring via deepest internal node",
      "Longest common substring of two or more strings (Generalized Suffix Tree)"
    ],
    "competitive": [
      "Usually replaced by Suffix Array / Suffix Automaton, but conceptually foundational"
    ],
    "interviews": [
      "Explaining how Ukkonen compresses `O(n^2)` suffix tries to `O(n)`",
      "Comparing Suffix Tree vs Suffix Array vs Trie",
      "Role of sentinel `$` and suffix links"
    ],
    "algorithms": [
      "Ukkonen's online suffix tree construction",
      "Generalized suffix trees for multi-string LCS",
      "Sublinear-time repeat & palindrome detection"
    ],
    "problems": [
      "Find the Longest Repeated Substring in `O(n)`",
      "Find the Longest Common Substring of two strings in `O(n + m)`",
      "Count distinct substrings in `O(n)` (sum of edge lengths)"
    ]
  }
});
