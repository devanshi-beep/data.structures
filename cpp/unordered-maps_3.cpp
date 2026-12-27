#include <algorithm>
#include <cctype>
#include <iostream>
#include <sstream>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;

int main() {
    string text = "Hash maps map keys to values and hash tables map fast";
    istringstream iss(text);
    unordered_map<string, int> freq;
    string word;

    while (iss >> word) {
        for (char& ch : word) ch = static_cast<char>(tolower(static_cast<unsigned char>(ch)));
        ++freq[word];
    }

    vector<pair<string, int>> items(freq.begin(), freq.end());
    sort(items.begin(), items.end(), [](const pair<string, int>& a, const pair<string, int>& b) {
        if (a.second != b.second) return a.second > b.second;
        return a.first < b.first;
    });

    for (const auto& p : items) {
        cout << p.first << ": " << p.second << "\n";
    }
    return 0;
}