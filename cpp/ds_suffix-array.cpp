#include <algorithm>
#include <iostream>
#include <numeric>
#include <string>
#include <vector>

class SuffixArray {
private:
    std::string text;
    std::vector<int> sa;  // sorted starting indices of all suffixes
    std::vector<int> lcp; // lcp[i] = LCP(sa[i], sa[i-1]), lcp[0] = 0

    // Prefix-doubling construction in O(n log^2 n)
    void buildSA() {
        int n = static_cast<int>(text.size());
        sa.resize(n);
        if (n == 0) {
            lcp.clear();
            return;
        }
        std::vector<int> rank(n), tmp(n);
        for (int i = 0; i < n; ++i) {
            sa[i] = i;
            rank[i] = static_cast<unsigned char>(text[i]);
        }

        for (int step = 1; step < n; step <<= 1) {
            auto cmp = [&](int a, int b) {
                if (rank[a] != rank[b]) return rank[a] < rank[b];
                int ra = (a + step < n) ? rank[a + step] : -1;
                int rb = (b + step < n) ? rank[b + step] : -1;
                return ra < rb;
            };
            std::sort(sa.begin(), sa.end(), cmp);

            tmp[sa[0]] = 0;
            for (int i = 1; i < n; ++i) {
                tmp[sa[i]] = tmp[sa[i - 1]] + (cmp(sa[i - 1], sa[i]) ? 1 : 0);
            }
            rank = tmp;
            if (rank[sa[n - 1]] == n - 1) break; // all ranks unique
        }
    }

    // Kasai's algorithm for LCP array in O(n)
    void buildLCP() {
        int n = static_cast<int>(text.size());
        lcp.assign(n, 0);
        if (n == 0) return;

        std::vector<int> inv(n, 0);
        for (int i = 0; i < n; ++i) {
            inv[sa[i]] = i;
        }

        int k = 0;
        for (int i = 0; i < n; ++i) {
            if (inv[i] == 0) {
                k = 0;
                continue;
            }
            int j = sa[inv[i] - 1];
            while (i + k < n && j + k < n && text[i + k] == text[j + k]) {
                ++k;
            }
            lcp[inv[i]] = k;
            if (k > 0) --k;
        }
    }

    void rebuild() {
        buildSA();
        buildLCP();
    }

    int comparePrefix(int suffixPos, const std::string& pattern) const {
        int n = static_cast<int>(text.size());
        int m = static_cast<int>(pattern.size());
        int len = std::min(n - suffixPos, m);
        int cmp = text.compare(suffixPos, len, pattern, 0, len);
        if (cmp != 0) return cmp;
        if (len < m) return -1; // suffix shorter than pattern
        return 0;               // suffix starts with pattern
    }

public:
    SuffixArray() = default;

    explicit SuffixArray(const std::string& s) : text(s) {
        rebuild();
    }

    // CREATE / SET text and rebuild SA + LCP
    void build(const std::string& s) {
        text = s;
        rebuild();
    }

    // READ: binary search substring existence in O(|P| log n)
    bool contains(const std::string& pattern) const {
        if (pattern.empty()) return true;
        int lo = 0, hi = static_cast<int>(sa.size()) - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int cmp = comparePrefix(sa[mid], pattern);
            if (cmp == 0) return true;
            if (cmp < 0) lo = mid + 1;
            else hi = mid - 1;
        }
        return false;
    }

    // READ: all occurrence positions (sorted by text index)
    std::vector<int> findAll(const std::string& pattern) const {
        std::vector<int> hits;
        if (pattern.empty() || sa.empty()) return hits;

        // Lower bound
        int lo = 0, hi = static_cast<int>(sa.size());
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (comparePrefix(sa[mid], pattern) < 0) lo = mid + 1;
            else hi = mid;
        }
        int start = lo;

        // Upper bound
        lo = start;
        hi = static_cast<int>(sa.size());
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (comparePrefix(sa[mid], pattern) <= 0) lo = mid + 1;
            else hi = mid;
        }
        for (int i = start; i < lo; ++i) {
            hits.push_back(sa[i]);
        }
        std::sort(hits.begin(), hits.end());
        return hits;
    }

    long long countDistinctSubstrings() const {
        long long n = static_cast<long long>(text.size());
        long long total = n * (n + 1) / 2;
        long long dup = 0;
        for (int v : lcp) dup += v;
        return total - dup;
    }

    // UPDATE: replace first occurrence of oldSub with newSub and rebuild
    bool replaceFirst(const std::string& oldSub, const std::string& newSub) {
        size_t pos = text.find(oldSub);
        if (pos == std::string::npos) return false;
        text.replace(pos, oldSub.size(), newSub);
        rebuild();
        return true;
    }

    // INSERT: append text and rebuild
    void append(const std::string& extra) {
        text += extra;
        rebuild();
    }

    // DELETE: remove first occurrence of sub and rebuild
    bool deleteFirst(const std::string& sub) {
        size_t pos = text.find(sub);
        if (pos == std::string::npos) return false;
        text.erase(pos, sub.size());
        rebuild();
        return true;
    }

    void display() const {
        std::cout << "Text: \"" << text << "\" (n=" << text.size() << ")\n";
        std::cout << "  idx  SA[i]  LCP[i]  suffix\n";
        for (size_t i = 0; i < sa.size(); ++i) {
            std::cout << "   " << i << "     " << sa[i]
                      << "      " << lcp[i]
                      << "      " << text.substr(sa[i]) << "\n";
        }
        std::cout << "  Distinct substrings: " << countDistinctSubstrings() << "\n";
    }
};

int main() {
    SuffixArray sa("banana");
    sa.display();

    std::cout << "contains(\"nan\"): " << (sa.contains("nan") ? "yes" : "no") << "\n";
    std::cout << "contains(\"xyz\"): " << (sa.contains("xyz") ? "yes" : "no") << "\n";

    std::vector<int> pos = sa.findAll("ana");
    std::cout << "findAll(\"ana\"): [";
    for (size_t i = 0; i < pos.size(); ++i) {
        std::cout << pos[i] << (i + 1 < pos.size() ? ", " : "");
    }
    std::cout << "]\n";

    // Update: "ana" -> "ona"
    sa.replaceFirst("ana", "ona");
    std::cout << "\nAfter replaceFirst(\"ana\", \"ona\"):\n";
    std::cout << "contains(\"bona\"): " << (sa.contains("bona") ? "yes" : "no") << "\n";
    std::cout << "contains(\"bon\"): " << (sa.contains("bon") ? "yes" : "no") << "\n";

    // Delete first "na"
    sa.deleteFirst("na");
    std::cout << "After deleteFirst(\"na\"):\n";
    sa.display();

    return 0;
}
