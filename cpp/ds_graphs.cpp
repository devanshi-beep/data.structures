#include <algorithm>
#include <iostream>
#include <queue>
#include <stack>
#include <vector>

class Graph {
    struct AdjNode {
        int toIdx;
        int weight;
        AdjNode* next;
        AdjNode(int t, int w, AdjNode* n) : toIdx(t), weight(w), next(n) {}
    };

    struct Vertex {
        int label;
        AdjNode* head;
        Vertex(int l) : label(l), head(nullptr) {}
    };

    bool directed;
    std::vector<Vertex> vertices;

    int indexOf(int label) const {
        for (std::size_t i = 0; i < vertices.size(); ++i) {
            if (vertices[i].label == label) return static_cast<int>(i);
        }
        return -1;
    }

    static bool removeFromList(AdjNode*& head, int targetIdx) {
        AdjNode* prev = nullptr;
        AdjNode* curr = head;
        while (curr != nullptr) {
            if (curr->toIdx == targetIdx) {
                if (prev == nullptr) head = curr->next;
                else prev->next = curr->next;
                delete curr;
                return true;
            }
            prev = curr;
            curr = curr->next;
        }
        return false;
    }

    static void freeList(AdjNode*& head) {
        while (head != nullptr) {
            AdjNode* tmp = head;
            head = head->next;
            delete tmp;
        }
    }

    static AdjNode* findInList(AdjNode* head, int targetIdx) {
        AdjNode* curr = head;
        while (curr != nullptr) {
            if (curr->toIdx == targetIdx) return curr;
            curr = curr->next;
        }
        return nullptr;
    }

    std::vector<int> sortedNeighborIndices(int idx) const {
        std::vector<int> nbrs;
        AdjNode* curr = vertices[idx].head;
        while (curr != nullptr) {
            nbrs.push_back(curr->toIdx);
            curr = curr->next;
        }
        std::sort(nbrs.begin(), nbrs.end(), [&](int a, int b) {
            return vertices[a].label < vertices[b].label;
        });
        return nbrs;
    }

public:
    explicit Graph(bool isDirected = false) : directed(isDirected) {}

    ~Graph() {
        for (std::size_t i = 0; i < vertices.size(); ++i) {
            freeList(vertices[i].head);
        }
    }

    Graph(const Graph&) = delete;
    Graph& operator=(const Graph&) = delete;

    // --- Vertex CRUD ---
    bool addVertex(int label) {
        if (indexOf(label) != -1) return false;
        vertices.push_back(Vertex(label));
        return true;
    }

    bool findVertex(int label) const {
        return indexOf(label) != -1;
    }

    bool updateVertex(int oldLabel, int newLabel) {
        int idx = indexOf(oldLabel);
        if (idx == -1 || indexOf(newLabel) != -1) return false;
        vertices[idx].label = newLabel;
        return true;
    }

    bool deleteVertex(int label) {
        int idx = indexOf(label);
        if (idx == -1) return false;

        // Free target vertex's own outgoing edge list
        freeList(vertices[idx].head);

        // Remove all edges pointing to idx and decrement indices > idx
        for (std::size_t i = 0; i < vertices.size(); ++i) {
            if (static_cast<int>(i) == idx) continue;
            removeFromList(vertices[i].head, idx);
            AdjNode* curr = vertices[i].head;
            while (curr != nullptr) {
                if (curr->toIdx > idx) curr->toIdx -= 1;
                curr = curr->next;
            }
        }

        vertices.erase(vertices.begin() + idx);
        return true;
    }

    // --- Edge CRUD ---
    bool addEdge(int u, int v, int weight = 1) {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1) return false;
        if (findInList(vertices[ui].head, vi) != nullptr) return false;

