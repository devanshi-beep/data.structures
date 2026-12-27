#include <iomanip>
#include <iostream>
#include <map>
#include <string>
using namespace std;

int main() {
    multimap<string, int> grades;
    grades.insert(make_pair("Alice", 90));
    grades.insert(make_pair("Bob", 75));
    grades.insert(make_pair("Alice", 84));
    grades.insert(make_pair("Cara", 95));
    grades.insert(make_pair("Bob", 85));
    grades.insert(make_pair("Alice", 96));

    cout << fixed << setprecision(1);
    for (auto it = grades.begin(); it != grades.end(); ) {
        string name = it->first;
        auto endGroup = grades.upper_bound(name);
        int sum = 0, cnt = 0;
        cout << name << ": [";
        for (auto p = it; p != endGroup; ++p) {
            cout << (cnt ? ", " : "") << p->second;
            sum += p->second;
            ++cnt;
        }
        cout << "] avg = " << (static_cast<double>(sum) / cnt) << "\n";
        it = endGroup;
    }
    return 0;
}