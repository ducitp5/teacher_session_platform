import numpy as np

# Define matrices A and B from image_13790a.png
A = np.array([
    [2, -1, 3, 0],
    [1, 4, 2, -3],
    [5, 3, 2, 1]
])

B = np.array([
    [3, 1, 1, 4],
    [6, 1, 2, -1],
    [-2, 8, 1, -3]
])

print("=== Part A: Constructing Matrices ===")

# 1. 2A - 3B
res_a1 = 2 * A - 3 * B
print("2A - 3B = \n", res_a1, "\n")

# 2. A(3B')
# Note: B' denotes the transpose of B (B.T)
res_a2 = A @ (3 * B.T)
print("A(3B') = \n", res_a2, "\n")

# 3. (3A - 2B)'
res_a3 = (3 * A - 2 * B).T
print("(3A - 2B)' = \n", res_a3, "\n")


print("=== Part B: Finding Matrix X ===")
# Equation: 3(X - BA') = 2AB'
# Expanding: 3X - 3BA' = 2AB'
# Isolating X: X = (2AB' + 3BA') / 3

X = (2 * (A @ B.T) + 3 * (B @ A.T)) / 3
print("Matrix X = \n", X, "\n")


print("=== Part C: Finding Specific Elements (Row 2, Column 3) ===")
# Note: Python uses 0-based indexing, so Row 2, Col 3 is located at index [1, 2]

# 1. Element of A'B
A_T_B = A.T @ B
elem_c1 = A_T_B[1, 2]
print("Matrix A'B = \n", A_T_B)
print("-> Element at row 2, col 3:", elem_c1, "\n")

# 2. Element of (AB')^2
A_B_T = A @ B.T
A_B_T_sq = np.linalg.matrix_power(A_B_T, 2) # Equivalent to A_B_T @ A_B_T
elem_c2 = A_B_T_sq[1, 2]
print("Matrix (AB')^2 = \n", A_B_T_sq)
print("-> Element at row 2, col 3:", elem_c2)