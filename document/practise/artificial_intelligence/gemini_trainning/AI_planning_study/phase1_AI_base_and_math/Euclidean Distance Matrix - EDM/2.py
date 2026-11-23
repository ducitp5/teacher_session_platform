import numpy as np

x = np.array([1, 2, 3])
y = np.array([4, 6, 3])

distance = np.sqrt(np.sum((x - y) ** 2))

print(distance)
# 5.0

distance = np.linalg.norm(x - y)

print(distance)
# 5.0