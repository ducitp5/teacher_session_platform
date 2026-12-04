import sympy as sp

# Khởi tạo các biến
x, y, z = sp.symbols('x y z')
u = sp.Matrix([x, y, z])

# Ma trận biểu diễn f(x, y, z) = (x - y, 2z)
# Hàng 1: x - y + 0z
# Hàng 2: 0x + 0y + 2z
A = sp.Matrix([
    [1, -1, 0],
    [0,  0, 2]
])

print("--- 1. Kiểm tra 0_V thuộc Ker(f) ---")
zero_V = sp.Matrix([0, 0, 0])
f_zero = A * zero_V
print(f"Ảnh của véc-tơ không f(0, 0, 0) = {list(f_zero)}")
print(f"=> (0, 0, 0) thuộc Ker(f): {f_zero == sp.Matrix([0, 0])}")

print("\n--- 2. Kiểm tra Im(f) = f(V) ---")
# Hạt nhân Ker(f)
nullspace = A.nullspace()       ## [v1, v2....] A * vi = 0
print("nullspace:")
sp.pprint(nullspace)
print("Cơ sở của Ker(f):", [list(v) for v in nullspace])

# Cơ sở của ảnh Im(f) (không gian cột của ma trận A)
columnspace = A.columnspace()
print("columnspace:")
sp.pprint(columnspace)
print("Cơ sở của Im(f):", [list(v) for v in columnspace])
print(f"Số chiều Im(f) = {A.rank()} (Bằng chiều không gian đích R^2, tức Im(f) = R^2)")