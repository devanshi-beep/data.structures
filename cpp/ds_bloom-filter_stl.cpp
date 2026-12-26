#include <bitset>
#include <functional>
#include <iostream>
#include <string>

template <size_t M = 64>
class BitsetBloomFilter {
private:
    std::bitset<M> bits;
    std::hash<std::string> hasher;

    size_t h1(const std::string& s) const { return hasher(s) % M; }
    size_t h2(const std::string& s) const { return (hasher("seed#" + s) * 2654435761ULL) % M; }
    size_t h3(const std::string& s) const { return (hasher(s + "#alt") * 11400714819323198485ULL) % M; }

public:
    void insert(const std::string& s) {
        bits.set(h1(s));
        bits.set(h2(s));
        bits.set(h3(s));
    }

    bool mayContain(const std::string& s) const {
        return bits.test(h1(s)) && bits.test(h2(s)) && bits.test(h3(s));
    }

    void clear() { bits.reset(); }
    size_t countSetBits() const { return bits.count(); }
};

int main() {
    BitsetBloomFilter<64> bf;
    bf.insert("alpha");
    bf.insert("beta");
    bf.insert("gamma");
    std::cout << "Set bits: " << bf.countSetBits() << "/64\n";
    std::cout << "mayContain(beta): " << (bf.mayContain("beta") ? "probably yes" : "no") << "\n";
    std::cout << "mayContain(delta): " << (bf.mayContain("delta") ? "probably yes" : "no") << "\n";
    bf.clear();
    std::cout << "After clear, set bits: " << bf.countSetBits() << "\n";
    return 0;
}
