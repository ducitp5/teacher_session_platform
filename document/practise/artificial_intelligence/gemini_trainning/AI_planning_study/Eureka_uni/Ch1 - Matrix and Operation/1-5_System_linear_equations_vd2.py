import sympy as sp

print("=== System Analysis for image_e7c2b9.png ===")

# Define the symbols
x, y, z, a = sp.symbols('x y z a')

# Define the coefficient matrix A and right-hand side vector B
A = sp.Matrix([
    [2, -1, a],
    [5, -4, 3],
    [a + 2, 3, -1]
])
print(f"matrix A: ")
sp.pprint(A)

# 1. Calculate and factor the determinant of A
det_A = A.det()
det_A_factored = sp.factor(det_A)

print(f"Determinant of A: {det_A}")
print(f"sp.factor(det_A): {det_A_factored}")
print(f"----------------------- ")
sp.pprint(det_A)
print(f"----------------------- ")

# Find the critical values of 'a' that make the determinant zero
critical_a_values = sp.solve(det_A, a)
print(f"Critical values of a (det(A) = 0): {critical_a_values}\n")

B = sp.Matrix([
    [1],
    [a + 1],
    [4]
])
print(f"matrix of B: ")
sp.pprint(B)

AB = A.row_join(B)
print("AB :")
sp.pprint(AB)

AB_rref, AB_rref_pivot = AB.rref()
print("AB_rref :")
sp.pprint(AB_rref)
print("AB_rref_pivot :")
sp.pprint(AB_rref_pivot)

# 2. General Case Discussion
print("--- Case 1: Unique Solution ---")
print(f"When a is NOT in {critical_a_values}, the system has a unique solution (x, y, z):")
# Compute the general solution symbolically and simplify it
general_solution = sp.simplify(A.inv() * B)
sp.pprint(general_solution)

# 3. Special Cases Discussion
for val in critical_a_values:
    print(f"\n--- Case 2: Special Case (a = {val}) ---")

    # Substitute the critical value into the matrices
    A_sub = A.subs(a, val)
    B_sub = B.subs(a, val)

    # Solve the specific system
    solution = sp.linsolve((A_sub, B_sub), (x, y, z))

    if not solution:
        print(f"Result: The system has NO solution (inconsistent).")
    else:
        print(f"Result: The system has INFINITE solutions (parametric):")
        sp.pprint(solution)