import numpy as np

A = np.array([
    [1, 2, 3],
    [0, 1, 4],
    [5, 6, 0],
    [5, 3, 1]
])

print("A.shape \n", A.shape)
print("A.ndim \n", A.ndim)
print("A.size \n", A.size)
print("A.dtype \n", A.dtype)

# a = np.array([1, 2, 3, 4, 5, 6])

B = A.reshape(2, 6)

print("A \n", B)
print("B.flatten \n", B.flatten())
print("A.T \n", A.T)
print("A \n", A)

C = 1.5 * A
print("A \n", A)
print("C \n", C)
print("A * C \n", A * C)

print("A.sum() \n", A.sum())

