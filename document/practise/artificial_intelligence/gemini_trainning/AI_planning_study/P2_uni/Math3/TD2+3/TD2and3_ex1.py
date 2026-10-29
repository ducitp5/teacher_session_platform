import sympy as sp

# Define the 4 systems of vectors
vectorSystems = {
    1: [(1, 0, -4), (0, 1, 3), (1, 1, 1)],
    2: [(1, 2, 0), (2, 1, 1), (0, -3, 1)],
    3: [(0, 0, 0), (1, 1, 1), (0, 1, 1)],
    4: [(2, -1, 3), (-4, 2, -6), (6, -3, 9)]
}

for idx, vectorSystem in vectorSystems.items():

    print(f"--- Système {idx} ---")

    # Construct a matrix with vectors as columns
    S = sp.Matrix(vectorSystem)
    # sp.pprint(S)
    vectorSpace = S.T
    # print(f"A: {A}")
    sp.pprint(vectorSpace)
    rank = vectorSpace.rank()

    print(f"Rang: {rank}")

    if rank == 3:
        print("Statut: Libre (Système de vecteurs linéairement indépendants)\n")
    else:
        print("Statut: Lié (Système de vecteurs linéairement dépendants)")
        # Find the linear relation by extracting the basis of the nullspace
        nullspace = vectorSpace.nullspace()
        # nullspace = [sp.Matrix([[3,4,5]])]
        print(f"nullspace: ")
        sp.pprint(nullspace)

        for ns_vec in nullspace:
            # lcm = None
            # for val in ns_vec:
            #     sp.pprint(val)
            #     fraction = sp.fraction(val)
            #     lcc = fraction[1]
            #     lc = [lcc]
            #     # Scale fractions to integer coefficients
            #     lcm = sp.lcm(
            #         lc
            #     )
            # scaled_vec = ns_vec * lcm
            # print(f"Relation linéaire: ({scaled_vec[0]})*V1 + ({scaled_vec[1]})*V2 + ({scaled_vec[2]})*V3 = 0")

            sp.pprint(vectorSpace)
            print( "x" )
            sp.pprint(ns_vec)
            print( "=" )

            sp.pprint(vectorSpace * ns_vec)
        print("\n")