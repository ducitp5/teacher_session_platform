import sympy as sp

# Input basis S
v1 = sp.Matrix([1, 2])
v2 = sp.Matrix([3, 4])
P_S = sp.Matrix.hstack(v1, v2)
print("\nP_S:")
sp.pprint(P_S)

# New output basis S'
vp1 = sp.Matrix([-1, -1, 1])
vp2 = sp.Matrix([1, 1, -2])
vp3 = sp.Matrix([-2, -1, -2])

P_Sp = sp.Matrix.hstack(vp1, vp2, vp3)
print("\nP_Sp:")
sp.pprint(P_Sp)

# Check basis
print("det(P_S') =", P_Sp.det())

# Original transformation images
f_v1 = sp.Matrix([3, 0, 1])
f_v2 = sp.Matrix([3, 5, 4])

# Find coordinates in S'
P_Sp_inv = P_Sp.inv()
print("\nP_Sp_inv:")
sp.pprint(P_Sp_inv)

coord1 = P_Sp_inv * f_v1
print("\nCoordinates of f(v1):")
sp.pprint(coord1)

coord2 = P_Sp_inv * f_v2
print("\nCoordinates of f(v2):")
sp.pprint(coord2)

# Transformation matrix
A = sp.Matrix.hstack(coord1, coord2)

print("\nTransformation matrix A:")
sp.pprint(A)

# Test
X_S = sp.Matrix([3, 1])
print("\nX_S :")
sp.pprint(X_S)

Y_Sp = A * X_S
print("\nY_Sp = A * X_S:")
sp.pprint(Y_Sp)

Y = P_Sp * Y_Sp
print("\nY = P_Sp * Y_Sp:")
sp.pprint(Y)

Y2 = P_Sp * Y_Sp
print("\nY = P_Sp * Y_Sp:")
sp.pprint(Y)


print("\nVerification:", Y == sp.Matrix([12, 5, 7]))
