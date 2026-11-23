import sympy as sp

a = sp.symbols('a')

A = sp.Matrix([
    [2, -1, a],
    [5, -4, 3],
    [a + 2, 3, -1]
])

B = sp.Matrix([
    1,
    a + 1,
    -4
])

AB = A.row_join(B)

print("det(A) =")
sp.factor(A.det())

print("\nAB :")
sp.pprint(AB)

print("\nAB Echelon form:")
sp.pprint(AB.echelon_form())

# solve =  sp.solve(
#     (A * sp.Matrix(sp.symbols('x y z')) - B),
#     sp.symbols('x y z')
# )
x, y, z = sp.symbols('x y z')
X = sp.Matrix([x, y, z])
eq = A * X - B

print("\nx, y, z:")
print(x, y, z)

print("\nX:")
sp.pprint(X)

print("\neq:")
sp.pprint(eq)

solve = sp.solve(eq, [x, y, z])

print("\nAB RREF:")
R, pivots = AB.rref()
sp.pprint(R)

print("\nSolution:")
sp.pprint(solve)

# Linear system using matrices
print("\nsp.linsolve((A, B)):")
linsolve = sp.linsolve((A, B))
sp.pprint(linsolve)
