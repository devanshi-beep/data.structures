#include <algorithm>
#include <iostream>
#include <queue>
#include <set>
#include <stack>
#include <vector>

struct STLEdge {
    int u;
    int v;
    int w;
    STLEdge(int from, int to, int weight) : u(from), v(to), w(weight) {}
};

class STLEdgeListGraph {
    bool directed;
    std::set<int> vertices;
    std::vector<STLEdge> edges;

    std::vector<int> neighborsOf(int u) const {
        std::vector<int> nbrs;
        for (std::size_t i = 0; i < edges.size(); ++i) {
            if (edges[i].u == u) nbrs.push_back(edges[i].v);
            else if (!directed && edges[i].v == u) nbrs.push_back(edges[i].u);
        }
        std::sort(nbrs.begin(), nbrs.end());
        return nbrs;
    }

public:
    explicit STLEdgeListGraph(bool isDirected = false) : directed(isDirected) {}

    bool addVertex(int v) {
        return vertices.insert(v).second;
    }

    bool findVertex(int v) const {
        return vertices.find(v) != vertices.end();
    }

    bool updateVertex(int oldV, int newV) {
        if (!findVertex(oldV) || findVertex(newV)) return false;
        vertices.erase(oldV);
        vertices.insert(newV);
        for (std::size_t i = 0; i < edges.size(); ++i) {
            if (edges[i].u == oldV) edges[i].u = newV;
            if (edges[i].v == oldV) edges[i].v = newV;
        }
        return true;
    }

    bool deleteVertex(int v) {
        if (vertices.erase(v) == 0) return false;
        edges.erase(std::remove_if(edges.begin(), edges.end(),
            [v](const STLEdge& e) { return e.u == v || e.v == v; }), edges.end());
        return true;
    }

    bool addEdge(int u, int v, int w = 1) {
        if (!findVertex(u) || !findVertex(v) || hasEdge(u, v)) return false;
        edges.push_back(STLEdge(u, v, w));
        return true;
    }

    bool hasEdge(int u, int v) const {
        for (std::size_t i = 0; i < edges.size(); ++i) {
            if ((edges[i].u == u && edges[i].v == v) ||
                (!directed && edges[i].u == v && edges[i].v == u)) return true;
        }
        return false;
    }

    bool updateEdgeWeight(int u, int v, int newW) {
        for (std::size_t i = 0; i < edges.size(); ++i) {
            if ((edges[i].u == u && edges[i].v == v) ||
                (!directed && edges[i].u == v && edges[i].v == u)) {
                edges[i].w = newW;
                return true;
            }
        }
        return false;
    }

    bool removeEdge(int u, int v) {
        std::size_t oldSz = edges.size();
        bool dir = directed;
        edges.erase(std::remove_if(edges.begin(), edges.end(),
            [u, v, dir](const STLEdge& e) {
                return (e.u == u && e.v == v) || (!dir && e.u == v && e.v == u);
            }), edges.end());
        return edges.size() < oldSz;
    }

    void sortByWeight() {
        std::sort(edges.begin(), edges.end(), [](const STLEdge& a, const STLEdge& b) {
            if (a.w != b.w) return a.w < b.w;
            if (a.u != b.u) return a.u < b.u;
            return a.v < b.v;
        });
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
            std::vector<int> nbrs = neighborsOf(u);
            for (std::size_t i = 0; i < nbrs.size(); ++i) {
                if (vis.insert(nbrs[i]).second) q.push(nbrs[i]);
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
            std::vector<int> nbrs = neighborsOf(u);
            for (std::size_t i = nbrs.size(); i > 0; --i) {
                if (vis.find(nbrs[i - 1]) == vis.end()) st.push(nbrs[i - 1]);
            }
        }
        return order;
    }

    void display() const {
        std::cout << "Vertices: ";
        bool first = true;
        for (std::set<int>::const_iterator it = vertices.begin(); it != vertices.end(); ++it) {
            if (!first) std::cout << ", ";
            std::cout << *it;
            first = false;
        }
        std::cout << "\nEdges (" << edges.size() << "):\n";
        for (std::size_t i = 0; i < edges.size(); ++i) {
            std::cout << "  (" << edges[i].u << (directed ? " -> " : " -- ")
                      << edges[i].v << ", w=" << edges[i].w << ")\n";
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
    STLEdgeListGraph g(false);
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);
    g.addEdge(10, 20, 4);
    g.addEdge(10, 30, 2);
    g.addEdge(20, 40, 5);
    g.addEdge(30, 40, 1);
    g.addEdge(30, 50, 7);

    g.sortByWeight();
    std::cout << "Sorted STL edge list:\n";
    g.display();
    printVec("BFS(10)", g.bfs(10));
    printVec("DFS(10)", g.dfs(10));

    g.updateVertex(30, 35);
    g.updateEdgeWeight(10, 35, 9);
    g.deleteVertex(20);
    std::cout << "\nAfter update(30->35, w=9) & deleteVertex(20):\n";
    g.display();
    return 0;
}
