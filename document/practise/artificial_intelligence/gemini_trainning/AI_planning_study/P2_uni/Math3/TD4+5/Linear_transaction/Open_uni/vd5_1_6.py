import sympy as sp

def solve_example_5_1_6():
    # Khai báo biến tượng trưng (x, y, z)
    x, y, z = sp.symbols('x y z')
    X = sp.Matrix([x, y, z])

    # Cơ sở B = {v1, v2, v3}
    v1 = sp.Matrix([1, 1, 0])
    v2 = sp.Matrix([0, 1, 1])
    v3 = sp.Matrix([1, 0, 1])

    #  Lập ma trận cơ sở P (cột là v1, v2, v3)
    Base_V = sp.Matrix.hstack(v1, v2, v3)
    print("Base_V = (v1, v2, v3):")
    sp.pprint(Base_V)

    Base_V_inv = Base_V.inv()
    print("Base_V_inv:")
    sp.pprint(Base_V_inv)

    # Ảnh tương ứng f(v1), f(v2), f(v3)
    fv1 = sp.Matrix([1, 1, 1])
    fv2 = sp.Matrix([0, 0, 1])
    fv3 = sp.Matrix([1, 2, 1])

    # và ma trận ảnh Base_fV (cột là f(v1), f(v2), f(v3))
    Base_fV = sp.Matrix.hstack(fv1, fv2, fv3)
    print("Base_fV = (fv1, fv2, fv3):")
    sp.pprint(Base_fV)

    print("Base_fV * Base_V_inv:")
    sp.pprint(Base_fV * Base_V_inv)

    print("===========================================================")

    # Cách 1: Tìm tọa độ của X = (x, y, z) theo cơ sở B: [X]_Base_V = Base_V_inv * X
    coords_B = Base_V.LUsolve(X)  ## coords_B = Base_V_inv * X
    print("coords_B = P.LUsolve(X):")
    sp.pprint(coords_B)

    # Tính f(X) = c1*f(v1) + c2*f(v2) + c3*f(v3) = Base_fV * [X]_B
    f_X = Base_fV * coords_B  ## A * X = f_x = Base_fV * Base_V_inv * X
    print("f_X = Base_fV * coords_B:")
    sp.pprint(f_X)

    print("===========================================================")

    # Cách 2:        Base_fV = A * Base_V
    # Tìm ma trận chính tắc A = Base_fV * Base_V_inv, khi đó f(X) = A * X
    A_standard = Base_fV * Base_V.inv()

    print("Ma trận chính tắc A của ánh xạ f:")
    sp.pprint(A_standard)

    print("\nCông thức ánh xạ tuyến tính f(x, y, z):")
    sp.pprint(sp.simplify(f_X))

if __name__ == "__main__":
    solve_example_5_1_6()