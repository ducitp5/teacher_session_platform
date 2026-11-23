import sympy as sp

# Khởi tạo biến
x, y, z = sp.symbols('x y z')

# Định nghĩa tự đồng cấu f: R^3 -> R^3
f_expr = sp.Matrix([
    x + y + z,
    2*x + y - z,
    3*x + 4*y - z
])
print("f_expr:")
sp.pprint(f_expr)

# Ma trận biểu diễn trong cơ sở chính tắc luôn là ma trận vuông (3x3)
A, _ = sp.linear_eq_to_matrix(list(f_expr), [x, y, z])

print("Ma trận vuông của tự đồng cấu f:")
sp.pprint(A)
print(f"\nKích thước ma trận: {A.shape} (Ma trận vuông)")
print(f"Định thức: det(A) = {A.det()}")