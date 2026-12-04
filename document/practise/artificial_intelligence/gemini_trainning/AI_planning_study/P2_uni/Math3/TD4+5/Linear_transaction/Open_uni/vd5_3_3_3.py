import sympy as sp

def solve_linear_map_matrix():
    # Định nghĩa ánh xạ tuyến tính f: R^3 -> R_1[x]
    # Biểu diễn đa thức p(x) = c0 + c1*x bằng véc-tơ cột [c0, c1]^T trong cơ sở chính tắc {1, x}
    f = lambda a: sp.Matrix([2*a[0] + a[1], -a[2]])

    # Cơ sở S của R^3: v1 = (0, 0, 1), v2 = (0, 2, 0), v3 = (2, 0, 0)
    v1 = sp.Matrix([0, 0, 1])
    v2 = sp.Matrix([0, 2, 0])
    v3 = sp.Matrix([2, 0, 0])
    S = [v1, v2, v3]

    print("\nS = [v1, v2, v3]:")
    sp.pprint(S)

    # Cơ sở S' của R_1[x]: v'1 = 1 + x -> [1, 1]^T, v'2 = -1 + x -> [-1, 1]^T
    vp1 = sp.Matrix([1, 1])
    vp2 = sp.Matrix([-1, 1])
    P_S_prime = sp.Matrix.hstack(vp1, vp2)

    print("\nP_S_prime:")
    sp.pprint(P_S_prime)

    # Tìm tọa độ của các ảnh f(v_i) theo cơ sở S'
    cols = []
    for i, v in enumerate(S, 1):
        fv = f(v)
        coords = P_S_prime.LUsolve(fv)
        cols.append(coords)
        print(f"f(v{i}) = {fv[0]} + ({fv[1]})x -> Tọa độ trong S': {list(coords)}")

    # Xếp các cột tọa độ thành ma trận của f đối với cặp cơ sở S và S'
    A = sp.Matrix.hstack(*cols)
    print("\nMa trận của f đối với cặp cơ sở S và S':")
    sp.pprint(A)

if __name__ == "__main__":
    solve_linear_map_matrix()