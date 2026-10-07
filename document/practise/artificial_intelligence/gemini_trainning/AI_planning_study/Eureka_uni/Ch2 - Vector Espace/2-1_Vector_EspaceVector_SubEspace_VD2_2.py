import sympy as sp

def analyze_linear_dependence():
    # Hệ véc-tơ a
    X1_a = sp.Matrix([2, 1, -1])
    X2_a = sp.Matrix([1, 5, -2])
    X3_a = sp.Matrix([3, -7, 2])
    system_A = sp.Matrix.hstack(X1_a, X2_a, X3_a)

    # Hệ véc-tơ b
    X1_b = sp.Matrix([1, 1, -1, -1])
    X2_b = sp.Matrix([2, 6, 3, 2])
    X3_b = sp.Matrix([5, 9, 0, -1])
    system_B = sp.Matrix.hstack(X1_b, X2_b, X3_b)

    systems = [('a', system_A), ('b', system_B)]

    for systemName, system in systems:
        rank = system.rank()
        nullspace = system.nullspace()

        print(f"--- Hệ {systemName} ---")
        sp.pprint(system)
        rref = system.echelon_form()
        print(f"rref : ")
        sp.pprint(rref)
        print(f"Hạng (Rank): {rank}")
        print(f"nullspace : ")
        sp.pprint(nullspace)

        system_shape = system.shape
        system_cols = system_shape[1]
        if rank == system_cols:
            print("Kết luận: Hệ Độc lập tuyến tính (Linearly Independent)\n")
        else:
            print("Kết luận: Hệ Phụ thuộc tuyến tính (Linearly Dependent)")
            ns_vec = nullspace[0]
            # Convert nullspace fractions to integers for clean output
            lcm = sp.lcm([sp.fraction(val)[1] for val in ns_vec])
            scaled_vec = ns_vec * lcm
            print(f"Mối liên hệ: ({scaled_vec[0]})*X1 + ({scaled_vec[1]})*X2 + ({scaled_vec[2]})*X3 = 0\n")
            result = scaled_vec[0]*system[0] + scaled_vec[1]*system[1] + scaled_vec[2]*system[2]
            print("check ")
            sp.pprint(result)

if __name__ == "__main__":
    analyze_linear_dependence()