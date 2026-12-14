import sympy as sp

def full_matrix_polynomial_representation():
    x, a0, a1, a2 = sp.symbols('x a0 a1 a2')

    # 1. Hệ véc-tơ cơ sở B của P_2[x] và B' của P_3[x]
    B_row = sp.Matrix([[1, x, x**2]])
    Bp_row = sp.Matrix([[1, x, x**2, x**3]])

    # 2. Véc-tơ tọa độ [p]_B và đa thức p(x) = B_row * [p]_B
    p_B = sp.Matrix([a0, a1, a2])
    p_poly = (B_row * p_B)[0]

    # 3. Ma trận A của ánh xạ f trong cặp cơ sở (B, B')
    A = sp.Matrix([
        [0, -1,  0],
        [1,  0, -2],
        [0,  1,  0],
        [0,  0,  1]
    ])

    # 4. Tính tọa độ đầu ra [f(p)]_B' = A * [p]_B
    fp_Bp = A * p_B

    # 5. Khôi phục đa thức đầu ra f(p(x)) = Bp_row * A * [p]_B
    fp_poly_matrix = sp.expand((Bp_row * fp_Bp)[0])

    # 6. Tính trực tiếp theo định nghĩa f(p(x)) = x*p(x) - p'(x)
    fp_poly_direct = sp.expand(x * p_poly - sp.diff(p_poly, x))

    print("Đa thức đầu vào p(x)        :", p_poly)
    print("Véc-tơ tọa độ [p]_B        :", list(p_B))
    print("Véc-tơ tọa độ [f(p)]_B'    :", list(fp_Bp))
    print("f(p(x)) qua B' * A * [p]_B :", fp_poly_matrix)
    print("f(p(x)) tính trực tiếp     :", fp_poly_direct)
    print("Hai cách đồng nhất         :", fp_poly_matrix == fp_poly_direct)

if __name__ == "__main__":
    full_matrix_polynomial_representation()