#include <algorithm>
#include <iostream>
#include <limits>
#include <queue>
#include <stack>
#include <unordered_map>
#include <vector>

class STLAdjacencyMatrix {
    static const int NO_EDGE;
    bool directed;
    std::vector<int> labels;
    std::unordered_map<int, int> toIdx;
    std::vector<std::vector<int> > mat;

    std::vector<int> sortedNbrs(int u) const {
        std::vector<int> res;
        for (std::size_t v = 0; v < mat[u].size(); ++v) {
            if (mat[u][v] != NO_EDGE) res.push_back(static_cast<int>(v));
        }
        std::sort(res.begin(), res.end(), [&](int a, int b) {
            return labels[a] < labels[b];
        });
        return res;
    }

public:
    explicit STLAdjacencyMatrix(bool isDirected = false) : directed(isDirected) {}

    bool addVertex(int label) {
        if (toIdx.find(label) != toIdx.end()) return false;
        int n = static_cast<int>(labels.size());
        labels.push_back(label);
        toIdx[label] = n;
        for (int i = 0; i < n; ++i) mat[i].push_back(NO_EDGE);
        mat.push_back(std::vector<int>(n + 1, NO_EDGE));
        return true;
    }

    bool findVertex(int label) const {
        return toIdx.find(label) != toIdx.end();
    }

    bool updateVertex(int oldLabel, int newLabel) {
        if (!findVertex(oldLabel) || findVertex(newLabel)) return false;
        int idx = toIdx[oldLabel];
        toIdx.erase(oldLabel);
        toIdx[newLabel] = idx;
        labels[idx] = newLabel;
        return true;
    }

    bool deleteVertex(int label) {
        if (!findVertex(label)) return false;
        int idx = toIdx[label];
        toIdx.erase(label);
        labels.erase(labels.begin() + idx);
        mat.erase(mat.begin() + idx);
        for (std::size_t r = 0; r < mat.size(); ++r) {
            mat[r].erase(mat[r].begin() + idx);
        }
        for (std::size_t i = static_cast<std::size_t>(idx); i < labels.size(); ++i) {
            toIdx[labels[i]] = static_cast<int>(i);
        }
        return true;
    }

    bool addEdge(int u, int v, int w = 1) {
        if (!findVertex(u) || !findVertex(v)) return false;
        int ui = toIdx[u], vi = toIdx[v];
        if (mat[ui][vi] != NO_EDGE) return false;
        mat[ui][vi] = w;
        if (!directed) mat[vi][ui] = w;
        return true;
    }

    bool hasEdge(int u, int v) const {
        if (!findVertex(u) || !findVertex(v)) return false;
        return mat[toIdx.at(u)][toIdx.at(v)] != NO_EDGE;
    }

    bool updateEdgeWeight(int u, int v, int newW) {
        if (!hasEdge(u, v)) return false;
        int ui = toIdx[u], vi = toIdx[v];
        mat[ui][vi] = newW;
        if (!directed) mat[vi][ui] = newW;
        return true;
    }

    bool removeEdge(int u, int v) {
        if (!hasEdge(u, v)) return false;
        int ui = toIdx[u], vi = toIdx[v];
        mat[ui][vi] = NO_EDGE;
        if (!directed) mat[vi][ui] = NO_EDGE;
        return true;
    }

    std::vector<int> bfs(int start) const {
        std::vector<int> order;
        if (!findVertex(start)) return order;
        std::vector<bool> vis(labels.size(), false);
        std::queue<int> q;
        int s = toIdx.at(start);
        vis[s] = true;
        q.push(s);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            order.push_back(labels[u]);
            std::vector<int> nbrs = sortedNbrs(u);
            for (std::size_t i = 0; i < nbrs.size(); ++i) {
                if (!vis[nbrs[i]]) { vis[nbrs[i]] = true; q.push(nbrs[i]); }
            }
        }
        return order;
    }

    std::vector<int> dfs(int start) const {
        std::vector<int> order;
        if (!findVertex(start)) return order;
        std::vector<bool> vis(labels.size(), false);
        std::stack<int> st;
        st.push(toIdx.at(start));
        while (!st.empty()) {
            int u = st.top();
            st.pop();
            if (vis[u]) continue;
            vis[u] = true;
            order.push_back(labels[u]);
            std::vector<int> nbrs = sortedNbrs(u);
            for (std::size_t i = nbrs.size(); i > 0; --i) {
                if (!vis[nbrs[i - 1]]) st.push(nbrs[i - 1]);
            }
        }
        return order;
    }

    void display() const {
        std::cout << "    ";
        for (std::size_t c = 0; c < labels.size(); ++c) {
            std::cout.width(4);
            std::cout << labels[c];
        }
        std::cout << "\n";
        for (std::size_t r = 0; r < labels.size(); ++r) {
            std::cout.width(4);
            std::cout << labels[r];
            for (std::size_t c = 0; c < labels.size(); ++c) {
                std::cout.width(4);
                if (mat[r][c] == NO_EDGE) std::cout << ".";
                else std::cout << mat[r][c];
            }
            std::cout << "\n";
        }
    }
};

const int STLAdjacencyMatrix::NO_EDGE = std::numeric_limits<int>::max() / 4;

int main() {
    STLAdjacencyMatrix g(false);
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);
    g.addEdge(10, 20, 4);
    g.addEdge(10, 30, 2);
    g.addEdge(20, 40, 5);
    g.addEdge(30, 40, 1);
    g.addEdge(30, 50, 7);

    std::cout << "Initial STL adjacency matrix:\n";
    g.display();

    g.updateVertex(30, 35);
    g.updateEdgeWeight(10, 35, 9);
    g.deleteVertex(20);
    std::cout << "\nAfter update(30->35, w=9) & deleteVertex(20):\n";
    g.display();

    std::vector<int> b = g.bfs(10);
    std::cout << "BFS(10): ";
    for (std::size_t i = 0; i < b.size(); ++i) {
        if (i > 0) std::cout << " ";
        std::cout << b[i];
    }
    std::cout << "\n";
    return 0;
}
