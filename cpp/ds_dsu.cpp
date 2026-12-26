#include <iostream>
using namespace std;

const int MAXN = 100;
int parent[MAXN];
int rankArr[MAXN];

void makeSet(int n) {
    for (int i = 0; i < n; i++) {
        parent[i] = i;
        rankArr[i] = 0;
    }
}

int findRoot(int x) {
    if (parent[x] != x) {
        parent[x] = findRoot(parent[x]); // path compression
    }
    return parent[x];
}

bool unionSets(int a, int b) {
    int ra = findRoot(a);
    int rb = findRoot(b);
    if (ra == rb) return false; // already in same set

    if (rankArr[ra] < rankArr[rb]) {
        parent[ra] = rb;
    } else if (rankArr[ra] > rankArr[rb]) {
        parent[rb] = ra;
    } else {
        parent[rb] = ra;
        rankArr[ra]++;
    }
    return true;
}

bool sameSet(int a, int b) {
    return findRoot(a) == findRoot(b);
}

int main() {
    int n = 6;
    makeSet(n);

    unionSets(0, 1);
    unionSets(1, 2);
    unionSets(3, 4);

    cout << "sameSet(0, 2): " << (sameSet(0, 2) ? "true" : "false") << endl;
    cout << "sameSet(0, 4): " << (sameSet(0, 4) ? "true" : "false") << endl;
    cout << "unionSets(0, 2) again: " << (unionSets(0, 2) ? "merged" : "already connected") << endl;

    unionSets(2, 4);
    cout << "After unionSets(2, 4), roots:" << endl;
    for (int i = 0; i < n; i++) {
        cout << "  node " << i << " -> root " << findRoot(i) << endl;
    }

    cout << "CRUD Note: Direct delete/update breaks parent links; use a lazy active flag or rebuild." << endl;
    return 0;
}