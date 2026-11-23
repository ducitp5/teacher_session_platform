import sympy as sp

def solve_example_11():
    # Khai báo ma trận A
    A = sp.Matrix([
        [2, 1,  0],
        [0, 1, -1],
        [0, 2,  4]
    ])

    # 1. Đa thức đặc trưng
    lam = sp.Symbol('lambda')
    char_poly = A.charpoly(lam)
    print("Đa thức đặc trưng P(lambda):", )
    sp.pprint(sp.factor(char_poly.as_expr()))

    # 2. Tìm giá trị riêng và véc-tơ riêng
    print("\n--- Giá trị riêng và Không gian véc-tơ riêng ---")
    eigenvects = A.eigenvects()

    for eigenvect in eigenvects:

        eigenval, mult, eigenvectors = eigenvect

        print(f"\nGiá trị riêng lambda = {eigenval} (bội đại số: {mult}, bội hình học: {len(eigenvectors)}):")
        print("Cơ sở véc-tơ riêng:")
        for v in eigenvectors:
            sp.pprint(v)

if __name__ == "__main__":
    solve_example_11()