#include <iostream>
#include <vector>
using namespace std;

int main() {
    int V = 5;
    vector<vector<int>> adj(V);
    adj[0] = {1, 2};
    adj[1] = {3};
    adj[2] = {3, 4};
    adj[3] = {4};

    vector<int> inDeg(V, 0), outDeg(V, 0);
    for (int u = 0; u < V; u++) {
        outDeg[u] = static_cast<int>(adj[u].size());
        for (int v : adj[u]) {
            inDeg[v]++;
        }
    }

    int sumIn = 0, sumOut = 0;
    for (int i = 0; i < V; i++) {
        cout << "Vertex " << i << ": in=" << inDeg[i] << ", out=" << outDeg[i] << "\n";
        sumIn += inDeg[i];
        sumOut += outDeg[i];
    }
    cout << "Sum(in)=" << sumIn << ", Sum(out)=" << sumOut << "\n";
    return 0;
}
