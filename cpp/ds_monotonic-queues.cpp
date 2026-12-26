#include <algorithm>
#include <deque>
#include <iostream>
#include <stdexcept>
#include <vector>

// Monotonic Queue tracking window MINIMUM (increasing) or MAXIMUM (decreasing)
// in amortized O(1) per push/pop using (index, value) entries.
class MonotonicQueue {
private:
    struct Entry {
        int id;
        int val;
    };
    std::deque<Entry> dq;
    bool isMinQueue; // true: front is minimum (increasing); false: front is maximum (decreasing)
    int nextPushId;
    int nextPopId;

    bool shouldPopBack(int backVal, int incoming) const {
        return isMinQueue ? (backVal >= incoming) : (backVal <= incoming);
    }

public:
    explicit MonotonicQueue(bool trackMin = true)
        : isMinQueue(trackMin), nextPushId(0), nextPopId(0) {}

    bool empty() const { return nextPopId >= nextPushId; }
    int size() const { return nextPushId - nextPopId; }
    std::size_t activeDequeSize() const { return dq.size(); }

    // CREATE: push value to logical queue back, maintaining monotonicity in dq
    void push(int val) {
        while (!dq.empty() && shouldPopBack(dq.back().val, val)) {
            dq.pop_back();
        }
        dq.push_back(Entry{nextPushId, val});
        ++nextPushId;
    }

    // READ: query current window extremum (min or max) in O(1)
    int getExtremum() const {
        if (empty() || dq.empty()) {
            throw std::underflow_error("MonotonicQueue is empty");
        }
        return dq.front().val;
    }

    // READ: search among surviving monotonic candidates
    bool containsCandidate(int val) const {
        for (std::size_t i = 0; i < dq.size(); ++i) {
            if (dq[i].val == val) return true;
        }
        return false;
    }

    // UPDATE (Workaround): replace a surviving candidate's value and restore invariant
    // Note: previously discarded dominated elements cannot be resurrected without a full raw buffer!
    bool updateCandidate(int oldVal, int newVal) {
        int pos = -1;
        for (std::size_t i = 0; i < dq.size(); ++i) {
            if (dq[i].val == oldVal) {
                pos = static_cast<int>(i);
                break;
            }
        }
        if (pos == -1) return false;
        std::vector<Entry> kept(dq.begin(), dq.end());
        kept[pos].val = newVal;
        dq.clear();
        for (std::size_t i = 0; i < kept.size(); ++i) {
            while (!dq.empty() && shouldPopBack(dq.back().val, kept[i].val)) {
                dq.pop_back();
            }
            dq.push_back(kept[i]);
        }
        return true;
    }

    // DELETE: logically pop oldest element from the queue front in O(1)
    bool pop() {
        if (empty()) return false;
        if (!dq.empty() && dq.front().id == nextPopId) {
            dq.pop_front();
        }
        ++nextPopId;
        return true;
    }

    // DELETE (Workaround): remove a specific surviving candidate by value
    bool deleteCandidate(int val) {
        for (std::deque<Entry>::iterator it = dq.begin(); it != dq.end(); ++it) {
            if (it->val == val) {
                dq.erase(it);
                return true;
            }
        }
        return false;
    }

    void display(const char* label) const {
        std::cout << "  " << label << " [front -> back]: {";
        for (std::size_t i = 0; i < dq.size(); ++i) {
            if (i > 0) std::cout << ", ";
            std::cout << dq[i].val << "(id=" << dq[i].id << ")";
        }
        std::cout << "}\n";
    }
};

int main() {
    MonotonicQueue mq(true); // Increasing deque -> front is window MINIMUM
    std::cout << "=== Monotonic Queue (Min-Tracking) CRUD Demo ===\n";
    std::cout << "Step 1 (Empty): empty=" << (mq.empty() ? "true" : "false") << "\n";

    // Step 2: Push 10, 20, 30, 40, 50
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; ++i) mq.push(vals[i]);
    std::cout << "\nStep 2 (After pushing 10..50):\n";
    mq.display("MinQueue");
    std::cout << "  Current min: " << mq.getExtremum() << "\n";

    // Step 3: Read / Search candidate
    std::cout << "\nStep 3 (Read/Search):\n";
    std::cout << "  containsCandidate(30): " << (mq.containsCandidate(30) ? "true" : "false") << "\n";
    std::cout << "  front min: " << mq.getExtremum() << "\n";

    // Step 4: Update 30 -> 35
    mq.updateCandidate(30, 35);
    std::cout << "\nStep 4 (After Update 30 -> 35):\n";
    mq.display("MinQueue");

    // Step 5: Delete candidate 20
    mq.deleteCandidate(20);
    std::cout << "\nStep 5 (After Delete candidate 20):\n";
    mq.display("MinQueue");

    // Step 6: Push 25 (evicts dominated 50, 40, 35) and pop oldest (10)
    mq.push(25);
    mq.pop();
    std::cout << "\nStep 6 (After push(25) and pop() oldest=10):\n";
    mq.display("MinQueue");
    std::cout << "  New min: " << mq.getExtremum() << "\n";
    return 0;
}
