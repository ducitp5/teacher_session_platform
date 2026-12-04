import sympy as sp

def resolve_linear_map_IX():
    # Images des vecteurs de la base canonique de R^3
    f_e1 = sp.Matrix([1, 1])
    f_e2 = sp.Matrix([3, 1])
    f_e3 = sp.Matrix([1, -2])

    print("--- 1) Matrice A associée à l'application linéaire f ---")
    # Les colonnes de A sont les images f(e1), f(e2), f(e3)
    A = sp.Matrix.hstack(f_e1, f_e2, f_e3)
    sp.pprint(A)

    print("\n--- 2) Rang de f ---")
    rank_f = A.rank()
    print(f"rg(f) = rg(A) = {rank_f}")

    print("\n--- 3) Relation matricielle et composantes x' et y' ---")
    x, y, z = sp.symbols('x y z')
    X = sp.Matrix([x, y, z])
    Y = A * X
    print(f"x' = {Y[0]}")
    print(f"y' = {Y[1]}")

if __name__ == "__main__":
    resolve_linear_map_IX()