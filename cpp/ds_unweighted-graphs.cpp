#include <algorithm>
#include <iostream>
#include <queue>
#include <stack>
#include <vector>

class UnweightedGraph {
    struct Node {
        int toIdx;
        Node* next;
        Node(int t, Node* n) : toIdx(t), next(n) {}
    };

    struct Vertex {
        int label;
        Node* head;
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

    static bool contains(Node* head, int targetIdx) {
        while (head != nullptr) {
            if (head->toIdx == targetIdx) return true;
            head = head->next;
        }
        return false;
    }

    static bool unlink(Node*& head, int targetIdx) {
        Node* prev = nullptr;
        Node* curr = head;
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

    static void freeList(Node*& head) {
        while (head != nullptr) {
            Node* tmp = head;
            head = head->next;
            delete tmp;
        }
    }

    std::vector<int> sortedNbrs(int u) const {
        std::vector<int> nbrs;
        Node* curr = vertices[u].head;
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
    explicit UnweightedGraph(bool isDirected = false) : directed(isDirected) {}

    ~UnweightedGraph() {
        for (std::size_t i = 0; i < vertices.size(); ++i) {
            freeList(vertices[i].head);
        }
    }

    UnweightedGraph(const UnweightedGraph&) = delete;
    UnweightedGraph& operator=(const UnweightedGraph&) = delete;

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
        freeList(vertices[idx].head);
        for (std::size_t i = 0; i < vertices.size(); ++i) {
            if (static_cast<int>(i) == idx) continue;
            unlink(vertices[i].head, idx);
            Node* curr = vertices[i].head;
            while (curr != nullptr) {
                if (curr->toIdx > idx) curr->toIdx -= 1;
                curr = curr->next;
            }
        }
        vertices.erase(vertices.begin() + idx);
        return true;
    }

    // --- Unweighted Edge CRUD (pure binary connection) ---
    bool addEdge(int u, int v) {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1) return false;
        if (contains(vertices[ui].head, vi)) return false;
        vertices[ui].head = new Node(vi, vertices[ui].head);
        if (!directed && ui != vi) {
            vertices[vi].head = new Node(ui, vertices[vi].head);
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
        if (ok && !directed && ui != vi) unlink(vertices[vi].head, ui);
        return ok;
    }

    // --- Traversals & Exact Shortest Path (minimum edge hops) ---
    std::vector<int> bfs(int startLabel) const {
        std::vector<int> order;
        int start = indexOf(startLabel);
        if (start == -1) return order;
        std::vector<bool> vis(vertices.size(), false);
        std::queue<int> q;
        vis[start] = true;
        q.push(start);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            order.push_back(vertices[u].label);
            std::vector<int> nbrs = sortedNbrs(u);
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
        std::vector<bool> vis(vertices.size(), false);
        std::stack<int> st;
        st.push(start);
        while (!st.empty()) {
            int u = st.top();
            st.pop();
            if (vis[u]) continue;
            vis[u] = true;
            order.push_back(vertices[u].label);
            std::vector<int> nbrs = sortedNbrs(u);
            for (std::size_t i = nbrs.size(); i > 0; --i) {
                if (!vis[nbrs[i - 1]]) st.push(nbrs[i - 1]);
            }
        }
        return order;
    }

    int shortestPathBFS(int srcLabel, int dstLabel, std::vector<int>& outPath) const {
        outPath.clear();
        int src = indexOf(srcLabel);
        int dst = indexOf(dstLabel);
        if (src == -1 || dst == -1) return -1;

        std::vector<int> dist(vertices.size(), -1);
        std::vector<int> parent(vertices.size(), -1);
        std::queue<int> q;
        dist[src] = 0;
        q.push(src);

        while (!q.empty()) {
            int u = q.front();
            q.pop();
            if (u == dst) break;
            std::vector<int> nbrs = sortedNbrs(u);
            for (std::size_t i = 0; i < nbrs.size(); ++i) {
                int v = nbrs[i];
                if (dist[v] == -1) {
                    dist[v] = dist[u] + 1;
                    parent[v] = u;
                    q.push(v);
                }
            }
        }
        if (dist[dst] == -1) return -1;
        for (int curr = dst; curr != -1; curr = parent[curr]) {
            outPath.push_back(vertices[curr].label);
        }
        std::reverse(outPath.begin(), outPath.end());
        return dist[dst];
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
            std::vector<int> nbrs = sortedNbrs(u);
            if (nbrs.empty()) std::cout << "(none)";
            for (std::size_t j = 0; j < nbrs.size(); ++j) {
                if (j > 0) std::cout << ", ";
                std::cout << vertices[nbrs[j]].label;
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
    UnweightedGraph g(false);
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);

    g.addEdge(10, 20);
    g.addEdge(10, 30);
    g.addEdge(20, 40);
    g.addEdge(30, 50);
    g.addEdge(40, 50);

    std::cout << "Initial unweighted graph:\n";
    g.display();
    printVec("BFS(10)", g.bfs(10));
    printVec("DFS(10)", g.dfs(10));

    std::vector<int> path;
    int hops = g.shortestPathBFS(10, 50, path);
    std::cout << "Shortest hops(10 -> 50) = " << hops << " | ";
    printVec("Path", path);

    g.updateVertex(30, 35);
    g.removeEdge(10, 20);
    g.deleteVertex(20);
    std::cout << "\nAfter updateVertex(30->35), removeEdge(10,20) & deleteVertex(20):\n";
    g.display();

    hops = g.shortestPathBFS(10, 40, path);
    std::cout << "Shortest hops(10 -> 40) = " << hops << " | ";
    printVec("Path", path);
    return 0;
}
