#include <algorithm>
#include <iostream>
#include <queue>
#include <set>
#include <stack>
#include <unordered_map>
#include <vector>

class STLUndirectedGraph {
    std::unordered_map<int, std::set<int> > adj; // sorted unique neighbors

public:
    bool addVertex(int v) {
        return adj.insert(std::make_pair(v, std::set<int>())).second;
    }

    bool findVertex(int v) const {
        return adj.find(v) != adj.end();
    }

    bool updateVertex(int oldV, int newV) {
        if (!findVertex(oldV) || findVertex(newV)) return false;
        std::set<int> nbrs = adj[oldV];
        adj.erase(oldV);
        std::set<int> newSet;
        for (std::set<int>::const_iterator it = nbrs.begin(); it != nbrs.end(); ++it) {
            int x = *it;
            if (x == oldV) {
                newSet.insert(newV);
            } else {
                newSet.insert(x);
                adj[x].erase(oldV);
                adj[x].insert(newV);
            }
        }
        adj[newV] = newSet;
        return true;
    }

    bool deleteVertex(int v) {
        std::unordered_map<int, std::set<int> >::iterator it = adj.find(v);
        if (it == adj.end()) return false;
        for (std::set<int>::const_iterator nit = it->second.begin(); nit != it->second.end(); ++nit) {
            if (*nit != v) adj[*nit].erase(v);
        }
        adj.erase(it);
        return true;
    }

    bool addEdge(int u, int v) {
        if (!findVertex(u) || !findVertex(v)) return false;
        bool added = adj[u].insert(v).second;
        if (added && u != v) adj[v].insert(u);
        return added;
    }

    bool hasEdge(int u, int v) const {
        std::unordered_map<int, std::set<int> >::const_iterator it = adj.find(u);
        if (it == adj.end()) return false;
        return it->second.find(v) != it->second.end();
    }

    bool removeEdge(int u, int v) {
        if (!hasEdge(u, v)) return false;
        adj[u].erase(v);
        if (u != v) adj[v].erase(u);
        return true;
    }

    int degree(int v) const {
        if (!findVertex(v)) return -1;
        int d = static_cast<int>(adj.at(v).size());
        if (adj.at(v).find(v) != adj.at(v).end()) ++d;
        return d;
    }

    int countComponents() const {
        std::set<int> vis;
        int comps = 0;
        for (std::unordered_map<int, std::set<int> >::const_iterator it = adj.begin(); it != adj.end(); ++it) {
            if (vis.find(it->first) != vis.end()) continue;
            ++comps;
            std::queue<int> q;
            vis.insert(it->first);
            q.push(it->first);
            while (!q.empty()) {
                int u = q.front();
                q.pop();
                const std::set<int>& nbrs = adj.at(u);
                for (std::set<int>::const_iterator nit = nbrs.begin(); nit != nbrs.end(); ++nit) {
                    if (vis.insert(*nit).second) q.push(*nit);
                }
            }
        }
        return comps;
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

    void display() const {
        std::vector<int> keys;
        for (std::unordered_map<int, std::set<int> >::const_iterator it = adj.begin(); it != adj.end(); ++it) {
            keys.push_back(it->first);
        }
        std::sort(keys.begin(), keys.end());
        for (std::size_t i = 0; i < keys.size(); ++i) {
            int u = keys[i];
            std::cout << u << " (deg=" << degree(u) << ") -- ";
            const std::set<int>& nbrs = adj.at(u);
            if (nbrs.empty()) std::cout << "(isolated)";
            bool first = true;
            for (std::set<int>::const_iterator nit = nbrs.begin(); nit != nbrs.end(); ++nit) {
                if (!first) std::cout << ", ";
                std::cout << *nit;
                first = false;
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
    STLUndirectedGraph ug;
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) ug.addVertex(vals[i]);
    ug.addEdge(10, 20);
    ug.addEdge(10, 30);
    ug.addEdge(20, 40);
    ug.addEdge(30, 40);
    ug.addEdge(20, 50);

    std::cout << "Initial STL undirected graph (components=" << ug.countComponents() << "):\n";
    ug.display();
    printVec("BFS(10)", ug.bfs(10));
    printVec("DFS(10)", ug.dfs(10));

    ug.updateVertex(30, 35);
    ug.deleteVertex(20);
    std::cout << "\nAfter update(30->35) & deleteVertex(20) (components=" << ug.countComponents() << "):\n";
    ug.display();
    return 0;
}
