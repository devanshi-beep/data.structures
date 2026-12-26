window.DSA_REGISTER_STL({
  "id": "stl-string",
  "title": "std::string",
  "header": "<string>",
  "underlying": "Contiguous Dynamic Char Buffer (with SSO)",
  "shortDesc": "A mutable, null-terminated dynamic sequence of characters featuring Small String Optimization (SSO) and rich text APIs.",
  "overview": "`std::string` is a typedef for `std::basic_string<char>`. It stores characters contiguously (guaranteed since C++11) and is always null-terminated when accessed via `c_str()`. Most modern implementations apply **Small String Optimization (SSO)**, storing short strings (typically up to 15–22 characters) directly inside the object's inline stack buffer to avoid heap allocation. Initialization patterns include empty (`std::string s;`), literal (`std::string s = \"hello\";`), repeat fill (`std::string s(5, '*');`), substring copy (`std::string t(s, 1, 3);`), and iterator range (`std::string r(s.begin(), s.end());`).",
  "scratchVsStl": "C-style strings (`char*`) are error-prone: fixed buffers risk overflow, `strlen` is O(N) every call, concatenation requires manual `realloc`/`strcat`, and embedded `'\\0'` truncates data. `std::string` tracks `size()` in O(1), grows safely, allows embedded null bytes, supports `==`/`<`/`+`, and integrates directly with `<algorithm>` and `<string>` conversions (`std::stoi`, `std::to_string`).",
  "crud": {
    "create": "Append in amortized O(1) with `push_back(ch)`, `s += \"abc\"`, or `s.append(...)`. Insert in the middle in O(N) via `s.insert(pos, str)`. Note: prefer `s += x` over `s = s + x` to avoid copying the entire string each time.",
    "read": "O(1) character access via `s[i]`, `s.at(i)`, `s.front()`, `s.back()`, and C-string pointer `s.c_str()`. Extract slices with `s.substr(pos, len)`. Search with `s.find(sub)`, `s.rfind(sub)`, `s.find_first_of(chars)` (all return `std::string::npos` if absent).",
    "update": "O(1) single-character mutation with `s[i] = 'X'`. Replace a substring with `s.replace(pos, len, newStr)`. Convert between strings and numbers with `std::to_string`, `std::stoi`, `std::stoll`, `std::stod`.",
    "deleteOp": "Remove last character in O(1) with `pop_back()`. Delete slice in O(N) via `s.erase(pos, len)` or iterator `s.erase(it)`. Remove specific characters with the erase-remove idiom. Empty the string with `clear()`."
  },
  "iterators": "Provides **random-access iterators** (`begin`/`end`, `cbegin`/`cend`, `rbegin`/`rend`). Any reallocation invalidates all iterators, pointers, and references; non-reallocating `insert`/`erase` invalidates iterators at and after the edit position. References from `c_str()`/`data()` are invalidated by any non-const mutating call.",
  "traversal": "Supports index loop `for (std::size_t i = 0; i < s.size(); ++i)`, range-based `for (char c : s)` / `for (char& c : s)`, forward/reverse iterators, and tokenizing via `std::istringstream` or `find`+`substr`.",
  "code": "#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    // 1. Declare and initialize\n    string s = \"hello\";\n\n    // 2. Create (append text)\n    s += \" world\";\n    s.push_back('!');\n\n    // 3. Read and search\n    cout << \"Text: \" << s << \" (length=\" << s.length() << \")\\n\";\n    cout << \"First char: \" << s[0] << \", Substring: \" << s.substr(0, 5) << \"\\n\";\n    auto pos = s.find(\"world\");\n    if (pos != string::npos)\n        cout << \"Found 'world' at index: \" << pos << \"\\n\";\n\n    // 4. Update character and substring\n    s[0] = 'H';\n    s.replace(6, 5, \"C++\");\n\n    // 5. Delete last char\n    s.pop_back();\n\n    // 6. Traverse characters with range-for\n    cout << \"Chars: \";\n    for (char c : s)\n        cout << c << \" \";\n    cout << \"\\n\";\n    return 0;\n}\n",
  "output": "Text: hello world! (length=12)\nFirst char: h, Substring: hello\nFound 'world' at index: 6\nChars: H e l l o   C + + ",
  "codeGuide": {
    "problem": "Demonstrate creating, appending, searching, slicing, updating, deleting, and traversing a `std::string`.",
    "approach": [
      "Start with `\"hello\"`, then append `\" world\"` and `'!'`.",
      "Inspect length, first character, a substring, and search for `\"world\"`.",
      "Uppercase `'h'`, replace `\"world\"` with `\"C++\"`, pop `'!'`, and print each character."
    ],
    "explanation": [
      {
        "line": "s += \" world\"; s.push_back('!');",
        "note": "Appends a string and a single character to the end of `s`."
      },
      {
        "line": "s.substr(0, 5)",
        "note": "Extracts 5 characters starting from index `0` (`\"hello\"`)."
      },
      {
        "line": "s.find(\"world\") != string::npos",
        "note": "Returns the starting index of `\"world\"`, or `string::npos` if not found."
      },
      {
        "line": "s[0] = 'H'; s.replace(6, 5, \"C++\");",
        "note": "Updates one character and replaces 5 characters starting at index `6`."
      },
      {
        "line": "s.pop_back();",
        "note": "Removes the trailing `'!'` character."
      }
    ],
    "dryRun": [
      {
        "step": "1. Create",
        "detail": "`\"hello\"` -> `\"hello world!\"` (length `12`)."
      },
      {
        "step": "2. Read & Search",
        "detail": "`substr(0, 5)=\"hello\"`, `\"world\"` found at index `6`."
      },
      {
        "step": "3. Update & Delete",
        "detail": "`\"hello world!\"` -> `\"Hello C++!\"` -> `\"Hello C++\"`."
      },
      {
        "step": "4. Traverse",
        "detail": "Prints each char separated by spaces: `H e l l o   C + +`."
      }
    ],
    "timeComplexity": "Indexing, `length()`, and `push_back`/`pop_back` are **(amortized) O(1)**. Substring, `replace`, and `find` are **O(N)** (or **O(N*M)** worst case for `find`)."
  },
  "methods": [
    {
      "name": "push_back(c) / +=",
      "purpose": "Appends a character or string in place.",
      "complexity": "Amortized O(1) / O(K)"
    },
    {
      "name": "pop_back()",
      "purpose": "Removes the last character.",
      "complexity": "O(1)"
    },
    {
      "name": "append(str)",
      "purpose": "Appends characters to the end.",
      "complexity": "Amortized O(K)"
    },
    {
      "name": "insert(pos, str)",
      "purpose": "Inserts substring at index `pos`.",
      "complexity": "O(N + K)"
    },
    {
      "name": "erase(pos, len)",
      "purpose": "Deletes `len` characters starting at `pos`.",
      "complexity": "O(N)"
    },
    {
      "name": "replace(pos, len, str)",
      "purpose": "Replaces slice `[pos, pos+len)` with `str`.",
      "complexity": "O(N + K)"
    },
    {
      "name": "substr(pos, len)",
      "purpose": "Returns a new string containing the requested slice.",
      "complexity": "O(len)"
    },
    {
      "name": "find(sub) / rfind(sub)",
      "purpose": "First/last occurrence index, or `std::string::npos`.",
      "complexity": "O(N × M) worst"
    },
    {
      "name": "c_str() / data()",
      "purpose": "Returns null-terminated C-string pointer.",
      "complexity": "O(1)"
    },
    {
      "name": "compare(other)",
      "purpose": "Lexicographical compare (<0, 0, >0).",
      "complexity": "O(min(N, M))"
    },
    {
      "name": "reserve(n) / resize(n)",
      "purpose": "Pre-allocates capacity or changes string length.",
      "complexity": "O(N)"
    }
  ],
  "complexities": [
    {
      "op": "Random access (`[]`, `at`)",
      "time": "O(1)",
      "note": "Contiguous buffer."
    },
    {
      "op": "`push_back` / `pop_back`",
      "time": "Amortized O(1)",
      "note": "Same dynamic growth model as `std::vector<char>`."
    },
    {
      "op": "`s += t` vs `s = s + t`",
      "time": "O(|t|) vs O(|s|+|t|)",
      "note": "Always prefer `+=` inside loops to avoid O(N²) building."
    },
    {
      "op": "`substr(pos, len)`",
      "time": "O(len)",
      "note": "Allocates and copies a new `std::string`."
    },
    {
      "op": "`find(pattern)`",
      "time": "O(N × M) worst",
      "note": "Use KMP/Z-algorithm/rolling hash if worst-case O(N+M) is required."
    },
    {
      "op": "`insert` / `erase` in middle",
      "time": "O(N)",
      "note": "Shifts trailing characters."
    }
  ],
  "interviewUses": [
    "Sliding window substring problems (minimum window, longest unique substring).",
    "Two-pointer palindrome checks, reversals, and in-place string normalization.",
    "Building answers incrementally with `push_back`/`+=` and `pop_back` (e.g., stack-like decoding or backtracking).",
    "Word parsing and splitting with `std::istringstream` or index scanning.",
    "Sorting characters to generate canonical anagram keys (`std::sort(s.begin(), s.end())`)."
  ]
});
