#include <cstddef>
#include <iomanip>
#include <iostream>
#include <stdexcept>
#include <utility>

// Contiguous row-major 2D Matrix owning a single flat heap buffer.
class Matrix {
private:
    int* data;
    std::size_t rows;
    std::size_t cols;

    std::size_t index(std::size_t r, std::size_t c) const {
        if (r >= rows || c >= cols) {
            throw std::out_of_range("Matrix coordinate out of bounds");
        }
        return r * cols + c;
    }

public:
    Matrix(std::size_t r, std::size_t c, int initVal = 0)
        : data(nullptr), rows(r), cols(c) {
        if (rows == 0 || cols == 0) {
            throw std::invalid_argument("Matrix dimensions must be positive");
        }
        std::size_t total = rows * cols;
        data = new int[total];
        for (std::size_t i = 0; i < total; ++i) {
            data[i] = initVal;
        }
    }

    Matrix(const Matrix& other)
        : data(new int[other.rows * other.cols]),
          rows(other.rows),
          cols(other.cols) {
        std::size_t total = rows * cols;
        for (std::size_t i = 0; i < total; ++i) {
            data[i] = other.data[i];
        }
    }

    Matrix& operator=(const Matrix& other) {
        if (this == &other) {
            return *this;
        }
        std::size_t total = other.rows * other.cols;
        int* next = new int[total];
        for (std::size_t i = 0; i < total; ++i) {
            next[i] = other.data[i];
        }
        delete[] data;
        data = next;
        rows = other.rows;
        cols = other.cols;
        return *this;
    }

    ~Matrix() {
        delete[] data;
    }

    // CREATE / bulk fill from flat row-major array
    void create(const int* values, std::size_t count) {
        std::size_t total = rows * cols;
        if (count > total) {
            throw std::overflow_error("Input exceeds matrix capacity");
        }
        for (std::size_t i = 0; i < total; ++i) {
            data[i] = (i < count) ? values[i] : 0;
        }
    }

    // INSERT value at (r, c)
    void insert(std::size_t r, std::size_t c, int value) {
        data[index(r, c)] = value;
    }

    // READ cell (r, c)
    int read(std::size_t r, std::size_t c) const {
        return data[index(r, c)];
    }

    // SEARCH value in row-major order, returns (row, col) or (-1, -1)
    std::pair<int, int> search(int target) const {
        for (std::size_t r = 0; r < rows; ++r) {
            for (std::size_t c = 0; c < cols; ++c) {
                if (data[r * cols + c] == target) {
                    return std::make_pair(static_cast<int>(r), static_cast<int>(c));
                }
            }
        }
        return std::make_pair(-1, -1);
    }

    // UPDATE cell (r, c)
    void update(std::size_t r, std::size_t c, int newValue) {
        data[index(r, c)] = newValue;
    }

    // UPDATE first occurrence of oldValue
    bool updateValue(int oldValue, int newValue) {
        std::pair<int, int> pos = search(oldValue);
        if (pos.first == -1) {
            return false;
        }
        update(static_cast<std::size_t>(pos.first),
               static_cast<std::size_t>(pos.second), newValue);
        return true;
    }

    // DELETE first occurrence by resetting cell to empty sentinel (0)
    bool deleteElement(int target) {
        std::pair<int, int> pos = search(target);
        if (pos.first == -1) {
            return false;
        }
        update(static_cast<std::size_t>(pos.first),
               static_cast<std::size_t>(pos.second), 0);
        return true;
    }

    void display(const char* label = "Matrix") const {
        std::cout << label << " (" << rows << "x" << cols << "):\n";
        for (std::size_t r = 0; r < rows; ++r) {
            std::cout << "  [";
            for (std::size_t c = 0; c < cols; ++c) {
                if (c > 0) std::cout << ", ";
                std::cout << std::setw(2) << data[r * cols + c];
            }
            std::cout << "]\n";
        }
    }
};

int main() {
    Matrix m(2, 3);
    m.display("Initial");

    m.insert(0, 0, 10);
    m.insert(0, 1, 20);
    m.insert(0, 2, 30);
    m.insert(1, 0, 40);
    m.insert(1, 1, 50);
    m.display("After Insert");

    std::cout << "Read (0, 2): " << m.read(0, 2) << "\n";
    std::pair<int, int> pos = m.search(40);
    std::cout << "Search 40: (" << pos.first << ", " << pos.second << ")\n";

    m.updateValue(30, 35);
    m.display("After Update 30->35");

    m.deleteElement(20);
    m.display("Final");
    return 0;
}
