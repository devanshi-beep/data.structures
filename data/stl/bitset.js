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
  "code": "#include <iostream>\n#include <bitset>\n#include <string>\n#include <vector>\n\nint main() {\n    // Declaration and initialization (index 0 = rightmost / LSB)\n    std::bitset<8> a(42);              // 00101010\n    std::bitset<8> b(std::string(\"00001111\"));\n    std::bitset<8> z;                  // 00000000\n    std::cout << \"Init a=\" << a << \" (\" << a.to_ulong() << \"), b=\" << b\n              << \", z=\" << z << \"\\n\";\n\n    // CREATE / SET bits\n    z.set(0);        // bit 0 -> 1\n    z.set(3);        // bit 3 -> 1\n    z.set(7, true);  // bit 7 -> 1\n    std::cout << \"After set: z=\" << z << \"\\n\";\n\n    // READ & query helpers\n    std::cout << \"z.test(3)=\" << z.test(3) << \", z[1]=\" << z[1]\n              << \", count=\" << z.count() << \", size=\" << z.size() << \"\\n\";\n    std::cout << \"any=\" << z.any() << \", all=\" << z.all() << \", none=\" << z.none() << \"\\n\";\n    std::cout << \"to_string='\" << z.to_string() << \"', to_ullong=\" << z.to_ullong() << \"\\n\";\n\n    // UPDATE: flip & bitwise operations\n    z.flip(0); // 1 -> 0\n    std::cout << \"After flip(0): z=\" << z << \"\\n\";\n    std::cout << \"a & b = \" << (a & b) << \"\\n\";\n    std::cout << \"a | b = \" << (a | b) << \"\\n\";\n    std::cout << \"a ^ b = \" << (a ^ b) << \"\\n\";\n    std::cout << \"~b    = \" << (~b) << \"\\n\";\n    std::cout << \"b << 2= \" << (b << 2) << \", b >> 2 = \" << (b >> 2) << \"\\n\";\n\n    // DELETE (clear bit with reset)\n    z.reset(7);\n    std::cout << \"After reset(7): z=\" << z << \"\\n\";\n\n    // TRAVERSAL: list indices of set bits (LSB -> MSB)\n    std::cout << \"Set bit indices in a: \";\n    for (std::size_t i = 0; i < a.size(); ++i) {\n        if (a.test(i)) std::cout << i << \" \";\n    }\n    std::cout << \"\\n\";\n\n    // Classic interview / CP demo: Subset Sum DP in O(N * Sum / 64)\n    std::vector<int> nums = {3, 1, 5};\n    std::bitset<16> dp;\n    dp.set(0); // sum 0 is always reachable\n    for (int x : nums) {\n        dp |= (dp << x);\n    }\n    std::cout << \"Reachable sums mask: \" << dp << \"\\n\";\n    std::cout << \"Can form sum 8? \" << (dp.test(8) ? \"yes\" : \"no\")\n              << \", sum 7? \" << (dp.test(7) ? \"yes\" : \"no\") << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Init a=00101010 (42), b=00001111, z=00000000\nAfter set: z=10001001\nz.test(3)=1, z[1]=0, count=3, size=8\nany=1, all=0, none=0\nto_string='10001001', to_ullong=137\nAfter flip(0): z=10001000\na & b = 00001010\na | b = 00101111\na ^ b = 00100101\n~b    = 11110000\nb << 2= 00111100, b >> 2 = 00000011\nAfter reset(7): z=00001000\nSet bit indices in a: 1 3 5 \nReachable sums mask: 0000001101111011\nCan form sum 8? yes, sum 7? no",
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
