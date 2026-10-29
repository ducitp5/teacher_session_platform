import sympy as sp

def analyze_subspaces():
    print("--- Ensemble E ---")
    # L'équation 2x + y + z = 0 se traduit par la matrice [2, 1, 1]
    A_E = sp.Matrix([[2, 1, 1]])
    base_E = A_E.nullspace()
    print("nullspace Base :")
    sp.pprint(base_E)
    print("Statut : Sous-espace vectoriel (équation linéaire homogène).")
    print(f"Dimension : {len(base_E)}")

    print("\n--- Ensemble F ---")
    # Le système x - 2z = 0 et y + z = 0 se traduit par la matrice associée
    A_F = sp.Matrix([
        [1, 0, -2],
        [0, 1,  1]
    ])
    base_F = A_F.nullspace()
    print("Statut : Sous-espace vectoriel (système d'équations linéaires homogènes).")
    print(f"Dimension : {len(base_F)}")
    print("Base :")
    sp.pprint(base_F)

    print("\n--- Ensemble G ---")
    print("Statut : N'est PAS un sous-espace vectoriel.")
    print("Justification logique : L'équation y^2 - 2z = 0 n'est pas linéaire.")
    print("Contre-exemple (stabilité par loi externe) :")
    print("Le vecteur u = (0, 2, 2) appartient à G (2^2 - 2(2) = 0).")
    print("Le vecteur 2u = (0, 4, 4) n'appartient pas à G (4^2 - 2(4) = 8 != 0).")

if __name__ == "__main__":
    analyze_subspaces()