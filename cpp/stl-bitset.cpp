#include <iostream>
#include <bitset>
#include <string>
#include <vector>

int main() {
    // Declaration and initialization (index 0 = rightmost / LSB)
    std::bitset<8> a(42);              // 00101010
    std::bitset<8> b(std::string("00001111"));
    std::bitset<8> z;                  // 00000000
    std::cout << "Init a=" << a << " (" << a.to_ulong() << "), b=" << b
              << ", z=" << z << "\n";

    // CREATE / SET bits
    z.set(0);        // bit 0 -> 1
    z.set(3);        // bit 3 -> 1
    z.set(7, true);  // bit 7 -> 1
    std::cout << "After set: z=" << z << "\n";

    // READ & query helpers
    std::cout << "z.test(3)=" << z.test(3) << ", z[1]=" << z[1]
              << ", count=" << z.count() << ", size=" << z.size() << "\n";
    std::cout << "any=" << z.any() << ", all=" << z.all() << ", none=" << z.none() << "\n";
    std::cout << "to_string='" << z.to_string() << "', to_ullong=" << z.to_ullong() << "\n";

    // UPDATE: flip & bitwise operations
    z.flip(0); // 1 -> 0
    std::cout << "After flip(0): z=" << z << "\n";
    std::cout << "a & b = " << (a & b) << "\n";
    std::cout << "a | b = " << (a | b) << "\n";
    std::cout << "a ^ b = " << (a ^ b) << "\n";
    std::cout << "~b    = " << (~b) << "\n";
    std::cout << "b << 2= " << (b << 2) << ", b >> 2 = " << (b >> 2) << "\n";

    // DELETE (clear bit with reset)
    z.reset(7);
    std::cout << "After reset(7): z=" << z << "\n";

    // TRAVERSAL: list indices of set bits (LSB -> MSB)
    std::cout << "Set bit indices in a: ";
    for (std::size_t i = 0; i < a.size(); ++i) {
        if (a.test(i)) std::cout << i << " ";
    }
    std::cout << "\n";

    // Classic interview / CP demo: Subset Sum DP in O(N * Sum / 64)
    std::vector<int> nums = {3, 1, 5};
    std::bitset<16> dp;
    dp.set(0); // sum 0 is always reachable
    for (int x : nums) {
        dp |= (dp << x);
    }
    std::cout << "Reachable sums mask: " << dp << "\n";
    std::cout << "Can form sum 8? " << (dp.test(8) ? "yes" : "no")
              << ", sum 7? " << (dp.test(7) ? "yes" : "no") << "\n";

    return 0;
}
