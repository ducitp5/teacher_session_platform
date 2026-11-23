import sympy as sp

A = sp.Matrix([
    [1, 2],
    [3, 4]
])
print("=== A ===")
sp.pprint(A)
#
# B = sp.Matrix([
#     [5],
#     [6]
# ])
# print("=== B ===")
# sp.pprint(B)
#
# C = sp.Matrix.hstack(A, B)
# print("=== C ===")
# sp.pprint(C)


A = sp.Matrix([[11, 12], [21, 22]])
print("=== A ===")
sp.pprint(A)

B = sp.Matrix([3, 4])
print("=== B ===")
sp.pprint(B)

C = sp.Matrix([[5], [6]])
print("=== C ===")
sp.pprint(C)

hstack = sp.Matrix.hstack(A, B, C)
print("=== hstack ===")
sp.pprint(hstack)

vStack = sp.Matrix.vstack(B, C)
print("=== vStack ===")
sp.pprint(vStack)