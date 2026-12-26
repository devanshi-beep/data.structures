#include <iostream>
#include <vector>
#include <functional>
#include <stdexcept>
#include <algorithm>
#include <cmath>
#include <utility>

template <typename K, typename V, typename Hash = std::hash<K>>
class CustomUnorderedMap {
private:
    struct Node {
        K key;
        V value;
        Node* next;
        Node(const K& k, const V& v, Node* n) : key(k), value(v), next(n) {}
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
            size_t target = nextPrime(std::max<size_t>(buckets.size() * 2, 5));
            rehash(target);
        }
    }

public:
    explicit CustomUnorderedMap(size_t initialBuckets = 5, float maxLoadFactorVal = 1.0f)
        : buckets(initialBuckets > 0 ? initialBuckets : 5, nullptr),
          elemCount(0),
          maxLoad(maxLoadFactorVal > 0.0f ? maxLoadFactorVal : 1.0f) {}

    ~CustomUnorderedMap() { clear(); }

    CustomUnorderedMap(const CustomUnorderedMap&) = delete;
    CustomUnorderedMap& operator=(const CustomUnorderedMap&) = delete;

    // Hash-policy interface mirroring std::unordered_map
    size_t size() const { return elemCount; }
    bool empty() const { return elemCount == 0; }
    size_t bucket_count() const { return buckets.size(); }
    float load_factor() const {
        return static_cast<float>(elemCount) / static_cast<float>(buckets.size());
    }
    float max_load_factor() const { return maxLoad; }
    void max_load_factor(float ml) { if (ml > 0.0f) maxLoad = ml; }

    size_t bucket(const K& key) const {
        return hasher(key) % buckets.size();
    }

    size_t bucket_size(size_t b) const {
        size_t cnt = 0;
        Node* curr = buckets[b];
        while (curr != nullptr) { ++cnt; curr = curr->next; }
        return cnt;
    }

    void rehash(size_t n) {
        size_t minNeeded = static_cast<size_t>(std::ceil(static_cast<double>(elemCount) / maxLoad));
        size_t newCap = nextPrime(std::max(n, std::max<size_t>(minNeeded, 1)));
        if (newCap == buckets.size()) return;
        std::vector<Node*> newBuckets(newCap, nullptr);
        for (size_t i = 0; i < buckets.size(); ++i) {
            Node* curr = buckets[i];
            while (curr != nullptr) {
                Node* nxt = curr->next;
                size_t idx = hasher(curr->key) % newCap;
                curr->next = newBuckets[idx];
                newBuckets[idx] = curr;
                curr = nxt;
            }
        }
        buckets.swap(newBuckets);
    }

    void reserve(size_t expectedElements) {
        size_t needed = static_cast<size_t>(std::ceil(static_cast<double>(expectedElements) / maxLoad));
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

    // CREATE: insert without overwriting
    bool insert(const K& key, const V& value) {
        size_t idx = bucket(key);
        for (Node* c = buckets[idx]; c != nullptr; c = c->next) {
            if (c->key == key) return false;
        }
        maybeGrow();
        idx = bucket(key);
        buckets[idx] = new Node(key, value, buckets[idx]);
        ++elemCount;
        return true;
    }

    // READ: throws std::out_of_range if absent
    V& at(const K& key) {
        size_t idx = bucket(key);
        for (Node* c = buckets[idx]; c != nullptr; c = c->next) {
            if (c->key == key) return c->value;
        }
        throw std::out_of_range("CustomUnorderedMap::at: key not found");
    }

    const V& at(const K& key) const {
        size_t idx = bucket(key);
        for (Node* c = buckets[idx]; c != nullptr; c = c->next) {
            if (c->key == key) return c->value;
        }
        throw std::out_of_range("CustomUnorderedMap::at: key not found");
    }

    size_t count(const K& key) const {
        size_t idx = bucket(key);
        for (Node* c = buckets[idx]; c != nullptr; c = c->next) {
            if (c->key == key) return 1;
        }
        return 0;
    }

    // UPDATE / UPSERT via operator[]
    V& operator[](const K& key) {
        size_t idx = bucket(key);
        for (Node* c = buckets[idx]; c != nullptr; c = c->next) {
            if (c->key == key) return c->value;
        }
        maybeGrow();
        idx = bucket(key);
        buckets[idx] = new Node(key, V(), buckets[idx]);
        ++elemCount;
        return buckets[idx]->value;
    }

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

    void displaySorted() const {
        std::vector<std::pair<K, V>> items;
        items.reserve(elemCount);
        for (size_t i = 0; i < buckets.size(); ++i) {
            for (Node* c = buckets[i]; c != nullptr; c = c->next) {
                items.push_back(std::make_pair(c->key, c->value));
            }
        }
        std::sort(items.begin(), items.end());
        std::cout << "{ ";
        for (size_t i = 0; i < items.size(); ++i) {
            std::cout << items[i].first << ":" << items[i].second;
            if (i + 1 < items.size()) std::cout << ", ";
        }
        std::cout << " } | size=" << elemCount << ", buckets=" << buckets.size()
                  << ", load=" << load_factor() << "\n";
    }
};

int main() {
    CustomUnorderedMap<int, int> um(5, 1.0f);

    std::cout << "=== CREATE ===\n";
    um.insert(10, 100);
    um.insert(20, 200);
    um.insert(30, 300);
    um.insert(40, 400);
    um.insert(50, 500);
    um.displaySorted();

    std::cout << "=== READ ===\n";
    std::cout << "at(30) = " << um.at(30) << ", count(99) = " << um.count(99) << "\n";
    try {
        std::cout << um.at(99) << "\n";
    } catch (const std::out_of_range& e) {
        std::cout << "Caught expected exception: " << e.what() << "\n";
    }

    std::cout << "=== UPDATE (30 -> 35) & RESERVE ===\n";
    um[30] = 35;
    um.reserve(10); // ensures capacity >= 10 without rehashing per insert
    um.displaySorted();

    std::cout << "=== DELETE (20) ===\n";
    std::cout << "erase(20) returned: " << um.erase(20) << "\n";
    um.displaySorted();
    return 0;
}