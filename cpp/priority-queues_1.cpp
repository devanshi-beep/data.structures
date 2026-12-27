#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

class MaxHeap {
    vector<int> h;
public:
    bool empty() const { return h.empty(); }

    void push(int val) {
        h.push_back(val);
        int i = static_cast<int>(h.size()) - 1;
        while (i > 0 && h[i] > h[(i - 1) / 2]) {
            swap(h[i], h[(i - 1) / 2]);
            i = (i - 1) / 2;
        }
    }

    int extractMax() {
        int best = h[0];
        h[0] = h.back();
        h.pop_back();
        int n = static_cast<int>(h.size());
        int i = 0;
        while (true) {
            int big = i, l = 2 * i + 1, r = 2 * i + 2;
            if (l < n && h[l] > h[big]) big = l;
            if (r < n && h[r] > h[big]) big = r;
            if (big == i) break;
            swap(h[i], h[big]);
            i = big;
        }
        return best;
    }
};

int main() {
    MaxHeap pq;
    for (int x : {15, 40, 20, 50, 10, 35}) pq.push(x);
    cout << "Extracted descending: ";
    while (!pq.empty()) cout << pq.extractMax() << " ";
    cout << "\n";
    return 0;
}