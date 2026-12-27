#include <iostream>
#include <unordered_set>
using namespace std;

int sumSquareDigits(int n) {
    int total = 0;
    while (n > 0) {
        int d = n % 10;
        total += d * d;
        n /= 10;
    }
    return total;
}

bool isHappy(int n) {
    unordered_set<int> seen;
    while (n != 1 && seen.find(n) == seen.end()) {
        seen.insert(n);
        n = sumSquareDigits(n);
    }
    return n == 1;
}

int main() {
    int tests[] = {19, 2, 7, 20};
    for (int n : tests) {
        cout << n << " -> " << (isHappy(n) ? "happy" : "not happy (cycle)") << "\n";
    }
    return 0;
}