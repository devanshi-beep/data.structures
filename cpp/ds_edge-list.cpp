#include <iostream>
#include <queue>
#include <algorithm>
using namespace std;

struct Edge { int u, v, w; };

const int MAXV = 20, MAXE = 100;
int n = 5, eCount = 0;
Edge edges[MAXE];
int label[MAXV] = {10, 20, 30, 40, 50};
bool active[MAXV] = {true, true, true, true, true};

void addEdge(int u, int v, int w) {
    edges[eCount++] = {u, v, w};
}

bool hasEdge(int u, int v) {
    for (int i = 0; i < eCount; i++)
        if ((edges[i].u == u && edges[i].v == v) || (edges[i].u == v && edges[i].v == u))
            return true;
    return false;
}

void updateEdge(int u, int v, int w) {
    for (int i = 0; i < eCount; i++)
        if ((edges[i].u == u && edges[i].v == v) || (edges[i].u == v && edges[i].v == u))
            edges[i].w = w;
}

void removeEdge(int u, int v) {
    for (int i = 0; i < eCount; i++) {
        if ((edges[i].u == u && edges[i].v == v) || (edges[i].u == v && edges[i].v == u)) {
            edges[i] = edges[--eCount];
            return;
        }
    }
}

void removeVertex(int v) {
    active[v] = false;
    int k = 0;
    for (int i = 0; i < eCount; i++)
        if (edges[i].u != v && edges[i].v != v) edges[k++] = edges[i];
    eCount = k;
}

void sortByWeight() {
    for (int i = 0; i < eCount - 1; i++)
        for (int j = 0; j < eCount - 1 - i; j++)
            if (edges[j].w > edges[j + 1].w) swap(edges[j], edges[j + 1]);
}

void display() {
    cout << "Edges (" << eCount << "):\n";
    for (int i = 0; i < eCount; i++)
        cout << "  (" << label[edges[i].u] << " -- " << label[edges[i].v] << ", w=" << edges[i].w << ")\n";
}

void bfs(int start) {
    bool vis[MAXV] = {false}; queue<int> q;
    vis[start] = true; q.push(start);
    cout << "BFS(" << label[start] << "): ";
    while (!q.empty()) {
        int cur = q.front(); q.pop(); cout << label[cur] << " ";
        for (int i = 0; i < eCount; i++) {
            int nxt = (edges[i].u == cur) ? edges[i].v : (edges[i].v == cur ? edges[i].u : -1);
            if (nxt != -1 && active[nxt] && !vis[nxt]) { vis[nxt] = true; q.push(nxt); }
        }
    }
    cout << "\n";
}

int main() {
    addEdge(0, 1, 4); addEdge(0, 2, 2); addEdge(1, 3, 5);
    addEdge(2, 3, 1); addEdge(2, 4, 7);
    cout << "Initial Edge List:\n"; display();
    sortByWeight();
    cout << "\nAfter sortByWeight (Kruskal-ready):\n"; display();
    cout << "hasEdge(10, 30): " << (hasEdge(0, 2) ? "true" : "false") << "\n";
    bfs(0);
    updateEdge(0, 2, 9); removeEdge(1, 3); removeVertex(3);
    cout << "\nAfter update(10-30=9), removeEdge(20-40), removeVertex(40):\n";
    display(); bfs(0);
    return 0;
}
