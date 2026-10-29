import sympy as sp

def resolve_euclidean_space():
    # Définition des vecteurs
    B1 = sp.Matrix([0, 1, 1])
    B2 = sp.Matrix([1, 1, -1])
    B3 = sp.Matrix([-2, 1, -1])

    print("--- 1) Montrer que ces vecteurs sont orthogonaux deux à deux ---")
    # Le produit scalaire (dot product) doit être nul
    dot_12 = B1.dot(B2)
    dot_13 = B1.dot(B3)
    dot_23 = B2.dot(B3)

    print(f"B1.B2 = {dot_12}")
    print(f"B1.B3 = {dot_13}")
    print(f"B2.B3 = {dot_23}")
    if dot_12 == 0 and dot_13 == 0 and dot_23 == 0:
        print("Conclusion : Les vecteurs sont orthogonaux deux à deux.\n")

    print("--- 2) Calculer la norme de chacun de ces vecteurs ---")
    norm_B1 = B1.norm()
    norm_B2 = B2.norm()
    norm_B3 = B3.norm()

    print(f"||B1|| = {norm_B1}")
    print(f"||B2|| = {norm_B2}")
    print(f"||B3|| = {norm_B3}\n")

    print("--- 3) Construire une base orthonormale de R^3 ---")
    # Pour construire une base orthonormale, on divise chaque vecteur par sa norme
    U1 = B1 / norm_B1
    U2 = B2 / norm_B2
    U3 = B3 / norm_B3

    print("Vecteurs de la base orthonormale (U1, U2, U3) :")
    print("U1 ="); sp.pprint(U1.T)
    print("U2 ="); sp.pprint(U2.T)
    print("U3 ="); sp.pprint(U3.T)

if __name__ == "__main__":
    resolve_euclidean_space()