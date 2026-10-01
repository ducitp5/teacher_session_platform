import sympy as sp

# Let A, B, C, D represent the number of bags ordered for each feed type
A, B, C, D = sp.symbols('A B C D')

# Define the system of linear equations based on the nutrient table
# N1 requirement: 5A + 5B + 10C + 5D = 65
# N2 requirement: 10A + 5B + 30C + 10D = 150
# N3 requirement: 5A + 15B + 10C + 25D = 105
coeffs = sp.Matrix([
    [ 5,  5, 10,  5],
    [10,  5, 30, 10],
    [ 5, 15, 10, 25]
])
constants = sp.Matrix([65, 150, 105])

# Solve the linear system
general_solution = sp.linsolve((coeffs, constants), A, B, C, D)

print("=== General Parametric Solution (A, B, C, D) ===")
sp.pprint(general_solution)
print("\n")

print("=== Valid Ordering Options (Non-negative Integers) ===")
# Extract the algebraic expressions from the solution set
toList = list(general_solution)
toTuple = toList[0]
(a_expr, b_expr, c_expr, d_expr) = toTuple

# Extract the free variable assigned by sympy (e.g., C or D)
free_vars = list(general_solution.free_symbols)
if free_vars:
    free_var = free_vars[0]

    # Test a reasonable range of integer values for the free variable
    # to find quantities that result in whole, positive bags for all types
    valid_options_found = 0
    for test_val in range(20):
        a_val = a_expr.subs(free_var, test_val)
        b_val = b_expr.subs(free_var, test_val)
        c_val = c_expr.subs(free_var, test_val)
        d_val = d_expr.subs(free_var, test_val)

        # Check if all resulting quantities are non-negative integers
        if all(
            (val.is_integer and val >= 0) for val in (a_val, b_val, c_val, d_val)
        ):
            print(f"Option {valid_options_found + 1}: Order {a_val} bags of A, {b_val} bags of B, {c_val} bags of C, and {d_val} bags of D")
            valid_options_found += 1