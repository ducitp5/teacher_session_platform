import sympy as sp

def solve_example_3():

    Mf = sp.Matrix([
        [1, 2, -3],
        [2, 0, 1]
    ])
    print("Mf:")
    sp.pprint(Mf)
    # Cơ sở E của R^3
    e1 = sp.Matrix([1, 1, 1])
    e2 = sp.Matrix([1, 0, 1])
    e3 = sp.Matrix([1, 1, 0])
    E = [e1, e2, e3]

    print("E :")
    sp.pprint(E)
    # Cơ sở F của R^2 (lập ma trận chuyển cơ sở F từ các véc-tơ cột)
    u1 = sp.Matrix([1, 1])
    u2 = sp.Matrix([1, 2])
    F = sp.Matrix.hstack(u1, u2)
    F_inv = F.inv()
    print("F :")
    sp.pprint(F)

    # Tìm tọa độ của f(e_i) trong cơ sở F bằng cách giải F * coords = f(e_i)
    cols = []
    MM = sp.Matrix()

    for i, e in enumerate(E, 1):
        fe = Mf * e
        coords = F.LUsolve(fe)
        coords2 = F_inv * fe
        cols.append(coords)
        MM = MM.row_join(coords)
        print(f"f(e{i}) = {list(fe)} -> Tọa độ trong F: {list(coords)}")

    print("\nMa trận của ánh xạ f trong cặp cơ sở (E) và (F):")
    # # Ghép các cột tọa độ thành ma trận A

    A = sp.Matrix.hstack(*cols)
    sp.pprint(A)
    print("\nlist cols:")
    sp.pprint(cols)

    print("\nMM:")
    sp.pprint(MM)

    print("\nFinit:")

if __name__ == "__main__":
    solve_example_3()