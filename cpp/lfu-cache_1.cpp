#include <iostream>
#include <list>
#include <unordered_map>
using namespace std;

class LFUCache {
    struct Entry {
        int val;
        int freq;
        list<int>::iterator it;
    };

    int cap;
    int minFreq;
    unordered_map<int, Entry> keyMap;
    unordered_map<int, list<int>> freqLists;

    void touch(int key) {
        Entry& e = keyMap[key];
        int f = e.freq;
        freqLists[f].erase(e.it);
        if (freqLists[f].empty()) {
            freqLists.erase(f);
            if (minFreq == f) minFreq++;
        }
        e.freq = f + 1;
        freqLists[f + 1].push_front(key);
        e.it = freqLists[f + 1].begin();
    }

public:
    LFUCache(int capacity) : cap(capacity), minFreq(0) {}

    int get(int key) {
        if (cap == 0 || keyMap.find(key) == keyMap.end()) return -1;
        touch(key);
        return keyMap[key].val;
    }

    void put(int key, int val) {
        if (cap == 0) return;
        if (keyMap.find(key) != keyMap.end()) {
            keyMap[key].val = val;
            touch(key);
            return;
        }
        if ((int)keyMap.size() == cap) {
            int victim = freqLists[minFreq].back();
            freqLists[minFreq].pop_back();
            if (freqLists[minFreq].empty()) freqLists.erase(minFreq);
            keyMap.erase(victim);
        }
        minFreq = 1;
        freqLists[1].push_front(key);
        Entry e;
        e.val = val;
        e.freq = 1;
        e.it = freqLists[1].begin();
        keyMap[key] = e;
    }
};

int main() {
    LFUCache cache(2);
    cache.put(1, 10);
    cache.put(2, 20);
    cout << "get(1) = " << cache.get(1) << endl; // freq(1)=2, freq(2)=1
    cache.put(3, 30);                            // evicts 2 (freq=1)
    cout << "get(2) = " << cache.get(2) << endl;
    cout << "get(3) = " << cache.get(3) << endl; // freq(3)=2
    cache.put(4, 40);                            // tie freq=2: evicts 1 (LRU)
    cout << "get(1) = " << cache.get(1) << endl;
    cout << "get(3) = " << cache.get(3) << endl;
    cout << "get(4) = " << cache.get(4) << endl;
    return 0;
}