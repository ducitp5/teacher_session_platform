import sympy as sp

def resolve_linear_systems():
    print("--- 1) V1 = (2, 1, 0), V2 = (1, 0, -1), V3 = (0, 1, 2) ---")
    V1_1 = sp.Matrix([2, 1, 0])
    V2_1 = sp.Matrix([1, 0, -1])
    V3_1 = sp.Matrix([0, 1, 2])
    M1 = sp.Matrix.hstack(V1_1, V2_1, V3_1)
    print(f"M1")
    sp.pprint(M1)
    rank1 = M1.rank()

    print(f"Rang du système : {rank1}")
    if rank1 == 3:
        print("Statut : Le système est libre (linéairement indépendant).")
    else:
        print("Statut : Le système est lié (linéairement dépendant).")
        nullspace = M1.nullspace()
        print(f"nullspace")
        sp.pprint(nullspace)
        for ns_vec in nullspace:
            lcm = sp.lcm([sp.fraction(val)[1] for val in ns_vec])
            scaled_vec = ns_vec * lcm
            print(f"Relation linéaire : ({scaled_vec[0]})*V1 + ({scaled_vec[1]})*V2 + ({scaled_vec[2]})*V3 = 0")


    print("\n--- 2) B1 = (1, 1, 1), B2 = (0, 1, -1), B3 = (2, -1, 1) ---")
    B1 = sp.Matrix([1, 1, 1])
    B2 = sp.Matrix([0, 1, -1])
    B3 = sp.Matrix([2, -1, 1])
    M2 = sp.Matrix.hstack(B1, B2, B3)
    print(f"M2")
    sp.pprint(M2)
    det2 = M2.det()

    print(f"Déterminant de la matrice formée par (B1, B2, B3) : {det2}")
    if det2 != 0:
        print("Statut : Ce système constitue une base de R^3.")
    else:
        print("Statut : Ce système ne constitue PAS une base de R^3.")


    print("\n--- 3) Ensemble E = {(x, y, z) in R^3 | x + 2y - z = 0} ---")
    print("Statut : C'est un sous-espace vectoriel de R^3 (défini par une équation linéaire homogène).")
    # x + 2y - z = 0 => z = x + 2y
    # Vecteur type : (x, y, x + 2y) = x(1, 0, 1) + y(0, 1, 2)
    base_E = [sp.Matrix([1, 0, 1]), sp.Matrix([0, 1, 2])]
    print(f"base_E")
    sp.pprint(base_E)
    print(f"Dimension : {len(base_E)}")
    print(f"Base construite : {list(base_E[0])}, {list(base_E[1])}")


    print("\n--- 4a) Ensemble F = {(x, y, z) in R^3 | x - y = 0 et x + z = 0} ---")
    print("Statut : C'est un sous-espace vectoriel de R^3 (système d'équations linéaires homogènes).")
    # x = y et z = -x
    # Vecteur type : (x, x, -x) = x(1, 1, -1)
    base_F = [sp.Matrix([1, 1, -1])]
    print(f"Dimension : {len(base_F)}")
    print(f"Base construite : {list(base_F[0])}")


    print("\n--- 4b) Ensemble G = {(x, y, z) in R^3 | x^2 - z^2 = 0} ---")
    print("Statut : Ce n'est PAS un sous-espace vectoriel de R^3.")
    print("Justification : L'équation x^2 - z^2 = 0 n'est pas linéaire.")
    print("Contre-exemple (stabilité par addition) :")
    print("u = (1, 0, 1) appartient à G (1^2 - 1^2 = 0).")
    print("v = (1, 0, -1) appartient à G (1^2 - (-1)^2 = 0).")
    print("Mais u + v = (2, 0, 0) n'appartient pas à G (2^2 - 0^2 = 4 != 0).")

if __name__ == "__main__":
    resolve_linear_systems()