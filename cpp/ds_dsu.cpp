#include <algorithm>
#include <iostream>
#include <unordered_map>
#include <vector>

class DSU {
private:
    std::vector<int> parent;
    std::vector<int> rank;
    std::vector<int> compSize;
    std::vector<bool> active;
    std::unordered_map<int, int> valToId;
    std::vector<int> idToVal;
    int components;

    int findRootById(int id) {
        if (parent[id] != id) {
            parent[id] = findRootById(parent[id]); // Path compression
        }
        return parent[id];
    }

public:
    DSU() : components(0) {}

    bool empty() const {
        return components == 0;
    }

    int componentCount() const {
        return components;
    }

    // CREATE: add a new singleton set containing 'value'
    bool makeSet(int value) {
        if (valToId.find(value) != valToId.end()) return false;
        int id = static_cast<int>(parent.size());
        parent.push_back(id);
        rank.push_back(0);
        compSize.push_back(1);
        active.push_back(true);
        idToVal.push_back(value);
        valToId[value] = id;
        ++components;
        return true;
    }

    // READ: find representative value of the set containing 'value' (-1 if missing/deleted)
    int find(int value) {
        std::unordered_map<int, int>::iterator it = valToId.find(value);
        if (it == valToId.end() || !active[it->second]) return -1;
        int rootId = findRootById(it->second);
        return idToVal[rootId];
    }

    // READ: check if two values belong to the same active set
    bool connected(int a, int b) {
        int ra = find(a);
        int rb = find(b);
        return (ra != -1 && ra == rb);
    }

    // READ: return size of the component containing 'value'
    int componentSize(int value) {
        std::unordered_map<int, int>::iterator it = valToId.find(value);
        if (it == valToId.end() || !active[it->second]) return 0;
        int rootId = findRootById(it->second);
        return compSize[rootId];
    }

    // CREATE/UPDATE: merge sets containing 'a' and 'b' (union by rank + size tracking)
    bool unite(int a, int b) {
        std::unordered_map<int, int>::iterator ita = valToId.find(a);
        std::unordered_map<int, int>::iterator itb = valToId.find(b);
        if (ita == valToId.end() || itb == valToId.end()) return false;
        if (!active[ita->second] || !active[itb->second]) return false;

        int ra = findRootById(ita->second);
        int rb = findRootById(itb->second);
        if (ra == rb) return false;

        // Union by rank: attach shallower tree under deeper tree
        if (rank[ra] < rank[rb]) {
            parent[ra] = rb;
            compSize[rb] += compSize[ra];
        } else if (rank[ra] > rank[rb]) {
            parent[rb] = ra;
            compSize[ra] += compSize[rb];
        } else {
            parent[rb] = ra;
            compSize[ra] += compSize[rb];
            ++rank[ra];
        }
        --components;
        return true;
    }

    // UPDATE: relabel an existing element oldVal -> newVal in O(1) avg via ID mapping
    bool updateValue(int oldVal, int newVal) {
        std::unordered_map<int, int>::iterator it = valToId.find(oldVal);
        if (it == valToId.end() || !active[it->second]) return false;
        if (valToId.find(newVal) != valToId.end()) return false;
        int id = it->second;
        valToId.erase(it);
        valToId[newVal] = id;
        idToVal[id] = newVal;
        return true;
    }

    // DELETE (Workaround): lazy deletion marks node inactive and decrements component size.
    // Note: classic DSU cannot cleanly split/re-parent children; for true isolation,
    // use a fresh ID re-insertion (dummy node redirection) or rebuild.
    bool lazyDelete(int value) {
        std::unordered_map<int, int>::iterator it = valToId.find(value);
        if (it == valToId.end() || !active[it->second]) return false;
        int id = it->second;
        int rootId = findRootById(id);
        active[id] = false;
        --compSize[rootId];
        if (compSize[rootId] == 0) {
            --components;
        }
        valToId.erase(it);
        return true;
    }

    void display() {
        std::unordered_map<int, std::vector<int>> groups;
        for (std::unordered_map<int, int>::const_iterator it = valToId.begin();
             it != valToId.end(); ++it) {
            int val = it->first;
            int id = it->second;
            if (!active[id]) continue;
            int rootId = findRootById(id);
            groups[idToVal[rootId]].push_back(val);
        }
        if (groups.empty()) {
            std::cout << "  (empty DSU)\n";
            return;
        }
        std::vector<int> roots;
        for (std::unordered_map<int, std::vector<int>>::const_iterator it = groups.begin();
             it != groups.end(); ++it) {
            roots.push_back(it->first);
        }
        std::sort(roots.begin(), roots.end());
        for (std::size_t i = 0; i < roots.size(); ++i) {
            int r = roots[i];
            std::vector<int>& members = groups[r];
            std::sort(members.begin(), members.end());
            std::cout << "  Set(rep=" << r << ", size=" << members.size() << "): {";
            for (std::size_t j = 0; j < members.size(); ++j) {
                if (j > 0) std::cout << ", ";
                std::cout << members[j];
            }
            std::cout << "}\n";
        }
    }
};

int main() {
    DSU dsu;
    std::cout << "=== DSU (Union-Find) CRUD Demo ===\n";
    std::cout << "Step 1 (Empty): components=" << dsu.componentCount() << "\n";

    // Step 2: makeSet 10, 20, 30, 40, 50 and unite subsets
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) dsu.makeSet(vals[i]);
    dsu.unite(10, 20);
    dsu.unite(20, 30);
    dsu.unite(40, 50);

    std::cout << "\nStep 2 (After makeSet 10..50 & unions {10,20,30}, {40,50}):\n";
    dsu.display();

    // Step 3: Read / Find / Connected / Size
    std::cout << "\nStep 3 (Read/Query):\n";
    std::cout << "  find(30): " << dsu.find(30) << "\n";
    std::cout << "  connected(10, 30): " << (dsu.connected(10, 30) ? "true" : "false") << "\n";
    std::cout << "  connected(10, 40): " << (dsu.connected(10, 40) ? "true" : "false") << "\n";
    std::cout << "  componentSize(20): " << dsu.componentSize(20) << "\n";

    // Step 4: Update value mapping 30 -> 35
    dsu.updateValue(30, 35);
    std::cout << "\nStep 4 (After Update 30 -> 35):\n";
    dsu.display();
    std::cout << "  connected(10, 35): " << (dsu.connected(10, 35) ? "true" : "false") << "\n";

    // Step 5: Lazy Delete 20
    dsu.lazyDelete(20);
    std::cout << "\nStep 5 (After Lazy Delete 20):\n";
    dsu.display();
    std::cout << "  find(20): " << dsu.find(20) << " (removed)\n";
    std::cout << "  componentSize(10): " << dsu.componentSize(10) << "\n";

    // Step 6: Final merge
    dsu.unite(10, 40);
    std::cout << "\nStep 6 (After unite(10, 40)):\n";
    dsu.display();
    std::cout << "  Total active components: " << dsu.componentCount() << "\n";
    return 0;
}
