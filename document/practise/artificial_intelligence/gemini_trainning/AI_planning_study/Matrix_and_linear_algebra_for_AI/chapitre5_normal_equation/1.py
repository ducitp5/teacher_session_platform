import numpy as np

A = np.array([
    [1, 2, 3],
    [0, 1, 4],
    [5, 6, 0]
])

A_inv = np.linalg.inv(A)

print(A_inv)

tich = A @ A_inv
print("matmul_res: \n", tich)
