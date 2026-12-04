import sympy as sp

def resolve_linear_map_XII():
    x, y, z = sp.symbols('x y z')

    # Définition de l'application linéaire f : R^3 -> R^2
    def f(vec):
        return sp.Matrix([
            vec[0] + 2*vec[1] - vec[2],
            2*vec[0] - vec[1] + 3*vec[2]
        ])

    # Vecteurs de la base canonique de R^3
    e1 = sp.Matrix([1, 0, 0])
    e2 = sp.Matrix([0, 1, 0])
    e3 = sp.Matrix([0, 0, 1])

    # Matrice A associée à f dans les bases canoniques
    A = sp.Matrix.hstack(f(e1), f(e2), f(e3))

    print("--- 1) Noyau Ker f et base ---")
    ker_basis = A.nullspace()
    print(f"Base de Ker f : {[list(v) for v in ker_basis]}")

    print("\n--- 2) Rang de f, Im f et nature de f ---")
    rank_f = A.rank()
    dim_ker = len(ker_basis)
    dim_codomain = 2  # dim(R^2)

    print(f"rg(f) = {rank_f}")
    print(f"dim(Im f) = {rank_f} = dim(R^2) => Im f = R^2")
    print(f"Injective  : {dim_ker == 0}")
    print(f"Surjective : {rank_f == dim_codomain}")
    print(f"Bijective  : {(dim_ker == 0) and (rank_f == dim_codomain)}")

    print("\n--- 3) Images de la base canonique et matrice A ---")
    print(f"f(e1) = {list(f(e1))}")
    print(f"f(e2) = {list(f(e2))}")
    print(f"f(e3) = {list(f(e3))}")
    print("Matrice A :")
    sp.pprint(A)

    print("\n--- 4) Composée h = g o f : matrice C et composantes (x'', y'') ---")
    B = sp.Matrix([
        [2,  1],
        [1, -1]
    ])
    C = B * A
    print("Matrice C = B * A :")
    sp.pprint(C)

    X = sp.Matrix([x, y, z])
    X_second = C * X
    print(f"x'' = {X_second[0]}")
    print(f"y'' = {X_second[1]}")

if __name__ == "__main__":
    resolve_linear_map_XII()