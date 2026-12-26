#include <iostream>
#include <vector>
#include <algorithm>
#include <cmath>
#include <utility>

class HashTable {
private:
    struct Node {
        int key;
        int value;
        Node* next;
        Node(int k, int v, Node* n) : key(k), value(v), next(n) {}
    };

    std::vector<Node*> buckets;
    size_t count;
    double maxLoadFactor;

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

    // Simple modulo hash (kept transparent so 10, 20, 30 visibly collide at B=5)
    size_t hashIndex(int key, size_t bucketCount) const {
        long long k = static_cast<long long>(key);
        long long m = static_cast<long long>(bucketCount);
        return static_cast<size_t>(((k % m) + m) % m);
    }

    void rehash(size_t newBucketCount) {
        std::vector<Node*> newBuckets(newBucketCount, nullptr);
        for (size_t i = 0; i < buckets.size(); ++i) {
            Node* curr = buckets[i];
            while (curr != nullptr) {
                Node* nextNode = curr->next;
                size_t idx = hashIndex(curr->key, newBucketCount);
                curr->next = newBuckets[idx];
                newBuckets[idx] = curr;
                curr = nextNode;
            }
        }
        buckets.swap(newBuckets);
    }

    void clearNodes() {
        for (size_t i = 0; i < buckets.size(); ++i) {
            Node* curr = buckets[i];
            while (curr != nullptr) {
                Node* nextNode = curr->next;
                delete curr;
                curr = nextNode;
            }
            buckets[i] = nullptr;
        }
        count = 0;
    }

public:
    explicit HashTable(size_t initialBuckets = 5, double maxLoad = 0.75)
        : buckets(initialBuckets > 0 ? initialBuckets : 5, nullptr),
          count(0),
          maxLoadFactor(maxLoad) {}

    ~HashTable() {
        clearNodes();
    }

    HashTable(const HashTable&) = delete;
    HashTable& operator=(const HashTable&) = delete;

    // CREATE: insert new key-value pair (reject duplicate keys)
    bool insert(int key, int value) {
        size_t idx = hashIndex(key, buckets.size());
        Node* curr = buckets[idx];
        while (curr != nullptr) {
            if (curr->key == key) return false; // duplicate key
            curr = curr->next;
        }

        if (static_cast<double>(count + 1) / buckets.size() > maxLoadFactor) {
            size_t newCap = nextPrime(buckets.size() * 2);
            std::cout << "  [Rehash] load " << (count + 1) << "/" << buckets.size()
                      << " > " << maxLoadFactor << " -> resizing to " << newCap << " buckets\n";
            rehash(newCap);
            idx = hashIndex(key, buckets.size());
        }

        buckets[idx] = new Node(key, value, buckets[idx]);
        ++count;
        return true;
    }

    // READ: lookup value by key
    bool read(int key, int& outValue) const {
        size_t idx = hashIndex(key, buckets.size());
        Node* curr = buckets[idx];
        while (curr != nullptr) {
            if (curr->key == key) {
                outValue = curr->value;
                return true;
            }
            curr = curr->next;
        }
        return false;
    }

    // UPDATE: modify value for existing key
    bool update(int key, int newValue) {
        size_t idx = hashIndex(key, buckets.size());
        Node* curr = buckets[idx];
        while (curr != nullptr) {
            if (curr->key == key) {
                curr->value = newValue;
                return true;
            }
            curr = curr->next;
        }
        return false;
    }

    // DELETE: remove key-value pair by key
    bool deleteElement(int key) {
        size_t idx = hashIndex(key, buckets.size());
        Node* curr = buckets[idx];
        Node* prev = nullptr;
        while (curr != nullptr) {
            if (curr->key == key) {
                if (prev == nullptr) {
                    buckets[idx] = curr->next;
                } else {
                    prev->next = curr->next;
                }
                delete curr;
                --count;
                return true;
            }
            prev = curr;
            curr = curr->next;
        }
        return false;
    }

    size_t size() const { return count; }
    size_t bucketCount() const { return buckets.size(); }
    double loadFactor() const {
        return static_cast<double>(count) / buckets.size();
    }

    void displayBuckets() const {
        std::cout << "Buckets (count=" << count << ", B=" << buckets.size()
                  << ", load=" << loadFactor() << "):\n";
        for (size_t i = 0; i < buckets.size(); ++i) {
            if (buckets[i] == nullptr) continue;
            std::cout << "  [" << i << "] -> ";
            Node* curr = buckets[i];
            while (curr != nullptr) {
                std::cout << "(" << curr->key << ":" << curr->value << ")";
                if (curr->next != nullptr) std::cout << " -> ";
                curr = curr->next;
            }
            std::cout << "\n";
        }
    }

    void displaySorted() const {
        std::vector<std::pair<int, int>> items;
        items.reserve(count);
        for (size_t i = 0; i < buckets.size(); ++i) {
            Node* curr = buckets[i];
            while (curr != nullptr) {
                items.push_back(std::make_pair(curr->key, curr->value));
                curr = curr->next;
            }
        }
        std::sort(items.begin(), items.end());
        std::cout << "Sorted entries: { ";
        for (size_t i = 0; i < items.size(); ++i) {
            std::cout << items[i].first << ":" << items[i].second;
            if (i + 1 < items.size()) std::cout << ", ";
        }
        std::cout << " }\n";
    }
};

int main() {
    HashTable ht(5, 0.75);

    std::cout << "=== CREATE (10, 20, 30 collide in bucket 0) ===\n";
    ht.insert(10, 100);
    ht.insert(20, 200);
    ht.insert(30, 300);
    ht.displayBuckets();

    std::cout << "\n=== TRIGGER REHASH (insert 40, 50) ===\n";
    ht.insert(40, 400);
    ht.insert(50, 500);
    std::cout << "Duplicate insert(20, 999): " << (ht.insert(20, 999) ? "OK" : "REJECTED") << "\n";
    ht.displayBuckets();

    std::cout << "\n=== READ ===\n";
    int val = 0;
    if (ht.read(30, val)) std::cout << "read(30) = " << val << "\n";
    std::cout << "read(99) found? " << (ht.read(99, val) ? "YES" : "NO") << "\n";

    std::cout << "\n=== UPDATE (30 -> 35) ===\n";
    ht.update(30, 35);
    ht.displaySorted();

    std::cout << "\n=== DELETE (20) ===\n";
    std::cout << "delete(20): " << (ht.deleteElement(20) ? "DELETED" : "NOT FOUND") << "\n";
    std::cout << "delete(99): " << (ht.deleteElement(99) ? "DELETED" : "NOT FOUND") << "\n";
    ht.displayBuckets();
    ht.displaySorted();
    return 0;
}