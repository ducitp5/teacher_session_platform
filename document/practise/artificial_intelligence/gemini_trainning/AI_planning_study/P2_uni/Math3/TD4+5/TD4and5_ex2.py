import sympy as sp

def resolve_linear_map():
    # Matrix representation of the linear map f: R^3 -> R^2
    # f(x, y, z) = (x + z, x - y)
    Mf = sp.Matrix([
        [1,  0, 1],
        [1, -1, 0]
    ])

    print("--- 1) Noyau Ker f ---")
    # The kernel is the nullspace of the matrix A
    nullspace = Mf.nullspace()
    print(f"Base du noyau (Ker f) : {list(nullspace[0])}")

    print("\n--- 2) Rang de l'application et Surjectivité ---")
    # The rank of the linear map is the rank of its matrix
    Mf_rank = Mf.rank()
    print(f"Rang de l'application f : {Mf_rank}")

    # Check surjectivity: rank must equal the dimension of the codomain (R^2)
    dim_codomain = 2
    is_surjective = (Mf_rank == dim_codomain)

    if is_surjective:
        print(f"Conclusion : f est surjective car son rang ({Mf_rank}) est égal à la dimension de l'espace d'arrivée (R^2).")
    else:
        print("Conclusion : f n'est pas surjective.")

if __name__ == "__main__":
    resolve_linear_map()