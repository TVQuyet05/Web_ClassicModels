from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from app.models.models import Order, Customer, OrderDetail, Product
from datetime import date
from typing import Optional

def search_orders(db: Session, customer_name: Optional[str] = None, from_date: Optional[date] = None, to_date: Optional[date] = None, skip: int = 0, limit: int = 20):
    query = db.query(Order).join(Customer)
    if customer_name:
        query = query.filter(Customer.customerName.ilike(f"%{customer_name}%"))
    if from_date:
        query = query.filter(Order.orderDate >= from_date)
    if to_date:
        query = query.filter(Order.orderDate <= to_date)
    return query.offset(skip).limit(limit).all()

def search_products(db: Session, name: Optional[str] = None, skip: int = 0, limit: int = 20):
    query = db.query(Product)
    if name:
        query = query.filter(Product.productName.ilike(f"%{name}%"))
    return query.offset(skip).limit(limit).all()

def revenue_by_customer(db: Session):
    return db.query(
        Customer.customerName.label("customer"),
        func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("total")
    ).select_from(Customer)\
    .join(Order, Customer.customerNumber == Order.customerNumber)\
    .join(OrderDetail, Order.orderNumber == OrderDetail.orderNumber)\
    .group_by(Customer.customerName)\
    .order_by(func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).desc())\
    .limit(10).all()

def revenue_by_time(db: Session, group_by: str = "month"):
    period_expr = extract('month', Order.orderDate) if group_by == "month" else extract('year', Order.orderDate)
    
    return db.query(
        period_expr.label("period"),
        func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("total")
    ).select_from(Order)\
    .join(OrderDetail, Order.orderNumber == OrderDetail.orderNumber)\
    .group_by(period_expr)\
    .order_by(period_expr)\
    .all()

def revenue_by_product(db: Session):
    return db.query(
        Product.productName.label("product"),
        func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("total")
    ).select_from(Product)\
    .join(OrderDetail, Product.productCode == OrderDetail.productCode)\
    .group_by(Product.productName)\
    .order_by(func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).desc())\
    .limit(10).all()

def get_pivot_data(db: Session):
    # Customer x Month pivot data
    return db.query(
        Customer.customerName,
        extract('month', Order.orderDate).label("month"),
        func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("total")
    ).select_from(Customer)\
    .join(Order, Customer.customerNumber == Order.customerNumber)\
    .join(OrderDetail, Order.orderNumber == OrderDetail.orderNumber)\
    .group_by(Customer.customerName, extract('month', Order.orderDate))\
    .all()
