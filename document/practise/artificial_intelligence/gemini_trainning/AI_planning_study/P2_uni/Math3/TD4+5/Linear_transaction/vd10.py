import sympy as sp

def solve_eigen_problem():
    # Khai báo ma trận A
    A = sp.Matrix([
        [3, 1, 1],
        [2, 4, 2],
        [1, 1, 3]
    ])

    print("--- 1. Đa thức đặc trưng ---")
    lam = sp.Symbol('lambda')

    char_poly = A.charpoly(lam)

    factor = sp.factor(char_poly.as_expr())
    print("P(lambda) =", factor)
    sp.pprint(factor)

    print("\n--- 2. Giá trị riêng và Véc-tơ riêng ---")
    # A.eigenvects() trả về list gồm các tuple: (giá_trị_riêng, bội_đại_số, [các_véc_tơ_riêng])
    eigenvects = A.eigenvects()

    for eigenvect in eigenvects:

        eigenvalue, mult, eigenvectors = eigenvect
        print(f"\nGiá trị riêng lambda = {eigenvalue} (bội {mult}):")
        print("Cơ sở véc-tơ riêng tương ứng:")

        for v in eigenvectors:
            sp.pprint(v)

if __name__ == "__main__":
    solve_eigen_problem()