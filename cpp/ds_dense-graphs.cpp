#include <algorithm>
#include <iomanip>
#include <iostream>
#include <queue>
#include <stack>
#include <vector>

class DenseGraph {
private:
    std::vector<int> labels;
    std::vector<std::vector<int>> mat;
    bool directed;

    int indexOf(int v) const {
        for (std::size_t i = 0; i < labels.size(); ++i) {
            if (labels[i] == v) return static_cast<int>(i);
        }
        return -1;
    }

public:
    explicit DenseGraph(bool isDirected = true) : directed(isDirected) {}

    std::size_t vertexCount() const { return labels.size(); }

    std::size_t edgeCount() const {
        std::size_t count = 0;
        for (std::size_t i = 0; i < mat.size(); ++i) {
            for (std::size_t j = 0; j < mat[i].size(); ++j) {
                if (mat[i][j] != 0) ++count;
            }
        }
        return directed ? count : count / 2;
    }

    double density() const {
        std::size_t v = labels.size();
        if (v < 2) return 0.0;
        double e = static_cast<double>(edgeCount());
        double maxE = static_cast<double>(v) * static_cast<double>(v - 1);
        return directed ? (e / maxE) : ((2.0 * e) / maxE);
    }

    // CREATE: add vertex (expands matrix by 1 row and 1 column)
    bool addVertex(int v) {
        if (indexOf(v) != -1) return false;
        labels.push_back(v);
        for (std::size_t i = 0; i < mat.size(); ++i) {
            mat[i].push_back(0);
        }
        mat.push_back(std::vector<int>(labels.size(), 0));
        return true;
    }

    // CREATE: add edge in O(1) once indices are known
    bool addEdge(int u, int v, int weight = 1) {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1 || weight == 0) return false;
        mat[ui][vi] = weight;
        if (!directed && ui != vi) {
            mat[vi][ui] = weight;
        }
        return true;
    }

    // READ: O(1) edge check with indices
    bool hasVertex(int v) const { return indexOf(v) != -1; }

    bool hasEdge(int u, int v) const {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1) return false;
        return mat[ui][vi] != 0;
    }

    // READ: BFS traversal
    std::vector<int> bfs(int start) const {
        std::vector<int> order;
        int si = indexOf(start);
        if (si == -1) return order;
        std::vector<bool> visited(labels.size(), false);
        std::queue<int> q;
        visited[si] = true;
        q.push(si);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            order.push_back(labels[u]);
            for (std::size_t v = 0; v < labels.size(); ++v) {
                if (mat[u][v] != 0 && !visited[v]) {
                    visited[v] = true;
                    q.push(static_cast<int>(v));
                }
            }
        }
        return order;
    }

    // READ: Iterative DFS traversal
    std::vector<int> dfs(int start) const {
        std::vector<int> order;
        int si = indexOf(start);
        if (si == -1) return order;
        std::vector<bool> visited(labels.size(), false);
        std::stack<int> st;
        st.push(si);
        while (!st.empty()) {
            int u = st.top();
            st.pop();
            if (visited[u]) continue;
            visited[u] = true;
            order.push_back(labels[u]);
            for (int v = static_cast<int>(labels.size()) - 1; v >= 0; --v) {
                if (mat[u][v] != 0 && !visited[v]) {
                    st.push(v);
                }
            }
        }
        return order;
    }

    // UPDATE: rename vertex label in place (matrix untouched)
    bool updateVertex(int oldVal, int newVal) {
        int idx = indexOf(oldVal);
        if (idx == -1 || indexOf(newVal) != -1) return false;
        labels[idx] = newVal;
        return true;
    }

    // DELETE: remove edge
    bool removeEdge(int u, int v) {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1 || mat[ui][vi] == 0) return false;
        mat[ui][vi] = 0;
        if (!directed && ui != vi) {
            mat[vi][ui] = 0;
        }
        return true;
    }

    // DELETE: remove vertex (deletes corresponding row and column)
    bool removeVertex(int v) {
        int idx = indexOf(v);
        if (idx == -1) return false;
        labels.erase(labels.begin() + idx);
        mat.erase(mat.begin() + idx);
        for (std::size_t i = 0; i < mat.size(); ++i) {
            mat[i].erase(mat[i].begin() + idx);
        }
        return true;
    }

    void display() const {
        if (labels.empty()) {
            std::cout << "  (empty dense graph)\n";
            return;
        }
        std::cout << "      ";
        for (std::size_t j = 0; j < labels.size(); ++j) {
            std::cout << std::setw(4) << labels[j];
        }
        std::cout << "\n";
        for (std::size_t i = 0; i < labels.size(); ++i) {
            std::cout << std::setw(4) << labels[i] << " |";
            for (std::size_t j = 0; j < mat[i].size(); ++j) {
                std::cout << std::setw(4) << mat[i][j];
            }
            std::cout << "\n";
        }
        std::cout << std::fixed << std::setprecision(3)
                  << "  V=" << vertexCount() << ", E=" << edgeCount()
                  << ", Density=" << density() << "\n";
    }
};

void printVec(const char* label, const std::vector<int>& v) {
    std::cout << "  " << label << ": ";
    for (std::size_t i = 0; i < v.size(); ++i) {
        if (i > 0) std::cout << " -> ";
        std::cout << v[i];
    }
    std::cout << "\n";
}

int main() {
    DenseGraph g(true);
    std::cout << "=== Dense Graph (Adjacency Matrix) CRUD Demo ===\n";
    std::cout << "Step 1 (Empty): V=" << g.vertexCount() << ", E=" << g.edgeCount()
              << ", Density=" << g.density() << "\n";

    // Step 2: Insert 5 vertices and 14 directed edges (high density: 14/20 = 0.700)
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);
    for (int i = 0; i < 5; ++i) {
        for (int j = 0; j < 5; ++j) {
            if (i != j && (i + j) % 3 != 0) {
                g.addEdge(vals[i], vals[j]);
            }
        }
    }

    std::cout << "\nStep 2 (After Inserts):\n";
    g.display();

    // Step 3: Read / O(1) edge checks / Traversals
    std::cout << "\nStep 3 (Read & Traversals):\n";
    std::cout << "  hasEdge(10, 20): " << (g.hasEdge(10, 20) ? "true" : "false") << "\n";
    std::cout << "  hasEdge(10, 30): " << (g.hasEdge(10, 30) ? "true" : "false") << "\n";
    printVec("BFS(10)", g.bfs(10));
    printVec("DFS(10)", g.dfs(10));

    // Step 4: Update vertex 30 -> 35
    g.updateVertex(30, 35);
    std::cout << "\nStep 4 (After Update 30 -> 35):\n";
    g.display();

    // Step 5: Delete vertex 20
    g.removeVertex(20);
    std::cout << "\nStep 5 (After Delete 20):\n";
    g.display();

    // Step 6: Final BFS
    std::cout << "\nStep 6 (Final):\n";
    printVec("BFS(10)", g.bfs(10));
    return 0;
}
