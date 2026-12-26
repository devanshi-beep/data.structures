#include <iostream>
#include <queue>
#include <list>
#include <deque>
#include <vector>

int main() {
    // Declaration and initialization
    std::queue<int> q;
    std::queue<int, std::list<int>> listQueue;
    std::deque<int> init = {1, 2};
    std::queue<int> fromDeque(init);
    std::cout << "fromDeque front=" << fromDeque.front() << ", back=" << fromDeque.back() << "\n";

    // CREATE (enqueue)
    q.push(10);
    q.push(20);
    q.emplace(30);
    listQueue.push(99);
    std::cout << "After create: size=" << q.size() << ", front=" << q.front()
              << ", back=" << q.back() << "\n";

    // READ & SEARCH (non-destructive copy)
    int target = 20;
    bool found = false;
    std::queue<int> tmp = q;
    while (!tmp.empty()) {
        if (tmp.front() == target) { found = true; break; }
        tmp.pop();
    }
    std::cout << "Search " << target << ": " << (found ? "found" : "not found") << "\n";

    // UPDATE ends
    q.front() = 15;
    q.back() = 35;
    std::cout << "After update: front=" << q.front() << ", back=" << q.back() << "\n";

    // DELETE (dequeue): pop() returns void
    int served = q.front();
    q.pop();
    std::cout << "Dequeued " << served << ", new front=" << q.front() << "\n";

    // TRAVERSAL (destructive drain in FIFO order)
    std::cout << "Drain remaining (FIFO): ";
    while (!q.empty()) {
        std::cout << q.front() << " ";
        q.pop();
    }
    std::cout << "(empty=" << (q.empty() ? "true" : "false") << ")\n";

    // Classic interview demo: BFS on unweighted graph
    std::vector<std::vector<int>> adj = {
        {1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}
    };
    std::vector<int> dist(adj.size(), -1);
    std::queue<int> bfs;
    dist[0] = 0;
    bfs.push(0);
    while (!bfs.empty()) {
        int u = bfs.front();
        bfs.pop();
        for (int v : adj[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                bfs.push(v);
            }
        }
    }
    std::cout << "BFS distances from 0: ";
    for (int d : dist) std::cout << d << " ";
    std::cout << "\n";

    return 0;
}
