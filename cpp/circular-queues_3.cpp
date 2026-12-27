#include <algorithm>
#include <iostream>
using namespace std;

struct Task {
    const char* name;
    int rem;
};

int main() {
    const int CAP = 8;
    Task ring[CAP];
    int head = 0, tail = 0, cnt = 0;
    auto push = [&](Task t) { ring[tail] = t; tail = (tail + 1) % CAP; ++cnt; };
    auto pop = [&]() { Task t = ring[head]; head = (head + 1) % CAP; --cnt; return t; };

    push({"P1", 5});
    push({"P2", 3});
    push({"P3", 6});

    int quantum = 2, time = 0;
    while (cnt > 0) {
        Task t = pop();
        int run = min(quantum, t.rem);
        t.rem -= run;
        time += run;
        cout << t.name << " ran " << run << "s (t=" << time << ")";
        if (t.rem > 0) {
            push(t);
            cout << ", rem=" << t.rem << "\n";
        } else {
            cout << " [done]\n";
        }
    }
    return 0;
}