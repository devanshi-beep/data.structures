#include <iostream>
#include <bitset>
using namespace std;

int main() {
    // 1. Declare an 8-bit bitset (index 0 is rightmost bit)
    bitset<8> b("00101010"); // 42 in binary

    // 2. Read bitset properties
    cout << "Initial: " << b << " (decimal=" << b.to_ulong()
         << ", ones=" << b.count() << ")\n";
    cout << "Bit 1 is: " << b.test(1) << "\n";

    // 3. Create/Set, Update/Flip, Delete/Reset bits
    b.set(0);    // turn bit 0 ON  (0 -> 1)
    b.flip(1);   // toggle bit 1   (1 -> 0)
    b.reset(3);  // turn bit 3 OFF (1 -> 0)
    cout << "Modified: " << b << "\n";

    // 4. Bitwise operations
    bitset<8> mask("00001111");
    cout << "AND mask: " << (b & mask) << "\n";
    cout << "OR  mask: " << (b | mask) << "\n";

    // 5. Traverse bits from left (7) to right (0)
    cout << "Bits: ";
    for (int i = 7; i >= 0; i--) {
        cout << b[i] << " ";
    }
    cout << "\n";

    return 0;
}
