#include <iostream>
#include <list>
#include <unordered_map>
#include <utility>
using namespace std;

int cap = 3;
list<pair<int, int>> order;  // front = MRU, back = LRU
unordered_map<int, list<pair<int, int>>::iterator> mp;

int get(int key) {
    if (!mp.count(key)) return -1;
    order.splice(order.begin(), order, mp[key]);  // move to front in O(1)
    return mp[key]->second;
}

void put(int key, int val) {
    if (mp.count(key)) {
        mp[key]->second = val;
        order.splice(order.begin(), order, mp[key]);
        return;
    }
    if ((int)order.size() == cap) {
        mp.erase(order.back().first);
        order.pop_back();
    }
    order.push_front({key, val});
    mp[key] = order.begin();
}

void display() {
    cout << "LRU: ";
    for (auto p : order) cout << "(" << p.first << ":" << p.second << ") ";
    cout << "\n";
}

int main() {
    put(10, 100); put(20, 200); put(30, 300);
    display();
    cout << "get(10) = " << get(10) << "\n";
    put(40, 400);  // evicts 20
    display();
    return 0;
}