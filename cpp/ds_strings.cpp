#include <cstddef>
#include <cstring>
#include <iostream>
#include <stdexcept>

// Mutable, null-terminated, length-tracked dynamic string.
class CustomString {
private:
    char* buf;
    std::size_t len;
    std::size_t cap; // excludes trailing '\0'

    void ensureCapacity(std::size_t needed) {
        if (needed <= cap) {
            return;
        }
        std::size_t newCap = (cap == 0) ? 16 : cap;
        while (newCap < needed) {
            newCap *= 2;
        }
        char* next = new char[newCap + 1];
        std::memcpy(next, buf, len + 1);
        delete[] buf;
        buf = next;
        cap = newCap;
    }

public:
    explicit CustomString(std::size_t initialCap = 16)
        : buf(new char[initialCap + 1]), len(0), cap(initialCap) {
        buf[0] = '\0';
    }

    CustomString(const char* text) : buf(nullptr), len(0), cap(0) {
        const char* src = text ? text : "";
        len = std::strlen(src);
        cap = (len > 16) ? len : 16;
        buf = new char[cap + 1];
        std::memcpy(buf, src, len + 1);
    }

    CustomString(const CustomString& other)
        : buf(new char[other.cap + 1]), len(other.len), cap(other.cap) {
        std::memcpy(buf, other.buf, len + 1);
    }

    CustomString& operator=(const CustomString& other) {
        if (this == &other) {
            return *this;
        }
        char* next = new char[other.cap + 1];
        std::memcpy(next, other.buf, other.len + 1);
        delete[] buf;
        buf = next;
        len = other.len;
        cap = other.cap;
        return *this;
    }

    ~CustomString() {
        delete[] buf;
    }

    // CREATE / overwrite content
    void create(const char* text) {
        const char* src = text ? text : "";
        std::size_t n = std::strlen(src);
        ensureCapacity(n);
        std::memcpy(buf, src, n + 1);
        len = n;
    }

    // INSERT: append C-string
    void insert(const char* text) {
        if (!text) return;
        std::size_t addLen = std::strlen(text);
        ensureCapacity(len + addLen);
        std::memcpy(buf + len, text, addLen + 1);
        len += addLen;
    }

    // READ char at index
    char read(std::size_t index) const {
        if (index >= len) {
            throw std::out_of_range("String read index out of bounds");
        }
        return buf[index];
    }

    // SEARCH substring (naive scan), returns starting index or -1
    int search(const char* pattern) const {
        if (!pattern) return -1;
        std::size_t m = std::strlen(pattern);
        if (m == 0) return 0;
        if (m > len) return -1;
        for (std::size_t i = 0; i <= len - m; ++i) {
            std::size_t j = 0;
            while (j < m && buf[i + j] == pattern[j]) {
                ++j;
            }
            if (j == m) {
                return static_cast<int>(i);
            }
        }
        return -1;
    }

    // UPDATE single char
    void update(std::size_t index, char ch) {
        if (index >= len) {
            throw std::out_of_range("String update index out of bounds");
        }
        buf[index] = ch;
    }

    // UPDATE first occurrence of oldSub with newSub
    bool updateSubstring(const char* oldSub, const char* newSub) {
        int pos = search(oldSub);
        if (pos == -1 || !newSub) {
            return false;
        }
        std::size_t p = static_cast<std::size_t>(pos);
        std::size_t oldLen = std::strlen(oldSub);
        std::size_t newLen = std::strlen(newSub);

        if (newLen > oldLen) {
            std::size_t diff = newLen - oldLen;
            ensureCapacity(len + diff);
            std::memmove(buf + p + newLen, buf + p + oldLen, (len - (p + oldLen)) + 1);
            len += diff;
        } else if (newLen < oldLen) {
            std::size_t diff = oldLen - newLen;
            std::memmove(buf + p + newLen, buf + p + oldLen, (len - (p + oldLen)) + 1);
            len -= diff;
        }
        std::memcpy(buf + p, newSub, newLen);
        return true;
    }

    // DELETE first occurrence of substring
    bool deleteElement(const char* target) {
        return updateSubstring(target, "");
    }

    std::size_t size() const { return len; }
    std::size_t capacity() const { return cap; }
    const char* c_str() const { return buf; }

    void display(const char* label = "String") const {
        std::cout << label << " \"" << buf << "\" (len=" << len << ", cap=" << cap << ")\n";
    }
};

int main() {
    CustomString s;
    s.display("Initial");

    const char* tokens[] = {"10", " 20", " 30", " 40", " 50"};
    for (const char* t : tokens) {
        s.insert(t);
    }
    s.display("After Insert");

    std::cout << "Read index 6: '" << s.read(6) << "'\n";
    std::cout << "Search \"30\": index " << s.search("30") << "\n";
    std::cout << "Search \"99\": index " << s.search("99") << "\n";

    s.updateSubstring("30", "35");
    s.display("After Update 30->35");

    s.deleteElement("20 ");
    s.display("Final");
    return 0;
}
