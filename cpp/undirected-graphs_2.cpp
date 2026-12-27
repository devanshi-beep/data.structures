#include <iostream>
#include <vector>
#include <queue>
using namespace std;

void addEdge(vector<vector<int>>& adj, int u, int v) {
    adj[u].push_back(v);
    adj[v].push_back(u);
}

bool isBipartite(const vector<vector<int>>& adj) {
    int n = static_cast<int>(adj.size());
    vector<int> color(n, -1);
    for (int start = 0; start < n; start++) {
        if (color[start] != -1) continue;
        queue<int> q;
        color[start] = 0;
        q.push(start);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            for (int v : adj[u]) {
                if (color[v] == -1) {
                    color[v] = 1 - color[u];
                    q.push(v);
                } else if (color[v] == color[u]) {
                    return false;
                }
            }
        }
    }
    return true;
}

int main() {
    vector<vector<int>> evenCycle(4);
    addEdge(evenCycle, 0, 1);
    addEdge(evenCycle, 1, 2);
    addEdge(evenCycle, 2, 3);
    addEdge(evenCycle, 3, 0);
    cout << "4-cycle bipartite: " << (isBipartite(evenCycle) ? "Yes" : "No") << "\n";

    vector<vector<int>> oddCycle(3);
    addEdge(oddCycle, 0, 1);
    addEdge(oddCycle, 1, 2);
    addEdge(oddCycle, 2, 0);
    cout << "3-cycle bipartite: " << (isBipartite(oddCycle) ? "Yes" : "No") << "\n";
    return 0;
}
