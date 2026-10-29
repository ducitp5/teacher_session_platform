import sympy as sp

def resoudre_base_parametree():
    # Définition du paramètre réel m
    m = sp.Symbol('m', real=True)

    # Définition des vecteurs
    V1 = sp.Matrix([1, 0, 1])
    V2 = sp.Matrix([m, 1, 0])
    V3 = sp.Matrix([2, m, 1])

    # Création de la matrice avec les vecteurs en colonnes
    A = sp.Matrix.hstack(V1, V2, V3)
    print("matric A:")
    sp.pprint(A)

    # Calcul du déterminant
    det_A = A.det()

    print("--- Analyse du système {V1, V2, V3} ---")
    print("Déterminant de la matrice :")
    print(det_A)

    # Recherche des valeurs qui annulent le déterminant (qui rendent la famille liée)
    valeurs_interdites = sp.solve(det_A, m)

    print(f"\nLe déterminant s'annule pour m = {valeurs_interdites}")
    print(f"Le système constitue une base de R^3 pour m ∈ R \ {{{', '.join(map(str, valeurs_interdites))}}}.")

if __name__ == "__main__":
    resoudre_base_parametree()