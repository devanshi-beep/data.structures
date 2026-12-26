#include <cmath>
#include <cstdint>
#include <iomanip>
#include <iostream>
#include <string>
#include <vector>

namespace HashUtil {
    // 64-bit FNV-1a hash
    uint64_t fnv1a(const std::string& key) {
        uint64_t h = 14695981039346656037ULL;
        for (unsigned char c : key) {
            h ^= static_cast<uint64_t>(c);
            h *= 1099511628211ULL;
        }
        return h;
    }

    // MurmurHash3-style 64-bit avalanche mixer (independent second hash)
    uint64_t splitmix64(const std::string& key) {
        uint64_t h = 0x9e3779b97f4a7c15ULL ^ static_cast<uint64_t>(key.size());
        for (unsigned char c : key) {
            h += static_cast<uint64_t>(c) + 0x9e3779b97f4a7c15ULL;
            uint64_t z = h;
            z = (z ^ (z >> 30)) * 0xbf58476d1ce4e5b9ULL;
            z = (z ^ (z >> 27)) * 0x94d049bb133111ebULL;
            h = z ^ (z >> 31);
        }
        return h;
    }
}

class BloomFilter {
private:
    size_t m;                // number of bits
    size_t k;                // number of hash probes
    size_t insertedCount;
    std::vector<uint8_t> bits;

    size_t probe(uint64_t h1, uint64_t h2, size_t i) const {
        // Double hashing: h_i(x) = (h1 + i * h2) mod m
        return static_cast<size_t>((h1 + i * (h2 | 1ULL)) % m);
    }

public:
    BloomFilter(size_t numBits = 64, size_t numHashes = 3)
        : m(numBits < 8 ? 8 : numBits),
          k(numHashes < 1 ? 1 : numHashes),
          insertedCount(0),
          bits(m, 0) {}

    // CREATE / INSERT in O(k)
    void insert(const std::string& key) {
        uint64_t h1 = HashUtil::fnv1a(key);
        uint64_t h2 = HashUtil::splitmix64(key);
        for (size_t i = 0; i < k; ++i) {
            bits[probe(h1, h2, i)] = 1;
        }
        ++insertedCount;
    }

    // READ: probabilistic membership test in O(k)
    // false -> DEFINITELY NOT present
    // true  -> PROBABLY present (false positives possible)
    bool mayContain(const std::string& key) const {
        uint64_t h1 = HashUtil::fnv1a(key);
        uint64_t h2 = HashUtil::splitmix64(key);
        for (size_t i = 0; i < k; ++i) {
            if (bits[probe(h1, h2, i)] == 0) {
                return false;
            }
        }
        return true;
    }

    // DELETE is NOT supported in a standard Bloom filter (reset/rebuild instead)
    void clear() {
        bits.assign(m, 0);
        insertedCount = 0;
    }

    size_t setBitCount() const {
        size_t cnt = 0;
        for (uint8_t b : bits) cnt += b;
        return cnt;
    }

    double estimatedFPR() const {
        double expTerm = std::exp(-static_cast<double>(k * insertedCount) / static_cast<double>(m));
        return std::pow(1.0 - expTerm, static_cast<double>(k));
    }

    void displayStats() const {
        std::cout << "BloomFilter(m=" << m << ", k=" << k
                  << ", n=" << insertedCount
                  << ", setBits=" << setBitCount()
                  << ", estFPR=" << std::fixed << std::setprecision(4)
                  << estimatedFPR() << ")\n";
    }
};

// Counting Bloom Filter variant: replaces bits with counters to allow deletion
class CountingBloomFilter {
private:
    size_t m;
    size_t k;
    std::vector<uint8_t> counters; // saturating at 255

    size_t probe(uint64_t h1, uint64_t h2, size_t i) const {
        return static_cast<size_t>((h1 + i * (h2 | 1ULL)) % m);
    }

public:
    CountingBloomFilter(size_t numBuckets = 64, size_t numHashes = 3)
        : m(numBuckets < 8 ? 8 : numBuckets),
          k(numHashes < 1 ? 1 : numHashes),
          counters(m, 0) {}

    void insert(const std::string& key) {
        uint64_t h1 = HashUtil::fnv1a(key);
        uint64_t h2 = HashUtil::splitmix64(key);
        for (size_t i = 0; i < k; ++i) {
            size_t idx = probe(h1, h2, i);
            if (counters[idx] < 255) ++counters[idx];
        }
    }

    bool mayContain(const std::string& key) const {
        uint64_t h1 = HashUtil::fnv1a(key);
        uint64_t h2 = HashUtil::splitmix64(key);
        for (size_t i = 0; i < k; ++i) {
            if (counters[probe(h1, h2, i)] == 0) return false;
        }
        return true;
    }

    // DELETE: only safe if key was previously inserted!
    bool remove(const std::string& key) {
        if (!mayContain(key)) return false;
        uint64_t h1 = HashUtil::fnv1a(key);
        uint64_t h2 = HashUtil::splitmix64(key);
        for (size_t i = 0; i < k; ++i) {
            size_t idx = probe(h1, h2, i);
            if (counters[idx] > 0) --counters[idx];
        }
        return true;
    }
};

int main() {
    BloomFilter bf(64, 3);
    std::vector<std::string> items = {"k10", "k20", "k30", "k40", "k50"};
    for (const std::string& s : items) {
        bf.insert(s);
    }
    bf.displayStats();

    std::cout << "mayContain(k30): " << (bf.mayContain("k30") ? "probably yes" : "definitely no") << "\n";
    std::cout << "mayContain(k99): " << (bf.mayContain("k99") ? "probably yes" : "definitely no") << "\n";

    // Rebuild without k20 (standard Bloom filter cannot delete a single bit safely)
    bf.clear();
    for (const std::string& s : {"k10", "k30", "k40", "k50"}) {
        bf.insert(s);
    }
    std::cout << "After rebuild without k20 -> mayContain(k20): "
              << (bf.mayContain("k20") ? "probably yes" : "definitely no") << "\n";

    // Counting Bloom Filter supports deletion via counters
    CountingBloomFilter cbf(64, 3);
    cbf.insert("k10");
    cbf.insert("k20");
    cbf.insert("k30");
    std::cout << "CBF before delete k20: " << (cbf.mayContain("k20") ? "yes" : "no") << "\n";
    cbf.remove("k20");
    std::cout << "CBF after delete k20: " << (cbf.mayContain("k20") ? "yes" : "no") << "\n";
    std::cout << "CBF still has k30: " << (cbf.mayContain("k30") ? "yes" : "no") << "\n";

    return 0;
}
