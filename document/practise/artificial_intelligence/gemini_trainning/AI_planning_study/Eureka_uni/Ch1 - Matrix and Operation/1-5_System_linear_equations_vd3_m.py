import sympy as sp

A = sp.Matrix([
    [36, 51, 14],
    [52, 34, 74],
    [20, 17,  6]
])

B = sp.Matrix([
    35,
    45,
    15
])
print("\nB :")
sp.pprint(B)

D = A.det()

print("D =", D)

Dx = A.copy()
Dx[:, 0] = B

Dy = A.copy()
Dy[:, 1] = B

Dz = A.copy()
Dz[:, 2] = B

print("Dx =", Dx.det())
print("Dy =", Dy.det())
print("Dz =", Dz.det())

x = Dx.det() / D
y = Dy.det() / D
z = Dz.det() / D

print("x =", x)
print("y =", y)
print("z =", z)

AB = A.row_join(B)
print("\nAB:")
sp.pprint(AB)

AB_rref, AB_pivot = AB.rref()
print("\nAB_rref:")
sp.pprint(AB_rref)

qA, qB, qC = sp.symbols('qA qB qC')
X = sp.Matrix([qA, qB, qC])
eq = A*X - B
solve = sp.solve(eq, X)
print("\nsolve:")
sp.pprint(solve)

X_tuple = tuple(value for value in X)

print("\nX_tuple:")
print(X_tuple)

linsolve = sp.linsolve((A, B))
print("\nlinsolve:")
sp.pprint(linsolve)

X_tuple = next(iter(linsolve))
print("\nnext(iter(linsolve)):")
sp.pprint(X_tuple)

X_tuple2 = tuple(15300 * value for value in X_tuple)
print("\nX_t:")
print(X_tuple2)

X_Matrix = sp.Matrix(X_tuple)
print("\nX_Matrix:")
sp.pprint(X_Matrix)

X_Matrix2 = 15300 * X_Matrix
print("\nX_Matrix2:")
sp.pprint(X_Matrix2)
# solveTotal = 15300 * solve