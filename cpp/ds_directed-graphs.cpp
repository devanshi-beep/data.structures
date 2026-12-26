#include <algorithm>
#include <iostream>
#include <queue>
#include <stack>
#include <vector>

class DirectedGraph {
    struct OutEdge {
        int toIdx;
        int weight;
        OutEdge* next;
        OutEdge(int t, int w, OutEdge* n) : toIdx(t), weight(w), next(n) {}
    };

    struct Vertex {
        int label;
        OutEdge* outHead;
        Vertex(int l) : label(l), outHead(nullptr) {}
    };

    std::vector<Vertex> vertices;

    int indexOf(int label) const {
        for (std::size_t i = 0; i < vertices.size(); ++i) {
            if (vertices[i].label == label) return static_cast<int>(i);
        }
        return -1;
    }

    static OutEdge* findEdge(OutEdge* head, int targetIdx) {
        while (head != nullptr) {
            if (head->toIdx == targetIdx) return head;
            head = head->next;
        }
        return nullptr;
    }

    static bool eraseEdge(OutEdge*& head, int targetIdx) {
        OutEdge* prev = nullptr;
        OutEdge* curr = head;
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

    static void freeList(OutEdge*& head) {
        while (head != nullptr) {
            OutEdge* tmp = head;
            head = head->next;
            delete tmp;
        }
    }

    std::vector<int> sortedOutNeighbors(int u) const {
        std::vector<int> nbrs;
        OutEdge* curr = vertices[u].outHead;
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
    DirectedGraph() {}

    ~DirectedGraph() {
        for (std::size_t i = 0; i < vertices.size(); ++i) {
            freeList(vertices[i].outHead);
        }
    }

    DirectedGraph(const DirectedGraph&) = delete;
    DirectedGraph& operator=(const DirectedGraph&) = delete;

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
        freeList(vertices[idx].outHead); // drop all outgoing edges

        // Drop all incoming edges pointing to idx and shift indices > idx
        for (std::size_t i = 0; i < vertices.size(); ++i) {
            if (static_cast<int>(i) == idx) continue;
            eraseEdge(vertices[i].outHead, idx);
            OutEdge* curr = vertices[i].outHead;
            while (curr != nullptr) {
                if (curr->toIdx > idx) curr->toIdx -= 1;
                curr = curr->next;
            }
        }
        vertices.erase(vertices.begin() + idx);
        return true;
    }

    // --- Directed Edge CRUD (u -> v ONLY) ---
    bool addEdge(int from, int to, int weight = 1) {
        int ui = indexOf(from);
        int vi = indexOf(to);
        if (ui == -1 || vi == -1) return false;
        if (findEdge(vertices[ui].outHead, vi) != nullptr) return false;
        vertices[ui].outHead = new OutEdge(vi, weight, vertices[ui].outHead);
        return true;
    }

    bool hasEdge(int from, int to) const {
        int ui = indexOf(from);
        int vi = indexOf(to);
        if (ui == -1 || vi == -1) return false;
        return findEdge(vertices[ui].outHead, vi) != nullptr;
    }

    bool updateEdgeWeight(int from, int to, int newWeight) {
        int ui = indexOf(from);
        int vi = indexOf(to);
        if (ui == -1 || vi == -1) return false;
        OutEdge* e = findEdge(vertices[ui].outHead, vi);
        if (e == nullptr) return false;
        e->weight = newWeight;
        return true;
    }

    bool removeEdge(int from, int to) {
        int ui = indexOf(from);
        int vi = indexOf(to);
        if (ui == -1 || vi == -1) return false;
        return eraseEdge(vertices[ui].outHead, vi);
    }

    // --- Degree Queries ---
    int outDegree(int label) const {
        int idx = indexOf(label);
        if (idx == -1) return -1;
        int cnt = 0;
        OutEdge* curr = vertices[idx].outHead;
        while (curr != nullptr) {
            ++cnt;
            curr = curr->next;
        }
        return cnt;
    }

    int inDegree(int label) const {
        int idx = indexOf(label);
        if (idx == -1) return -1;
        int cnt = 0;
        for (std::size_t i = 0; i < vertices.size(); ++i) {
            if (findEdge(vertices[i].outHead, idx) != nullptr) ++cnt;
        }
        return cnt;
    }

    // --- Traversals along directed edges ---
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
            std::vector<int> nbrs = sortedOutNeighbors(u);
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
            std::vector<int> nbrs = sortedOutNeighbors(u);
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
            std::cout << vertices[u].label << " [in=" << inDegree(vertices[u].label)
                      << ", out=" << outDegree(vertices[u].label) << "] -> ";
            std::vector<std::pair<int, int> > nbrs;
            OutEdge* curr = vertices[u].outHead;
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

void printVec(const std::string& label, const std::vector<int>& v) {
    std::cout << label << ": ";
    for (std::size_t i = 0; i < v.size(); ++i) {
        if (i > 0) std::cout << " ";
        std::cout << v[i];
    }
    std::cout << "\n";
}

int main() {
    DirectedGraph dg;
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) dg.addVertex(vals[i]);

    dg.addEdge(10, 20, 3);
    dg.addEdge(10, 30, 5);
    dg.addEdge(20, 40, 2);
    dg.addEdge(30, 40, 4);
    dg.addEdge(40, 50, 1);
    dg.addEdge(50, 30, 6); // back-edge forming a directed cycle 30->40->50->30

    std::cout << "Initial directed graph:\n";
    dg.display();

    std::cout << "hasEdge(10->20): " << (dg.hasEdge(10, 20) ? "true" : "false") << "\n";
    std::cout << "hasEdge(20->10): " << (dg.hasEdge(20, 10) ? "true" : "false") << "\n";
    printVec("BFS(10)", dg.bfs(10));
    printVec("DFS(10)", dg.dfs(10));

    dg.updateVertex(30, 35);
    dg.updateEdgeWeight(10, 35, 8);
    std::cout << "\nAfter updateVertex(30->35) & updateEdgeWeight(10->35, 8):\n";
    dg.display();

    dg.removeEdge(50, 35);
    dg.deleteVertex(20);
    std::cout << "\nAfter removeEdge(50->35) & deleteVertex(20):\n";
    dg.display();
    printVec("BFS(10)", dg.bfs(10));
    return 0;
}
