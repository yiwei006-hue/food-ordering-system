# Food Ordering System

A complete food ordering system with three main interfaces: Customer, Counter, and Kitchen.

## Features

### Customer (Customer End)
- Enter table number (e.g. T01) to access menu
- Browse menu by categories
- Add items to cart
- Place orders
- Check order status

### Counter (Cashier/Order End)
- Real-time order reception
- View order details
- Process payments
- Manage order status
- Order filtering
- **Menu Management:**
  - Add/Edit/Delete categories
  - Add/Edit/Delete menu items
  - Set item availability
  - Manage prices and descriptions

### Kitchen (Kitchen End)
- Real-time order display
- Track item preparation status
- Update item status (pending → preparing → ready)
- Kanban-style order management

## System Requirements

- PHP 7.0 or higher
- MySQL 5.7 or higher
- Apache web server (XAMPP recommended)
- Modern web browser

## Installation

1. **Database Setup**
   - Import the `database.sql` file into your MySQL database
   - The script will create the database and sample data

2. **Configuration**
   - Open `config/database.php`
   - Update database credentials if needed:
     ```php
     define('DB_HOST', 'localhost');
     define('DB_USER', 'root');
     define('DB_PASS', '');
     define('DB_NAME', 'food_ordering_system');
     ```

3. **File Structure**
   ```
   food ordering system/
   ├── api/
   │   ├── get_menu.php
   │   ├── get_table.php
   │   ├── create_order.php
   │   ├── get_orders.php
   │   ├── update_order_status.php
   │   ├── update_order_item_status.php
   │   └── process_payment.php
   ├── config/
   │   └── database.php
   ├── customer/
   │   ├── index.html
   │   ├── styles.css
   │   ├── index.html
   │   ├── menu.php
   │   └── menu.js
   ├── counter/
   │   ├── index.html
   │   ├── styles.css
   │   └── script.js
   ├── kitchen/
   │   ├── index.html
   │   ├── styles.css
   │   └── script.js
   ├── database.sql
   └── README.md
   ```

## Usage

### Access Points

1. **Customer Interface**
   - URL: `http://localhost/food ordering system/customer/index.html`
   - Open customer page and enter table number (e.g. T01), or open: `http://localhost/food ordering system/customer/menu.php?table_id=1`

2. **Counter Interface**
   - URL: `http://localhost/food ordering system/counter/index.html`
   - Auto-refreshes every 5 seconds

3. **Kitchen Interface**
   - URL: `http://localhost/food ordering system/kitchen/index.html`
   - Auto-refreshes every 3 seconds

4. **Staff Portal (Counter + Kitchen)**
   - URL: `http://localhost/food ordering system/staff/index.html`

## Workflow

1. **Customer places order:**
   - Customer enters table number (e.g. T01)
   - Browses menu and adds items to cart
   - Places order

2. **Order appears in Counter and Kitchen:**
   - Counter receives order (status: pending)
   - Kitchen receives order (status: pending)

3. **Counter processes order:**
   - Confirms order (status: confirmed)
   - Can start preparing (status: preparing)

4. **Kitchen prepares items:**
   - Updates individual item status
   - When all items ready, order status becomes "ready"

5. **Counter processes payment:**
   - When order is ready, processes payment
   - Order status becomes "completed"
   - Table becomes available

## Database Tables

- `categories` - Menu categories
- `menu_items` - Menu items
- `tables` - Restaurant tables
- `orders` - Customer orders
- `order_items` - Items in each order

## API Endpoints

### Customer APIs
- `GET api/get_menu.php` - Get available menu items (for customers)
- `GET api/get_table.php?table_number=T01` - Get table by table number
- `GET api/get_table.php?table_id=1` - Get table by table id
- `POST api/create_order.php` - Create new order

### Order Management APIs
- `GET api/get_orders.php?type=xxx&status=xxx` - Get orders
- `POST api/update_order_status.php` - Update order status
- `POST api/update_order_item_status.php` - Update item status
- `POST api/process_payment.php` - Process payment

### Menu Management APIs
- `GET api/get_all_menu.php` - Get all menu items (including unavailable, for management)
- `POST api/add_category.php` - Add new category
- `POST api/update_category.php` - Update category
- `POST api/delete_category.php` - Delete category
- `POST api/add_menu_item.php` - Add new menu item
- `POST api/update_menu_item.php` - Update menu item
- `POST api/delete_menu_item.php` - Delete menu item

## Notes

- All interfaces auto-refresh to show real-time updates
- Orders are synchronized across all interfaces
- Table status is automatically managed
- Sample data is included in database.sql

## Demo Data

The system includes sample data:
- 4 categories (Appetizers, Main Courses, Desserts, Beverages)
- 10 menu items
- 5 tables (T01-T05)

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Support

For issues or questions, please check the code comments or database structure.
