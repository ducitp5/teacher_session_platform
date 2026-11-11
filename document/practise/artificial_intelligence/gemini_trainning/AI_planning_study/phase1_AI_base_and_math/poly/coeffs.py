import sympy as sp

x, a, b, c, d = sp.symbols('x a b c d')

# expr =  5*x**4  + 2*x**2 - 4*x + 7
expr =  a*x**4  + b*x**2 - c*x + d

p = sp.Poly(expr, x)

print(p.all_coeffs())
# [5, 0, 2, -4, 7]
print(p.coeffs())
# [5, 2, -4, 7]

print(expr.coeff(x, 2))  # 2: coefficient of x²
print(expr.coeff(x, 1))  # -4: coefficient of x
print(expr.coeff(x, 0))  # 7: constant term

print(p.as_dict())
# {(0,): 7, (1,): -4, (2,): 2, (4,): 5}

as_expr = p.as_expr()
sp.pprint(as_expr)
all_coeffs = p.all_coeffs
sp.pprint(all_coeffs)
coeffs = p.coeffs()
sp.pprint(coeffs)
print("==================")
degree = p.degree()
sp.pprint(degree)
terms = p.terms()
sp.pprint(terms)
factor_list = p.factor_list()
sp.pprint(factor_list)

print("--------------------")