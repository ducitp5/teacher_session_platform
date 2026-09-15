import numpy as np
from scipy.spatial.distance import cdist

# Khởi tạo ma trận điểm dữ liệu
X = np.array([
    [1, 2],  # Điểm A
    [4, 6],  # Điểm B
    [1, 6]   # Điểm C
])

# Cách 1: Sử dụng SciPy
D_scipy = cdist(X, X, 'euclidean')
print("D_scipy \n",D_scipy)

# Cách 2: Sử dụng công thức Vectorization với NumPy
# ||a - b||^2 = ||a||^2 + ||b||^2 - 2<a, b>
sq_norms = np.sum(X**2, axis=1, keepdims=True)
print("sq_norms \n", sq_norms)

D_squared = sq_norms + sq_norms.T - 2 * np.dot(X, X.T)
print("sq_norms.T \n", sq_norms.T)
print("np.dot(X, X.T) \n", np.dot(X, X.T))

# Tránh giá trị âm rất nhỏ do sai số số thực
D_squared = np.maximum(D_squared, 0)
D_numpy = np.sqrt(D_squared)

print("Ma trận khoảng cách Euclidean:")
print(D_numpy)
