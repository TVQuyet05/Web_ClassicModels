def format_pivot_data(raw_data):
    """
    Transform raw data [(customerName, month, total)] into:
    {
      "Customer A": { "1": 1000, "2": 500 },
      "Customer B": { "1": 200 }
    }
    """
    pivot = {}
    for row in raw_data:
        customer_name, month, total = row
        month_str = str(int(month))
        if customer_name not in pivot:
            pivot[customer_name] = {}
        pivot[customer_name][month_str] = float(total)
        
    return pivot
