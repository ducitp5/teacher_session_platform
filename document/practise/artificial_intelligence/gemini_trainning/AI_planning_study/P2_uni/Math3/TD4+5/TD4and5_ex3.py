import sympy as sp

def resolve_linear_map_III():
    # Define symbolic variables
    x, y, z = sp.symbols('x y z')
    v = sp.Matrix([x, y, z])

    # Images of the canonical basis vectors e1, e2, e3 form the columns of matrix A
    f_e1 = sp.Matrix([1, 0])
    f_e2 = sp.Matrix([1, 1])
    f_e3 = sp.Matrix([1, -1])
    A = sp.Matrix.hstack(f_e1, f_e2, f_e3)

    print("--- A ---")
    sp.pprint(A)
    print("--- 1) Composantes x' et y' de f(x, y, z) ---")
    image = A * v
    print(f"x' = {image[0]}")
    print(f"y' = {image[1]}")

    print("\n--- 2) Noyau Ker f et nature de l'application f ---")
    # Kernel (nullspace of A)
    ker_basis = A.nullspace()
    print(f"Base du noyau (Ker f) : {list(ker_basis[0])}")

    # Rank and nature of f
    dim_ker = len(ker_basis)
    rank_f = A.rank()
    dim_codomain = A.rows  # dim(R^2) = 2

    is_injective = (dim_ker == 0)
    is_surjective = (rank_f == dim_codomain)
    is_bijective = is_injective and is_surjective

    print(f"dim(Ker f) = {dim_ker}, rg(f) = {rank_f}")
    print(f"Injective  : {is_injective}")
    print(f"Surjective : {is_surjective}")
    print(f"Bijective  : {is_bijective}")

if __name__ == "__main__":
    resolve_linear_map_III()