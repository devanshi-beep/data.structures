#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <vector>

class MaxHeap {
private:
    std::vector<int> heap;

    int parent(int i) const { return (i - 1) / 2; }
    int left(int i) const { return 2 * i + 1; }
    int right(int i) const { return 2 * i + 2; }

    void siftUp(int i) {
        while (i > 0 && heap[i] > heap[parent(i)]) {
            std::swap(heap[i], heap[parent(i)]);
            i = parent(i);
        }
    }

    void siftDown(int i) {
        int n = static_cast<int>(heap.size());
        while (true) {
            int largest = i;
            int l = left(i);
            int r = right(i);
            if (l < n && heap[l] > heap[largest]) largest = l;
            if (r < n && heap[r] > heap[largest]) largest = r;
            if (largest == i) break;
            std::swap(heap[i], heap[largest]);
            i = largest;
        }
    }

public:
    MaxHeap() = default;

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

    int getMax() const {
        if (heap.empty()) throw std::out_of_range("MaxHeap is empty");
        return heap[0];
    }

    int extractMax() {
        if (heap.empty()) throw std::out_of_range("MaxHeap is empty");
        int maxVal = heap[0];
        heap[0] = heap.back();
        heap.pop_back();
        if (!heap.empty()) siftDown(0);
        return maxVal;
    }

    int search(int val) const {
        for (size_t i = 0; i < heap.size(); ++i) {
            if (heap[i] == val) return static_cast<int>(i);
        }
        return -1;
    }

    bool increaseKey(int idx, int newVal) {
        if (idx < 0 || idx >= static_cast<int>(heap.size()) || newVal < heap[idx]) {
            return false;
        }
        heap[idx] = newVal;
        siftUp(idx);
        return true;
    }

    bool decreaseKey(int idx, int newVal) {
        if (idx < 0 || idx >= static_cast<int>(heap.size()) || newVal > heap[idx]) {
            return false;
        }
        heap[idx] = newVal;
        siftDown(idx);
        return true;
    }

    bool updateByValue(int oldVal, int newVal) {
        int idx = search(oldVal);
        if (idx == -1) return false;
        if (newVal > oldVal) return increaseKey(idx, newVal);
        if (newVal < oldVal) return decreaseKey(idx, newVal);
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

    bool isValidMaxHeap() const {
        int n = static_cast<int>(heap.size());
        for (int i = 0; i < n; ++i) {
            int l = left(i);
            int r = right(i);
            if (l < n && heap[l] > heap[i]) return false;
            if (r < n && heap[r] > heap[i]) return false;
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
        std::cout << " | max=" << heap[0]
                  << " | valid=" << (isValidMaxHeap() ? "true" : "false") << "\n";
    }
};

int main() {
    MaxHeap mh;
    mh.display("1. Empty");

    mh.buildHeap({10, 20, 30, 40, 50});
    mh.display("2. After buildHeap(10..50)");

    std::cout << "3. getMax=" << mh.getMax() << ", search(30)=" << mh.search(30) << "\n";

    mh.updateByValue(30, 35);
    mh.display("4. After update 30->35 (increaseKey)");

    mh.increaseKey(mh.search(10), 99);
    mh.display("5. After increaseKey(10->99)");

    mh.deleteByValue(20);
    mh.display("6. After delete 20");

    std::cout << "7. extractMax order: ";
    while (!mh.empty()) {
        std::cout << mh.extractMax() << (mh.empty() ? "\n" : " ");
    }
    return 0;
}
