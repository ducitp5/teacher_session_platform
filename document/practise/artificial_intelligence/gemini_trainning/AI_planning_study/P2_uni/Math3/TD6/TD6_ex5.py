import sympy as sp

def resolve_matrix_V():
    m = sp.Symbol('m', real=True)

    A = sp.Matrix([
        [1,  m, 1],
        [1, -1, 1],
        [1, -1, m]
    ])

    # 1) Tính định thức và tìm giá trị làm ma trận suy biến
    det_A = sp.factor(A.det())
    singular_vals = sp.solve(det_A, m)

    print(f"det(A(m)) = {det_A}")
    print(f"Giá trị làm det(A(m)) = 0: m = {singular_vals}")
    print(f"Ma trận khả nghịch (régulière) khi m không thuộc {singular_vals}\n")

    # 2) Tính nghịch đảo (A(m))^(-1) với m khác -1 và 1
    A_inv = sp.simplify(A.inv())
    print("Ma trận nghịch đảo (A(m))^(-1) =")
    sp.pprint(A_inv)

    print("\nDạng đặt nhân tử chung 1/(m^2 - 1), phần ma trận (m^2 - 1) * (A(m))^(-1) =")
    sp.pprint(sp.simplify((m**2 - 1) * A_inv))

    # 3) Đối chiếu với phương pháp khử Gauss–Jordan (RREF) trên [A(m) | I_3]
    rref_mat, _ = A.row_join(sp.eye(3)).rref()
    A_inv_rref = sp.simplify(rref_mat[:, 3:])
    print("\nKhớp với Gauss–Jordan (RREF)      :", sp.simplify(A_inv - A_inv_rref) == sp.zeros(3))
    print("Kiểm tra A(m) * (A(m))^(-1) == I_3:", sp.simplify(A * A_inv - sp.eye(3)) == sp.zeros(3))

if __name__ == "__main__":
    resolve_matrix_V()
