#include <iostream>
#include <list>
#include <unordered_map>
#include <utility>
using namespace std;

class LRUCacheSTL {
    int cap;
    list<pair<int, int>> order;
    unordered_map<int, list<pair<int, int>>::iterator> pos;

public:
    LRUCacheSTL(int capacity) : cap(capacity) {}

    int get(int key) {
        unordered_map<int, list<pair<int, int>>::iterator>::iterator it = pos.find(key);
        if (it == pos.end()) return -1;
        order.splice(order.begin(), order, it->second);
        return it->second->second;
    }

    void put(int key, int val) {
        unordered_map<int, list<pair<int, int>>::iterator>::iterator it = pos.find(key);
        if (it != pos.end()) {
            it->second->second = val;
            order.splice(order.begin(), order, it->second);
            return;
        }
        if ((int)order.size() == cap) {
            pos.erase(order.back().first);
            order.pop_back();
        }
        order.push_front(make_pair(key, val));
        pos[key] = order.begin();
    }

    void printOrder() const {
        cout << "MRU->LRU: ";
        for (list<pair<int, int>>::const_iterator it = order.begin(); it != order.end(); ++it) {
            cout << "(" << it->first << ":" << it->second << ") ";
        }
        cout << endl;
    }
};

int main() {
    LRUCacheSTL cache(3);
    cache.put(1, 100);
    cache.put(2, 200);
    cache.put(3, 300);
    cache.printOrder();

    cout << "get(1) = " << cache.get(1) << endl;
    cache.printOrder();

    cache.put(4, 400); // evicts key 2
    cache.printOrder();
    cout << "get(2) = " << cache.get(2) << endl;
    return 0;
}