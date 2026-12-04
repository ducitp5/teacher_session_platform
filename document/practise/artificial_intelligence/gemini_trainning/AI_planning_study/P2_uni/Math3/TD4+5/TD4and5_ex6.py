import sympy as sp

def resolve_matrix_products_VI():
    A = sp.Matrix([
        [1, -3],
        [2, -6]
    ])
    B = sp.Matrix([
        [-6, 3],
        [-2, 1]
    ])

    AB = A * B
    BA = B * A

    print("--- Produit A.B ---")
    sp.pprint(AB)

    print("\n--- Produit B.A ---")
    sp.pprint(BA)

    print("\n--- Vérification des propriétés ---")
    print(f"A != 0 : {not A.is_zero_matrix}")
    print(f"B != 0 : {not B.is_zero_matrix}")
    print(f"A.B == 0 et B.A == 0 : {AB.is_zero_matrix and BA.is_zero_matrix}")
    print(f"det(A) = {A.det()}, det(B) = {B.det()}")

if __name__ == "__main__":
    resolve_matrix_products_VI()