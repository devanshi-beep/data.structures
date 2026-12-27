#include <cstdint>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

class BloomFilter {
    int m;
    int k;
    vector<bool> bits;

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
    BloomFilter(int size, int numHashes) : m(size), k(numHashes), bits(size, false) {}

    void insert(const string& key) {
        uint64_t h1 = hash1(key);
        uint64_t h2 = hash2(key);
        for (int i = 0; i < k; i++) {
            bits[(h1 + (uint64_t)i * h2) % m] = true;
        }
    }

    bool mightContain(const string& key) const {
        uint64_t h1 = hash1(key);
        uint64_t h2 = hash2(key);
        for (int i = 0; i < k; i++) {
            if (!bits[(h1 + (uint64_t)i * h2) % m]) {
                return false;
            }
        }
        return true;
    }
};

int main() {
    BloomFilter bf(64, 3);
    bf.insert("apple");
    bf.insert("banana");
    bf.insert("cherry");

    vector<string> tests = {"apple", "banana", "grape", "mango", "cherry"};
    for (int i = 0; i < (int)tests.size(); i++) {
        cout << tests[i] << ": "
             << (bf.mightContain(tests[i]) ? "Possibly Present" : "Definitely Not Present")
             << endl;
    }
    return 0;
}