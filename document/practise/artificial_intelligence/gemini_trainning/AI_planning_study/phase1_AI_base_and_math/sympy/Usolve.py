import sympy as sp

A = sp.Matrix([
    [2, 1],
    [1, 3]
])

B = sp.Matrix([
    5,
    6
])

X = A.LUsolve(B)

sp.pprint(X)

print("--- check ---")

sp.pprint(A @ X)
sp.pprint(A * X)

A = sp.Matrix([
    [1, 1, 1],
    [2, -1, 1],
    [1, 2, -1]
])

B = sp.Matrix([
    6,
    3,
    3
])

X = A.LUsolve(B)
sp.pprint(X)

print("--- check ---")

sp.pprint(A @ X)

L, U, permutation = A.LUdecomposition()

print("L =")
sp.pprint(L)

print("U =")
sp.pprint(U)

print("Permutation =")
print(permutation)

print("--- check L * U---")

sp.pprint(L * U)
print("--- check U * L ---")

sp.pprint(U * L)