import sympy as sp

print("=== PART a ===")
# Biểu diễn \(Z=(2,0)\) theo X=(−1,−2),Y=(3,2)
Z = sp.Matrix([2, 0])
X = sp.Matrix([-1, -2])
Y = sp.Matrix([3, 2])

A = sp.Matrix.hstack(X, Y)
print("\nA")
sp.pprint(A)

solution = sp.linsolve((A, Z))
print("\nsolution")
sp.pprint(solution)

a, b = (list(solution))[0]
print("\na * X + b * Y")
sp.pprint(a * X + b * Y)

print("=== PART b ===")

X = sp.Matrix([16, 7, -1])

X1 = sp.Matrix([1, -1, 3])
X2 = sp.Matrix([2, 1, 1])
X3 = sp.Matrix([5, 3, -1])

A = sp.Matrix.hstack(X1, X2, X3)
print("\nA :")
sp.pprint(A)

linsolve = sp.linsolve((A, X))
print("linsolve :")
sp.pprint(linsolve)

solution = (list(linsolve))[0]
print("solution :")
sp.pprint(solution)
solution = sp.Matrix(solution)
sp.pprint(solution)
print("check :")
sp.pprint(A @ solution)

# sp.pprint(A @ solution)

print("=== PART c ===")

X = sp.Matrix([3, -5, -10, 15])

X1 = sp.Matrix([3, -2, 4, 5])
X2 = sp.Matrix([1, 1, 7, -3])
X3 = sp.Matrix([0, 2, 3, -4])

A = sp.Matrix.hstack(X1, X2, X3)
print("\nA :")
sp.pprint(A)

solution = sp.linsolve((A, X))

print(solution)

AX = sp.Matrix.hstack(A, X)
print("\nAX :")
sp.pprint(AX)
AX_rref, pivot = AX.rref()
print("\nAX_rref :")
sp.pprint(AX_rref)

print("=== PART d ===")
a, b, c, k = sp.symbols('a b c k')

X = sp.Matrix([3, -1, 11, k])

X1 = sp.Matrix([2, 1, 3, 8])
X2 = sp.Matrix([1, 3, 0, 5])
X3 = sp.Matrix([-1, 2, 2, 2])

equation = a*X1 + b*X2 + c*X3 - X
print("equation :")
sp.pprint(equation)

solution = sp.solve(equation, [a, b, c, k])
print("solution :")
sp.pprint(solution)

A_solution = A.subs(solution)
print("A.subs(solution):")
sp.pprint(A_solution)

A_rref, pivot = A_solution.rref()

print("A_rref:")
sp.pprint(A_rref)

A = sp.Matrix.hstack(a*X1, b*X2, c*X3, X)
print("A :")
sp.pprint(A)
A_rref, pivot = A.rref()
print("A_rref :")
sp.pprint(A_rref)