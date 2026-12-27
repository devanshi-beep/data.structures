window.DSA_REGISTER_DS({
  "id": "tries",
  "num": 34,
  "category": "C",
  "title": "Tries (Prefix Trees)",
  "shortDesc": "A multi-way tree that stores strings character-by-character along root-to-node paths, enabling O(L) word lookup, prefix matching, autocomplete, and prefix counting.",
  "intro": {
    "what": "A **Trie** (pronounced *try*, short for re**trie**val, also called a **Prefix Tree**) is a rooted multi-way tree where each edge represents a single character. Every root-to-node path spells out a prefix, and nodes marked with an `isEnd` flag denote complete words stored in the dictionary.",
    "howItWorks": "Each node stores a fixed array of child pointers (e.g., `child[26]` for lowercase English letters) and a boolean `isEnd` flag. Inserting or searching a word of length `L` steps through `curr = curr->child[c - 'a']` one character at a time—taking `O(L)` time independent of how many total words are in the trie. Shared prefixes share the exact same chain of nodes.",
    "characteristics": [
      "**O(L) lookup & insert:** Time depends only on query string length `L`, not dictionary size `n`.",
      "**Shared-prefix storage:** Words like `car`, `card`, and `care` reuse the nodes for `c-a-r`.",
      "**Lexicographical traversal:** DFS over children `0..25` naturally emits all words in alphabetical order.",
      "**Native prefix queries:** Finding every word with a given prefix requires only walking to the prefix node and running DFS.",
      "**Memory trade-off:** Pointer arrays per node can use significant space when the alphabet is large or strings rarely share prefixes."
    ],
    "whenUsed": "Use a trie for search-bar autocomplete, spell checkers, dictionary prefix validation, IP longest-prefix routing, word-grid backtracking (pruning invalid prefixes early), and bitwise XOR optimization via binary (0/1) tries."
  },
  "algorithms": [
    {
      "name": "Insert & Search Word",
      "explanation": "To insert a word, start at the root and for each character `c`, follow `child[c - 'a']` (allocating a new node if null), then mark the final node's `isEnd = true`. Searching follows the same character transitions; it returns `false` on any missing link, and returns `curr->isEnd` at the end so prefixes of longer words are not mistaken for stored words.",
      "pseudocode": "function insert(root, word):\n  curr = root\n  for ch in word:\n    idx = ch - 'a'\n    if curr.child[idx] is null:\n      curr.child[idx] = new TrieNode()\n    curr = curr.child[idx]\n  curr.isEnd = true\n\nfunction search(root, word):\n  curr = root\n  for ch in word:\n    idx = ch - 'a'\n    if curr.child[idx] is null: return false\n    curr = curr.child[idx]\n  return curr.isEnd",
      "timeComplexity": "O(L)",
      "spaceComplexity": "O(ALPHABET * totalNodes)"
    },
    {
      "name": "Prefix Search (startsWith) & Autocomplete",
      "explanation": "Walk from the root following the characters of `prefix`. If any transition is missing, no word starts with that prefix (`startsWith` returns `false`). Otherwise, run a depth-first search from the prefix node visiting children `0..25`, pushing each letter onto the current buffer and recording the string whenever `isEnd` is `true`—naturally producing suggestions in sorted order.",
      "pseudocode": "function startsWith(root, prefix):\n  node = findNode(root, prefix)\n  return node != null\n\nfunction autocomplete(root, prefix):\n  node = findNode(root, prefix)\n  if node is null: return []\n  results = []\n  dfs(node, prefix, results)\n  return results",
      "timeComplexity": "O(P + K)",
      "spaceComplexity": "O(P + K)"
    },
    {
      "name": "Delete Word with Pruning",
      "explanation": "Deleting recursively descends to the end of the word and clears `isEnd = false`. As recursion unwinds, if a child node is no longer the end of another word and has no remaining children (`isEmpty(child)`), delete it and set the parent's pointer to `nullptr`. This prunes dead branches without disturbing any sibling or prefix words.",
      "pseudocode": "function deleteRec(node, word, depth):\n  if node is null: return false\n  if depth == len(word):\n    node.isEnd = false\n    return hasNoChildren(node)\n  idx = word[depth] - 'a'\n  if deleteRec(node.child[idx], word, depth + 1):\n    free node.child[idx]\n    node.child[idx] = null\n    return not node.isEnd and hasNoChildren(node)\n  return false",
      "timeComplexity": "O(L)",
      "spaceComplexity": "O(L)"
    }
  ],
  "implementations": [
    {
      "name": "Insert & Search Word",
      "code": "#include <iostream>\n#include <string>\n#include <vector>\n\nusing namespace std;\n\nstruct TrieNode {\n    TrieNode* child[26];\n    bool isEnd;\n    TrieNode() : isEnd(false) {\n        for (int i = 0; i < 26; ++i) child[i] = nullptr;\n    }\n};\n\nvoid insertWord(TrieNode* root, const string& word) {\n    TrieNode* curr = root;\n    for (int i = 0; i < static_cast<int>(word.size()); ++i) {\n        int idx = word[i] - 'a';\n        if (!curr->child[idx]) curr->child[idx] = new TrieNode();\n        curr = curr->child[idx];\n    }\n    curr->isEnd = true;\n}\n\nbool searchWord(TrieNode* root, const string& word) {\n    TrieNode* curr = root;\n    for (int i = 0; i < static_cast<int>(word.size()); ++i) {\n        int idx = word[i] - 'a';\n        if (!curr->child[idx]) return false;\n        curr = curr->child[idx];\n    }\n    return curr->isEnd;\n}\n\nvoid freeTrie(TrieNode* node) {\n    if (!node) return;\n    for (int i = 0; i < 26; ++i) freeTrie(node->child[i]);\n    delete node;\n}\n\nint main() {\n    TrieNode* root = new TrieNode();\n    vector<string> words = {\"apple\", \"app\", \"apt\", \"bat\"};\n\n    for (int i = 0; i < static_cast<int>(words.size()); ++i) {\n        insertWord(root, words[i]);\n    }\n\n    vector<string> queries = {\"app\", \"apple\", \"ap\", \"bat\", \"bath\"};\n    for (int i = 0; i < static_cast<int>(queries.size()); ++i) {\n        cout << \"search(\\\"\" << queries[i] << \"\\\") -> \"\n             << (searchWord(root, queries[i]) ? \"Found\" : \"Not Found\") << endl;\n    }\n\n    freeTrie(root);\n    return 0;\n}",
      "output": "search(\"app\") -> Found\nsearch(\"apple\") -> Found\nsearch(\"ap\") -> Not Found\nsearch(\"bat\") -> Found\nsearch(\"bath\") -> Not Found"
    },
    {
      "name": "Prefix Search (startsWith) & Autocomplete",
      "code": "#include <iostream>\n#include <string>\n#include <vector>\n\nusing namespace std;\n\nstruct TrieNode {\n    TrieNode* child[26];\n    bool isEnd;\n    TrieNode() : isEnd(false) {\n        for (int i = 0; i < 26; ++i) child[i] = nullptr;\n    }\n};\n\nvoid insertWord(TrieNode* root, const string& word) {\n    TrieNode* curr = root;\n    for (int i = 0; i < static_cast<int>(word.size()); ++i) {\n        int idx = word[i] - 'a';\n        if (!curr->child[idx]) curr->child[idx] = new TrieNode();\n        curr = curr->child[idx];\n    }\n    curr->isEnd = true;\n}\n\nTrieNode* findNode(TrieNode* root, const string& prefix) {\n    TrieNode* curr = root;\n    for (int i = 0; i < static_cast<int>(prefix.size()); ++i) {\n        int idx = prefix[i] - 'a';\n        if (!curr->child[idx]) return nullptr;\n        curr = curr->child[idx];\n    }\n    return curr;\n}\n\nbool startsWith(TrieNode* root, const string& prefix) {\n    return findNode(root, prefix) != nullptr;\n}\n\nvoid collectDFS(TrieNode* node, string& path, vector<string>& results) {\n    if (node->isEnd) results.push_back(path);\n    for (int i = 0; i < 26; ++i) {\n        if (node->child[i]) {\n            path.push_back(static_cast<char>('a' + i));\n            collectDFS(node->child[i], path, results);\n            path.pop_back();\n        }\n    }\n}\n\nvector<string> autocomplete(TrieNode* root, const string& prefix) {\n    vector<string> results;\n    TrieNode* node = findNode(root, prefix);\n    if (!node) return results;\n    string path = prefix;\n    collectDFS(node, path, results);\n    return results;\n}\n\nvoid freeTrie(TrieNode* node) {\n    if (!node) return;\n    for (int i = 0; i < 26; ++i) freeTrie(node->child[i]);\n    delete node;\n}\n\nint main() {\n    TrieNode* root = new TrieNode();\n    vector<string> words = {\"car\", \"card\", \"care\", \"cart\", \"cat\", \"dog\"};\n\n    for (int i = 0; i < static_cast<int>(words.size()); ++i) {\n        insertWord(root, words[i]);\n    }\n\n    cout << \"startsWith(\\\"car\\\"): \" << (startsWith(root, \"car\") ? \"true\" : \"false\") << endl;\n    cout << \"startsWith(\\\"cow\\\"): \" << (startsWith(root, \"cow\") ? \"true\" : \"false\") << endl;\n\n    vector<string> matches = autocomplete(root, \"car\");\n    cout << \"Autocomplete \\\"car\\\": \";\n    for (int i = 0; i < static_cast<int>(matches.size()); ++i) {\n        if (i > 0) cout << \", \";\n        cout << matches[i];\n    }\n    cout << endl;\n\n    freeTrie(root);\n    return 0;\n}",
      "output": "startsWith(\"car\"): true\nstartsWith(\"cow\"): false\nAutocomplete \"car\": car, card, care, cart"
    },
    {
      "name": "Delete Word with Pruning",
      "code": "#include <iostream>\n#include <string>\n#include <vector>\n\nusing namespace std;\n\nstruct TrieNode {\n    TrieNode* child[26];\n    bool isEnd;\n    TrieNode() : isEnd(false) {\n        for (int i = 0; i < 26; ++i) child[i] = nullptr;\n    }\n};\n\nvoid insertWord(TrieNode* root, const string& word) {\n    TrieNode* curr = root;\n    for (int i = 0; i < static_cast<int>(word.size()); ++i) {\n        int idx = word[i] - 'a';\n        if (!curr->child[idx]) curr->child[idx] = new TrieNode();\n        curr = curr->child[idx];\n    }\n    curr->isEnd = true;\n}\n\nbool searchWord(TrieNode* root, const string& word) {\n    TrieNode* curr = root;\n    for (int i = 0; i < static_cast<int>(word.size()); ++i) {\n        int idx = word[i] - 'a';\n        if (!curr->child[idx]) return false;\n        curr = curr->child[idx];\n    }\n    return curr->isEnd;\n}\n\nbool hasNoChildren(TrieNode* node) {\n    for (int i = 0; i < 26; ++i) {\n        if (node->child[i]) return false;\n    }\n    return true;\n}\n\nbool deleteHelper(TrieNode* node, const string& word, int depth, int& pruned) {\n    if (!node) return false;\n\n    if (depth == static_cast<int>(word.size())) {\n        if (!node->isEnd) return false;\n        node->isEnd = false;\n        return hasNoChildren(node);\n    }\n\n    int idx = word[depth] - 'a';\n    if (!node->child[idx]) return false;\n\n    if (deleteHelper(node->child[idx], word, depth + 1, pruned)) {\n        delete node->child[idx];\n        node->child[idx] = nullptr;\n        ++pruned;\n        return !node->isEnd && hasNoChildren(node);\n    }\n    return false;\n}\n\nint deleteWord(TrieNode* root, const string& word) {\n    int pruned = 0;\n    deleteHelper(root, word, 0, pruned);\n    return pruned;\n}\n\nvoid freeTrie(TrieNode* node) {\n    if (!node) return;\n    for (int i = 0; i < 26; ++i) freeTrie(node->child[i]);\n    delete node;\n}\n\nint main() {\n    TrieNode* root = new TrieNode();\n    insertWord(root, \"car\");\n    insertWord(root, \"cart\");\n    insertWord(root, \"cat\");\n\n    int p1 = deleteWord(root, \"cart\");\n    cout << \"Deleted \\\"cart\\\" (pruned nodes: \" << p1 << \")\" << endl;\n    cout << \"search(\\\"cart\\\"): \" << (searchWord(root, \"cart\") ? \"Found\" : \"Not Found\") << endl;\n    cout << \"search(\\\"car\\\"):  \" << (searchWord(root, \"car\") ? \"Found\" : \"Not Found\") << endl;\n\n    int p2 = deleteWord(root, \"car\");\n    cout << \"Deleted \\\"car\\\" (pruned nodes: \" << p2 << \")\" << endl;\n    cout << \"search(\\\"car\\\"):  \" << (searchWord(root, \"car\") ? \"Found\" : \"Not Found\") << endl;\n    cout << \"search(\\\"cat\\\"):  \" << (searchWord(root, \"cat\") ? \"Found\" : \"Not Found\") << endl;\n\n    freeTrie(root);\n    return 0;\n}",
      "output": "Deleted \"cart\" (pruned nodes: 1)\nsearch(\"cart\"): Not Found\nsearch(\"car\"):  Found\nDeleted \"car\" (pruned nodes: 1)\nsearch(\"car\"):  Not Found\nsearch(\"cat\"):  Found"
    }
  ],
  "problems": [
    {
      "name": "Implement Trie (Prefix Tree)",
      "description": "Implement insert, exact word search, and prefix matching (`startsWith`) from scratch.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/implement-trie-prefix-tree/"
    },
    {
      "name": "Design Add and Search Words Data Structure",
      "description": "Extend a trie with DFS backtracking to support `.` single-character wildcard queries.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/design-add-and-search-words-data-structure/"
    },
    {
      "name": "Word Search II",
      "description": "Find all dictionary words on a 2D character board by pruning DFS backtracking using a trie.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/word-search-ii/"
    },
    {
      "name": "Maximum XOR of Two Numbers in an Array",
      "description": "Insert integers into a 0/1 bitwise trie to find the pair with the maximum XOR in `O(n)` time.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/maximum-xor-of-two-numbers-in-an-array/"
    }
  ]
});
