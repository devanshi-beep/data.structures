#include <iostream>
#include <map>
#include <queue>
#include <set>
#include <stack>
#include <vector>

class STLUnweightedGraph {
    bool directed;
    std::map<int, std::set<int> > adj;

public:
    explicit STLUnweightedGraph(bool isDirected = false) : directed(isDirected) {}

    bool addVertex(int v) {
        return adj.insert(std::make_pair(v, std::set<int>())).second;
    }

    bool findVertex(int v) const {
        return adj.find(v) != adj.end();
    }

    bool updateVertex(int oldV, int newV) {
        if (!findVertex(oldV) || findVertex(newV)) return false;
        std::set<int> oldNbrs = adj[oldV];
        adj.erase(oldV);
        std::set<int> newSet;
        for (std::set<int>::const_iterator it = oldNbrs.begin(); it != oldNbrs.end(); ++it) {
            int x = (*it == oldV) ? newV : *it;
            newSet.insert(x);
            if (!directed && x != newV) {
                adj[x].erase(oldV);
                adj[x].insert(newV);
            }
        }
        adj[newV] = newSet;
        if (directed) {
            for (std::map<int, std::set<int> >::iterator it = adj.begin(); it != adj.end(); ++it) {
                if (it->first != newV && it->second.erase(oldV) > 0) it->second.insert(newV);
            }
        }
        return true;
    }

    bool deleteVertex(int v) {
        std::map<int, std::set<int> >::iterator it = adj.find(v);
        if (it == adj.end()) return false;
        adj.erase(it);
        for (std::map<int, std::set<int> >::iterator vit = adj.begin(); vit != adj.end(); ++vit) {
            vit->second.erase(v);
        }
        return true;
    }

    bool addEdge(int u, int v) {
        if (!findVertex(u) || !findVertex(v)) return false;
        bool added = adj[u].insert(v).second;
        if (added && !directed && u != v) adj[v].insert(u);
        return added;
    }

    bool hasEdge(int u, int v) const {
        std::map<int, std::set<int> >::const_iterator it = adj.find(u);
        return it != adj.end() && it->second.find(v) != it->second.end();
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
        std::set<int> vis;
        std::queue<int> q;
        vis.insert(start);
        q.push(start);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            order.push_back(u);
            const std::set<int>& nbrs = adj.at(u);
            for (std::set<int>::const_iterator nit = nbrs.begin(); nit != nbrs.end(); ++nit) {
                if (vis.insert(*nit).second) q.push(*nit);
            }
        }
        return order;
    }

    std::vector<int> dfs(int start) const {
        std::vector<int> order;
        if (!findVertex(start)) return order;
        std::set<int> vis;
        std::stack<int> st;
        st.push(start);
        while (!st.empty()) {
            int u = st.top();
            st.pop();
            if (!vis.insert(u).second) continue;
            order.push_back(u);
            const std::set<int>& nbrs = adj.at(u);
            for (std::set<int>::const_reverse_iterator rit = nbrs.rbegin(); rit != nbrs.rend(); ++rit) {
                if (vis.find(*rit) == vis.end()) st.push(*rit);
            }
        }
        return order;
    }

    std::map<int, int> shortestDistancesBFS(int src) const {
        std::map<int, int> dist;
        if (!findVertex(src)) return dist;
        std::queue<int> q;
        dist[src] = 0;
        q.push(src);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            const std::set<int>& nbrs = adj.at(u);
            for (std::set<int>::const_iterator nit = nbrs.begin(); nit != nbrs.end(); ++nit) {
                if (dist.find(*nit) == dist.end()) {
                    dist[*nit] = dist[u] + 1;
                    q.push(*nit);
                }
            }
        }
        return dist;
    }

    void display() const {
        for (std::map<int, std::set<int> >::const_iterator it = adj.begin(); it != adj.end(); ++it) {
            std::cout << it->first << " -> ";
            if (it->second.empty()) std::cout << "(none)";
            bool first = true;
            for (std::set<int>::const_iterator nit = it->second.begin(); nit != it->second.end(); ++nit) {
                if (!first) std::cout << ", ";
                std::cout << *nit;
                first = false;
            }
            std::cout << "\n";
        }
    }
};

int main() {
    STLUnweightedGraph g(false);
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);
    g.addEdge(10, 20);
    g.addEdge(10, 30);
    g.addEdge(20, 40);
    g.addEdge(30, 50);
    g.addEdge(40, 50);

    std::cout << "Initial STL unweighted graph:\n";
    g.display();

    std::map<int, int> dist = g.shortestDistancesBFS(10);
    std::cout << "BFS distances from 10: ";
    for (std::map<int, int>::const_iterator it = dist.begin(); it != dist.end(); ++it) {
        std::cout << it->first << ":" << it->second << " ";
    }
    std::cout << "\n";

    g.updateVertex(30, 35);
    g.deleteVertex(20);
    std::cout << "\nAfter update(30->35) & deleteVertex(20):\n";
    g.display();
    return 0;
}
