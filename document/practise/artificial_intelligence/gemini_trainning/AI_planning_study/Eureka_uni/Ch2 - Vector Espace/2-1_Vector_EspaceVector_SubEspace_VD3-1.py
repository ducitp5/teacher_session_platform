import sympy as sp

# Define the vectors from the problem
P1 = sp.Matrix([1, 2, 3])
P2 = sp.Matrix([1, 3, -2])
P3 = sp.Matrix([2, 3, -1])
X = sp.Matrix([2, -3, 17])

# a) Prove the system is a basis by checking the determinant of the basis matrix
P_matrix = sp.Matrix.hstack(P1, P2, P3)
print("--- Matrix system ---")
sp.pprint(P_matrix)

det_P = P_matrix.det()

print("--- Phần a: Chứng minh cơ sở ---")
print(f"Định thức của ma trận P: {det_P}")
if det_P != 0:
    print("Kết luận: Hệ véc-tơ tạo thành một cơ sở của R^3 vì định thức khác 0.\n")

# b) Find coordinates of X in this basis
print("--- Phần b: Tìm tọa độ của véc-tơ X ---")
coords = P_matrix.LUsolve(X)
sp.pprint(coords)
print(f"Tọa độ của X trong cơ sở (P1, P2, P3) là: c1={coords[0]}, c2={coords[1]}, c3={coords[2]}")

print("--- Check P_matrix * X---")
sp.pprint(P_matrix * coords)

A = sp.Matrix.hstack(P_matrix, X)

print("--- sp.Matrix.hstack(P_matrix, X) _--")
sp.pprint(A)
A_rref, pivot = A.rref()
sp.pprint(A_rref)
