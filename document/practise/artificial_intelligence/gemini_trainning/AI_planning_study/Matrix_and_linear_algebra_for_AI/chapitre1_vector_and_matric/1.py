import numpy as np

# Tạo ma trận dữ liệu X (3 mẫu, 3 đặc trưng)
X = np.array([
    [50, 2, 5],
    [80, 3, 2],
    [120, 4, 1],
    [11, 15, 5]
])

t = X.shape
print("Shape của ma trận X:", t) # (3, 3)

u = X[1, :]
print("Mẫu dữ liệu thứ 2:", u)   # [80, 3, 2]