import numpy as np
import matplotlib.pyplot as plt

# Matrix transformation
A = np.array([
    [2, 1],
    [1, 2]
])

# Original vectors
vectors = np.array([
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 1]
])

# Apply matrix transformation
transformed = (A @ vectors.T).T

fig, ax = plt.subplots(figsize=(8, 8))

for v, vt in zip(vectors, transformed):
    ax.quiver(
        0, 0, *v,
        angles='xy', scale_units='xy',
        scale=1, label=f'Original {v}'
    )
    ax.quiver(
        0, 0, *vt,
        angles='xy', scale_units='xy',
        scale=1, label=f'Transformed {vt}'
    )

ax.set_xlim(-1, 7)
ax.set_ylim(-1, 7)
ax.set_aspect('equal')
ax.grid()
ax.axhline(0)
ax.axvline(0)
ax.legend()
plt.show()