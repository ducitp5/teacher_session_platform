import sympy as sp

def resolve_matrix_products():
    # Définition des matrices
    A = sp.Matrix([
        [2, 1,  1],
        [1, 0, -1]
    ])
    B = sp.Matrix([
        [0,  1],
        [3, -2],
        [1,  4]
    ])
    C = sp.Matrix([
        [1, -1],
        [2,  3]
    ])
    D = sp.Matrix([
        [1,  4, 0],
        [0, -2, 1],
        [2,  2, 3]
    ])

    # Liste des produits à tester : (nom, matrice_gauche, matrice_droite)
    products = [
        ("A.B",  A,   B),
        ("A.C",  A,   C),
        ("B.D",  B,   D),
        ("tB.A", B.T, A),
        ("C^2",  C,   C),
        ("B^2",  B,   B)
    ]

    for name, M1, M2 in products:
        print(f"--- {name} ---")
        if M1.cols == M2.rows:
            res = M1 * M2
            print(f"Produit défini ({M1.shape} x {M2.shape} -> {res.shape}) :")
            sp.pprint(res)
        else:
            print(f"Produit impossible : dimensions incompatibles ({M1.shape} et {M2.shape}).")
        print()

if __name__ == "__main__":
    resolve_matrix_products()