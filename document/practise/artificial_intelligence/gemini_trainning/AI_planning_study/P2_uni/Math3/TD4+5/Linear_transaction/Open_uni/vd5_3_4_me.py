import sympy as sp
from pydantic.v1 import BaseConfig


def solve_example_5_3_4():
    # Định nghĩa ánh xạ tuyến tính T: R^3 -> R^2, T(x, y, z) = (x, y)

    # Cơ sở S của R^3
    v1 = sp.Matrix([1, 0, 0])
    v2 = sp.Matrix([1, 1, 0])
    v3 = sp.Matrix([-1, 0, 1])
    Base_S = sp.Matrix.hstack(v1, v2, v3)

    print("Base_S:")
    sp.pprint(Base_S)

    Base_S_inv = Base_S.inv()
    print("Base_S_inv:")
    sp.pprint(Base_S_inv)

    print("=====================================:")

    T = sp.Matrix([
        [1, 0, 0],
        [0, 1, 0]
    ])

    print("T:")
    sp.pprint(T)

    # Cơ sở S' của R^2
    vp1 = sp.Matrix([2, 1])
    vp2 = sp.Matrix([1, 1])
    Base_S_prime = sp.Matrix.hstack(vp1, vp2)
    print("Base_S_prime:")
    sp.pprint(Base_S_prime)

    # --- (1) Tìm ma trận Base_S_prime_inv của T đối với cặp cơ sở (S, S')
    Base_S_prime_inv = Base_S_prime.inv()
    print("(1) Base_S_prime_inv:")
    sp.pprint(Base_S_prime_inv)

    print("=====================================:")

    T_Base_S = T * Base_S
    print("(1) T_Base_S:")
    sp.pprint(T_Base_S)

    A = Base_S_prime_inv * T * Base_S

    print("A:")
    sp.pprint(A)

    X = sp.Matrix([1, 2, 3])
    print("X:")
    sp.pprint(X)

    Y = A * X
    print("Y:")
    sp.pprint(Y)



if __name__ == "__main__":
    solve_example_5_3_4()