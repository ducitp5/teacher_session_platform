import sympy as sp

def resolve_matrix_III():
    alpha = sp.Symbol('alpha', real=True)

    A = sp.Matrix([
        [1,  0,   alpha],
        [2, -1, 2*alpha],
        [1, -2,       1]
    ])

    # 1) Biện luận hạng theo alpha qua định thức (SymPy mặc định tính rank tổng quát)
    det_A = sp.factor(A.det())
    critical_vals = sp.solve(det_A, alpha)

    print(f"det(A) = {det_A}")
    print(f"Giá trị làm det(A) = 0: alpha = {critical_vals}")

    for val in critical_vals:
        A_sub = A.subs(alpha, val)
        print(f"Khi alpha = {val}: rg(A) = {A_sub.rank()} (ma trận suy biến)")

    # 2) Tính A^(-1) khi A khả nghịch (alpha != 1)
    print(f"\nKhi alpha != {critical_vals[0]}: rg(A) = 3 (ma trận khả nghịch)")
    A_inv = sp.simplify(A.inv())
    print("Ma trận nghịch đảo A^(-1) =")
    sp.pprint(A_inv)

    print("\nPhần ma trận sau khi đặt 1/(alpha - 1) làm nhân tử chung:")
    sp.pprint(sp.simplify(det_A * A_inv))

    # Kiểm chứng A * A^(-1) = I_3
    is_valid = sp.simplify(A * A_inv - sp.eye(3)) == sp.zeros(3)
    print(f"\nKiểm tra A * A^(-1) == I_3: {is_valid}")

if __name__ == "__main__":
    resolve_matrix_III()
