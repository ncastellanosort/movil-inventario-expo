from dataclasses import dataclass
from decimal import Decimal


@dataclass
class Money:
    amount: Decimal

    def __post_init__(self):
        if self.amount < 0:
            raise ValueError("Money amount cannot be negative")

    def __add__(self, other: "Money") -> "Money":
        return Money(self.amount + other.amount)

    def multiply(self, quantity: int) -> "Money":
        return Money(self.amount * quantity)


@dataclass
class Quantity:
    value: int

    def __post_init__(self):
        if self.value <= 0:
            raise ValueError("Quantity must be positive")
