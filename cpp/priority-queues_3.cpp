#include <functional>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

struct Item {
    int val, row, col;
    bool operator>(const Item& other) const { return val > other.val; }
};

vector<int> mergeKSorted(const vector<vector<int>>& arrays) {
    priority_queue<Item, vector<Item>, greater<Item>> minPQ;
    for (int r = 0; r < static_cast<int>(arrays.size()); ++r) {
        if (!arrays[r].empty()) minPQ.push({arrays[r][0], r, 0});
    }
    vector<int> out;
    while (!minPQ.empty()) {
        Item cur = minPQ.top();
        minPQ.pop();
        out.push_back(cur.val);
        int nextCol = cur.col + 1;
        if (nextCol < static_cast<int>(arrays[cur.row].size())) {
            minPQ.push({arrays[cur.row][nextCol], cur.row, nextCol});
        }
    }
    return out;
}

int main() {
    vector<vector<int>> arrays = {{1, 4, 7}, {2, 5, 8}, {0, 3, 6, 9}};
    vector<int> merged = mergeKSorted(arrays);
    cout << "Merged: ";
    for (int x : merged) cout << x << " ";
    cout << "\n";
    return 0;
}