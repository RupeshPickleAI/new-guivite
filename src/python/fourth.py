import time
import string

# Get all uppercase letters A-Z
letters = string.ascii_uppercase

while True:
    for letter in letters:
        print(letter)
        time.sleep(0.5)  # wait for 0.5 seconds before printing next letter
