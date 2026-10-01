import sympy as sp

# Define symbolic variables for n and x
n = sp.Symbol('n', integer=True, positive=True)

print("=== Matrix A^n ===")
A = sp.Matrix([
    [1, 1],
    [0, 1]
])
# SymPy can compute symbolic matrix powers directly
A_n = A**n

print("A =")
sp.pprint(A)
print("\nA^n =")
sp.pprint(A_n)


print("\n" + "="*30)

x = sp.Symbol('x', real=True)

print("=== Matrix B^n ===")
B = sp.Matrix([
    [sp.cos(x), -sp.sin(x)],
    [sp.sin(x),  sp.cos(x)]
])
print("B =")
sp.pprint(B)

# Note: While SymPy can compute B**n, it might leave it in a complex exponential
# form. Geometrically, B is a rotation matrix by angle x. Therefore, B^n is simply
# a rotation by angle n*x (De Moivre's Theorem).
B_n = sp.Matrix([
    [sp.cos(n*x), -sp.sin(n*x)],
    [sp.sin(n*x),  sp.cos(n*x)]
])
print("\nB^n (via Rotation Properties) =")
sp.pprint(B_n)


print("\n" + "="*30)
print("=== Matrix C^n ===")
C = sp.Matrix([
    [2, 1, 0],
    [0, 2, 1],
    [0, 0, 2]
])
print("C =")
sp.pprint(C)

# Compute the symbolic power and simplify the expression
C_n = sp.simplify(C**n)
print("\nC^n =")
sp.pprint(C_n)