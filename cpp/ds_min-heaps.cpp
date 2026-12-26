#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <vector>

class MinHeap {
private:
    std::vector<int> heap;

    int parent(int i) const { return (i - 1) / 2; }
    int left(int i) const { return 2 * i + 1; }
    int right(int i) const { return 2 * i + 2; }

    void siftUp(int i) {
        while (i > 0 && heap[i] < heap[parent(i)]) {
            std::swap(heap[i], heap[parent(i)]);
            i = parent(i);
        }
    }

    void siftDown(int i) {
        int n = static_cast<int>(heap.size());
        while (true) {
            int smallest = i;
            int l = left(i);
            int r = right(i);
            if (l < n && heap[l] < heap[smallest]) smallest = l;
            if (r < n && heap[r] < heap[smallest]) smallest = r;
            if (smallest == i) break;
            std::swap(heap[i], heap[smallest]);
            i = smallest;
        }
    }

public:
    MinHeap() = default;

    void buildHeap(const std::vector<int>& arr) {
        heap = arr;
        int n = static_cast<int>(heap.size());
        for (int i = n / 2 - 1; i >= 0; --i) {
            siftDown(i);
        }
    }

    void insert(int val) {
        heap.push_back(val);
        siftUp(static_cast<int>(heap.size()) - 1);
    }

    int getMin() const {
        if (heap.empty()) throw std::out_of_range("MinHeap is empty");
        return heap[0];
    }

    int extractMin() {
        if (heap.empty()) throw std::out_of_range("MinHeap is empty");
        int minVal = heap[0];
        heap[0] = heap.back();
        heap.pop_back();
        if (!heap.empty()) siftDown(0);
        return minVal;
    }

    int search(int val) const {
        for (size_t i = 0; i < heap.size(); ++i) {
            if (heap[i] == val) return static_cast<int>(i);
        }
        return -1;
    }

    bool decreaseKey(int idx, int newVal) {
        if (idx < 0 || idx >= static_cast<int>(heap.size()) || newVal > heap[idx]) {
            return false;
        }
        heap[idx] = newVal;
        siftUp(idx);
        return true;
    }

    bool increaseKey(int idx, int newVal) {
        if (idx < 0 || idx >= static_cast<int>(heap.size()) || newVal < heap[idx]) {
            return false;
        }
        heap[idx] = newVal;
        siftDown(idx);
        return true;
    }

    bool updateByValue(int oldVal, int newVal) {
        int idx = search(oldVal);
        if (idx == -1) return false;
        if (newVal < oldVal) return decreaseKey(idx, newVal);
        if (newVal > oldVal) return increaseKey(idx, newVal);
        return true;
    }

    bool deleteByIndex(int idx) {
        int n = static_cast<int>(heap.size());
        if (idx < 0 || idx >= n) return false;
        if (idx == n - 1) {
            heap.pop_back();
            return true;
        }
        heap[idx] = heap.back();
        heap.pop_back();
        siftUp(idx);
        siftDown(idx);
        return true;
    }

    bool deleteByValue(int val) {
        int idx = search(val);
        if (idx == -1) return false;
        return deleteByIndex(idx);
    }

    bool isValidMinHeap() const {
        int n = static_cast<int>(heap.size());
        for (int i = 0; i < n; ++i) {
            int l = left(i);
            int r = right(i);
            if (l < n && heap[l] < heap[i]) return false;
            if (r < n && heap[r] < heap[i]) return false;
        }
        return true;
    }

    size_t size() const { return heap.size(); }
    bool empty() const { return heap.empty(); }

    void display(const char* label) const {
        std::cout << label << ": ";
        if (heap.empty()) {
            std::cout << "[empty]\n";
            return;
        }
        for (size_t i = 0; i < heap.size(); ++i) {
            if (i > 0) std::cout << " ";
            std::cout << heap[i];
        }
        std::cout << " | min=" << heap[0]
                  << " | valid=" << (isValidMinHeap() ? "true" : "false") << "\n";
    }
};

int main() {
    MinHeap mh;
    mh.display("1. Empty");

    mh.buildHeap({50, 30, 40, 10, 20});
    mh.display("2. After buildHeap(50,30,40,10,20)");

    std::cout << "3. getMin=" << mh.getMin() << ", search(30)=" << mh.search(30) << "\n";

    mh.updateByValue(30, 35);
    mh.display("4. After update 30->35 (increaseKey)");

    mh.decreaseKey(mh.search(50), 5);
    mh.display("5. After decreaseKey(50->5)");

    mh.deleteByValue(20);
    mh.display("6. After delete 20");

    std::cout << "7. extractMin order: ";
    while (!mh.empty()) {
        std::cout << mh.extractMin() << (mh.empty() ? "\n" : " ");
    }
    return 0;
}
