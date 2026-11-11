import sympy as sp

def standard_matrix_general(m, n):
    # Khởi tạo các biến x_1, ..., x_n
    x = sp.symbols(f'x1:{n+1}')

    # Khởi tạo các hệ số ma trận a_ij
    A_sym = sp.Matrix(m, n, lambda i, j: sp.Symbol(f'a_{i+1}{j+1}'))

    # Biểu thức f(x) = A * x
    f_expr = A_sym * sp.Matrix(x)

    # Trích xuất ma trận hệ số bằng SymPy
    A_extracted, _ = sp.linear_eq_to_matrix(list(f_expr), x)

    print(f"Ma trận chính tắc của ánh xạ tuyến tính f : R^{n} -> R^{m}:")
    sp.pprint(A_extracted)

if __name__ == "__main__":
    # Ví dụ với m = 3 (chiều đích), n = 4 (chiều nguồn)
    standard_matrix_general(m=3, n=4)