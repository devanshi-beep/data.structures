#include <iostream>
#include <vector>
using namespace std;

enum State { EMPTY, OCCUPIED, DELETED };

class LinearProbingTable {
    vector<int> keys;
    vector<State> st;
    int m;
    int hashIdx(int k) const { return ((k % m) + m) % m; }
public:
    explicit LinearProbingTable(int size) : keys(size, 0), st(size, EMPTY), m(size) {}
    bool insert(int k) {
        int s = hashIdx(k), del = -1;
        for (int i = 0; i < m; ++i) {
            int p = (s + i) % m;
            if (st[p] == OCCUPIED && keys[p] == k) return false;
            if (st[p] == DELETED && del == -1) del = p;
            if (st[p] == EMPTY) {
                int t = (del != -1) ? del : p;
                keys[t] = k; st[t] = OCCUPIED; return true;
            }
        }
        if (del != -1) { keys[del] = k; st[del] = OCCUPIED; return true; }
        return false;
    }
    int search(int k) const {
        int s = hashIdx(k);
        for (int i = 0; i < m; ++i) {
            int p = (s + i) % m;
            if (st[p] == EMPTY) return -1;
            if (st[p] == OCCUPIED && keys[p] == k) return p;
        }
        return -1;
    }
    bool remove(int k) {
        int p = search(k);
        if (p == -1) return false;
        st[p] = DELETED; return true;
    }
    void print() const {
        for (int i = 0; i < m; ++i) {
            cout << i << ":";
            if (st[i] == EMPTY) cout << "EMPTY";
            else if (st[i] == DELETED) cout << "DEL";
            else cout << keys[i];
            cout << (i + 1 < m ? "  " : "\n");
        }
    }
};

int main() {
    LinearProbingTable ht(7);
    int vals[] = {10, 17, 24, 5, 12};
    for (int v : vals) ht.insert(v);
    cout << "Before delete: "; ht.print();
    ht.remove(17);
    cout << "After del(17): "; ht.print();
    cout << "search(24) idx: " << ht.search(24) << "\n";
    return 0;
}