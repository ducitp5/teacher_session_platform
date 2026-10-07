import sympy as sp

# Define the vectors from the problem
X1 = sp.Matrix([3, -4, 0, 1])
X2 = sp.Matrix([1, 1, 3, -2])
X3 = sp.Matrix([0, 3, -5, -1])

# a) Calculate X1 + 3X2 - 4X3
result_a = X1 + 3*X2 - 4*X3

# b) Solve for X in: 2(X1 + 2X2 - 3X3 - X) = 3X - X1 + X2
# Expanding the left side: 2*X1 + 4*X2 - 6*X3 - 2*X = 3*X - X1 + X2
# Rearranging to isolate X: 3*X1 + 3*X2 - 6*X3 = 5*X
# X = (3*X1 + 3*X2 - 6*X3) / 5
result_b = (3*X1 + 3*X2 - 6*X3) / 5

print(f"Result a: {result_a}")
sp.pprint(result_a)
print(f"Result b: {result_b}")
sp.pprint(result_b)