#include <algorithm>
#include <iostream>
#include <map>
#include <string>
#include <vector>

class SuffixTree {
private:
    struct Node {
        int start;
        int endVal;     // valid when isLeaf == false
        bool isLeaf;    // when true, effective end is outer `leafEnd`
        int leafCount;  // number of real-suffix leaves in subtree
        Node* suffixLink;
        std::map<char, Node*> next;

        Node(int s, int e, bool leaf, Node* link = nullptr)
            : start(s), endVal(e), isLeaf(leaf), leafCount(0), suffixLink(link) {}
    };

    std::string rawText;
    std::string text; // rawText + sentinel '$'
    Node* root;
    Node* activeNode;
    Node* lastNewNode;
    int activeEdge;
    int activeLength;
    int remaining;
    int leafEnd;

    void destroy(Node* node) {
        if (!node) return;
        for (auto it = node->next.begin(); it != node->next.end(); ++it) {
            destroy(it->second);
        }
        delete node;
    }

    int edgeLength(const Node* node) const {
        if (node == root) return 0;
        int e = node->isLeaf ? leafEnd : node->endVal;
        return e - node->start + 1;
    }

    bool walkDown(Node* curNode) {
        int len = edgeLength(curNode);
        if (activeLength >= len) {
            activeEdge += len;
            activeLength -= len;
            activeNode = curNode;
            return true;
        }
        return false;
    }

    // Ukkonen's phase `pos` (amortized O(1) per character -> O(n) total)
    void extend(int pos) {
        leafEnd = pos;
        ++remaining;
        lastNewNode = nullptr;

        while (remaining > 0) {
            if (activeLength == 0) {
                activeEdge = pos;
            }
            char ch = text[activeEdge];
            auto it = activeNode->next.find(ch);

            if (it == activeNode->next.end()) {
                // Rule 2: create a new leaf directly under activeNode
                activeNode->next[ch] = new Node(pos, -1, true, root);
                if (lastNewNode) {
                    lastNewNode->suffixLink = activeNode;
                    lastNewNode = nullptr;
                }
            } else {
                Node* nextNode = it->second;
                if (walkDown(nextNode)) {
                    continue;
                }
                // Rule 3: character already exists on the edge (showstopper)
                if (text[nextNode->start + activeLength] == text[pos]) {
                    if (lastNewNode && activeNode != root) {
                        lastNewNode->suffixLink = activeNode;
                        lastNewNode = nullptr;
                    }
                    ++activeLength;
                    break;
                }
                // Rule 2: split edge and attach a new internal node + new leaf
                Node* split = new Node(nextNode->start, nextNode->start + activeLength - 1, false, root);
                activeNode->next[ch] = split;

                split->next[text[pos]] = new Node(pos, -1, true, root);
                nextNode->start += activeLength;
                split->next[text[nextNode->start]] = nextNode;

                if (lastNewNode) {
                    lastNewNode->suffixLink = split;
                }
                lastNewNode = split;
            }

            --remaining;
            if (activeNode == root && activeLength > 0) {
                --activeLength;
                activeEdge = pos - remaining + 1;
            } else if (activeNode != root) {
                activeNode = activeNode->suffixLink;
            }
        }
    }

    int computeLeafCounts(Node* node) {
        if (node->isLeaf) {
            node->leafCount = 1;
            return 1;
        }
        int sum = 0;
        for (auto it = node->next.begin(); it != node->next.end(); ++it) {
            sum += computeLeafCounts(it->second);
        }
        node->leafCount = sum;
        return sum;
    }

    Node* matchPattern(const std::string& pattern) const {
        if (pattern.empty()) return root;
        Node* cur = root;
        size_t p = 0;
        while (p < pattern.size()) {
            auto it = cur->next.find(pattern[p]);
            if (it == cur->next.end()) return nullptr;
            Node* child = it->second;
            int e = child->isLeaf ? leafEnd : child->endVal;
            int len = e - child->start + 1;
            for (int k = 0; k < len && p < pattern.size(); ++k, ++p) {
                if (text[child->start + k] != pattern[p]) {
                    return nullptr;
                }
            }
            cur = child;
        }
        return cur;
    }

