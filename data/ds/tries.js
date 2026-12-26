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
    "scratchCode": "#include <iostream>\n#include <string>\n#include <vector>\n\nclass Trie {\nprivate:\n    struct TrieNode {\n        TrieNode* children[26];\n        bool isEnd;\n        int prefixCount;\n\n        TrieNode() : isEnd(false), prefixCount(0) {\n            for (int i = 0; i < 26; ++i) {\n                children[i] = nullptr;\n            }\n        }\n    };\n\n    TrieNode* root;\n    int liveNodes;\n\n    static bool isValidWord(const std::string& word) {\n        if (word.empty()) return false;\n        for (size_t i = 0; i < word.size(); ++i) {\n            if (word[i] < 'a' || word[i] > 'z') return false;\n        }\n        return true;\n    }\n\n    TrieNode* createNode() {\n        ++liveNodes;\n        return new TrieNode();\n    }\n\n    void freeNode(TrieNode* node) {\n        delete node;\n        --liveNodes;\n    }\n\n    bool hasChildren(const TrieNode* node) const {\n        for (int i = 0; i < 26; ++i) {\n            if (node->children[i] != nullptr) return true;\n        }\n        return false;\n    }\n\n    void collectWords(const TrieNode* node, std::string& current, std::vector<std::string>& out) const {\n        if (!node) return;\n        if (node->isEnd) out.push_back(current);\n        for (int i = 0; i < 26; ++i) {\n            if (node->children[i]) {\n                current.push_back(static_cast<char>('a' + i));\n                collectWords(node->children[i], current, out);\n                current.pop_back();\n            }\n        }\n    }\n\n    // Returns true if caller should delete/prune child pointer\n    bool removeRec(TrieNode* node, const std::string& word, size_t depth) {\n        if (!node) return false;\n        if (depth == word.size()) {\n            node->isEnd = false;\n            node->prefixCount--;\n            return (node != root) && !node->isEnd && !hasChildren(node);\n        }\n        int idx = word[depth] - 'a';\n        TrieNode* child = node->children[idx];\n        node->prefixCount--;\n        bool shouldDeleteChild = removeRec(child, word, depth + 1);\n        if (shouldDeleteChild) {\n            freeNode(child);\n            node->children[idx] = nullptr;\n        }\n        return (node != root) && !node->isEnd && !hasChildren(node);\n    }\n\n    void destroyRec(TrieNode* node) {\n        if (!node) return;\n        for (int i = 0; i < 26; ++i) {\n            if (node->children[i]) {\n                destroyRec(node->children[i]);\n            }\n        }\n        freeNode(node);\n    }\n\npublic:\n    Trie() : root(nullptr), liveNodes(0) {\n        root = createNode();\n    }\n\n    Trie(const Trie&) = delete;\n    Trie& operator=(const Trie&) = delete;\n\n    ~Trie() {\n        destroyRec(root);\n    }\n\n    // Inserts lowercase alphabetic word; ignores duplicates\n    bool insert(const std::string& word) {\n        if (!isValidWord(word)) return false;\n        if (search(word)) return false;\n        TrieNode* curr = root;\n        curr->prefixCount++;\n        for (size_t i = 0; i < word.size(); ++i) {\n            int idx = word[i] - 'a';\n            if (!curr->children[idx]) {\n                curr->children[idx] = createNode();\n            }\n            curr = curr->children[idx];\n            curr->prefixCount++;\n        }\n        curr->isEnd = true;\n        return true;\n    }\n\n    bool search(const std::string& word) const {\n        if (!isValidWord(word)) return false;\n        const TrieNode* curr = root;\n        for (size_t i = 0; i < word.size(); ++i) {\n            int idx = word[i] - 'a';\n            if (!curr->children[idx]) return false;\n            curr = curr->children[idx];\n        }\n        return curr->isEnd;\n    }\n\n    bool startsWith(const std::string& prefix) const {\n        if (prefix.empty()) return root->prefixCount > 0;\n        if (!isValidWord(prefix)) return false;\n        const TrieNode* curr = root;\n        for (size_t i = 0; i < prefix.size(); ++i) {\n            int idx = prefix[i] - 'a';\n            if (!curr->children[idx]) return false;\n            curr = curr->children[idx];\n        }\n        return true;\n    }\n\n    int countWithPrefix(const std::string& prefix) const {\n        if (prefix.empty()) return root->prefixCount;\n        if (!isValidWord(prefix)) return 0;\n        const TrieNode* curr = root;\n        for (size_t i = 0; i < prefix.size(); ++i) {\n            int idx = prefix[i] - 'a';\n            if (!curr->children[idx]) return 0;\n            curr = curr->children[idx];\n        }\n        return curr->prefixCount;\n    }\n\n    std::vector<std::string> autocomplete(const std::string& prefix) const {\n        std::vector<std::string> results;\n        if (!prefix.empty() && !isValidWord(prefix)) return results;\n        const TrieNode* curr = root;\n        for (size_t i = 0; i < prefix.size(); ++i) {\n            int idx = prefix[i] - 'a';\n            if (!curr->children[idx]) return results;\n            curr = curr->children[idx];\n        }\n        std::string buffer = prefix;\n        collectWords(curr, buffer, results);\n        return results;\n    }\n\n    // Full recursive pruning delete: frees every node no longer used by any word\n    bool remove(const std::string& word) {\n        if (!search(word)) return false;\n        removeRec(root, word, 0);\n        return true;\n    }\n\n    bool update(const std::string& oldWord, const std::string& newWord) {\n        if (!isValidWord(newWord) || !search(oldWord)) return false;\n        if (oldWord == newWord) return true;\n        if (search(newWord)) return false;\n        remove(oldWord);\n        insert(newWord);\n        return true;\n    }\n\n    int getLiveNodes() const { return liveNodes; }\n\n    void displayAll(const char* label) const {\n        std::vector<std::string> words = autocomplete(\"\");\n        std::cout << label << \" (words=\" << words.size()\n                  << \", liveNodes=\" << liveNodes << \"): \";\n        if (words.empty()) {\n            std::cout << \"[empty]\\n\";\n            return;\n        }\n        for (size_t i = 0; i < words.size(); ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << words[i];\n        }\n        std::cout << \"\\n\";\n    }\n};\n\nint main() {\n    Trie trie;\n    trie.displayAll(\"1. Empty\");\n\n    // Insert words corresponding to 10, 20, 30, 40, 50 plus shared prefixes\n    trie.insert(\"ten\");\n    trie.insert(\"twenty\");\n    trie.insert(\"thirty\");\n    trie.insert(\"forty\");\n    trie.insert(\"fifty\");\n    trie.insert(\"there\");\n    trie.displayAll(\"2. After insert (ten,twenty,thirty,forty,fifty,there)\");\n\n    std::cout << \"\\n3. Read / Search / Prefix:\\n\";\n    std::cout << \"   search(\\\"thirty\\\") = \" << (trie.search(\"thirty\") ? \"Found\" : \"Not Found\") << \"\\n\";\n    std::cout << \"   search(\\\"thirt\\\")  = \" << (trie.search(\"thirt\") ? \"Found\" : \"Not Found\") << \"\\n\";\n    std::cout << \"   startsWith(\\\"th\\\") = \" << (trie.startsWith(\"th\") ? \"true\" : \"false\")\n              << \" (count=\" << trie.countWithPrefix(\"th\") << \")\\n\";\n    std::vector<std::string> ac = trie.autocomplete(\"t\");\n    std::cout << \"   autocomplete(\\\"t\\\"): \";\n    for (size_t i = 0; i < ac.size(); ++i) {\n        if (i > 0) std::cout << \", \";\n        std::cout << ac[i];\n    }\n    std::cout << \"\\n\";\n\n    std::cout << \"\\n4. Update \\\"thirty\\\" -> \\\"thirtyfive\\\":\\n\";\n    std::cout << \"   update OK? \" << (trie.update(\"thirty\", \"thirtyfive\") ? \"true\" : \"false\") << \"\\n\";\n    trie.displayAll(\"   After update\");\n\n    std::cout << \"\\n5. Pruning Delete \\\"twenty\\\":\\n\";\n    int beforeDel = trie.getLiveNodes();\n    trie.remove(\"twenty\");\n    int afterDel = trie.getLiveNodes();\n    std::cout << \"   Freed unused nodes: \" << (beforeDel - afterDel) << \"\\n\";\n    trie.displayAll(\"   After delete\");\n\n    std::cout << \"\\n6. Edge Cases:\\n\";\n    std::cout << \"   Insert invalid \\\"123\\\": \" << (trie.insert(\"123\") ? \"OK\" : \"Rejected\") << \"\\n\";\n    std::cout << \"   Delete missing \\\"zebra\\\": \" << (trie.remove(\"zebra\") ? \"OK\" : \"Not Found\") << \"\\n\";\n    std::cout << \"   Delete \\\"there\\\" (keeps shared 't','h'): \"\n              << (trie.remove(\"there\") ? \"OK\" : \"Not Found\") << \"\\n\";\n    std::cout << \"   search(\\\"thirtyfive\\\") still intact? \"\n              << (trie.search(\"thirtyfive\") ? \"Found\" : \"Not Found\") << \"\\n\";\n    trie.displayAll(\"   Final state\");\n    return 0;\n}\n",
    "scratchOutput": "1. Empty (words=0, liveNodes=1): [empty]\n2. After insert (ten,twenty,thirty,forty,fifty,there) (words=6, liveNodes=26): fifty, forty, ten, there, thirty, twenty\n\n3. Read / Search / Prefix:\n   search(\"thirty\") = Found\n   search(\"thirt\")  = Not Found\n   startsWith(\"th\") = true (count=2)\n   autocomplete(\"t\"): ten, there, thirty, twenty\n\n4. Update \"thirty\" -> \"thirtyfive\":\n   update OK? true\n   After update (words=6, liveNodes=30): fifty, forty, ten, there, thirtyfive, twenty\n\n5. Pruning Delete \"twenty\":\n   Freed unused nodes: 5\n   After delete (words=5, liveNodes=25): fifty, forty, ten, there, thirtyfive\n\n6. Edge Cases:\n   Insert invalid \"123\": Rejected\n   Delete missing \"zebra\": Not Found\n   Delete \"there\" (keeps shared 't','h'): OK\n   search(\"thirtyfive\") still intact? Found\n   Final state (words=4, liveNodes=22): fifty, forty, ten, thirtyfive",
    "codeSections": [
      {
        "title": "TrieNode (children[26], isEnd, prefixCount)",
        "explanation": "Fixed 26-pointer array provides `O(1)` character branching; `isEnd` marks complete words and `prefixCount` enables `O(L)` prefix counting."
      },
      {
        "title": "insert() & Validation",
        "explanation": "Rejects non-lowercase strings and duplicates so `prefixCount` remains strictly accurate."
      },
      {
        "title": "search(), startsWith(), countWithPrefix(), autocomplete()",
        "explanation": "All prefix queries run in `O(L)` down to the prefix node; `autocomplete()` performs DFS in `0..25` order so results are automatically sorted."
      },
      {
        "title": "Recursive Pruning remove()",
        "explanation": "Postorder unwind decrements `prefixCount`, unsets `isEnd`, deletes empty non-root nodes, and clears parent pointers to eliminate leaks and dangling references."
      },
      {
        "title": "update() & Destructor",
        "explanation": "`update()` safely calls `remove()` then `insert()`. `~Trie()` frees the entire tree via postorder `destroyRec()`."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "C++17 STL has no built-in Trie container. For exact-word lookup, `std::unordered_set<std::string>` is simpler and smaller; for sorted prefix iteration, `std::set<std::string>::lower_bound(prefix)` can emulate autocomplete in `O(L log N)` without a custom tree.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": []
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
