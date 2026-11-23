import numpy as np

# Thực hành trong Python:
A = np.array([
    [1, 2],
    [3, 4]
])
B = np.array([
    [5, 6],
    [7, 8]
])

matmul_res = A @ B        # Tích ma trận
hadamard_res = A * B      # Tích Hadamard

print("matmul_res:", matmul_res)
print("hadamard_res :\n", hadamard_res)