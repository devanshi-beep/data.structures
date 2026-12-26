#include <cstddef>
#include <iostream>
#include <stdexcept>

// Fixed-capacity array managing a single contiguous heap allocation.
class StaticArray {
private:
    int* data;
    std::size_t cap;
    std::size_t sz;

public:
    explicit StaticArray(std::size_t capacity = 8)
        : data(nullptr), cap(capacity), sz(0) {
        if (cap == 0) {
            throw std::invalid_argument("Capacity must be greater than zero");
        }
        data = new int[cap]();
    }

    // Rule of Three: deep copy constructor
    StaticArray(const StaticArray& other)
        : data(new int[other.cap]()), cap(other.cap), sz(other.sz) {
        for (std::size_t i = 0; i < sz; ++i) {
            data[i] = other.data[i];
        }
    }

    // Rule of Three: copy assignment with self-assignment guard
    StaticArray& operator=(const StaticArray& other) {
        if (this == &other) {
            return *this;
        }
        int* newData = new int[other.cap]();
        for (std::size_t i = 0; i < other.sz; ++i) {
            newData[i] = other.data[i];
        }
        delete[] data;
        data = newData;
        cap = other.cap;
        sz = other.sz;
        return *this;
    }

    ~StaticArray() {
        delete[] data;
    }

    // CREATE / reset from raw sequence
    void create(const int* values, std::size_t count) {
        if (count > cap) {
            throw std::overflow_error("Initial count exceeds fixed capacity");
        }
        for (std::size_t i = 0; i < count; ++i) {
            data[i] = values[i];
        }
        sz = count;
    }

    // INSERT at the end (returns false if full)
    bool insert(int value) {
        if (sz >= cap) {
            return false;
        }
        data[sz++] = value;
        return true;
    }

    // INSERT at a specific index [0..sz] by shifting right
    bool insertAt(std::size_t index, int value) {
        if (sz >= cap || index > sz) {
            return false;
        }
        for (std::size_t i = sz; i > index; --i) {
            data[i] = data[i - 1];
        }
        data[index] = value;
        ++sz;
        return true;
    }

    // READ with bounds checking
    int read(std::size_t index) const {
        if (index >= sz) {
            throw std::out_of_range("Read index out of bounds");
        }
        return data[index];
    }

    // SEARCH: linear scan returning index or -1 if absent
    int search(int target) const {
        for (std::size_t i = 0; i < sz; ++i) {
            if (data[i] == target) {
                return static_cast<int>(i);
            }
        }
        return -1;
    }

    // UPDATE by index
    bool update(std::size_t index, int newValue) {
        if (index >= sz) {
            return false;
        }
        data[index] = newValue;
        return true;
    }

    // UPDATE first occurrence of oldValue
    bool updateValue(int oldValue, int newValue) {
        int idx = search(oldValue);
        if (idx == -1) {
            return false;
        }
        data[idx] = newValue;
        return true;
    }

    // DELETE first occurrence by shifting subsequent elements left
    bool deleteElement(int target) {
        int idx = search(target);
        if (idx == -1) {
            return false;
        }
        for (std::size_t i = static_cast<std::size_t>(idx); i + 1 < sz; ++i) {
            data[i] = data[i + 1];
        }
        --sz;
        return true;
    }

    std::size_t size() const { return sz; }
    std::size_t capacity() const { return cap; }

    void display(const char* label = "Array") const {
        std::cout << label << " [";
        for (std::size_t i = 0; i < sz; ++i) {
            if (i > 0) std::cout << ", ";
            std::cout << data[i];
        }
        std::cout << "] (size=" << sz << "/" << cap << ")\n";
    }
};

int main() {
    StaticArray arr(8);
    arr.display("Initial");

    int initial[] = {10, 20, 30, 40, 50};
    for (int v : initial) {
        arr.insert(v);
    }
    arr.display("After Insert");

    std::cout << "Read index 2: " << arr.read(2) << "\n";
    std::cout << "Search 40: index " << arr.search(40) << "\n";
    std::cout << "Search 99: index " << arr.search(99) << "\n";

    arr.updateValue(30, 35);
    arr.display("After Update 30->35");

    arr.deleteElement(20);
    arr.display("After Delete 20");

    // Demonstrate deep copy independence
    StaticArray copy = arr;
    copy.update(0, 999);
    std::cout << "Original[0] after copy edit: " << arr.read(0) << "\n";
    arr.display("Final");
    return 0;
}
