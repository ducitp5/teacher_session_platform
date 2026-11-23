import sympy as sp

# =====================================================================
# 1. Solving Linear Systems from "image_a07142.png"
# =====================================================================
print("=== PART 1: Linear Systems from image_a07142.png ===")

# System (1)
A1 = sp.Matrix([
    [10,  9,  3, 10],
    [ 4,  5,  1,  2],
    [ 8,  6,  2,  5],
    [16, 12,  5,  9]
])
b1 = sp.Matrix([13, 3, 7, 13])

print("\nsize A1.rank:", A1.rank())

det_A = A1.det()
print("\nsize A1.det:", det_A)
print("\nsp.factor(det_A):")
sp.pprint(sp.factor(det_A))

print("\nsize A1.trace:", A1.trace())
print("\nsize A1:", A1.shape)
print("\nsize b1:", b1.shape)
print("\nsize b1.rows:", b1.rows)
print("\nsize b1.cols:", b1.cols)

sol1 = sp.linsolve((A1, b1))
print("\nSystem (1) Solution:")
sp.pprint(sol1)

A1_inv = A1.inv()
print("\nsize A1.inv():")
sp.pprint(A1_inv)

X1 = A1_inv * b1
print("\nsize A1.inv() * b1:")
sp.pprint(X1)

A1b1 = A1.row_join(b1)
print("\nA1.row_join(b1):")
sp.pprint(A1b1)

A1b1_rref = A1b1.rref()
print("\nA1b1.rref():")
sp.pprint(A1b1_rref)

print("\nsize X1.shape:", X1.shape)
