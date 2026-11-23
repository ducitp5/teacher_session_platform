import sympy as sp

def resolve_bases():
    # --- Phần a: Hệ 3 véc-tơ trong R^3 ---
    P1_a = sp.Matrix([1, 2, -1])
    P2_a = sp.Matrix([2, 3, 0])
    P3_a = sp.Matrix([5, 7, 2])
    X_a = sp.Matrix([2, -3, 6])

    A_matrix = sp.Matrix.hstack(P1_a, P2_a, P3_a)
    print("\nA_matrix :")
    sp.pprint(A_matrix)

    AX_matrix = sp.Matrix.hstack(A_matrix, X_a)
    print("\nAX_matrix :")
    sp.pprint(AX_matrix)
    AX_rref, pivot = AX_matrix.rref()
    print("\nAX_rref :")
    sp.pprint(AX_rref)

    det_A = A_matrix.det()

    print("--- Phần a ---")
    print(f"Định thức ma trận cơ sở: {det_A}")
    if det_A != 0:
        coords_a = A_matrix.solve(X_a)
        print("Kết luận: Hệ là một cơ sở của R^3.")
        print(f"Tọa độ của X: c1={coords_a[0]}, c2={coords_a[1]}, c3={coords_a[2]}\n")

    # --- Phần b: Hệ 4 véc-tơ trong R^4 ---
    P1_b = sp.Matrix([1, 2, -1, 1])
    P2_b = sp.Matrix([5, 9, 2, -3])
    P3_b = sp.Matrix([3, 5, 5, -1])
    P4_b = sp.Matrix([4, 7, 3, -3])
    X_b = sp.Matrix([2, 2, -3, 0])

    B_matrix = sp.Matrix.hstack(P1_b, P2_b, P3_b, P4_b)

    print("\nB_matrix :")
    sp.pprint(B_matrix)

    BX_matrix = sp.Matrix.hstack(B_matrix, X_b)
    print("\nBX_matrix :")
    sp.pprint(BX_matrix)
    BX_rref, pivot = BX_matrix.rref()
    print("\nBX_rref :")
    sp.pprint(BX_rref)
    det_B = B_matrix.det()

    print("--- Phần b ---")
    print(f"Định thức ma trận cơ sở: {det_B}")
    if det_B != 0:
        coords_b = B_matrix.solve(X_b)
        print("Kết luận: Hệ là một cơ sở của R^4.")
        print(f"Tọa độ của X: c1={coords_b[0]}, c2={coords_b[1]}, c3={coords_b[2]}, c4={coords_b[3]}")

if __name__ == "__main__":
    resolve_bases()