import sympy as sp

# A = sp.Matrix([
#     [0, 2, 1],
#     [1, 1, 1],
#     [2, 3, 4]
# ])
#
# L, U, permutation = A.LUdecomposition()
#
# print("A =")
# sp.pprint(A)
#
# print("\nL =")
# sp.pprint(L)
#
# print("\nU =")
# sp.pprint(U)
#
# print("\nPermutation =")
# sp.pprint(permutation)

# A = sp.Matrix([
#     [0, 1, 2],
#     [2, 3, 4],
#     [1, 1, 1]
# ])

A = sp.Matrix([
    [0, 2, 1],
    [1, 1, 1],
    [2, 3, 4]
])

L, U, permutation = A.LUdecomposition()

print("Permutation:", permutation)

print("\nL:")
sp.pprint(L)

print("\nU:")
sp.pprint(U)

print("\nL * U:")
sp.pprint(L * U)

P = sp.eye(A.rows)

for i, j in permutation:
    P.row_swap(i, j)

print("P =")
sp.pprint(P)

print("\nCheck PA == LU:")
print(P * A == L * U)