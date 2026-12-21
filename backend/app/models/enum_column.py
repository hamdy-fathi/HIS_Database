import enum

from sqlalchemy import Enum


def text_enum(enum_class: type[enum.StrEnum], name: str, length: int) -> Enum:
    """Column type for a fixed list of values: readable text + a CHECK with the allowed values."""
    return Enum(
        enum_class,
        name=name,
        native_enum=False,
        create_constraint=True,
        length=length,
        values_callable=lambda members: [m.value for m in members],  # store "A+", not "A_POS"
    )
