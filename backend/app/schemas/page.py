"""Query parameters for any list (page, a date range) and the response shape of a paged list."""

from collections.abc import Callable, Sequence
from datetime import date
from typing import Annotated

from fastapi import Query
from pydantic import BaseModel

DEFAULT_PAGE_SIZE = 10
MAX_PAGE_SIZE = 100
# Without a max, a huge page number makes an OFFSET bigger than PostgreSQL's bigint -> 500.
MAX_PAGE_NUMBER = 1_000_000

# ?page=1&page_size=10 in the URL. Out of range -> 422.
PageNumber = Annotated[int, Query(ge=1, le=MAX_PAGE_NUMBER)]
PageSize = Annotated[int, Query(ge=1, le=MAX_PAGE_SIZE)]

# ?from=2026-12-21&to=2026-12-27: hospital (Cairo) dates, both days included. Left out = no limit.
FromDay = Annotated[date | None, Query(alias="from")]
ToDay = Annotated[date | None, Query(alias="to")]


class Page[ItemT](BaseModel):
    """One page of a list. `total` counts the items on ALL pages, for "Page 1 of 3"."""

    items: list[ItemT]
    total: int
    page: int
    page_size: int


def make_page[RowT, ItemT](
    rows: Sequence[RowT],
    total: int,
    page: int,
    page_size: int,
    to_item: Callable[[RowT], ItemT],
) -> Page[ItemT]:
    """Turn the DB rows of one page into a Page: to_item converts each row to its response shape
    (e.g. AppointmentRead.from_appointment)."""
    return Page[ItemT](
        items=[to_item(row) for row in rows], total=total, page=page, page_size=page_size
    )
