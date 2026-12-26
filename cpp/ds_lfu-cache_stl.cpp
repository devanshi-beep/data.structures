#include <iostream>
#include <list>
#include <unordered_map>
using namespace std;

struct Entry { int key, val, freq; };
int cap = 3, minFreq = 0;
unordered_map<int, list<Entry>> buckets;
unordered_map<int, list<Entry>::iterator> pos;
void promote(list<Entry>::iterator it) {
    int f = it->freq;
    buckets[f + 1].splice(buckets[f + 1].begin(), buckets[f], it);
    it->freq++;
    if (f == minFreq && buckets[f].empty()) minFreq++;
}
int get(int key) {
    if (!pos.count(key)) return -1;
    promote(pos[key]);
    return pos[key]->val;
}
void put(int key, int val) {
    if (pos.count(key)) {
        pos[key]->val = val;
        promote(pos[key]);
        return;
    }
    if ((int)pos.size() == cap) {
        pos.erase(buckets[minFreq].back().key);
        buckets[minFreq].pop_back();
    }
    buckets[1].push_front({key, val, 1});
    pos[key] = buckets[1].begin();
    minFreq = 1;
}

int main() {
    put(10, 100); put(20, 200); put(30, 300);
    get(10); get(10); get(20);
    put(40, 400);  // evicts 30 (freq=1)
    cout << "get(30) = " << get(30) << "\n";
    cout << "get(10) = " << get(10) << "\n";
    cout << "get(40) = " << get(40) << "\n";
    return 0;
}