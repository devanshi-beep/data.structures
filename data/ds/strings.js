window.DSA_REGISTER_DS({
  "id": "strings",
  "num": 3,
  "category": "A",
  "title": "Strings",
  "shortDesc": "A contiguous sequence of characters representing text with dynamic length operations.",
  "intro": {
    "what": "A string is a sequence of characters stored contiguously to represent words, sentences, or arbitrary text. In C++, std::string manages the character buffer and length automatically.",
    "howItWorks": "Characters are stored like a dynamic array of char values, supporting O(1) index access, length tracking, and dynamic growth as characters are appended or modified.",
    "characteristics": [
      "O(1) character access by index and O(1) length lookup",
      "Mutable in C++ (std::string), unlike immutable strings in Java/Python",
      "Usually spans a small fixed alphabet (such as 26 letters or 128 ASCII chars)",
      "Supports substring extraction, concatenation, and pattern matching"
    ],
    "whenUsed": "Use strings for all text processing tasks such as parsing input, validating formats, searching for patterns, and representing identifiers or messages."
  },
  "algorithms": [
    {
      "name": "Palindrome Check",
      "explanation": "Uses two pointers from both ends of the string, skipping non-alphanumeric characters and comparing lowercase letters until they meet.",
      "pseudocode": "left = 0, right = len(s) - 1\nwhile left < right:\n    skip non-alphanumeric at left and right\n    if lower(s[left]) != lower(s[right]):\n        return false\n    left = left + 1; right = right - 1\nreturn true",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(1)"
    },
    {
      "name": "Anagram Check",
      "explanation": "Counts character frequencies using a fixed 26-slot array: increments for characters in the first string and decrements for the second. If all counts end at zero, the strings are anagrams.",
      "pseudocode": "if len(a) != len(b): return false\ncount[26] = {0}\nfor i = 0 to len(a) - 1:\n    count[a[i] - 'a'] += 1\n    count[b[i] - 'a'] -= 1\nreturn true if all count[k] == 0 else false",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(1)"
    },
    {
      "name": "Naive Pattern Search",
      "explanation": "Slides the pattern across every possible starting index in the text and compares characters one by one to report all matching positions.",
      "pseudocode": "for i = 0 to len(text) - len(pat):\n    j = 0\n    while j < len(pat) and text[i + j] == pat[j]:\n        j = j + 1\n    if j == len(pat):\n        record match at i",
      "timeComplexity": "O(n * m)",
      "spaceComplexity": "O(1)"
    }
  ],
  "implementations": [
    {
      "name": "Palindrome Check",
      "code": "#include <cctype>\n#include <iostream>\n#include <string>\nusing namespace std;\n\nbool isPalindrome(const string& s) {\n    int left = 0;\n    int right = static_cast<int>(s.size()) - 1;\n    while (left < right) {\n        while (left < right && !isalnum(static_cast<unsigned char>(s[left]))) {\n            left++;\n        }\n        while (left < right && !isalnum(static_cast<unsigned char>(s[right]))) {\n            right--;\n        }\n        if (tolower(static_cast<unsigned char>(s[left])) !=\n            tolower(static_cast<unsigned char>(s[right]))) {\n            return false;\n        }\n        left++;\n        right--;\n    }\n    return true;\n}\n\nint main() {\n    string s1 = \"A man, a plan, a canal: Panama\";\n    string s2 = \"hello world\";\n\n    cout << s1 << \" -> \" << (isPalindrome(s1) ? \"Palindrome\" : \"Not palindrome\") << endl;\n    cout << s2 << \" -> \" << (isPalindrome(s2) ? \"Palindrome\" : \"Not palindrome\") << endl;\n    return 0;\n}",
      "output": "A man, a plan, a canal: Panama -> Palindrome\nhello world -> Not palindrome"
    },
    {
      "name": "Anagram Check",
      "code": "#include <iostream>\n#include <string>\nusing namespace std;\n\nbool areAnagrams(const string& a, const string& b) {\n    if (a.size() != b.size()) {\n        return false;\n    }\n    int count[26] = {0};\n    for (int i = 0; i < static_cast<int>(a.size()); i++) {\n        count[a[i] - 'a']++;\n        count[b[i] - 'a']--;\n    }\n    for (int i = 0; i < 26; i++) {\n        if (count[i] != 0) {\n            return false;\n        }\n    }\n    return true;\n}\n\nint main() {\n    cout << \"listen & silent -> \" << (areAnagrams(\"listen\", \"silent\") ? \"Yes\" : \"No\") << endl;\n    cout << \"apple & paper   -> \" << (areAnagrams(\"apple\", \"paper\") ? \"Yes\" : \"No\") << endl;\n    return 0;\n}",
      "output": "listen & silent -> Yes\napple & paper   -> No"
    },
    {
      "name": "Naive Pattern Search",
      "code": "#include <iostream>\n#include <string>\nusing namespace std;\n\nvoid naiveSearch(const string& text, const string& pattern) {\n    int n = static_cast<int>(text.size());\n    int m = static_cast<int>(pattern.size());\n    bool found = false;\n\n    for (int i = 0; i <= n - m; i++) {\n        int j = 0;\n        while (j < m && text[i + j] == pattern[j]) {\n            j++;\n        }\n        if (j == m) {\n            cout << \"Match at index \" << i << endl;\n            found = true;\n        }\n    }\n    if (!found) {\n        cout << \"No match found\" << endl;\n    }\n}\n\nint main() {\n    string text = \"ababcabcabababd\";\n    string pattern = \"ab\";\n    cout << \"Text: \" << text << \", Pattern: \" << pattern << endl;\n    naiveSearch(text, pattern);\n    return 0;\n}",
      "output": "Text: ababcabcabababd, Pattern: ab\nMatch at index 0\nMatch at index 2\nMatch at index 5\nMatch at index 8\nMatch at index 10\nMatch at index 12"
    }
  ],
  "problems": [
    {
      "name": "Valid Palindrome",
      "description": "Check whether a string reads the same forward and backward after ignoring case and non-alphanumeric characters.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/valid-palindrome/"
    },
    {
      "name": "Valid Anagram",
      "description": "Determine whether two strings contain the exact same characters with the same frequencies.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/valid-anagram/"
    },
    {
      "name": "Longest Substring Without Repeating Characters",
      "description": "Find the length of the longest substring that contains no duplicate characters.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/longest-substring-without-repeating-characters/"
    },
    {
      "name": "Find the Index of the First Occurrence in a String",
      "description": "Return the starting index of the first occurrence of a needle string inside a haystack string.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/"
    }
  ]
});
