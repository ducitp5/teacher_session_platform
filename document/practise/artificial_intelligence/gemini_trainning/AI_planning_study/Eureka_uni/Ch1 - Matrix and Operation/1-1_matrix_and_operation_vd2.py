import numpy as np

print("=== Part A ===")
# Define matrix A
A = np.array([
    [1, -1],
    [-3, 3]
])

# Define the identity matrix I for a 2x2 matrix
I_A = np.eye(2)

# f(x) = x^2 - 5x + 3  ==>  f(A) = A^2 - 5A + 3I
# Note: A^2 is matrix multiplication (A @ A)
A_sq = np.linalg.matrix_power(A, 2)
f_A = A_sq - 5 * A + 3 * I_A

print("A = \n", A)
print("\nf(A) = A^2 - 5A + 3I = \n", f_A)


print("\n=== Part B ===")
# Define matrix B
B = np.array([
    [1, 4, 0],
    [0, 2, 5],
    [-3, 0, 2]
])

# Define the identity matrix I for a 3x3 matrix
I_B = np.eye(3)

# f(x) = 3x^2 - 2x + 5  ==>  f(B) = 3B^2 - 2B + 5I
B_sq = np.linalg.matrix_power(B, 2)
f_B = 3 * B_sq - 2 * B + 5 * I_B

print("A = \n", B)
print("\nf(A) = 3A^2 - 2A + 5I = \n", f_B)