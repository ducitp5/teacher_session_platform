import numpy as np
import sympy as sp

print("=== Problem 1: System of Matrix Equations ===")
# Define 3x3 matrices A and B
A1 = np.array([
    [1, 1, 0],
    [2, 2, 1],
    [1, 0, 1]
])
B1 = np.array([
    [2, 3, 1],
    [4, 1, 3],
    [2, 0, 2]
])

# Calculate C = A^-1 * B
A1_inv = np.linalg.inv(A1)
C = A1_inv @ B1

# Calculate X and Y
X = 0.5 * (C + C.T)
Y = 0.5 * (C - C.T)

# Print with slight rounding to clean up floating point errors
print("Matrix X = \n", np.round(X, 4))
print("\nMatrix Y = \n", np.round(Y, 4))

print("\nMatrix A(X + Y) = \n", np.round(A1 @ (X + Y), 4))
print("\nMatrix (X - Y) @ A' = \n", np.round( (X - Y) @ A1.T , 4))

print("\n" + "="*45)
print("=== Problem 2: Solving AX = B for singular A ===")

# Define 4x4 matrix A and 4x3 matrix B using sympy for exact arithmetic
A2 = sp.Matrix([
    [1,  1,  1,  0],
    [2,  2,  2,  0],
    [2,  1,  0,  1],
    [1, -1, -3,  2]
])
B2 = sp.Matrix([
    [3,  0, -1],
    [6,  0, -2],
    [5,  1, -3],
    [1,  2, -3]
])

print("Matrix A:")
sp.pprint(A2)

# Since A2 is singular (Row 2 = 2 * Row 1), standard inversion will fail.
# We use Gauss-Jordan elimination to find the parametric solution.
try:
    # gauss_jordan_solve returns the solution matrix parameterized by free variables
    X2, free_vars = A2.gauss_jordan_solve(B2)
    print("\nMatrix X (Parametric Solution) =")
    sp.pprint(X2)

    print("\nWhere the free variables are:")
    sp.pprint(free_vars)
except ValueError as e:
    print("\nError:", e)