-- Food Ordering System Database
-- Create database
CREATE DATABASE IF NOT EXISTS food_ordering_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE food_ordering_system;

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Menu items table
CREATE TABLE IF NOT EXISTS menu_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image_url VARCHAR(500),
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tables table (for QR code scanning)
CREATE TABLE IF NOT EXISTS tables (
    id INT AUTO_INCREMENT PRIMARY KEY,
    table_number VARCHAR(10) NOT NULL UNIQUE,
    status ENUM('available', 'occupied', 'reserved') DEFAULT 'available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    table_id INT NOT NULL,
    order_number VARCHAR(20) NOT NULL UNIQUE,
    status ENUM('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled') DEFAULT 'pending',
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    payment_status ENUM('unpaid', 'paid') DEFAULT 'unpaid',
    payment_method ENUM('cash', 'transfer', 'card') DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (table_id) REFERENCES tables(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    menu_item_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    price DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'preparing', 'ready') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert sample data
INSERT INTO categories (name, description) VALUES
('Breakfast', 'Traditional breakfast items served in the morning'),
('Lunch/Dinner', 'Main dishes and meals for lunch and dinner'),
('Tea Break', 'Pastries and snacks for afternoon tea'),
('All Day Dining', 'Restaurant signature dishes available all day'),
('Rice', 'Rice-based main courses'),
('Noodles', 'Noodle dishes and variations'),
('Western', 'Western-style main courses'),
('Sides/Appetizers', 'Side dishes and appetizers'),
('Ala Carte', 'Individual dishes perfect for sharing'),
('Set Meals/Combo', 'Set meals with main course and drink'),
('Vegetarian/Plant-based', 'Vegetarian and plant-based options'),
('Condiments/Add-ons', 'Sauces, condiments and add-ons'),
('Hot Drinks', 'Hot beverages and traditional drinks'),
('Cold Drinks/Iced', 'Cold beverages and iced drinks'),
('Fresh Juices', 'Fresh fruit juices'),
('Desserts', 'Sweet treats and desserts');

INSERT INTO menu_items (category_id, name, description, price, image_url) VALUES
-- Breakfast
(1, 'Half Boiled Eggs', 'Two half boiled eggs with soy sauce and pepper', 3.50, ''),
(1, 'Kaya Toast', 'Traditional kaya toast with butter, served with soft boiled eggs', 4.50, ''),
(1, 'Fried Bee Hoon', 'Stir-fried rice vermicelli with vegetables and egg', 5.50, ''),
(1, 'Nasi Lemak (Breakfast)', 'Fragrant coconut rice with sambal, anchovies, peanuts, cucumber and egg', 6.50, ''),

-- Lunch/Dinner
(2, 'Nasi Lemak', 'Fragrant coconut rice with fried chicken, sambal, anchovies, peanuts and cucumber', 8.50, ''),
(2, 'Chicken Rice', 'Steamed chicken with fragrant rice, served with soup and chili sauce', 7.50, ''),
(2, 'Char Kway Teow', 'Stir-fried flat rice noodles with prawns, cockles, bean sprouts and egg', 7.00, ''),
(2, 'Hainanese Curry Rice', 'Steamed rice with curry chicken, pork chop and vegetables', 9.50, ''),

-- Tea Break
(3, 'Kaya Bun', 'Soft bun with kaya spread', 2.50, ''),
(3, 'Curry Puff', 'Crispy pastry filled with curried potatoes and chicken', 2.00, ''),
(3, 'Egg Tart', 'Traditional egg custard tart', 2.50, ''),
(3, 'Pandan Cake', 'Soft and fluffy pandan flavored cake', 3.00, ''),

-- All Day Dining
(4, 'Signature Nasi Lemak', 'Our signature coconut rice with fried chicken wing, sambal, anchovies, peanuts, cucumber and egg', 9.50, ''),
(4, 'Hainanese Chicken Chop', 'Breaded chicken chop with special sauce, served with fries and coleslaw', 12.50, ''),
(4, 'Roti Canai', 'Flaky flatbread served with curry dipping sauce', 3.50, ''),
(4, 'Laksa', 'Spicy coconut curry noodle soup with prawns, fish cake and bean sprouts', 8.50, ''),

-- Rice
(5, 'Nasi Goreng', 'Fried rice with chicken, prawns, vegetables and egg', 7.50, ''),
(5, 'Nasi Kerabu', 'Blue rice with grilled chicken, vegetables, keropok and salted egg', 9.00, ''),
(5, 'Claypot Rice', 'Rice cooked in claypot with chicken, Chinese sausage and vegetables', 10.50, ''),
(5, 'Biryani Rice', 'Fragrant basmati rice with spiced chicken, served with curry', 9.50, ''),

-- Noodles
(6, 'Hokkien Mee', 'Stir-fried yellow noodles and rice vermicelli with prawns, pork and vegetables', 8.00, ''),
(6, 'Wonton Mee', 'Egg noodles with wonton dumplings, char siew and vegetables', 7.50, ''),
(6, 'Mee Goreng', 'Spicy fried noodles with chicken, prawns, tofu and vegetables', 7.00, ''),
(6, 'Lor Mee', 'Thick yellow noodles in starchy gravy with fish, egg and vegetables', 7.50, ''),

-- Western
(7, 'Fish & Chips', 'Battered fish fillet with crispy fries, coleslaw and tartar sauce', 11.50, ''),
(7, 'Grilled Chicken', 'Grilled chicken breast with vegetables and mashed potatoes', 12.00, ''),
(7, 'Beef Steak', 'Tender beef steak cooked to your preference, served with fries and vegetables', 18.50, ''),
(7, 'Spaghetti Carbonara', 'Creamy pasta with bacon, mushrooms and parmesan cheese', 10.50, ''),

-- Sides/Appetizers
(8, 'Fried Chicken Wings', 'Crispy fried chicken wings with special seasoning', 6.50, ''),
(8, 'Fried Tofu', 'Crispy fried tofu served with sweet chili sauce', 4.50, ''),
(8, 'Satay', 'Grilled skewered meat (chicken/beef) with peanut sauce, cucumber and ketupat', 8.00, ''),
(8, 'Spring Rolls', 'Crispy vegetable spring rolls with sweet chili sauce', 5.00, ''),

-- Ala Carte
(9, 'Sweet & Sour Pork', 'Crispy pork in sweet and sour sauce with bell peppers and pineapple', 12.50, ''),
(9, 'Kung Pao Chicken', 'Spicy stir-fried chicken with peanuts, vegetables and chili', 11.50, ''),
(9, 'Stir-fried Vegetables', 'Mixed vegetables stir-fried in garlic sauce', 8.50, ''),
(9, 'Steamed Egg', 'Silky smooth steamed egg with minced meat', 6.50, ''),

-- Set Meals/Combo
(10, 'Chicken Rice Set', 'Chicken rice with soup and drink (coffee/tea/soft drink)', 9.50, ''),
(10, 'Nasi Lemak Set', 'Nasi lemak with fried chicken and drink', 10.50, ''),
(10, 'Char Kway Teow Set', 'Char kway teow with drink', 9.00, ''),
(10, 'Western Set', 'Fish & chips or grilled chicken with drink', 13.50, ''),

-- Vegetarian/Plant-based
(11, 'Vegetarian Nasi Lemak', 'Coconut rice with vegetarian curry, vegetables, peanuts and cucumber (no onion, no garlic)', 7.50, ''),
(11, 'Vegetarian Curry', 'Mixed vegetables in aromatic curry sauce (no onion, no garlic)', 8.50, ''),
(11, 'Vegetarian Fried Rice', 'Fried rice with mixed vegetables and tofu (no onion, no garlic)', 7.00, ''),
(11, 'Vegetarian Laksa', 'Spicy coconut curry noodle soup with vegetables and tofu (no onion, no garlic)', 8.00, ''),

-- Condiments/Add-ons
(12, 'Extra Rice', 'Additional serving of steamed rice', 1.50, ''),
(12, 'Extra Egg', 'Additional fried or boiled egg', 1.50, ''),
(12, 'Sambal', 'Spicy sambal sauce', 1.00, ''),
(12, 'Extra Chicken', 'Additional piece of fried chicken', 3.50, ''),

-- Hot Drinks
(13, 'Kopi', 'Traditional coffee with condensed milk', 2.50, ''),
(13, 'Kopi O', 'Black coffee with sugar', 2.00, ''),
(13, 'Kopi C', 'Coffee with evaporated milk', 2.50, ''),
(13, 'Teh', 'Traditional tea with condensed milk', 2.50, ''),
(13, 'Teh O', 'Black tea with sugar', 2.00, ''),
(13, 'Teh C', 'Tea with evaporated milk', 2.50, ''),
(13, 'Milo', 'Hot milo drink', 2.50, ''),

-- Cold Drinks/Iced
(14, 'Iced Kopi', 'Iced coffee with condensed milk', 3.00, ''),
(14, 'Iced Teh', 'Iced tea with condensed milk', 3.00, ''),
(14, 'Iced Milo', 'Iced milo drink', 3.00, ''),
(14, 'Coca Cola', 'Chilled cola drink', 2.50, ''),
(14, 'Sprite', 'Chilled sprite drink', 2.50, ''),
(14, 'Ice Lemon Tea', 'Iced lemon tea', 3.00, ''),

-- Fresh Juices
(15, 'Orange Juice', 'Fresh squeezed orange juice', 4.50, ''),
(15, 'Watermelon Juice', 'Fresh watermelon juice', 4.50, ''),
(15, 'Mango Juice', 'Fresh mango juice', 5.00, ''),
(15, 'Mixed Fruit Juice', 'Blend of fresh seasonal fruits', 5.50, ''),

-- Desserts
(16, 'ABC (Ais Kacang)', 'Shaved ice with red beans, sweet corn, grass jelly, syrup and condensed milk', 5.50, ''),
(16, 'Cendol', 'Shaved ice with green jelly, red beans, coconut milk and palm sugar syrup', 5.00, ''),
(16, 'Ice Kacang', 'Shaved ice with various toppings and syrup', 5.00, ''),
(16, 'Pulut Hitam', 'Black glutinous rice dessert with coconut milk', 4.50, ''),
(16, 'Bubur Cha Cha', 'Sweet potato and yam dessert in coconut milk', 4.50, '');

INSERT INTO tables (table_number, status) VALUES
('T01', 'available'),
('T02', 'available'),
('T03', 'available'),
('T04', 'available'),
('T05', 'available');
