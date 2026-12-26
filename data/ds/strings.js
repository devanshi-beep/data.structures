window.DSA_REGISTER_DS({
  "id": "strings",
  "num": 3,
  "category": "A",
  "title": "Strings",
  "shortDesc": "A specialized linear sequence of characters representing text, typically null-terminated or length-tracked.",
  "parentRelationship": "Character specialization of Arrays (#1) and Dynamic Arrays (#2). In C++, `std::string` behaves like a dynamic `char` array with text-specific operations, substring search, and small-string optimization (SSO).",
  "tags": [
    "Linear",
    "Text",
    "Contiguous",
    "Characters",
    "SSO"
  ],
  "intro": {
    "what": "A string is an ordered sequence of characters (`char`, UTF-8 bytes, or wide code units) stored contiguously in memory. In C, strings are null-terminated (`'\\0'`) character arrays; in C++, `std::string` is a mutable, length-tracked dynamic character container.",
    "purpose": "To store, parse, search, compare, and transform human-readable text, identifiers, protocols, and serialized data efficiently.",
    "whyDeveloped": "Early C strings required scanning to `'\\0'` just to compute length (`O(n)`) and were prone to buffer overflows. Modern length-tracked dynamic strings make length `O(1)` and manage memory safely.",
    "problemSolved": "Encapsulates character buffer allocation, safe concatenation, substring slicing, pattern matching, and null-termination compatibility with C APIs.",
    "whereUsed": [
      "Compilers, tokenizers, regex engines, and syntax highlighters",
      "HTTP headers, JSON/XML payloads, SQL queries, and file paths",
      "Search engines, autocomplete indexes, and bioinformatics (DNA sequences)",
      "User interfaces, localization bundles, and logging pipelines"
    ],
    "whenToUse": [
      "Representing text, symbols, identifiers, or byte-oriented protocol messages",
      "Performing pattern matching, prefix checks, splitting, or replacement"
    ],
    "whenToAvoid": [
      "Repeatedly concatenating inside a loop without reserving (or using a rope/builder when editing giant multi-MB documents in the middle)",
      "Treating a raw UTF-8 `char` index as a Unicode grapheme cluster index",
      "Frequent front insertions/deletions (`O(n)` shifting)"
    ]
  },
  "internalWorking": {
    "overview": "A C++ string class manages a contiguous `char*` buffer terminated by a sentinel `'\\0'`, alongside `length` and `capacity`. Many standard library implementations apply **Small String Optimization (SSO)**, storing short strings (often up to 15–22 bytes) inline inside the object itself to avoid heap allocation.",
    "memoryLayout": "Each ASCII character takes 1 byte (`sizeof(char) == 1`). Capacity always reserves an extra byte (`cap + 1`) for the trailing `'\\0'` so `.c_str()` is always `O(1)`.",
    "organization": "Characters occupy indices `[0 .. length - 1]`, with `buf[length] == '\\0'`. Unused capacity sits between `length + 1` and `cap`.",
    "accessMechanism": "Random access `s[i]` takes `O(1)` via `buf + i`. Lexicographical comparison scans until the first differing byte (`O(min(n, m))`).",
    "properties": [
      "In C++ strings are **mutable** (unlike Java/Python/JS where strings are immutable)",
      "Length-tracked: `.size()` / `.length()` is `O(1)` (unlike C `strlen()` which is `O(n)`)",
      "Always null-terminated in C++11+ so `c_str()` requires no copying",
      "SSO eliminates heap allocations for short strings in `std::string`"
    ],
    "allocation": "Allocates `cap + 1` bytes on the heap with geometric growth (`2x`) on expansion; freed via `delete[]` in the destructor.",
    "pointersRefs": "Internally holds `char* buf`. Concatenation or `insert` that triggers growth invalidates saved `c_str()` pointers, references, and iterators.",
    "diagram": "String: \"10 20 30\"   length = 8, capacity = 16 (allocated 17 bytes incl. '\\0')\n\nIndex:  [ 0 ][ 1 ][ 2 ][ 3 ][ 4 ][ 5 ][ 6 ][ 7 ][ 8 ]\nChar:   |'1' ||'0' ||' ' ||'2' ||'0' ||' ' ||'3' ||'0' ||'\\0'|\nAddr:   0x30 0x31 0x32 0x33 0x34 0x35 0x36 0x37 0x38\n                                                 ^--- sentinel null terminator\n\nLength = 8 (excludes '\\0'). Random access s[i] is O(1)."
  },
  "crud": {
    "create": {
      "summary": "Construct an empty string (`\"\"`) or copy an initial C-string literal with a trailing `'\\0'`.",
      "details": [
        "Always guard against `nullptr` when constructing from a `const char*`.",
        "Allocate `length + 1` bytes (or a minimum capacity like 16) and copy characters plus `'\\0'`."
      ]
    },
    "read": {
      "summary": "Read individual characters in `O(1)`, retrieve the C-string in `O(1)`, or search for a substring.",
      "details": [
        "Naive substring search is `O(n * m)` worst case; KMP/Z-algorithm guarantees `O(n + m)`."
      ]
    },
    "update": {
      "summary": "Replace a character in place (`O(1)`) or replace a substring (`O(n)` due to shifting/resizing).",
      "details": [
        "Same-length substring replacement overwrites in place with zero shift.",
        "Length-changing replacement shifts the suffix right (longer) or left (shorter)."
      ]
    },
    "deleteOp": {
      "summary": "Erase a character or substring range, shift trailing characters left, and place the new `'\\0'`.",
      "details": [
        "Erasing at the end (`pop_back`) is `O(1)`; erasing at the front or middle is `O(n)`."
      ]
    },
    "dryRun": [
      {
        "step": "1. Create empty",
        "operation": "CustomString s()",
        "state": "\"\" (len=0, cap=16)"
      },
      {
        "step": "2. Insert 10, 20, 30, 40, 50",
        "operation": "append(\"10 20 30 40 50\")",
        "state": "\"10 20 30 40 50\" (len=14)"
      },
      {
        "step": "3. Read & search",
        "operation": "read(6), search(\"30\")",
        "state": "s[6]='3', pos(\"30\")=6"
      },
      {
        "step": "4. Update 30 to 35",
        "operation": "replace(\"30\", \"35\")",
        "state": "\"10 20 35 40 50\" (len=14)"
      },
      {
        "step": "5. Delete 20",
        "operation": "erase(\"20 \")",
        "state": "\"10 35 40 50\" (len=11)"
      },
      {
        "step": "6. Display final",
        "operation": "display()",
        "state": "\"10 35 40 50\" (len=11)"
      }
    ],
    "specialCases": {
      "summary": "String pitfalls center on null termination, encoding width, naive search complexity, and accidental copies.",
      "limitations": [
        {
          "title": "Naive Substring Search O(n·m)",
          "explanation": "Repeatedly matching prefixes against patterns like `\"aaaa...b\"` degrades naive sliding comparison to quadratic time.",
          "workaround": "Use KMP, Z-Algorithm, or Boyer-Moore-Horspool for guaranteed linear-time or sublinear-average search.",
          "complexity": "O(n * m)"
        },
        {
          "title": "Costly Repeated Front/Middle Edits",
          "explanation": "Inserting or erasing near the start shifts the remaining characters on every edit.",
          "workaround": "Build output via append into a new buffer (`O(n)` total) or use a Rope/Gap Buffer for large text editors.",
          "complexity": "O(n)"
        },
        {
          "title": "Missing Null Terminator (C-Strings)",
          "explanation": "Forgetting `'\\0'` causes `printf`, `strlen`, and `strcmp` to read past allocated memory.",
          "workaround": "Always allocate `len + 1` bytes and maintain `buf[len] = '\\0'` as a class invariant, or use `std::string`.",
          "complexity": "Correctness risk"
        },
        {
          "title": "Multi-byte UTF-8 Indexing",
          "explanation": "Non-ASCII Unicode characters span 2–4 bytes in UTF-8, so `s[i]` accesses a byte, not necessarily a full character.",
          "workaround": "Use UTF-8-aware libraries (e.g., ICU) when slicing or counting user-perceived characters.",
          "complexity": "Encoding caveat"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nint getLength(char s[]) {\n    int len = 0;\n    while (s[len] != '\\0') len++;\n    return len;\n}\n\nint searchSub(char s[], char sub[]) {\n    int n = getLength(s), m = getLength(sub);\n    if (m == 0) return 0;\n    for (int i = 0; i <= n - m; i++) {\n        int j = 0;\n        while (j < m && s[i + j] == sub[j]) j++;\n        if (j == m) return i;\n    }\n    return -1;\n}\n\nvoid updateChar(char s[], int pos, char ch) {\n    int n = getLength(s);\n    if (pos < 0 || pos >= n) {\n        cout << \"Invalid index\\n\";\n        return;\n    }\n    s[pos] = ch;\n}\n\nvoid appendStr(char s[], int cap, char extra[]) {\n    int n = getLength(s), m = getLength(extra);\n    if (n + m >= cap) {\n        cout << \"Not enough space\\n\";\n        return;\n    }\n    for (int i = 0; i <= m; i++) s[n + i] = extra[i];\n}\n\nvoid deleteSub(char s[], int pos, int count) {\n    int n = getLength(s);\n    if (pos < 0 || pos >= n || count <= 0) return;\n    if (pos + count > n) count = n - pos;\n    for (int i = pos; i + count <= n; i++) s[i] = s[i + count];\n}\n\nvoid reverseStr(char s[]) {\n    int l = 0, r = getLength(s) - 1;\n    while (l < r) {\n        char temp = s[l];\n        s[l] = s[r];\n        s[r] = temp;\n        l++;\n        r--;\n    }\n}\n\nint main() {\n    char s[100] = \"10 20 30 40 50\";\n    char target[] = \"30\";\n    char extra[] = \" 60\";\n\n    cout << \"Initial: \" << s << \" (len=\" << getLength(s) << \")\\n\";\n    cout << \"Search \\\"30\\\" -> index \" << searchSub(s, target) << \"\\n\";\n\n    updateChar(s, 7, '5');\n    cout << \"After update index 7 to '5': \" << s << \"\\n\";\n\n    appendStr(s, 100, extra);\n    cout << \"After append \\\" 60\\\": \" << s << \"\\n\";\n\n    deleteSub(s, 3, 3);\n    cout << \"After delete(3, 3): \" << s << \"\\n\";\n\n    reverseStr(s);\n    cout << \"After reverse: \" << s << \"\\n\";\n\n    return 0;\n}",
    "scratchOutput": "Initial: 10 20 30 40 50 (len=14)\nSearch \"30\" -> index 6\nAfter update index 7 to '5': 10 20 35 40 50\nAfter append \" 60\": 10 20 35 40 50 60\nAfter delete(3, 3): 10 35 40 50 60\nAfter reverse: 06 05 04 53 01",
    "codeSections": [
      {
        "title": "Length & Null Terminator",
        "explanation": "C-style strings end with `'\\0'`. `getLength()` counts characters until it hits `'\\0'`."
      },
      {
        "title": "Substring Search",
        "explanation": "`searchSub()` slides the pattern across `s` and checks character-by-character, returning the starting index or `-1`."
      },
      {
        "title": "Update & Append",
        "explanation": "`updateChar()` replaces one character in O(1). `appendStr()` copies `extra` including its trailing `'\\0'` onto the end of `s`."
      },
      {
        "title": "Delete Slice & Reverse",
        "explanation": "`deleteSub()` shifts trailing characters (including `'\\0'`) left. `reverseStr()` swaps outer characters inward."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::string",
    "stlNote": "`std::string` (in `<string>`) provides mutable, null-terminated, SSO-accelerated character storage with rich search (`find`, `rfind`), slicing (`substr`), replacement (`replace`), and numeric conversion (`std::stoi`, `std::to_string`) helpers.",
    "stlCode": "#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    string s = \"10 20 30 40 50\";\n    cout << \"Initial: \" << s << \" (len=\" << s.length() << \")\\n\";\n\n    size_t pos = s.find(\"30\");\n    if (pos != string::npos) {\n        cout << \"Found \\\"30\\\" at index \" << pos << \"\\n\";\n        s.replace(pos, 2, \"35\");\n    }\n    cout << \"After replace: \" << s << \"\\n\";\n\n    s.append(\" 60\");\n    cout << \"After append: \" << s << \"\\n\";\n\n    s.erase(3, 3);\n    cout << \"After erase: \" << s << \"\\n\";\n\n    cout << \"Slice(0, 5): \" << s.substr(0, 5) << \"\\n\";\n\n    reverse(s.begin(), s.end());\n    cout << \"After reverse: \" << s << \"\\n\";\n\n    return 0;\n}",
    "stlOutput": "Initial: 10 20 30 40 50 (len=14)\nFound \"30\" at index 6\nAfter replace: 10 20 35 40 50\nAfter append: 10 20 35 40 50 60\nAfter erase: 10 35 40 50 60\nSlice(0, 5): 10 35\nAfter reverse: 06 05 04 53 01",
    "stlHighlights": [
      {
        "aspect": "Declaration",
        "detail": "`std::string s = \"10 20 30\";` uses Small String Optimization to keep short strings off the heap."
      },
      {
        "aspect": "Search",
        "detail": "`s.find(sub)` returns the first index or `std::string::npos` if not found."
      },
      {
        "aspect": "Slicing",
        "detail": "`s.substr(pos, len)` allocates and returns a new `std::string` copy in `O(len)`."
      },
      {
        "aspect": "C Interop",
        "detail": "`s.c_str()` returns a guaranteed null-terminated `const char*` in `O(1)`."
      },
      {
        "aspect": "In-Place Edits",
        "detail": "`replace(pos, count, str)`, `insert(pos, str)`, and `erase(pos, count)` modify the string directly."
      }
    ],
    "codeGuide": {
      "problem": "Implement core string operations (length, substring search, update, append, delete, reverse) on a null-terminated `char` array.",
      "approach": [
        "Store the text in `char s[100]` terminated by `'\\0'`.",
        "Find length by counting until `'\\0'`, and shift characters including `'\\0'` when appending or deleting.",
        "Use naive nested loops for substring search and two pointers to reverse in place."
      ],
      "explanation": [
        {
          "line": "while (s[len] != '\\0') len++;",
          "note": "Counts characters up to the null terminator."
        },
        {
          "line": "while (j < m && s[i + j] == sub[j]) j++;",
          "note": "Matches pattern `sub` starting at position `i`."
        },
        {
          "line": "for (int i = 0; i <= m; i++) s[n + i] = extra[i];",
          "note": "Using `<= m` copies the trailing `'\\0'` too."
        },
        {
          "line": "for (int i = pos; i + count <= n; i++) s[i] = s[i + count];",
          "note": "Shifts remaining characters and `'\\0'` left to erase a slice."
        },
        {
          "line": "while (l < r) { ... l++; r--; }",
          "note": "Swaps front and back characters to reverse the string."
        }
      ],
      "dryRun": [
        {
          "step": "1. Start",
          "detail": "s = \"10 20 30 40 50\", len = 14."
        },
        {
          "step": "2. Search \"30\"",
          "detail": "Matches at index 6."
        },
        {
          "step": "3. Update(7, '5')",
          "detail": "Changes '0' of 30 to '5' -> \"10 20 35 40 50\"."
        },
        {
          "step": "4. Append \" 60\"",
          "detail": "s becomes \"10 20 35 40 50 60\"."
        },
        {
          "step": "5. Delete(3, 3)",
          "detail": "Removes \"20 \" -> \"10 35 40 50 60\"."
        },
        {
          "step": "6. Reverse",
          "detail": "s becomes \"06 05 04 53 01\"."
        }
      ],
      "timeComplexity": "`updateChar` is O(1). `getLength`, `appendStr`, `deleteSub`, and `reverseStr` are O(n). Naive `searchSub` is O(n * m) in the worst case. Extra space is O(1)."
    },
    "stlGuide": {
      "problem": "Use `std::string` to search, replace, append, erase, slice, and reverse text safely.",
      "approach": [
        "Initialize `string s` with `\"10 20 30 40 50\"`.",
        "Use built-in methods `find()`, `replace()`, `append()`, `erase()`, and `substr()`.",
        "Reverse the string in place with `std::reverse()`."
      ],
      "explanation": [
        {
          "line": "size_t pos = s.find(\"30\");",
          "note": "Returns starting index or `string::npos` if missing."
        },
        {
          "line": "s.replace(pos, 2, \"35\");",
          "note": "Replaces 2 characters at `pos` with \"35\"."
        },
        {
          "line": "s.append(\" 60\");",
          "note": "Adds \" 60\" to the end, resizing automatically."
        },
        {
          "line": "s.erase(3, 3);",
          "note": "Deletes 3 characters starting at index 3."
        },
        {
          "line": "s.substr(0, 5)",
          "note": "Returns a new 5-character substring starting at index 0."
        }
      ],
      "dryRun": [
        {
          "step": "1. Init",
          "detail": "s = \"10 20 30 40 50\", len = 14."
        },
        {
          "step": "2. Find & Replace",
          "detail": "Finds \"30\" at index 6, replaces with \"35\" -> \"10 20 35 40 50\"."
        },
        {
          "step": "3. Append & Erase",
          "detail": "Append \" 60\", then erase(3,3) -> \"10 35 40 50 60\"."
        },
        {
          "step": "4. Slice & Reverse",
          "detail": "substr(0,5) is \"10 35\"; reverse gives \"06 05 04 53 01\"."
        }
      ],
      "timeComplexity": "`length()` is O(1). `replace`, `erase`, `substr`, and `reverse` are O(n), and `find` is O(n * m) worst case. Space is O(1) extra for in-place ops."
    }
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Empty string is `O(1)`; copying `n` characters takes `O(n)`."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1)*",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Appending a single char is amortized `O(1)`. Inserting `m` chars in the middle shifts up to `n` chars."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n*m)",
        "space": "O(1)",
        "why": "Naive substring search is `O(n*m)` worst case (`O(n+m)` with KMP/Z-algorithm)."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Direct byte offset `buf[i]`."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Single char overwrite is `O(1)`; length-changing substring replace shifts suffix in `O(n)`."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`pop_back()` is `O(1)`; erasing at start/middle shifts remaining bytes left."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Sequential byte scan over contiguous memory."
      }
    ],
    "note": "`*` denotes amortized `O(1)` character append with geometric growth. In Java/Python, strings are immutable, so even single-character updates create a new `O(n)` copy."
  },
  "practicalUses": {
    "realWorld": [
      "HTTP/JSON/XML serialization and protocol parsing",
      "Full-text search, log filtering, and command-line argument handling",
      "DNA/RNA sequence alignment in bioinformatics"
    ],
    "programming": [
      "Identifiers, configuration keys, paths, and SQL query generation",
      "Formatting diagnostic messages and user-facing templates"
    ],
    "competitive": [
      "String hashing (rolling polynomial hash / Rabin-Karp)",
      "KMP prefix function, Z-algorithm, and Manacher's palindrome algorithm",
      "Trie/Aho-Corasick dictionary matching"
    ],
    "interviews": [
      "Valid Palindrome, Valid Anagram, and Group Anagrams",
      "Longest Substring Without Repeating Characters (sliding window)",
      "Longest Palindromic Substring and Edit Distance (DP)"
    ],
    "algorithms": [
      "KMP (Knuth-Morris-Pratt)",
      "Rabin-Karp Rolling Hash",
      "Z-Algorithm",
      "Manacher's Algorithm",
      "Levenshtein Edit Distance"
    ],
    "problems": [
      "Find the Index of the First Occurrence in a String",
      "Longest Substring Without Repeating Characters",
      "Minimum Window Substring",
      "Edit Distance"
    ]
  }
});
