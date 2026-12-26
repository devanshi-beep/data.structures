#include <iostream>
#include <vector>
#include <functional>
#include <algorithm>
#include <utility>

template <typename K, typename V, typename Hash = std::hash<K>>
class HashMap {
private:
    struct Node {
        K key;
        V value;
        Node* next;
        Node(const K& k, const V& v, Node* n) : key(k), value(v), next(n) {}
    };

    std::vector<Node*> buckets;
    size_t count;
    double maxLoad;
    Hash hasher;

    size_t bucketIndex(const K& key, size_t cap) const {
        return hasher(key) % cap;
    }

    void rehash(size_t newCap) {
        std::vector<Node*> nextBuckets(newCap, nullptr);
        for (size_t i = 0; i < buckets.size(); ++i) {
            Node* curr = buckets[i];
            while (curr != nullptr) {
                Node* nxt = curr->next;
                size_t idx = bucketIndex(curr->key, newCap);
                curr->next = nextBuckets[idx];
                nextBuckets[idx] = curr;
                curr = nxt;
            }
        }
        buckets.swap(nextBuckets);
    }

public:
    explicit HashMap(size_t initialCap = 7, double loadThreshold = 0.75)
        : buckets(initialCap > 0 ? initialCap : 7, nullptr),
          count(0),
          maxLoad(loadThreshold) {}

    ~HashMap() { clear(); }

    HashMap(const HashMap&) = delete;
    HashMap& operator=(const HashMap&) = delete;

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
        count = 0;
    }

    // CREATE / UPSERT: inserts new key or updates existing key's value
    bool put(const K& key, const V& value) {
        size_t idx = bucketIndex(key, buckets.size());
        Node* curr = buckets[idx];
        while (curr != nullptr) {
            if (curr->key == key) {
                curr->value = value;
                return false; // updated existing
            }
            curr = curr->next;
        }
        if (static_cast<double>(count + 1) / buckets.size() > maxLoad) {
            rehash(buckets.size() * 2 + 1);
            idx = bucketIndex(key, buckets.size());
        }
        buckets[idx] = new Node(key, value, buckets[idx]);
        ++count;
        return true; // inserted new
    }

    // READ
    V* find(const K& key) {
        size_t idx = bucketIndex(key, buckets.size());
        Node* curr = buckets[idx];
        while (curr != nullptr) {
            if (curr->key == key) return &(curr->value);
            curr = curr->next;
        }
        return nullptr;
    }

    const V* find(const K& key) const {
        size_t idx = bucketIndex(key, buckets.size());
        Node* curr = buckets[idx];
        while (curr != nullptr) {
            if (curr->key == key) return &(curr->value);
            curr = curr->next;
        }
        return nullptr;
    }

    bool containsKey(const K& key) const {
        return find(key) != nullptr;
    }

    // UPDATE existing key only
    bool update(const K& key, const V& newValue) {
        V* ptr = find(key);
        if (ptr == nullptr) return false;
        *ptr = newValue;
        return true;
    }

    // DELETE
    bool remove(const K& key) {
        size_t idx = bucketIndex(key, buckets.size());
        Node* curr = buckets[idx];
        Node* prev = nullptr;
        while (curr != nullptr) {
            if (curr->key == key) {
                if (prev == nullptr) buckets[idx] = curr->next;
                else prev->next = curr->next;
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
    bool empty() const { return count == 0; }

    void displaySorted() const {
        std::vector<std::pair<K, V>> entries;
        entries.reserve(count);
        for (size_t i = 0; i < buckets.size(); ++i) {
            Node* curr = buckets[i];
            while (curr != nullptr) {
                entries.push_back(std::make_pair(curr->key, curr->value));
                curr = curr->next;
            }
        }
        std::sort(entries.begin(), entries.end());
        std::cout << "{ ";
        for (size_t i = 0; i < entries.size(); ++i) {
            std::cout << entries[i].first << " -> " << entries[i].second;
            if (i + 1 < entries.size()) std::cout << ", ";
        }
        std::cout << " } (size=" << count << ", buckets=" << buckets.size() << ")\n";
    }
};

int main() {
    HashMap<int, int> map(7, 0.75);

    std::cout << "=== CREATE ===\n";
    map.put(10, 1);
    map.put(20, 2);
    map.put(30, 3);
    map.put(40, 4);
    map.put(50, 5);
    map.displaySorted();

    std::cout << "=== READ ===\n";
    int* found = map.find(30);
    std::cout << "find(30): " << (found ? *found : -1) << "\n";
    std::cout << "containsKey(99): " << (map.containsKey(99) ? "true" : "false") << "\n";

    std::cout << "=== UPDATE (30 -> 35) ===\n";
    map.update(30, 35);
    map.put(60, 6); // triggers rehash 7 -> 15
    map.displaySorted();

    std::cout << "=== DELETE (20) ===\n";
    std::cout << "remove(20): " << (map.remove(20) ? "removed" : "missing") << "\n";
    map.displaySorted();
    return 0;
}