#include <iostream>
#include <list>
#include <unordered_map>
#include <utility>

class LRUCacheSTL {
private:
    int capacity;
    std::list<std::pair<int, int>> order; // front = MRU, back = LRU
    std::unordered_map<int, std::list<std::pair<int, int>>::iterator> pos;

public:
    explicit LRUCacheSTL(int cap) : capacity(cap < 0 ? 0 : cap) {}

    int get(int key) {
        auto it = pos.find(key);
        if (it == pos.end()) return -1;
        order.splice(order.begin(), order, it->second); // O(1) move to front
        return it->second->second;
    }

    void put(int key, int value) {
        if (capacity == 0) return;
        auto it = pos.find(key);
        if (it != pos.end()) {
            it->second->second = value;
            order.splice(order.begin(), order, it->second);
            return;
        }
        if (static_cast<int>(order.size()) == capacity) {
            pos.erase(order.back().first);
            order.pop_back();
        }
        order.emplace_front(key, value);
        pos[key] = order.begin();
    }

    bool erase(int key) {
        auto it = pos.find(key);
        if (it == pos.end()) return false;
        order.erase(it->second);
        pos.erase(it);
        return true;
    }

    void display() const {
        std::cout << "STL LRU [MRU -> LRU]: ";
        for (auto it = order.begin(); it != order.end(); ++it) {
            std::cout << "(" << it->first << ":" << it->second << ")";
            auto nxt = it;
            ++nxt;
            if (nxt != order.end()) std::cout << " <-> ";
        }
        std::cout << "\n";
    }
};

int main() {
    LRUCacheSTL cache(3);
    cache.put(1, 10);
    cache.put(2, 20);
    cache.put(3, 30);
    cache.get(1);
    cache.put(4, 40); // evicts 2
    cache.display();
    std::cout << "get(2) = " << cache.get(2) << "\n";
    cache.erase(3);
    cache.display();
    return 0;
}
