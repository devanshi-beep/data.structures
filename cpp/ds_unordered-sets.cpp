#include <iostream>
#include <vector>
#include <functional>
#include <algorithm>
#include <cmath>

template <typename K, typename Hash = std::hash<K>>
class CustomUnorderedSet {
private:
    struct Node {
        K key;
        Node* next;
        Node(const K& k, Node* n) : key(k), next(n) {}
    };

    std::vector<Node*> buckets;
    size_t elemCount;
    float maxLoad;
    Hash hasher;

    static bool isPrime(size_t n) {
        if (n < 2) return false;
        if (n == 2 || n == 3) return true;
        if (n % 2 == 0 || n % 3 == 0) return false;
        for (size_t i = 5; i * i <= n; i += 6) {
            if (n % i == 0 || n % (i + 2) == 0) return false;
        }
        return true;
    }

    static size_t nextPrime(size_t n) {
        while (!isPrime(n)) ++n;
        return n;
    }

    void maybeGrow() {
        if (static_cast<float>(elemCount + 1) > maxLoad * buckets.size()) {
            rehash(nextPrime(std::max<size_t>(buckets.size() * 2, 5)));
        }
    }

public:
    explicit CustomUnorderedSet(size_t initialBuckets = 5, float ml = 1.0f)
        : buckets(initialBuckets > 0 ? initialBuckets : 5, nullptr),
          elemCount(0),
          maxLoad(ml > 0.0f ? ml : 1.0f) {}

    ~CustomUnorderedSet() { clear(); }

    CustomUnorderedSet(const CustomUnorderedSet&) = delete;
    CustomUnorderedSet& operator=(const CustomUnorderedSet&) = delete;

    size_t size() const { return elemCount; }
    bool empty() const { return elemCount == 0; }
    size_t bucket_count() const { return buckets.size(); }
    float load_factor() const {
        return static_cast<float>(elemCount) / static_cast<float>(buckets.size());
    }
    float max_load_factor() const { return maxLoad; }
    void max_load_factor(float ml) { if (ml > 0.0f) maxLoad = ml; }
    size_t bucket(const K& key) const { return hasher(key) % buckets.size(); }

    void rehash(size_t n) {
        size_t minNeeded = static_cast<size_t>(std::ceil(static_cast<double>(elemCount) / maxLoad));
        size_t newCap = nextPrime(std::max(n, std::max<size_t>(minNeeded, 1)));
        if (newCap == buckets.size()) return;
        std::vector<Node*> nextBuckets(newCap, nullptr);
        for (size_t i = 0; i < buckets.size(); ++i) {
            Node* curr = buckets[i];
            while (curr != nullptr) {
                Node* nxt = curr->next;
                size_t idx = hasher(curr->key) % newCap;
                curr->next = nextBuckets[idx];
                nextBuckets[idx] = curr;
                curr = nxt;
            }
        }
        buckets.swap(nextBuckets);
    }

    void reserve(size_t expected) {
        size_t needed = static_cast<size_t>(std::ceil(static_cast<double>(expected) / maxLoad));
        if (needed > buckets.size()) rehash(needed);
    }

    void clear() {
        for (size_t i = 0; i < buckets.size(); ++i) {
            Node* curr = buckets[i];
            while (curr != nullptr) {
                Node* nxt = curr->next;
                delete curr;
                curr = nxt;
            }
            buckets[i] = nullptr;
        }
        elemCount = 0;
    }

    // CREATE: returns true if inserted, false if duplicate
    bool insert(const K& key) {
        size_t idx = bucket(key);
        for (Node* c = buckets[idx]; c != nullptr; c = c->next) {
            if (c->key == key) return false;
        }
        maybeGrow();
        idx = bucket(key);
        buckets[idx] = new Node(key, buckets[idx]);
        ++elemCount;
        return true;
    }

    // READ
    size_t count(const K& key) const {
        size_t idx = bucket(key);
        for (Node* c = buckets[idx]; c != nullptr; c = c->next) {
            if (c->key == key) return 1;
        }
        return 0;
    }

    bool contains(const K& key) const { return count(key) == 1; }

    // DELETE
    size_t erase(const K& key) {
        size_t idx = bucket(key);
        Node* curr = buckets[idx];
        Node* prev = nullptr;
        while (curr != nullptr) {
            if (curr->key == key) {
                if (prev == nullptr) buckets[idx] = curr->next;
                else prev->next = curr->next;
                delete curr;
                --elemCount;
                return 1;
            }
            prev = curr;
            curr = curr->next;
        }
        return 0;
    }

    // UPDATE: erase oldKey + insert newKey
    bool update(const K& oldKey, const K& newKey) {
        if (!contains(oldKey)) return false;
        if (oldKey == newKey) return true;
        if (contains(newKey)) return false;
        erase(oldKey);
        insert(newKey);
        return true;
    }

    void displaySorted() const {
        std::vector<K> vals;
        vals.reserve(elemCount);
        for (size_t i = 0; i < buckets.size(); ++i) {
            for (Node* c = buckets[i]; c != nullptr; c = c->next) vals.push_back(c->key);
        }
        std::sort(vals.begin(), vals.end());
        std::cout << "{ ";
        for (size_t i = 0; i < vals.size(); ++i) {
            std::cout << vals[i] << (i + 1 < vals.size() ? ", " : " ");
        }
        std::cout << "} | size=" << elemCount << ", buckets=" << buckets.size()
                  << ", load=" << load_factor() << "\n";
    }
};

int main() {
    CustomUnorderedSet<int> us(5, 1.0f);

    std::cout << "=== CREATE ===\n";
    us.insert(10);
    us.insert(20);
    us.insert(30);
    us.insert(40);
    us.insert(50);
    std::cout << "duplicate insert(20): " << (us.insert(20) ? "INSERTED" : "REJECTED") << "\n";
    us.displaySorted();

    std::cout << "=== READ ===\n";
    std::cout << "contains(30): " << (us.contains(30) ? "true" : "false")
              << ", count(99): " << us.count(99) << "\n";

    std::cout << "=== UPDATE (30 -> 35) ===\n";
    us.update(30, 35);
    us.displaySorted();

    std::cout << "=== DELETE (20) & RESERVE(10) ===\n";
    us.erase(20);
    us.reserve(10);
    us.displaySorted();
    return 0;
}