#include <deque>
#include <iostream>
#include <vector>
using namespace std;

vector<int> firstNegativeInWindow(const vector<int>& a, int k) {
    deque<int> dq;
    vector<int> ans;
    for (int i = 0; i < static_cast<int>(a.size()); ++i) {
        if (!dq.empty() && dq.front() <= i - k) {
            dq.pop_front();
        }
        if (a[i] < 0) dq.push_back(i);
        if (i >= k - 1) {
            ans.push_back(dq.empty() ? 0 : a[dq.front()]);
        }
    }
    return ans;
}

int main() {
    vector<int> a = {12, -1, -7, 8, -15, 30, 16, 28};
    int k = 3;
    vector<int> res = firstNegativeInWindow(a, k);
    cout << "First negatives (k=" << k << "): ";
    for (int x : res) cout << x << " ";
    cout << "\n";
    return 0;
}