    void printEdgesHelper(Node* node, int depth) const {
        for (auto it = node->next.begin(); it != node->next.end(); ++it) {
            Node* child = it->second;
            int e = child->isLeaf ? leafEnd : child->endVal;
            std::string label = text.substr(child->start, e - child->start + 1);
            std::cout << std::string(depth * 2, ' ')
                      << "|-- \"" << label << "\"";
            if (child->isLeaf) {
                std::cout << " (leaf)";
            } else {
                std::cout << " (occ=" << child->leafCount << ")";
            }
            std::cout << "\n";
            printEdgesHelper(child, depth + 1);
        }
    }

    void rebuild() {
        destroy(root);
        root = new Node(-1, -1, false, nullptr);
        root->suffixLink = root;
        activeNode = root;
        lastNewNode = nullptr;
        activeEdge = -1;
        activeLength = 0;
        remaining = 0;
        leafEnd = -1;

        text = rawText + "$"; // unique sentinel guarantees explicit leaf per suffix
        for (int i = 0; i < static_cast<int>(text.size()); ++i) {
            extend(i);
        }
        computeLeafCounts(root);
    }

public:
    SuffixTree() : root(nullptr), activeNode(nullptr), lastNewNode(nullptr),
                   activeEdge(-1), activeLength(0), remaining(0), leafEnd(-1) {
        rebuild();
    }

    explicit SuffixTree(const std::string& s)
        : rawText(s), root(nullptr), activeNode(nullptr), lastNewNode(nullptr),
          activeEdge(-1), activeLength(0), remaining(0), leafEnd(-1) {
        rebuild();
    }

    ~SuffixTree() {
        destroy(root);
    }

    SuffixTree(const SuffixTree&) = delete;
    SuffixTree& operator=(const SuffixTree&) = delete;

    // CREATE / REBUILD in O(n)
    void build(const std::string& s) {
        rawText = s;
        rebuild();
    }

    // READ: substring existence in O(|P|)
    bool contains(const std::string& pattern) const {
        return matchPattern(pattern) != nullptr;
    }

    // READ: exact occurrence count in O(|P|)
    int countOccurrences(const std::string& pattern) const {
        if (pattern.empty()) return 0;
        Node* node = matchPattern(pattern);
        return node ? node->leafCount : 0;
    }

    // UPDATE: replace first occurrence and rebuild in O(n)
    bool replaceFirst(const std::string& oldSub, const std::string& newSub) {
        size_t pos = rawText.find(oldSub);
        if (pos == std::string::npos) return false;
        rawText.replace(pos, oldSub.size(), newSub);
        rebuild();
        return true;
    }

    // DELETE: remove first occurrence and rebuild in O(n)
    bool deleteFirst(const std::string& sub) {
        size_t pos = rawText.find(sub);
        if (pos == std::string::npos) return false;
        rawText.erase(pos, sub.size());
        rebuild();
        return true;
    }

    void displayEdges() const {
        std::cout << "SuffixTree(\"" << rawText << "$\"):\n";
        printEdgesHelper(root, 0);
    }
};

int main() {
    SuffixTree st("banana");
    st.displayEdges();

    std::cout << "contains(\"nan\"): " << (st.contains("nan") ? "yes" : "no") << "\n";
    std::cout << "contains(\"xyz\"): " << (st.contains("xyz") ? "yes" : "no") << "\n";
    std::cout << "countOccurrences(\"ana\"): " << st.countOccurrences("ana") << "\n";
    std::cout << "countOccurrences(\"a\"): " << st.countOccurrences("a") << "\n";
    std::cout << "countOccurrences(\"na\"): " << st.countOccurrences("na") << "\n";

    // Update: "banana" -> "bonana"
    st.replaceFirst("ana", "ona");
    std::cout << "\nAfter replaceFirst(\"ana\", \"ona\"):\n";
    std::cout << "contains(\"bona\"): " << (st.contains("bona") ? "yes" : "no") << "\n";
    std::cout << "contains(\"bon\"): " << (st.contains("bon") ? "yes" : "no") << "\n";
    std::cout << "countOccurrences(\"a\"): " << st.countOccurrences("a") << "\n";

    // Delete: "bonana" -> "bona"
    st.deleteFirst("na");
    std::cout << "\nAfter deleteFirst(\"na\"):\n";
    st.displayEdges();

    return 0;
}
