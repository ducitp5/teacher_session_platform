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
nurriture = sp.Matrix([65, 150, 105])

# Solve the linear system
general_solution = sp.linsolve((coeffs, nurriture), A, B, C, D)

print("=== General Parametric Solution (A, B, C, D) ===")
sp.pprint(general_solution)
print("\n")

print("=== coeffs.row_join(nurriture) ===")
cn = coeffs.row_join(nurriture)
sp.pprint(cn)

print("=== cn_rref ===")
cn_rref, cn_pivot = cn.rref()
sp.pprint(cn_rref)

order = sp.Matrix([A, B, C, D])

eq = coeffs * order - nurriture

solve = sp.solve(eq, [A, B, C, D])

print("\nsolve:")
sp.pprint(solve)
sp.pprint(order)