#include <deque>
#include <iostream>
#include <vector>
using namespace std;

vector<int> slidingWindowMin(vector<int> arr, int k) {
    int n = (int)arr.size();
    vector<int> ans;
    deque<int> dq; // indices with increasing values

    for (int i = 0; i < n; i++) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && arr[dq.back()] >= arr[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) ans.push_back(arr[dq.front()]);
    }
    return ans;
}

int main() {
    vector<int> arr = {10, 5, 2, 7, 8, 7};
    vector<int> mins = slidingWindowMin(arr, 3);

    cout << "Window Min (k=3): ";
    for (int i = 0; i < (int)mins.size(); i++) {
        cout << mins[i] << " ";
    }
    cout << endl;
    return 0;
}