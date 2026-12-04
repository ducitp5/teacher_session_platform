import sympy as sp

def resolve_endomorphism_IV():
    m = sp.Symbol('m', real=True)

    # Matrice de l'endomorphisme f dans la base canonique de R^3
    A = sp.Matrix([
        [1, m, 2],
        [0, 1, m],
        [1, 0, 1]
    ])

    print("--- 1) Déterminant et valeurs critiques de m ---")
    det_A = sp.factor(A.det())
    critical_values = sp.solve(det_A, m)
    print(f"det(A) = {det_A}")
    print(f"Valeurs critiques (det = 0) : m = {critical_values}\n")

    print("--- Cas général : m != -1 et m != 1 ---")
    print("Ker f = {(0, 0, 0)}, rg(f) = 3")
    print("Nature : f est bijectif (automorphisme de R^3).\n")

    print("--- 2) Étude des cas où f n'est pas bijectif ---")
    for val in critical_values:
        A_val = A.subs(m, val)
        ker_basis = A_val.nullspace()
        im_basis = A_val.columnspace()
        rank_f = A_val.rank()

        print(f"=== Cas m = {val} ===")
        print(f"Base de Ker f : {[list(v) for v in ker_basis]}")
        print(f"Rang de f     : {rank_f}")
        print("Nature        : f n'est ni injectif, ni surjectif, ni bijectif.")
        print(f"Base de Im f  : {[list(v) for v in im_basis]}\n")

if __name__ == "__main__":
    resolve_endomorphism_IV()