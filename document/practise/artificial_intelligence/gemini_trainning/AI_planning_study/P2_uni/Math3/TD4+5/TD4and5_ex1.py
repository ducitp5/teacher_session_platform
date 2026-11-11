import sympy as sp

# Définition des symboles
x, y = sp.symbols('x y')
u = sp.Matrix([x, y])

# Définition de l'application sous forme matricielle A * u
Mf = sp.Matrix([
    [1, -2],
    [1,  1],
    [3,  0]
])

print("Ma trận biểu diễn f trong cơ sở chính tắc :")
sp.pprint(Mf)

# 1. Noyau (Ker f)
ker = Mf.nullspace()
print(f"\nNoyau Ker f : {ker}")
print(f"-> Ker f est réduit au vecteur nul : {len(ker) == 0} (f est injective)")

# 2. Image (Im f)
# A.columnspace() donne une base de l'espace des colonnes (Im f)
columnspace = Mf.columnspace()
print("columnspace:")
sp.pprint(columnspace)
print(f"Dimension of Im f (Rank): {len(columnspace)}")

print(f"\nRang de f : {Mf.rank()}")
print("Base de Im f :")
for vec in columnspace:
    sp.pprint(vec.T)