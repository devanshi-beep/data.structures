#include <algorithm>
#include <iostream>
#include <list>
#include <unordered_map>
#include <vector>
using namespace std;

class TracedLFUCache {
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
    TracedLFUCache(int capacity) : cap(capacity), minFreq(0) {}

    void put(int key, int val) {
        if (cap == 0) return;
        if (keyMap.find(key) != keyMap.end()) {
            keyMap[key].val = val;
            touch(key);
            cout << "put(" << key << "," << val << ") -> updated" << endl;
            return;
        }
        if ((int)keyMap.size() == cap) {
            int victim = freqLists[minFreq].back();
            cout << "put(" << key << "," << val << ") -> EVICT key " << victim
                 << " (minFreq=" << minFreq << ")" << endl;
            freqLists[minFreq].pop_back();
            if (freqLists[minFreq].empty()) freqLists.erase(minFreq);
            keyMap.erase(victim);
        } else {
            cout << "put(" << key << "," << val << ") -> inserted" << endl;
        }
        minFreq = 1;
        freqLists[1].push_front(key);
        Entry e;
        e.val = val;
        e.freq = 1;
        e.it = freqLists[1].begin();
        keyMap[key] = e;
    }

    int get(int key) {
        if (keyMap.find(key) == keyMap.end()) {
            cout << "get(" << key << ") -> miss (-1)" << endl;
            return -1;
        }
        touch(key);
        cout << "get(" << key << ") -> " << keyMap[key].val
             << " (freq=" << keyMap[key].freq << ")" << endl;
        return keyMap[key].val;
    }

    void printBuckets() const {
        vector<int> freqs;
        for (unordered_map<int, list<int>>::const_iterator it = freqLists.begin(); it != freqLists.end(); ++it) {
            freqs.push_back(it->first);
        }
        sort(freqs.begin(), freqs.end());
        cout << "  Buckets [minFreq=" << minFreq << "]: ";
        for (int i = 0; i < (int)freqs.size(); i++) {
            int f = freqs[i];
            cout << "f" << f << "[";
            const list<int>& lst = freqLists.at(f);
            bool first = true;
            for (list<int>::const_iterator it = lst.begin(); it != lst.end(); ++it) {
                if (!first) cout << ",";
                cout << *it;
                first = false;
            }
            cout << "] ";
        }
        cout << endl;
    }
};

int main() {
    TracedLFUCache cache(3);
    cache.put(1, 10);
    cache.put(2, 20);
    cache.put(3, 30);
    cache.printBuckets();

    cache.get(1);
    cache.get(1);
    cache.get(2);
    cache.printBuckets();

    cache.put(4, 40); // evicts key 3 (minFreq=1)
    cache.printBuckets();

    cache.get(4);     // freq(4)=2, ties with key 2
    cache.printBuckets();

    cache.put(5, 50); // tie freq=2: evicts key 2 (LRU inside f2)
    cache.printBuckets();
    return 0;
}