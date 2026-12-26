#include <cstddef>
#include <iostream>
#include <stdexcept>
#include <utility>

// Generic templated Vector<T> with Rule-of-Five move semantics and iterators.
template <typename T>
class Vector {
private:
    T* buf;
    std::size_t sz;
    std::size_t cap;

    void reallocate(std::size_t newCap) {
        T* next = (newCap > 0) ? new T[newCap]() : nullptr;
        for (std::size_t i = 0; i < sz; ++i) {
            next[i] = std::move(buf[i]);
        }
        delete[] buf;
        buf = next;
        cap = newCap;
    }

public:
    Vector() : buf(nullptr), sz(0), cap(0) {}

    explicit Vector(std::size_t count, const T& value = T())
        : buf(count > 0 ? new T[count]() : nullptr), sz(count), cap(count) {
        for (std::size_t i = 0; i < sz; ++i) {
            buf[i] = value;
        }
    }

    // Rule of Five: Copy constructor
    Vector(const Vector& other)
        : buf(other.cap > 0 ? new T[other.cap]() : nullptr),
          sz(other.sz),
          cap(other.cap) {
        for (std::size_t i = 0; i < sz; ++i) {
            buf[i] = other.buf[i];
        }
    }

    // Rule of Five: Copy assignment
    Vector& operator=(const Vector& other) {
        if (this == &other) {
            return *this;
        }
        T* next = (other.cap > 0) ? new T[other.cap]() : nullptr;
        for (std::size_t i = 0; i < other.sz; ++i) {
            next[i] = other.buf[i];
        }
        delete[] buf;
        buf = next;
        sz = other.sz;
        cap = other.cap;
        return *this;
    }

    // Rule of Five: Move constructor (O(1) ownership transfer)
    Vector(Vector&& other) noexcept
        : buf(other.buf), sz(other.sz), cap(other.cap) {
        other.buf = nullptr;
        other.sz = 0;
        other.cap = 0;
    }

    // Rule of Five: Move assignment
    Vector& operator=(Vector&& other) noexcept {
        if (this == &other) {
            return *this;
        }
        delete[] buf;
        buf = other.buf;
        sz = other.sz;
        cap = other.cap;
        other.buf = nullptr;
        other.sz = 0;
        other.cap = 0;
        return *this;
    }

    ~Vector() {
        delete[] buf;
    }

    // Capacity management
    void reserve(std::size_t newCap) {
        if (newCap > cap) {
            reallocate(newCap);
        }
    }

    void shrinkToFit() {
        if (cap > sz) {
            reallocate(sz);
        }
    }

    // CREATE / append element (amortized O(1))
    void insert(const T& value) {
        if (sz == cap) {
            reallocate(cap == 0 ? 1 : cap * 2);
        }
        buf[sz++] = value;
    }

    // READ with bounds checking
    const T& read(std::size_t index) const {
        if (index >= sz) {
            throw std::out_of_range("Vector::read index out of bounds");
        }
        return buf[index];
    }

    T& operator[](std::size_t index) { return buf[index]; }
    const T& operator[](std::size_t index) const { return buf[index]; }

    // SEARCH value linearly
    int search(const T& target) const {
        for (std::size_t i = 0; i < sz; ++i) {
            if (buf[i] == target) {
                return static_cast<int>(i);
            }
        }
        return -1;
    }

    // UPDATE by index
    void update(std::size_t index, const T& newValue) {
        if (index >= sz) {
            throw std::out_of_range("Vector::update index out of bounds");
        }
        buf[index] = newValue;
    }

    // UPDATE first matching value
    bool updateValue(const T& oldValue, const T& newValue) {
        int idx = search(oldValue);
        if (idx == -1) {
            return false;
        }
        buf[idx] = newValue;
        return true;
    }

    // DELETE first occurrence by shifting left
    bool deleteElement(const T& target) {
        int idx = search(target);
        if (idx == -1) {
            return false;
        }
        for (std::size_t i = static_cast<std::size_t>(idx); i + 1 < sz; ++i) {
            buf[i] = std::move(buf[i + 1]);
        }
        --sz;
        return true;
    }

    // Raw pointer iterators enable range-based for loops
    T* begin() { return buf; }
    T* end() { return buf + sz; }
    const T* begin() const { return buf; }
    const T* end() const { return buf + sz; }

    std::size_t size() const { return sz; }
    std::size_t capacity() const { return cap; }
    bool empty() const { return sz == 0; }

    void display(const char* label = "Vector") const {
        std::cout << label << " [";
        for (std::size_t i = 0; i < sz; ++i) {
            if (i > 0) std::cout << ", ";
            std::cout << buf[i];
        }
        std::cout << "] (size=" << sz << ", cap=" << cap << ")\n";
    }
};

int main() {
    Vector<int> v;
    v.reserve(4);
    v.display("Initial");

    int vals[] = {10, 20, 30, 40, 50};
    for (int x : vals) {
        v.insert(x);
    }
    v.display("After Insert");

    std::cout << "Read index 2: " << v.read(2) << "\n";
    std::cout << "Search 40: index " << v.search(40) << "\n";

    v.updateValue(30, 35);
    v.display("After Update 30->35");

    v.deleteElement(20);
    v.display("After Delete 20");

    v.shrinkToFit();
    v.display("After shrinkToFit");

    // Demonstrate O(1) move ownership transfer
    Vector<int> moved = std::move(v);
    std::cout << "Moved-from size: " << v.size() << "\n";
    moved.display("Final (moved)");
    return 0;
}
