import sympy as sp

def solve_example_6():

    # 1. Các cơ sở và ma trận đã cho
    e1, e2, e3 = sp.Matrix([1, 1, 1]), sp.Matrix([1, 0, 1]), sp.Matrix([1, 1, 0])
    u1, u2 = sp.Matrix([1, 1]), sp.Matrix([2, 1])

    E = sp.Matrix.hstack(e1, e2, e3)
    F = sp.Matrix.hstack(u1, u2)
    A_EF = sp.Matrix([[2, 1, -3], [0, 3, 4]])

    print("ab")
    print("E :")
    sp.pprint(E)

    Mf = F * A_EF * E.inv()
    print("Mf :")
    sp.pprint(Mf)

    V1 = sp.Matrix([3, 1, 5])

    f_V1 = Mf * V1

    print(f"f_V1 : {V1}")
    sp.pprint(f_V1)

    x1, x2, x3 = sp.symbols('x1 x2 x3')
    x = sp.Matrix([x1, x2, x3])

    print(f"x")
    sp.pprint(x)

    fx = Mf * x
    print(f"fx")
    sp.pprint(fx)

if __name__ == "__main__":
    solve_example_6()