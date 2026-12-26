#include <iostream>
#include <unordered_map>

class LFUCache {
private:
    struct Node {
        int key;
        int value;
        int freq;
        Node* prev;
        Node* next;
        Node(int k, int v, int f = 1)
            : key(k), value(v), freq(f), prev(nullptr), next(nullptr) {}
    };

    struct DoublyLinkedList {
        Node* head; // MRU inside this frequency bucket
        Node* tail; // LRU inside this frequency bucket
        int size;

        DoublyLinkedList()
            : head(new Node(-1, -1, 0)), tail(new Node(-1, -1, 0)), size(0) {
            head->next = tail;
            tail->prev = head;
        }

        ~DoublyLinkedList() {
            Node* cur = head;
            while (cur) {
                Node* nxt = cur->next;
                delete cur;
                cur = nxt;
            }
        }

        DoublyLinkedList(const DoublyLinkedList&) = delete;
        DoublyLinkedList& operator=(const DoublyLinkedList&) = delete;

        bool empty() const { return size == 0; }

        void pushFront(Node* node) {
            node->next = head->next;
            node->prev = head;
            head->next->prev = node;
            head->next = node;
            ++size;
        }

        void remove(Node* node) {
            node->prev->next = node->next;
            node->next->prev = node->prev;
            node->prev = nullptr;
            node->next = nullptr;
            --size;
        }

        Node* popBack() {
            if (empty()) return nullptr;
            Node* lru = tail->prev;
            remove(lru);
            return lru;
        }
    };

    int capacity;
    int minFreq;
    std::unordered_map<int, Node*> keyMap;
    std::unordered_map<int, DoublyLinkedList*> freqMap;

    DoublyLinkedList* getOrCreateList(int freq) {
        auto it = freqMap.find(freq);
        if (it == freqMap.end()) {
            DoublyLinkedList* list = new DoublyLinkedList();
            freqMap[freq] = list;
            return list;
        }
        return it->second;
    }

    void promote(Node* node) {
        int oldFreq = node->freq;
        DoublyLinkedList* oldList = freqMap[oldFreq];
        oldList->remove(node);
        if (oldList->empty()) {
            if (oldFreq == minFreq) {
                ++minFreq;
            }
            freqMap.erase(oldFreq);
            delete oldList;
        }
        ++node->freq;
        getOrCreateList(node->freq)->pushFront(node);
    }

public:
    explicit LFUCache(int cap) : capacity(cap < 0 ? 0 : cap), minFreq(0) {}

    ~LFUCache() {
        for (auto it = freqMap.begin(); it != freqMap.end(); ++it) {
            delete it->second; // frees all nodes inside each bucket + sentinels
        }
    }

    LFUCache(const LFUCache&) = delete;
    LFUCache& operator=(const LFUCache&) = delete;

    bool empty() const { return keyMap.empty(); }
    int size() const { return static_cast<int>(keyMap.size()); }

    // READ: O(1) lookup, increments frequency & moves to MRU of next bucket
    int get(int key) {
        auto it = keyMap.find(key);
        if (it == keyMap.end()) return -1;
        Node* node = it->second;
        promote(node);
        return node->value;
    }

    // CREATE / UPDATE: O(1) insert or update; evicts LFU (tie-break: LRU)
    void put(int key, int value) {
        if (capacity == 0) return;

        auto it = keyMap.find(key);
        if (it != keyMap.end()) {
            Node* node = it->second;
            node->value = value;
            promote(node);
            return;
        }

        if (static_cast<int>(keyMap.size()) == capacity) {
            DoublyLinkedList* minList = freqMap[minFreq];
            Node* victim = minList->popBack();
            keyMap.erase(victim->key);
            delete victim;
            if (minList->empty()) {
                freqMap.erase(minFreq);
                delete minList;
            }
        }

        Node* node = new Node(key, value, 1);
        getOrCreateList(1)->pushFront(node);
        keyMap[key] = node;
        minFreq = 1;
    }

    // DELETE: explicit O(1) removal
    bool erase(int key) {
        auto it = keyMap.find(key);
        if (it == keyMap.end()) return false;
        Node* node = it->second;
        int f = node->freq;
        DoublyLinkedList* list = freqMap[f];
        list->remove(node);
        keyMap.erase(it);
        delete node;

        if (list->empty()) {
            freqMap.erase(f);
            delete list;
            if (keyMap.empty()) {
                minFreq = 0;
            } else if (f == minFreq) {
                // Find next smallest active frequency
                int nextMin = -1;
                for (auto fit = freqMap.begin(); fit != freqMap.end(); ++fit) {
                    if (nextMin == -1 || fit->first < nextMin) {
                        nextMin = fit->first;
                    }
                }
                minFreq = nextMin;
            }
        }
        return true;
    }

    void display() const {
        std::cout << "LFU (size=" << size() << ", minFreq=" << minFreq << "):";
        if (empty()) {
            std::cout << " (empty)\n";
            return;
        }
        std::cout << "\n";
        // Print active buckets in ascending frequency order
        for (int f = minFreq; !freqMap.empty(); ++f) {
            auto it = freqMap.find(f);
            if (it == freqMap.end()) {
                if (f > minFreq + 20) break;
                continue;
            }
            std::cout << "  freq=" << f << ": ";
            Node* cur = it->second->head->next;
            while (cur != it->second->tail) {
                std::cout << "(" << cur->key << ":" << cur->value << ")";
                cur = cur->next;
                if (cur != it->second->tail) std::cout << " <-> ";
            }
            std::cout << "\n";
        }
    }
};

int main() {
    LFUCache cache(3);
    std::cout << "Empty LFU? " << (cache.empty() ? "yes" : "no") << "\n";

    // Insert 10, 20, 30 (all start at freq=1)
    cache.put(10, 100);
    cache.put(20, 200);
    cache.put(30, 300);
    cache.display();

    // Access 10 twice and 20 once -> freq(10)=3, freq(20)=2, freq(30)=1
    std::cout << "get(10) = " << cache.get(10) << "\n";
    std::cout << "get(10) = " << cache.get(10) << "\n";
    std::cout << "get(20) = " << cache.get(20) << "\n";
    cache.display();

    // Update 30 -> value 350 (freq becomes 2; 20 and 30 tie at minFreq=2, 20 is LRU)
    cache.put(30, 350);
    std::cout << "After put(30, 350):\n";
    cache.display();

    // Insert 40 -> evicts LFU=2 tie-break LRU (key 20)
    cache.put(40, 400);
    std::cout << "After put(40, 400) [evicts 20]:\n";
    cache.display();
    std::cout << "get(20) = " << cache.get(20) << " (evicted)\n";

    // Explicit delete key 40 (minFreq updates to 2!)
    cache.erase(40);
    std::cout << "After erase(40):\n";
    cache.display();

    return 0;
}
