from flask import Flask, request, jsonify
from flask_cors import CORS
import pymysql

app = Flask(__name__)
CORS(app)  # Allow cross-origin requests from the frontend

# --- Database Configuration ---
# Hardcoded for development based on plan approval
DB_HOST = 'localhost'
DB_USER = 'root'
DB_PASSWORD = '' # User can modify if needed
DB_NAME = 'inventraxx'

def get_db_connection():
    return pymysql.connect(
        host=DB_HOST,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME,
        cursorclass=pymysql.cursors.DictCursor
    )

# --- Routes ---

@app.route('/analytics', methods=['GET'])
def get_analytics():
    try:
        connection = get_db_connection()
        with connection.cursor() as cursor:
            cursor.execute("SELECT COUNT(*) as total_products FROM products")
            total_products = cursor.fetchone()['total_products']

            cursor.execute("SELECT COUNT(*) as low_stock FROM products WHERE stock_quantity < 10")
            low_stock = cursor.fetchone()['low_stock']

            cursor.execute("SELECT IFNULL(SUM(total_price), 0) as total_revenue FROM orders")
            total_revenue = cursor.fetchone()['total_revenue']

            cursor.execute("SELECT COUNT(*) as total_orders FROM orders")
            total_orders = cursor.fetchone()['total_orders']

            return jsonify({
                "total_products": total_products,
                "low_stock": low_stock,
                "total_revenue": total_revenue,
                "total_orders": total_orders
            })
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if 'connection' in locals() and connection.open:
            connection.close()

@app.route('/products', methods=['GET', 'POST'])
def manage_products():
    connection = get_db_connection()
    try:
        if request.method == 'GET':
            with connection.cursor() as cursor:
                # JOIN to get supplier name
                sql = """
                SELECT p.*, s.name as supplier_name 
                FROM products p 
                LEFT JOIN suppliers s ON p.supplier_id = s.supplier_id
                """
                cursor.execute(sql)
                products = cursor.fetchall()
            return jsonify(products)

        elif request.method == 'POST':
            data = request.json
            with connection.cursor() as cursor:
                sql = """
                INSERT INTO products (product_id, name, category, price, stock_quantity, supplier_id)
                VALUES (%s, %s, %s, %s, %s, %s)
                """
                cursor.execute(sql, (
                    data['product_id'], data['name'], data['category'], 
                    data['price'], data['stock_quantity'], data['supplier_id']
                ))
            connection.commit()
            return jsonify({"message": "Product added successfully"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        connection.close()

@app.route('/products/<product_id>', methods=['PUT', 'DELETE'])
def update_delete_product(product_id):
    connection = get_db_connection()
    try:
        if request.method == 'PUT':
            data = request.json
            with connection.cursor() as cursor:
                sql = """
                UPDATE products 
                SET name=%s, category=%s, price=%s, stock_quantity=%s, supplier_id=%s 
                WHERE product_id=%s
                """
                cursor.execute(sql, (
                    data['name'], data['category'], data['price'], 
                    data['stock_quantity'], data['supplier_id'], product_id
                ))
            connection.commit()
            return jsonify({"message": "Product updated successfully"})

        elif request.method == 'DELETE':
            with connection.cursor() as cursor:
                sql = "DELETE FROM products WHERE product_id=%s"
                cursor.execute(sql, (product_id,))
            connection.commit()
            return jsonify({"message": "Product deleted successfully"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        connection.close()

@app.route('/products/restock', methods=['POST'])
def restock_product():
    data = request.json
    connection = get_db_connection()
    try:
        with connection.cursor() as cursor:
            # Calling the MySQL Stored Procedure
            cursor.callproc('Restock_Product', (data['product_id'], data['amount']))
        connection.commit()
        return jsonify({"message": "Restocked successfully"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        connection.close()

@app.route('/alerts', methods=['GET'])
def get_alerts():
    connection = get_db_connection()
    try:
        with connection.cursor() as cursor:
            sql = """
            SELECT a.*, p.name as product_name, p.stock_quantity 
            FROM alerts a
            JOIN products p ON a.product_id = p.product_id
            ORDER BY a.created_at DESC
            """
            cursor.execute(sql)
            alerts = cursor.fetchall()
            return jsonify(alerts)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        connection.close()

@app.route('/suppliers', methods=['GET'])
def get_suppliers():
    connection = get_db_connection()
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT * FROM suppliers")
            return jsonify(cursor.fetchall())
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        connection.close()

@app.route('/orders', methods=['GET'])
def get_orders():
    connection = get_db_connection()
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT * FROM orders ORDER BY order_date DESC")
            return jsonify(cursor.fetchall())
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        connection.close()

if __name__ == '__main__':
    app.run(debug=True, port=5000)
