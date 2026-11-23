import numpy as np

print("=== Determinant |A| ===")
# Define the 3x3 matrix part of A
A_mat = np.array([
    [-2, 3,  5],
    [1,  4,   2],
    [3, -1,   2]
])

# Calculate the determinant and multiply by the -1/2 scalar in front
det_A_mat = np.linalg.det(A_mat)
val_A = -0.5 * det_A_mat

print("Matrix inside A:\n", A_mat)
print(f"|A| = -1/2 * det(Matrix) = {np.round(val_A)}\n")


print("=== Determinant |B| ===")
# Define the 4x4 matrix B
B_mat = np.array([
    [ 1, -1,  0,  2],
    [ 0, -2,  1,  3],
    [-5,  4,  2,  1],
    [ 2,  3,  0, -1]
])

det_B = np.linalg.det(B_mat)
print("Matrix B:\n", B_mat)
print(f"|B| = {np.round(det_B)}\n")


print("=== Determinant |C| ===")
# Define the 5x5 matrix C
C_mat = np.array([
    [-2,  5,  0, -1,  3],
    [ 1,  0,  3,  7, -2],
    [ 3, -1,  0,  5, -5],
    [ 2,  6, -4,  1,  2],
    [ 0, -3, -1,  2,  3]
])

det_C = np.linalg.det(C_mat)
print("Matrix C:\n", C_mat)
print(f"|C| = {np.round(det_C)}")