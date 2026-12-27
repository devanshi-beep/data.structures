#include <iostream>
#include <map>
#include <string>
#include <vector>
using namespace std;

struct Node {
    map<char, Node*> next;
    int start;
    int* end;
    Node* suffixLink;

    Node(int s, int* e, Node* link = nullptr)
        : start(s), end(e), suffixLink(link) {}
};

class SuffixTree {
    string text;
    Node* root;
    Node* activeNode;
    int activeEdge;
    int activeLength;
    int remaining;
    int leafEnd;
    vector<Node*> allNodes;
    vector<int*> allEnds;

    Node* makeNode(int s, int* e) {
        Node* node = new Node(s, e, root);
        allNodes.push_back(node);
        return node;
    }

    int edgeLength(Node* node) const {
        return (*node->end) - node->start + 1;
    }

    bool walkDown(Node* cur) {
        int len = edgeLength(cur);
        if (activeLength >= len) {
            activeEdge += len;
            activeLength -= len;
            activeNode = cur;
            return true;
        }
        return false;
    }

    void extend(int pos) {
        leafEnd = pos;
        remaining++;
        Node* lastNewNode = nullptr;

        while (remaining > 0) {
            if (activeLength == 0) activeEdge = pos;
            char ch = text[activeEdge];

            if (activeNode->next.find(ch) == activeNode->next.end()) {
                activeNode->next[ch] = makeNode(pos, &leafEnd);
                if (lastNewNode) {
                    lastNewNode->suffixLink = activeNode;
                    lastNewNode = nullptr;
                }
            } else {
                Node* nxt = activeNode->next[ch];
                if (walkDown(nxt)) continue;

                if (text[nxt->start + activeLength] == text[pos]) {
                    if (lastNewNode && activeNode != root) {
                        lastNewNode->suffixLink = activeNode;
                        lastNewNode = nullptr;
                    }
                    activeLength++;
                    break;
                }

                int* splitEnd = new int(nxt->start + activeLength - 1);
                allEnds.push_back(splitEnd);
                Node* split = makeNode(nxt->start, splitEnd);
                activeNode->next[ch] = split;

                split->next[text[pos]] = makeNode(pos, &leafEnd);
                nxt->start += activeLength;
                split->next[text[nxt->start]] = nxt;

                if (lastNewNode) {
                    lastNewNode->suffixLink = split;
                }
                lastNewNode = split;
            }

            remaining--;
            if (activeNode == root && activeLength > 0) {
                activeLength--;
                activeEdge = pos - remaining + 1;
            } else if (activeNode != root) {
                activeNode = activeNode->suffixLink;
            }
        }
    }

public:
    SuffixTree(const string& s)
        : text(s + "$"), root(nullptr), activeNode(nullptr),
          activeEdge(-1), activeLength(0), remaining(0), leafEnd(-1) {
        int* rootEnd = new int(-1);
        allEnds.push_back(rootEnd);
        root = makeNode(-1, rootEnd);
        activeNode = root;
        for (int i = 0; i < (int)text.size(); i++) {
            extend(i);
        }
    }

    ~SuffixTree() {
        for (int i = 0; i < (int)allNodes.size(); i++) delete allNodes[i];
        for (int i = 0; i < (int)allEnds.size(); i++) delete allEnds[i];
    }

    bool contains(const string& pat) const {
        Node* cur = root;
        int i = 0;
        int m = (int)pat.size();
        while (i < m) {
            map<char, Node*>::const_iterator it = cur->next.find(pat[i]);
            if (it == cur->next.end()) return false;
            Node* nxt = it->second;
            int len = edgeLength(nxt);
            for (int j = 0; j < len && i < m; j++, i++) {
                if (text[nxt->start + j] != pat[i]) return false;
            }
            cur = nxt;
        }
        return true;
    }
};

int main() {
    SuffixTree st("banana");
    vector<string> queries = {"ban", "ana", "nan", "nana", "apple"};
    for (int i = 0; i < (int)queries.size(); i++) {
        cout << "contains(\"" << queries[i] << "\") = "
             << (st.contains(queries[i]) ? "true" : "false") << endl;
    }
    return 0;
}