import numpy as np
import sympy as sp

print("=== Determinant |C| via Upper Triangular Transformation ===")

C_mat = np.array([
    [-2,  5,  0, -1,  3],
    [ 1,  0,  3,  7, -2],
    [ 3, -1,  0,  5, -5],
    [ 2,  6, -4,  1,  2],
    [ 0, -3, -1,  2,  3]
], dtype=float)

def determinant_by_triangulation(matrix):
    A = matrix.copy()
    n = len(A)
    det_sign = 1.0

    # Forward elimination to convert to upper triangular matrix
    for i in range(n):
        # Partial pivoting: swap rows if diagonal is 0
        if A[i, i] == 0:
            for j in range(i + 1, n):
                if A[j, i] != 0:
                    A[[i, j]] = A[[j, i]] # Swap rows
                    det_sign *= -1        # Swapping rows negates determinant
                    break

        # If still 0, the matrix is singular (determinant is 0)
        if A[i, i] == 0:
            return 0.0, A

        # Eliminate entries below the pivot
        for j in range(i + 1, n):
            factor = A[j, i] / A[i, i]
            A[j] = A[j] - factor * A[i]

    # Determinant of a triangular matrix is the product of its diagonal elements
    det_val = det_sign * np.prod(np.diag(A))
    return det_val, A

det_C, upper_triangular_C = determinant_by_triangulation(C_mat)

# Print the matrix transformed into an upper triangular (diagonal-like) form
np.set_printoptions(suppress=True, precision=2)
print("Upper Triangular Form of C:\n", upper_triangular_C)
print(f"\n|C| = Product of diagonal elements = {np.round(det_C)}")


print("\n" + "="*50)
print("=== Determinant |D| (Symbolic pattern) ===")
# The matrix |D| is an n x n matrix with 'x' on the diagonal and 'a' everywhere else.

def symbolic_det_D(n_size):
    x, a = sp.symbols('x a')
    # Create an n x n matrix filled with 'a'
    D = sp.Matrix(n_size, n_size, lambda i, j: a)
    # Replace the main diagonal with 'x'
    for i in range(n_size):
        D[i, i] = x

    print(f"\nMatrix |D| for n = {n_size}:")
    sp.pprint(D)

    # Calculate and factor the determinant
    det_D = D.det().factor()
    print(f"|D| = {det_D}")

# Demonstrate the pattern for n=3, n=4, and n=5
symbolic_det_D(3)
symbolic_det_D(4)
symbolic_det_D(5)

print("\n--- General Formula ---")
print("By observing the pattern, for an n x n matrix, the determinant transforms into:")
print("|D| = (x - a)**(n - 1) * (x + (n - 1)*a)")