import sympy as sp
from base import base_canonique

# Définition des vecteurs de l'espace affine R^4
U = sp.Matrix([1, 1, 1, 1])
V = sp.Matrix([0, 1, 1, 1])
W = sp.Matrix([0, 0, 1, 1])

print("--- Partie 1 : Ce système constitue-t-il une base de R^4 ? ---")
# Une base d'un espace de dimension n doit contenir exactement n vecteurs.
dimension_R4 = 4
nombre_vecteurs = 3

if nombre_vecteurs == dimension_R4:
    print("Oui, le nombre de vecteurs correspond à la dimension.")
else:
    print(f"Non. L'espace R^4 est de dimension 4, nécessitant 4 vecteurs pour former une base. "
          f"Ce système n'en contient que {nombre_vecteurs}.")

print("\n--- Partie 2 : Construire une base de R^4 soit M_initiale contenant [U, V et W] ---")
# Vérification de l'indépendance linéaire de U, V, W

M_initiale = sp.Matrix.hstack(U, V, W)
print("\n--- M_initiale ---")

sp.pprint(M_initiale)
rang_initial = M_initiale.rank()

print(f"Le rang du système (U, V, W) est {rang_initial}. Les vecteurs sont linéairement indépendants.")

print(f"Rang initial du système (U, V, W) : {M_initiale.rank()}\n")

# Recherche logique d'un vecteur pour compléter la base
vecteur_trouve = None

for i, e in enumerate(base_canonique):
    # On teste l'ajout du vecteur e_i à notre matrice
    M_test = sp.Matrix.hstack(M_initiale, e)

    # Si le rang passe à 4, le vecteur est linéairement indépendant du reste
    if M_test.rank() == 4:
        vecteur_trouve = e
        print(f"Le vecteur e{i+1} = {list(e)} n'appartient pas au sous-espace engendré par (U, V, W).")
        print(f"Il complète logiquement le système pour former une base de R^4.")
        break

print("\nVecteur sélectionné par l'algorithme :")
sp.pprint(vecteur_trouve.T)