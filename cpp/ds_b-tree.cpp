#include <iostream>
using namespace std;

const int T = 2;  // min degree: each node holds [T-1 .. 2T-1] = [1..3] keys

struct Node {
    int keys[2 * T - 1];
    Node* child[2 * T];
    int n;
    bool leaf;

    Node(bool isLeaf) {
        leaf = isLeaf;
        n = 0;
        for (int i = 0; i < 2 * T; i++) child[i] = nullptr;
    }
};

Node* root = nullptr;

bool search(Node* x, int k) {
    if (!x) return false;
    int i = 0;
    while (i < x->n && k > x->keys[i]) i++;
    if (i < x->n && x->keys[i] == k) return true;
    if (x->leaf) return false;
    return search(x->child[i], k);
}

void splitChild(Node* parent, int i) {
    Node* full = parent->child[i];
    Node* right = new Node(full->leaf);
    right->n = T - 1;

    for (int j = 0; j < T - 1; j++)
        right->keys[j] = full->keys[j + T];
    if (!full->leaf) {
        for (int j = 0; j < T; j++)
            right->child[j] = full->child[j + T];
    }
    full->n = T - 1;

    for (int j = parent->n; j >= i + 1; j--)
        parent->child[j + 1] = parent->child[j];
    parent->child[i + 1] = right;

    for (int j = parent->n - 1; j >= i; j--)
        parent->keys[j + 1] = parent->keys[j];
    parent->keys[i] = full->keys[T - 1];
    parent->n++;
}

void insertNonFull(Node* x, int k) {
    int i = x->n - 1;
    if (x->leaf) {
        while (i >= 0 && x->keys[i] > k) {
            x->keys[i + 1] = x->keys[i];
            i--;
        }
        x->keys[i + 1] = k;
        x->n++;
    } else {
        while (i >= 0 && x->keys[i] > k) i--;
        i++;
        if (x->child[i]->n == 2 * T - 1) {
            splitChild(x, i);
            if (k > x->keys[i]) i++;
        }
        insertNonFull(x->child[i], k);
    }
}

void insert(int k) {
    if (!root) {
        root = new Node(true);
        root->keys[0] = k;
        root->n = 1;
        return;
    }
    if (search(root, k)) return;  // skip duplicate
    if (root->n == 2 * T - 1) {
        Node* s = new Node(false);
        s->child[0] = root;
        splitChild(s, 0);
        int i = (k > s->keys[0]) ? 1 : 0;
        insertNonFull(s->child[i], k);
        root = s;
    } else {
        insertNonFull(root, k);
    }
}

void merge(Node* x, int idx) {
    Node* left = x->child[idx];
    Node* right = x->child[idx + 1];
    left->keys[T - 1] = x->keys[idx];
    for (int i = 0; i < right->n; i++)
        left->keys[i + T] = right->keys[i];
    if (!left->leaf) {
        for (int i = 0; i <= right->n; i++)
            left->child[i + T] = right->child[i];
    }
    left->n += right->n + 1;

    for (int i = idx + 1; i < x->n; i++)
        x->keys[i - 1] = x->keys[i];
    for (int i = idx + 2; i <= x->n; i++)
        x->child[i - 1] = x->child[i];
    x->n--;
    delete right;
}

void borrowFromPrev(Node* x, int idx) {
    Node* cur = x->child[idx];
    Node* prev = x->child[idx - 1];
    for (int i = cur->n - 1; i >= 0; i--)
        cur->keys[i + 1] = cur->keys[i];
    if (!cur->leaf) {
        for (int i = cur->n; i >= 0; i--)
            cur->child[i + 1] = cur->child[i];
        cur->child[0] = prev->child[prev->n];
    }
    cur->keys[0] = x->keys[idx - 1];
    x->keys[idx - 1] = prev->keys[prev->n - 1];
    cur->n++;
    prev->n--;
}

