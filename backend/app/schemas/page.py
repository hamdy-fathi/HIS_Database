"""Query parameters and response shape for any paginated list (patients, contact inquiries, ...)."""

from typing import Annotated

from fastapi import Query
from pydantic import BaseModel

DEFAULT_PAGE_SIZE = 10
MAX_PAGE_SIZE = 100

# ?page=1&page_size=10 in the URL. Out of range -> 422.
PageNumber = Annotated[int, Query(ge=1)]
PageSize = Annotated[int, Query(ge=1, le=MAX_PAGE_SIZE)]


class Page[ItemT](BaseModel):
    """One page of a list. `total` counts the items on ALL pages, for "Page 1 of 3"."""

    items: list[ItemT]
    total: int
    page: int
    page_size: int
