import sympy as sp

def resolve_exercice_X():
    print("--- 1) Indépendance et base pour (V1, V2, V3) ---")
    V1 = sp.Matrix([1, 0, 1, 0])
    V2 = sp.Matrix([0, 1, 0, 1])
    V3 = sp.Matrix([1, 1, 1, 2])

    M1 = sp.Matrix.hstack(V1, V2, V3)
    print(f"M1")
    sp.pprint(M1)

    rank1 = M1.rank()

    print(f"Rang du système (V1, V2, V3) : {rank1}")
    if rank1 == 3:
        print("Statut : Linéairement indépendants.")
    else:
        print("Statut : Linéairement dépendants.")

    if rank1 == 4:
        print("Le système constitue une base de R^4.")
    else:
        print("Le système ne constitue PAS une base de R^4 (dimension insuffisante).")

    print("\n--- 2) Construction d'une base de R^4 ---")
    base_canonique = sp.eye(4)
    print(f"base_canonique")
    sp.pprint(base_canonique)

    for i in range(4):
        e_i = base_canonique.col(i)
        M_test = sp.Matrix.hstack(M1, e_i)
        if M_test.rank() == 4:
            print(f"Vecteur ajouté pour former une base : e{i+1} = {list(e_i)}")
            print("La famille {V1, V2, V3, e_i} est une base de R^4.")
            break

    print("\n--- 3) Statut, relation linéaire et rang de (X1, X2, X3) ---")
    X1 = sp.Matrix([1, -1, 0, 2])
    X2 = sp.Matrix([0, 3, 1, 1])
    X3 = sp.Matrix([2, 1, 1, 5])

    M3 = sp.Matrix.hstack(X1, X2, X3)
    print(f"M3")
    sp.pprint(M3)

    rank3 = M3.rank()

    print(f"Rang du système (X1, X2, X3) : {rank3}")
    if rank3 == 3:
        print("Statut : Libres.")
    else:
        print("Statut : Liés.")
        nullspace = M3.nullspace()
        print(f"nullspace")
        sp.pprint(nullspace)
        for ns_vec in nullspace:
            lcm = sp.lcm([sp.fraction(val)[1] for val in ns_vec])
            scaled = ns_vec * lcm
            print(f"Relation linéaire : ({scaled[0]})*X1 + ({scaled[1]})*X2 + ({scaled[2]})*X3 = 0")

    print("\n--- 4) Sous-espace vectoriel E ---")
    print("Statut : E est un s.e.v car il est défini par des équations linéaires homogènes.")
    # Matrice des coefficients du système: x = 0 et y - z - 2t = 0
    A_E = sp.Matrix([
        [1, 0,  0,  0],
        [0, 1, -1, -2]
    ])
    base_E = A_E.nullspace()

    print(f"Dimension de E : {len(base_E)}")
    print(f"Base de E : {list(base_E[0])}, {list(base_E[1])}")

if __name__ == "__main__":
    resolve_exercice_X()