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
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nvoid display(int mat[10][10], int r, int c) {\n    for (int i = 0; i < r; i++) {\n        for (int j = 0; j < c; j++) cout << mat[i][j] << \"\\t\";\n        cout << \"\\n\";\n    }\n}\n\nvoid searchMatrix(int mat[10][10], int r, int c, int key) {\n    for (int i = 0; i < r; i++) {\n        for (int j = 0; j < c; j++) {\n            if (mat[i][j] == key) {\n                cout << \"Found \" << key << \" at (\" << i << \", \" << j << \")\\n\";\n                return;\n            }\n        }\n    }\n    cout << key << \" not found\\n\";\n}\n\nvoid updateCell(int mat[10][10], int r, int c, int ri, int ci, int val) {\n    if (ri < 0 || ri >= r || ci < 0 || ci >= c) {\n        cout << \"Invalid cell position\\n\";\n        return;\n    }\n    mat[ri][ci] = val;\n}\n\nvoid deleteCell(int mat[10][10], int r, int c, int ri, int ci) {\n    updateCell(mat, r, c, ri, ci, 0);\n}\n\nvoid printTranspose(int mat[10][10], int r, int c) {\n    for (int j = 0; j < c; j++) {\n        for (int i = 0; i < r; i++) cout << mat[i][j] << \"\\t\";\n        cout << \"\\n\";\n    }\n}\n\nint main() {\n    int r = 2, c = 3;\n    int mat[10][10] = {\n        {10, 20, 30},\n        {40, 50, 60}\n    };\n\n    cout << \"Initial 2x3 Matrix:\\n\";\n    display(mat, r, c);\n\n    cout << \"Read mat[0][2]: \" << mat[0][2] << \"\\n\";\n    searchMatrix(mat, r, c, 40);\n    searchMatrix(mat, r, c, 99);\n\n    updateCell(mat, r, c, 0, 1, 25);\n    cout << \"After update (0,1) to 25:\\n\";\n    display(mat, r, c);\n\n    deleteCell(mat, r, c, 1, 2);\n    cout << \"After delete (1,2) -> set 0:\\n\";\n    display(mat, r, c);\n\n    cout << \"Transpose (3x2):\\n\";\n    printTranspose(mat, r, c);\n\n    return 0;\n}",
    "scratchOutput": "Initial 2x3 Matrix:\n10\t20\t30\t\n40\t50\t60\t\nRead mat[0][2]: 30\nFound 40 at (1, 0)\n99 not found\nAfter update (0,1) to 25:\n10\t25\t30\t\n40\t50\t60\t\nAfter delete (1,2) -> set 0:\n10\t25\t30\t\n40\t50\t0\t\nTranspose (3x2):\n10\t40\t\n25\t50\t\n30\t0\t",
    "codeSections": [
      {
        "title": "Nested-Loop Traversal",
        "explanation": "`display()` visits every cell row by row using an outer loop `i` (rows) and inner loop `j` (columns)."
      },
      {
        "title": "Search & Bounds-Checked Update",
        "explanation": "`searchMatrix()` scans each `(i, j)` pair to locate `key`. `updateCell()` validates row/column indices before modifying `mat[ri][ci]`."
      },
      {
        "title": "Logical Cell Deletion",
        "explanation": "A fixed grid cannot drop a single cell without breaking its shape, so `deleteCell()` clears the cell to `0` by reusing `updateCell()`."
      },
      {
        "title": "Matrix Transpose",
        "explanation": "`printTranspose()` swaps the loop order (columns outside, rows inside) to print the `c x r` transposed view without extra memory."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::vector<std::vector<T>>",
    "stlNote": "C++ has no dedicated `std::matrix` type; `std::vector<std::vector<int>>` is the idiomatic ergonomic representation (supports jagged rows and easy `push_back` of rows). For maximum cache performance in HPC/ML, use a flat `std::vector<int>` indexed via `r * cols + c`.",
    "stlCode": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nvoid printMat(vector<vector<int>> &mat) {\n    for (int i = 0; i < (int)mat.size(); i++) {\n        for (int j = 0; j < (int)mat[i].size(); j++) {\n            cout << mat[i][j] << \"\\t\";\n        }\n        cout << \"\\n\";\n    }\n}\n\nint main() {\n    vector<vector<int>> mat = {\n        {10, 20, 30},\n        {40, 50, 60}\n    };\n\n    cout << \"Initial:\\n\";\n    printMat(mat);\n\n    cout << \"Read mat.at(1).at(0): \" << mat.at(1).at(0) << \"\\n\";\n    mat[0][1] = 25;\n\n    mat.push_back({70, 80, 90});\n    cout << \"After adding row:\\n\";\n    printMat(mat);\n\n    mat.erase(mat.begin() + 1);\n    cout << \"After removing row 1:\\n\";\n    printMat(mat);\n\n    return 0;\n}",
    "stlOutput": "Initial:\n10\t20\t30\t\n40\t50\t60\t\nRead mat.at(1).at(0): 40\nAfter adding row:\n10\t25\t30\t\n40\t50\t60\t\n70\t80\t90\t\nAfter removing row 1:\n10\t25\t30\t\n70\t80\t90\t",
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
    ],
    "codeGuide": {
      "problem": "Implement a 2D integer matrix supporting display, read, search, update, logical cell deletion, and transpose.",
      "approach": [
        "Store the grid in `int mat[10][10]` and track active dimensions `r` and `c`.",
        "Use nested loops over rows and columns for display and search.",
        "Update cells with bounds checking, delete logically by writing `0`, and flip loop order for transpose."
      ],
      "explanation": [
        {
          "line": "int mat[10][10] = {{10,20,30},{40,50,60}};",
          "note": "Declares a 2D array with active size 2 rows by 3 columns."
        },
        {
          "line": "if (mat[i][j] == key)",
          "note": "Checks each row/column cell until key is found."
        },
        {
          "line": "if (ri < 0 || ri >= r || ci < 0 || ci >= c)",
          "note": "Prevents out-of-bounds access on row or column index."
        },
        {
          "line": "updateCell(mat, r, c, ri, ci, 0);",
          "note": "Clears the deleted cell to 0 while keeping matrix shape."
        },
        {
          "line": "for (int j = 0; j < c; j++) for (int i = 0; i < r; i++)",
          "note": "Prints columns as rows to display the transpose."
        }
      ],
      "dryRun": [
        {
          "step": "1. Start",
          "detail": "2x3 matrix: [10,20,30] and [40,50,60]."
        },
        {
          "step": "2. Read & Search",
          "detail": "mat[0][2] = 30; 40 found at (1, 0); 99 not found."
        },
        {
          "step": "3. Update(0, 1, 25)",
          "detail": "Row 0 becomes [10, 25, 30]."
        },
        {
          "step": "4. Delete(1, 2)",
          "detail": "Row 1 becomes [40, 50, 0]."
        },
        {
          "step": "5. Transpose",
          "detail": "Prints 3x2: [10,40], [25,50], [30,0]."
        }
      ],
      "timeComplexity": "Cell read, update, and logical delete are O(1). Display, search, and transpose visit all cells in O(r * c) time with O(1) extra space."
    },
    "stlGuide": {
      "problem": "Represent a resizable 2D matrix using `std::vector<std::vector<int>>` and perform safe access, update, row insertion, and row deletion.",
      "approach": [
        "Initialize a vector of vectors with `{{10,20,30},{40,50,60}}`.",
        "Use `.at(r).at(c)` for bounds-checked read and `mat[r][c]` for update.",
        "Add a row with `push_back()` and remove a row with `erase()`."
      ],
      "explanation": [
        {
          "line": "vector<vector<int>> mat = { ... };",
          "note": "Creates a dynamic 2D grid where each row is a vector."
        },
        {
          "line": "mat.at(1).at(0)",
          "note": "Bounds-checked element read at row 1, col 0."
        },
        {
          "line": "mat.push_back({70, 80, 90});",
          "note": "Appends a whole new row dynamically."
        },
        {
          "line": "mat.erase(mat.begin() + 1);",
          "note": "Deletes row 1 and shifts later rows up."
        }
      ],
      "dryRun": [
        {
          "step": "1. Init",
          "detail": "2 rows: [10,20,30], [40,50,60]."
        },
        {
          "step": "2. Read & Update",
          "detail": "mat.at(1).at(0) is 40; mat[0][1] becomes 25."
        },
        {
          "step": "3. Add Row",
          "detail": "Appends [70,80,90] -> 3 rows total."
        },
        {
          "step": "4. Erase Row 1",
          "detail": "Removes [40,50,60] -> [10,25,30], [70,80,90]."
        }
      ],
      "timeComplexity": "Element access/update is O(1). `push_back` of a row is amortized O(c) (copying the new row), and `erase` of a row is O(r) to shift row handles. Space is O(r * c)."
    }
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
