import numpy as np

# A = np.array([
#     [2, 3],
#     [-1, 2]
# ])
#
# linalg = np.linalg
# A_inv = linalg.inv(A)
#
# print("A \n", A)
#
# print("A_inv \n", A_inv)
#
# I = A @ A_inv
# print("I \n", I)
#
# det = np.linalg.det(A)
# print("det \n", det)
# ---------------------------------------------
#
A = np.array([
    [1, 2, 3],
    [0, 1, 4],
    [5, 6, 0]
])

A_inv = np.linalg.inv(A)

print("A \n", A)
print("A_inv \n", A_inv)
print("A_inv @ A \n", A_inv @ A)
print("A @ A_inv \n", A @ A_inv)

print(np.allclose(A @ A_inv, np.eye(3)))

#
# det = np.linalg.det(A)
#
# print(det)
#
# A = np.array([
#     [2, 1],
#     [1, 3]
# ])
#
# b = np.array([5, 6])
#
# x = np.linalg.solve(A, b)
#
# print(x)