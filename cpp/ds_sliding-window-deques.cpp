#include <iostream>
#include <stdexcept>
#include <vector>

// Custom doubly-linked deque implemented from scratch for sliding window problems.
class CustomDeque {
private:
    struct Node {
        int val;
        Node* prev;
        Node* next;
        explicit Node(int v) : val(v), prev(nullptr), next(nullptr) {}
    };
    Node* head;
    Node* tail;
    std::size_t sz;

public:
    CustomDeque() : head(nullptr), tail(nullptr), sz(0) {}
    ~CustomDeque() { clear(); }

    // Prevent shallow copy double-free
    CustomDeque(const CustomDeque&) = delete;
    CustomDeque& operator=(const CustomDeque&) = delete;

    bool empty() const { return sz == 0; }
    std::size_t size() const { return sz; }

    void clear() {
        while (!empty()) popFront();
    }

    // CREATE: push front / back in O(1)
    void pushFront(int val) {
        Node* n = new Node(val);
        if (!head) {
            head = tail = n;
        } else {
            n->next = head;
            head->prev = n;
            head = n;
        }
        ++sz;
    }

    void pushBack(int val) {
        Node* n = new Node(val);
        if (!tail) {
            head = tail = n;
        } else {
            tail->next = n;
            n->prev = tail;
            tail = n;
        }
        ++sz;
    }

    // READ: front / back / search
    int front() const {
        if (!head) throw std::underflow_error("Deque is empty");
        return head->val;
    }

    int back() const {
        if (!tail) throw std::underflow_error("Deque is empty");
        return tail->val;
    }

    int search(int val) const {
        int idx = 0;
        for (Node* cur = head; cur != nullptr; cur = cur->next, ++idx) {
            if (cur->val == val) return idx;
        }
        return -1;
    }

    // UPDATE: update first occurrence oldVal -> newVal
    bool update(int oldVal, int newVal) {
        for (Node* cur = head; cur != nullptr; cur = cur->next) {
            if (cur->val == oldVal) {
                cur->val = newVal;
                return true;
            }
        }
        return false;
    }

    // DELETE: pop front / back in O(1)
    bool popFront() {
        if (!head) return false;
        Node* tmp = head;
        head = head->next;
        if (head) head->prev = nullptr;
        else tail = nullptr;
        delete tmp;
        --sz;
        return true;
    }

    bool popBack() {
        if (!tail) return false;
        Node* tmp = tail;
        tail = tail->prev;
        if (tail) tail->next = nullptr;
        else head = nullptr;
        delete tmp;
        --sz;
        return true;
    }

    // DELETE: remove first occurrence of a value in O(n)
    bool deleteValue(int val) {
        for (Node* cur = head; cur != nullptr; cur = cur->next) {
            if (cur->val == val) {
                if (cur->prev) cur->prev->next = cur->next;
                else head = cur->next;
                if (cur->next) cur->next->prev = cur->prev;
                else tail = cur->prev;
                delete cur;
                --sz;
                return true;
            }
        }
        return false;
    }

    void display(const char* label) const {
        std::cout << "  " << label << ": [";
        for (Node* cur = head; cur != nullptr; cur = cur->next) {
            if (cur != head) std::cout << ", ";
            std::cout << cur->val;
        }
        std::cout << "]\n";
    }
};

// Sliding Window Maximum & Minimum using our custom deque of indices in O(n)
std::vector<int> slidingWindowMax(const std::vector<int>& arr, std::size_t k) {
    std::vector<int> out;
    if (k == 0 || k > arr.size()) return out;
    CustomDeque idxDq;
    for (std::size_t i = 0; i < arr.size(); ++i) {
        while (!idxDq.empty() && static_cast<std::size_t>(idxDq.front()) + k <= i) {
            idxDq.popFront();
        }
        while (!idxDq.empty() && arr[idxDq.back()] <= arr[i]) {
            idxDq.popBack();
        }
        idxDq.pushBack(static_cast<int>(i));
        if (i + 1 >= k) {
            out.push_back(arr[idxDq.front()]);
        }
    }
    return out;
}

std::vector<int> slidingWindowMin(const std::vector<int>& arr, std::size_t k) {
    std::vector<int> out;
    if (k == 0 || k > arr.size()) return out;
    CustomDeque idxDq;
    for (std::size_t i = 0; i < arr.size(); ++i) {
        while (!idxDq.empty() && static_cast<std::size_t>(idxDq.front()) + k <= i) {
            idxDq.popFront();
        }
        while (!idxDq.empty() && arr[idxDq.back()] >= arr[i]) {
            idxDq.popBack();
        }
        idxDq.pushBack(static_cast<int>(i));
        if (i + 1 >= k) {
            out.push_back(arr[idxDq.front()]);
        }
    }
    return out;
}

void printVec(const char* label, const std::vector<int>& v) {
    std::cout << "  " << label << ": [";
    for (std::size_t i = 0; i < v.size(); ++i) {
        if (i > 0) std::cout << ", ";
        std::cout << v[i];
    }
    std::cout << "]\n";
}

int main() {
    CustomDeque dq;
    std::cout << "=== Custom Deque & Sliding Window CRUD Demo ===\n";
    std::cout << "Step 1 (Empty): empty=" << (dq.empty() ? "true" : "false") << "\n";

    // Step 2: Insert 10, 20, 30, 40, 50
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) dq.pushBack(vals[i]);
    std::cout << "\nStep 2 (After pushBack 10..50):\n";
    dq.display("Deque");

    // Step 3: Read front, back, search
    std::cout << "\nStep 3 (Read/Search):\n";
    std::cout << "  front=" << dq.front() << ", back=" << dq.back()
              << ", search(30)=index " << dq.search(30) << "\n";

    // Step 4: Update 30 -> 35
    dq.update(30, 35);
    std::cout << "\nStep 4 (After Update 30 -> 35):\n";
    dq.display("Deque");

    // Step 5: Delete 20
    dq.deleteValue(20);
    std::cout << "\nStep 5 (After Delete 20):\n";
    dq.display("Deque");

    // Step 6: Slide window forward (popFront + pushBack(60))
    dq.popFront();
    dq.pushBack(60);
    std::cout << "\nStep 6 (Slide Window: popFront + pushBack(60)):\n";
    dq.display("Deque");

    // Sliding Window Max/Min demonstration
    std::vector<int> stream = {1, 3, -1, -3, 5, 3, 6, 7};
    std::cout << "\nSliding Window Demo (k=3):\n";
    printVec("Stream", stream);
    printVec("Max   ", slidingWindowMax(stream, 3));
    printVec("Min   ", slidingWindowMin(stream, 3));
    return 0;
}
