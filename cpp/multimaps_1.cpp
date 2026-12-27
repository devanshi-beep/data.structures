#include <iostream>
#include <map>
#include <string>
using namespace std;

int main() {
    multimap<int, string> events;
    events.insert(make_pair(20, "backup"));
    events.insert(make_pair(10, "start"));
    events.insert(make_pair(20, "sync"));
    events.insert(make_pair(30, "report"));
    events.insert(make_pair(20, "notify"));

    cout << "All events (sorted by time):\n";
    for (const auto& e : events) {
        cout << "  t=" << e.first << " -> " << e.second << "\n";
    }

    int target = 20;
    auto range = events.equal_range(target);
    cout << "equal_range(" << target << ") count=" << events.count(target) << ":";
    for (auto it = range.first; it != range.second; ++it) {
        cout << " " << it->second;
    }
    cout << "\n";
    return 0;
}