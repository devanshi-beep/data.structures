#include <iostream>
#include <string>
using namespace std;

const int M = 50;
bool bits[M];  // standard Bloom Filter bit array
int cnt[M];    // counting variant (supports delete)

// Three simple independent hash functions
int h1(string s) {
    int h = 0;
    for (char c : s) h = (h * 31 + c) % M;
    return h;
}

int h2(string s) {
    int h = 7;
    for (char c : s) h = (h * 17 + c) % M;
    return h;
}

int h3(string s) {
    int h = 13;
    for (char c : s) h = (h * 53 + c) % M;
    return h;
}

void addItem(string s) {
    int a = h1(s), b = h2(s), c = h3(s);
    bits[a] = bits[b] = bits[c] = true;
    cnt[a]++; cnt[b]++; cnt[c]++;
}

bool mayContain(string s) {
    return bits[h1(s)] && bits[h2(s)] && bits[h3(s)];
}

// Only the counting filter supports genuine deletion
void removeCounting(string s) {
    int idx[3] = {h1(s), h2(s), h3(s)};
    for (int i = 0; i < 3; i++)
        if (cnt[idx[i]] > 0) cnt[idx[i]]--;
}

bool mayContainCounting(string s) {
    return cnt[h1(s)] > 0 && cnt[h2(s)] > 0 && cnt[h3(s)] > 0;
}

int main() {
    for (string w : {"apple", "mango", "banana", "grape"})
        addItem(w);

    cout << "Standard Bloom Filter (m=" << M << ", k=3):\n";
    cout << "apple?  " << (mayContain("apple") ? "probably yes" : "definitely no") << "\n";
    cout << "cherry? " << (mayContain("cherry") ? "probably yes" : "definitely no") << "\n";

    // Standard Bloom Filter cannot delete; use Counting Bloom Filter instead
    cout << "\nCounting variant before delete banana: "
         << (mayContainCounting("banana") ? "probably yes" : "definitely no") << "\n";
    removeCounting("banana");
    cout << "Counting variant after delete banana:  "
         << (mayContainCounting("banana") ? "probably yes" : "definitely no") << "\n";
    return 0;
}