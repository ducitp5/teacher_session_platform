import sympy as sp

def solve_example_7():

    # Định nghĩa ánh xạ f
    Mf = sp.Matrix([
        [1, 1, 1],
        [2, 1, -1],
        [3, 4, -1]
    ])

    print("Mf =")
    sp.pprint(Mf)
    # Câu A: Tính trực tiếp f(2, 1, 5)
    u = sp.Matrix([2, 1, 5])
    Mfu = Mf * (u)
    print(f"Mfu")
    sp.pprint(Mfu)

    # Câu B: Tìm ma trận A_E
    e1 = sp.Matrix([1, 1, 1])
    e2 = sp.Matrix([1, 2, 1])
    e3 = sp.Matrix([1, 1, 2])
    E = sp.Matrix.hstack(e1, e2, e3)

    E_inv = E.inv()
    A_E = E_inv * Mf * E
    print("\nB) Ma trận A_E trong cơ sở E:")
    sp.pprint(A_E)
    #
    # # Câu C: Tính f(2, 1, 5) qua ma trận A_E

    print("\nC: Tính f(2, 1, 5) qua ma trận A_E")
    u_E = E.LUsolve(u)    # E_inv * u
    fu_E = A_E * u_E        # E_inv*Mf*E * E_inv*u = E_inv*Mf*u
    f_u_matrix = E * fu_E # E *  E_inv*Mf*u = Mf * u
    sp.pprint(f_u_matrix)

if __name__ == "__main__":
    solve_example_7()