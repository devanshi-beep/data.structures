#include <iostream>
#include <queue>
#include <vector>
using namespace std;

vector<int> kahnTopoSort(int n, const vector<vector<int>>& adj) {
    vector<int> indeg(n, 0);
    for (int u = 0; u < n; ++u) {
        for (int v : adj[u]) indeg[v]++;
    }
    queue<int> q;
    for (int i = 0; i < n; ++i) {
        if (indeg[i] == 0) q.push(i);
    }
    vector<int> order;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        order.push_back(u);
        for (int v : adj[u]) {
            if (--indeg[v] == 0) q.push(v);
        }
    }
    return (static_cast<int>(order.size()) == n) ? order : vector<int>{};
}

int main() {
    int n = 6;
    vector<vector<int>> adj(n);
    adj[5] = {2, 0};
    adj[4] = {0, 1};
    adj[2] = {3};
    adj[3] = {1};

    vector<int> order = kahnTopoSort(n, adj);
    cout << "Topo Order:";
    for (int v : order) cout << ' ' << v;
    cout << '\n';
    return 0;
}