void borrowFromNext(Node* x, int idx) {
    Node* cur = x->child[idx];
    Node* next = x->child[idx + 1];
    cur->keys[cur->n] = x->keys[idx];
    if (!cur->leaf) cur->child[cur->n + 1] = next->child[0];
    x->keys[idx] = next->keys[0];
    for (int i = 1; i < next->n; i++)
        next->keys[i - 1] = next->keys[i];
    if (!next->leaf) {
        for (int i = 1; i <= next->n; i++)
            next->child[i - 1] = next->child[i];
    }
    cur->n++;
    next->n--;
}

void fill(Node* x, int idx) {
    if (idx != 0 && x->child[idx - 1]->n >= T)
        borrowFromPrev(x, idx);
    else if (idx != x->n && x->child[idx + 1]->n >= T)
        borrowFromNext(x, idx);
    else
        merge(x, idx != x->n ? idx : idx - 1);
}

int getPred(Node* x) {
    while (!x->leaf) x = x->child[x->n];
    return x->keys[x->n - 1];
}

int getSucc(Node* x) {
    while (!x->leaf) x = x->child[0];
    return x->keys[0];
}

void removeFrom(Node* x, int k) {
    int idx = 0;
    while (idx < x->n && x->keys[idx] < k) idx++;

    if (idx < x->n && x->keys[idx] == k) {
        if (x->leaf) {
            for (int i = idx + 1; i < x->n; i++)
                x->keys[i - 1] = x->keys[i];
            x->n--;
        } else if (x->child[idx]->n >= T) {
            int p = getPred(x->child[idx]);
            x->keys[idx] = p;
            removeFrom(x->child[idx], p);
        } else if (x->child[idx + 1]->n >= T) {
            int s = getSucc(x->child[idx + 1]);
            x->keys[idx] = s;
            removeFrom(x->child[idx + 1], s);
        } else {
            merge(x, idx);
            removeFrom(x->child[idx], k);
        }
    } else if (!x->leaf) {
        bool atLast = (idx == x->n);
        if (x->child[idx]->n < T) fill(x, idx);
        if (atLast && idx > x->n)
            removeFrom(x->child[idx - 1], k);
        else
            removeFrom(x->child[idx], k);
    }
}

void removeKey(int k) {
    if (!root) return;
    removeFrom(root, k);
    if (root->n == 0) {
        Node* old = root;
        root = root->leaf ? nullptr : root->child[0];
        delete old;
    }
}

void updateKey(int oldK, int newK) {
    if (!search(root, oldK)) return;
    removeKey(oldK);
    insert(newK);
}

void inorder(Node* x) {
    if (!x) return;
    for (int i = 0; i < x->n; i++) {
        if (!x->leaf) inorder(x->child[i]);
        cout << x->keys[i] << " ";
    }
    if (!x->leaf) inorder(x->child[x->n]);
}

void printTree(Node* x, int depth) {
    if (!x) return;
    cout << "L" << depth << ": [";
    for (int i = 0; i < x->n; i++) {
        cout << x->keys[i];
        if (i + 1 < x->n) cout << " ";
    }
    cout << "]\n";
    if (!x->leaf) {
        for (int i = 0; i <= x->n; i++)
            printTree(x->child[i], depth + 1);
    }
}

int main() {
    for (int k : {10, 20, 30, 40, 50, 60}) insert(k);
    printTree(root, 0);
    cout << "Inorder: ";
    inorder(root);
    cout << "\nsearch(30): " << (search(root, 30) ? "found" : "not found");
    cout << "\nsearch(99): " << (search(root, 99) ? "found" : "not found") << "\n";

    updateKey(30, 35);
    cout << "\nAfter update(30 -> 35):\n";
    inorder(root);
    cout << "\n";

    removeKey(20);
    cout << "\nAfter remove(20):\n";
    printTree(root, 0);
    cout << "Inorder: ";
    inorder(root);
    cout << "\n";
    return 0;
}