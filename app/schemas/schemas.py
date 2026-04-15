from pydantic import BaseModel
from typing import Optional, List
from datetime import date

class ProductResponse(BaseModel):
    productCode: str
    productName: str
    productLine: str

    class Config:
        from_attributes = True

class OrderResponse(BaseModel):
    orderNumber: int
    orderDate: date
    status: str
    customerNumber: int

    class Config:
        from_attributes = True

class StatCustomerResponse(BaseModel):
    customer: str
    total: float

class StatTimeResponse(BaseModel):
    period: str
    total: float

class StatProductResponse(BaseModel):
    product: str
    total: float
