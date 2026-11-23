import sympy as sp

x = sp.Symbol('x')

expr = x**2 + 2*x + x**2
result = sp.simplify(expr)

sp.pprint(result)
# 2*x**2 + 2*x
x = sp.Symbol('x')

expr = (x**2 - 1) / (x - 1)

print(sp.simplify(expr))
# x + 1

expr = sp.Rational(2, 4) + sp.Rational(1, 3)

print(sp.simplify(expr))
# 5/6
expr = sp.Rational(2, 4) + sp.Rational(1, 3)

print(sp.simplify(expr))
# 5/6

A = sp.Matrix([
    [sp.Rational(2, 4), sp.Rational(4, 2)],
    [sp.Rational(6, 3), sp.Rational(8, 4)]
])

B = A.applyfunc(sp.simplify)

sp.pprint(B)

x, y = sp.symbols('x y')

expressions = [
    x + x,
    (x**2 - y**2) / (x - y),
    sp.sin(x)**2 + sp.cos(x)**2
]

results = [sp.simplify(expr) for expr in expressions]

for result in results:
    sp.pprint(result)