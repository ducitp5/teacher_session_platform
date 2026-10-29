import sympy as sp

rational = sp.Rational(6, 8)

print(rational)
sp.pprint(rational)

fraction = sp.fraction(rational)
print(fraction)
sp.pprint(fraction)

# (3, 4)

print("======sp.Rational(6, 8) ========")

# 3/4
numerator, denominator = rational.as_numer_denom()

print(numerator)    # 3
print(denominator)  # 4

print("======expr =  (x + 1) / ((x - 2) / 5)  ========")

symbol = sp.Symbol('x')
expr = (symbol + 1) / ((symbol - 2) / 5)

fraction2 = sp.fraction(expr)
fraction3 = sp.fraction(sp.together(expr))
print("fraction2")
# (x + 1, 3*x/5 - 6sp.fraction(expr)/5)
sp.pprint(fraction2)

print("======expr = 1/x + 2/(x + 1)========")

# x = sp.Symbol('x')
#
# expr = 1/x + 2/(x + 1)
#
# print(sp.fraction(expr))
# # (2/(x + 1) + 1/x, 1)
# sp.pprint(sp.fraction(expr))

print("======fraction3========")

sp.pprint(fraction3)
