#include <iostream>
#include <vector>
#include <algorithm>

class HashSet {
private:
    struct Node {
        int key;
        Node* next;
        Node(int k, Node* n) : key(k), next(n) {}
    };

    std::vector<Node*> buckets;
    size_t count;
    double maxLoad;

    size_t hashIndex(int key, size_t cap) const {
        long long k = static_cast<long long>(key);
        long long m = static_cast<long long>(cap);
        return static_cast<size_t>(((k % m) + m) % m);
    }

    void rehash(size_t newCap) {
        std::vector<Node*> nextBuckets(newCap, nullptr);
        for (size_t i = 0; i < buckets.size(); ++i) {
            Node* curr = buckets[i];
            while (curr != nullptr) {
                Node* nxt = curr->next;
                size_t idx = hashIndex(curr->key, newCap);
                curr->next = nextBuckets[idx];
                nextBuckets[idx] = curr;
                curr = nxt;
            }
        }
        buckets.swap(nextBuckets);
    }

public:
    explicit HashSet(size_t initialCap = 7, double loadThreshold = 0.75)
        : buckets(initialCap > 0 ? initialCap : 7, nullptr),
          count(0),
          maxLoad(loadThreshold) {}

    ~HashSet() { clear(); }

    HashSet(const HashSet&) = delete;
    HashSet& operator=(const HashSet&) = delete;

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

    // CREATE: returns false if duplicate
    bool insert(int key) {
        size_t idx = hashIndex(key, buckets.size());
        Node* curr = buckets[idx];
        while (curr != nullptr) {
            if (curr->key == key) return false;
            curr = curr->next;
        }
        if (static_cast<double>(count + 1) / buckets.size() > maxLoad) {
            rehash(buckets.size() * 2 + 1);
            idx = hashIndex(key, buckets.size());
        }
        buckets[idx] = new Node(key, buckets[idx]);
        ++count;
        return true;
    }

    // READ: membership check
    bool contains(int key) const {
        size_t idx = hashIndex(key, buckets.size());
        Node* curr = buckets[idx];
        while (curr != nullptr) {
            if (curr->key == key) return true;
            curr = curr->next;
        }
        return false;
    }

    // DELETE
    bool remove(int key) {
        size_t idx = hashIndex(key, buckets.size());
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

    // UPDATE: safely replace oldKey with newKey (re-hashed!)
    bool update(int oldKey, int newKey) {
        if (!contains(oldKey)) return false;
        if (oldKey == newKey) return true;
        if (contains(newKey)) return false; // prevent collapsing two keys
        remove(oldKey);
        insert(newKey);
        return true;
    }

    size_t size() const { return count; }
    size_t bucketCount() const { return buckets.size(); }

    std::vector<int> toSortedVector() const {
        std::vector<int> out;
        out.reserve(count);
        for (size_t i = 0; i < buckets.size(); ++i) {
            Node* curr = buckets[i];
            while (curr != nullptr) {
                out.push_back(curr->key);
                curr = curr->next;
            }
        }
        std::sort(out.begin(), out.end());
        return out;
    }

    std::vector<int> intersectionWith(const HashSet& other) const {
        std::vector<int> res;
        const HashSet& smaller = (count <= other.count) ? *this : other;
        const HashSet& larger  = (count <= other.count) ? other : *this;
        for (size_t i = 0; i < smaller.buckets.size(); ++i) {
            Node* curr = smaller.buckets[i];
            while (curr != nullptr) {
                if (larger.contains(curr->key)) res.push_back(curr->key);
                curr = curr->next;
            }
        }
        std::sort(res.begin(), res.end());
        return res;
    }

    void displaySorted(const char* label) const {
        std::vector<int> vals = toSortedVector();
        std::cout << label << "{ ";
        for (size_t i = 0; i < vals.size(); ++i) {
            std::cout << vals[i];
            if (i + 1 < vals.size()) std::cout << ", ";
        }
        std::cout << " } (size=" << count << ", buckets=" << buckets.size() << ")\n";
    }
};

int main() {
    HashSet hs(7, 0.75);

    std::cout << "=== CREATE ===\n";
    hs.insert(10);
    hs.insert(20);
    hs.insert(30);
    hs.insert(40);
    hs.insert(50);
    std::cout << "duplicate insert(30): " << (hs.insert(30) ? "ADDED" : "REJECTED") << "\n";
    hs.displaySorted("Set: ");

    std::cout << "=== READ ===\n";
    std::cout << "contains(30): " << (hs.contains(30) ? "true" : "false") << "\n";
    std::cout << "contains(99): " << (hs.contains(99) ? "true" : "false") << "\n";

    std::cout << "=== UPDATE (30 -> 35) ===\n";
    hs.update(30, 35);
    hs.displaySorted("After update: ");

    std::cout << "=== DELETE (20) ===\n";
    hs.remove(20);
    hs.displaySorted("After delete: ");

    HashSet other;
    other.insert(35);
    other.insert(50);
    other.insert(99);
    std::vector<int> inter = hs.intersectionWith(other);
    std::cout << "Intersection with {35, 50, 99}: { ";
    for (size_t i = 0; i < inter.size(); ++i) {
        std::cout << inter[i] << (i + 1 < inter.size() ? ", " : " ");
    }
    std::cout << "}\n";
    return 0;
}