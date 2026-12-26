#include <algorithm>
#include <iostream>
#include <limits>
#include <queue>
#include <stack>
#include <vector>

class AdjacencyMatrixGraph {
    static const int NO_EDGE;
    bool directed;
    int cap;
    int V;
    int* labels;
    int** mat;

    int indexOf(int label) const {
        for (int i = 0; i < V; ++i) {
            if (labels[i] == label) return i;
        }
        return -1;
    }

    void allocateStorage(int newCap) {
        int* newLabels = new int[newCap];
        int** newMat = new int*[newCap];
        for (int i = 0; i < newCap; ++i) {
            newMat[i] = new int[newCap];
            for (int j = 0; j < newCap; ++j) newMat[i][j] = NO_EDGE;
        }
        for (int i = 0; i < V; ++i) {
            newLabels[i] = labels[i];
            for (int j = 0; j < V; ++j) newMat[i][j] = mat[i][j];
        }
        freeStorage();
        labels = newLabels;
        mat = newMat;
        cap = newCap;
    }

    void freeStorage() {
        if (mat != nullptr) {
            for (int i = 0; i < cap; ++i) delete[] mat[i];
            delete[] mat;
            mat = nullptr;
        }
        delete[] labels;
        labels = nullptr;
    }

    std::vector<int> sortedNeighborIndices(int u) const {
        std::vector<int> nbrs;
        for (int v = 0; v < V; ++v) {
            if (mat[u][v] != NO_EDGE) nbrs.push_back(v);
        }
        std::sort(nbrs.begin(), nbrs.end(), [&](int a, int b) {
            return labels[a] < labels[b];
        });
        return nbrs;
    }

public:
    explicit AdjacencyMatrixGraph(bool isDirected = false, int initialCap = 4)
        : directed(isDirected), cap(initialCap < 1 ? 1 : initialCap), V(0), labels(nullptr), mat(nullptr) {
        labels = new int[cap];
        mat = new int*[cap];
        for (int i = 0; i < cap; ++i) {
            mat[i] = new int[cap];
            for (int j = 0; j < cap; ++j) mat[i][j] = NO_EDGE;
        }
    }

    ~AdjacencyMatrixGraph() {
        freeStorage();
    }

    AdjacencyMatrixGraph(const AdjacencyMatrixGraph&) = delete;
    AdjacencyMatrixGraph& operator=(const AdjacencyMatrixGraph&) = delete;

    // --- Vertex CRUD (dynamically resizes V x V matrix) ---
    bool addVertex(int label) {
        if (indexOf(label) != -1) return false;
        if (V == cap) allocateStorage(cap * 2);
        labels[V] = label;
        for (int i = 0; i <= V; ++i) {
            mat[V][i] = NO_EDGE;
            mat[i][V] = NO_EDGE;
        }
        ++V;
        return true;
    }

    bool findVertex(int label) const {
        return indexOf(label) != -1;
    }

    bool updateVertex(int oldLabel, int newLabel) {
        int idx = indexOf(oldLabel);
        if (idx == -1 || indexOf(newLabel) != -1) return false;
        labels[idx] = newLabel;
        return true;
    }

    bool deleteVertex(int label) {
        int idx = indexOf(label);
        if (idx == -1) return false;

        // Shift rows up and columns left to remove row/col idx cleanly
        for (int i = idx; i < V - 1; ++i) labels[i] = labels[i + 1];
        for (int r = idx; r < V - 1; ++r) {
            for (int c = 0; c < V; ++c) mat[r][c] = mat[r + 1][c];
        }
        for (int c = idx; c < V - 1; ++c) {
            for (int r = 0; r < V - 1; ++r) mat[r][c] = mat[r][c + 1];
        }
        --V;
        for (int i = 0; i <= V; ++i) {
            mat[V][i] = NO_EDGE;
            mat[i][V] = NO_EDGE;
        }
        return true;
    }

