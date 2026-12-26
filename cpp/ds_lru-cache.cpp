#include <iostream>
#include <unordered_map>

class LRUCache {
private:
    struct Node {
        int key;
        int value;
        Node* prev;
        Node* next;
        Node(int k, int v) : key(k), value(v), prev(nullptr), next(nullptr) {}
    };

    int capacity;
    Node* head; // sentinel MRU end
    Node* tail; // sentinel LRU end
    std::unordered_map<int, Node*> map;

    void addToFront(Node* node) {
        node->next = head->next;
        node->prev = head;
        head->next->prev = node;
        head->next = node;
    }

    void detach(Node* node) {
        node->prev->next = node->next;
        node->next->prev = node->prev;
        node->prev = nullptr;
        node->next = nullptr;
    }

    void moveToFront(Node* node) {
        detach(node);
        addToFront(node);
    }

public:
    explicit LRUCache(int cap)
        : capacity(cap < 0 ? 0 : cap),
          head(new Node(-1, -1)),
          tail(new Node(-1, -1)) {
        head->next = tail;
        tail->prev = head;
    }

    ~LRUCache() {
        Node* cur = head;
        while (cur) {
            Node* nxt = cur->next;
            delete cur;
            cur = nxt;
        }
    }

    LRUCache(const LRUCache&) = delete;
    LRUCache& operator=(const LRUCache&) = delete;

    int size() const { return static_cast<int>(map.size()); }
    bool empty() const { return map.empty(); }

    // READ: O(1) lookup, marks entry as Most Recently Used
    int get(int key) {
        auto it = map.find(key);
        if (it == map.end()) return -1;
        Node* node = it->second;
        moveToFront(node);
        return node->value;
    }

    // READ (non-promoting check)
    bool contains(int key) const {
        return map.find(key) != map.end();
    }

    // CREATE / UPDATE: O(1) insert or update, evicts LRU if full
    void put(int key, int value) {
        if (capacity == 0) return;

        auto it = map.find(key);
        if (it != map.end()) {
            Node* node = it->second;
            node->value = value;
            moveToFront(node);
            return;
        }

        if (static_cast<int>(map.size()) == capacity) {
            Node* lru = tail->prev;
            detach(lru);
            map.erase(lru->key);
            delete lru;
        }

        Node* node = new Node(key, value);
        addToFront(node);
        map[key] = node;
    }

    // DELETE: explicit O(1) removal
    bool erase(int key) {
        auto it = map.find(key);
        if (it == map.end()) return false;
        Node* node = it->second;
        detach(node);
        map.erase(it);
        delete node;
        return true;
    }

    void display() const {
        std::cout << "LRU [MRU -> LRU]: ";
        Node* cur = head->next;
        while (cur != tail) {
            std::cout << "(" << cur->key << ":" << cur->value << ")";
            cur = cur->next;
            if (cur != tail) std::cout << " <-> ";
        }
        if (empty()) std::cout << "(empty)";
        std::cout << "\n";
    }
};

int main() {
    LRUCache cache(4);
    std::cout << "Empty cache? " << (cache.empty() ? "yes" : "no") << "\n";

    // Insert 4 entries (capacity = 4)
    cache.put(10, 100);
    cache.put(20, 200);
    cache.put(30, 300);
    cache.put(40, 400);
    cache.display();

    // Read key 20 -> promoted to MRU
    std::cout << "get(20) = " << cache.get(20) << "\n";
    cache.display();

    // Update key 30 -> value 350, promoted to MRU
    cache.put(30, 350);
    std::cout << "After put(30, 350):\n";
    cache.display();

    // Insert key 50 -> evicts LRU (key 10)
    cache.put(50, 500);
    std::cout << "After put(50, 500) [evicts 10]:\n";
    cache.display();
    std::cout << "get(10) = " << cache.get(10) << " (evicted)\n";

    // Explicit delete key 20
    cache.erase(20);
    std::cout << "After erase(20):\n";
    cache.display();

    return 0;
}
