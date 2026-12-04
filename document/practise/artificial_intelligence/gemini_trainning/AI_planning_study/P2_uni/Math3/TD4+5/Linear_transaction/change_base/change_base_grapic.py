import numpy as np
import matplotlib.pyplot as plt

# =========================
# 1. VECTORS IN R2
# =========================

v1 = np.array([1, 4])
v2 = np.array([3, 2])
x = 3 * v1 + v2

# =========================
# 2. VECTORS IN R3
# =========================

vp1 = np.array([-1, -1, 1])
vp2 = np.array([1, 1, -2])
vp3 = np.array([-2, -1, -2])

fv1 = np.array([3, 0, 1])
fv2 = np.array([3, 5, 4])
fx = 3 * fv1 + fv2

# =========================
# 3. DRAW 2D
# =========================

fig = plt.figure(figsize=(15, 7))

ax1 = fig.add_subplot(121)

ax1.set_title("Input space R2", fontsize=15)
ax1.set_xlabel("x1")
ax1.set_ylabel("x2")

ax1.axhline(0, color="black")
ax1.axvline(0, color="black")
ax1.grid(True)
ax1.set_aspect("equal")

def draw_2d(ax, v, label, color):
    ax.quiver(
        0, 0, v[0], v[1],
        angles="xy",
        scale_units="xy",
        scale=1,
        color=color
    )
    ax.text(v[0], v[1], label, color=color)

draw_2d(ax1, v1, "v1 (1,4)", "blue")
draw_2d(ax1, v2, "v2 (3,2)", "green")
draw_2d(ax1, x, "x (6,14)", "red")

ax1.set_xlim(-1, 8)
ax1.set_ylim(-1, 16)

# =========================
# 4. DRAW 3D
# =========================

ax2 = fig.add_subplot(122, projection="3d")

ax2.set_title("Output space R3", fontsize=15)

ax2.set_xlabel("y1")
ax2.set_ylabel("y2")
ax2.set_zlabel("y3")

def draw_3d(ax, v, label, color):
    ax.quiver(
        0, 0, 0,
        v[0], v[1], v[2],
        color=color,
        arrow_length_ratio=0.1
    )
    ax.text(
        v[0], v[1], v[2],
        label,
        color=color
    )

draw_3d(ax2, vp1, "v1'", "blue")
draw_3d(ax2, vp2, "v2'", "green")
draw_3d(ax2, vp3, "v3'", "purple")

draw_3d(ax2, fv1, "f(v1)", "orange")
draw_3d(ax2, fv2, "f(v2)", "cyan")
draw_3d(ax2, fx, "f(x)", "red")

ax2.set_xlim(-4, 14)
ax2.set_ylim(-3, 7)
ax2.set_zlim(-4, 9)

# Change viewing angle
ax2.view_init(elev=23, azim=-55)

plt.tight_layout()
plt.show()
