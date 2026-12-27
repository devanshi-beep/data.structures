window.DSA_REGISTER_DS({
  "id": "unordered-maps",
  "num": 18,
  "category": "B",
  "title": "Unordered Maps",
  "shortDesc": "C++ STL hash-bucket dictionary (`std::unordered_map`) with unique keys, average O(1) lookup, configurable load factor, reserve(), and rehash().",
  "intro": {
    "what": "An **unordered map** (`std::unordered_map<Key, T, Hash, KeyEqual>`) is C++'s standard hash-table dictionary storing unique `(const Key, T)` pairs across dynamically resized buckets.",
    "howItWorks": "Per the C++ standard, `std::unordered_map` uses **separate chaining** with a bucket pointer array indexing into linked nodes. `hasher(key) % bucket_count()` selects the bucket, and `KeyEqual` resolves collisions. When `size() / bucket_count()` exceeds `max_load_factor()` (default `1.0f`), it rehashes to a larger prime bucket count; calling `reserve(n)` pre-allocates buckets up front to avoid repeated rehashing.",
    "characteristics": [
      "**Unique `const` keys**: Keys cannot be mutated after insertion; `operator[]` default-constructs missing keys while `at()` throws `std::out_of_range`.",
      "**Average `O(1)` operations**: Fast lookup, insertion, and erasure without `std::map`'s `O(log n)` tree balancing.",
      "**Reference stability**: Rehashing invalidates iterators, yet pointers and references to existing elements remain valid.",
      "**Unspecified iteration order**: Always sort extracted entries if you need deterministic ordering for display or testing."
    ],
    "whenUsed": "Use `std::unordered_map` as the default C++ dictionary for string/integer keys when order does not matter — such as grouping anagrams, finding the first unique character, counting word frequencies, or building memoization tables."
  },
  "algorithms": [
    {
      "name": "Group Anagrams",
      "explanation": "Two strings are anagrams if sorting their characters produces the same canonical string. Insert each word into `unordered_map<string, vector<string>>` under its sorted signature key. After processing all words, sort each group and sort the list of groups so the printed output is completely deterministic.",
      "pseudocode": "groups = empty map<string, list<string>>\nfor word in words:\n  sig = sort(word)\n  groups[sig].append(word)\nresult = list of values in groups (sorted for output)\nreturn result",
      "timeComplexity": "O(n * L log L) avg",
      "spaceComplexity": "O(n * L)"
    },
    {
      "name": "First Non-Repeating Character",
      "explanation": "Use two linear passes: first count every character's frequency in `unordered_map<char, int>`, then scan the original string from index `0` to `n - 1` and return the first index whose frequency equals `1`. Scanning the original string guarantees the earliest position is found regardless of unordered bucket layout.",
      "pseudocode": "freq = empty map<char, int>\nfor ch in s: freq[ch]++\nfor i = 0 to len(s) - 1:\n  if freq[s[i]] == 1: return i\nreturn -1",
      "timeComplexity": "O(n) avg",
      "spaceComplexity": "O(k) (k = distinct chars)"
    },
    {
      "name": "Word Frequency Counter",
      "explanation": "Tokenize the input text stream word by word using `istringstream`, normalize letters to lowercase, and tally each word inside `unordered_map<string, int>`. Copy all `(word, count)` pairs into a vector and sort by **descending count** with ascending word tie-breaking for clear, deterministic ranking.",
      "pseudocode": "freq = empty map<string, int>\nfor word in tokens(text):\n  freq[lowercase(word)]++\nitems = list(freq)\nsort items by (-count, word)\noutput items",
      "timeComplexity": "O(w + u log u) avg",
      "spaceComplexity": "O(u)"
    }
  ],
  "implementations": [
    {
      "name": "Group Anagrams",
      "code": "#include <algorithm>\n#include <iostream>\n#include <string>\n#include <unordered_map>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<string> words = {\"eat\", \"tea\", \"tan\", \"ate\", \"nat\", \"bat\"};\n    unordered_map<string, vector<string>> groups;\n\n    for (const string& w : words) {\n        string key = w;\n        sort(key.begin(), key.end());\n        groups[key].push_back(w);\n    }\n\n    vector<vector<string>> result;\n    for (auto& entry : groups) {\n        sort(entry.second.begin(), entry.second.end());\n        result.push_back(entry.second);\n    }\n    sort(result.begin(), result.end());\n\n    for (const auto& g : result) {\n        cout << \"[\";\n        for (size_t i = 0; i < g.size(); ++i) {\n            cout << (i ? \", \" : \"\") << g[i];\n        }\n        cout << \"]\\n\";\n    }\n    return 0;\n}",
      "output": "[ate, eat, tea]\n[bat]\n[nat, tan]"
    },
    {
      "name": "First Non-Repeating Character",
      "code": "#include <iostream>\n#include <string>\n#include <unordered_map>\nusing namespace std;\n\nint firstUniqueChar(const string& s) {\n    unordered_map<char, int> freq;\n    for (char ch : s) {\n        ++freq[ch];\n    }\n    for (int i = 0; i < static_cast<int>(s.size()); ++i) {\n        if (freq[s[i]] == 1) return i;\n    }\n    return -1;\n}\n\nint main() {\n    string s1 = \"loveleetcode\";\n    string s2 = \"aabbcc\";\n    int idx1 = firstUniqueChar(s1);\n    int idx2 = firstUniqueChar(s2);\n    cout << s1 << \" -> index \" << idx1;\n    if (idx1 != -1) cout << \" ('\" << s1[idx1] << \"')\";\n    cout << \"\\n\";\n    cout << s2 << \" -> index \" << idx2 << \"\\n\";\n    return 0;\n}",
      "output": "loveleetcode -> index 2 ('v')\naabbcc -> index -1"
    },
    {
      "name": "Word Frequency Counter",
      "code": "#include <algorithm>\n#include <cctype>\n#include <iostream>\n#include <sstream>\n#include <string>\n#include <unordered_map>\n#include <utility>\n#include <vector>\nusing namespace std;\n\nint main() {\n    string text = \"Hash maps map keys to values and hash tables map fast\";\n    istringstream iss(text);\n    unordered_map<string, int> freq;\n    string word;\n\n    while (iss >> word) {\n        for (char& ch : word) ch = static_cast<char>(tolower(static_cast<unsigned char>(ch)));\n        ++freq[word];\n    }\n\n    vector<pair<string, int>> items(freq.begin(), freq.end());\n    sort(items.begin(), items.end(), [](const pair<string, int>& a, const pair<string, int>& b) {\n        if (a.second != b.second) return a.second > b.second;\n        return a.first < b.first;\n    });\n\n    for (const auto& p : items) {\n        cout << p.first << \": \" << p.second << \"\\n\";\n    }\n    return 0;\n}",
      "output": "hash: 2\nmap: 2\nand: 1\nfast: 1\nkeys: 1\nmaps: 1\ntables: 1\nto: 1\nvalues: 1"
    }
  ],
  "problems": [
    {
      "name": "Group Anagrams",
      "description": "Group strings that are anagrams of each other by mapping each word's canonical signature to its group list.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/group-anagrams/"
    },
    {
      "name": "First Unique Character in a String",
      "description": "Find the index of the first non-repeating character in a string using a character frequency map.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/first-unique-character-in-a-string/"
    },
    {
      "name": "Valid Anagram",
      "description": "Check whether two strings contain the exact same characters with identical multiplicities.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/valid-anagram/"
    },
    {
      "name": "Isomorphic Strings",
      "description": "Determine whether characters in one string can be bijectively mapped to characters in another using two hash maps.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/isomorphic-strings/"
    }
  ]
});
