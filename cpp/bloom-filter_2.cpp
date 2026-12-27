#include <cstdint>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

class CountingBloomFilter {
    int m;
    int k;
    vector<int> counts;

    uint64_t hash1(const string& s) const {
        uint64_t h = 5381;
        for (int i = 0; i < (int)s.size(); i++) {
            h = h * 33 + (unsigned char)s[i];
        }
        return h;
    }

    uint64_t hash2(const string& s) const {
        uint64_t h = 2166136261u;
        for (int i = 0; i < (int)s.size(); i++) {
            h ^= (unsigned char)s[i];
            h *= 16777619u;
        }
        return (h | 1ULL);
    }

public:
    CountingBloomFilter(int size, int numHashes) : m(size), k(numHashes), counts(size, 0) {}

    void insert(const string& key) {
        uint64_t h1 = hash1(key);
        uint64_t h2 = hash2(key);
        for (int i = 0; i < k; i++) {
            counts[(h1 + (uint64_t)i * h2) % m]++;
        }
    }

    bool mightContain(const string& key) const {
        uint64_t h1 = hash1(key);
        uint64_t h2 = hash2(key);
        for (int i = 0; i < k; i++) {
            if (counts[(h1 + (uint64_t)i * h2) % m] == 0) {
                return false;
            }
        }
        return true;
    }

    void remove(const string& key) {
        if (!mightContain(key)) return;
        uint64_t h1 = hash1(key);
        uint64_t h2 = hash2(key);
        for (int i = 0; i < k; i++) {
            int pos = (int)((h1 + (uint64_t)i * h2) % m);
            if (counts[pos] > 0) counts[pos]--;
        }
    }
};

int main() {
    CountingBloomFilter cbf(64, 3);
    cbf.insert("alpha");
    cbf.insert("beta");
    cbf.insert("gamma");

    cout << "Before delete - beta: " << (cbf.mightContain("beta") ? "Present" : "Absent") << endl;
    cbf.remove("beta");
    cout << "After delete  - beta: " << (cbf.mightContain("beta") ? "Present" : "Absent") << endl;
    cout << "Still present - alpha: " << (cbf.mightContain("alpha") ? "Present" : "Absent") << endl;
    cout << "Still present - gamma: " << (cbf.mightContain("gamma") ? "Present" : "Absent") << endl;
    return 0;
}