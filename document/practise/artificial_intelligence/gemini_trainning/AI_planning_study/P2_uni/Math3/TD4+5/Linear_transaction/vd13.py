import sympy as sp

def diagonalize_example_13():
    A = sp.Matrix([
        [ 1,  3,  3],
        [-3, -5, -3],
        [ 3,  3,  1]
    ])

    print("--- 1. Kiểm tra đa thức đặc trưng ---")
    lam = sp.Symbol('lambda')
    char_poly = A.charpoly(lam)
    factor = sp.factor(char_poly.as_expr())
    print("P(lambda) =", )
    sp.pprint(factor)

    # Sympy hỗ trợ hàm kiểm tra và chéo hóa trực tiếp
    if A.is_diagonalizable():

        diagonalize = A.diagonalize()
        P, D = diagonalize
        print("\n=> Ma trận A chéo hóa được.")
        print("\nMa trận làm chéo P:")
        sp.pprint(P)
        print("\nMa trận đường chéo D:")
        sp.pprint(D)

        # Kiểm tra đẳng thức P * D * P^-1 == A
        print("\nKiểm tra lại P * D * P^-1 == A:", P * D * P.inv() == A)
        sp.pprint(P * D * P.inv())
    else:
        print("\n=> Ma trận A không chéo hóa được.")

if __name__ == "__main__":
    diagonalize_example_13()