"""Response shape for any paginated list (patients now, appointments later)."""

from pydantic import BaseModel


class Page[ItemT](BaseModel):
    """One page of a list. `total` counts the items on ALL pages, for "Page 1 of 3"."""

    items: list[ItemT]
    total: int
    page: int
    page_size: int
