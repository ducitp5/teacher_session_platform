import sympy as sp

# System (3)
A3 = sp.Matrix([
    [ 3, -1,  3],
    [-4,  2,  1],
    [-2,  1,  4],
    [10, -5, -6]
])

E3 = A3.echelon_form()
print("\nA3.echelon_form() =")
sp.pprint(E3)

rref3, pivot3 = A3.rref()
print("\nA3.rref() =")
sp.pprint(rref3)
print("\nA3 pivot =")
sp.pprint(pivot3)

b3 = sp.Matrix([1, 3, 4, -10])
print("\nb3 =")
sp.pprint(b3)

A3b3 = A3.row_join(b3)
print("\nA3.row_join(b3) =")
sp.pprint(A3b3)

E_A3b3 = A3b3.echelon_form()
print("\nA3b3.echelon_form() =")
sp.pprint(E_A3b3)

rref3, pivot3 = A3b3.rref()
print("\nA3b3.rref() =")
sp.pprint(rref3)
print("\nA3b3 pivot =")
sp.pprint(pivot3)

sol3 = sp.linsolve((A3, b3))


print("\nSystem (3) Solution:")
if not sol3:
    print("Inconsistent system (No solution)")
else:
    sp.pprint(sol3)


# =====================================================================
# 2. Vector Spaces from "Math licence"
# =====================================================================
print("\n\n=== PART 2: Vector Spaces from Math licence ===")

def analyze_vector_system(v1, v2, v3, system_num):
    # Form a matrix with vectors as columns
    M = sp.Matrix.hstack(sp.Matrix(v1), sp.Matrix(v2), sp.Matrix(v3))
    rank = M.rank()

    print(f"\nSystem {system_num}: V1={v1}, V2={v2}, V3={v3}")
    print(f"Rang (Rank): {rank}")

    if rank == 3:
        print("Status: Libre (Linearly Independent)")
        print("Relation: None (Trivial only: c1=c2=c3=0)")
    else:
        print("Status: Lié (Linearly Dependent)")
        # Find the null space to get the linear relation
        null_space = M.nullspace()
        if null_space:
            # The null space gives us a vector [c1, c2, c3]^T such that c1*V1 + c2*V2 + c3*V3 = 0
            relation_coeffs = null_space[0]
            # Multiply by common denominator to get clean integers if necessary
            # For display purposes, we can just print the raw coefficients
            c1, c2, c3 = relation_coeffs[0], relation_coeffs[1], relation_coeffs[2]
            print(f"Linear Relation: ({c1})*V1 + ({c2})*V2 + ({c3})*V3 = 0")

# 1)
v1_1, v2_1, v3_1 = [1, 0, -4], [0, 1, 3], [1, 1, 1]
analyze_vector_system(v1_1, v2_1, v3_1, 1)

# 2)
v1_2, v2_2, v3_2 = [1, 2, 0], [2, 1, 1], [0, -3, 1]
analyze_vector_system(v1_2, v2_2, v3_2, 2)

# 3)
v1_3, v2_3, v3_3 = [0, 0, 0], [1, 1, 1], [0, 1, 1]
analyze_vector_system(v1_3, v2_3, v3_3, 3)

# 4)
v1_4, v2_4, v3_4 = [2, -1, 3], [-4, 2, -6], [6, -3, 9]
analyze_vector_system(v1_4, v2_4, v3_4, 4)