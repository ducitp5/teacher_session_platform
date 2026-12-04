import numpy as np
import matplotlib.pyplot as plt

# 1. Dữ liệu đầu vào & đầu ra
v1 = np.array([1, 4])
v2 = np.array([3, 2])
x_S = np.array([3, 1])              # Tọa độ của x trong cơ sở S = {v1, v2}
x = x_S[0] * v1 + x_S[1] * v2       # x = 3v1 + v2 = (6, 14)

# Cơ sở không gian đích R^3: S' = {v'1, v'2, v'3}
vp1 = np.array([1, 0, 1])
vp2 = np.array([0, 1, 1])
vp3 = np.array([1, 1, 0])

# Ma trận ánh xạ tuyến tính A(S' <- S)
A = np.array([
    [2,  1],
    [-1, 3],
    [1,  2]
])

# Ảnh của các véc-tơ cơ sở và véc-tơ x trong R^3
fv1 = A[0, 0]*vp1 + A[1, 0]*vp2 + A[2, 0]*vp3   # (3, 0, 1)
fv2 = A[0, 1]*vp1 + A[1, 1]*vp2 + A[2, 1]*vp3   # (3, 5, 4)
fx_Sp = A @ x_S                                 # [f(x)]_{S'} = (7, 0, 5)
fx = fx_Sp[0]*vp1 + fx_Sp[1]*vp2 + fx_Sp[2]*vp3 # f(x) = (12, 5, 7)

# 2. Thiết lập khung hình
plt.rcParams['font.sans-serif'] = 'DejaVu Sans'
plt.rcParams['axes.unicode_minus'] = False

fig = plt.figure(figsize=(14, 8), dpi=150)
fig.suptitle(r"MINH HỌA ÁNH XẠ TUYẾN TÍNH  $f : \mathbb{R}^2 \to \mathbb{R}^3$",
             fontsize=16, fontweight='bold', y=0.97)

# ================= BIỂU ĐỒ TRÁI: KHÔNG GIAN R^2 =================
ax1 = fig.add_subplot(1, 2, 1)
ax1.set_title("KHÔNG GIAN ĐẦU VÀO $\\mathbb{R}^2$\nCơ sở $S = \\{v_1, v_2\\}$",
              fontsize=13, fontweight='bold', pad=12)

ax1.axhline(0, color='black', linewidth=1)
ax1.axvline(0, color='black', linewidth=1)
ax1.grid(True, linestyle=':', alpha=0.6)

ax1.set_xlim(-1, 7.5)
ax1.set_ylim(-1, 15.5)
ax1.set_xticks(range(-1, 8))
ax1.set_yticks(range(0, 16, 2))
ax1.set_xlabel("Trục $x_1$", fontsize=11)
ax1.set_ylabel("Trục $x_2$", fontsize=11)
ax1.text(0.2, -0.7, "O", fontsize=10)

# Vẽ v1, v2
ax1.annotate("", xy=v1, xytext=(0, 0),
             arrowprops=dict(arrowstyle="->", color="#2563eb", lw=2.5, shrinkA=0, shrinkB=0))
ax1.plot(*v1, 'o', color="#2563eb", markersize=5)
ax1.text(v1[0] + 0.2, v1[1] + 0.1, "$v_1 = (1, 4)$", color="#2563eb", fontsize=10.5, fontweight='bold')

ax1.annotate("", xy=v2, xytext=(0, 0),
             arrowprops=dict(arrowstyle="->", color="#16a34a", lw=2.5, shrinkA=0, shrinkB=0))
ax1.plot(*v2, 'o', color="#16a34a", markersize=5)
ax1.text(v2[0] + 0.2, v2[1] - 0.1, "$v_2 = (3, 2)$", color="#16a34a", fontsize=10.5, fontweight='bold')

