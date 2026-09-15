import sympy as sp

A = sp.Matrix([
    [2, 3],
    [-1, 2]
])

A_inv = A.inv()

print(A_inv)