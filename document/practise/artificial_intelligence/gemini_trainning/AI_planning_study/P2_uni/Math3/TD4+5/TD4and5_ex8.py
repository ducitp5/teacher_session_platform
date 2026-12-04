import sympy as sp

def resolve_matrix_inverse_VIII():
    A = sp.Matrix([
        [1, 2, 1],
        [0, 4, 1],
        [2, 1, 1]
    ])

    print("--- 1) Vérification que A est régulière ---")
    det_A = A.det()
    print(f"det(A) = {det_A}")
    print(f"A est régulière (inversible) : {det_A != 0}\n")

    print("--- 2) Calcul de A^-1 par la méthode directe ---")
    a, b, c, d, e, f, g, h, j = sp.symbols('a b c d e f g h j')
    A_inv_sym = sp.Matrix([
        [a, b, c],
        [d, e, f],
        [g, h, j]
    ])
    # Résolution de A * A^-1 = I_3
    equations = list(A * A_inv_sym - sp.eye(3))
    sol = sp.solve(equations, (a, b, c, d, e, f, g, h, j))
    A_inv_direct = A_inv_sym.subs(sol)
    sp.pprint(A_inv_direct)

    print("\n--- 3) Calcul de A^-1 par la méthode du pivot de Gauss ---")
    # Matrice augmentée [A | I_3] réduite sous forme échelonnée réduite (RREF)
    aug_matrix = A.row_join(sp.eye(3))
    rref_matrix, _ = aug_matrix.rref()
    A_inv_gauss = rref_matrix[:, 3:]
    sp.pprint(A_inv_gauss)

if __name__ == "__main__":
    resolve_matrix_inverse_VIII()