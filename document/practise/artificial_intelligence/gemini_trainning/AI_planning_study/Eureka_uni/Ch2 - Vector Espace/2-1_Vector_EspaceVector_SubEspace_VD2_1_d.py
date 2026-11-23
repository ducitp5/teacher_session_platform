import sympy as sp

a, b, c, k = sp.symbols('a b c k')

A = sp.Matrix([
    [2*a, b, -c, 3],
    [a, 3*b, 2*c, -1],
    [3*a, 0, 2*c, 11],
    [8*a, 5*b, 2*c, k]
])

A_rref, pivots = A.rref()

sp.pprint(A_rref)
print(pivots)

#
# a, b, c, k = sp.symbols('a b c k')
#
# X = sp.Matrix([3, -1, 11, k])
#
# X1 = sp.Matrix([2, 1, 3, 8])
# X2 = sp.Matrix([1, 3, 0, 5])
# X3 = sp.Matrix([-1, 2, 2, 2])
#
# # aX1 + bX2 + cX3 = X
# equation = a*X1 + b*X2 + c*X3 - X
#
# print("equation:")
# sp.pprint(equation)
#
# # Solve
# solution = sp.solve(equation, [a, b, c, k])
#
# print("\nsolution:")
# sp.pprint(solution)
#
# # Coefficient matrix
# A = sp.Matrix.hstack(X1, X2, X3)
#
# print("\nA:")
# sp.pprint(A)
#
# # Augmented matrix
# augmented = sp.Matrix.hstack(A, X)
#
# print("\nAugmented:")
# sp.pprint(augmented)
#
# # RREF
# A_rref, pivot = augmented.rref()
#
# print("\nAugmented RREF:")
# sp.pprint(A_rref)
#
# print("\npivot:", pivot)