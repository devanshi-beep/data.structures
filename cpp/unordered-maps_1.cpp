#include <algorithm>
#include <iostream>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;

int main() {
    vector<string> words = {"eat", "tea", "tan", "ate", "nat", "bat"};
    unordered_map<string, vector<string>> groups;

    for (const string& w : words) {
        string key = w;
        sort(key.begin(), key.end());
        groups[key].push_back(w);
    }

    vector<vector<string>> result;
    for (auto& entry : groups) {
        sort(entry.second.begin(), entry.second.end());
        result.push_back(entry.second);
    }
    sort(result.begin(), result.end());

    for (const auto& g : result) {
        cout << "[";
        for (size_t i = 0; i < g.size(); ++i) {
            cout << (i ? ", " : "") << g[i];
        }
        cout << "]\n";
    }
    return 0;
}