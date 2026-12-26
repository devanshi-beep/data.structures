#include <iostream>
#include <list>
#include <unordered_map>

class LFUCacheSTL {
private:
    struct Entry {
        int key;
        int value;
        int freq;
    };

    int capacity;
    int minFreq;
    std::unordered_map<int, std::list<Entry>::iterator> keyPos;
    std::unordered_map<int, std::list<Entry>> freqBuckets;

    void touch(std::list<Entry>::iterator it) {
        int f = it->freq;
        auto& nextList = freqBuckets[f + 1];
        it->freq = f + 1;
        nextList.splice(nextList.begin(), freqBuckets[f], it);
        if (freqBuckets[f].empty()) {
            freqBuckets.erase(f);
            if (minFreq == f) ++minFreq;
        }
    }

public:
    explicit LFUCacheSTL(int cap) : capacity(cap < 0 ? 0 : cap), minFreq(0) {}

    int get(int key) {
        auto it = keyPos.find(key);
        if (it == keyPos.end()) return -1;
        touch(it->second);
        return it->second->value;
    }

    void put(int key, int value) {
        if (capacity == 0) return;
        auto it = keyPos.find(key);
        if (it != keyPos.end()) {
            it->second->value = value;
            touch(it->second);
            return;
        }
        if (static_cast<int>(keyPos.size()) == capacity) {
            auto& bucket = freqBuckets[minFreq];
            keyPos.erase(bucket.back().key);
            bucket.pop_back();
            if (bucket.empty()) freqBuckets.erase(minFreq);
        }
        auto& list1 = freqBuckets[1];
        list1.push_front({key, value, 1});
        keyPos[key] = list1.begin();
        minFreq = 1;
    }
};

int main() {
    LFUCacheSTL cache(2);
    cache.put(1, 10);
    cache.put(2, 20);
    std::cout << "get(1) = " << cache.get(1) << "\n"; // freq(1)=2, freq(2)=1
    cache.put(3, 30);                                  // evicts 2
    std::cout << "get(2) = " << cache.get(2) << "\n"; // -1
    std::cout << "get(3) = " << cache.get(3) << "\n"; // 30
    cache.put(4, 40);                                  // tie at freq=2: evicts 1 (LRU)
    std::cout << "get(1) = " << cache.get(1) << "\n"; // -1
    std::cout << "get(4) = " << cache.get(4) << "\n"; // 40
    return 0;
}
