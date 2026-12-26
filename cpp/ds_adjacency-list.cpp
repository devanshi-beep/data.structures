#include <algorithm>
#include <iostream>
#include <queue>
#include <stack>
#include <vector>

class AdjacencyListGraph {
    struct AdjNode {
        int toLabel;
        int weight;
        AdjNode* next;
        AdjNode(int t, int w, AdjNode* n) : toLabel(t), weight(w), next(n) {}
    };

    struct Bucket {
        int label;
        AdjNode* head;
        Bucket(int l) : label(l), head(nullptr) {}
    };

    bool directed;
    std::vector<Bucket> buckets;

    int findBucket(int label) const {
        for (std::size_t i = 0; i < buckets.size(); ++i) {
            if (buckets[i].label == label) return static_cast<int>(i);
        }
        return -1;
    }

    static AdjNode* findEdge(AdjNode* head, int toLabel) {
        while (head != nullptr) {
            if (head->toLabel == toLabel) return head;
            head = head->next;
        }
        return nullptr;
    }

    static bool unlinkEdge(AdjNode*& head, int toLabel) {
        AdjNode* prev = nullptr;
        AdjNode* curr = head;
        while (curr != nullptr) {
            if (curr->toLabel == toLabel) {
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

    static void freeChain(AdjNode*& head) {
        while (head != nullptr) {
            AdjNode* tmp = head;
            head = head->next;
            delete tmp;
        }
    }

    std::vector<int> sortedNeighbors(int bucketIdx) const {
        std::vector<int> nbrs;
        AdjNode* curr = buckets[bucketIdx].head;
        while (curr != nullptr) {
            nbrs.push_back(curr->toLabel);
            curr = curr->next;
        }
        std::sort(nbrs.begin(), nbrs.end());
        return nbrs;
    }

public:
    explicit AdjacencyListGraph(bool isDirected = false) : directed(isDirected) {}

    ~AdjacencyListGraph() {
        for (std::size_t i = 0; i < buckets.size(); ++i) {
            freeChain(buckets[i].head);
        }
    }

    AdjacencyListGraph(const AdjacencyListGraph&) = delete;
    AdjacencyListGraph& operator=(const AdjacencyListGraph&) = delete;

    // --- Vertex CRUD ---
    bool addVertex(int label) {
        if (findBucket(label) != -1) return false;
        buckets.push_back(Bucket(label));
        return true;
    }

    bool findVertex(int label) const {
        return findBucket(label) != -1;
    }

    bool updateVertex(int oldLabel, int newLabel) {
        int idx = findBucket(oldLabel);
        if (idx == -1 || findBucket(newLabel) != -1) return false;
        buckets[idx].label = newLabel;
        // Rewrite toLabel references inside every adjacency chain
        for (std::size_t i = 0; i < buckets.size(); ++i) {
            AdjNode* curr = buckets[i].head;
            while (curr != nullptr) {
                if (curr->toLabel == oldLabel) curr->toLabel = newLabel;
                curr = curr->next;
            }
        }
        return true;
    }

    bool deleteVertex(int label) {
        int idx = findBucket(label);
        if (idx == -1) return false;
        freeChain(buckets[idx].head);
        for (std::size_t i = 0; i < buckets.size(); ++i) {
            if (static_cast<int>(i) == idx) continue;
            unlinkEdge(buckets[i].head, label);
        }
        buckets.erase(buckets.begin() + idx);
        return true;
    }

    // --- Edge CRUD ---
    bool addEdge(int u, int v, int weight = 1) {
        int ui = findBucket(u);
        int vi = findBucket(v);
        if (ui == -1 || vi == -1) return false;
        if (findEdge(buckets[ui].head, v) != nullptr) return false;
        buckets[ui].head = new AdjNode(v, weight, buckets[ui].head);
        if (!directed && u != v) {
            buckets[vi].head = new AdjNode(u, weight, buckets[vi].head);
        }
        return true;
    }

    bool hasEdge(int u, int v) const {
        int ui = findBucket(u);
        if (ui == -1) return false;
        return findEdge(buckets[ui].head, v) != nullptr;
    }

    bool updateEdgeWeight(int u, int v, int newWeight) {
        int ui = findBucket(u);
        int vi = findBucket(v);
        if (ui == -1 || vi == -1) return false;
        AdjNode* e = findEdge(buckets[ui].head, v);
        if (e == nullptr) return false;
        e->weight = newWeight;
        if (!directed && u != v) {
            AdjNode* rev = findEdge(buckets[vi].head, u);
            if (rev != nullptr) rev->weight = newWeight;
        }
        return true;
    }

    bool removeEdge(int u, int v) {
        int ui = findBucket(u);
        int vi = findBucket(v);
        if (ui == -1 || vi == -1) return false;
        bool ok = unlinkEdge(buckets[ui].head, v);
        if (ok && !directed && u != v) unlinkEdge(buckets[vi].head, u);
        return ok;
    }

    // --- O(V + E) Traversals ---
    std::vector<int> bfs(int startLabel) const {
        std::vector<int> order;
        int start = findBucket(startLabel);
        if (start == -1) return order;
        std::vector<bool> vis(buckets.size(), false);
        std::queue<int> q;
        vis[start] = true;
        q.push(start);
        while (!q.empty()) {
            int ui = q.front();
            q.pop();
            order.push_back(buckets[ui].label);
            std::vector<int> nbrs = sortedNeighbors(ui);
            for (std::size_t i = 0; i < nbrs.size(); ++i) {
                int vi = findBucket(nbrs[i]);
                if (vi != -1 && !vis[vi]) {
                    vis[vi] = true;
                    q.push(vi);
                }
            }
        }
        return order;
    }

    std::vector<int> dfs(int startLabel) const {
        std::vector<int> order;
        int start = findBucket(startLabel);
        if (start == -1) return order;
        std::vector<bool> vis(buckets.size(), false);
        std::stack<int> st;
        st.push(start);
        while (!st.empty()) {
            int ui = st.top();
            st.pop();
            if (vis[ui]) continue;
            vis[ui] = true;
            order.push_back(buckets[ui].label);
            std::vector<int> nbrs = sortedNeighbors(ui);
            for (std::size_t i = nbrs.size(); i > 0; --i) {
                int vi = findBucket(nbrs[i - 1]);
                if (vi != -1 && !vis[vi]) st.push(vi);
            }
        }
        return order;
    }

    void display() const {
        std::vector<int> order;
        for (std::size_t i = 0; i < buckets.size(); ++i) order.push_back(static_cast<int>(i));
        std::sort(order.begin(), order.end(), [&](int a, int b) {
            return buckets[a].label < buckets[b].label;
        });
        for (std::size_t i = 0; i < order.size(); ++i) {
            int u = order[i];
            std::cout << "[" << buckets[u].label << "] -> ";
            std::vector<std::pair<int, int> > nbrs;
            AdjNode* curr = buckets[u].head;
            while (curr != nullptr) {
                nbrs.push_back(std::make_pair(curr->toLabel, curr->weight));
                curr = curr->next;
            }
            std::sort(nbrs.begin(), nbrs.end());
            if (nbrs.empty()) std::cout << "null";
            for (std::size_t j = 0; j < nbrs.size(); ++j) {
                std::cout << nbrs[j].first << "(" << nbrs[j].second << ") -> ";
            }
            if (!nbrs.empty()) std::cout << "null";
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
    AdjacencyListGraph g(false);
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);

    g.addEdge(10, 20, 4);
    g.addEdge(10, 30, 2);
    g.addEdge(20, 40, 5);
    g.addEdge(30, 40, 1);
    g.addEdge(30, 50, 7);

    std::cout << "Initial adjacency list:\n";
    g.display();
    printVec("BFS(10)", g.bfs(10));
    printVec("DFS(10)", g.dfs(10));

    g.updateVertex(30, 35);
    g.updateEdgeWeight(10, 35, 9);
    std::cout << "\nAfter updateVertex(30->35) & updateEdgeWeight(10,35->9):\n";
    g.display();

    g.removeEdge(10, 20);
    g.deleteVertex(20);
    std::cout << "\nAfter removeEdge(10,20) & deleteVertex(20):\n";
    g.display();
    printVec("DFS(10)", g.dfs(10));
    return 0;
}
