import sympy as sp

def resolve_matrix_IV():
    A = sp.Matrix([
        [ 2,  2, -3],
        [ 1, -1,  0],
        [-1,  2, -2]
    ])

    det_A = A.det()
    print(f"det(A) = {det_A}")

    if det_A != 0:
        # 1) Tính nghịch đảo bằng phương thức inv() (mặc định khử Gauss)
        A_inv = A.inv()
        print("\nMa trận nghịch đảo A^(-1) =")
        sp.pprint(A_inv)

        print("\nDạng nhân tử hóa 5 * A^(-1):")
        sp.pprint(det_A * A_inv)

        # 2) Đối chiếu bằng rút gọn bậc thang Gauss–Jordan (RREF) trên [A | I_3]
        rref_mat, _ = A.row_join(sp.eye(3)).rref()
        A_inv_rref = rref_mat[:, 3:]
        print("\nKhớp với Gauss–Jordan (RREF):", A_inv == A_inv_rref)
        print("Kiểm tra A * A^(-1) == I_3 :", A * A_inv == sp.eye(3))
    else:
        print("Ma trận suy biến, không tồn tại nghịch đảo.")

if __name__ == "__main__":
    resolve_matrix_IV()
