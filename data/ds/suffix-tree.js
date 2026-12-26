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
    "scratchCode": "#include <iostream>\n#include <string>\n#include <map>\nusing namespace std;\n\nstruct Node {\n    map<char, Node*> next;  // outgoing edges by first character\n    Node* link = nullptr;   // suffix link\n    int start = -1;\n    int end = -1;           // -1 means leaf (uses global leafEnd)\n};\n\nstring text;\nint leafEnd = -1;\nNode* root = new Node();\n\nint edgeLen(Node* node) {\n    int e = (node->end == -1) ? leafEnd : node->end;\n    return e - node->start + 1;\n}\n\n// Ukkonen's O(n) suffix tree construction\nvoid buildSuffixTree(string s) {\n    text = s;\n    root = new Node();\n    root->link = root;\n\n    Node* activeNode = root;\n    int activeEdge = -1;\n    int activeLen = 0;\n    int remaining = 0;\n\n    for (int pos = 0; pos < (int)text.size(); pos++) {\n        leafEnd = pos;\n        remaining++;\n        Node* lastNew = nullptr;\n\n        while (remaining > 0) {\n            if (activeLen == 0) activeEdge = pos;\n            char ch = text[activeEdge];\n\n            if (!activeNode->next.count(ch)) {\n                // Create a new leaf edge\n                Node* leaf = new Node();\n                leaf->start = pos;\n                leaf->end = -1;\n                activeNode->next[ch] = leaf;\n\n                if (lastNew) lastNew->link = activeNode;\n                lastNew = activeNode;\n            } else {\n                Node* nxt = activeNode->next[ch];\n                int len = edgeLen(nxt);\n                if (activeLen >= len) {\n                    activeEdge += len;\n                    activeLen -= len;\n                    activeNode = nxt;\n                    continue;\n                }\n                if (text[nxt->start + activeLen] == text[pos]) {\n                    if (lastNew && activeNode != root) lastNew->link = activeNode;\n                    activeLen++;\n                    break;  // rule 3: stop phase early\n                }\n\n                // Split edge and insert internal node + leaf\n                Node* split = new Node();\n                split->start = nxt->start;\n                split->end = nxt->start + activeLen - 1;\n                activeNode->next[ch] = split;\n\n                Node* leaf = new Node();\n                leaf->start = pos;\n                leaf->end = -1;\n                split->next[text[pos]] = leaf;\n\n                nxt->start += activeLen;\n                split->next[text[nxt->start]] = nxt;\n\n                if (lastNew) lastNew->link = split;\n                lastNew = split;\n            }\n\n            remaining--;\n            if (activeNode == root && activeLen > 0) {\n                activeLen--;\n                activeEdge = pos - remaining + 1;\n            } else if (activeNode != root) {\n                activeNode = activeNode->link ? activeNode->link : root;\n            }\n        }\n    }\n}\n\nbool contains(string pat) {\n    Node* cur = root;\n    int i = 0;\n    while (i < (int)pat.size()) {\n        if (!cur->next.count(pat[i])) return false;\n        Node* nxt = cur->next[pat[i]];\n        int e = (nxt->end == -1) ? leafEnd : nxt->end;\n        for (int j = nxt->start; j <= e && i < (int)pat.size(); j++, i++) {\n            if (text[j] != pat[i]) return false;\n        }\n        cur = nxt;\n    }\n    return true;\n}\n\nvoid printTree(Node* node, int depth) {\n    for (auto it = node->next.begin(); it != node->next.end(); ++it) {\n        Node* child = it->second;\n        int e = (child->end == -1) ? leafEnd : child->end;\n        for (int i = 0; i < depth; i++) cout << \"  \";\n        cout << \"|-- \\\"\" << text.substr(child->start, e - child->start + 1) << \"\\\"\";\n        if (child->end == -1) cout << \" (leaf)\";\n        cout << \"\\n\";\n        printTree(child, depth + 1);\n    }\n}\n\nint main() {\n    buildSuffixTree(\"banana$\");\n    cout << \"SuffixTree(\\\"banana$\\\"):\\n\";\n    printTree(root, 0);\n\n    cout << \"contains(\\\"nan\\\"): \" << (contains(\"nan\") ? \"yes\" : \"no\") << \"\\n\";\n    cout << \"contains(\\\"ana\\\"): \" << (contains(\"ana\") ? \"yes\" : \"no\") << \"\\n\";\n    cout << \"contains(\\\"xyz\\\"): \" << (contains(\"xyz\") ? \"yes\" : \"no\") << \"\\n\";\n    return 0;\n}",
    "scratchOutput": "SuffixTree(\"banana$\"):\n|-- \"$\" (leaf)\n|-- \"a\"\n  |-- \"$\" (leaf)\n  |-- \"na\"\n    |-- \"$\" (leaf)\n    |-- \"na$\" (leaf)\n|-- \"banana$\" (leaf)\n|-- \"na\"\n  |-- \"$\" (leaf)\n  |-- \"na$\" (leaf)\ncontains(\"nan\"): yes\ncontains(\"ana\"): yes\ncontains(\"xyz\"): no",
    "codeSections": [
      {
        "title": "struct Node (compressed edge)",
        "explanation": "Stores only `[start, end]` indices into `text` (with `end = -1` meaning global `leafEnd`) so total size stays `O(n)`."
      },
      {
        "title": "buildSuffixTree (Ukkonen)",
        "explanation": "Processes `text` left-to-right in `O(n)` using the active point (`activeNode`, `activeEdge`, `activeLen`) and suffix links."
      },
      {
        "title": "Edge split & Rule 3",
        "explanation": "Stops early when the next character already matches (Rule 3), or splits an edge and creates an internal node + leaf."
      },
      {
        "title": "contains(pat)",
        "explanation": "Walks matching edges character-by-character from `root` to test substring membership in `O(|pat|)`."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "C++17 STL does not include a Suffix Tree. In practice, C++ developers often prefer a **Suffix Array** (#58) unless `O(|P|)` worst-case queries are strictly required.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Check whether any pattern of length `m` is a substring of text length `n` in `O(m)` time, regardless of how huge `n` is.",
      "approach": [
        "Append a unique terminator `'$'` so every suffix ends at its own distinct leaf.",
        "Represent each edge as an index slice `(start, end)` into `text`; all open leaves share `leafEnd = pos`.",
        "Track the active point `(activeNode, activeEdge, activeLen)` and `remaining` suffixes waiting to be inserted.",
        "Follow `link` (suffix link) after each split/insertion so the whole tree builds in `O(n)`."
      ],
      "explanation": [
        {
          "line": "int e = (node->end == -1) ? leafEnd : node->end;",
          "note": "Trick #1 of Ukkonen's algorithm: advancing `leafEnd` extends all leaves in `O(1)`."
        },
        {
          "line": "if (text[nxt->start + activeLen] == text[pos]) { activeLen++; break; }",
          "note": "Rule 3 (showstopper): the suffix is already in the tree, so end the current phase immediately."
        },
        {
          "line": "split->start = nxt->start; split->end = nxt->start + activeLen - 1;",
          "note": "Breaks an existing edge into a shared prefix (`split`), a new leaf, and the shortened old child."
        },
        {
          "line": "activeNode = activeNode->link ? activeNode->link : root;",
          "note": "Jumps directly to the next shorter suffix instead of restarting from `root`."
        }
      ],
      "dryRun": [
        {
          "step": "insert \"ban\"",
          "detail": "Creates 3 leaf edges starting with `'b'`, `'a'`, `'n'` pointing to `leafEnd`."
        },
        {
          "step": "insert \"ana\"",
          "detail": "Rule 3 matches `'a'` and `'n'` implicitly, advancing `activeLen`."
        },
        {
          "step": "insert '$'",
          "detail": "Forces all pending suffixes to split cleanly into distinct leaves (`\"$\"`, `\"a\" -> ...`, `\"banana$\"`, `\"na\" -> ...`)."
        },
        {
          "step": "contains(\"nan\")",
          "detail": "Walks edge `\"na\"` then matches `'n'` inside `\"na$\"` -> `yes`."
        }
      ],
      "timeComplexity": "Build (Ukkonen): `O(n)` (with `O(log alphabet)` map lookup) | Substring Search: `O(m)` | Space: `O(n)`"
    }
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
