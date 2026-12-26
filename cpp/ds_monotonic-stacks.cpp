#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <vector>

// Monotonic Stack built from scratch over a dynamic buffer.
// Supports both INCREASING (bottom <= ... <= top) and DECREASING (bottom >= ... >= top).
class MonotonicStack {
private:
    std::vector<int> data;
    bool increasing;

    bool violates(int topVal, int incoming) const {
        if (increasing) return topVal >= incoming; // strict increasing bottom->top
        return topVal <= incoming;                 // strict decreasing bottom->top
    }

public:
    explicit MonotonicStack(bool isIncreasing = true) : increasing(isIncreasing) {}

    bool empty() const { return data.empty(); }
    std::size_t size() const { return data.size(); }

    // CREATE: push value while popping any elements that violate monotonicity
    int push(int val) {
        int popped = 0;
        while (!data.empty() && violates(data.back(), val)) {
            data.pop_back();
            ++popped;
        }
        data.push_back(val);
        return popped;
    }

    // READ: peek top element
    int top() const {
        if (data.empty()) throw std::underflow_error("MonotonicStack is empty");
        return data.back();
    }

    // READ: search for a value (O(n) linear scan, or binary search because sorted!)
    int search(int val) const {
        if (increasing) {
            std::vector<int>::const_iterator it = std::lower_bound(data.begin(), data.end(), val);
            if (it != data.end() && *it == val) return static_cast<int>(it - data.begin());
        } else {
            for (std::size_t i = 0; i < data.size(); ++i) {
                if (data[i] == val) return static_cast<int>(i);
            }
        }
        return -1;
    }

    // UPDATE: replace oldVal with newVal and restore monotonic invariant by rebuilding
    bool update(int oldVal, int newVal) {
        int idx = search(oldVal);
        if (idx == -1) return false;
        std::vector<int> snapshot = data;
        snapshot[idx] = newVal;
        data.clear();
        for (std::size_t i = 0; i < snapshot.size(); ++i) {
            push(snapshot[i]);
        }
        return true;
    }

    // DELETE: pop top element
    bool pop() {
        if (data.empty()) return false;
        data.pop_back();
        return true;
    }

    // DELETE (workaround): remove arbitrary value by keeping remaining monotonic order
    bool deleteValue(int val) {
        int idx = search(val);
        if (idx == -1) return false;
        data.erase(data.begin() + idx);
        return true; // Removing an element never breaks sorted monotonicity!
    }

    void display(const char* label) const {
        std::cout << "  " << label << " [bottom -> top]: {";
        for (std::size_t i = 0; i < data.size(); ++i) {
            if (i > 0) std::cout << ", ";
            std::cout << data[i];
        }
        std::cout << "}\n";
    }
};

// Classic application: Next Greater Element to the right in O(n) using a Decreasing Stack
std::vector<int> nextGreaterElement(const std::vector<int>& arr) {
    std::vector<int> ans(arr.size(), -1);
    std::vector<int> idxStack; // stores indices with strictly decreasing values
    for (std::size_t i = 0; i < arr.size(); ++i) {
        while (!idxStack.empty() && arr[idxStack.back()] < arr[i]) {
            ans[idxStack.back()] = arr[i];
            idxStack.pop_back();
        }
        idxStack.push_back(static_cast<int>(i));
    }
    return ans;
}

int main() {
    MonotonicStack ms(true); // Strictly increasing bottom -> top
    std::cout << "=== Monotonic Stack CRUD Demo ===\n";
    std::cout << "Step 1 (Empty): empty=" << (ms.empty() ? "true" : "false") << "\n";

    // Step 2: Insert 10, 20, 30, 40, 50
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) ms.push(vals[i]);
    std::cout << "\nStep 2 (After pushing 10..50 into Increasing Stack):\n";
    ms.display("Stack");

    // Step 3: Read / Top / Binary Search
    std::cout << "\nStep 3 (Read/Search):\n";
    std::cout << "  top(): " << ms.top() << "\n";
    std::cout << "  search(30): index " << ms.search(30) << "\n";

    // Step 4: Update 30 -> 35 (preserves strict increasing order)
    ms.update(30, 35);
    std::cout << "\nStep 4 (After Update 30 -> 35):\n";
    ms.display("Stack");

    // Step 5: Delete 20
    ms.deleteValue(20);
    std::cout << "\nStep 5 (After Delete 20):\n";
    ms.display("Stack");

    // Step 6: Push 25 (triggers pops of 50, 40, 35 to maintain monotonicity!)
    int popped = ms.push(25);
    std::cout << "\nStep 6 (Push 25 -> popped " << popped << " elements to keep invariant):\n";
    ms.display("Stack");

    // Classic NGE Demo
    std::vector<int> nums = {4, 5, 2, 10, 8};
    std::vector<int> nge = nextGreaterElement(nums);
    std::cout << "\nClassic Next Greater Element Demo:\n  Input: ";
    for (std::size_t i = 0; i < nums.size(); ++i) std::cout << nums[i] << " ";
    std::cout << "\n  NGE:   ";
    for (std::size_t i = 0; i < nge.size(); ++i) std::cout << nge[i] << " ";
    std::cout << "\n";
    return 0;
}
