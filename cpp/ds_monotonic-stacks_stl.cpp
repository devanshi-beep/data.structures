#include <iostream>
#include <stack>
#include <vector>
using namespace std;

vector<int> nextGreaterElement(vector<int> arr) {
    int n = (int)arr.size();
    vector<int> nge(n, -1);
    stack<int> st; // stores indices

    for (int i = 0; i < n; i++) {
        while (!st.empty() && arr[st.top()] < arr[i]) {
            nge[st.top()] = arr[i];
            st.pop();
        }
        st.push(i);
    }
    return nge;
}

int main() {
    vector<int> arr = {2, 1, 2, 4, 3};
    vector<int> nge = nextGreaterElement(arr);

    cout << "NGE({2,1,2,4,3}): ";
    for (int i = 0; i < (int)nge.size(); i++) {
        cout << nge[i] << " ";
    }
    cout << endl;
    return 0;
}