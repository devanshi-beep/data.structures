#include <iostream>
#include <map>
#include <queue>
#include <set>
#include <stack>
#include <vector>

class STLGraph {
    bool directed;
    std::map<int, std::map<int, int> > adj; // sorted vertex -> (neighbor -> weight)

public:
    explicit STLGraph(bool isDirected = false) : directed(isDirected) {}

    bool addVertex(int v) {
        return adj.insert(std::make_pair(v, std::map<int, int>())).second;
    }

    bool findVertex(int v) const {
        return adj.find(v) != adj.end();
    }

    bool updateVertex(int oldV, int newV) {
        if (!findVertex(oldV) || findVertex(newV)) return false;
        std::map<int, int> oldNbrs = adj[oldV];
        adj.erase(oldV);
        adj[newV] = std::map<int, int>();

        for (std::map<int, int>::const_iterator it = oldNbrs.begin(); it != oldNbrs.end(); ++it) {
            int nbr = (it->first == oldV) ? newV : it->first;
            adj[newV][nbr] = it->second;
            if (!directed && nbr != newV) {
                adj[nbr].erase(oldV);
                adj[nbr][newV] = it->second;
            }
        }
        if (directed) {
            for (std::map<int, std::map<int, int> >::iterator it = adj.begin(); it != adj.end(); ++it) {
                if (it->first == newV) continue;
                std::map<int, int>::iterator e = it->second.find(oldV);
                if (e != it->second.end()) {
                    int w = e->second;
                    it->second.erase(e);
                    it->second[newV] = w;
                }
            }
        }
        return true;
    }

    bool deleteVertex(int v) {
        std::map<int, std::map<int, int> >::iterator it = adj.find(v);
        if (it == adj.end()) return false;
        adj.erase(it);
        for (std::map<int, std::map<int, int> >::iterator vit = adj.begin(); vit != adj.end(); ++vit) {
            vit->second.erase(v);
        }
        return true;
    }

    bool addEdge(int u, int v, int w = 1) {
        if (!findVertex(u) || !findVertex(v)) return false;
        if (adj[u].find(v) != adj[u].end()) return false;
        adj[u][v] = w;
        if (!directed && u != v) adj[v][u] = w;
        return true;
    }

    bool hasEdge(int u, int v) const {
        std::map<int, std::map<int, int> >::const_iterator it = adj.find(u);
        if (it == adj.end()) return false;
        return it->second.find(v) != it->second.end();
    }

    bool updateEdgeWeight(int u, int v, int newW) {
        if (!hasEdge(u, v)) return false;
        adj[u][v] = newW;
        if (!directed && u != v) adj[v][u] = newW;
        return true;
    }

    bool removeEdge(int u, int v) {
        if (!hasEdge(u, v)) return false;
        adj[u].erase(v);
        if (!directed && u != v) adj[v].erase(u);
        return true;
    }

    std::vector<int> bfs(int start) const {
        std::vector<int> order;
        if (!findVertex(start)) return order;
        std::set<int> visited;
        std::queue<int> q;
        visited.insert(start);
        q.push(start);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            order.push_back(u);
            const std::map<int, int>& nbrs = adj.at(u);
            for (std::map<int, int>::const_iterator it = nbrs.begin(); it != nbrs.end(); ++it) {
                if (visited.insert(it->first).second) q.push(it->first);
            }
        }
        return order;
    }

    std::vector<int> dfs(int start) const {
        std::vector<int> order;
        if (!findVertex(start)) return order;
        std::set<int> visited;
        std::stack<int> st;
        st.push(start);
        while (!st.empty()) {
            int u = st.top();
            st.pop();
            if (!visited.insert(u).second) continue;
            order.push_back(u);
            const std::map<int, int>& nbrs = adj.at(u);
            for (std::map<int, int>::const_reverse_iterator it = nbrs.rbegin(); it != nbrs.rend(); ++it) {
                if (visited.find(it->first) == visited.end()) st.push(it->first);
            }
        }
        return order;
    }

    void display() const {
        for (std::map<int, std::map<int, int> >::const_iterator vit = adj.begin(); vit != adj.end(); ++vit) {
            std::cout << vit->first << " -> ";
            if (vit->second.empty()) {
                std::cout << "(none)";
            } else {
                bool first = true;
                for (std::map<int, int>::const_iterator eit = vit->second.begin(); eit != vit->second.end(); ++eit) {
                    if (!first) std::cout << ", ";
                    std::cout << eit->first << "(w=" << eit->second << ")";
                    first = false;
                }
            }
            std::cout << "\n";
        }
    }
};

void printVec(const std::string& name, const std::vector<int>& v) {
    std::cout << name << ": ";
    for (std::size_t i = 0; i < v.size(); ++i) {
        if (i > 0) std::cout << " ";
        std::cout << v[i];
    }
    std::cout << "\n";
}

int main() {
    STLGraph g(false);
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);
    g.addEdge(10, 20, 4);
    g.addEdge(10, 30, 2);
    g.addEdge(20, 40, 5);
    g.addEdge(30, 40, 1);
    g.addEdge(30, 50, 7);

    std::cout << "Initial STL graph:\n";
    g.display();
    printVec("BFS(10)", g.bfs(10));
    printVec("DFS(10)", g.dfs(10));

    g.updateVertex(30, 35);
    g.updateEdgeWeight(10, 35, 9);
    g.deleteVertex(20);
    std::cout << "\nAfter update(30->35, w=9) & deleteVertex(20):\n";
    g.display();
    printVec("DFS(10)", g.dfs(10));
    return 0;
}
