#include <algorithm>
#include <iostream>
#include <queue>
#include <stack>
#include <vector>

struct Edge {
    int u;
    int v;
    int w;
    Edge() : u(0), v(0), w(0) {}
    Edge(int from, int to, int weight) : u(from), v(to), w(weight) {}
};

class EdgeListGraph {
    bool directed;
    int* vertices;
    int vCount;
    int vCap;
    Edge* edges;
    int eCount;
    int eCap;

    int findVertexIdx(int label) const {
        for (int i = 0; i < vCount; ++i) {
            if (vertices[i] == label) return i;
        }
        return -1;
    }

    void growVertices() {
        int newCap = vCap * 2;
        int* next = new int[newCap];
        for (int i = 0; i < vCount; ++i) next[i] = vertices[i];
        delete[] vertices;
        vertices = next;
        vCap = newCap;
    }

    void growEdges() {
        int newCap = eCap * 2;
        Edge* next = new Edge[newCap];
        for (int i = 0; i < eCount; ++i) next[i] = edges[i];
        delete[] edges;
        edges = next;
        eCap = newCap;
    }

    int findEdgeIdx(int u, int v) const {
        for (int i = 0; i < eCount; ++i) {
            bool match = (edges[i].u == u && edges[i].v == v) ||
                         (!directed && edges[i].u == v && edges[i].v == u);
            if (match) return i;
        }
        return -1;
    }

    std::vector<int> neighborsOf(int u) const {
        std::vector<int> nbrs;
        for (int i = 0; i < eCount; ++i) {
            if (edges[i].u == u) {
                nbrs.push_back(edges[i].v);
            } else if (!directed && edges[i].v == u) {
                nbrs.push_back(edges[i].u);
            }
        }
        std::sort(nbrs.begin(), nbrs.end());
        return nbrs;
    }

public:
    explicit EdgeListGraph(bool isDirected = false)
        : directed(isDirected), vCount(0), vCap(4), eCount(0), eCap(4) {
        vertices = new int[vCap];
        edges = new Edge[eCap];
    }

    ~EdgeListGraph() {
        delete[] vertices;
        delete[] edges;
    }

    EdgeListGraph(const EdgeListGraph&) = delete;
    EdgeListGraph& operator=(const EdgeListGraph&) = delete;

    // --- Vertex CRUD ---
    bool addVertex(int label) {
        if (findVertexIdx(label) != -1) return false;
        if (vCount == vCap) growVertices();
        vertices[vCount++] = label;
        return true;
    }

    bool findVertex(int label) const {
        return findVertexIdx(label) != -1;
    }

    bool updateVertex(int oldLabel, int newLabel) {
        int idx = findVertexIdx(oldLabel);
        if (idx == -1 || findVertexIdx(newLabel) != -1) return false;
        vertices[idx] = newLabel;
        for (int i = 0; i < eCount; ++i) {
            if (edges[i].u == oldLabel) edges[i].u = newLabel;
            if (edges[i].v == oldLabel) edges[i].v = newLabel;
        }
        return true;
    }

    bool deleteVertex(int label) {
        int idx = findVertexIdx(label);
        if (idx == -1) return false;
        // Shift vertex array
        for (int i = idx; i < vCount - 1; ++i) vertices[i] = vertices[i + 1];
        --vCount;

        // Compact edge list, dropping every edge incident to label
        int write = 0;
        for (int read = 0; read < eCount; ++read) {
            if (edges[read].u != label && edges[read].v != label) {
                edges[write++] = edges[read];
            }
        }
        eCount = write;
        return true;
    }

    // --- Edge CRUD ---
    bool addEdge(int u, int v, int weight = 1) {
        if (!findVertex(u) || !findVertex(v) || findEdgeIdx(u, v) != -1) return false;
        if (eCount == eCap) growEdges();
        edges[eCount++] = Edge(u, v, weight);
        return true;
    }

    bool hasEdge(int u, int v) const {
        return findEdgeIdx(u, v) != -1;
    }

