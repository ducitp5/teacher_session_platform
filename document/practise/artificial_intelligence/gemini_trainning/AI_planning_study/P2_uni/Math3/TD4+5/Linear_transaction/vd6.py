import sympy as sp

def solve_example_6():
    x1, x2, x3 = sp.symbols('x1 x2 x3')
    x = sp.Matrix([x1, x2, x3])

    # 1. Các cơ sở và ma trận đã cho
    e1, e2, e3 = sp.Matrix([1, 1, 1]), sp.Matrix([1, 0, 1]), sp.Matrix([1, 1, 0])
    u1, u2 = sp.Matrix([1, 1]), sp.Matrix([2, 1])

    P_E = sp.Matrix.hstack(e1, e2, e3)
    P_F = sp.Matrix.hstack(u1, u2)
    A_EF = sp.Matrix([[2, 1, -3], [0, 3, 4]])

    # 2. Tìm tọa độ [x]_E
    x_E = P_E.LUsolve(x)

    # 3. Tính [f(x)]_F = A_EF * [x]_E
    fx_F = A_EF * x_E

    # 4. Tính véc-tơ f(x) = P_F * [f(x)]_F
    fx = P_F * fx_F

    # Kết quả câu B
    print("B) f(x1, x2, x3) =")
    sp.pprint(fx)

    # Kết quả câu A: Thay (3, 1, 5)
    f_val = fx.subs({x1: 3, x2: 1, x3: 5})
    print(f"\nA) f(3, 1, 5) = {list(f_val)}")

if __name__ == "__main__":
    solve_example_6()