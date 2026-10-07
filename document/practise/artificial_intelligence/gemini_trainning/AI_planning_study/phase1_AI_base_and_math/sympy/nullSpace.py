import sympy as sp

# A = sp.Matrix([
#     [1, 2],
#     [2, 4]
# ])
#
# nullspace = A.nullspace()
#
# print("det = ", A.det())
# sp.pprint(nullspace)
#
# check = A @ nullspace[0]
# print("check = ")
# sp.pprint(check)
#
# basis = A.nullspace()
#
# for v in basis:
#     print(v)

A = sp.Matrix([
    [1, 2, 3],
    [2, 4, 6]
])

print("========== Part 2 ==============")

print("A =")
sp.pprint(A)

print("\nRank:")
print(A.rank())

nullspace = A.nullspace()
sp.pprint(nullspace)

print("\nNullspace:")
for v in nullspace:
    sp.pprint(v)
    print("check =")
    sp.pprint(A @ v)
    print("=========================")
