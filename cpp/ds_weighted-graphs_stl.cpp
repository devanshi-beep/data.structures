#include <algorithm>
#include <iostream>
#include <map>
#include <queue>
#include <set>
#include <stack>
#include <vector>

class STLWeightedGraph {
    bool directed;
    std::map<int, std::vector<std::pair<int, int> > > adj; // v -> [(neighbor, weight)]

    std::vector<std::pair<int, int> > sortedNbrs(int u) const {
        std::vector<std::pair<int, int> > nbrs = adj.at(u);
        std::sort(nbrs.begin(), nbrs.end());
        return nbrs;
    }

public:
    explicit STLWeightedGraph(bool isDirected = false) : directed(isDirected) {}

    bool addVertex(int v) {
        return adj.insert(std::make_pair(v, std::vector<std::pair<int, int> >())).second;
    }

    bool findVertex(int v) const {
        return adj.find(v) != adj.end();
    }

    bool updateVertex(int oldV, int newV) {
        if (!findVertex(oldV) || findVertex(newV)) return false;
        std::vector<std::pair<int, int> > list = adj[oldV];
        adj.erase(oldV);
        for (std::size_t i = 0; i < list.size(); ++i) {
            if (list[i].first == oldV) list[i].first = newV;
        }
        adj[newV] = list;
        for (std::map<int, std::vector<std::pair<int, int> > >::iterator it = adj.begin(); it != adj.end(); ++it) {
            if (it->first == newV) continue;
            for (std::size_t i = 0; i < it->second.size(); ++i) {
                if (it->second[i].first == oldV) it->second[i].first = newV;
            }
        }
        return true;
    }

    bool deleteVertex(int v) {
        std::map<int, std::vector<std::pair<int, int> > >::iterator it = adj.find(v);
        if (it == adj.end()) return false;
        adj.erase(it);
        for (std::map<int, std::vector<std::pair<int, int> > >::iterator vit = adj.begin(); vit != adj.end(); ++vit) {
            std::vector<std::pair<int, int> >& vec = vit->second;
            vec.erase(std::remove_if(vec.begin(), vec.end(),
                [v](const std::pair<int, int>& p) { return p.first == v; }), vec.end());
        }
        return true;
    }

    bool addEdge(int u, int v, int w) {
        if (!findVertex(u) || !findVertex(v) || hasEdge(u, v)) return false;
        adj[u].push_back(std::make_pair(v, w));
        if (!directed && u != v) adj[v].push_back(std::make_pair(u, w));
        return true;
    }

    bool hasEdge(int u, int v) const {
        if (!findVertex(u)) return false;
        const std::vector<std::pair<int, int> >& vec = adj.at(u);
        for (std::size_t i = 0; i < vec.size(); ++i) {
            if (vec[i].first == v) return true;
        }
        return false;
    }

    bool updateEdgeWeight(int u, int v, int newW) {
        if (!hasEdge(u, v)) return false;
        for (std::size_t i = 0; i < adj[u].size(); ++i) {
            if (adj[u][i].first == v) { adj[u][i].second = newW; break; }
        }
        if (!directed && u != v) {
            for (std::size_t i = 0; i < adj[v].size(); ++i) {
                if (adj[v][i].first == u) { adj[v][i].second = newW; break; }
            }
        }
        return true;
    }

    bool removeEdge(int u, int v) {
        if (!hasEdge(u, v)) return false;
        std::vector<std::pair<int, int> >& vu = adj[u];
        vu.erase(std::remove_if(vu.begin(), vu.end(),
            [v](const std::pair<int, int>& p) { return p.first == v; }), vu.end());
        if (!directed && u != v) {
            std::vector<std::pair<int, int> >& vv = adj[v];
            vv.erase(std::remove_if(vv.begin(), vv.end(),
                [u](const std::pair<int, int>& p) { return p.first == u; }), vv.end());
        }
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
            std::vector<std::pair<int, int> > nbrs = sortedNbrs(u);
            for (std::size_t i = 0; i < nbrs.size(); ++i) {
                if (vis.insert(nbrs[i].first).second) q.push(nbrs[i].first);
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
            std::vector<std::pair<int, int> > nbrs = sortedNbrs(u);
            for (std::size_t i = nbrs.size(); i > 0; --i) {
                if (vis.find(nbrs[i - 1].first) == vis.end()) st.push(nbrs[i - 1].first);
            }
        }
        return order;
    }

    void display() const {
        for (std::map<int, std::vector<std::pair<int, int> > >::const_iterator it = adj.begin(); it != adj.end(); ++it) {
            std::cout << it->first << " -> ";
            std::vector<std::pair<int, int> > nbrs = sortedNbrs(it->first);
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
    STLWeightedGraph wg(false);
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) wg.addVertex(vals[i]);
    wg.addEdge(10, 20, 10);
    wg.addEdge(10, 30, 2);
    wg.addEdge(30, 20, 3);
    wg.addEdge(20, 40, 4);
    wg.addEdge(30, 40, 8);
    wg.addEdge(40, 50, 1);

    std::cout << "Initial STL weighted graph:\n";
    wg.display();
    printVec("BFS(10)", wg.bfs(10));
    printVec("DFS(10)", wg.dfs(10));

    wg.updateVertex(30, 35);
    wg.updateEdgeWeight(10, 35, 6);
    wg.deleteVertex(20);
    std::cout << "\nAfter update(30->35, w=6) & deleteVertex(20):\n";
    wg.display();
    return 0;
}
