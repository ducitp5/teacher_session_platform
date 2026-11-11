import sympy as sp

A = sp.Matrix([
    [1, 2, 3],
    [2, 4, 6],
    [1, 1, 2]
])

# A = sp.Matrix([
#     [1, 2, 3, 4],
#     [2, 4, 6, 8],
#     [1, 1, 2, 3],
#     [3, 5, 8, 11]
# ])
print("columnspace:")
columnspace = A.columnspace()

sp.pprint(columnspace)

for i, v in enumerate(columnspace, 1):
    print(f"Basis vector {i}:")
    sp.pprint(v)

print("Column space dimension:", len(columnspace))
print("Rank:", A.rank())

# Reduced row echelon form
rref_matrix, pivots = A.rref()

print("RREF:")
sp.pprint(rref_matrix)

print("Pivot columns:", pivots)
