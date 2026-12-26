#include <iostream>
#include <map>
#include <string>
using namespace std;

void printAll(const multimap<int, string>& mm) {
    cout << "{ ";
    for (auto& p : mm) cout << p.first << ":" << p.second << " ";
    cout << "}\n";
}

int main() {
    multimap<int, string> mm;
    mm.insert({10, "ten"});
    mm.insert({20, "twenty-a"});
    mm.insert({20, "twenty-b"});
    mm.insert({32, "thirty-two"});
    printAll(mm);

    cout << "count(20) = " << mm.count(20) << "\n";
    auto range = mm.equal_range(20);
    cout << "values for 20: ";
    for (auto it = range.first; it != range.second; ++it) cout << it->second << " ";
    cout << "\n";

    auto it = mm.find(20);
    if (it != mm.end()) mm.erase(it);
    printAll(mm);
    cout << "erase(20) removed: " << mm.erase(20) << "\n";
    printAll(mm);
    return 0;
}