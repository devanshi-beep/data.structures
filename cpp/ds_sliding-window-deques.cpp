#include <deque>
#include <iostream>
#include <vector>
using namespace std;

vector<int> slidingWindowMax(int arr[], int n, int k) {
    deque<int> dq; // stores indices, values decreasing front -> back
    vector<int> res;

    for (int i = 0; i < n; i++) {
        // 1. Remove expired index from front
        if (!dq.empty() && dq.front() <= i - k) {
            dq.pop_front();
        }
        // 2. Remove smaller or equal values from back
        while (!dq.empty() && arr[dq.back()] <= arr[i]) {
            dq.pop_back();
        }
        // 3. Push current index
        dq.push_back(i);
        // 4. Record window max once size reaches k
        if (i >= k - 1) {
            res.push_back(arr[dq.front()]);
        }
    }
    return res;
}

int main() {
    int arr[] = {1, 3, -1, -3, 5, 3, 6, 7};
    int n = 8, k = 3;

    vector<int> ans = slidingWindowMax(arr, n, k);

    cout << "Array (k=" << k << "): ";
    for (int i = 0; i < n; i++) cout << arr[i] << " ";
    cout << "\nWindow Max: ";
    for (int i = 0; i < (int)ans.size(); i++) cout << ans[i] << " ";
    cout << endl;
    return 0;
}