# 1) E = {(x,y,z) ∈ ℝ³ | 2x + y + z = 0}
#
# E est le noyau de la forme linéaire (x,y,z) ↦ 2x + y + z, donc c’est un sous-espace vectoriel de ℝ³ (il contient 0 et il est stable par combinaison linéaire).
#
# On a y = −2x − z, donc :
# (x, y, z) = (x, −2x − z, z) = x(1, −2, 0) + z(0, −1, 1)
#
# Une base de E est {(1, −2, 0), (0, −1, 1)}. Ces deux vecteurs sont non colinéaires, donc la famille est libre. dim E = 2 (un plan).
#
# 2) F = {(x,y,z) ∈ ℝ³ | x − 2z = 0 et y + z = 0}
#
# F est l’intersection de deux plans vectoriels, donc c’est un sous-espace vectoriel.
#
# On a x = 2z et y = −z, donc :
# (x, y, z) = (2z, −z, z) = z(2, −1, 1)
#
# Une base de F est {(2, −1, 1)}. dim F = 1 (une droite).
#
# 3) G = {(x,y,z) ∈ ℝ³ | y² − 2z = 0}
#
# G n’est pas un sous-espace vectoriel. Il est stable par multiplication par un scalaire seulement si la relation se conserve, ce qui n’est pas le cas ici.
#
#                                                                                                                                                      Contre-exemple : le vecteur u = (0, 1, 1/2) appartient à G, car 1² − 2·(1/2) = 0.
# Mais 2u = (0, 2, 1) n’appartient pas à G, car 2² − 2·1 = 2 ≠ 0.
#
# G n’est donc pas stable par multiplication par un scalaire (on peut aussi montrer que u + u ∉ G). Ce n’est pas un sous-espace vectoriel (c’est un cylindre parabolique). Il n’y a donc ni base ni dimension à donner.

from sympy import Matrix, Rational, simplify
import sympy as sp
# E : 2x + y + z = 0
sp.pprint(Matrix([[2, 1, 1]]).nullspace())

# F : x - 2z = 0 et y + z = 0
sp.pprint(Matrix([[1, 0, -2], [0, 1, 1]]).nullspace())

# G : y^2 - 2z = 0 (test de stabilité)
in_G = lambda v: simplify(v[1]**2 - 2*v[2]) == 0
u = Matrix([0, 1, Rational(1, 2)])
sp.pprint(in_G(u))   # True False -> G n'est pas un sev
sp.pprint(in_G(2*u))   # True False -> G n'est pas un sev