import sympy as sp

def resolve_polynomial_map_XI():
    x, lam, mu = sp.symbols('x lambda mu')
    a0, a1, a2, b0, b1, b2 = sp.symbols('a0 a1 a2 b0 b1 b2')

    # Définition de l'application f(p(x)) = x * p(x) - p'(x)
    def f(p):
        return sp.expand(x * p - sp.diff(p, x))

    print("--- 1) Vérification de la linéarité et du degré ---")
    p = a0 + a1*x + a2*x**2
    q = b0 + b1*x + b2*x**2

    # Vérification du degré maximal dans P_3[x]
    deg_fp = sp.degree(f(p), gen=x)
    print(f"Degré maximal de f(p(x)) pour p dans P_2[x] : {deg_fp} (donc f(p) appartient à P_3[x])")

    # Vérification f(lam*p + mu*q) == lam*f(p) + mu*f(q)
    is_linear = sp.simplify(f(lam*p + mu*q) - (lam*f(p) + mu*f(q))) == 0
    print(f"f est linéaire : {is_linear}\n")

    print("--- 2) Matrice A associée à f ---")
    basis_P2 = [1, x, x**2]
    cols = []
    for poly in basis_P2:
        img = f(poly)
        # Coordonnées dans la base canonique {1, x, x^2, x^3} de P_3[x]
        coords = sp.Matrix([img.coeff(x, i) for i in range(4)])
        cols.append(coords)

    A = sp.Matrix.hstack(*cols)
    print("Matrice A (4x3) :")
    sp.pprint(A)

    print("\n--- 3) Nature de l'application f ---")
    rank_f = A.rank()
    dim_ker = len(A.nullspace())
    dim_depart = 3   # dim(P_2[x]) = 3
    dim_arrivee = 4  # dim(P_3[x]) = 4

    is_injective = (dim_ker == 0)
    is_surjective = (rank_f == dim_arrivee)
    is_bijective = is_injective and is_surjective

    print(f"rg(f) = {rank_f}, dim(Ker f) = {dim_ker}")
    print(f"Injective  : {is_injective}")
    print(f"Surjective : {is_surjective}")
    print(f"Bijective  : {is_bijective}")

    x = sp.Symbol('x')

    # Ma trận A của ánh xạ f từ P_2[x] -> P_3[x]
    A = sp.Matrix([
        [0, -1,  0],
        [1,  0, -2],
        [0,  1,  0],
        [0,  0,  1]
    ])

    # Đa thức đầu vào p(x) = 2 - 3x + 4x^2 -> véc-tơ tọa độ [2, -3, 4]^T
    p_poly = 2 - 3*x + 4*x**2
    p_coords = sp.Matrix([2, -3, 4])

    # Tính tọa độ đầu ra qua ma trận A
    fp_coords = A * p_coords

    # Khôi phục đa thức đầu ra trong cơ sở {1, x, x^2, x^3}
    basis_P3 = [1, x, x**2, x**3]
    fp_from_matrix = sum(c * b for c, b in zip(fp_coords, basis_P3))

    # Tính trực tiếp bằng công thức f(p) = x*p(x) - p'(x)
    fp_direct = sp.expand(x * p_poly - sp.diff(p_poly, x))

    print("Tọa độ đầu ra [f(p)]_B' :", list(fp_coords))
    print("Đa thức qua ma trận A   :", fp_from_matrix)
    print("Đa thức tính trực tiếp  :", fp_direct)

if __name__ == "__main__":
    resolve_polynomial_map_XI()