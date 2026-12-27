#include <iostream>
#include <map>
#include <string>
using namespace std;

void printMap(const string& label, const multimap<int, string>& mm) {
    cout << label << " (size=" << mm.size() << "):";
    for (const auto& e : mm) {
        cout << " (" << e.first << "," << e.second << ")";
    }
    cout << "\n";
}

int main() {
    multimap<int, string> mm;
    mm.insert(make_pair(1, "alpha"));
    mm.insert(make_pair(2, "beta"));
    mm.insert(make_pair(2, "gamma"));
    mm.insert(make_pair(2, "delta"));
    mm.insert(make_pair(3, "epsilon"));
    printMap("Initial", mm);

    auto range = mm.equal_range(2);
    for (auto it = range.first; it != range.second; ++it) {
        if (it->second == "gamma") {
            mm.erase(it);
            break;
        }
    }
    printMap("After erase one (2,gamma)", mm);

    size_t removed = mm.erase(2);
    cout << "erase(2) removed " << removed << " entries\n";
    printMap("After erase all key=2", mm);
    return 0;
}