#include <iostream>
#include <unordered_set>
#include <vector>
using namespace std;

int main() {
    vector<int> input = {7, 3, 5, 3, 9, 7, 1, 5, 2};
    unordered_set<int> seen;
    vector<int> unique;

    for (int x : input) {
        if (seen.insert(x).second) {
            unique.push_back(x);
        }
    }

    cout << "Input size: " << input.size() << ", Unique size: " << unique.size() << "\n";
    cout << "Order-preserving unique:";
    for (int x : unique) cout << " " << x;
    cout << "\n";
    return 0;
}