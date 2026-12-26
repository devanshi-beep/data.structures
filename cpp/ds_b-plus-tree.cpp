#include <iostream>
using namespace std;

const int MAXK = 3;  // max keys per node (order 4)

struct Node {
    bool leaf;
    int n;
    int keys[MAXK + 1];
    int vals[MAXK + 1];    // used in leaves
    Node* child[MAXK + 2]; // used in internal nodes
    Node* next;            // linked leaf chain

    Node(bool isLeaf) {
        leaf = isLeaf;
        n = 0;
        next = nullptr;
        for (int i = 0; i < MAXK + 2; i++) child[i] = nullptr;
    }
};

Node* root = nullptr;

Node* findLeaf(int k) {
    Node* cur = root;
    while (cur && !cur->leaf) {
        int i = 0;
        while (i < cur->n && k >= cur->keys[i]) i++;
        cur = cur->child[i];
    }
    return cur;
}

bool search(int k, int& outVal) {
    Node* lf = findLeaf(k);
    if (!lf) return false;
    for (int i = 0; i < lf->n; i++) {
        if (lf->keys[i] == k) {
            outVal = lf->vals[i];
            return true;
        }
    }
    return false;
}

void update(int k, int newVal) {
    Node* lf = findLeaf(k);
    if (!lf) return;
    for (int i = 0; i < lf->n; i++) {
        if (lf->keys[i] == k) {
            lf->vals[i] = newVal;
            return;
        }
    }
}

void splitAndInsert(Node* x, int k, int v, int& upKey, Node*& newRight) {
    newRight = nullptr;
    if (x->leaf) {
        int i = x->n - 1;
        while (i >= 0 && x->keys[i] > k) {
            x->keys[i + 1] = x->keys[i];
            x->vals[i + 1] = x->vals[i];
            i--;
        }
        x->keys[i + 1] = k;
        x->vals[i + 1] = v;
        x->n++;
        if (x->n <= MAXK) return;

        // Split leaf: COPY up first key of right leaf
        int mid = x->n / 2;
        newRight = new Node(true);
        for (int j = mid; j < x->n; j++) {
            newRight->keys[newRight->n] = x->keys[j];
            newRight->vals[newRight->n] = x->vals[j];
            newRight->n++;
        }
        x->n = mid;
        newRight->next = x->next;
        x->next = newRight;
        upKey = newRight->keys[0];
        return;
    }

    // Internal node: descend first
    int idx = 0;
    while (idx < x->n && k >= x->keys[idx]) idx++;
    int childUp = 0;
    Node* childRight = nullptr;
    splitAndInsert(x->child[idx], k, v, childUp, childRight);
    if (!childRight) return;

    // Insert promoted key + child pointer
    for (int j = x->n; j > idx; j--) {
        x->keys[j] = x->keys[j - 1];
        x->child[j + 1] = x->child[j];
    }
    x->keys[idx] = childUp;
    x->child[idx + 1] = childRight;
    x->n++;
    if (x->n <= MAXK) return;

    // Split internal: PUSH up middle key
    int mid = x->n / 2;
    upKey = x->keys[mid];
    newRight = new Node(false);
    for (int j = mid + 1; j < x->n; j++) {
        newRight->keys[newRight->n] = x->keys[j];
        newRight->child[newRight->n] = x->child[j];
        newRight->n++;
    }
    newRight->child[newRight->n] = x->child[x->n];
    x->n = mid;
}

void insert(int k, int v) {
    if (!root) {
        root = new Node(true);
        root->keys[0] = k;
        root->vals[0] = v;
        root->n = 1;
        return;
    }
    int dummy;
    if (search(k, dummy)) {
        update(k, v);
        return;
    }
    int upKey = 0;
    Node* newRight = nullptr;
    splitAndInsert(root, k, v, upKey, newRight);
    if (newRight) {
        Node* newRoot = new Node(false);
        newRoot->keys[0] = upKey;
        newRoot->child[0] = root;
        newRoot->child[1] = newRight;
        newRoot->n = 1;
        root = newRoot;
    }
}

void rangeScan(int lo, int hi) {
    Node* cur = findLeaf(lo);
    cout << "rangeScan(" << lo << ", " << hi << "): ";
    while (cur) {
        for (int i = 0; i < cur->n; i++) {
            if (cur->keys[i] >= lo && cur->keys[i] <= hi)
                cout << cur->keys[i] << ":" << cur->vals[i] << " ";
            if (cur->keys[i] > hi) {
                cout << "\n";
                return;
            }
        }
        cur = cur->next;
    }
    cout << "\n";
}

// Delete removes from leaf; if a leaf underflows, rebuild from the leaf chain
// to keep this exam-friendly textbook implementation simple and valid.
void rebuildFromLeaves(Node* first) {
    root = nullptr;
    Node* cur = first;
    while (cur) {
        Node* nxt = cur->next;
        for (int i = 0; i < cur->n; i++)
            insert(cur->keys[i], cur->vals[i]);
        cur = nxt;
    }
}

void removeKey(int k) {
    Node* lf = findLeaf(k);
    if (!lf) return;
    int pos = -1;
    for (int i = 0; i < lf->n; i++)
        if (lf->keys[i] == k) pos = i;
    if (pos == -1) return;

    for (int i = pos + 1; i < lf->n; i++) {
        lf->keys[i - 1] = lf->keys[i];
        lf->vals[i - 1] = lf->vals[i];
    }
    lf->n--;

    // If non-root leaf became empty or key was separator, rebuild cleanly
    if (lf != root && (lf->n == 0 || pos == 0)) {
        Node* head = root;
        while (!head->leaf) head = head->child[0];
        rebuildFromLeaves(head);
    }
}

void printLeaves() {
    Node* cur = root;
    while (cur && !cur->leaf) cur = cur->child[0];
    cout << "Leaves: ";
    while (cur) {
        cout << "[";
        for (int i = 0; i < cur->n; i++) {
            cout << cur->keys[i] << ":" << cur->vals[i];
            if (i + 1 < cur->n) cout << ", ";
        }
        cout << "]";
        if (cur->next) cout << " -> ";
        cur = cur->next;
    }
    cout << "\n";
}

int main() {
    insert(10, 100); insert(20, 200); insert(30, 300);
    insert(40, 400); insert(50, 500);
    printLeaves();

    int val = 0;
    cout << "search(30) = " << (search(30, val) ? to_string(val) : "not found") << "\n";
    rangeScan(20, 40);

    update(30, 350);
    cout << "\nAfter update(30, 350):\n";
    rangeScan(20, 40);

    removeKey(30);
    cout << "\nAfter remove(30):\n";
    printLeaves();
    return 0;
}