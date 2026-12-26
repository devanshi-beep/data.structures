#include <algorithm>
#include <iostream>
#include <queue>
#include <stack>
#include <vector>

class UndirectedGraph {
    struct NeighborNode {
        int toIdx;
        NeighborNode* next;
        NeighborNode(int t, NeighborNode* n) : toIdx(t), next(n) {}
    };

    struct Vertex {
        int label;
        NeighborNode* head;
        Vertex(int l) : label(l), head(nullptr) {}
    };

    std::vector<Vertex> vertices;

    int indexOf(int label) const {
        for (std::size_t i = 0; i < vertices.size(); ++i) {
            if (vertices[i].label == label) return static_cast<int>(i);
        }
        return -1;
    }

    static bool contains(NeighborNode* head, int targetIdx) {
        while (head != nullptr) {
            if (head->toIdx == targetIdx) return true;
            head = head->next;
        }
        return false;
    }

    static bool unlink(NeighborNode*& head, int targetIdx) {
        NeighborNode* prev = nullptr;
        NeighborNode* curr = head;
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

    static void freeList(NeighborNode*& head) {
        while (head != nullptr) {
            NeighborNode* tmp = head;
            head = head->next;
            delete tmp;
        }
    }

    std::vector<int> sortedNeighbors(int u) const {
        std::vector<int> nbrs;
        NeighborNode* curr = vertices[u].head;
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
    UndirectedGraph() {}

    ~UndirectedGraph() {
        for (std::size_t i = 0; i < vertices.size(); ++i) {
            freeList(vertices[i].head);
        }
    }

    UndirectedGraph(const UndirectedGraph&) = delete;
    UndirectedGraph& operator=(const UndirectedGraph&) = delete;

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

        // Every neighbor of idx has a symmetric edge back to idx -> unlink those!
        NeighborNode* curr = vertices[idx].head;
        while (curr != nullptr) {
            if (curr->toIdx != idx) {
                unlink(vertices[curr->toIdx].head, idx);
            }
            curr = curr->next;
        }
        freeList(vertices[idx].head);

        // Shift indices > idx down by 1 in remaining lists
        for (std::size_t i = 0; i < vertices.size(); ++i) {
            if (static_cast<int>(i) == idx) continue;
            NeighborNode* p = vertices[i].head;
            while (p != nullptr) {
                if (p->toIdx > idx) p->toIdx -= 1;
                p = p->next;
            }
        }

        vertices.erase(vertices.begin() + idx);
        return true;
    }

    // --- Symmetric Edge CRUD ({u, v}) ---
    bool addEdge(int u, int v) {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1) return false;
        if (contains(vertices[ui].head, vi)) return false;

        vertices[ui].head = new NeighborNode(vi, vertices[ui].head);
        if (ui != vi) {
            vertices[vi].head = new NeighborNode(ui, vertices[vi].head);
        }
        return true;
    }

    bool hasEdge(int u, int v) const {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1) return false;
        return contains(vertices[ui].head, vi);
    }

    bool removeEdge(int u, int v) {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1) return false;
        bool ok = unlink(vertices[ui].head, vi);
        if (ok && ui != vi) unlink(vertices[vi].head, ui);
        return ok;
    }

    int degree(int label) const {
        int idx = indexOf(label);
        if (idx == -1) return -1;
        int deg = 0;
        NeighborNode* curr = vertices[idx].head;
        while (curr != nullptr) {
            deg += (curr->toIdx == idx) ? 2 : 1; // self-loop contributes 2 by Handshaking Lemma
            curr = curr->next;
        }
        return deg;
    }

    int countComponents() const {
        std::vector<bool> visited(vertices.size(), false);
        int components = 0;
        for (std::size_t s = 0; s < vertices.size(); ++s) {
            if (visited[s]) continue;
            ++components;
            std::queue<int> q;
            visited[s] = true;
            q.push(static_cast<int>(s));
            while (!q.empty()) {
                int u = q.front();
                q.pop();
                NeighborNode* curr = vertices[u].head;
                while (curr != nullptr) {
                    if (!visited[curr->toIdx]) {
                        visited[curr->toIdx] = true;
                        q.push(curr->toIdx);
                    }
                    curr = curr->next;
                }
            }
        }
        return components;
    }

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
            std::vector<int> nbrs = sortedNeighbors(u);
            for (std::size_t i = 0; i < nbrs.size(); ++i) {
                if (!visited[nbrs[i]]) {
                    visited[nbrs[i]] = true;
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
        std::vector<bool> visited(vertices.size(), false);
        std::stack<int> st;
        st.push(start);
        while (!st.empty()) {
            int u = st.top();
            st.pop();
            if (visited[u]) continue;
            visited[u] = true;
            order.push_back(vertices[u].label);
            std::vector<int> nbrs = sortedNeighbors(u);
            for (std::size_t i = nbrs.size(); i > 0; --i) {
                if (!visited[nbrs[i - 1]]) st.push(nbrs[i - 1]);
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
            std::cout << vertices[u].label << " (deg=" << degree(vertices[u].label) << ") -- ";
            std::vector<int> nbrs = sortedNeighbors(u);
            if (nbrs.empty()) {
                std::cout << "(isolated)";
            } else {
                for (std::size_t j = 0; j < nbrs.size(); ++j) {
                    if (j > 0) std::cout << ", ";
                    std::cout << vertices[nbrs[j]].label;
                }
            }
            std::cout << "\n";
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
    UndirectedGraph ug;
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) ug.addVertex(vals[i]);

    ug.addEdge(10, 20);
    ug.addEdge(10, 30);
    ug.addEdge(20, 40);
    ug.addEdge(30, 40);
    ug.addEdge(20, 50);

    std::cout << "Initial undirected graph (components=" << ug.countComponents() << "):\n";
    ug.display();

    std::cout << "hasEdge(10, 20): " << (ug.hasEdge(10, 20) ? "true" : "false") << "\n";
    std::cout << "hasEdge(20, 10): " << (ug.hasEdge(20, 10) ? "true" : "false") << "\n";
    printVec("BFS(10)", ug.bfs(10));
    printVec("DFS(10)", ug.dfs(10));

    ug.updateVertex(30, 35);
    std::cout << "\nAfter updateVertex(30->35):\n";
    ug.display();

    ug.deleteVertex(20); // isolates 50 -> components becomes 2!
    std::cout << "\nAfter deleteVertex(20) (components=" << ug.countComponents() << "):\n";
    ug.display();
    printVec("BFS(10)", ug.bfs(10));
    return 0;
}
