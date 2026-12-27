window.DSA_REGISTER_DS({
  "id": "matrices",
  "num": 4,
  "category": "A",
  "title": "2D Arrays & Matrices",
  "shortDesc": "A grid of elements organized in rows and columns supporting O(1) coordinate access.",
  "intro": {
    "what": "A 2D array (or matrix) arranges elements in a rectangular grid of rows and columns. Each element is addressed by a pair of indices: (row, col).",
    "howItWorks": "In C++, a true 2D array is laid out linearly in row-major order, meaning row 0 sits contiguously followed by row 1, row 2, and so on. The address of (r, c) is base + (r * cols + c) * elementSize.",
    "characteristics": [
      "O(1) access to any cell given (row, col)",
      "Row-by-row traversal is faster than column-by-column due to cache locality",
      "Stores r * c elements in a rectangular structure",
      "Can also be built with vector<vector<int>> for dynamic dimensions"
    ],
    "whenUsed": "Use matrices to model grids, game boards, images, adjacency matrices for graphs, DP tables, and linear algebra transformations."
  },
  "algorithms": [
    {
      "name": "Matrix Transpose",
      "explanation": "Creates a new matrix with swapped dimensions where every element at (r, c) moves to position (c, r).",
      "pseudocode": "create result of size cols x rows\nfor r = 0 to rows - 1:\n    for c = 0 to cols - 1:\n        result[c][r] = matrix[r][c]\nreturn result",
      "timeComplexity": "O(r * c)",
      "spaceComplexity": "O(r * c)"
    },
    {
      "name": "Spiral Traversal",
      "explanation": "Walks the outer border of the matrix clockwise using top, bottom, left, and right boundaries, shrinking each boundary inward after traversing its side.",
      "pseudocode": "top = 0, bottom = rows - 1, left = 0, right = cols - 1\nwhile top <= bottom and left <= right:\n    traverse top row left->right; top += 1\n    traverse right col top->bottom; right -= 1\n    if top <= bottom: traverse bottom row right->left; bottom -= 1\n    if left <= right: traverse left col bottom->top; left += 1",
      "timeComplexity": "O(r * c)",
      "spaceComplexity": "O(1)"
    },
    {
      "name": "Matrix Multiplication",
      "explanation": "Computes each cell (i, j) of the product matrix as the dot product of row i from matrix A and column j from matrix B.",
      "pseudocode": "create C of size r1 x c2 filled with 0\nfor i = 0 to r1 - 1:\n    for j = 0 to c2 - 1:\n        for k = 0 to c1 - 1:\n            C[i][j] += A[i][k] * B[k][j]\nreturn C",
      "timeComplexity": "O(r1 * c2 * c1)",
      "spaceComplexity": "O(r1 * c2)"
    }
  ],
  "implementations": [
    {
      "name": "Matrix Transpose",
      "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nvector<vector<int>> transpose(const vector<vector<int>>& mat) {\n    int rows = static_cast<int>(mat.size());\n    int cols = static_cast<int>(mat[0].size());\n    vector<vector<int>> res(cols, vector<int>(rows, 0));\n\n    for (int r = 0; r < rows; r++) {\n        for (int c = 0; c < cols; c++) {\n            res[c][r] = mat[r][c];\n        }\n    }\n    return res;\n}\n\nvoid printMatrix(const vector<vector<int>>& mat) {\n    for (int r = 0; r < static_cast<int>(mat.size()); r++) {\n        for (int c = 0; c < static_cast<int>(mat[r].size()); c++) {\n            cout << mat[r][c] << (c + 1 < static_cast<int>(mat[r].size()) ? \" \" : \"\");\n        }\n        cout << endl;\n    }\n}\n\nint main() {\n    vector<vector<int>> mat = {{1, 2, 3}, {4, 5, 6}};\n    cout << \"Original:\" << endl;\n    printMatrix(mat);\n    cout << \"Transposed:\" << endl;\n    printMatrix(transpose(mat));\n    return 0;\n}",
      "output": "Original:\n1 2 3\n4 5 6\nTransposed:\n1 4\n2 5\n3 6"
    },
    {
      "name": "Spiral Traversal",
      "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nvoid printSpiral(const vector<vector<int>>& mat) {\n    int top = 0, bottom = static_cast<int>(mat.size()) - 1;\n    int left = 0, right = static_cast<int>(mat[0].size()) - 1;\n    bool first = true;\n\n    while (top <= bottom && left <= right) {\n        for (int c = left; c <= right; c++) {\n            cout << (first ? \"\" : \" \") << mat[top][c];\n            first = false;\n        }\n        top++;\n        for (int r = top; r <= bottom; r++) {\n            cout << \" \" << mat[r][right];\n        }\n        right--;\n        if (top <= bottom) {\n            for (int c = right; c >= left; c--) {\n                cout << \" \" << mat[bottom][c];\n            }\n            bottom--;\n        }\n        if (left <= right) {\n            for (int r = bottom; r >= top; r--) {\n                cout << \" \" << mat[r][left];\n            }\n            left++;\n        }\n    }\n    cout << endl;\n}\n\nint main() {\n    vector<vector<int>> mat = {\n        {1, 2, 3, 4},\n        {5, 6, 7, 8},\n        {9, 10, 11, 12}\n    };\n    cout << \"Spiral order: \";\n    printSpiral(mat);\n    return 0;\n}",
      "output": "Spiral order: 1 2 3 4 8 12 11 10 9 5 6 7"
    },
    {
      "name": "Matrix Multiplication",
      "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nvector<vector<int>> multiply(const vector<vector<int>>& A,\n                             const vector<vector<int>>& B) {\n    int r1 = static_cast<int>(A.size());\n    int c1 = static_cast<int>(A[0].size());\n    int c2 = static_cast<int>(B[0].size());\n    vector<vector<int>> C(r1, vector<int>(c2, 0));\n\n    for (int i = 0; i < r1; i++) {\n        for (int j = 0; j < c2; j++) {\n            for (int k = 0; k < c1; k++) {\n                C[i][j] += A[i][k] * B[k][j];\n            }\n        }\n    }\n    return C;\n}\n\nint main() {\n    vector<vector<int>> A = {{1, 2, 3}, {4, 5, 6}};\n    vector<vector<int>> B = {{7, 8}, {9, 10}, {11, 12}};\n    vector<vector<int>> C = multiply(A, B);\n\n    cout << \"Product A x B:\" << endl;\n    for (int i = 0; i < static_cast<int>(C.size()); i++) {\n        for (int j = 0; j < static_cast<int>(C[i].size()); j++) {\n            cout << C[i][j] << (j + 1 < static_cast<int>(C[i].size()) ? \" \" : \"\");\n        }\n        cout << endl;\n    }\n    return 0;\n}",
      "output": "Product A x B:\n58 64\n139 154"
    }
  ],
  "problems": [
    {
      "name": "Transpose Matrix",
      "description": "Return the transpose of a 2D matrix by flipping it over its main diagonal.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/transpose-matrix/"
    },
    {
      "name": "Spiral Matrix",
      "description": "Return all elements of a matrix in clockwise spiral order.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/spiral-matrix/"
    },
    {
      "name": "Rotate Image",
      "description": "Rotate an n x n 2D matrix by 90 degrees clockwise in place.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/rotate-image/"
    },
    {
      "name": "Search a 2D Matrix",
      "description": "Efficiently search for a target value in a row-wise and column-ordered matrix.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/search-a-2d-matrix/"
    }
  ]
});
