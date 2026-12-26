window.DSA_REGISTER_STL({
  "id": "stl-bitset",
  "title": "std::bitset",
  "header": "<bitset>",
  "underlying": "Fixed-Size Packed Bit Array (Word Array)",
  "shortDesc": "A compile-time fixed-size array of bits packed into machine words, enabling word-parallel O(N/64) bitwise operations.",
  "overview": "`std::bitset<N>` stores `N` boolean flags compactly using `ceil(N / 64)` (or 32-bit) machine words—**8x smaller** than `bool[N]`! Bit index `0` is the **least significant (rightmost) bit**, and index `N - 1` is the **most significant (leftmost) bit**. Because bitwise operators (`&`, `|`, `^`, `~`, `<<`, `>>`) execute across full 64-bit CPU words at once, operations over large bitsets run in **O(N / W)** time (where `W = 64`). Initialization patterns include default all-zeros (`std::bitset<8> b;`), from unsigned integer (`std::bitset<8> b(42);`), and from binary string (`std::bitset<8> b(\"101010\");`).",
  "scratchVsStl": "Manually packing flags into `uint64_t arr[]` requires tedious shift/mask math (`arr[i/64] |= (1ULL << (i%64))`), cross-word shifts, and manual popcount loops. `std::bitset<N>` eliminates every off-by-one bit bug, provides `count()`, `any()`, `all()`, `none()`, `flip()`, `to_string()`, `to_ulong()`, and overloads `&`, `|`, `^`, `~`, `<<`, `>>`, and `<<` stream printing.",
  "crud": {
    "create": "Size `N` is fixed at compile time. Populate via integer constructor, binary string constructor, or `set(pos, val)` (sets bit to `1` by default; `set()` sets all bits to `1`).",
    "read": "O(1) single-bit read with `b[i]` (unchecked), `b.test(i)` (bounds-checked, throws `std::out_of_range`). Query aggregates in O(N/W): `count()` (number of set bits), `any()`, `all()`, `none()`, `size()`. Convert via `to_string()`, `to_ulong()`, `to_ullong()`.",
    "update": "O(1) single-bit mutation: `b[i] = true/false`, `b.set(i)`, `b.reset(i)`, `b.flip(i)`. Word-parallel bulk updates in O(N/W): `set()`, `reset()`, `flip()`, and bitwise ops (`&=`, `|=`, `^=`, `<<=`, `>>=`).",
    "deleteOp": "Bits cannot be physically removed (fixed size `N`). Clear a bit to `0` using `reset(i)` or clear all bits using `reset()`."
  },
  "iterators": "**None.** `std::bitset` does not provide STL iterators (`begin`/`end`), because individual bits are not addressable C++ objects in memory.",
  "traversal": "Index loop from LSB to MSB (`for (std::size_t i = 0; i < b.size(); ++i)`) or MSB to LSB (`for (int i = N - 1; i >= 0; --i)`). Note: printing `std::cout << b` outputs MSB first (index `N - 1` down to `0`).",
  "code": "#include <iostream>\n#include <bitset>\nusing namespace std;\n\nint main() {\n    // 1. Declare an 8-bit bitset (index 0 is rightmost bit)\n    bitset<8> b(\"00101010\"); // 42 in binary\n\n    // 2. Read bitset properties\n    cout << \"Initial: \" << b << \" (decimal=\" << b.to_ulong()\n         << \", ones=\" << b.count() << \")\\n\";\n    cout << \"Bit 1 is: \" << b.test(1) << \"\\n\";\n\n    // 3. Create/Set, Update/Flip, Delete/Reset bits\n    b.set(0);    // turn bit 0 ON  (0 -> 1)\n    b.flip(1);   // toggle bit 1   (1 -> 0)\n    b.reset(3);  // turn bit 3 OFF (1 -> 0)\n    cout << \"Modified: \" << b << \"\\n\";\n\n    // 4. Bitwise operations\n    bitset<8> mask(\"00001111\");\n    cout << \"AND mask: \" << (b & mask) << \"\\n\";\n    cout << \"OR  mask: \" << (b | mask) << \"\\n\";\n\n    // 5. Traverse bits from left (7) to right (0)\n    cout << \"Bits: \";\n    for (int i = 7; i >= 0; i--) {\n        cout << b[i] << \" \";\n    }\n    cout << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Initial: 00101010 (decimal=42, ones=3)\nBit 1 is: 1\nModified: 00100001\nAND mask: 00000001\nOR  mask: 00101111\nBits: 0 0 1 0 0 0 0 1 ",
  "codeGuide": {
    "problem": "Demonstrate creating, reading, setting, flipping, resetting, combining, and traversing fixed-size bits with `std::bitset`.",
    "approach": [
      "Initialize an 8-bit `bitset<8>` from binary string `\"00101010\"` (decimal `42`).",
      "Read its decimal value, number of set bits (`count()`), and bit `1` with `test(1)`.",
      "Set bit `0`, flip bit `1`, reset bit `3`, apply AND/OR masks, and loop from bit `7` down to `0`."
    ],
    "explanation": [
      {
        "line": "bitset<8> b(\"00101010\");",
        "note": "Creates 8 bits; bit `0` is the rightmost (least significant) bit."
      },
      {
        "line": "b.to_ulong(), b.count(), b.test(1)",
        "note": "Converts to integer, counts `1` bits, and bounds-checks bit `1`."
      },
      {
        "line": "b.set(0); b.flip(1); b.reset(3);",
        "note": "Sets a bit to `1`, toggles a bit, and clears a bit to `0`."
      },
      {
        "line": "b & mask, b | mask",
        "note": "Applies fast bitwise AND and OR across all 8 bits at once."
      },
      {
        "line": "for (int i = 7; i >= 0; i--) cout << b[i];",
        "note": "`bitset` has no iterators, so loop by index from MSB to LSB."
      }
    ],
    "dryRun": [
      {
        "step": "1. Create",
        "detail": "`00101010` (`decimal=42`, `ones=3`, `test(1)=1`)."
      },
      {
        "step": "2. Modify",
        "detail": "Set bit `0` (`00101011`), flip bit `1` (`00101001`), reset bit `3` (`00100001`)."
      },
      {
        "step": "3. Bitwise",
        "detail": "`00100001 & 00001111 = 00000001`; OR = `00101111`."
      },
      {
        "step": "4. Traverse",
        "detail": "Prints bits left-to-right: `0 0 1 0 0 0 0 1`."
      }
    ],
    "timeComplexity": "Single-bit operations (`set`, `reset`, `flip`, `test`, `[]`) are **O(1)**. Whole-bitset operations (`count`, `&`, `|`) are **O(N / word_size)**."
  },
  "methods": [
    {
      "name": "set() / set(i, val)",
      "purpose": "Sets all bits to 1, or sets bit `i` to `val` (default `true`).",
      "complexity": "O(N/W) / O(1)"
    },
    {
      "name": "reset() / reset(i)",
      "purpose": "Clears all bits to 0, or clears bit `i`.",
      "complexity": "O(N/W) / O(1)"
    },
    {
      "name": "flip() / flip(i)",
      "purpose": "Toggles all bits or toggles bit `i`.",
      "complexity": "O(N/W) / O(1)"
    },
    {
      "name": "test(i) / operator[](i)",
      "purpose": "Reads bit `i` (`test` throws `std::out_of_range`).",
      "complexity": "O(1)"
    },
    {
      "name": "count()",
      "purpose": "Counts number of `1` bits (popcount).",
      "complexity": "O(N/W)"
    },
    {
      "name": "any() / all() / none()",
      "purpose": "Checks if at least one, all, or zero bits are set.",
      "complexity": "O(N/W)"
    },
    {
      "name": "size()",
      "purpose": "Returns compile-time bit count `N`.",
      "complexity": "O(1)"
    },
    {
      "name": "to_string() / to_ulong() / to_ullong()",
      "purpose": "Converts bitset to binary string or unsigned integer.",
      "complexity": "O(N) / O(1)"
    },
    {
      "name": "&, |, ^, ~, <<, >>",
      "purpose": "Word-parallel bitwise operations across the entire bitset.",
      "complexity": "O(N/W)"
    }
  ],
  "complexities": [
    {
      "op": "Single-bit read/set/reset/flip",
      "time": "O(1)",
      "note": "Single word mask and shift."
    },
    {
      "op": "Bitwise `&`, `|`, `^`, `~`, shifts",
      "time": "O(N / 64)",
      "note": "64x faster than looping over a `bool` array."
    },
    {
      "op": "`count` / `any` / `all` / `none`",
      "time": "O(N / 64)",
      "note": "Uses fast word-level instructions."
    },
    {
      "op": "Memory usage",
      "time": "N / 8 bytes",
      "note": "8x smaller than `std::vector<char>` / `bool[N]`."
    }
  ],
  "interviewUses": [
    "Subset Sum / 0-1 Knapsack DP speedup using `dp |= (dp << x)` in O(N × S / 64).",
    "Bitmask DP, set intersection/union across thousands of elements (e.g., common friends).",
    "Memory-tight visited flags or Sieve of Eratosthenes variants.",
    "Transitive closure / triangle counting in dense graphs (Floyd-Warshall with bitsets)."
  ]
});
