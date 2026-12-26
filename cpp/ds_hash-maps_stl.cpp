#include <iostream>
#include <unordered_map>
#include <vector>
#include <string>
#include <algorithm>
using namespace std;

void printMap(const unordered_map<int, int>& mp) {
    vector<pair<int, int>> v(mp.begin(), mp.end());
    sort(v.begin(), v.end());
    cout << "{ ";
    for (auto& p : v) cout << p.first << "->" << p.second << " ";
    cout << "}\n";
}

int main() {
    unordered_map<int, int> mp;
    mp[10] = 1;
    mp[20] = 2;
    mp[30] = 3;
    mp[20] = 22;
    printMap(mp);

    auto it = mp.find(20);
    cout << "find(20): " << (it != mp.end() ? it->second : -1) << "\n";
    cout << "count(99): " << mp.count(99) << "\n";
    mp.erase(30);
    printMap(mp);

    unordered_map<string, int> freq;
    for (string w : {"dsa", "cpp", "dsa", "map", "cpp", "dsa"}) freq[w]++;
    cout << "freq[dsa]=" << freq["dsa"] << ", freq[cpp]=" << freq["cpp"] << "\n";
    return 0;
}