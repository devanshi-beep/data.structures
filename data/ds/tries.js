window.DSA_REGISTER_DS({
  "id": "tries",
  "num": 34,
  "category": "C",
  "title": "Tries (Prefix Trees)",
  "shortDesc": "A multi-way tree that stores strings character-by-character along root-to-node paths, enabling O(L) word lookup, prefix matching, autocomplete, and prefix counting.",
  "parentRelationship": "Generalized multi-way (26-ary for lowercase English) retrieval tree. Distinct from Binary Search Trees because keys are *decomposed by character* rather than compared holistically at each node.",
  "tags": [
    "Trees",
    "Strings",
    "Prefix",
    "Autocomplete",
    "O(L)"
  ],
  "intro": {
    "what": "A **Trie** (pronounced *try*, from *re**trie**val*), also called a **Prefix Tree**, is a rooted multi-way tree where each edge represents a single character. Every node along a path corresponds to a common prefix, and nodes marked `isEnd = true` represent complete words.",
    "purpose": "To search, insert, delete, and prefix-match strings in time proportional strictly to **word length `L`**, independent of the total number of words `N` stored in the dictionary.",
    "whyDeveloped": "Hash tables answer exact-word queries in `O(L)` but cannot efficiently enumerate all words starting with a prefix like `\"th\"` without scanning the entire dictionary. Tries share common prefixes structurally so prefix operations touch only the matching subtree.",
    "problemSolved": "Delivers instant autocomplete suggestions, spell checking, longest-prefix routing (IP tables), and prefix frequency counts without `O(N)` full-dictionary scans.",
    "whereUsed": [
      "Search-engine autocomplete and IDE code completion",
      "IP routing tables (longest prefix match via bitwise/binary tries)",
      "Spell checkers and dictionary engines",
      "XOR maximum subarray/pair queries (0/1 bitwise tries)"
    ],
    "whenToUse": [
      "Frequent prefix queries (`startsWith`, `autocomplete`, `countWithPrefix`)",
      "Many words share overlapping prefixes",
      "Lexicographically sorted enumeration of strings is helpful"
    ],
    "whenToAvoid": [
      "Only exact-key lookup is needed (`std::unordered_set` uses far less memory)",
      "Strings are very long with almost no shared prefixes (high pointer bloat)",
      "Huge alphabets like full Unicode (switch `children[26]` to a hash map or radix tree)"
    ]
  },
  "internalWorking": {
    "overview": "Each `TrieNode` holds a fixed array of 26 child pointers (`'a'` through `'z'`), an `isEnd` flag marking complete words, and a `prefixCount` tracking how many stored words pass through that node. Walking character-by-character from `root` requires zero string hashing or binary comparisons.",
    "memoryLayout": "Non-contiguous heap nodes. On 64-bit systems, `TrieNode` holds `26 * 8 = 208` bytes of child pointers plus `isEnd` and `prefixCount` (~216 bytes per node). That high memory footprint is the primary trade-off for `O(L)` direct array indexing.",
    "organization": "Index `c - 'a'` selects the child edge for character `c`. All words sharing prefix `p` pass through the exact same node for `p`, making `prefixCount` an `O(L)` exact count.",
    "accessMechanism": "Direct array indexing per character: `curr = curr->children[ch - 'a']`. Lookup finishes in at most `L` pointer hops.",
    "properties": [
      "**Time depends on word length `L`, not dictionary size `N`.**",
      "**Prefix sharing:** `\"thirty\"` and `\"there\"` share the `t -> h` nodes.",
      "**Natural alphabetical order:** Preorder traversal iterating `i = 0..25` outputs words in lexicographical order automatically.",
      "**Safe pruning deletion:** Recursive postorder unwind frees leaf nodes only when `!isEnd && !hasChildren(node)`.",
      "**Note on numeric keys:** Swap `children[26]` for `children[10]` (digits `'0'..'9'`) or `std::unordered_map<char, TrieNode*>` to store numeric strings like `\"10\"..\"50\"` directly."
    ],
    "allocation": "Each `TrieNode` is heap-allocated via `createNode()` (tracking `liveNodes`) and freed either during pruning `remove()` or inside `~Trie()`.",
    "pointersRefs": "`root` represents the empty prefix `\"\"` and is never deleted until the destructor runs. Deleting a word decrements `prefixCount` along the path and sets pruned child pointers back to `nullptr` to prevent dangling pointers.",
    "diagram": "Words: {ten, twenty, thirty, there}\n\n         (root, pc=4)\n              |\n             't' (pc=4)\n        /     |      \\\n     'e'     'h'     'w'\n      |      / \\      |\n    'n'*   'e' 'i'   'e'\n           |   |      |\n          'r' 'r'    'n'\n           |   |      |\n          'e'*'t'    't'\n               |      |\n              'y'*   'y'*\n\n'*' indicates isEnd = true\nNote: deleting \"there\" frees 'e','r','e' but KEEPS 't'->'h' for \"thirty\"!"
  },
  "crud": {
    "create": {
      "summary": "Validate characters (`'a'..'z'`), reject duplicates, then walk from `root` allocating missing `TrieNode`s and incrementing `prefixCount` along the path.",
      "details": [
        "Checking `search(word)` first ensures `prefixCount` stays accurate and duplicates never double-count.",
        "Marks `curr->isEnd = true` at the final character."
      ]
    },
    "read": {
      "summary": "Walk `L` steps via `children[ch - 'a']` for `search()` (`O(L)`), `startsWith()` (`O(L)`), `countWithPrefix()` (`O(L)`), and DFS `autocomplete()` (`O(L + total output chars)`).",
      "details": [
        "`search(\"thirt\")` returns `false` even though the path exists because `isEnd == false`.",
        "`autocomplete()` traverses child indices `0..25`, producing sorted suggestions automatically."
      ]
    },
    "update": {
      "summary": "Validate `oldWord` exists and `newWord` is valid and absent, then execute `remove(oldWord)` followed by `insert(newWord)`.",
      "details": [
        "Characters in a Trie cannot be overwritten in place because they are encoded by edge indices and shared with sibling words."
      ]
    },
    "deleteOp": {
      "summary": "Recursive postorder pruning delete: decrements `prefixCount`, clears `isEnd`, and frees nodes bottom-up only when they are not the root, not word-ends, and have zero children.",
      "details": [
        "Shared prefix nodes remain intact for sibling words (deleting `\"there\"` preserves `t -> h` for `\"thirtyfive\"`).",
        "`liveNodes` counter verifies that unused branches are reclaimed immediately with zero memory leaks."
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initial empty Trie",
        "state": "root only (liveNodes=1, words=0)"
      },
      {
        "step": "2",
        "operation": "Insert words for 10..50: \"ten\", \"twenty\", \"thirty\", \"forty\", \"fifty\", plus \"there\"",
        "state": "words=6; 't' node has prefixCount=4 (ten, twenty, thirty, there)"
      },
      {
        "step": "3",
        "operation": "search(\"thirty\"), search(\"thirt\"), startsWith(\"th\"), autocomplete(\"t\")",
        "state": "thirty=Found, thirt=Not Found, startsWith(\"th\")=true (count=2), autocomplete(\"t\")=[ten, there, thirty, twenty]"
      },
      {
        "step": "4",
        "operation": "update(\"thirty\", \"thirtyfive\")",
        "state": "delete(\"thirty\") + insert(\"thirtyfive\") -> words=[fifty, forty, ten, there, thirtyfive, twenty]"
      },
      {
        "step": "5",
        "operation": "remove(\"twenty\") [pruning]",
        "state": "frees unused 'w','e','n','t','y' (5 nodes reclaimed!); keeps 't' for ten/there/thirtyfive"
      },
      {
        "step": "6",
        "operation": "Final state (after removing \"there\")",
        "state": "words=[fifty, forty, ten, thirtyfive], zero leaks, root intact"
      }
    ],
    "specialCases": {
      "summary": "Standard 26-way Tries are blazingly fast for lowercase ASCII words, but watch memory usage and character sets.",
      "limitations": [
        {
          "title": "High Memory Overhead (26 Pointers / Node)",
          "explanation": "Each `TrieNode` allocates 208 bytes of pointers even if only 1 child is used.",
          "workaround": "Use a **Compressed Trie (Radix / Patricia Tree)** to merge single-child chains, or use `std::unordered_map<char, TrieNode*>` for sparse alphabets.",
          "complexity": "O(total chars * alphabet)"
        },
        {
          "title": "Numeric / Mixed-Character Keys",
          "explanation": "A `children[26]` array accepts only lowercase letters `'a'..'z'` and rejects digits or uppercase characters.",
          "workaround": "Map keys to words (`10->\"ten\"`), use `children[10]` for digits `'0'..'9'`, or use a hash map per node for arbitrary ASCII/Unicode.",
          "complexity": "O(L) expected"
        },
        {
          "title": "Memory Leaks on Naive Deletion",
          "explanation": "Merely flipping `isEnd = false` (lazy delete) leaves dead chains occupying RAM forever.",
          "workaround": "Use recursive postorder pruning (`removeRec`) that deletes unreferenced nodes and nulls parent pointers.",
          "complexity": "O(L)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <string>\nusing namespace std;\n\nstruct Node {\n    Node* child[26];\n    bool isEnd;\n};\n\nNode* newNode() {\n    Node* temp = new Node;\n    temp->isEnd = false;\n    for (int i = 0; i < 26; i++) temp->child[i] = nullptr;\n    return temp;\n}\n\nbool hasChild(Node* root) {\n    for (int i = 0; i < 26; i++) {\n        if (root->child[i] != nullptr) return true;\n    }\n    return false;\n}\n\nvoid insertWord(Node* root, string word) {\n    Node* cur = root;\n    for (int i = 0; i < (int)word.length(); i++) {\n        int idx = word[i] - 'a';\n        if (cur->child[idx] == nullptr) cur->child[idx] = newNode();\n        cur = cur->child[idx];\n    }\n    cur->isEnd = true;\n}\n\nbool searchWord(Node* root, string word) {\n    Node* cur = root;\n    for (int i = 0; i < (int)word.length(); i++) {\n        int idx = word[i] - 'a';\n        if (cur->child[idx] == nullptr) return false;\n        cur = cur->child[idx];\n    }\n    return cur->isEnd;\n}\n\nbool startsWith(Node* root, string prefix) {\n    Node* cur = root;\n    for (int i = 0; i < (int)prefix.length(); i++) {\n        int idx = prefix[i] - 'a';\n        if (cur->child[idx] == nullptr) return false;\n        cur = cur->child[idx];\n    }\n    return true;\n}\n\nbool deleteWord(Node* root, string word, int depth) {\n    if (root == nullptr) return false;\n    if (depth == (int)word.length()) {\n        if (!root->isEnd) return false;\n        root->isEnd = false;\n        return !hasChild(root);\n    }\n    int idx = word[depth] - 'a';\n    if (deleteWord(root->child[idx], word, depth + 1)) {\n        delete root->child[idx];\n        root->child[idx] = nullptr;\n        return !root->isEnd && !hasChild(root);\n    }\n    return false;\n}\n\nvoid display(Node* root, string word) {\n    if (root->isEnd) cout << word << \" \";\n    for (int i = 0; i < 26; i++) {\n        if (root->child[i] != nullptr) {\n            char ch = 'a' + i;\n            display(root->child[i], word + ch);\n        }\n    }\n}\n\nint main() {\n    Node* root = newNode();\n    insertWord(root, \"cat\");\n    insertWord(root, \"car\");\n    insertWord(root, \"cart\");\n    insertWord(root, \"dog\");\n\n    cout << \"Words: \"; display(root, \"\"); cout << endl;\n    cout << \"Search car: \" << (searchWord(root, \"car\") ? \"Found\" : \"Not Found\") << endl;\n    cout << \"Search cap: \" << (searchWord(root, \"cap\") ? \"Found\" : \"Not Found\") << endl;\n    cout << \"StartsWith ca: \" << (startsWith(root, \"ca\") ? \"Yes\" : \"No\") << endl;\n\n    deleteWord(root, \"cart\", 0);\n    cout << \"After delete cart: \"; display(root, \"\"); cout << endl;\n    cout << \"Search car still: \" << (searchWord(root, \"car\") ? \"Found\" : \"Not Found\") << endl;\n    return 0;\n}\n",
    "scratchOutput": "Words: car cart cat dog \nSearch car: Found\nSearch cap: Not Found\nStartsWith ca: Yes\nAfter delete cart: car cat dog \nSearch car still: Found\n",
    "codeSections": [
      {
        "title": "Trie Node Structure",
        "explanation": "Each `Node` stores 26 child pointers (`'a'` to `'z'`) and an `isEnd` flag to mark complete words."
      },
      {
        "title": "Insert, Search & Prefix Check",
        "explanation": "`word[i] - 'a'` maps each lowercase letter to an index `0..25`. `searchWord()` checks `isEnd`, while `startsWith()` only needs the path to exist."
      },
      {
        "title": "Recursive Delete",
        "explanation": "`deleteWord()` unmarks `isEnd` at the final letter and frees child nodes going back up only if they are unused."
      },
      {
        "title": "Display (DFS)",
        "explanation": "`display()` walks children in alphabetical order (`0..25`), printing every stored word in sorted order."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "C++17 STL has no built-in Trie container. For exact-word lookup, `std::unordered_set<std::string>` is simpler and smaller; for sorted prefix iteration, `std::set<std::string>::lower_bound(prefix)` can emulate autocomplete in `O(L log N)` without a custom tree.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Implement a lowercase Trie (Prefix Tree) with `insertWord`, `searchWord`, `startsWith`, recursive `deleteWord` cleanup, and alphabetical `display`.",
      "approach": [
        "Define `struct Node { Node* child[26]; bool isEnd; };` and initialize all child pointers to `nullptr`.",
        "Traverse character by character using `idx = word[i] - 'a'`.",
        "Mark `cur->isEnd = true` on insert; check `cur->isEnd` on exact search; return `true` on prefix match.",
        "On delete, recurse to the end of the word, unmark `isEnd`, and free nodes that have no remaining children and aren't word ends."
      ],
      "explanation": [
        {
          "line": "int idx = word[i] - 'a';",
          "note": "Converts `'a'..'z'` to array indices `0..25` for `O(1)` branching."
        },
        {
          "line": "return cur->isEnd;",
          "note": "Prevents a mere prefix like `\"ca\"` from falsely matching as a full word."
        },
        {
          "line": "if (deleteWord(root->child[idx], word, depth + 1))",
          "note": "Returns `true` only when the child node is now completely unused and safe to `delete`."
        },
        {
          "line": "return !root->isEnd && !hasChild(root);",
          "note": "Stops pruning as soon as we hit another word's end (like `\"car\"` when deleting `\"cart\"`)."
        }
      ],
      "dryRun": [
        {
          "step": "Insert cat, car, cart, dog",
          "detail": "`cat`, `car`, `cart` share prefix `ca`; `dog` starts at branch `d`."
        },
        {
          "step": "display()",
          "detail": "DFS visits `0..25`, printing `car cart cat dog` in alphabetical order."
        },
        {
          "step": "search / startsWith",
          "detail": "`car` -> Found, `cap` -> Not Found, `startsWith(\"ca\")` -> Yes."
        },
        {
          "step": "deleteWord(\"cart\")",
          "detail": "Deletes only the `'t'` node; stops at `'r'` because `isEnd` is `true` for `\"car\"`."
        }
      ],
      "timeComplexity": "`insertWord`, `searchWord`, `startsWith`, and `deleteWord` all take **O(L)** time where `L` is the word/prefix length. `display` takes **O(total characters stored)**."
    }
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(total L)",
        "avg": "O(total L)",
        "worst": "O(total L)",
        "space": "O(total L * 26)",
        "why": "Visits each character of each inserted word once; pointer arrays add factor 26."
      },
      {
        "op": "Insertion",
        "best": "O(L)",
        "avg": "O(L)",
        "worst": "O(L)",
        "space": "O(L * 26)",
        "why": "Traverses or allocates at most L nodes along the word's characters."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(L)",
        "worst": "O(L)",
        "space": "O(1)",
        "why": "Fails on first mismatch; matches in exactly L pointer hops."
      },
      {
        "op": "Access",
        "best": "O(L)",
        "avg": "O(L)",
        "worst": "O(L)",
        "space": "O(1)",
        "why": "Prefix or exact node lookup walks L characters from root."
      },
      {
        "op": "Updating",
        "best": "O(L)",
        "avg": "O(L)",
        "worst": "O(L)",
        "space": "O(L)",
        "why": "Removes old word and inserts new word (max of both lengths)."
      },
      {
        "op": "Deletion",
        "best": "O(L)",
        "avg": "O(L)",
        "worst": "O(L)",
        "space": "O(L)",
        "why": "Recursive pruning walks down L chars and frees unused nodes on unwind."
      },
      {
        "op": "Traversal",
        "best": "O(total L)",
        "avg": "O(total L)",
        "worst": "O(total L)",
        "space": "O(max L)",
        "why": "DFS visits all stored edges and collects words in sorted order."
      }
    ],
    "note": "Where `L` is the length of a single word and `total L` is the sum of lengths of all words inserted. In practice, a Bitwise Trie (`children[2]`) solves max-XOR problems in `O(32)` per query."
  },
  "practicalUses": {
    "realWorld": [
      "Search-bar autocomplete & typeahead suggestions",
      "IPv4/IPv6 longest-prefix match in network routers",
      "Mobile keyboard predictive text (T9 / swipe dictionaries)"
    ],
    "programming": [
      "IDE symbol completion and syntax-trie tokenizers",
      "URL / HTTP route matching engines (often radix-compressed tries)",
      "Fast profanity / keyword filtering in text pipelines"
    ],
    "competitive": [
      "Maximum XOR of Two Numbers / Subarrays (0/1 Binary Trie)",
      "Dictionary word search on 2D grids (Word Search II with backtracking)",
      "Count distinct substrings or prefix frequency queries"
    ],
    "interviews": [
      "Implement Trie (Prefix Tree) — LeetCode 208",
      "Design Add and Search Words with `.` wildcard — LeetCode 211",
      "Trie vs Hash Map trade-offs (prefix support & memory overhead)"
    ],
    "algorithms": [
      "Aho-Corasick multi-pattern string matching (Trie + failure links)",
      "DFS backtracking with Trie pruning",
      "Longest Common Prefix (LCP) & Bitwise XOR Trie"
    ],
    "problems": [
      "Implement Trie (Prefix Tree) (LeetCode 208)",
      "Word Search II (LeetCode 212)",
      "Maximum XOR of Two Numbers in an Array (LeetCode 421)",
      "Design Search Autocomplete System (LeetCode 642)"
    ]
  }
});
