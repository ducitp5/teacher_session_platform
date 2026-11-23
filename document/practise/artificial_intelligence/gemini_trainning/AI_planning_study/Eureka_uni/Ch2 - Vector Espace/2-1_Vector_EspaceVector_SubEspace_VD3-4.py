import sympy as sp
from sympy import Matrix

def find_vector_ranks():
    # --- Hệ a ---
    X1_a = sp.Matrix([2, 1, 3, 4])
    X2_a = sp.Matrix([1, 2, 0, 1])
    X3_a = sp.Matrix([-1, 1, -3, 0])

    # Tạo ma trận từ các véc-tơ cột và tính hạng
    A_a = sp.Matrix.hstack(X1_a, X2_a, X3_a)
    print("--- Hệ a ---")
    sp.pprint(A_a)
    print("--- A_a.echelon_form() ---")
    sp.pprint(A_a.echelon_form())
    print("--- rank A ---")
    rank_a = A_a.rank()

    print("--- Hệ a ---")
    print(f"Hạng của hệ véc-tơ a: {rank_a}\n")

    # --- Hệ b ---
    X1_b = sp.Matrix([2, 0, 1, 3, -1])
    X2_b = sp.Matrix([1, 1, 0, -1, 1])
    X3_b = sp.Matrix([0, -2, 1, 5, -3])
    X4_b = sp.Matrix([1, -3, 2, 9, -5])

    # Tạo ma trận từ các véc-tơ cột và tính hạng
    A_b = sp.Matrix.hstack(X1_b, X2_b, X3_b, X4_b)

    print("--- Hệ b ---")
    sp.pprint(A_b)
    print("--- A_b.echelon_form() ---")
    sp.pprint(A_b.echelon_form())

    rank_b = A_b.rank()

    print("--- Hệ b ---")
    print(f"Hạng của hệ véc-tơ b: {rank_b}")

if __name__ == "__main__":
    find_vector_ranks()