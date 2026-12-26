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
    "scratchCode": "#include <cstddef>\n#include <cstring>\n#include <iostream>\n#include <stdexcept>\n\n// Mutable, null-terminated, length-tracked dynamic string.\nclass CustomString {\nprivate:\n    char* buf;\n    std::size_t len;\n    std::size_t cap; // excludes trailing '\\0'\n\n    void ensureCapacity(std::size_t needed) {\n        if (needed <= cap) {\n            return;\n        }\n        std::size_t newCap = (cap == 0) ? 16 : cap;\n        while (newCap < needed) {\n            newCap *= 2;\n        }\n        char* next = new char[newCap + 1];\n        std::memcpy(next, buf, len + 1);\n        delete[] buf;\n        buf = next;\n        cap = newCap;\n    }\n\npublic:\n    explicit CustomString(std::size_t initialCap = 16)\n        : buf(new char[initialCap + 1]), len(0), cap(initialCap) {\n        buf[0] = '\\0';\n    }\n\n    CustomString(const char* text) : buf(nullptr), len(0), cap(0) {\n        const char* src = text ? text : \"\";\n        len = std::strlen(src);\n        cap = (len > 16) ? len : 16;\n        buf = new char[cap + 1];\n        std::memcpy(buf, src, len + 1);\n    }\n\n    CustomString(const CustomString& other)\n        : buf(new char[other.cap + 1]), len(other.len), cap(other.cap) {\n        std::memcpy(buf, other.buf, len + 1);\n    }\n\n    CustomString& operator=(const CustomString& other) {\n        if (this == &other) {\n            return *this;\n        }\n        char* next = new char[other.cap + 1];\n        std::memcpy(next, other.buf, other.len + 1);\n        delete[] buf;\n        buf = next;\n        len = other.len;\n        cap = other.cap;\n        return *this;\n    }\n\n    ~CustomString() {\n        delete[] buf;\n    }\n\n    // CREATE / overwrite content\n    void create(const char* text) {\n        const char* src = text ? text : \"\";\n        std::size_t n = std::strlen(src);\n        ensureCapacity(n);\n        std::memcpy(buf, src, n + 1);\n        len = n;\n    }\n\n    // INSERT: append C-string\n    void insert(const char* text) {\n        if (!text) return;\n        std::size_t addLen = std::strlen(text);\n        ensureCapacity(len + addLen);\n        std::memcpy(buf + len, text, addLen + 1);\n        len += addLen;\n    }\n\n    // READ char at index\n    char read(std::size_t index) const {\n        if (index >= len) {\n            throw std::out_of_range(\"String read index out of bounds\");\n        }\n        return buf[index];\n    }\n\n    // SEARCH substring (naive scan), returns starting index or -1\n    int search(const char* pattern) const {\n        if (!pattern) return -1;\n        std::size_t m = std::strlen(pattern);\n        if (m == 0) return 0;\n        if (m > len) return -1;\n        for (std::size_t i = 0; i <= len - m; ++i) {\n            std::size_t j = 0;\n            while (j < m && buf[i + j] == pattern[j]) {\n                ++j;\n            }\n            if (j == m) {\n                return static_cast<int>(i);\n            }\n        }\n        return -1;\n    }\n\n    // UPDATE single char\n    void update(std::size_t index, char ch) {\n        if (index >= len) {\n            throw std::out_of_range(\"String update index out of bounds\");\n        }\n        buf[index] = ch;\n    }\n\n    // UPDATE first occurrence of oldSub with newSub\n    bool updateSubstring(const char* oldSub, const char* newSub) {\n        int pos = search(oldSub);\n        if (pos == -1 || !newSub) {\n            return false;\n        }\n        std::size_t p = static_cast<std::size_t>(pos);\n        std::size_t oldLen = std::strlen(oldSub);\n        std::size_t newLen = std::strlen(newSub);\n\n        if (newLen > oldLen) {\n            std::size_t diff = newLen - oldLen;\n            ensureCapacity(len + diff);\n            std::memmove(buf + p + newLen, buf + p + oldLen, (len - (p + oldLen)) + 1);\n            len += diff;\n        } else if (newLen < oldLen) {\n            std::size_t diff = oldLen - newLen;\n            std::memmove(buf + p + newLen, buf + p + oldLen, (len - (p + oldLen)) + 1);\n            len -= diff;\n        }\n        std::memcpy(buf + p, newSub, newLen);\n        return true;\n    }\n\n    // DELETE first occurrence of substring\n    bool deleteElement(const char* target) {\n        return updateSubstring(target, \"\");\n    }\n\n    std::size_t size() const { return len; }\n    std::size_t capacity() const { return cap; }\n    const char* c_str() const { return buf; }\n\n    void display(const char* label = \"String\") const {\n        std::cout << label << \" \\\"\" << buf << \"\\\" (len=\" << len << \", cap=\" << cap << \")\\n\";\n    }\n};\n\nint main() {\n    CustomString s;\n    s.display(\"Initial\");\n\n    const char* tokens[] = {\"10\", \" 20\", \" 30\", \" 40\", \" 50\"};\n    for (const char* t : tokens) {\n        s.insert(t);\n    }\n    s.display(\"After Insert\");\n\n    std::cout << \"Read index 6: '\" << s.read(6) << \"'\\n\";\n    std::cout << \"Search \\\"30\\\": index \" << s.search(\"30\") << \"\\n\";\n    std::cout << \"Search \\\"99\\\": index \" << s.search(\"99\") << \"\\n\";\n\n    s.updateSubstring(\"30\", \"35\");\n    s.display(\"After Update 30->35\");\n\n    s.deleteElement(\"20 \");\n    s.display(\"Final\");\n    return 0;\n}\n",
    "scratchOutput": "Initial \"\" (len=0, cap=16)\nAfter Insert \"10 20 30 40 50\" (len=14, cap=16)\nRead index 6: '3'\nSearch \"30\": index 6\nSearch \"99\": index -1\nAfter Update 30->35 \"10 20 35 40 50\" (len=14, cap=16)\nFinal \"10 35 40 50\" (len=11, cap=16)",
    "codeSections": [
      {
        "title": "Buffer & Null-Terminator Invariant",
        "explanation": "Always allocates `cap + 1` bytes so `buf[len] == '\\0'` stays valid after every operation, making `c_str()` `O(1)`."
      },
      {
        "title": "Safe Rule of Three",
        "explanation": "Deep copies `len + 1` bytes via `std::memcpy`, allocates replacement buffer before freeing on assignment, and guards against `nullptr` inputs."
      },
      {
        "title": "Overlap-Safe Replacement",
        "explanation": "`updateSubstring()` uses `std::memmove` (safe for overlapping ranges) to shift the tail right or left before copying the replacement bytes."
      },
      {
        "title": "Substring Search & Delete",
        "explanation": "`search()` implements naive pattern matching; `deleteElement()` cleanly reuses `updateSubstring(target, \"\")`."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::string",
    "stlNote": "`std::string` (in `<string>`) provides mutable, null-terminated, SSO-accelerated character storage with rich search (`find`, `rfind`), slicing (`substr`), replacement (`replace`), and numeric conversion (`std::stoi`, `std::to_string`) helpers.",
    "stlCode": "#include <iostream>\n#include <string>\n\nint main() {\n    std::string s;\n    const char* tokens[] = {\"10\", \" 20\", \" 30\", \" 40\", \" 50\"};\n    for (const char* t : tokens) {\n        s.append(t);\n    }\n    std::cout << \"After Insert \\\"\" << s << \"\\\" (len=\" << s.size() << \")\\n\";\n\n    // Read & Search\n    std::cout << \"Read index 6: '\" << s.at(6) << \"'\\n\";\n    std::size_t pos30 = s.find(\"30\");\n    if (pos30 != std::string::npos) {\n        std::cout << \"Search \\\"30\\\": index \" << pos30 << \"\\n\";\n    }\n\n    // Update 30 -> 35\n    if (pos30 != std::string::npos) {\n        s.replace(pos30, 2, \"35\");\n    }\n    std::cout << \"After Update 30->35 \\\"\" << s << \"\\\" (len=\" << s.size() << \")\\n\";\n\n    // Delete \"20 \"\n    std::size_t pos20 = s.find(\"20 \");\n    if (pos20 != std::string::npos) {\n        s.erase(pos20, 3);\n    }\n    std::cout << \"Final \\\"\" << s << \"\\\" (len=\" << s.size() << \")\\n\";\n\n    return 0;\n}\n",
    "stlOutput": "After Insert \"10 20 30 40 50\" (len=14)\nRead index 6: '3'\nSearch \"30\": index 6\nAfter Update 30->35 \"10 20 35 40 50\" (len=14)\nFinal \"10 35 40 50\" (len=11)",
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
    ]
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
