import numpy as np

A = np.array([
    [1, 2, 3],
    [4, 5, 6]])

print(A.T)
print(A)

zeros = np.zeros((2, 3))

print(zeros)

ones = np.ones((2, 3))
print(ones)

full_5 = np.full((2, 3), 5)
print(full_5)

eye_3 = np.eye(3)
print(eye_3)

arrange = np.arange(0, 10)
print(arrange)
print(np.arange(0, 10,3))

print(np.linspace(0, 1, 5))


B = A * 1.5
print("A \n", A)
print("B \n", B)

print("add - \n", np.add(A, B))
print("subtract - \n", np.subtract(A, B))
print("multiply \n", np.multiply(A, B))
print("divide \n", np.divide(A, B))

BT = B.T
print("BT \n", BT)
print("A @ BT \n", A @ BT)