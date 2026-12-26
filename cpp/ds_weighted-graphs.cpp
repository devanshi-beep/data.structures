#include <algorithm>
#include <functional>
#include <iostream>
#include <limits>
#include <queue>
#include <stack>
#include <vector>

class WeightedGraph {
    struct WEdge {
        int toIdx;
        int weight;
        WEdge* next;
        WEdge(int t, int w, WEdge* n) : toIdx(t), weight(w), next(n) {}
    };

    struct Vertex {
        int label;
        WEdge* head;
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

    static WEdge* findEdge(WEdge* head, int targetIdx) {
        while (head != nullptr) {
            if (head->toIdx == targetIdx) return head;
            head = head->next;
        }
        return nullptr;
    }

    static bool unlinkEdge(WEdge*& head, int targetIdx) {
        WEdge* prev = nullptr;
        WEdge* curr = head;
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

    static void freeList(WEdge*& head) {
        while (head != nullptr) {
            WEdge* tmp = head;
            head = head->next;
            delete tmp;
        }
    }

    std::vector<int> sortedNeighborIndices(int u) const {
        std::vector<int> nbrs;
        WEdge* curr = vertices[u].head;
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
    explicit WeightedGraph(bool isDirected = false) : directed(isDirected) {}

    ~WeightedGraph() {
        for (std::size_t i = 0; i < vertices.size(); ++i) {
            freeList(vertices[i].head);
        }
    }

    WeightedGraph(const WeightedGraph&) = delete;
    WeightedGraph& operator=(const WeightedGraph&) = delete;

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
            unlinkEdge(vertices[i].head, idx);
            WEdge* curr = vertices[i].head;
            while (curr != nullptr) {
                if (curr->toIdx > idx) curr->toIdx -= 1;
                curr = curr->next;
            }
        }
        vertices.erase(vertices.begin() + idx);
        return true;
    }

    // --- Weighted Edge CRUD ---
    bool addEdge(int u, int v, int weight) {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1) return false;
        if (findEdge(vertices[ui].head, vi) != nullptr) return false;
        vertices[ui].head = new WEdge(vi, weight, vertices[ui].head);
        if (!directed && ui != vi) {
            vertices[vi].head = new WEdge(ui, weight, vertices[vi].head);
        }
        return true;
    }

    bool hasEdge(int u, int v) const {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1) return false;
        return findEdge(vertices[ui].head, vi) != nullptr;
    }

    bool getEdgeWeight(int u, int v, int& outWeight) const {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1) return false;
        WEdge* e = findEdge(vertices[ui].head, vi);
        if (e == nullptr) return false;
        outWeight = e->weight;
        return true;
    }

    bool updateEdgeWeight(int u, int v, int newWeight) {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1) return false;
        WEdge* e = findEdge(vertices[ui].head, vi);
        if (e == nullptr) return false;
        e->weight = newWeight;
        if (!directed && ui != vi) {
            WEdge* rev = findEdge(vertices[vi].head, ui);
            if (rev != nullptr) rev->weight = newWeight;
        }
        return true;
    }

    bool removeEdge(int u, int v) {
        int ui = indexOf(u);
        int vi = indexOf(v);
        if (ui == -1 || vi == -1) return false;
        bool ok = unlinkEdge(vertices[ui].head, vi);
        if (ok && !directed && ui != vi) unlinkEdge(vertices[vi].head, ui);
        return ok;
    }

    int totalWeight() const {
        int sum = 0;
        for (std::size_t i = 0; i < vertices.size(); ++i) {
            WEdge* curr = vertices[i].head;
            while (curr != nullptr) {
                sum += curr->weight;
                curr = curr->next;
            }
        }
        return directed ? sum : sum / 2;
    }

    // --- Traversals ---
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
        std::vector<bool> vis(vertices.size(), false);
        std::stack<int> st;
        st.push(start);
        while (!st.empty()) {
            int u = st.top();
            st.pop();
            if (vis[u]) continue;
            vis[u] = true;
            order.push_back(vertices[u].label);
            std::vector<int> nbrs = sortedNeighborIndices(u);
            for (std::size_t i = nbrs.size(); i > 0; --i) {
                if (!vis[nbrs[i - 1]]) st.push(nbrs[i - 1]);
            }
        }
        return order;
    }

    // Dijkstra shortest distances for non-negative edge weights
    std::vector<std::pair<int, int> > dijkstra(int srcLabel) const {
        std::vector<std::pair<int, int> > res;
        int src = indexOf(srcLabel);
        if (src == -1) return res;
        const int INF = std::numeric_limits<int>::max() / 4;
        std::vector<int> dist(vertices.size(), INF);
        typedef std::pair<int, int> P; // (dist, idx)
        std::priority_queue<P, std::vector<P>, std::greater<P> > pq;
        dist[src] = 0;
        pq.push(P(0, src));
        while (!pq.empty()) {
            P top = pq.top();
            pq.pop();
            if (top.first != dist[top.second]) continue;
            WEdge* curr = vertices[top.second].head;
            while (curr != nullptr) {
                int nd = top.first + curr->weight;
                if (nd < dist[curr->toIdx]) {
                    dist[curr->toIdx] = nd;
                    pq.push(P(nd, curr->toIdx));
                }
                curr = curr->next;
            }
        }
        for (std::size_t i = 0; i < vertices.size(); ++i) {
            res.push_back(std::make_pair(vertices[i].label, dist[i]));
        }
        std::sort(res.begin(), res.end());
        return res;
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
            WEdge* curr = vertices[u].head;
            while (curr != nullptr) {
                nbrs.push_back(std::make_pair(vertices[curr->toIdx].label, curr->weight));
                curr = curr->next;
            }
            std::sort(nbrs.begin(), nbrs.end());
            if (nbrs.empty()) std::cout << "(none)";
            for (std::size_t j = 0; j < nbrs.size(); ++j) {
                if (j > 0) std::cout << ", ";
                std::cout << nbrs[j].first << "[w=" << nbrs[j].second << "]";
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
    WeightedGraph wg(false);
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) wg.addVertex(vals[i]);

    wg.addEdge(10, 20, 10);
    wg.addEdge(10, 30, 2);
    wg.addEdge(30, 20, 3);
    wg.addEdge(20, 40, 4);
    wg.addEdge(30, 40, 8);
    wg.addEdge(40, 50, 1);

    std::cout << "Initial weighted graph (totalW=" << wg.totalWeight() << "):\n";
    wg.display();

    int w = 0;
    if (wg.getEdgeWeight(10, 20, w)) std::cout << "weight(10, 20) = " << w << "\n";
    printVec("BFS(10)", wg.bfs(10));
    printVec("DFS(10)", wg.dfs(10));

    std::vector<std::pair<int, int> > dists = wg.dijkstra(10);
    std::cout << "Dijkstra(10): ";
    for (std::size_t i = 0; i < dists.size(); ++i) {
        if (i > 0) std::cout << ", ";
        std::cout << dists[i].first << ":" << dists[i].second;
    }
    std::cout << "\n";

    wg.updateVertex(30, 35);
    wg.updateEdgeWeight(10, 35, 6); // changes shortest path from 10->20 (5 -> 9)!
    std::cout << "\nAfter update(30->35) & updateEdgeWeight(10,35 -> 6):\n";
    wg.display();

    wg.deleteVertex(20);
    std::cout << "\nAfter deleteVertex(20) (totalW=" << wg.totalWeight() << "):\n";
    wg.display();
    return 0;
}
