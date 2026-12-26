window.DSA_REGISTER_DS({
  "id": "matrices",
  "num": 4,
  "category": "A",
  "title": "2D Arrays & Matrices",
  "shortDesc": "A rectangular grid of homogeneous elements addressed by `(row, col)` and flattened into contiguous memory.",
  "parentRelationship": "Two-dimensional extension of Arrays (#1). In C/C++, static 2D arrays are laid out as a single contiguous row-major array; Graph Adjacency Matrices (#41) and DP grids build directly on top of this structure.",
  "tags": [
    "Linear-Backed",
    "2D Grid",
    "Row-Major",
    "Random Access",
    "Cache-Aware"
  ],
  "intro": {
    "what": "A 2D array (or matrix) organizes elements into `R` rows and `C` columns so each cell is identified by a coordinate pair `(r, c)`. Under the hood, hardware memory is 1D, so matrices are linearized using **row-major** (C/C++) or **column-major** (Fortran/MATLAB) order.",
    "purpose": "To model tables, grids, images, coordinate maps, linear algebra matrices, and two-parameter dynamic programming states naturally.",
    "whyDeveloped": "Expressing tabular or spatial data as flat index math everywhere is error-prone. Two-dimensional indexing lets programmers express grid logic clearly while retaining contiguous `O(1)` address math.",
    "problemSolved": "Maps two-dimensional coordinates `(r, c)` cleanly into flat memory with `O(1)` lookup and predictable cache behavior during row-wise traversal.",
    "whereUsed": [
      "Grayscale/RGBA images, convolution kernels, and computer vision filters",
      "Linear algebra, 3D transformation matrices, and neural network weight layers",
      "Board games (chess, tic-tac-toe), pathfinding grids, and tilemaps",
      "Spreadsheet engines, adjacency matrices, and 2D dynamic programming tables"
    ],
    "whenToUse": [
      "Data is inherently rectangular with fixed or known `(rows, cols)` dimensions",
      "Fast `O(1)` lookup by `(row, col)` coordinate is required",
      "Dense storage is acceptable (most cells hold meaningful values)"
    ],
    "whenToAvoid": [
      "The matrix is **sparse** (e.g., 10,000 × 10,000 with mostly zeros) — use CSR/COO or hash maps instead",
      "Rows frequently have vastly different lengths (jagged arrays) or rows are constantly inserted/deleted"
    ]
  },
  "internalWorking": {
    "overview": "A matrix with `R` rows and `C` columns occupies `R * C` contiguous slots. Using row-major order, row 0 sits first, followed immediately by row 1, row 2, and so on.",
    "memoryLayout": "Flat 1D buffer preferred over `int**` array-of-pointers: a single `new int[R * C]` guarantees 100% contiguous RAM, zero pointer-table overhead, and a single `delete[]`. Compare with `vector<vector<int>>`, which allocates `R` separate row buffers on the heap.",
    "organization": "Indexed by `0 <= r < R` and `0 <= c < C`. Row-major index mapping: `flat_index(r, c) = r * C + c`.",
    "accessMechanism": "`address(M[r][c]) = base + (r * C + c) * sizeof(T)`. Traversing **row by row** (`for r, for c`) hits sequential memory (cache hits); traversing **column by column** (`for c, for r`) jumps by stride `C * sizeof(T)` (cache misses on large matrices).",
    "properties": [
      "Strictly `O(1)` access to any cell `(r, c)`",
      "Row-major traversal in C/C++ is significantly faster than column-major traversal due to CPU cache lines",
      "Total storage is always `R * C * sizeof(T)` even if most cells are zero",
      "Square transpose swaps `M[r][c]` with `M[c][r]` in place in `O(n²)`"
    ],
    "allocation": "Can be static stack (`int grid[3][4]`), single contiguous heap buffer (`new int[R * C]`), or nested dynamic vector (`std::vector<std::vector<int>>`).",
    "pointersRefs": "With a flat buffer `int* data`, helper `data[r * cols + c]` computes the cell address directly without double indirection.",
    "diagram": "Logical 2x3 Matrix (R=2, C=3):          Row-Major Memory (flat index = r*C + c):\n\n       c=0   c=1   c=2                  idx:  [ 0 ][ 1 ][ 2 ][ 3 ][ 4 ][ 5 ]\nr=0: [  10 |  20 |  30 ]                val:  | 10|| 20|| 30|| 40|| 50||  0|\nr=1: [  40 |  50 |   0 ]                (r,c):(0,0)(0,1)(0,2)(1,0)(1,1)(1,2)\n                                              ^--- row 0 ---^ ^--- row 1 ---^"
  },
  "crud": {
    "create": {
      "summary": "Allocate `rows * cols` contiguous elements initialized to a default value (commonly `0`).",
      "details": [
        "Validate `rows > 0 && cols > 0` before allocating.",
        "Value-initialization (`new int[rows * cols]()`) clears every cell to `0` in `O(R * C)`."
      ]
    },
    "read": {
      "summary": "Read cell `(r, c)` in `O(1)`, or search the grid row-major in `O(R * C)`.",
      "details": [
        "Validate `r < rows && c < cols` to prevent silent cross-row corruption.",
        "If rows and columns are both sorted, staircase search runs in `O(R + C)` instead of `O(R * C)`."
      ]
    },
    "update": {
      "summary": "Overwrite cell `(r, c)` in `O(1)` or search-and-replace a value in `O(R * C)`.",
      "details": [
        "Updating a cell in place never reallocates memory or alters grid dimensions."
      ]
    },
    "deleteOp": {
      "summary": "Deleting a cell resets it to a sentinel (`0` / empty) in `O(1)` because rectangular dimensions stay intact.",
      "details": [
        "Removing an entire row or column requires allocating/shifting `O(R * C)` elements.",
        "For logical deletion without changing shape, resetting the cell to `0` (or a separate occupied mask) preserves coordinates."
      ]
    },
    "dryRun": [
      {
        "step": "1. Create empty",
        "operation": "Matrix m(2, 3)",
        "state": "[[0,0,0],[0,0,0]]"
      },
      {
        "step": "2. Insert 10, 20, 30, 40, 50",
        "operation": "insert row-major",
        "state": "[[10,20,30],[40,50,0]]"
      },
      {
        "step": "3. Read & search",
        "operation": "read(0,2), search(40)",
        "state": "m[0][2]=30, found 40 at (1,0)"
      },
      {
        "step": "4. Update 30 to 35",
        "operation": "updateValue(30, 35)",
        "state": "[[10,20,35],[40,50,0]]"
      },
      {
        "step": "5. Delete 20",
        "operation": "deleteElement(20)",
        "state": "reset cell (0,1)->0 -> [[10,0,35],[40,50,0]]"
      },
      {
        "step": "6. Display final",
        "operation": "display()",
        "state": "row0:[10,0,35], row1:[40,50,0]"
      }
    ],
    "specialCases": {
      "summary": "2D arrays trade wasted space on sparse grids and expensive structural resizing for `O(1)` coordinate access.",
      "limitations": [
        {
          "title": "Sparse Matrix Memory Waste",
          "explanation": "A `10000 x 10000` matrix of `int` uses ~400 MB even if only 500 entries are non-zero.",
          "workaround": "Switch to Sparse formats (COO, CSR, CSC) or an adjacency list / hash map keyed by `(r, c)`.",
          "complexity": "O(R * C) space"
        },
        {
          "title": "Cache-Unfriendly Column Traversal",
          "explanation": "Iterating column-by-column in row-major C++ jumps across `C` elements per step, triggering frequent cache misses.",
          "workaround": "Loop with row index on the outside (`for r, for c`), or block/tile algorithms like matrix multiplication.",
          "complexity": "Hardware factor"
        },
        {
          "title": "Expensive Row/Column Deletion",
          "explanation": "Removing a structural row or column requires shifting or rebuilding the buffer to stay rectangular.",
          "workaround": "Use logical deletion (reset to sentinel / boolean mask) when coordinates must remain fixed.",
          "complexity": "O(R * C)"
        },
        {
          "title": "Silent Cross-Row Overflow",
          "explanation": "In flat/C 2D arrays, `m[0][cols]` silently accesses `m[1][0]` with no compiler error.",
          "workaround": "Always validate both `r < rows` and `c < cols` explicitly inside accessors.",
          "complexity": "O(1) check"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <cstddef>\n#include <iomanip>\n#include <iostream>\n#include <stdexcept>\n#include <utility>\n\n// Contiguous row-major 2D Matrix owning a single flat heap buffer.\nclass Matrix {\nprivate:\n    int* data;\n    std::size_t rows;\n    std::size_t cols;\n\n    std::size_t index(std::size_t r, std::size_t c) const {\n        if (r >= rows || c >= cols) {\n            throw std::out_of_range(\"Matrix coordinate out of bounds\");\n        }\n        return r * cols + c;\n    }\n\npublic:\n    Matrix(std::size_t r, std::size_t c, int initVal = 0)\n        : data(nullptr), rows(r), cols(c) {\n        if (rows == 0 || cols == 0) {\n            throw std::invalid_argument(\"Matrix dimensions must be positive\");\n        }\n        std::size_t total = rows * cols;\n        data = new int[total];\n        for (std::size_t i = 0; i < total; ++i) {\n            data[i] = initVal;\n        }\n    }\n\n    Matrix(const Matrix& other)\n        : data(new int[other.rows * other.cols]),\n          rows(other.rows),\n          cols(other.cols) {\n        std::size_t total = rows * cols;\n        for (std::size_t i = 0; i < total; ++i) {\n            data[i] = other.data[i];\n        }\n    }\n\n    Matrix& operator=(const Matrix& other) {\n        if (this == &other) {\n            return *this;\n        }\n        std::size_t total = other.rows * other.cols;\n        int* next = new int[total];\n        for (std::size_t i = 0; i < total; ++i) {\n            next[i] = other.data[i];\n        }\n        delete[] data;\n        data = next;\n        rows = other.rows;\n        cols = other.cols;\n        return *this;\n    }\n\n    ~Matrix() {\n        delete[] data;\n    }\n\n    // CREATE / bulk fill from flat row-major array\n    void create(const int* values, std::size_t count) {\n        std::size_t total = rows * cols;\n        if (count > total) {\n            throw std::overflow_error(\"Input exceeds matrix capacity\");\n        }\n        for (std::size_t i = 0; i < total; ++i) {\n            data[i] = (i < count) ? values[i] : 0;\n        }\n    }\n\n    // INSERT value at (r, c)\n    void insert(std::size_t r, std::size_t c, int value) {\n        data[index(r, c)] = value;\n    }\n\n    // READ cell (r, c)\n    int read(std::size_t r, std::size_t c) const {\n        return data[index(r, c)];\n    }\n\n    // SEARCH value in row-major order, returns (row, col) or (-1, -1)\n    std::pair<int, int> search(int target) const {\n        for (std::size_t r = 0; r < rows; ++r) {\n            for (std::size_t c = 0; c < cols; ++c) {\n                if (data[r * cols + c] == target) {\n                    return std::make_pair(static_cast<int>(r), static_cast<int>(c));\n                }\n            }\n        }\n        return std::make_pair(-1, -1);\n    }\n\n    // UPDATE cell (r, c)\n    void update(std::size_t r, std::size_t c, int newValue) {\n        data[index(r, c)] = newValue;\n    }\n\n    // UPDATE first occurrence of oldValue\n    bool updateValue(int oldValue, int newValue) {\n        std::pair<int, int> pos = search(oldValue);\n        if (pos.first == -1) {\n            return false;\n        }\n        update(static_cast<std::size_t>(pos.first),\n               static_cast<std::size_t>(pos.second), newValue);\n        return true;\n    }\n\n    // DELETE first occurrence by resetting cell to empty sentinel (0)\n    bool deleteElement(int target) {\n        std::pair<int, int> pos = search(target);\n        if (pos.first == -1) {\n            return false;\n        }\n        update(static_cast<std::size_t>(pos.first),\n               static_cast<std::size_t>(pos.second), 0);\n        return true;\n    }\n\n    void display(const char* label = \"Matrix\") const {\n        std::cout << label << \" (\" << rows << \"x\" << cols << \"):\\n\";\n        for (std::size_t r = 0; r < rows; ++r) {\n            std::cout << \"  [\";\n            for (std::size_t c = 0; c < cols; ++c) {\n                if (c > 0) std::cout << \", \";\n                std::cout << std::setw(2) << data[r * cols + c];\n            }\n            std::cout << \"]\\n\";\n        }\n    }\n};\n\nint main() {\n    Matrix m(2, 3);\n    m.display(\"Initial\");\n\n    m.insert(0, 0, 10);\n    m.insert(0, 1, 20);\n    m.insert(0, 2, 30);\n    m.insert(1, 0, 40);\n    m.insert(1, 1, 50);\n    m.display(\"After Insert\");\n\n    std::cout << \"Read (0, 2): \" << m.read(0, 2) << \"\\n\";\n    std::pair<int, int> pos = m.search(40);\n    std::cout << \"Search 40: (\" << pos.first << \", \" << pos.second << \")\\n\";\n\n    m.updateValue(30, 35);\n    m.display(\"After Update 30->35\");\n\n    m.deleteElement(20);\n    m.display(\"Final\");\n    return 0;\n}\n",
    "scratchOutput": "Initial (2x3):\n  [ 0,  0,  0]\n  [ 0,  0,  0]\nAfter Insert (2x3):\n  [10, 20, 30]\n  [40, 50,  0]\nRead (0, 2): 30\nSearch 40: (1, 0)\nAfter Update 30->35 (2x3):\n  [10, 20, 35]\n  [40, 50,  0]\nFinal (2x3):\n  [10,  0, 35]\n  [40, 50,  0]",
    "codeSections": [
      {
        "title": "Single Flat Allocation",
        "explanation": "Stores `rows * cols` ints in one `new int[]` block rather than `int**`, eliminating double indirection and improving CPU cache locality."
      },
      {
        "title": "Row-Major Mapping & Validation",
        "explanation": "`index(r, c)` validates both dimensions before computing `r * cols + c`, preventing silent cross-row indexing."
      },
      {
        "title": "Logical Cell Deletion",
        "explanation": "Matrices stay rectangular, so `deleteElement(target)` resets the matched cell to sentinel `0` in `O(1)` after finding it."
      },
      {
        "title": "Deep Copy Safety",
        "explanation": "Rule of Three copy constructor, copy assignment, and destructor manage the single flat buffer with zero leaks."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::vector<std::vector<T>>",
    "stlNote": "C++ has no dedicated `std::matrix` type; `std::vector<std::vector<int>>` is the idiomatic ergonomic representation (supports jagged rows and easy `push_back` of rows). For maximum cache performance in HPC/ML, use a flat `std::vector<int>` indexed via `r * cols + c`.",
    "stlCode": "#include <iomanip>\n#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<std::vector<int>> mat(2, std::vector<int>(3, 0));\n\n    // Insert values\n    mat[0][0] = 10;\n    mat[0][1] = 20;\n    mat[0][2] = 30;\n    mat[1][0] = 40;\n    mat[1][1] = 50;\n\n    auto display = [&](const char* label) {\n        std::cout << label << \":\\n\";\n        for (std::size_t r = 0; r < mat.size(); ++r) {\n            std::cout << \"  [\";\n            for (std::size_t c = 0; c < mat[r].size(); ++c) {\n                if (c > 0) std::cout << \", \";\n                std::cout << std::setw(2) << mat[r][c];\n            }\n            std::cout << \"]\\n\";\n        }\n    };\n\n    display(\"After Insert\");\n\n    // Read & Search\n    std::cout << \"Read (0, 2): \" << mat.at(0).at(2) << \"\\n\";\n    for (std::size_t r = 0; r < mat.size(); ++r) {\n        for (std::size_t c = 0; c < mat[r].size(); ++c) {\n            if (mat[r][c] == 40) {\n                std::cout << \"Search 40: (\" << r << \", \" << c << \")\\n\";\n            }\n        }\n    }\n\n    // Update 30 -> 35\n    for (auto& row : mat) {\n        for (int& cell : row) {\n            if (cell == 30) {\n                cell = 35;\n            }\n        }\n    }\n    display(\"After Update 30->35\");\n\n    // Logical delete 20 -> reset to 0\n    for (auto& row : mat) {\n        for (int& cell : row) {\n            if (cell == 20) {\n                cell = 0;\n            }\n        }\n    }\n    display(\"Final\");\n\n    return 0;\n}\n",
    "stlOutput": "After Insert:\n  [10, 20, 30]\n  [40, 50,  0]\nRead (0, 2): 30\nSearch 40: (1, 0)\nAfter Update 30->35:\n  [10, 20, 35]\n  [40, 50,  0]\nFinal:\n  [10,  0, 35]\n  [40, 50,  0]",
    "stlHighlights": [
      {
        "aspect": "Declaration",
        "detail": "`std::vector<std::vector<int>> mat(R, std::vector<int>(C, 0));` allocates `R` rows of length `C`."
      },
      {
        "aspect": "Memory Trade-off",
        "detail": "Each row is a separate heap allocation; use flat `std::vector<int>(R * C)` for tight cache locality."
      },
      {
        "aspect": "Bounds Checking",
        "detail": "`mat.at(r).at(c)` throws `std::out_of_range` if either index is invalid."
      },
      {
        "aspect": "Row Insertion/Deletion",
        "detail": "Easier than flat buffers: `mat.push_back(row)` adds a row and `mat.erase(mat.begin() + r)` removes one."
      },
      {
        "aspect": "Compile-Time Alt",
        "detail": "`std::array<std::array<int, C>, R>` lives inline on the stack with zero heap allocations."
      }
    ]
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(R*C)",
        "avg": "O(R*C)",
        "worst": "O(R*C)",
        "space": "O(R*C)",
        "why": "Allocates and initializes all `R * C` cells."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(R*C)",
        "space": "O(1)",
        "why": "Writing to cell `(r, c)` is `O(1)`. Inserting an entire new row/column requires `O(R*C)`."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(R*C)",
        "worst": "O(R*C)",
        "space": "O(1)",
        "why": "Unsorted scan inspects every cell (`O(R+C)` with staircase search if row+col sorted)."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Flat row-major calculation `base + (r * C + c) * sizeof(T)`."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(R*C)",
        "space": "O(1)",
        "why": "Updating by `(r, c)` is `O(1)`; updating by value must search first."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(R*C)",
        "space": "O(1)",
        "why": "Clearing cell `(r, c)` to sentinel is `O(1)`; removing a full row/column is `O(R*C)`."
      },
      {
        "op": "Traversal",
        "best": "O(R*C)",
        "avg": "O(R*C)",
        "worst": "O(R*C)",
        "space": "O(1)",
        "why": "Visits every cell; row-major iteration maximizes CPU cache hits."
      }
    ],
    "note": "Here `R` is the number of rows and `C` is the number of columns. Standard matrix multiplication of `(R x K)` by `(K x C)` takes `O(R * K * C)`."
  },
  "practicalUses": {
    "realWorld": [
      "Digital image processing (filters, edge detection, blur kernels)",
      "Physics simulations, finite-element grids, and weather modeling",
      "3D graphics transform matrices and machine learning tensors"
    ],
    "programming": [
      "2D dynamic programming tables (`dp[i][j]`)",
      "Dense graph adjacency matrices and Floyd-Warshall distance tables"
    ],
    "competitive": [
      "Grid BFS/DFS flood fill (Number of Islands, Shortest Path in Maze)",
      "2D prefix sums for `O(1)` sub-rectangle sum queries",
      "Matrix exponentiation for `O(k³ log n)` linear recurrences"
    ],
    "interviews": [
      "Rotate Image 90° in-place (transpose + reverse rows)",
      "Spiral Matrix traversal and Set Matrix Zeroes (`O(1)` extra space)",
      "Search a 2D Matrix II (staircase search in `O(R + C)`)"
    ],
    "algorithms": [
      "BFS / DFS on Grids",
      "Floyd-Warshall All-Pairs Shortest Path",
      "Matrix Exponentiation",
      "Strassen's Matrix Multiplication"
    ],
    "problems": [
      "Rotate Image",
      "Spiral Matrix",
      "Set Matrix Zeroes",
      "Search a 2D Matrix II"
    ]
  }
});
