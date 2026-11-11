import sympy as sp

A = sp.Matrix([
    [3, 1, 1],
    [2, 4, 2],
    [1, 1, 3]
])

result = A.eigenvects()

sp.pprint(result)

for eigenvect in A.eigenvects():

    eigenvalue, multiplicity, eigenvectors = eigenvect
    print(f"Eigenvalue: {eigenvalue}")
    print(f"Algebraic multiplicity: {multiplicity}")

    for v in eigenvectors:
        print("Eigenvector:")
        sp.pprint(v)

print("________________")
