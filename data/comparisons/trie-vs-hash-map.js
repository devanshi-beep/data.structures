window.DSA_REGISTER_COMP({
  "id": "trie-vs-hash-map",
  "title": "Trie vs Hash Map",
  "leftName": "Trie (Prefix Tree)",
  "rightName": "Hash Map",
  "summary": "A hash map excels at fast exact-key lookup with lower memory overhead, whereas a trie organizes strings character-by-character to support O(L) prefix queries, autocomplete, lexicographical ordering, and guaranteed worst-case lookup with zero hash collisions.",
  "table": [
    {
      "aspect": "Memory Layout",
      "left": "Tree of nodes where each node holds an array of alphabet-sized child pointers (e.g., 26) or a map, plus isEnd/count metadata.",
      "right": "Flat bucket array holding hashed key-value entries via separate chaining or open addressing."
    },
    {
      "aspect": "Time Complexity (Access / Search)",
      "left": "Exact or prefix lookup: guaranteed O(L) where L is string length — independent of dictionary size N, zero collisions.",
      "right": "Exact lookup: O(L) average (must hash and compare string of length L); worst-case O(N*L) on collisions. Prefix lookup: O(N*L) scan."
    },
    {
      "aspect": "Time Complexity (Insert / Delete)",
      "left": "Insert/Delete: guaranteed O(L) walking one character per level (delete decrements counts / prunes unused branches).",
      "right": "Insert/Delete: O(L) average (plus occasional O(N) table rehash); worst-case O(N*L)."
    },
    {
      "aspect": "Memory Usage & Overhead",
      "left": "High for fixed child arrays (e.g., 26 pointers = 208 bytes/node even if sparse). Shared prefixes save space when many keys overlap; compressed Radix/Patricia tries reduce nodes further.",
      "right": "Lower memory per key for diverse strings with little shared prefix — stores each string once plus bucket/node overhead."
    },
    {
      "aspect": "Cache Locality",
      "left": "Poor for pointer-per-node tries (one cache miss per character); better when nodes are stored in a flat vector pool.",
      "right": "Moderate-to-poor for chaining; strong for open addressing with inline/short-string storage (SSO)."
    },
    {
      "aspect": "CRUD — Create",
      "left": "Follow character edges from root, allocating missing nodes, and mark final node isEnd = true in O(L).",
      "right": "Compute hash of entire string in O(L), insert into bucket in O(1) avg (rehash if load factor exceeded)."
    },
    {
      "aspect": "CRUD — Read",
      "left": "Exact match, startsWith(prefix), longest common prefix, wildcard matching ('.'), and sorted DFS enumeration of prefix matches.",
      "right": "Exact match only in O(L) avg; cannot answer startsWith, longest prefix, or sorted range queries without scanning all keys."
    },
    {
      "aspect": "CRUD — Update",
      "left": "Update metadata/value at terminal node in O(L); renaming a word requires delete + insert.",
      "right": "Overwrite mapped value in O(L) avg; changing key requires erase + insert."
    },
    {
      "aspect": "CRUD — Delete",
      "left": "Walk path O(L), unmark isEnd (decrement prefix count), and optionally prune dead nodes bottom-up.",
      "right": "Hash key O(L) and remove bucket entry in O(1) avg."
    },
    {
      "aspect": "Practical Applications",
      "left": "Autocomplete / typeahead, spell check, IP routing (longest prefix match), Word Search II pruning, bitwise XOR max-pair trie.",
      "right": "Exact dictionary/cache lookups, counting word frequencies, deduplication, memoization, anagram grouping, general non-prefix key-value storage."
    },
    {
      "aspect": "C++17 STL Equivalent",
      "left": "None in STL (custom struct Node { int next[26]; bool end; } inside a vector pool).",
      "right": "std::unordered_map<std::string, V> / std::unordered_set<std::string>."
    }
  ],
  "leftPros": [
    "Native O(L) prefix queries (startsWith, autocomplete, longest common prefix, lexicographical order).",
    "Guaranteed worst-case O(L) time — zero hash collisions and no rehashing pauses.",
    "Early pruning for backtracking (e.g., Word Search II) and bit-by-bit greedy matching (maximum XOR queries).",
    "Compresses memory across strings sharing long common prefixes."
  ],
  "leftCons": [
    "High memory overhead for large alphabets (Unicode/ASCII) if using fixed child arrays per node.",
    "Poor cache locality (one pointer hop per character).",
    "More code to implement than using STL unordered_map/unordered_set."
  ],
  "rightPros": [
    "Built into C++ STL — minimal code and battle-tested performance for exact lookups.",
    "Lower memory usage when strings are long and share few prefixes.",
    "Supports arbitrary key types (not just strings/bit-sequences)."
  ],
  "rightCons": [
    "Cannot efficiently answer prefix queries, autocomplete, or sorted enumeration.",
    "Hash collisions can degrade performance to O(N*L) worst case.",
    "Must compute the hash of the full string even if the very first character does not match any stored key."
  ],
  "chooseLeft": [
    "You need prefix matching (startsWith, autocomplete, spell-checking, longest-prefix IP routing).",
    "You are pruning DFS/backtracking by partial prefixes (Word Search II) or solving max-XOR problems (binary trie).",
    "You need lexicographically sorted output or strict collision-free O(L) worst-case guarantees."
  ],
  "chooseRight": [
    "You only need exact string lookup, existence check, or frequency counting.",
    "Keys are arbitrary objects or long unique strings with minimal shared prefixes.",
    "Memory simplicity and rapid implementation via std::unordered_map matter most."
  ],
  "practicalNote": "A common misconception is that Trie O(L) is asymptotically faster than Hash Map O(1): for strings of length L, a Hash Map STILL spends O(L) time computing the hash! Choose Hash Map for exact string lookup (less memory, simpler, STL built-in); choose Trie the instant you need prefixes, autocomplete, wildcard DFS pruning, or bitwise max-XOR."
});
