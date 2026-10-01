import sympy as sp

# System (2)
A2 = sp.Matrix([
    [ 2,  1, -3, -1,  1],
    [ 1, -1,  1,  1, -2],
    [ 4,  5, -5, -5,  7],
    [ 3,  3, -3, -3,  4]
])
b2 = sp.Matrix([1, 0, 3, 2])

print("A2")
sp.pprint(A2)

print("\nA2.rank():", A2.rank())

A2_echelon_form = A2.echelon_form()
print("\nA2_echelon_form =")
sp.pprint(A2_echelon_form)

A2_rref, A2_pivots = A2.rref()
print("\nA2_rref =")
sp.pprint(A2_rref)
print("\nA2_pivots =")
sp.pprint(A2_pivots)

print("b2")
sp.pprint(b2)

# 1. Augmented matrix
B2 = A2.row_join(b2)
print("B2 = A2.row_join(b2)")
sp.pprint(B2)

# 2. Row echelon form
E2 = B2.echelon_form()
print("\nB2.echelon_form() =")
sp.pprint(E2)

# 3. Reduced row echelon form
R2, pivots = B2.rref()
print("\nB2.rref() =")
sp.pprint(R2)

print("\npivots =")
sp.pprint(pivots)
print("\nPivots =", pivots)

# 4. Solution
sol2 = sp.linsolve((A2, b2))
print("\nsp.linsolve((A2, b2)) =")
sp.pprint(sol2)
