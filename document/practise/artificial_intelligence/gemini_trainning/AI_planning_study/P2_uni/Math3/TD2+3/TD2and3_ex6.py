import sympy as sp

def resolve_polynomial_subspace():
    # Définition de la variable et des coefficients
    x, a, b, c = sp.symbols('x a b c', real=True)

    # 1. Forme générale d'un polynôme de P2[x]
    p = a*x**2 + b*x + c
    p_prime = sp.diff(p, x)

    print("--- p_prime ---")
    sp.pprint(p_prime)
    # 2. Application de la condition de l'ensemble E : 2p(x) - x*p'(x) = 0
    dk = 2*p - x*p_prime
    condition = sp.simplify(dk)

    print("--- Analyse de l'ensemble E ---")
    print(f"Condition simplifiée : {condition} = 0")

    # Un polynôme est nul si et seulement si tous ses coefficients sont nuls.
    # On extrait les coefficients de l'expression simplifiée par rapport à x.
    poly = sp.Poly(condition, x)
    coeffs = poly.coeffs()

    # Résolution du système pour trouver les contraintes sur a, b, c
    solutions = sp.solve(coeffs, (a, b, c))
    print(f"Contraintes sur les coefficients : {solutions}")

    # Substitution dans le polynôme d'origine pour trouver la base
    p_E = p.subs(solutions)
    print(f"Forme générale d'un vecteur de E : p(x) = {p_E}")

if __name__ == "__main__":
    resolve_polynomial_subspace()