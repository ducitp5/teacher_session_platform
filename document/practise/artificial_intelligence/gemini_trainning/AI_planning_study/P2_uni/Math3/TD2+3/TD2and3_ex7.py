import sympy as sp

def resolve_subspace_sums():
    # Définition des vecteurs
    V1 = sp.Matrix([1, 0, 1])
    V2 = sp.Matrix([0, 1, 0])
    V3 = sp.Matrix([0, -1, 1])
    V4 = sp.Matrix([1, 3, 1])

    print("--- 1) Montrer que R^3 = E1 + E2 ---")
    # L'espace E1 + E2 est engendré par la réunion des générateurs de E1 et E2
    M_sum1 = sp.Matrix.hstack(V1, V2, V3, V4)
    print("M_sum1 :")
    sp.pprint(M_sum1)

    rank_sum1 = M_sum1.rank()
    print(f"Rang de la matrice formée par (V1, V2, V3, V4) : {rank_sum1}")
    if rank_sum1 == 3:
        print("Conclusion : Les vecteurs engendrent un espace de dimension 3, donc R^3 = E1 + E2.\n")

    print("--- 2) Montrer que R^3 = E2 ⊕ E3 ---")
    # E2 est engendré par V3 et V4. E3 est engendré par V1.
    # Pour que la somme soit directe et égale à R^3, il faut que la base de E2
    # et la base de E3, réunies, forment une base de R^3.
    M_sum2 = sp.Matrix.hstack(V3, V4, V1)
    print("M_sum2 :")
    sp.pprint(M_sum2)
    det_sum2 = M_sum2.det()
    rank_E2 = sp.Matrix.hstack(V3, V4).rank()

    print(f"Dimension de E2 (rang de V3, V4) : {rank_E2}")
    print(f"Déterminant de la matrice (V3, V4, V1) : {det_sum2}")
    if det_sum2 != 0:
        print("Conclusion : Le déterminant est non nul, donc (V3, V4, V1) est une base de R^3.")
        print("Puisque l'intersection est réduite au vecteur nul (somme des dimensions = dimension totale), R^3 = E2 ⊕ E3.")

if __name__ == "__main__":
    resolve_subspace_sums()