        vertices[ui].head = new AdjNode(vi, weight, vertices[ui].head);
        if (!directed && ui != vi) {
            vertices[vi].head = new AdjNode(ui, weight, vertices[vi].head);
        }
        return true;
    }

    bool hasEdge(int u, int v) const {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1) return false;
        return findInList(vertices[ui].head, vi) != nullptr;
    }

    bool updateEdgeWeight(int u, int v, int newWeight) {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1) return false;
        AdjNode* e1 = findInList(vertices[ui].head, vi);
        if (e1 == nullptr) return false;
        e1->weight = newWeight;
        if (!directed && ui != vi) {
            AdjNode* e2 = findInList(vertices[vi].head, ui);
            if (e2 != nullptr) e2->weight = newWeight;
        }
        return true;
    }

    bool removeEdge(int u, int v) {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1) return false;
        bool ok = removeFromList(vertices[ui].head, vi);
        if (ok && !directed && ui != vi) {
            removeFromList(vertices[vi].head, ui);
        }
        return ok;
    }

    // --- Traversals (deterministic sorted label order) ---
    std::vector<int> bfs(int startLabel) const {
        std::vector<int> order;
        int start = indexOf(startLabel);
        if (start == -1) return order;

        std::vector<bool> visited(vertices.size(), false);
        std::queue<int> q;
        visited[start] = true;
        q.push(start);

        while (!q.empty()) {
            int u = q.front();
            q.pop();
            order.push_back(vertices[u].label);
            std::vector<int> nbrs = sortedNeighborIndices(u);
            for (std::size_t i = 0; i < nbrs.size(); ++i) {
                int v = nbrs[i];
                if (!visited[v]) {
                    visited[v] = true;
                    q.push(v);
                }
            }
        }
        return order;
    }

    std::vector<int> dfs(int startLabel) const {
        std::vector<int> order;
        int start = indexOf(startLabel);
        if (start == -1) return order;

        std::vector<bool> visited(vertices.size(), false);
        std::stack<int> st;
        st.push(start);

        while (!st.empty()) {
            int u = st.top();
            st.pop();
            if (visited[u]) continue;
            visited[u] = true;
            order.push_back(vertices[u].label);
            std::vector<int> nbrs = sortedNeighborIndices(u);
            for (std::size_t i = nbrs.size(); i > 0; --i) {
                int v = nbrs[i - 1];
                if (!visited[v]) st.push(v);
            }
        }
        return order;
    }

    void display() const {
        std::vector<int> order;
        for (std::size_t i = 0; i < vertices.size(); ++i) order.push_back(static_cast<int>(i));
        std::sort(order.begin(), order.end(), [&](int a, int b) {
            return vertices[a].label < vertices[b].label;
        });
        for (std::size_t i = 0; i < order.size(); ++i) {
            int u = order[i];
            std::cout << vertices[u].label << " -> ";
            std::vector<std::pair<int, int> > nbrs;
            AdjNode* curr = vertices[u].head;
            while (curr != nullptr) {
                nbrs.push_back(std::make_pair(vertices[curr->toIdx].label, curr->weight));
                curr = curr->next;
            }
            std::sort(nbrs.begin(), nbrs.end());
            if (nbrs.empty()) {
                std::cout << "(none)";
            } else {
                for (std::size_t j = 0; j < nbrs.size(); ++j) {
                    if (j > 0) std::cout << ", ";
                    std::cout << nbrs[j].first << "(w=" << nbrs[j].second << ")";
                }
            }
            std::cout << "\n";
        }
    }
};

void printVec(const std::string& label, const std::vector<int>& vec) {
    std::cout << label << ": ";
    for (std::size_t i = 0; i < vec.size(); ++i) {
        if (i > 0) std::cout << " ";
        std::cout << vec[i];
    }
    std::cout << "\n";
}

int main() {
    Graph g(false); // undirected graph

    // Create vertices 10, 20, 30, 40, 50
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);

    // Add edges
    g.addEdge(10, 20, 4);
    g.addEdge(10, 30, 2);
    g.addEdge(20, 40, 5);
    g.addEdge(30, 40, 1);
    g.addEdge(30, 50, 7);

    std::cout << "Initial graph:\n";
    g.display();

    // Read & traverse
    std::cout << "findVertex(30): " << (g.findVertex(30) ? "found" : "missing") << "\n";
    std::cout << "hasEdge(10, 30): " << (g.hasEdge(10, 30) ? "true" : "false") << "\n";
    printVec("BFS(10)", g.bfs(10));
    printVec("DFS(10)", g.dfs(10));

    // Update vertex 30 -> 35 and edge weight (10, 35) -> 9
    g.updateVertex(30, 35);
    g.updateEdgeWeight(10, 35, 9);
    std::cout << "\nAfter updateVertex(30->35) & updateEdgeWeight(10,35->9):\n";
    g.display();

    // Remove edge (10, 20) then delete vertex 20 (cleans up all incident edges)
    g.removeEdge(10, 20);
    g.deleteVertex(20);
    std::cout << "\nAfter removeEdge(10,20) & deleteVertex(20):\n";
    g.display();
    printVec("BFS(10)", g.bfs(10));

    return 0;
}
