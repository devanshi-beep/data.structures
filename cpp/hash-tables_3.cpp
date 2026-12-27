#include <iostream>
#include <vector>
using namespace std;

int divisionHash(int key, int m) {
    return ((key % m) + m) % m;
}

int countCollisions(const vector<int>& keys, int m) {
    vector<int> freq(m, 0);
    int collisions = 0;
    for (int k : keys) {
        int idx = divisionHash(k, m);
        if (freq[idx] > 0) ++collisions;
        ++freq[idx];
    }
    return collisions;
}

int main() {
    vector<int> keys = {12, 18, 24, 30, 36, -6, 13};
    cout << "Composite m = 6:\n";
    for (int k : keys) {
        cout << "  h(" << k << ") = " << divisionHash(k, 6) << "\n";
    }
    cout << "  Collisions: " << countCollisions(keys, 6) << "\n";

    cout << "Prime m = 7:\n";
    for (int k : keys) {
        cout << "  h(" << k << ") = " << divisionHash(k, 7) << "\n";
    }
    cout << "  Collisions: " << countCollisions(keys, 7) << "\n";
    return 0;
}