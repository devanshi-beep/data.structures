#include <iostream>
#include <vector>
#include <stdexcept>
#include <utility>

class MaxPriorityQueue {
private:
    std::vector<int> heap; // 0-indexed binary max-heap

    static std::size_t parent(std::size_t i) { return (i - 1) / 2; }
    static std::size_t left(std::size_t i)   { return 2 * i + 1; }
    static std::size_t right(std::size_t i)  { return 2 * i + 2; }

    void siftUp(std::size_t i) {
        while (i > 0 && heap[parent(i)] < heap[i]) {
            std::swap(heap[parent(i)], heap[i]);
            i = parent(i);
        }
    }

    void siftDown(std::size_t i) {
        std::size_t n = heap.size();
        while (true) {
            std::size_t l = left(i);
            std::size_t r = right(i);
            std::size_t largest = i;

            if (l < n && heap[l] > heap[largest]) largest = l;
            if (r < n && heap[r] > heap[largest]) largest = r;
            if (largest == i) break;

            std::swap(heap[i], heap[largest]);
            i = largest;
        }
    }

public:
    MaxPriorityQueue() = default;

    // Floyd's O(n) bottom-up heapify constructor
    explicit MaxPriorityQueue(const std::vector<int>& items) : heap(items) {
        if (heap.size() > 1) {
            for (std::size_t i = heap.size() / 2; i-- > 0; ) {
                siftDown(i);
            }
        }
    }

    bool empty() const { return heap.empty(); }
    std::size_t size() const { return heap.size(); }

    // CREATE: Insert and bubble up - O(log n)
    void push(int val) {
        heap.push_back(val);
        siftUp(heap.size() - 1);
    }

    // READ: Peek highest-priority element (max) - O(1)
    int top() const {
        if (heap.empty()) {
            throw std::underflow_error("top(): priority queue is empty");
        }
        return heap[0];
    }

    // DELETE: Remove and return highest-priority element - O(log n)
    int pop() {
        if (heap.empty()) {
            throw std::underflow_error("pop(): priority queue is empty");
        }
        int maxVal = heap[0];
        heap[0] = heap.back();
        heap.pop_back();
        if (!heap.empty()) {
            siftDown(0);
        }
        return maxVal;
    }

    // --- Auxiliary CRUD helpers (NOT native O(1) heap ops) ---

    // READ: Linear scan because a heap is NOT fully sorted - O(n)
    int search(int target) const {
        for (std::size_t i = 0; i < heap.size(); ++i) {
            if (heap[i] == target) return static_cast<int>(i);
        }
        return -1;
    }

    // UPDATE: Change priority at known heap index - O(log n)
    void updateAt(std::size_t idx, int newVal) {
        if (idx >= heap.size()) {
            throw std::out_of_range("updateAt(): index out of range");
        }
        int oldVal = heap[idx];
        heap[idx] = newVal;
        if (newVal > oldVal) {
            siftUp(idx);
        } else if (newVal < oldVal) {
            siftDown(idx);
        }
    }

    // UPDATE: Change first matching value (O(n) search + O(log n) re-heapify)
    bool updateValue(int oldVal, int newVal) {
        int idx = search(oldVal);
        if (idx == -1) return false;
        updateAt(static_cast<std::size_t>(idx), newVal);
        return true;
    }

    // DELETE: Remove arbitrary value (O(n) search + O(log n) swap & re-heapify)
    bool deleteValue(int target) {
        int idx = search(target);
        if (idx == -1) return false;
        std::size_t i = static_cast<std::size_t>(idx);
        std::size_t last = heap.size() - 1;
        if (i == last) {
            heap.pop_back();
            return true;
        }
        heap[i] = heap[last];
        heap.pop_back();
        // Replacement element could violate either parent or child invariant
        siftUp(i);
        siftDown(i);
        return true;
    }

    void displayHeapArray() const {
        if (heap.empty()) {
            std::cout << "[empty]\n";
            return;
        }
        std::cout << "[heap array] ";
        for (std::size_t i = 0; i < heap.size(); ++i) {
            std::cout << heap[i];
            if (i + 1 < heap.size()) std::cout << ", ";
        }
        std::cout << " (top=" << heap[0] << ", size=" << heap.size() << ")\n";
    }

    void displayPriorityOrder() const {
        MaxPriorityQueue copy(*this);
        std::cout << "[pop order] ";
        while (!copy.empty()) {
            std::cout << copy.pop();
            if (!copy.empty()) std::cout << " > ";
        }
        std::cout << "\n";
    }
};

int main() {
    MaxPriorityQueue pq;

    std::cout << "Initial: ";
    pq.displayHeapArray();

    // CREATE: push 10..50
    for (int x : {10, 20, 30, 40, 50}) {
        pq.push(x);
    }
    std::cout << "After push(10..50): ";
    pq.displayHeapArray();
    pq.displayPriorityOrder();

    // READ
    std::cout << "top() -> " << pq.top() << "\n";
    std::cout << "search(30) -> heap index " << pq.search(30) << "\n";

    // UPDATE (priority change: 30 -> 35)
    pq.updateValue(30, 35);
    std::cout << "After updateValue(30, 35): ";
    pq.displayHeapArray();
    pq.displayPriorityOrder();

    // DELETE arbitrary element (20)
    pq.deleteValue(20);
    std::cout << "After deleteValue(20): ";
    pq.displayHeapArray();
    pq.displayPriorityOrder();

    // Native O(log n) pop highest priority
    int highest = pq.pop();
    std::cout << "pop() -> " << highest << ", remaining: ";
    pq.displayHeapArray();

    // Floyd's O(n) build-heap demo
    std::vector<int> raw = {3, 1, 6, 5, 2, 4};
    MaxPriorityQueue built(raw);
    std::cout << "Floyd O(n) build from {3,1,6,5,2,4}: ";
    built.displayPriorityOrder();

    // Underflow check
    MaxPriorityQueue emptyPq;
    try {
        emptyPq.pop();
    } catch (const std::underflow_error& e) {
        std::cout << "Caught underflow: " << e.what() << "\n";
    }

    return 0;
}
