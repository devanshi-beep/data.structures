#include <algorithm>
#include <iomanip>
#include <iostream>
#include <queue>
#include <stack>
#include <unordered_map>
#include <unordered_set>
#include <vector>

class SparseGraph {
private:
    std::unordered_map<int, std::vector<int>> adj;
    bool directed;

public:
    explicit SparseGraph(bool isDirected = true) : directed(isDirected) {}

    std::size_t vertexCount() const { return adj.size(); }

    std::size_t edgeCount() const {
        std::size_t total = 0;
        for (std::unordered_map<int, std::vector<int>>::const_iterator it = adj.begin();
             it != adj.end(); ++it) {
            total += it->second.size();
        }
        return directed ? total : total / 2;
    }

    // Density = E / (V * (V - 1)) for directed, or 2E / (V * (V - 1)) for undirected
    double density() const {
        std::size_t v = adj.size();
        if (v < 2) return 0.0;
        double e = static_cast<double>(edgeCount());
        double maxE = static_cast<double>(v) * static_cast<double>(v - 1);
        return directed ? (e / maxE) : ((2.0 * e) / maxE);
    }

    // CREATE: add vertex
    bool addVertex(int v) {
        if (adj.find(v) != adj.end()) return false;
        adj[v] = std::vector<int>();
        return true;
    }

    // CREATE: add edge
    bool addEdge(int u, int v) {
        if (adj.find(u) == adj.end() || adj.find(v) == adj.end()) return false;
        std::vector<int>& nu = adj[u];
        if (std::find(nu.begin(), nu.end(), v) != nu.end()) return false;
        nu.push_back(v);
        if (!directed && u != v) {
            adj[v].push_back(u);
        }
        return true;
    }

    // READ: query vertex / edge
    bool hasVertex(int v) const { return adj.find(v) != adj.end(); }

    bool hasEdge(int u, int v) const {
        std::unordered_map<int, std::vector<int>>::const_iterator it = adj.find(u);
        if (it == adj.end()) return false;
        return std::find(it->second.begin(), it->second.end(), v) != it->second.end();
    }

    // READ: BFS traversal
    std::vector<int> bfs(int start) const {
        std::vector<int> order;
        if (adj.find(start) == adj.end()) return order;
        std::unordered_set<int> visited;
        std::queue<int> q;
        visited.insert(start);
        q.push(start);
        while (!q.empty()) {
            int curr = q.front();
            q.pop();
            order.push_back(curr);
            std::vector<int> nbrs = adj.find(curr)->second;
            std::sort(nbrs.begin(), nbrs.end());
            for (std::size_t i = 0; i < nbrs.size(); ++i) {
                if (visited.insert(nbrs[i]).second) {
                    q.push(nbrs[i]);
                }
            }
        }
        return order;
    }

    // READ: Iterative DFS traversal
    std::vector<int> dfs(int start) const {
        std::vector<int> order;
        if (adj.find(start) == adj.end()) return order;
        std::unordered_set<int> visited;
        std::stack<int> st;
        st.push(start);
        while (!st.empty()) {
            int curr = st.top();
            st.pop();
            if (!visited.insert(curr).second) continue;
            order.push_back(curr);
            std::vector<int> nbrs = adj.find(curr)->second;
            std::sort(nbrs.rbegin(), nbrs.rend()); // push reverse for sorted visit order
            for (std::size_t i = 0; i < nbrs.size(); ++i) {
                if (visited.find(nbrs[i]) == visited.end()) {
                    st.push(nbrs[i]);
                }
            }
        }
        return order;
    }

    // UPDATE: rename vertex oldVal -> newVal
    bool updateVertex(int oldVal, int newVal) {
        if (adj.find(oldVal) == adj.end() || adj.find(newVal) != adj.end()) return false;
        std::vector<int> outgoing = adj[oldVal];
        adj.erase(oldVal);
        adj[newVal] = outgoing;
        for (std::unordered_map<int, std::vector<int>>::iterator it = adj.begin();
             it != adj.end(); ++it) {
            std::vector<int>& nbrs = it->second;
            for (std::size_t i = 0; i < nbrs.size(); ++i) {
                if (nbrs[i] == oldVal) nbrs[i] = newVal;
            }
        }
        return true;
    }

    // DELETE: remove edge
    bool removeEdge(int u, int v) {
        std::unordered_map<int, std::vector<int>>::iterator it = adj.find(u);
        if (it == adj.end()) return false;
        std::vector<int>& nu = it->second;
        std::vector<int>::iterator pos = std::find(nu.begin(), nu.end(), v);
        if (pos == nu.end()) return false;
        nu.erase(pos);
        if (!directed && u != v) {
            std::vector<int>& nv = adj[v];
            nv.erase(std::remove(nv.begin(), nv.end(), u), nv.end());
        }
        return true;
    }

    // DELETE: remove vertex and all incident edges
    bool removeVertex(int v) {
        if (adj.find(v) == adj.end()) return false;
        adj.erase(v);
        for (std::unordered_map<int, std::vector<int>>::iterator it = adj.begin();
             it != adj.end(); ++it) {
            std::vector<int>& nbrs = it->second;
            nbrs.erase(std::remove(nbrs.begin(), nbrs.end(), v), nbrs.end());
        }
        return true;
    }

    void display() const {
        if (adj.empty()) {
            std::cout << "  (empty sparse graph)\n";
            return;
        }
        std::vector<int> keys;
        for (std::unordered_map<int, std::vector<int>>::const_iterator it = adj.begin();
             it != adj.end(); ++it) {
            keys.push_back(it->first);
        }
        std::sort(keys.begin(), keys.end());
        for (std::size_t i = 0; i < keys.size(); ++i) {
            int u = keys[i];
            std::vector<int> nbrs = adj.find(u)->second;
            std::sort(nbrs.begin(), nbrs.end());
            std::cout << "  " << u << " -> [";
            for (std::size_t j = 0; j < nbrs.size(); ++j) {
                if (j > 0) std::cout << ", ";
                std::cout << nbrs[j];
            }
            std::cout << "]\n";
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
    SparseGraph g(true);
    std::cout << "=== Sparse Graph (Adjacency List) CRUD Demo ===\n";
    std::cout << "Step 1 (Empty): V=" << g.vertexCount() << ", E=" << g.edgeCount()
              << ", Density=" << g.density() << "\n";

    // Step 2: Insert vertices 10..50 and only 4 edges (sparse: E << V*(V-1))
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);
    g.addEdge(10, 20);
    g.addEdge(10, 30);
    g.addEdge(30, 40);
    g.addEdge(40, 50);

    std::cout << "\nStep 2 (After Inserts):\n";
    g.display();

    // Step 3: Read / Search / Traversals
    std::cout << "\nStep 3 (Read & Traversals):\n";
    std::cout << "  hasEdge(10, 30): " << (g.hasEdge(10, 30) ? "true" : "false") << "\n";
    std::cout << "  hasEdge(20, 50): " << (g.hasEdge(20, 50) ? "true" : "false") << "\n";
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

    // Step 6: Final traversals
    std::cout << "\nStep 6 (Final):\n";
    printVec("BFS(10)", g.bfs(10));
    return 0;
}
