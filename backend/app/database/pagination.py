"""Run a SELECT one page at a time. Used by every paginated list."""

from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session


def paginate[RowT](
    db: Session, statement: Select[RowT], page: int, page_size: int
) -> tuple[list[RowT], int]:
    """Return the rows of page `page` (counted from 1) and the number of rows on ALL pages.

    `statement` must already have its WHERE and ORDER BY. The count ignores the ORDER BY.
    """
    total = db.scalar(select(func.count()).select_from(statement.order_by(None).subquery()))
    rows = db.scalars(statement.offset((page - 1) * page_size).limit(page_size)).all()
    return list(rows), total or 0
