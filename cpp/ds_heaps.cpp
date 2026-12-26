#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <vector>

class BinaryHeap {
private:
    std::vector<int> data;
    bool minMode;

    // Returns true if child value should sit ABOVE parent value
    bool hasHigherPriority(int childVal, int parentVal) const {
        return minMode ? (childVal < parentVal) : (childVal > parentVal);
    }

    int parent(int i) const { return (i - 1) / 2; }
    int leftChild(int i) const { return 2 * i + 1; }
    int rightChild(int i) const { return 2 * i + 2; }

    void siftUp(int idx) {
        while (idx > 0 && hasHigherPriority(data[idx], data[parent(idx)])) {
            std::swap(data[idx], data[parent(idx)]);
            idx = parent(idx);
        }
    }

    void siftDown(int idx) {
        int n = static_cast<int>(data.size());
        while (true) {
            int best = idx;
            int l = leftChild(idx);
            int r = rightChild(idx);
            if (l < n && hasHigherPriority(data[l], data[best])) best = l;
            if (r < n && hasHigherPriority(data[r], data[best])) best = r;
            if (best == idx) break;
            std::swap(data[idx], data[best]);
            idx = best;
        }
    }

    void reheapify(int idx) {
        if (idx < 0 || idx >= static_cast<int>(data.size())) return;
        siftUp(idx);
        siftDown(idx);
    }

public:
    explicit BinaryHeap(bool isMinHeap = true) : minMode(isMinHeap) {}

    // Floyd's bottom-up O(n) build-heap
    void buildHeap(const std::vector<int>& values) {
        data = values;
        int n = static_cast<int>(data.size());
        for (int i = n / 2 - 1; i >= 0; --i) {
            siftDown(i);
        }
    }

    void insert(int val) {
        data.push_back(val);
        siftUp(static_cast<int>(data.size()) - 1);
    }

    bool empty() const { return data.empty(); }
    size_t size() const { return data.size(); }

    int peek() const {
        if (data.empty()) throw std::out_of_range("Heap is empty");
        return data[0];
    }

    int findIndex(int val) const {
        for (size_t i = 0; i < data.size(); ++i) {
            if (data[i] == val) return static_cast<int>(i);
        }
        return -1;
    }

    int extractTop() {
        if (data.empty()) throw std::out_of_range("Heap is empty");
        int topVal = data[0];
        data[0] = data.back();
        data.pop_back();
        if (!data.empty()) siftDown(0);
        return topVal;
    }

    bool updateByIndex(int idx, int newVal) {
        if (idx < 0 || idx >= static_cast<int>(data.size())) return false;
        data[idx] = newVal;
        reheapify(idx);
        return true;
    }

    bool updateByValue(int oldVal, int newVal) {
        int idx = findIndex(oldVal);
        if (idx == -1) return false;
        return updateByIndex(idx, newVal);
    }

    bool deleteByIndex(int idx) {
        int n = static_cast<int>(data.size());
        if (idx < 0 || idx >= n) return false;
        if (idx == n - 1) {
            data.pop_back();
            return true;
        }
        data[idx] = data.back();
        data.pop_back();
        reheapify(idx);
        return true;
    }

    bool deleteByValue(int val) {
        int idx = findIndex(val);
        if (idx == -1) return false;
        return deleteByIndex(idx);
    }

    bool isValid() const {
        int n = static_cast<int>(data.size());
        for (int i = 0; i < n; ++i) {
            int l = leftChild(i);
            int r = rightChild(i);
            if (l < n && hasHigherPriority(data[l], data[i])) return false;
            if (r < n && hasHigherPriority(data[r], data[i])) return false;
        }
        return true;
    }

    void display(const char* label) const {
        std::cout << label << " [" << (minMode ? "MIN" : "MAX") << "]: ";
        if (data.empty()) {
            std::cout << "[empty]\n";
            return;
        }
        for (size_t i = 0; i < data.size(); ++i) {
            if (i > 0) std::cout << " ";
            std::cout << data[i];
        }
        std::cout << " | top=" << data[0]
                  << " | valid=" << (isValid() ? "true" : "false") << "\n";
    }
};

int main() {
    std::cout << "=== Min-Heap Mode ===\n";
    BinaryHeap minH(true);
    minH.display("1. Empty");
    minH.buildHeap({40, 20, 50, 10, 30});
    minH.display("2. After buildHeap(40,20,50,10,30)");
    std::cout << "3. findIndex(30) = " << minH.findIndex(30) << ", peek = " << minH.peek() << "\n";
    minH.updateByValue(30, 35);
    minH.display("4. After update 30->35");
    minH.deleteByValue(20);
    minH.display("5. After delete 20");
    std::cout << "6. extractTop = " << minH.extractTop() << "\n";
    minH.display("   Remaining");

    std::cout << "\n=== Max-Heap Mode ===\n";
    BinaryHeap maxH(false);
    maxH.buildHeap({10, 20, 30, 40, 50});
    maxH.display("Build(10..50)");
    maxH.updateByValue(30, 35);
    maxH.display("Update 30->35");
    maxH.deleteByValue(20);
    maxH.display("Delete 20");
    std::cout << "extractTop = " << maxH.extractTop() << "\n";
    maxH.display("Remaining");
    return 0;
}
