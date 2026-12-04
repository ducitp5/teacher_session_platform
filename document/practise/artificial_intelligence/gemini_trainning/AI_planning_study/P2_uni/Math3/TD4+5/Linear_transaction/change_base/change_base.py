
import sympy as sp

# 1. Linear transformation in standard basis
A = sp.Matrix([
    [2, 1,  0],
    [0, 1,  3],
    [1, 0, -1]
])

# 2. Input basis B
P_B = sp.Matrix([
    [1, 1, 0],
    [0, 1, 1],
    [1, 0, 1]
])

# 3. Output basis C
P_C = sp.Matrix([
    [1, 0, 0],
    [1, 1, 0],
    [1, 1, 1]
])

# 4. Transformation matrix from B to C
A_CB = P_C.inv() * A * P_B

print("A - Standard basis:")
sp.pprint(A)

print("\nP_B:")
sp.pprint(P_B)

print("\nP_C:")
sp.pprint(P_C)

print("\nA_CB = P_C^-1 * A * P_B:")
sp.pprint(A_CB)

# 5. Test with a vector represented in basis B
X_B = sp.Matrix([1, 2, 3])

# Convert to standard coordinates
X = P_B * X_B

# Apply transformation
TX = A * X

# Convert output to basis C
TX_C = P_C.inv() * TX

print("\nInput coordinates [X]_B:")
sp.pprint(X_B)

print("\nOutput coordinates [T(X)]_C:")
sp.pprint(TX_C)

# Verify
print("\nVerification:")
print(A_CB * X_B == TX_C)
