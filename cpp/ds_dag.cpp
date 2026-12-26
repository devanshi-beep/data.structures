#include <algorithm>
#include <iostream>
#include <queue>
#include <unordered_map>
#include <unordered_set>
#include <vector>

class DAG {
private:
    std::unordered_map<int, std::vector<int>> adj;

    // Checks if 'target' is reachable from 'start' using BFS.
    bool canReach(int start, int target) const {
        if (start == target) return true;
        std::unordered_set<int> visited;
        std::queue<int> q;
        visited.insert(start);
        q.push(start);

        while (!q.empty()) {
            int curr = q.front();
            q.pop();
            std::unordered_map<int, std::vector<int>>::const_iterator it = adj.find(curr);
            if (it == adj.end()) continue;
            for (std::size_t i = 0; i < it->second.size(); ++i) {
                int nxt = it->second[i];
                if (nxt == target) return true;
                if (visited.insert(nxt).second) {
                    q.push(nxt);
                }
            }
        }
        return false;
    }

public:
    bool empty() const {
        return adj.empty();
    }

    std::size_t vertexCount() const {
        return adj.size();
    }

    std::size_t edgeCount() const {
        std::size_t total = 0;
        for (std::unordered_map<int, std::vector<int>>::const_iterator it = adj.begin();
             it != adj.end(); ++it) {
            total += it->second.size();
        }
        return total;
    }

    // CREATE: add a vertex
    bool addVertex(int v) {
        if (adj.find(v) != adj.end()) return false;
        adj[v] = std::vector<int>();
        return true;
    }

    // CREATE: add a directed edge u -> v only if it preserves acyclicity
    bool addEdge(int u, int v) {
        if (u == v) {
            std::cout << "  [Rejected] Self-loop " << u << " -> " << v << " creates a cycle.\n";
            return false;
        }
        if (adj.find(u) == adj.end() || adj.find(v) == adj.end()) {
            std::cout << "  [Rejected] Edge " << u << " -> " << v << " requires both vertices to exist.\n";
            return false;
        }
        std::vector<int>& nbrs = adj[u];
        if (std::find(nbrs.begin(), nbrs.end(), v) != nbrs.end()) {
            std::cout << "  [Rejected] Duplicate edge " << u << " -> " << v << ".\n";
            return false;
        }
        // Adding u -> v forms a cycle iff u is already reachable from v.
        if (canReach(v, u)) {
            std::cout << "  [Rejected] Edge " << u << " -> " << v << " would create a cycle!\n";
            return false;
        }
        nbrs.push_back(v);
        return true;
    }

    // READ: check vertex / edge existence
    bool hasVertex(int v) const {
        return adj.find(v) != adj.end();
    }

    bool hasEdge(int u, int v) const {
        std::unordered_map<int, std::vector<int>>::const_iterator it = adj.find(u);
        if (it == adj.end()) return false;
        return std::find(it->second.begin(), it->second.end(), v) != it->second.end();
    }

    // READ: Kahn's Algorithm for Topological Sort (returns empty if graph empty)
    std::vector<int> topologicalSort() const {
        std::vector<int> order;
        if (adj.empty()) return order;

        std::unordered_map<int, int> indegree;
        std::vector<int> sortedVertices;
        sortedVertices.reserve(adj.size());
        for (std::unordered_map<int, std::vector<int>>::const_iterator it = adj.begin();
             it != adj.end(); ++it) {
            indegree[it->first] = 0;
            sortedVertices.push_back(it->first);
        }
        std::sort(sortedVertices.begin(), sortedVertices.end());

        for (std::unordered_map<int, std::vector<int>>::const_iterator it = adj.begin();
             it != adj.end(); ++it) {
            const std::vector<int>& nbrs = it->second;
            for (std::size_t i = 0; i < nbrs.size(); ++i) {
                ++indegree[nbrs[i]];
            }
        }

        // Min-heap ensures deterministic lexicographically smallest topo order.
        std::priority_queue<int, std::vector<int>, std::greater<int>> ready;
        for (std::size_t i = 0; i < sortedVertices.size(); ++i) {
            int v = sortedVertices[i];
            if (indegree[v] == 0) ready.push(v);
        }

        while (!ready.empty()) {
            int u = ready.top();
            ready.pop();
            order.push_back(u);
            std::unordered_map<int, std::vector<int>>::const_iterator it = adj.find(u);
            if (it == adj.end()) continue;
            for (std::size_t i = 0; i < it->second.size(); ++i) {
                int nxt = it->second[i];
                if (--indegree[nxt] == 0) {
                    ready.push(nxt);
                }
            }
        }
        return order;
    }