# Đường nét đứt hình bình hành cho tổ hợp x = 3v1 + v2
v1_3 = 3 * v1
ax1.plot([0, v1_3[0]], [0, v1_3[1]], '--', color="#2563eb", alpha=0.45, lw=1.2)
ax1.plot([v1_3[0], x[0]], [v1_3[1], x[1]], '--', color="#16a34a", alpha=0.55, lw=1.2)
ax1.plot([v2[0], x[0]], [v2[1], x[1]], '--', color="#2563eb", alpha=0.45, lw=1.2)
ax1.text(v1_3[0] - 0.85, v1_3[1] + 0.1, "$3v_1$", color="#2563eb", fontsize=9.5, alpha=0.85)

# Vẽ x = (6, 14)
ax1.annotate("", xy=x, xytext=(0, 0),
             arrowprops=dict(arrowstyle="->", color="#dc2626", lw=3, shrinkA=0, shrinkB=0))
ax1.plot(*x, 'o', color="#dc2626", markersize=6)
ax1.text(x[0] - 2.6, x[1] + 0.45, "$x = 3v_1 + v_2 = (6, 14)$",
         color="#dc2626", fontsize=10.5, fontweight='bold')

# ================= BIỂU ĐỒ PHẢI: KHÔNG GIAN R^3 =================
ax2 = fig.add_subplot(1, 2, 2, projection='3d')
ax2.set_title("KHÔNG GIAN ĐẦU RA $\\mathbb{R}^3$\nCơ sở $S' = \\{v'_1, v'_2, v'_3\\}$",
              fontsize=13, fontweight='bold', pad=12)

ax2.set_xlim(0, 13)
ax2.set_ylim(0, 6.5)
ax2.set_zlim(0, 8)
ax2.set_xlabel("Trục $y_1$", fontsize=11, labelpad=8)
ax2.set_ylabel("Trục $y_2$", fontsize=11, labelpad=8)
ax2.set_zlabel("Trục $y_3$", fontsize=11, labelpad=5)
ax2.view_init(elev=22, azim=-55)

def plot_vec3(ax, vec, color, label, offset=(0.2, 0.1, 0.2), lw=2.2):
    ax.quiver(0, 0, 0, vec[0], vec[1], vec[2],
              color=color, arrow_length_ratio=0.08, linewidth=lw)
    ax.text(vec[0] + offset[0], vec[1] + offset[1], vec[2] + offset[2],
            label, color=color, fontsize=9.5, fontweight='bold')

plot_vec3(ax2, vp1, "#2563eb", "$v'_1 = (1, 0, 1)$", offset=(0.3, -0.4, 0.45), lw=1.8)
plot_vec3(ax2, vp2, "#16a34a", "$v'_2 = (0, 1, 1)$", offset=(-0.3, 0.3, 0.45), lw=1.8)
plot_vec3(ax2, vp3, "#9333ea", "$v'_3 = (1, 1, 0)$", offset=(0.35, 0.25, 0.05), lw=1.8)
plot_vec3(ax2, fv1, "#f59e0b", "$f(v_1) = (3, 0, 1)$", offset=(0.45, -0.25, -0.45), lw=2.0)
plot_vec3(ax2, fv2, "#0891b2", "$f(v_2) = (3, 5, 4)$", offset=(0.3, 0.2, 0.2), lw=2.3)
plot_vec3(ax2, fx,  "#dc2626", "$f(x) = (12, 5, 7)$", offset=(-1.6, 0.2, 0.35), lw=2.8)

# 3. Khung công thức phía dưới
formula_text = (
    "$A(S' \\leftarrow S) = [[2, 1], [-1, 3], [1, 2]]$"
    "     $[x]_S = (3, 1) \\rightarrow [f(x)]_{S'} = (7, 0, 5) \\rightarrow f(x) = (12, 5, 7)$"
)
fig.text(0.5, 0.03, formula_text, ha='center', va='center', fontsize=11,
         bbox=dict(boxstyle='round,pad=0.5', facecolor='#f1f5f9', edgecolor='#94a3b8', lw=1.2))

plt.tight_layout(rect=[0.02, 0.07, 0.98, 0.92])
plt.savefig("minh_hoa_anh_xa_tuyen_tinh.png", dpi=150)
plt.show()