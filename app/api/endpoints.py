from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date
from app.database import get_db
from app.crud import crud
from app.schemas import schemas
from app.services import services

router = APIRouter()

@router.get("/orders", response_model=List[schemas.OrderResponse])
def read_orders(customer_name: Optional[str] = None, from_date: Optional[date] = None, to_date: Optional[date] = None, skip: int = 0, limit: int = 20, db: Session = Depends(get_db)):
    return crud.search_orders(db, customer_name, from_date, to_date, skip, limit)

@router.get("/products", response_model=List[schemas.ProductResponse])
def read_products(name: Optional[str] = None, skip: int = 0, limit: int = 20, db: Session = Depends(get_db)):
    return crud.search_products(db, name, skip, limit)

@router.get("/stats/customer")
def stats_customer(db: Session = Depends(get_db)):
    data = crud.revenue_by_customer(db)
    return [{"customer": row.customer, "total": float(row.total)} for row in data]

@router.get("/stats/time")
def stats_time(group_by: str = Query("month", regex="^(month|year)$"), db: Session = Depends(get_db)):
    data = crud.revenue_by_time(db, group_by)
    return [{"period": str(int(row.period)), "total": float(row.total)} for row in data]

@router.get("/stats/product")
def stats_product(db: Session = Depends(get_db)):
    data = crud.revenue_by_product(db)
    return [{"product": row.product, "total": float(row.total)} for row in data]

@router.get("/stats/pivot")
def stats_pivot(db: Session = Depends(get_db)):
    raw_data = crud.get_pivot_data(db)
    return services.format_pivot_data(raw_data)

@router.get("/stats/summary")
def stats_summary(db: Session = Depends(get_db)):
    return crud.get_summary_stats(db)
