import sympy as sp

def solve_example_5_3_4():
    # Định nghĩa ánh xạ tuyến tính T: R^3 -> R^2, T(x, y, z) = (x, y)
    T = lambda v: sp.Matrix([v[0], v[1]])

    # Cơ sở S của R^3
    v1 = sp.Matrix([1, 0, 0])
    v2 = sp.Matrix([1, 1, 0])
    v3 = sp.Matrix([-1, 0, 1])
    P_S = sp.Matrix.hstack(v1, v2, v3)

    # Cơ sở S' của R^2
    vp1 = sp.Matrix([2, 1])
    vp2 = sp.Matrix([1, 1])
    P_S_prime = sp.Matrix.hstack(vp1, vp2)
    print("P_S_prime:")
    sp.pprint(P_S_prime)

    # --- (1) Tìm ma trận A của T đối với cặp cơ sở (S, S') ---
    cols = [P_S_prime.LUsolve(T(v)) for v in [v1, v2, v3]]
    A = sp.Matrix.hstack(*cols)
    print("(1) Ma trận A của T đối với cặp cơ sở (S, S'):")
    sp.pprint(A)

    # --- (2) Biểu thức tọa độ ---
    x1, x2, x3 = sp.symbols('x1 x2 x3')
    X_S = sp.Matrix([x1, x2, x3])
    Y_S_prime = A * X_S
    print("\n(2) Biểu thức tọa độ [T(v)]_S' = A * [v]_S:")
    sp.pprint(Y_S_prime)

    # --- (3) Tính T(v0) với v0 = (2, 2, 1) ---
    v0 = sp.Matrix([2, 2, 1])
    v0_S = P_S.LUsolve(v0)              # Tọa độ của v0 trong S
    Tv0_S_prime = A * v0_S              # Tọa độ của T(v0) trong S'
    Tv0 = P_S_prime * Tv0_S_prime       # Khôi phục T(v0) trong cơ sở chính tắc

    print(f"\n(3) Tọa độ [v0]_S = {list(v0_S)}")
    print(f"    Tọa độ [T(v0)]_S' = {list(Tv0_S_prime)}")
    print(f"    Kết quả T(v0) = {tuple(Tv0)}")

if __name__ == "__main__":
    solve_example_5_3_4()