#include <iostream>
#include <vector>
using namespace std;

bool dfsCycle(const vector<vector<int>>& adj, int u, vector<int>& state) {
    state[u] = 1; // visiting (on recursion stack)
    for (int v : adj[u]) {
        if (state[v] == 1) return true;
        if (state[v] == 0 && dfsCycle(adj, v, state)) return true;
    }
    state[u] = 2; // fully processed
    return false;
}

bool hasDirectedCycle(const vector<vector<int>>& adj) {
    int n = static_cast<int>(adj.size());
    vector<int> state(n, 0);
    for (int i = 0; i < n; i++) {
        if (state[i] == 0 && dfsCycle(adj, i, state)) return true;
    }
    return false;
}

int main() {
    vector<vector<int>> dag(4);
    dag[0] = {1, 2};
    dag[1] = {3};
    dag[2] = {3};
    cout << "DAG has cycle: " << (hasDirectedCycle(dag) ? "Yes" : "No") << "\n";

    vector<vector<int>> cyclic(4);
    cyclic[0] = {1};
    cyclic[1] = {2};
    cyclic[2] = {3};
    cyclic[3] = {1}; // back-edge creates cycle 1 -> 2 -> 3 -> 1
    cout << "Cyclic graph has cycle: " << (hasDirectedCycle(cyclic) ? "Yes" : "No") << "\n";
    return 0;
}
