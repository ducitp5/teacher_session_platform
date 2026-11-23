import sympy as sp

# Vectors
X1 = sp.Matrix([3, -4, 0, 1])
X2 = sp.Matrix([1, 1, 3, -2])
X3 = sp.Matrix([0, 3, -5, -1])

# a)
result_a = X1 + 3*X2 - 4*X3

print("a) X1 + 3X2 - 4X3 =")
print(result_a.T)

# b)
X = X1 + X2 - 2*X3

print("\nb) X =")
print(X.T)

# Verify
left = 2 * (X1 + 2*X2 - 3*X3 - X)
right = 3*X - X1 + X2

print("\nCheck:")
print("Left :", left.T)
print("Right:", right.T)
print("Equal:", left == right)