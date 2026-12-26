#include <iostream>
#include <limits>
#include <random>
#include <vector>

class SkipList {
private:
    static const int MAX_LEVEL = 6;

    struct Node {
        int key;
        int value;
        std::vector<Node*> forward;

        Node(int k, int v, int level)
            : key(k), value(v), forward(level + 1, nullptr) {}
    };

    Node* header;
    int currentLevel;
    int count;
    std::mt19937 rng;
    std::bernoulli_distribution coin;

    int randomLevel() {
        int lvl = 0;
        while (lvl < MAX_LEVEL && coin(rng)) {
            ++lvl;
        }
        return lvl;
    }

public:
    SkipList()
        : header(new Node(std::numeric_limits<int>::min(), 0, MAX_LEVEL)),
          currentLevel(0),
          count(0),
          rng(42),       // deterministic seed for reproducible output
          coin(0.5) {}

    ~SkipList() {
        Node* cur = header;
        while (cur) {
            Node* nxt = cur->forward[0];
            delete cur;
            cur = nxt;
        }
    }

    SkipList(const SkipList&) = delete;
    SkipList& operator=(const SkipList&) = delete;

    bool empty() const { return count == 0; }
    int size() const { return count; }

    // READ: expected O(log n) search
    bool search(int key, int& outValue) const {
        Node* cur = header;
        for (int lvl = currentLevel; lvl >= 0; --lvl) {
            while (cur->forward[lvl] && cur->forward[lvl]->key < key) {
                cur = cur->forward[lvl];
            }
        }
        cur = cur->forward[0];
        if (cur && cur->key == key) {
            outValue = cur->value;
            return true;
        }
        return false;
    }

    // CREATE / UPSERT: expected O(log n)
    void insert(int key, int value) {
        std::vector<Node*> update(MAX_LEVEL + 1, nullptr);
        Node* cur = header;

        for (int lvl = currentLevel; lvl >= 0; --lvl) {
            while (cur->forward[lvl] && cur->forward[lvl]->key < key) {
                cur = cur->forward[lvl];
            }
            update[lvl] = cur;
        }

        cur = cur->forward[0];
        if (cur && cur->key == key) {
            cur->value = value; // update existing
            return;
        }

        int newLvl = randomLevel();
        if (newLvl > currentLevel) {
            for (int lvl = currentLevel + 1; lvl <= newLvl; ++lvl) {
                update[lvl] = header;
            }
            currentLevel = newLvl;
        }

        Node* node = new Node(key, value, newLvl);
        for (int lvl = 0; lvl <= newLvl; ++lvl) {
            node->forward[lvl] = update[lvl]->forward[lvl];
            update[lvl]->forward[lvl] = node;
        }
        ++count;
    }

    // UPDATE: expected O(log n)
    bool update(int key, int newValue) {
        Node* cur = header;
        for (int lvl = currentLevel; lvl >= 0; --lvl) {
            while (cur->forward[lvl] && cur->forward[lvl]->key < key) {
                cur = cur->forward[lvl];
            }
        }
        cur = cur->forward[0];
        if (cur && cur->key == key) {
            cur->value = newValue;
            return true;
        }
        return false;
    }

    // DELETE: expected O(log n)
    bool remove(int key) {
        std::vector<Node*> update(MAX_LEVEL + 1, nullptr);
        Node* cur = header;

        for (int lvl = currentLevel; lvl >= 0; --lvl) {
            while (cur->forward[lvl] && cur->forward[lvl]->key < key) {
                cur = cur->forward[lvl];
            }
            update[lvl] = cur;
        }

        cur = cur->forward[0];
        if (!cur || cur->key != key) return false;

        for (int lvl = 0; lvl <= currentLevel; ++lvl) {
            if (update[lvl]->forward[lvl] != cur) break;
            update[lvl]->forward[lvl] = cur->forward[lvl];
        }
        delete cur;
        --count;

        while (currentLevel > 0 && header->forward[currentLevel] == nullptr) {
            --currentLevel;
        }
        return true;
    }

    void displayLevels() const {
        if (count == 0) {
            std::cout << "(empty skip list)\n";
            return;
        }
        for (int lvl = currentLevel; lvl >= 0; --lvl) {
            std::cout << "  L" << lvl << ": ";
            Node* cur = header->forward[lvl];
            while (cur) {
                std::cout << cur->key << ":" << cur->value;
                cur = cur->forward[lvl];
                if (cur) std::cout << " -> ";
            }
            std::cout << "\n";
        }
    }
};

int main() {
    SkipList sl;
    std::cout << "Empty Skip List? " << (sl.empty() ? "yes" : "no") << "\n";

    // Insert 10, 20, 30, 40, 50
    sl.insert(10, 100);
    sl.insert(20, 200);
    sl.insert(30, 300);
    sl.insert(40, 400);
    sl.insert(50, 500);
    std::cout << "After inserting 10..50 (size=" << sl.size() << "):\n";
    sl.displayLevels();

    // Search
    int val = 0;
    std::cout << "search(30): " << (sl.search(30, val) ? std::to_string(val) : "miss") << "\n";
    std::cout << "search(99): " << (sl.search(99, val) ? std::to_string(val) : "miss") << "\n";

    // Update 30 -> value 350
    sl.update(30, 350);
    std::cout << "After update(30, 350):\n";
    sl.displayLevels();

    // Delete 20
    sl.remove(20);
    std::cout << "After remove(20) (size=" << sl.size() << "):\n";
    sl.displayLevels();

    // Insert extra keys to show multi-level express lanes
    sl.insert(25, 250);
    sl.insert(60, 600);
    sl.insert(5, 50);
    std::cout << "After inserting 25, 60, 5 (size=" << sl.size() << "):\n";
    sl.displayLevels();

    return 0;
}
