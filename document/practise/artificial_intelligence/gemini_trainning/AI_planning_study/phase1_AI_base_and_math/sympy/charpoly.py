import sympy as sp

A = sp.Matrix([
    [11, 12],
    [21, 22]
])

lam = sp.Symbol('lambda')

charpoly = A.charpoly(lam)

print(charpoly)
# PurePoly(lambda**2 - 33*lambda - 10, lambda, domain='ZZ')
sp.pprint(charpoly)
as_expr = charpoly.as_expr()
sp.pprint(as_expr)
all_coeffs = charpoly.all_coeffs
sp.pprint(all_coeffs)
coeffs = charpoly.coeffs()
sp.pprint(coeffs)
print("==================")
degree = charpoly.degree()
sp.pprint(degree)
terms = charpoly.terms()
sp.pprint(terms)
factor_list = charpoly.factor_list()
sp.pprint(factor_list)

print("--------------------")

A2 = sp.Matrix([
    [3, 1, 1],
    [2, 4, 2],
    [1, 1, 3]
])

lam2 = sp.Symbol('lambda')

# Characteristic polynomial
charpoly2 = A2.charpoly(lam2)
print("charpoly2:")
sp.pprint(charpoly2)

factor2 = sp.factor(charpoly2.as_expr())
print("factor2:")
sp.pprint(factor2)

# Coefficients
all_coeffs2 = charpoly2.all_coeffs()
print("\nall_coeffs2:")
print(all_coeffs2)

# Eigenvalues
eigenvals = A2.eigenvals()
print("\nEigenvalues:")
sp.pprint(eigenvals)

# Eigenvectors
eigenvects = A2.eigenvects()
print("\nEigenvectors:")
for eigenvalue, multiplicity, eigenvectors in eigenvects:
    print(f"Eigenvalue: {eigenvalue}")
    print(f"Multiplicity: {multiplicity}")
    for v in eigenvectors:
        sp.pprint(v)