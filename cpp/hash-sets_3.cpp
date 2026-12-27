#include <algorithm>
#include <iostream>
#include <unordered_set>
#include <vector>
using namespace std;

vector<int> intersection(const vector<int>& a, const vector<int>& b) {
    unordered_set<int> inA(a.begin(), a.end());
    vector<int> result;
    for (int y : b) {
        if (inA.erase(y) > 0) {
            result.push_back(y);
        }
    }
    sort(result.begin(), result.end());
    return result;
}

int main() {
    vector<int> a = {4, 9, 5, 4, 2};
    vector<int> b = {9, 4, 9, 8, 4, 2};
    vector<int> res = intersection(a, b);
    cout << "Intersection:";
    for (int x : res) cout << " " << x;
    cout << "\n";
    return 0;
}