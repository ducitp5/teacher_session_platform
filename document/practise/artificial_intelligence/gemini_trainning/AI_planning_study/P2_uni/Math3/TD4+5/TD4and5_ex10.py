import sympy as sp

def resolve_composition_X():
    # Matrices associées à f et g dans les bases canoniques
    A = sp.Matrix([
        [1,  1],
        [1, -2],
        [0,  3]
    ])
    B = sp.Matrix([
        [2,  0, 1],
        [1, -1, 1]
    ])

    print("--- 1) Rang de f et rang de g ---")
    rank_f = A.rank()
    rank_g = B.rank()
    print(f"rg(f) = rg(A) = {rank_f}")
    print(f"rg(g) = rg(B) = {rank_g}")

    print("\n--- 2) Matrice C associée à h = g o f et rang de h ---")
    C = B * A
    print("Matrice C = B * A :")
    sp.pprint(C)
    rank_h = C.rank()
    print(f"rg(h) = rg(C) = {rank_h}")

    print("\n--- 3) Composantes x' et y' en fonction de x et y ---")
    x, y = sp.symbols('x y')
    X = sp.Matrix([x, y])
    Y = C * X
    print(f"x' = {Y[0]}")
    print(f"y' = {Y[1]}")

if __name__ == "__main__":
    resolve_composition_X()