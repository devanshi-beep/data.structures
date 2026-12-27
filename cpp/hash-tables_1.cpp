#include <iostream>
#include <list>
#include <string>
#include <utility>
#include <vector>
using namespace std;

class ChainedHashTable {
    vector<list<pair<int, string>>> buckets;
    int hashIdx(int k) const { int m = static_cast<int>(buckets.size()); return ((k % m) + m) % m; }
public:
    explicit ChainedHashTable(int size) : buckets(size) {}
    void insert(int k, const string& v) {
        auto& chain = buckets[hashIdx(k)];
        for (auto& e : chain) {
            if (e.first == k) { e.second = v; return; }
        }
        chain.push_back(make_pair(k, v));
    }
    bool search(int k, string& out) const {
        for (const auto& e : buckets[hashIdx(k)]) {
            if (e.first == k) { out = e.second; return true; }
        }
        return false;
    }
    bool remove(int k) {
        auto& chain = buckets[hashIdx(k)];
        for (auto it = chain.begin(); it != chain.end(); ++it) {
            if (it->first == k) { chain.erase(it); return true; }
        }
        return false;
    }
    void print() const {
        for (size_t i = 0; i < buckets.size(); ++i) {
            cout << "[" << i << "]:";
            for (const auto& e : buckets[i]) cout << " -> (" << e.first << "," << e.second << ")";
            cout << "\n";
        }
    }
};

int main() {
    ChainedHashTable ht(5);
    ht.insert(10, "ten");
    ht.insert(15, "fifteen");
    ht.insert(7, "seven");
    ht.insert(12, "twelve");
    ht.insert(10, "TEN");
    string val;
    cout << "search(15): " << (ht.search(15, val) ? val : "missing") << "\n";
    cout << "remove(10): " << (ht.remove(10) ? "ok" : "missing") << "\n";
    ht.print();
    return 0;
}