import sympy as sp

x = sp.Symbol('x')

expr =  5*x**4  + 2*x**2 - 4*x + 7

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