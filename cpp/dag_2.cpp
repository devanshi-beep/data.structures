#include <climits>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

vector<int> shortestPathDAG(int n, int src, const vector<vector<pair<int, int>>>& adj) {
    vector<int> indeg(n, 0);
    for (int u = 0; u < n; ++u) {
        for (const auto& e : adj[u]) indeg[e.first]++;
    }
    queue<int> q;
    for (int i = 0; i < n; ++i) {
        if (indeg[i] == 0) q.push(i);
    }
    vector<int> topo;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        topo.push_back(u);
        for (const auto& e : adj[u]) {
            if (--indeg[e.first] == 0) q.push(e.first);
        }
    }
    vector<int> dist(n, INT_MAX);
    dist[src] = 0;
    for (int u : topo) {
        if (dist[u] == INT_MAX) continue;
        for (const auto& e : adj[u]) {
            if (dist[u] + e.second < dist[e.first]) {
                dist[e.first] = dist[u] + e.second;
            }
        }
    }
    return dist;
}

int main() {
    int n = 6;
    vector<vector<pair<int, int>>> adj(n);
    adj[0] = {{1, 5}, {2, 3}};
    adj[1] = {{3, 6}, {2, 2}};
    adj[2] = {{4, 4}, {5, 2}, {3, 7}};
    adj[3] = {{4, -1}};
    adj[4] = {{5, -2}};

    vector<int> dist = shortestPathDAG(n, 1, adj);
    cout << "Shortest from 1:";
    for (int d : dist) cout << ' ' << (d == INT_MAX ? -1 : d);
    cout << '\n';
    return 0;
}
