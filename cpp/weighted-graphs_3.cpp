#include <iostream>
#include <vector>
#include <queue>
using namespace std;

typedef pair<int, int> Pii;

void addEdge(vector<vector<Pii>>& adj, int u, int v, int w) {
    adj[u].push_back(make_pair(v, w));
    adj[v].push_back(make_pair(u, w));
}

int primMST(const vector<vector<Pii>>& adj) {
    int n = static_cast<int>(adj.size());
    vector<bool> inMST(n, false);
    priority_queue<Pii, vector<Pii>, greater<Pii>> pq;
    pq.push(make_pair(0, 0));

    int totalWeight = 0;
    cout << "MST pop order:";
    while (!pq.empty()) {
        int w = pq.top().first;
        int u = pq.top().second;
        pq.pop();
        if (inMST[u]) continue;
        inMST[u] = true;
        totalWeight += w;
        cout << " " << u << "(w=" << w << ")";
        for (size_t i = 0; i < adj[u].size(); i++) {
            int v = adj[u][i].first;
            int wt = adj[u][i].second;
            if (!inMST[v]) pq.push(make_pair(wt, v));
        }
    }
    cout << "\n";
    return totalWeight;
}

int main() {
    int V = 5;
    vector<vector<Pii>> adj(V);
    addEdge(adj, 0, 1, 2);
    addEdge(adj, 0, 3, 6);
    addEdge(adj, 1, 2, 3);
    addEdge(adj, 1, 3, 8);
    addEdge(adj, 1, 4, 5);
    addEdge(adj, 2, 4, 7);

    int total = primMST(adj);
    cout << "Total MST weight: " << total << "\n";
    return 0;
}
