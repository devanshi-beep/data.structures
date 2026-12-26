#include <iostream>
#include <vector>
#include <algorithm>
#include <functional>
using namespace std;

void printVec(string label, vector<int> v) {
    cout << label << ": ";
    for (int i = 0; i < (int)v.size(); i++) cout << v[i] << " ";
    cout << endl;
}

int main() {
    vector<int> v = {10, 20, 30, 40, 50};

    // Max-heap by default
    make_heap(v.begin(), v.end());
    printVec("Max-heap", v);

    v.push_back(60);
    push_heap(v.begin(), v.end());
    printVec("After push 60", v);

    pop_heap(v.begin(), v.end());
    int mx = v.back();
    v.pop_back();
    cout << "Popped max: " << mx << endl;
    printVec("After pop", v);

    // Min-heap using greater<int>()
    make_heap(v.begin(), v.end(), greater<int>());
    printVec("Min-heap", v);
    cout << "Min top: " << v.front() << endl;
    return 0;
}
