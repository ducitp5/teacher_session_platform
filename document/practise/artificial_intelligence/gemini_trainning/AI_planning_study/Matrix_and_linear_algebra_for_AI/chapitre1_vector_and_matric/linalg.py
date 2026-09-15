import numpy as np

A = np.array([
    [2, 1],
    [1, 3]
])

b = np.array([5, 6])
print(" b shape \n", b.ndim)

x = np.linalg.solve(A, b)

print("np.linalg.solve(A, b) \n", x)

c = A @ x
print(" A @ x \n", c)
print(" b \n", b)

print(" A @ x == b \n", np.allclose(c, b) )

