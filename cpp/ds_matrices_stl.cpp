#include <iomanip>
#include <iostream>
#include <vector>

int main() {
    std::vector<std::vector<int>> mat(2, std::vector<int>(3, 0));

    // Insert values
    mat[0][0] = 10;
    mat[0][1] = 20;
    mat[0][2] = 30;
    mat[1][0] = 40;
    mat[1][1] = 50;

    auto display = [&](const char* label) {
        std::cout << label << ":\n";
        for (std::size_t r = 0; r < mat.size(); ++r) {
            std::cout << "  [";
            for (std::size_t c = 0; c < mat[r].size(); ++c) {
                if (c > 0) std::cout << ", ";
                std::cout << std::setw(2) << mat[r][c];
            }
            std::cout << "]\n";
        }
    };

    display("After Insert");

    // Read & Search
    std::cout << "Read (0, 2): " << mat.at(0).at(2) << "\n";
    for (std::size_t r = 0; r < mat.size(); ++r) {
        for (std::size_t c = 0; c < mat[r].size(); ++c) {
            if (mat[r][c] == 40) {
                std::cout << "Search 40: (" << r << ", " << c << ")\n";
            }
        }
    }

    // Update 30 -> 35
    for (auto& row : mat) {
        for (int& cell : row) {
            if (cell == 30) {
                cell = 35;
            }
        }
    }
    display("After Update 30->35");

    // Logical delete 20 -> reset to 0
    for (auto& row : mat) {
        for (int& cell : row) {
            if (cell == 20) {
                cell = 0;
            }
        }
    }
    display("Final");

    return 0;
}
