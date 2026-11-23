import sympy as sp

def solve_example_7():
    x1, x2, x3 = sp.symbols('x1 x2 x3')

    # Định nghĩa ánh xạ f
    f = lambda v: sp.Matrix([v[0] + v[1] + v[2], 2*v[0] + v[1] - v[2], 3*v[0] + 4*v[1] - v[2]])

    # Câu A: Tính trực tiếp f(2, 1, 5)
    u = sp.Matrix([2, 1, 5])
    f_u_direct = f(u)
    print(f"A) f(2, 1, 5) trực tiếp = {list(f_u_direct)}")

    # Câu B: Tìm ma trận A_E
    e1 = sp.Matrix([1, 1, 1])
    e2 = sp.Matrix([1, 2, 1])
    e3 = sp.Matrix([1, 1, 2])
    P_E = sp.Matrix.hstack(e1, e2, e3)

    # Tọa độ các ảnh f(e_i) theo cơ sở E
    # P_E * P_E.LUsolve(Mf*E) = Mf*E
    cols = [P_E.LUsolve(f(e)) for e in [e1, e2, e3]]
    A_E = sp.Matrix.hstack(*cols)
    print("\nB) Ma trận A_E trong cơ sở E:")
    sp.pprint(A_E)

    # Câu C: Tính f(2, 1, 5) qua ma trận A_E
    u_E = P_E.LUsolve(u)    # E_inv * u
    fu_E = A_E * u_E        # E_inv*Mf*E * E_inv*u = E_inv*Mf*u
    f_u_matrix = P_E * fu_E # E *  E_inv*Mf*u = Mf * u
    print(f"\nC) Tọa độ [u]_E = {list(u_E)}")
    print(f"   Tọa độ [f(u)]_E = {list(fu_E)}")
    print(f"   f(2, 1, 5) tính qua ma trận = {list(f_u_matrix)}")
    print(f"   Trùng khớp với câu A: {f_u_direct == f_u_matrix}")

if __name__ == "__main__":
    solve_example_7()