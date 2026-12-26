#include <iostream>
#include <set>
using namespace std;

int main() {
    // 1. Declare a sorted multiset (allows duplicates)
    multiset<int> ms = {20, 10, 20, 30};

    // 2. Create (insert duplicate)
    ms.insert(20);

    // 3. Read and search
    cout << "Size: " << ms.size() << ", count(20): " << ms.count(20) << "\n";

    // 4. Update one value (erase by iterator, insert new)
    auto it = ms.find(10);
    if (it != ms.end()) {
        ms.erase(it);
        ms.insert(15);
    }

    // 5. Delete ONE copy of 20 (erase(20) would remove ALL 20s)
    auto one20 = ms.find(20);
    if (one20 != ms.end()) {
        ms.erase(one20);
    }

    // 6. Traverse (sorted ascending)
    cout << "Multiset: ";
    for (int x : ms) {
        cout << x << " ";
    }
    cout << "\n";

    return 0;
}
