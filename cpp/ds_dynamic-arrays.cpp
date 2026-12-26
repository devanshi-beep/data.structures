#include <cstddef>
#include <iostream>
#include <stdexcept>

// Resizable contiguous array using 2x geometric growth and 1/4 hysteresis shrink.
class DynamicArray {
private:
    int* data;
    std::size_t sz;
    std::size_t cap;

    void resize(std::size_t newCap) {
        if (newCap < sz) {
            newCap = sz;
        }
        int* newData = (newCap > 0) ? new int[newCap]() : nullptr;
        for (std::size_t i = 0; i < sz; ++i) {
            newData[i] = data[i];
        }
        delete[] data;
        data = newData;
        cap = newCap;
    }

public:
    explicit DynamicArray(std::size_t initialCap = 2)
        : data(nullptr), sz(0), cap(initialCap) {
        if (cap > 0) {
            data = new int[cap]();
        }
    }

    DynamicArray(const DynamicArray& other)
        : data(other.cap > 0 ? new int[other.cap]() : nullptr),
          sz(other.sz),
          cap(other.cap) {
        for (std::size_t i = 0; i < sz; ++i) {
            data[i] = other.data[i];
        }
    }

    DynamicArray& operator=(const DynamicArray& other) {
        if (this == &other) {
            return *this;
        }
        int* newData = (other.cap > 0) ? new int[other.cap]() : nullptr;
        for (std::size_t i = 0; i < other.sz; ++i) {
            newData[i] = other.data[i];
        }
        delete[] data;
        data = newData;
        sz = other.sz;
        cap = other.cap;
        return *this;
    }

    ~DynamicArray() {
        delete[] data;
    }

    // CREATE / populate from array
    void create(const int* values, std::size_t count) {
        if (count > cap) {
            resize(count);
        }
        for (std::size_t i = 0; i < count; ++i) {
            data[i] = values[i];
        }
        sz = count;
    }

    // INSERT at end (amortized O(1))
    void insert(int value) {
        if (sz == cap) {
            std::size_t newCap = (cap == 0) ? 1 : cap * 2;
            std::cout << "  [grow] capacity " << cap << " -> " << newCap << "\n";
            resize(newCap);
        }
        data[sz++] = value;
    }

    // INSERT at arbitrary index [0..sz]
    void insertAt(std::size_t index, int value) {
        if (index > sz) {
            throw std::out_of_range("Insert index out of bounds");
        }
        if (sz == cap) {
            resize((cap == 0) ? 1 : cap * 2);
        }
        for (std::size_t i = sz; i > index; --i) {
            data[i] = data[i - 1];
        }
        data[index] = value;
        ++sz;
    }

    // READ element at index
    int read(std::size_t index) const {
        if (index >= sz) {
            throw std::out_of_range("Read index out of bounds");
        }
        return data[index];
    }

    // SEARCH first occurrence
    int search(int target) const {
        for (std::size_t i = 0; i < sz; ++i) {
            if (data[i] == target) {
                return static_cast<int>(i);
            }
        }
        return -1;
    }

    // UPDATE by index
    void update(std::size_t index, int newValue) {
        if (index >= sz) {
            throw std::out_of_range("Update index out of bounds");
        }
        data[index] = newValue;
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

    // DELETE first occurrence with optional shrink hysteresis
    bool deleteElement(int target) {
        int idx = search(target);
        if (idx == -1) {
            return false;
        }
        for (std::size_t i = static_cast<std::size_t>(idx); i + 1 < sz; ++i) {
            data[i] = data[i + 1];
        }
        --sz;
        if (cap > 4 && sz * 4 <= cap) {
            resize(cap / 2);
        }
        return true;
    }

    std::size_t size() const { return sz; }
    std::size_t capacity() const { return cap; }

    void display(const char* label = "DynamicArray") const {
        std::cout << label << " [";
        for (std::size_t i = 0; i < sz; ++i) {
            if (i > 0) std::cout << ", ";
            std::cout << data[i];
        }
        std::cout << "] (size=" << sz << ", cap=" << cap << ")\n";
    }
};

int main() {
    DynamicArray arr(2);
    arr.display("Initial");

    int vals[] = {10, 20, 30, 40, 50};
    for (int v : vals) {
        arr.insert(v);
    }
    arr.display("After Insert");

    std::cout << "Read index 2: " << arr.read(2) << "\n";
    std::cout << "Search 40: index " << arr.search(40) << "\n";

    arr.updateValue(30, 35);
    arr.display("After Update 30->35");

    arr.deleteElement(20);
    arr.display("After Delete 20");

    arr.display("Final");
    return 0;
}
