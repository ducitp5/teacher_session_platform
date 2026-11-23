import sympy as sp

def prove_subspace_bases():
    # --- Phần a ---
    print("--- Phần a: Chứng minh P là cơ sở của L1 ---")
    P = sp.Matrix([1, 1, 1])
    # 1. Check if P is in L1 (x1 = x2 = x3)
    in_L1 = (P[0] == P[1]) and (P[1] == P[2])
    print(f"1. Véc-tơ P thuộc L1: {in_L1}")

    # 2. Check linear independence (non-zero vector)
    is_indep_a = not P.is_zero_matrix
    print(f"2. Hệ véc-tơ độc lập tuyến tính: {is_indep_a}")

    # 3. Check span: Any X in L1 is of the form (x, x, x) = x*(1, 1, 1)
    print("3. P sinh ra L1: Mọi X thuộc L1 có dạng (x, x, x) = x*P.")
    print("=> Kết luận: P là một cơ sở của L1.\n")

    # --- Phần b ---
    print("--- Phần b: Chứng minh P1, P2 là cơ sở của L2 ---")
    P1 = sp.Matrix([1, 2, 0])
    P2 = sp.Matrix([1, 2, 1])

    # 1. Check if P1, P2 are in L2 (x2 = 2*x1)
    in_L2_P1 = P1[1] == 2 * P1[0]
    in_L2_P2 = P2[1] == 2 * P2[0]
    print(f"1. Véc-tơ P1 và P2 thuộc L2: {in_L2_P1 and in_L2_P2}")

    # 2. Check linear independence
    M = sp.Matrix.hstack(P1, P2)
    rank_M = M.rank()
    is_indep_b = rank_M == 2
    print(f"2. Hệ véc-tơ độc lập tuyến tính: {is_indep_b} (Hạng = {rank_M})")

    # 3. Check span
    x1, x3, c1, c2 = sp.symbols('x1 x3 c1 c2', real=True)
    # General vector in L2: (x1, 2*x1, x3)
    X_gen = sp.Matrix([x1, 2*x1, x3])
    # Solve c1*P1 + c2*P2 = X_gen
    span_eq = c1*P1 + c2*P2 - X_gen
    sol = sp.solve(span_eq, (c1, c2))
    print(f"3. P1, P2 sinh ra L2: Tồn tại nghiệm (c1, c2) = ({sol[c1]}, {sol[c2]}) cho mọi X thuộc L2.")
    print("=> Kết luận: P1, P2 là một cơ sở của L2.")

if __name__ == "__main__":
    prove_subspace_bases()