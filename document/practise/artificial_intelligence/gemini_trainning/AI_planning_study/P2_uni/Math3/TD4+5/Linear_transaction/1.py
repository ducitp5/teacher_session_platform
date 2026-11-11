import sympy as sp

def check_linearity():
    x1, y1, x2, y2, k = sp.symbols('x1 y1 x2 y2 k', real=True)
    u = (x1, y1)
    v = (x2, y2)
    u_plus_v = (x1 + x2, y1 + y2)
    k_u = (k * x1, k * y1)

    # Định nghĩa 2 ánh xạ a và b
    f_a = lambda p: sp.Matrix([-2*p[0] + 3*p[1], 6*p[0] + 5*p[1]])
    f_b = lambda p: sp.Matrix([-2*p[0] + 3*p[1], 6*p[0] + 5*p[1] + 5])

    for name, f in [('a', f_a), ('b', f_b)]:
        # Kiểm tra f(u + v) == f(u) + f(v)
        cond_add = sp.simplify(f(u_plus_v) - (f(u) + f(v))) == sp.zeros(2, 1)
        # Kiểm tra f(k*u) == k*f(u)
        cond_mul = sp.simplify(f(k_u) - k * f(u)) == sp.zeros(2, 1)

        is_linear = cond_add and cond_mul
        print(f"Câu {name}): Là ánh xạ tuyến tính = {is_linear} "
              f"(Cộng: {cond_add}, Nhân vô hướng: {cond_mul})")

if __name__ == "__main__":
    check_linearity()