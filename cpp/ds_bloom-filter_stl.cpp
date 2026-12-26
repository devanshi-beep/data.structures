#include <bitset>
#include <functional>
#include <iostream>
#include <string>
using namespace std;

const int M = 50;
bitset<M> bf;
hash<string> hasher;

int probe(string s, int salt) {
    return (int)(hasher(s + to_string(salt)) % M);
}

void addItem(string s) {
    for (int i = 0; i < 3; i++)
        bf.set(probe(s, i));
}

bool mayContain(string s) {
    for (int i = 0; i < 3; i++)
        if (!bf.test(probe(s, i))) return false;
    return true;
}

int main() {
    addItem("apple");
    addItem("mango");
    addItem("banana");

    cout << "Set bits: " << bf.count() << " / " << M << "\n";
    cout << "mango?  " << (mayContain("mango") ? "probably yes" : "definitely no") << "\n";
    cout << "cherry? " << (mayContain("cherry") ? "probably yes" : "definitely no") << "\n";
    return 0;
}