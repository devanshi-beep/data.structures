#include <algorithm>
#include <iostream>
#include <queue>
#include <set>
#include <stack>
#include <unordered_map>
#include <vector>

class STLDirectedGraph {
    std::unordered_map<int, std::vector<int> > outAdj;

    std::vector<int> sortedNeighbors(int u) const {
        std::vector<int> res = outAdj.at(u);
        std::sort(res.begin(), res.end());
        return res;
    }

public:
    bool addVertex(int v) {
        return outAdj.insert(std::make_pair(v, std::vector<int>())).second;
    }

    bool findVertex(int v) const {
        return outAdj.find(v) != outAdj.end();
    }

    bool updateVertex(int oldV, int newV) {
        if (!findVertex(oldV) || findVertex(newV)) return false;
        std::vector<int> outs = outAdj[oldV];
        outAdj.erase(oldV);
        for (std::size_t i = 0; i < outs.size(); ++i) {
            if (outs[i] == oldV) outs[i] = newV;
        }
        outAdj[newV] = outs;
        for (std::unordered_map<int, std::vector<int> >::iterator it = outAdj.begin(); it != outAdj.end(); ++it) {
            if (it->first == newV) continue;
            for (std::size_t i = 0; i < it->second.size(); ++i) {
                if (it->second[i] == oldV) it->second[i] = newV;
            }
        }
        return true;
    }

    bool deleteVertex(int v) {
        std::unordered_map<int, std::vector<int> >::iterator it = outAdj.find(v);
        if (it == outAdj.end()) return false;
        outAdj.erase(it);
        for (std::unordered_map<int, std::vector<int> >::iterator vit = outAdj.begin(); vit != outAdj.end(); ++vit) {
            std::vector<int>& vec = vit->second;
            vec.erase(std::remove(vec.begin(), vec.end(), v), vec.end());
        }
        return true;
    }

    bool addEdge(int u, int v) {
        if (!findVertex(u) || !findVertex(v)) return false;
        if (hasEdge(u, v)) return false;
        outAdj[u].push_back(v);
        return true;
    }

    bool hasEdge(int u, int v) const {
        std::unordered_map<int, std::vector<int> >::const_iterator it = outAdj.find(u);
        if (it == outAdj.end()) return false;
        return std::find(it->second.begin(), it->second.end(), v) != it->second.end();
    }

    bool removeEdge(int u, int v) {
        if (!hasEdge(u, v)) return false;
        std::vector<int>& vec = outAdj[u];
        vec.erase(std::remove(vec.begin(), vec.end(), v), vec.end());
        return true;
    }

    int outDegree(int v) const {
        return findVertex(v) ? static_cast<int>(outAdj.at(v).size()) : -1;
    }

    int inDegree(int v) const {
        if (!findVertex(v)) return -1;
        int cnt = 0;
        for (std::unordered_map<int, std::vector<int> >::const_iterator it = outAdj.begin(); it != outAdj.end(); ++it) {
            if (std::find(it->second.begin(), it->second.end(), v) != it->second.end()) ++cnt;
        }
        return cnt;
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
            std::vector<int> nbrs = sortedNeighbors(u);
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
            std::vector<int> nbrs = sortedNeighbors(u);
            for (std::size_t i = nbrs.size(); i > 0; --i) {
                if (vis.find(nbrs[i - 1]) == vis.end()) st.push(nbrs[i - 1]);
            }
        }
        return order;
    }

    void display() const {
        std::vector<int> keys;
        for (std::unordered_map<int, std::vector<int> >::const_iterator it = outAdj.begin(); it != outAdj.end(); ++it) {
            keys.push_back(it->first);
        }
        std::sort(keys.begin(), keys.end());
        for (std::size_t i = 0; i < keys.size(); ++i) {
            int u = keys[i];
            std::vector<int> nbrs = sortedNeighbors(u);
            std::cout << u << " (in=" << inDegree(u) << ", out=" << outDegree(u) << ") -> ";
            if (nbrs.empty()) std::cout << "(none)";
            for (std::size_t j = 0; j < nbrs.size(); ++j) {
                if (j > 0) std::cout << ", ";
                std::cout << nbrs[j];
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
    STLDirectedGraph dg;
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) dg.addVertex(vals[i]);
    dg.addEdge(10, 20);
    dg.addEdge(10, 30);
    dg.addEdge(20, 40);
    dg.addEdge(30, 40);
    dg.addEdge(40, 50);

    std::cout << "Initial STL digraph:\n";
    dg.display();
    printVec("BFS(10)", dg.bfs(10));
    printVec("DFS(10)", dg.dfs(10));

    dg.updateVertex(30, 35);
    dg.deleteVertex(20);
    std::cout << "\nAfter update(30->35) & deleteVertex(20):\n";
    dg.display();
    printVec("BFS(10)", dg.bfs(10));
    return 0;
}
