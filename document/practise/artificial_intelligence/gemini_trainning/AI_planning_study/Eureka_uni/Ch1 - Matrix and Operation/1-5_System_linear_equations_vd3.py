import sympy as sp

print("=== Solution for image_bb51a5.png (Cramer's Rule) ===")
# Let x, y, z be the amount of materials A, B, C (in 1000g or kg units) needed for 1 product.
# The system of equations based on nutrient requirements for 1 product:
# 36x + 51y + 14z = 35 (Protein)
# 52x + 34y + 74z = 45 (Carbohydrate)
# 20x + 17y +  6z = 15 (Fat)

# 1. Define the coefficient matrix A and constants vector B
A = sp.Matrix([
    [36, 51, 14],
    [52, 34, 74],
    [20, 17,  6]
])
B = sp.Matrix([35, 45, 15])

# Calculate the main determinant (D)
D = A.det()
print(f"Main Determinant (D) = {D}")

if D != 0:
    # 2. Form matrices Ax, Ay, Az by replacing columns with B
    Ax = A.copy()
    Ax[:, 0] = B
    Dx = Ax.det()

    Ay = A.copy()
    Ay[:, 1] = B
    Dy = Ay.det()

    Az = A.copy()
    Az[:, 2] = B
    Dz = Az.det()

    # 3. Apply Cramer's Rule to find materials for 1 product
    x = Dx / D
    y = Dy / D
    z = Dz / D

    print(f"\nMaterials required for 1 product (in kg):")
    print(f"Material A (x) = {x} kg")
    print(f"Material B (y) = {y} kg")
    print(f"Material C (z) = {z} kg")

    # 4. Scale up for 8000 products
    target_products = 8000
    total_A = x * target_products
    total_B = y * target_products
    total_C = z * target_products

    print(f"\nTotal materials required to produce {target_products} products:")
    print(f"Material A: {total_A} kg")
    print(f"Material B: {total_B} kg")
    print(f"Material C: {total_C} kg")
else:
    print("Determinant is 0. Cramer's rule cannot uniquely solve this system.")


print("\n" + "="*50)
print("=== Vector Systems from 'Math licence' ===")
def check_vector_independence(vectors, system_id):
    # Form matrix with vectors as column vectors
    M = sp.Matrix.hstack(*[sp.Matrix(v) for v in vectors])
    rank = M.rank()
    num_vectors = len(vectors)

    status = "Libre (Linearly Independent)" if rank == num_vectors else "Lié (Linearly Dependent)"
    print(f"System {system_id}: Rank = {rank} -> {status}")

# Evaluate the 4 systems
sys1 = [[1, 0, -4], [0, 1, 3], [1, 1, 1]]
sys2 = [[1, 2, 0], [2, 1, 1], [0, -3, 1]]
sys3 = [[0, 0, 0], [1, 1, 1], [0, 1, 1]]
sys4 = [[2, -1, 3], [-4, 2, -6], [6, -3, 9]]

check_vector_independence(sys1, 1)
check_vector_independence(sys2, 2)
check_vector_independence(sys3, 3)
check_vector_independence(sys4, 4)