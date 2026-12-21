import sympy as sp

def solve_determinants():
    D1 = sp.Matrix([
        [ 1,  2,  1],
        [-1, -2, -1],
        [ 3,  0,  4]
    ])

    D2 = sp.Matrix([
        [1, 1, 1],
        [1, 2, 3],
        [1, 3, 8]
    ])

    D3 = sp.Matrix([
        [1, 2, 3, 4],
        [1, 3, 4, 5],
        [1, 4, 5, 6],
        [1, 5, 6, 7]
    ])

    for name, M in [("D1", D1), ("D2", D2), ("D3", D3)]:
        print(f"{name} = {M.det()}  (hạng = {M.rank()})")

if __name__ == "__main__":
    solve_determinants()
