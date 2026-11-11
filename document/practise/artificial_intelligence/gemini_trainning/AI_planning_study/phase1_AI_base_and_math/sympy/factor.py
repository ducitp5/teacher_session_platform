import sympy as sp

x = sp.Symbol('x')

expr = x**2 - 5*x + 4

result = sp.factor(expr)

sp.pprint(result)

res1 = sp.factor_list(expr)
sp.pprint(res1)

# (x - 3)*(x - 2)
res2 = sp.expand((x - 4)*(x - 1))
sp.pprint(res2)

A = sp.Matrix([
    [2, 0, 0],
    [0, 3, 0],
    [0, 0, 4]
])

lam = sp.Symbol('lambda')

p = A.charpoly(lam)

# Factorize characteristic polynomial
factorized = sp.factor(p.as_expr())

sp.pprint(factorized)