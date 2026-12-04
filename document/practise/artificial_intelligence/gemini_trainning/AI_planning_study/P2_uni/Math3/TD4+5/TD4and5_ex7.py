import sympy as sp

def resolve_matrix_powers_VII():
    J = sp.Matrix([
        [0,  0, 0],
        [2,  0, 0],
        [1, -1, 0]
    ])

    J2 = J**2
    J3 = J**3

    print("--- J^2 ---")
    sp.pprint(J2)

    print("\n--- J^3 ---")
    sp.pprint(J3)

    print("\n--- Généralisation pour tout n >= 3 ---")
    if J3.is_zero_matrix:
        print("J est nilpotente d'indice 3 (J^3 = 0).")
        print("Pour tout entier n >= 3, J^n = O_3 (matrice nulle 3x3).")

if __name__ == "__main__":
    resolve_matrix_powers_VII()