#include <iostream>
#include <string>
#include <map>
using namespace std;

struct Node {
    map<char, Node*> next;  // outgoing edges by first character
    Node* link = nullptr;   // suffix link
    int start = -1;
    int end = -1;           // -1 means leaf (uses global leafEnd)
};

string text;
int leafEnd = -1;
Node* root = new Node();

int edgeLen(Node* node) {
    int e = (node->end == -1) ? leafEnd : node->end;
    return e - node->start + 1;
}

// Ukkonen's O(n) suffix tree construction
void buildSuffixTree(string s) {
    text = s;
    root = new Node();
    root->link = root;

    Node* activeNode = root;
    int activeEdge = -1;
    int activeLen = 0;
    int remaining = 0;

    for (int pos = 0; pos < (int)text.size(); pos++) {
        leafEnd = pos;
        remaining++;
        Node* lastNew = nullptr;

        while (remaining > 0) {
            if (activeLen == 0) activeEdge = pos;
            char ch = text[activeEdge];

            if (!activeNode->next.count(ch)) {
                // Create a new leaf edge
                Node* leaf = new Node();
                leaf->start = pos;
                leaf->end = -1;
                activeNode->next[ch] = leaf;

                if (lastNew) lastNew->link = activeNode;
                lastNew = activeNode;
            } else {
                Node* nxt = activeNode->next[ch];
                int len = edgeLen(nxt);
                if (activeLen >= len) {
                    activeEdge += len;
                    activeLen -= len;
                    activeNode = nxt;
                    continue;
                }
                if (text[nxt->start + activeLen] == text[pos]) {
                    if (lastNew && activeNode != root) lastNew->link = activeNode;
                    activeLen++;
                    break;  // rule 3: stop phase early
                }

                // Split edge and insert internal node + leaf
                Node* split = new Node();
                split->start = nxt->start;
                split->end = nxt->start + activeLen - 1;
                activeNode->next[ch] = split;

                Node* leaf = new Node();
                leaf->start = pos;
                leaf->end = -1;
                split->next[text[pos]] = leaf;

                nxt->start += activeLen;
                split->next[text[nxt->start]] = nxt;

                if (lastNew) lastNew->link = split;
                lastNew = split;
            }

            remaining--;
            if (activeNode == root && activeLen > 0) {
                activeLen--;
                activeEdge = pos - remaining + 1;
            } else if (activeNode != root) {
                activeNode = activeNode->link ? activeNode->link : root;
            }
        }
    }
}

bool contains(string pat) {
    Node* cur = root;
    int i = 0;
    while (i < (int)pat.size()) {
        if (!cur->next.count(pat[i])) return false;
        Node* nxt = cur->next[pat[i]];
        int e = (nxt->end == -1) ? leafEnd : nxt->end;
        for (int j = nxt->start; j <= e && i < (int)pat.size(); j++, i++) {
            if (text[j] != pat[i]) return false;
        }
        cur = nxt;
    }
    return true;
}

void printTree(Node* node, int depth) {
    for (auto it = node->next.begin(); it != node->next.end(); ++it) {
        Node* child = it->second;
        int e = (child->end == -1) ? leafEnd : child->end;
        for (int i = 0; i < depth; i++) cout << "  ";
        cout << "|-- \"" << text.substr(child->start, e - child->start + 1) << "\"";
        if (child->end == -1) cout << " (leaf)";
        cout << "\n";
        printTree(child, depth + 1);
    }
}

int main() {
    buildSuffixTree("banana$");
    cout << "SuffixTree(\"banana$\"):\n";
    printTree(root, 0);

    cout << "contains(\"nan\"): " << (contains("nan") ? "yes" : "no") << "\n";
    cout << "contains(\"ana\"): " << (contains("ana") ? "yes" : "no") << "\n";
    cout << "contains(\"xyz\"): " << (contains("xyz") ? "yes" : "no") << "\n";
    return 0;
}