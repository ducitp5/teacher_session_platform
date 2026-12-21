import sympy as sp

A = sp.Matrix([[2, -1, 1], [-2, 1, 3]])
P = sp.Matrix([[2, 3], [-1, 2]])
x1, x2, x3 = sp.symbols('x1 x2 x3')
X = sp.Matrix([x1, x2, x3])

print("1) Y = A * X :")
sp.pprint(A * X)

u = sp.Matrix([3, 2, -5])
print("\n2) Image de u :", (A * u).T)

print("\n3) det(P) =", P.det())

P_inv = P.inv()
y1, y2 = sp.symbols('y1 y2')
Y = sp.Matrix([y1, y2])
print("\n4) Y' = P^(-1) * Y :")
sp.pprint(P_inv * Y)