import sympy as sp

def solve_example_4():
    # Định nghĩa ánh xạ tuyến tính f(x1, x2, x3)
    f = lambda v: sp.Matrix([v[0] - v[2], v[0] + v[1], -v[1] - v[2]])

    # Cơ sở (alpha)
    a1 = sp.Matrix([1, 1, 1])
    a2 = sp.Matrix([-1, 1, 2])
    a3 = sp.Matrix([1, 2, 3])
    alpha = [a1, a2, a3]

    # Cơ sở (beta) - lập ma trận chuyển cơ sở P_beta từ các véc-tơ cột
    b1 = sp.Matrix([0, 1, 1])
    b2 = sp.Matrix([1, 0, 1])
    b3 = sp.Matrix([1, 1, 0])
    P_beta = sp.Matrix.hstack(b1, b2, b3)

    # Tính tọa độ của f(a_i) trong cơ sở (beta)
    cols = []
    for i, a in enumerate(alpha, 1):
        fa = f(a)
        coords = P_beta.LUsolve(fa)
        cols.append(coords)
        print(f"f(alpha_{i}) = {list(fa)} -> Tọa độ trong (beta): {list(coords)}")

    # Ghép các cột tọa độ thành ma trận A
    A = sp.Matrix.hstack(*cols)
    print("\nMa trận của ánh xạ f trong cặp cơ sở (alpha) và (beta):")
    sp.pprint(A)

if __name__ == "__main__":
    solve_example_4()