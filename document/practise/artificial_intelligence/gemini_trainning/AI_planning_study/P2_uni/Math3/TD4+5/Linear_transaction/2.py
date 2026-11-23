import sympy as sp

def solve_example_3():
    # Định nghĩa ánh xạ tuyến tính f(x1, x2, x3)
    # Transaction =
    f = lambda v: sp.Matrix([v[0] + 2*v[1] - 3*v[2], 2*v[0] + v[2]])
    # print("f :")
    # sp.pprint(f)
    # Cơ sở E của R^3
    e1 = sp.Matrix([1, 1, 1])
    e2 = sp.Matrix([1, 0, 1])
    e3 = sp.Matrix([1, 1, 0])
    E = [e1, e2, e3]

    print("E :")
    sp.pprint(E)
    # Cơ sở F của R^2 (lập ma trận chuyển cơ sở P_F từ các véc-tơ cột)
    u1 = sp.Matrix([1, 1])
    u2 = sp.Matrix([1, 2])
    P_F = sp.Matrix.hstack(u1, u2)

    print("P_F :")
    sp.pprint(P_F)

    # Tìm tọa độ của f(e_i) trong cơ sở F bằng cách giải P_F * coords = f(e_i)
    cols = []
    for i, e in enumerate(E, 1):
        fe = f(e)
        coords = P_F.LUsolve(fe)
        cols.append(coords)
        print(f"f(e{i}) = {list(fe)} -> Tọa độ trong F: {list(coords)}")

    # Ghép các cột tọa độ thành ma trận A
    A = sp.Matrix.hstack(*cols)
    print("\nMa trận của ánh xạ f trong cặp cơ sở (E) và (F):")
    sp.pprint(A)

if __name__ == "__main__":
    solve_example_3()