import numpy as np

# Giả lập dữ liệu
np.random.seed(42)
X = np.random.randn(5, 3)  # 5 mẫu, 3 chiều đặc trưng
Y = np.random.randn(4, 3)  # 4 mẫu, 3 chiều đặc trưng

# Giải pháp Vectorization & Broadcasting
# Mở rộng chiều: X -> (5, 1, 3), Y -> (1, 4, 3)
diff = X[:, np.newaxis, :] - Y[np.newaxis, :, :]  # Shape: (5, 4, 3)
dist_matrix = np.sqrt(np.sum(diff**2, axis=-1))   # Shape: (5, 4)

print("Kích thước ma trận khoảng cách:", dist_matrix.shape)
print("Ma trận khoảng cách:\n", dist_matrix)