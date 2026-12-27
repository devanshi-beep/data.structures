#include <iostream>
#include <stack>
#include <vector>
using namespace std;

vector<int> nextGreaterElement(const vector<int>& a) {
    int n = static_cast<int>(a.size());
    vector<int> ans(n, -1);
    stack<int> st;
    for (int i = 0; i < n; ++i) {
        while (!st.empty() && a[i] > a[st.top()]) {
            ans[st.top()] = a[i];
            st.pop();
        }
        st.push(i);
    }
    return ans;
}

int main() {
    vector<int> a = {4, 5, 2, 10, 8};
    vector<int> res = nextGreaterElement(a);
    cout << "NGE:";
    for (int x : res) cout << ' ' << x;
    cout << '\n';
    return 0;
}
