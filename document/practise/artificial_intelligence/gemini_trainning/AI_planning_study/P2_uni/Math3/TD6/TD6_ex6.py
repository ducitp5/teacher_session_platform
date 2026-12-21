import sympy as sp

def resolve_problem_VI():
    x, y, z, xp, yp, zp = sp.symbols("x y z x' y' z'", real=True)

    A = sp.Matrix([
        [1, 0, -2],
        [1, 1,  1],
        [2, 1, -2]
    ])
    B = sp.Matrix([3, 3, 7])

    # 1) Kiểm tra A khả nghịch và tính A^(-1)
    det_A = A.det()
    print(f"1) det(A) = {det_A} -> A khả nghịch (régulière): {det_A != 0}")

    A_inv = A.inv()
    print("Ma trận nghịch đảo A^(-1) =")
    sp.pprint(A_inv)

    # Đối chiếu với Gauss–Jordan (RREF) trên [A | I_3]
    rref_mat, pivots = A.row_join(sp.eye(3)).rref()
    print(f"Các cột chốt của [A | I_3]: {pivots}")
    print(f"Khớp với RREF            : {A_inv == rref_mat[:, 3:]}")
    print(f"Kiểm tra A * A^(-1) == I : {A * A_inv == sp.eye(3)}\n")

    # 2) Giải hệ phương trình tuyến tính AX = B
    sol_inv = A_inv * B
    sol_solve = A.solve(B)
    print(f"2) Nghiệm qua A^(-1) * B : {tuple(sol_inv)}")
    print(f"   Khớp với A.solve(B)   : {sol_inv == sol_solve}\n")

    # 3) Biểu diễn ảnh X' = f(X) = A * X
    X = sp.Matrix([x, y, z])
    X_img = A * X
    print("3) Biểu diễn (x', y', z') theo (x, y, z):")
    print(f"   x' = {X_img[0]}")
    print(f"   y' = {X_img[1]}")
    print(f"   z' = {X_img[2]}\n")

    # 4) Hạng, tính song ánh và biểu diễn nghịch ảnh X = f^(-1)(X') = A^(-1) * X'
    rank_f = A.rank()
    dim_ker = len(A.nullspace())
    is_bijective = (rank_f == A.rows) and (dim_ker == 0)
    print(f"4) rg(f) = {rank_f}, dim(Ker f) = {dim_ker} -> f song ánh: {is_bijective}")

    X_p = sp.Matrix([xp, yp, zp])
    X_pre = A_inv * X_p
    print("   Biểu diễn (x, y, z) theo (x', y', z'):")
    print(f"   x = {X_pre[0]}")
    print(f"   y = {X_pre[1]}")
    print(f"   z = {X_pre[2]}")

    # Kiểm chứng f(f^(-1)(X')) == X'
    check_comp = (A * X_pre).applyfunc(sp.expand) == X_p
    print(f"   Kiểm tra f(f^(-1)(X')) == X': {check_comp}")

if __name__ == "__main__":
    resolve_problem_VI()