    bool updateEdgeWeight(int u, int v, int newWeight) {
        int idx = findEdgeIdx(u, v);
        if (idx == -1) return false;
        edges[idx].w = newWeight;
        return true;
    }

    bool removeEdge(int u, int v) {
        int idx = findEdgeIdx(u, v);
        if (idx == -1) return false;
        for (int i = idx; i < eCount - 1; ++i) edges[i] = edges[i + 1];
        --eCount;
        return true;
    }

    // --- Kruskal-ready Edge Sorting ---
    void sortByWeight() {
        std::sort(edges, edges + eCount, [](const Edge& a, const Edge& b) {
            if (a.w != b.w) return a.w < b.w;
            if (a.u != b.u) return a.u < b.u;
            return a.v < b.v;
        });
    }

    // --- Traversals (each step scans edge list -> O(V * E)) ---
    std::vector<int> bfs(int startLabel) const {
        std::vector<int> order;
        int start = findVertexIdx(startLabel);
        if (start == -1) return order;
        std::vector<bool> vis(vCount, false);
        std::queue<int> q;
        vis[start] = true;
        q.push(startLabel);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            order.push_back(u);
            std::vector<int> nbrs = neighborsOf(u);
            for (std::size_t i = 0; i < nbrs.size(); ++i) {
                int vi = findVertexIdx(nbrs[i]);
                if (vi != -1 && !vis[vi]) {
                    vis[vi] = true;
                    q.push(nbrs[i]);
                }
            }
        }
        return order;
    }

    std::vector<int> dfs(int startLabel) const {
        std::vector<int> order;
        int start = findVertexIdx(startLabel);
        if (start == -1) return order;
        std::vector<bool> vis(vCount, false);
        std::stack<int> st;
        st.push(startLabel);
        while (!st.empty()) {
            int u = st.top();
            st.pop();
            int ui = findVertexIdx(u);
            if (ui == -1 || vis[ui]) continue;
            vis[ui] = true;
            order.push_back(u);
            std::vector<int> nbrs = neighborsOf(u);
            for (std::size_t i = nbrs.size(); i > 0; --i) {
                int vi = findVertexIdx(nbrs[i - 1]);
                if (vi != -1 && !vis[vi]) st.push(nbrs[i - 1]);
            }
        }
        return order;
    }

    void display() const {
        std::vector<int> vCopy(vertices, vertices + vCount);
        std::sort(vCopy.begin(), vCopy.end());
        std::cout << "Vertices: ";
        for (std::size_t i = 0; i < vCopy.size(); ++i) {
            if (i > 0) std::cout << ", ";
            std::cout << vCopy[i];
        }
        std::cout << "\nEdges (" << eCount << "):\n";
        for (int i = 0; i < eCount; ++i) {
            std::cout << "  (" << edges[i].u << (directed ? " -> " : " -- ")
                      << edges[i].v << ", w=" << edges[i].w << ")\n";
        }
    }
};

void printVec(const std::string& label, const std::vector<int>& v) {
    std::cout << label << ": ";
    for (std::size_t i = 0; i < v.size(); ++i) {
        if (i > 0) std::cout << " ";
        std::cout << v[i];
    }
    std::cout << "\n";
}

int main() {
    EdgeListGraph g(false);
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);

    g.addEdge(10, 20, 4);
    g.addEdge(10, 30, 2);
    g.addEdge(20, 40, 5);
    g.addEdge(30, 40, 1);
    g.addEdge(30, 50, 7);

    std::cout << "Initial edge list:\n";
    g.display();

    g.sortByWeight();
    std::cout << "\nAfter sortByWeight() (Kruskal-ready):\n";
    g.display();

    printVec("BFS(10)", g.bfs(10));
    printVec("DFS(10)", g.dfs(10));

    g.updateVertex(30, 35);
    g.updateEdgeWeight(10, 35, 9);
    std::cout << "\nAfter updateVertex(30->35) & updateEdgeWeight(10,35->9):\n";
    g.display();

    g.removeEdge(10, 20);
    g.deleteVertex(20);
    std::cout << "\nAfter removeEdge(10,20) & deleteVertex(20):\n";
    g.display();
    return 0;
}
