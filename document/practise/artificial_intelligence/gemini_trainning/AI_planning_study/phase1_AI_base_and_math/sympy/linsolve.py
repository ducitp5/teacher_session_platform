import sympy as sp

print("--- Exemple 1: Det = 0, infinit Solution ---")

A = sp.Matrix([
    [2, -1, 3],
    [1, 2, -1],
    [3, 1, 2]
])

b = sp.Matrix([
    1,
    2,
    3
])

linsolve = sp.linsolve((A, b))

print("\nSolution:")
sp.pprint(linsolve)

# A_det = A.det()
# print("\nA_det:")
# sp.pprint(A_det)

# A_inv = A.inv()
# print("\nA_inv:")
# sp.pprint(A_inv)

Ab = A.row_join(b);
Ab_rref = Ab.rref()
print("\nAb_rref:")
sp.pprint(Ab_rref)