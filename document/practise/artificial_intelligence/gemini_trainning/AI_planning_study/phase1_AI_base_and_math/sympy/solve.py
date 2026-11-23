import sympy as sp

print("--- Exemple 1: Unique Solution ---")

x = sp.symbols('x')

eq = 2*x + - 4

# solve = sp.solve(eq, x)
solve = sp.solve(2*x - 4, x)

print("\nSolution:")
sp.pprint(solve)

# eq1 = sp.Eq(2*x, 6)
eq1 = 2*x - 8
print("\nSolution: Eq(2*x, 6)")
sp.pprint(sp.solve(eq1, x))

print("--- Exemple 2: Unique Solution ---")

x, y, z, a = sp.symbols('xt yt zt a')

eq1 = 2*x - y + a*z - 1
eq2 = 5*x - 4*y + 3*z - (a + 1)
eq3 = (a + 2)*x + 3*y - z + 4

solution2 = sp.solve(
    [eq1, eq2, eq3],
    [x, y, z]
)

print("\nSolution 2:")
sp.pprint(solution2)

print("\nSolution x:")
sp.pprint(solution2[x])


print("--- Exemple 3: Unique Solution ---")

x, y = sp.symbols('x y')

eq1 = sp.Eq(2*x + y, 5)
eq2 = sp.Eq(x - y, 1)

solve = sp.solve([eq1, eq2], [x, y])

print("\nSolution x:")
sp.pprint(solve)

nonlinsolve = sp.nonlinsolve([eq1, eq2], [x, y])

print("\n nonlinsolve x:")
sp.pprint(nonlinsolve)