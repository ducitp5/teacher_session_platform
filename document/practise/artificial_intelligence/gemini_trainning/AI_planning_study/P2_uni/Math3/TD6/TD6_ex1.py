import sympy as sp

def gauss_reduction(expr, variables):
    """Phân tích dạng toàn phương thành tổ hợp tuyến tính các bình phương bằng thuật toán Gauss."""
    expr = sp.expand(expr)
    terms = []

    while expr != 0:
        # Tìm biến đầu tiên có hệ số bình phương khác 0
        sq_var = next((v for v in variables if expr.coeff(v, 2) != 0), None)

        if sq_var is not None:
            a = expr.coeff(sq_var, 2)
            # Đạo hàm riêng theo sq_var cho kết quả 2*a*sq_var + B
            B = sp.expand(sp.diff(expr, sq_var) - 2 * a * sq_var)
            linear_form = sp.simplify(sq_var + B / (2 * a))
            terms.append((a, linear_form))
            expr = sp.expand(expr - a * linear_form**2)
        else:
            # Xử lý trường hợp chỉ còn số hạng tích chéo c * u * v
            active_vars = [v for v in variables if expr.has(v)]
            u, v = active_vars[0], active_vars[1]
            c = expr.coeff(u * v)
            terms.append((c / 4, u + v))
            terms.append((-c / 4, u - v))
            expr = sp.expand(expr - c * u * v)

    return terms

def classify_quadratic_form(terms, num_vars):
    """Xác định bản chất của dạng toàn phương dựa trên các hệ số bình phương."""
    pos = sum(1 for coeff, _ in terms if coeff > 0)
    neg = sum(1 for coeff, _ in terms if coeff < 0)
    rank = len(terms)

    if pos == num_vars:
        nature = "Xác định dương (Définie positive)"
    elif neg == num_vars:
        nature = "Xác định âm (Définie négative)"
    elif pos > 0 and neg == 0 and rank < num_vars:
        nature = "Nửa xác định dương (Semi-définie positive)"
    elif neg > 0 and pos == 0 and rank < num_vars:
        nature = "Nửa xác định âm (Semi-définie négative)"
    else:
        nature = "Không xác định (Indéfinie)"

    return (pos, neg), rank, nature

def main():
    x, y, z = sp.symbols('x y z', real=True)

    problems = [
        ("1)", x**2 + 2*x*y + 5*y**2, [x, y]),
        ("2)", 4*x**2 - 4*x*y - 2*y**2, [x, y]),
        ("3)", x**2 + 2*x*y + 2*x*z + 2*y**2 - 2*y*z + 5*z**2, [x, y, z]),
    ]

    for label, Q, vars_list in problems:
        terms = gauss_reduction(Q, vars_list)
        signature, rank, nature = classify_quadratic_form(terms, len(vars_list))

        decomp_str = " + ".join(f"({coeff})*({form})^2" for coeff, form in terms)
        print(f"Câu {label} Q = {Q}")
        print(f"  -> Phân tích Gauss : {decomp_str}")
        print(f"  -> Hạng r = {rank}, Chỉ số quán tính (p, q) = {signature}")
        print(f"  -> Bản chất        : {nature}\n")

if __name__ == "__main__":
    main()
