import sympy as sp

def solve_example_4():

    Mf = sp.Matrix([
        [1, 0, -1],
        [1, 1, 0],
        [0, -1, -1]
    ])
    print("Mf :")
    sp.pprint(Mf)

    # Cơ sở (alpha)
    a1 = sp.Matrix([1, 1, 1])
    a2 = sp.Matrix([-1, 1, 2])
    a3 = sp.Matrix([1, 2, 3])

    alpha_matric = sp.Matrix.hstack(a1, a2, a3)

    print("alpha_matric :")
    sp.pprint(alpha_matric)

    # Cơ sở (beta) - lập ma trận chuyển cơ sở beta từ các véc-tơ cột
    b1 = sp.Matrix([0, 1, 1])
    b2 = sp.Matrix([1, 0, 1])
    b3 = sp.Matrix([1, 1, 0])
    beta = sp.Matrix.hstack(b1, b2, b3)
    print("beta :")
    sp.pprint(beta)

    print("beta_det :")
    sp.pprint(beta.det())

    beta_inv = beta.inv()
    print("beta_inv :")
    sp.pprint(beta_inv)


    Mf_anpha = Mf * alpha_matric
    print("\nMf_anpha:")
    sp.pprint(Mf_anpha)

    MM2 =  beta_inv * Mf_anpha
    print("\nMM2:")
    sp.pprint(MM2)

if __name__ == "__main__":
    solve_example_4()