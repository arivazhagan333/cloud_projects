-- Create Database
CREATE DATABASE IF NOT EXISTS `food_ordering`;
USE `food_ordering`;

-- 1. Create Users Table
CREATE TABLE IF NOT EXISTS `Users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL, -- Hashed passwords
  `role` ENUM('customer', 'admin') DEFAULT 'customer',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Create Food Table (Menu Items)
CREATE TABLE IF NOT EXISTS `Food` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `description` TEXT NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  `image` VARCHAR(255) NULL, -- Stores Unsplash URLs or uploaded file paths e.g., '/uploads/171987654321.jpg'
  `category` VARCHAR(255) DEFAULT 'General',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Create Orders Table
CREATE TABLE IF NOT EXISTS `Orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `userId` INT NOT NULL,
  `totalPrice` DECIMAL(10, 2) NOT NULL,
  `status` ENUM('Pending', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled') DEFAULT 'Pending',
  `deliveryAddress` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(255) NOT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `FK_Orders_User` FOREIGN KEY (`userId`) REFERENCES `Users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Create OrderItems Table (Relational Junction for Order items)
CREATE TABLE IF NOT EXISTS `OrderItems` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `orderId` INT NOT NULL,
  `foodId` INT NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `price` DECIMAL(10, 2) NOT NULL, -- Records price of food item at the time of purchase
  CONSTRAINT `FK_OrderItems_Order` FOREIGN KEY (`orderId`) REFERENCES `Orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `FK_OrderItems_Food` FOREIGN KEY (`foodId`) REFERENCES `Food` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================================
-- SEED DATA (Default Gourmet Food items catalog)
-- ===================================================================
INSERT INTO `Food` (`name`, `description`, `price`, `image`, `category`) 
VALUES 
(
  'Gourmet Truffle Pizza', 
  'A luxurious pizza topped with white truffle oil, wild mushrooms, fresh mozzarella, and microgreens.', 
  18.99, 
  'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500', 
  'Pizza'
),
(
  'Signature Wagyu Burger', 
  'Premium Wagyu beef patty, sharp white cheddar, caramelized onions, black truffle aioli, on a brioche bun.', 
  15.49, 
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500', 
  'Burgers'
),
(
  'Crispy Avocado Rolls', 
  'Fresh avocado, sun-dried tomatoes, and red onions rolled in a crispy wrapper, served with sweet chili sauce.', 
  9.99, 
  'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500', 
  'Sides'
),
(
  'Signature Iced Matcha Latte', 
  'Ceremonial grade Japanese Uji matcha whisked with organic oat milk and a touch of lavender syrup.', 
  5.99, 
  'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=500', 
  'Drinks'
),
(
  'Madagascar Vanilla Bean Panna Cotta', 
  'Silky panna cotta infused with real Madagascar vanilla beans, topped with a fresh raspberry coulis.', 
  7.99, 
  'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=500', 
  'Desserts'
)
ON DUPLICATE KEY UPDATE `name`=`name`;