    // --- O(1) Matrix Edge CRUD (after locating indices) ---
    bool addEdge(int u, int v, int weight = 1) {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1 || mat[ui][vi] != NO_EDGE) return false;
        mat[ui][vi] = weight;
        if (!directed) mat[vi][ui] = weight;
        return true;
    }

    bool hasEdge(int u, int v) const {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1) return false;
        return mat[ui][vi] != NO_EDGE;
    }

    bool updateEdgeWeight(int u, int v, int newWeight) {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1 || mat[ui][vi] == NO_EDGE) return false;
        mat[ui][vi] = newWeight;
        if (!directed) mat[vi][ui] = newWeight;
        return true;
    }

    bool removeEdge(int u, int v) {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1 || mat[ui][vi] == NO_EDGE) return false;
        mat[ui][vi] = NO_EDGE;
        if (!directed) mat[vi][ui] = NO_EDGE;
        return true;
    }

    // Direct O(1) indexed query when caller already knows internal indices
    bool hasEdgeByIndex(int ui, int vi) const {
        if (ui < 0 || ui >= V || vi < 0 || vi >= V) return false;
        return mat[ui][vi] != NO_EDGE;
    }

    // --- Traversals (O(V^2) on Adjacency Matrix) ---
    std::vector<int> bfs(int startLabel) const {
        std::vector<int> order;
        int start = indexOf(startLabel);
        if (start == -1) return order;
        std::vector<bool> vis(V, false);
        std::queue<int> q;
        vis[start] = true;
        q.push(start);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            order.push_back(labels[u]);
            std::vector<int> nbrs = sortedNeighborIndices(u);
            for (std::size_t i = 0; i < nbrs.size(); ++i) {
                if (!vis[nbrs[i]]) {
                    vis[nbrs[i]] = true;
                    q.push(nbrs[i]);
                }
            }
        }
        return order;
    }

    std::vector<int> dfs(int startLabel) const {
        std::vector<int> order;
        int start = indexOf(startLabel);
        if (start == -1) return order;
        std::vector<bool> vis(V, false);
        std::stack<int> st;
        st.push(start);
        while (!st.empty()) {
            int u = st.top();
            st.pop();
            if (vis[u]) continue;
            vis[u] = true;
            order.push_back(labels[u]);
            std::vector<int> nbrs = sortedNeighborIndices(u);
            for (std::size_t i = nbrs.size(); i > 0; --i) {
                if (!vis[nbrs[i - 1]]) st.push(nbrs[i - 1]);
            }
        }
        return order;
    }

    void display() const {
        std::cout << "    ";
        for (int c = 0; c < V; ++c) {
            std::cout.width(4);
            std::cout << labels[c];
        }
        std::cout << "\n";
        for (int r = 0; r < V; ++r) {
            std::cout.width(4);
            std::cout << labels[r];
            for (int c = 0; c < V; ++c) {
                std::cout.width(4);
                if (mat[r][c] == NO_EDGE) std::cout << ".";
                else std::cout << mat[r][c];
            }
            std::cout << "\n";
        }
    }
};

const int AdjacencyMatrixGraph::NO_EDGE = std::numeric_limits<int>::max() / 4;

void printVec(const std::string& label, const std::vector<int>& v) {
    std::cout << label << ": ";
    for (std::size_t i = 0; i < v.size(); ++i) {
        if (i > 0) std::cout << " ";
        std::cout << v[i];
    }
    std::cout << "\n";
}

int main() {
    AdjacencyMatrixGraph g(false, 2); // starts small to demonstrate dynamic resize
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);

    g.addEdge(10, 20, 4);
    g.addEdge(10, 30, 2);
    g.addEdge(20, 40, 5);
    g.addEdge(30, 40, 1);
    g.addEdge(30, 50, 7);

    std::cout << "Initial adjacency matrix:\n";
    g.display();
    std::cout << "hasEdge(10, 30): " << (g.hasEdge(10, 30) ? "true" : "false") << "\n";
    std::cout << "hasEdge(10, 50): " << (g.hasEdge(10, 50) ? "true" : "false") << "\n";
    printVec("BFS(10)", g.bfs(10));
    printVec("DFS(10)", g.dfs(10));

    g.updateVertex(30, 35);
    g.updateEdgeWeight(10, 35, 9);
    std::cout << "\nAfter updateVertex(30->35) & updateEdgeWeight(10,35->9):\n";
    g.display();

    g.deleteVertex(20);
    std::cout << "\nAfter deleteVertex(20) (row/col 20 removed):\n";
    g.display();
    printVec("BFS(10)", g.bfs(10));
    return 0;
}
