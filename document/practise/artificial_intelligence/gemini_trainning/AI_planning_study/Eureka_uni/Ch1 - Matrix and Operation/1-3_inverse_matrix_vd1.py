import sympy as sp

print("=== Part A ===")
# Define Matrix A
A = sp.Matrix([
    [ 1,  0,  1],
    [ 2, -1,  3],
    [-4,  1,  5]
])

# 1. Find A^-1
A_inv = A.inv()
print("A^-1 =")
sp.pprint(A_inv)

# 2. Find (A'A)^-1
# Note: A.T is the transpose of A (A')
A_T_A_inv = (A.T * A).inv()
print("\n(A'A)^-1 =")
sp.pprint(A_T_A_inv)

# 3. Calculate det(A*(-3A)^-1)
# Note: In Vietnamese linear algebra textbooks, A* denotes the adjugate matrix.
A_star = A.adjugate()
expr_A = A_star * (-3 * A).inv()
det_expr_A = expr_A.det()
print("\n|A*(-3A)^-1| = det(A*(-3A)^-1) =", det_expr_A)


print("\n" + "="*30)
print("=== Part B ===")
# Define variable k and Matrix B
k = sp.Symbol('k')
B = sp.Matrix([
    [ 6,  3, -3,  4],
    [ 3,  1, -2,  2],
    [ 2,  0,  4, -3],
    [-5, -2,  5,  k]
])

# 1. Find k for B to be non-singular
det_B = B.det()
print(f"det(B) = {det_B}")
print(f"For B to be non-singular (khôn suy biến), det(B) != 0.")
print(f"Therefore, {det_B} != 0 => k != {-6/7 if det_B.is_number else '... (see output)'}")
# Note: Python will output the exact algebraic expression for det(B)

# 2. Find element at row 2, column 3 of B^-1
# Python uses 0-based indexing, so row 2 col 3 corresponds to index [1, 2]
B_inv = B.inv()
elem_B_23 = B_inv[1, 2]
print("\nWhen B is invertible, the element at row 2, col 3 of B^-1 is:")
sp.pprint(elem_B_23)


print("\n" + "="*30)
print("=== Part C ===")
# Define Matrix C
C = sp.Matrix([
    [3, -1,  2,  0],
    [1, -3,  0,  5],
    [0,  1,  7, -1],
    [4, -3,  3,  2]
])

# Find C^-1
C_inv = C.inv()
print("C^-1 =")
sp.pprint(C_inv)