    // UPDATE: rename vertex oldVal -> newVal while preserving all incoming/outgoing edges
    bool updateVertex(int oldVal, int newVal) {
        if (adj.find(oldVal) == adj.end() || adj.find(newVal) != adj.end()) {
            return false;
        }
        std::vector<int> outgoing = adj[oldVal];
        adj.erase(oldVal);
        adj[newVal] = outgoing;

        for (std::unordered_map<int, std::vector<int>>::iterator it = adj.begin();
             it != adj.end(); ++it) {
            std::vector<int>& nbrs = it->second;
            for (std::size_t i = 0; i < nbrs.size(); ++i) {
                if (nbrs[i] == oldVal) {
                    nbrs[i] = newVal;
                }
            }
        }
        return true;
    }

    // DELETE: remove a single directed edge u -> v
    bool removeEdge(int u, int v) {
        std::unordered_map<int, std::vector<int>>::iterator it = adj.find(u);
        if (it == adj.end()) return false;
        std::vector<int>& nbrs = it->second;
        std::vector<int>::iterator pos = std::find(nbrs.begin(), nbrs.end(), v);
        if (pos == nbrs.end()) return false;
        nbrs.erase(pos);
        return true;
    }

    // DELETE: remove a vertex and all incident edges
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
            std::cout << "  (empty DAG)\n";
            return;
        }
        std::vector<int> keys;
        keys.reserve(adj.size());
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
    }
};

void printOrder(const std::vector<int>& order) {
    std::cout << "  Topo Order: ";
    for (std::size_t i = 0; i < order.size(); ++i) {
        if (i > 0) std::cout << " -> ";
        std::cout << order[i];
    }
    std::cout << "\n";
}

int main() {
    DAG dag;
    std::cout << "=== DAG CRUD Demo ===\n";
    std::cout << "Step 1 (Empty): vertices=" << dag.vertexCount()
              << ", edges=" << dag.edgeCount() << "\n";

    // Step 2: Insert vertices 10, 20, 30, 40, 50 and dependency edges
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) dag.addVertex(vals[i]);
    dag.addEdge(10, 20);
    dag.addEdge(10, 30);
    dag.addEdge(20, 40);
    dag.addEdge(30, 40);
    dag.addEdge(40, 50);

    std::cout << "\nStep 2 (After Inserts):\n";
    dag.display();
    printOrder(dag.topologicalSort());

    // Step 2b: Cycle-prevention test
    std::cout << "\nCycle Prevention Checks:\n";
    dag.addEdge(50, 10); // Would form 10->20->40->50->10
    dag.addEdge(30, 30); // Self-loop

    // Step 3: Read / Search
    std::cout << "\nStep 3 (Read/Search):\n";
    std::cout << "  hasVertex(30): " << (dag.hasVertex(30) ? "true" : "false") << "\n";
    std::cout << "  hasEdge(20, 40): " << (dag.hasEdge(20, 40) ? "true" : "false") << "\n";
    std::cout << "  hasEdge(40, 20): " << (dag.hasEdge(40, 20) ? "true" : "false") << "\n";

    // Step 4: Update 30 -> 35
    dag.updateVertex(30, 35);
    std::cout << "\nStep 4 (After Update 30 -> 35):\n";
    dag.display();
    printOrder(dag.topologicalSort());

    // Step 5: Delete 20
    dag.removeVertex(20);
    std::cout << "\nStep 5 (After Delete Vertex 20):\n";
    dag.display();
    printOrder(dag.topologicalSort());

    // Step 6: Summary
    std::cout << "\nStep 6 (Final): vertices=" << dag.vertexCount()
              << ", edges=" << dag.edgeCount() << "\n";
    return 0;
}
